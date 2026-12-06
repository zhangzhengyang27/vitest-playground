/**
 * 服务端考试：随机组卷 → 一次性考试会话 → 服务端判分。
 *
 * 答案只存在 Node 侧；前端只能拿到题干与选项，提交后才返回正确答案与解析。
 * 考试会话 30 分钟过期，且只能提交一次，避免重放。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getSessionUser } from './auth';
import { appendAudit } from './audit';
import { recordAnalyticsEvent } from './server/analytics';
import { EXAM_BANKS, pickExamQuestions, type ExamBankKey } from './examBank';
import { isTrackKey } from './src/pages/vitest-learn/trackCatalog';
import type { TrackKey } from './src/pages/vitest-learn/types';

interface ExamSession {
  answers: Map<string, number>;
  questionIds: string[];
  createdAt: number;
  expiresAt: number;
  userId: string | null;
  trackKey: TrackKey;
  bankKey: ExamBankKey;
}

export interface ExamResult {
  score: number;
  passed: boolean;
  total: number;
  correct: number;
  at: number;
  trackKey?: TrackKey;
  bankKey?: ExamBankKey;
}

const sessions = new Map<string, ExamSession>();
const USER_DIR = path.join(process.cwd(), '.data', 'users');
const TTL = 30 * 60 * 1000;
const MAX_SESSIONS = 1000;

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 32 * 1024) {
        req.destroy();
        reject(new Error('请求体过大'));
      }
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(data || '{}');
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('请求体必须是对象');
        resolve(parsed as Record<string, unknown>);
      } catch {
        reject(new Error('请求体不是合法 JSON'));
      }
    });
    req.on('error', reject);
  });
}

function cleanup() {
  const now = Date.now();
  for (const [id, session] of sessions) {
    if (session.expiresAt < now) sessions.delete(id);
  }
}

const DEFAULT_BANK: Record<TrackKey, ExamBankKey> = {
  vitest: 'frontend',
  python: 'python',
  java: 'java',
};

function examFile(uid: string, bankKey: ExamBankKey): string {
  const name = bankKey === 'frontend' ? 'exam.json' : `exam-${bankKey}.json`;
  return path.join(USER_DIR, uid, name);
}

function trackFromRequest(req: IncomingMessage): TrackKey | null {
  const raw = new URL(req.url ?? '/', 'http://localhost').searchParams.get('track') ?? 'vitest';
  return isTrackKey(raw) ? raw : null;
}

function bankFromRequest(req: IncomingMessage, trackKey: TrackKey): ExamBankKey | null {
  const raw = new URL(req.url ?? '/', 'http://localhost').searchParams.get('bank');
  if (!raw) return DEFAULT_BANK[trackKey];
  if (trackKey === 'vitest' && (raw === 'frontend' || raw === 'vitest')) return raw;
  if (trackKey === 'python' && raw === 'python') return 'python';
  if (trackKey === 'java' && raw === 'java') return 'java';
  return null;
}

async function saveResult(uid: string, result: ExamResult, bankKey: ExamBankKey) {
  const file = examFile(uid, bankKey);
  await fs.promises.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.promises.writeFile(tmp, JSON.stringify(result), 'utf-8');
  await fs.promises.rename(tmp, file);
}

/**
 * 读取服务端考试结果。
 * 前端证书默认读 frontend 题库；测试工程师证书显式传 bankKey='vitest'。
 */
export async function readExamResult(
  uid: string,
  trackKey: TrackKey = 'vitest',
  bankKey: ExamBankKey = DEFAULT_BANK[trackKey],
): Promise<ExamResult | null> {
  try {
    const raw = await fs.promises.readFile(examFile(uid, bankKey), 'utf-8');
    return JSON.parse(raw) as ExamResult;
  } catch {
    return null;
  }
}

/** GET /api/me/exam-result?track=vitest|python|java&bank=frontend|vitest：登录用户最近一次服务端考试结果。 */
export async function handleMyExamResult(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }
  const user = await getSessionUser(req);
  if (!user) {
    sendJson(res, 401, { error: '请先登录' });
    return;
  }
  const trackKey = trackFromRequest(req);
  if (!trackKey) {
    sendJson(res, 400, { error: 'track 不合法' });
    return;
  }
  const bankKey = bankFromRequest(req, trackKey);
  if (!bankKey) {
    sendJson(res, 400, { error: 'bank 不合法' });
    return;
  }
  const result = await readExamResult(user.id, trackKey, bankKey);
  sendJson(res, 200, { result, bankKey });
}

/** GET /api/exam 开始考试；POST /api/exam 提交答案。 */
export async function handleExam(req: IncomingMessage, res: ServerResponse): Promise<void> {
  cleanup();
  const user = await getSessionUser(req);

  if (req.method === 'GET') {
    if (sessions.size >= MAX_SESSIONS) {
      sendJson(res, 429, { error: '考试人数较多，请稍后再试' });
      return;
    }
    const trackKey = trackFromRequest(req);
    if (!trackKey) {
      sendJson(res, 400, { error: 'track 不合法' });
      return;
    }
    const bankKey = bankFromRequest(req, trackKey);
    if (!bankKey) {
      sendJson(res, 400, { error: 'bank 不合法' });
      return;
    }
    const questions = pickExamQuestions(10, bankKey);
    if (questions.length === 0) {
      sendJson(res, 503, { error: '该题库准备中，请先完成对应课程' });
      return;
    }
    const examId = crypto.randomUUID();
    const session: ExamSession = {
      answers: new Map(questions.map((q) => [q.id, q.answer])),
      questionIds: questions.map((q) => q.id),
      createdAt: Date.now(),
      expiresAt: Date.now() + TTL,
      userId: user?.id ?? null,
      trackKey,
      bankKey,
    };
    sessions.set(examId, session);
    sendJson(res, 200, {
      examId,
      trackKey,
      bankKey,
      expiresAt: session.expiresAt,
      total: questions.length,
      passScore: 80,
      questions: questions.map(({ id, prompt, options }) => ({ id, prompt, options })),
    });
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readBody(req);
  } catch (e) {
    sendJson(res, 400, { error: e instanceof Error ? e.message : '请求无效' });
    return;
  }
  const examId = typeof body.examId === 'string' ? body.examId : '';
  const answers = body.answers;
  const session = sessions.get(examId);
  if (!session) {
    sendJson(res, 410, { error: '考试会话不存在或已过期，请重新开始' });
    return;
  }
  if (session.expiresAt < Date.now()) {
    sessions.delete(examId);
    sendJson(res, 410, { error: '考试已超时，请重新开始' });
    return;
  }
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    sendJson(res, 400, { error: 'answers 必须是对象' });
    return;
  }

  // 一次性提交：先从会话表移除，后续重放直接 410
  sessions.delete(examId);

  const submitted = answers as Record<string, unknown>;
  let correct = 0;
  const details = session.questionIds.map((id) => {
    const expected = session.answers.get(id) ?? -1;
    const raw = submitted[id];
    const selected = typeof raw === 'number' && Number.isInteger(raw) ? raw : -1;
    const ok = selected === expected;
    if (ok) correct += 1;
    return { id, selected, correct: expected, ok };
  });

  const total = session.questionIds.length;
  const score = Math.round((correct / total) * 100);
  const result: ExamResult = {
    score,
    passed: score >= 80,
    total,
    correct,
    at: Date.now(),
    trackKey: session.trackKey,
    bankKey: session.bankKey,
  };
  if (session.userId) {
    await saveResult(session.userId, result, session.bankKey).catch(() => undefined);
    appendAudit(session.userId, 'exam.submit', `${session.bankKey} · ${score} 分 / 答对 ${correct}/${total}`);
    if (result.passed) {
      void recordAnalyticsEvent(session.userId, 'exam_pass', { trackKey: session.trackKey });
    }
  }
  sendJson(res, 200, {
    ...result,
    details,
    // 解析只在提交后返回，前端无法提前拿到
    explanations: Object.fromEntries(
      EXAM_BANKS[session.bankKey]
        .filter((q) => session.questionIds.includes(q.id))
        .map((q) => [q.id, q.explanation]),
    ),
    bankVersion: '2026-12-06',
  });
}

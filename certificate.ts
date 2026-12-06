/**
 * 登录用户的证书校验：只认服务端进度 + 服务端考试成绩。
 * 游客证书仍由前端本地记录生成，用于预览。
 */
import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getSessionUser } from './auth';
import { readUserProgress } from './progressStore';
import { readExamResult } from './exam';
import { getTrackChapters } from './src/pages/vitest-learn/tracks.server';
import { isTrackKey } from './src/pages/vitest-learn/trackCatalog';
import { recordAnalyticsEvent } from './server/analytics';
import type { TrackKey } from './src/pages/vitest-learn/types';

interface LessonRecord {
  status?: string;
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

/** 证书只统计核心课时；进阶选修可记录进度，但不改变已签发证书的口径。 */
function lessonIds(trackKey: TrackKey): string[] {
  return getTrackChapters(trackKey)
    .flatMap((chapter) =>
      chapter.lessons
        .filter((lesson) => lesson.optional !== true)
        .map((lesson) => `${trackKey}:${chapter.key}:${lesson.key}`),
    );
}

/** 完课证书统计全部课时，包括 optional 进阶选修。 */
function allLessonIds(trackKey: TrackKey): string[] {
  return getTrackChapters(trackKey).flatMap((chapter) =>
    chapter.lessons.map((lesson) => `${trackKey}:${chapter.key}:${lesson.key}`),
  );
}

export interface CertificateStatus {
  trackKey: TrackKey;
  eligible: boolean;
  total: number;
  passed: number;
  percent: number;
  examScore: number;
  examPassed: boolean;
  certificateId: string | null;
  issuedAt: number | null;
  progressUpdatedAt: number;
}

/** GET /api/me/certificate */
export async function handleMyCertificate(req: IncomingMessage, res: ServerResponse): Promise<void> {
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

  const url = new URL(req.url ?? '/', 'http://localhost');
  const requested = url.searchParams.get('track') ?? 'vitest';
  if (!isTrackKey(requested)) {
    sendJson(res, 400, { error: '未知的学习轨道' });
    return;
  }

  const [stored, exam] = await Promise.all([readUserProgress(user.id), readExamResult(user.id, requested)]);
  const cert = evaluateCertificate(user.id, stored.progress, stored.updatedAt, exam, requested);
  if (cert.eligible) {
    void recordAnalyticsEvent(user.id, 'certificate_issued', { trackKey: requested });
  }
  sendJson(res, 200, cert);
}

/** 纯函数：便于单测；所有输入都来自服务端存储。 */
export function evaluateCertificate(
  userId: string,
  progress: Record<string, unknown>,
  progressUpdatedAt: number,
  exam: { score: number; at?: number } | null,
  trackKey: TrackKey = 'vitest',
): CertificateStatus {
  const ids = lessonIds(trackKey);
  const records = progress as Record<string, LessonRecord | undefined>;
  const passed = ids.filter((id) => {
    if (records[id]?.status === 'passed') return true;
    // 兼容旧版 Vitest 进度 key（chapter:lesson），Python 不接受无轨道前缀的 key。
    return trackKey === 'vitest' && records[id.slice('vitest:'.length)]?.status === 'passed';
  }).length;
  const examScore = exam?.score ?? 0;
  const examPassed = examScore >= 80;
  const eligible = ids.length > 0 && passed === ids.length && examPassed;
  const year = new Date(exam?.at ?? Date.now()).getFullYear();
  const certificateId = eligible
    ? `VP-${year}-${crypto
        .createHash('sha256')
        .update(`${trackKey === 'vitest' ? '' : `${trackKey}:`}${userId}:${exam?.at}:${passed}:${examScore}`)
        .digest('hex')
        .slice(0, 10)
        .toUpperCase()}`
    : null;

  return {
    trackKey,
    eligible,
    total: ids.length,
    passed,
    percent: ids.length ? Math.round((passed / ids.length) * 100) : 0,
    examScore,
    examPassed,
    certificateId,
    issuedAt: eligible ? (exam?.at ?? null) : null,
    progressUpdatedAt,
  };
}

export interface CompletionCertificateStatus {
  trackKey: TrackKey;
  eligible: boolean;
  total: number;
  passed: number;
  percent: number;
  certificateId: string | null;
  issuedAt: number | null;
  progressUpdatedAt: number;
}

/** 纯函数：完课证书只看全部课时，不要求考试；就业证书仍由 evaluateCertificate 判定。 */
export function evaluateCompletionCertificate(
  userId: string,
  progress: Record<string, unknown>,
  progressUpdatedAt: number,
  trackKey: TrackKey = 'vitest',
): CompletionCertificateStatus {
  const ids = allLessonIds(trackKey);
  const records = progress as Record<string, LessonRecord | undefined>;
  const passed = ids.filter((id) => {
    if (records[id]?.status === 'passed') return true;
    return trackKey === 'vitest' && records[id.slice('vitest:'.length)]?.status === 'passed';
  }).length;
  const eligible = ids.length > 0 && passed === ids.length;
  const year = new Date(progressUpdatedAt || Date.now()).getFullYear();
  const certificateId = eligible
    ? `VC-${year}-${crypto
        .createHash('sha256')
        .update(`completion:${trackKey}:${userId}:${passed}:${progressUpdatedAt}`)
        .digest('hex')
        .slice(0, 10)
        .toUpperCase()}`
    : null;
  return {
    trackKey,
    eligible,
    total: ids.length,
    passed,
    percent: ids.length ? Math.round((passed / ids.length) * 100) : 0,
    certificateId,
    issuedAt: eligible ? progressUpdatedAt : null,
    progressUpdatedAt,
  };
}

/** GET /api/me/completion-certificate */
export async function handleMyCompletionCertificate(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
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
  const url = new URL(req.url ?? '/', 'http://localhost');
  const requested = url.searchParams.get('track') ?? 'vitest';
  if (!isTrackKey(requested)) {
    sendJson(res, 400, { error: '未知的学习轨道' });
    return;
  }
  const stored = await readUserProgress(user.id);
  const cert = evaluateCompletionCertificate(user.id, stored.progress, stored.updatedAt, requested);
  if (cert.eligible) {
    void recordAnalyticsEvent(user.id, 'certificate_issued', { trackKey: requested });
  }
  sendJson(res, 200, cert);
}

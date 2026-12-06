/**
 * 内测学习漏斗埋点。
 *
 * 设计边界：
 * - 只记录账号 id 与课时/轨道/项目 key，不记录代码、邮箱、IP 或自由文本；
 * - lesson_open 允许客户端上报，其余事件只由服务端在真实结果发生后写入，避免伪造通过；
 * - JSONL 文件适合单机内测（5–10 人），生产多实例应换成数据库/事件服务。
 */
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getSessionUser, listUserSummaries } from '../auth';
import { getServerTrack, serverTracks } from '../src/pages/vitest-learn/tracks.server';
import type { BetaMetrics } from '../src/pages/vitest-learn/types';

export type AnalyticsEventName =
  | 'lesson_open'
  | 'lesson_run'
  | 'project_submit'
  | 'exam_pass'
  | 'certificate_issued';

export interface AnalyticsEvent {
  at: number;
  uid: string;
  name: AnalyticsEventName;
  trackKey?: string;
  chapterKey?: string;
  lessonKey?: string;
  projectKey?: string;
  passed?: boolean;
  durationMs?: number;
  /** 服务端判定的疑似异常通过；目前只有 fast_pass。 */
  anomaly?: 'fast_pass';
}

const DATA_DIR = path.join(process.cwd(), '.data', 'analytics');
const EVENTS_FILE = path.join(DATA_DIR, 'events.jsonl');
const MAX_BODY_BYTES = 8 * 1024;
const RETENTION_MS = 90 * 24 * 3600 * 1000;
const MAX_DURATION_MS = 30 * 60 * 1000;
const FIRST_LESSON = {
  trackKey: 'vitest',
  chapterKey: 'html-foundations',
  lessonKey: 'html-page-shell',
};
const TRACK_LABELS: Record<string, string> = {
  vitest: '前端开发',
  python: 'Python 全栈',
  java: 'Java 全栈',
};
const RUNTIME_LABELS: Record<string, string> = {
  vitest: 'Vitest（本机）',
  pytest: 'Python 容器',
  junit: 'Java 容器',
  playwright: 'Playwright（本机）',
  next: 'Next.js（本机）',
};
const CONTAINER_RUNTIMES = new Set(['pytest', 'junit']);
const RUNTIME_BY_LESSON = new Map<string, string>();
for (const track of serverTracks) {
  for (const chapter of track.chapters) {
    for (const lesson of chapter.lessons) {
      RUNTIME_BY_LESSON.set(
        `${track.key}:${chapter.key}:${lesson.key}`,
        lesson.runtime ?? track.runtime,
      );
    }
  }
}

const CLIENT_EVENTS = new Set<AnalyticsEventName>(['lesson_open']);
const SERVER_EVENTS = new Set<AnalyticsEventName>([
  'lesson_open',
  'lesson_run',
  'project_submit',
  'exam_pass',
  'certificate_issued',
]);

// 同一进程内对高频事件做轻量去重；重启后最多多写一条，不影响去重指标。
const recentKeys = new Map<string, number>();
const RECENT_TTL = 24 * 3600 * 1000;

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let data = '';
    let settled = false;
    req.on('data', (chunk) => {
      if (settled) return;
      data += chunk;
      if (data.length > MAX_BODY_BYTES) {
        settled = true;
        req.destroy();
        reject(new Error('请求内容过大'));
      }
    });
    req.on('end', () => {
      if (settled) return;
      try {
        const parsed = JSON.parse(data || '{}');
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('请求体必须是对象');
        }
        resolve(parsed as Record<string, unknown>);
      } catch (error) {
        reject(error instanceof Error ? error : new Error('请求体不是合法 JSON'));
      }
    });
    req.on('error', reject);
  });
}

function cleanKey(value: unknown, max = 80): string | undefined {
  return typeof value === 'string' && value.length > 0 && value.length <= max ? value : undefined;
}

function dayKey(ts: number): string {
  const date = new Date(ts);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function dayNumber(ts: number): number {
  const date = new Date(ts);
  return Math.floor(new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() / 86_400_000);
}

function rate(numerator: number, denominator: number): number {
  return denominator > 0 ? Math.round((numerator / denominator) * 1000) / 10 : 0;
}

function percentile(values: number[], ratio: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * ratio) - 1));
  return Math.round(sorted[index]);
}

function average(values: number[]): number {
  return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0;
}

function unique(values: Iterable<string>): Set<string> {
  return new Set(values);
}

function isEvent(value: unknown): value is AnalyticsEvent {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const event = value as Partial<AnalyticsEvent>;
  return (
    typeof event.at === 'number' &&
    typeof event.uid === 'string' &&
    typeof event.name === 'string' &&
    SERVER_EVENTS.has(event.name as AnalyticsEventName)
  );
}

export async function recordAnalyticsEvent(
  uid: string,
  name: AnalyticsEventName,
  payload: Omit<AnalyticsEvent, 'uid' | 'name' | 'at'> = {},
): Promise<void> {
  if (!SERVER_EVENTS.has(name)) return;
  const now = Date.now();
  const event: AnalyticsEvent = {
    at: now,
    uid,
    name,
    trackKey: cleanKey(payload.trackKey, 30),
    chapterKey: cleanKey(payload.chapterKey),
    lessonKey: cleanKey(payload.lessonKey),
    projectKey: cleanKey(payload.projectKey),
    ...(typeof payload.passed === 'boolean' ? { passed: payload.passed } : {}),
    ...(typeof payload.durationMs === 'number' &&
    Number.isFinite(payload.durationMs) &&
    payload.durationMs >= 0 &&
    payload.durationMs <= MAX_DURATION_MS
      ? { durationMs: Math.round(payload.durationMs) }
      : {}),
    ...(payload.anomaly === 'fast_pass' ? { anomaly: 'fast_pass' as const } : {}),
  };

  if (name === 'lesson_open' || name === 'certificate_issued') {
    const key = `${uid}:${name}:${event.trackKey ?? ''}:${event.chapterKey ?? ''}:${event.lessonKey ?? ''}:${dayKey(now)}`;
    const seenAt = recentKeys.get(key);
    if (seenAt && now - seenAt < RECENT_TTL) return;
    recentKeys.set(key, now);
    if (recentKeys.size > 5000) {
      for (const [item, at] of recentKeys) {
        if (now - at > RECENT_TTL) recentKeys.delete(item);
      }
    }
  }

  try {
    await fs.promises.mkdir(DATA_DIR, { recursive: true });
    await fs.promises.appendFile(EVENTS_FILE, `${JSON.stringify(event)}\n`, 'utf-8');
  } catch {
    // 埋点失败不能阻塞学习主流程。
  }
}

export async function readAnalyticsEvents(now = Date.now()): Promise<AnalyticsEvent[]> {
  try {
    const raw = await fs.promises.readFile(EVENTS_FILE, 'utf-8');
    return raw
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        try {
          return JSON.parse(line) as unknown;
        } catch {
          return null;
        }
      })
      .filter((item): item is AnalyticsEvent => isEvent(item) && item.at >= now - RETENTION_MS)
      .slice(-100_000);
  } catch {
    return [];
  }
}

export function buildBetaMetrics(
  users: Array<{ id: string }>,
  events: AnalyticsEvent[],
  now = Date.now(),
): BetaMetrics {
  const active = unique(events.map((event) => event.uid));
  const learners = unique(events.filter((event) => event.name === 'lesson_run').map((event) => event.uid));
  const firstOpened = unique(
    events
      .filter(
        (event) =>
          event.name === 'lesson_open' &&
          event.trackKey === FIRST_LESSON.trackKey &&
          event.chapterKey === FIRST_LESSON.chapterKey &&
          event.lessonKey === FIRST_LESSON.lessonKey,
      )
      .map((event) => event.uid),
  );
  const firstPassed = unique(
    events
      .filter(
        (event) =>
          event.name === 'lesson_run' &&
          event.passed === true &&
          event.trackKey === FIRST_LESSON.trackKey &&
          event.chapterKey === FIRST_LESSON.chapterKey &&
          event.lessonKey === FIRST_LESSON.lessonKey,
      )
      .map((event) => event.uid),
  );
  const lessonRuns = events.filter((event) => event.name === 'lesson_run');
  const lessonPassed = lessonRuns.filter((event) => event.passed).length;
  const suspiciousPasses = lessonRuns.filter((event) => event.passed && event.anomaly === 'fast_pass').length;
  const durations = lessonRuns
    .map((event) => event.durationMs)
    .filter((value): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0);
  const lessonStats = new Map<
    string,
    {
      trackKey: string;
      chapterKey: string;
      lessonKey: string;
      runs: number;
      passed: number;
      durations: number[];
    }
  >();
  for (const event of lessonRuns) {
    const trackKey = event.trackKey ?? '';
    const chapterKey = event.chapterKey ?? '';
    const lessonKey = event.lessonKey ?? '';
    if (!trackKey || !chapterKey || !lessonKey) continue;
    const key = `${trackKey}:${chapterKey}:${lessonKey}`;
    const item = lessonStats.get(key) ?? { trackKey, chapterKey, lessonKey, runs: 0, passed: 0, durations: [] };
    item.runs += 1;
    if (event.passed) item.passed += 1;
    if (typeof event.durationMs === 'number' && Number.isFinite(event.durationMs) && event.durationMs >= 0) {
      item.durations.push(event.durationMs);
    }
    lessonStats.set(key, item);
  }
  const runtimeStats = new Map<
    string,
    { runs: number; passed: number; durations: number[]; totalMs: number }
  >();
  for (const event of lessonRuns) {
    if (!event.trackKey || !event.chapterKey || !event.lessonKey) continue;
    const runtime = RUNTIME_BY_LESSON.get(`${event.trackKey}:${event.chapterKey}:${event.lessonKey}`);
    if (!runtime) continue;
    const item = runtimeStats.get(runtime) ?? { runs: 0, passed: 0, durations: [], totalMs: 0 };
    item.runs += 1;
    if (event.passed) item.passed += 1;
    if (typeof event.durationMs === 'number' && Number.isFinite(event.durationMs) && event.durationMs >= 0) {
      item.durations.push(event.durationMs);
      item.totalMs += event.durationMs;
    }
    runtimeStats.set(runtime, item);
  }
  const lessons = Array.from(lessonStats.values())
    .map((item) => ({
      trackKey: item.trackKey,
      trackLabel: TRACK_LABELS[item.trackKey] ?? item.trackKey,
      chapterKey: item.chapterKey,
      lessonKey: item.lessonKey,
      runs: item.runs,
      passed: item.passed,
      failed: item.runs - item.passed,
      rate: rate(item.passed, item.runs),
      p95Ms: percentile(item.durations, 0.95),
    }))
    .sort((a, b) => b.failed - a.failed || b.runs - a.runs)
    .slice(0, 10);
  const projectSubmitters = unique(
    events
      .filter((event) => event.name === 'project_submit' && learners.has(event.uid))
      .map((event) => event.uid),
  );
  const certEarners = unique(
    events
      .filter((event) => event.name === 'certificate_issued' && learners.has(event.uid))
      .map((event) => event.uid),
  );

  const daysByUser = new Map<string, Set<number>>();
  const firstAtByUser = new Map<string, number>();
  for (const event of events) {
    const days = daysByUser.get(event.uid) ?? new Set<number>();
    days.add(dayNumber(event.at));
    daysByUser.set(event.uid, days);
    const previous = firstAtByUser.get(event.uid);
    if (previous === undefined || event.at < previous) firstAtByUser.set(event.uid, event.at);
  }
  let eligible = 0;
  let retained = 0;
  for (const [uid, firstAt] of firstAtByUser) {
    if (firstAt > now - 7 * 86_400_000) continue;
    eligible += 1;
    const firstDay = dayNumber(firstAt);
    const days = daysByUser.get(uid);
    if (days && [...days].some((day) => day > firstDay && day <= firstDay + 7)) retained += 1;
  }

  const byTrack = new Map<string, { opened: Set<string>; runs: number; passed: number }>();
  for (const event of events) {
    const track = event.trackKey;
    if (!track || !TRACK_LABELS[track]) continue;
    const stats = byTrack.get(track) ?? { opened: new Set<string>(), runs: 0, passed: 0 };
    if (event.name === 'lesson_open') stats.opened.add(event.uid);
    if (event.name === 'lesson_run') {
      stats.runs += 1;
      if (event.passed) stats.passed += 1;
    }
    byTrack.set(track, stats);
  }

  const dailyMap = new Map<string, { active: Set<string>; runs: number; passes: number }>();
  for (const event of events) {
    const key = dayKey(event.at);
    const item = dailyMap.get(key) ?? { active: new Set<string>(), runs: 0, passes: 0 };
    item.active.add(event.uid);
    if (event.name === 'lesson_run') {
      item.runs += 1;
      if (event.passed) item.passes += 1;
    }
    dailyMap.set(key, item);
  }
  const daily = Array.from({ length: 14 }, (_, index) => {
    const ts = now - (13 - index) * 86_400_000;
    const key = dayKey(ts);
    const item = dailyMap.get(key);
    return {
      date: key,
      activeUsers: item?.active.size ?? 0,
      runs: item?.runs ?? 0,
      passes: item?.passes ?? 0,
    };
  });

  const outcomeMap = new Map<string, {
    lessons: Set<string>;
    learners: Set<string>;
    projects: Set<string>;
    exams: Set<string>;
    certificates: Set<string>;
  }>();
  for (const trackKey of Object.keys(TRACK_LABELS)) {
    outcomeMap.set(trackKey, {
      lessons: new Set(),
      learners: new Set(),
      projects: new Set(),
      exams: new Set(),
      certificates: new Set(),
    });
  }
  const allLessons = new Set<string>();
  const allLessonLearners = new Set<string>();
  const allProjects = new Set<string>();
  const allExamPassers = new Set<string>();
  const allCertificateEarners = new Set<string>();

  for (const event of events) {
    const trackKey = event.trackKey;
    if (!trackKey || !TRACK_LABELS[trackKey]) continue;
    const item = outcomeMap.get(trackKey);
    if (!item) continue;

    if (event.name === 'lesson_run' && event.passed && event.chapterKey && event.lessonKey) {
      const lesson = `${event.uid}:${event.chapterKey}:${event.lessonKey}`;
      item.lessons.add(lesson);
      item.learners.add(event.uid);
      allLessons.add(`${trackKey}:${lesson}`);
      allLessonLearners.add(event.uid);
    }
    if (event.name === 'project_submit' && event.projectKey) {
      const project = `${event.uid}:${event.projectKey}`;
      item.projects.add(project);
      allProjects.add(`${trackKey}:${project}`);
    }
    if (event.name === 'exam_pass') {
      item.exams.add(event.uid);
      allExamPassers.add(event.uid);
    }
    if (event.name === 'certificate_issued') {
      item.certificates.add(event.uid);
      allCertificateEarners.add(event.uid);
    }
  }

  return {
    generatedAt: now,
    windowDays: 14,
    users: {
      total: users.length,
      active: active.size,
      learners: learners.size,
    },
    funnel: {
      firstLesson: {
        opened: firstOpened.size,
        passed: firstPassed.size,
        rate: rate(firstPassed.size, firstOpened.size),
      },
      lessonRun: {
        runs: lessonRuns.length,
        passed: lessonPassed,
        failed: lessonRuns.length - lessonPassed,
        rate: rate(lessonPassed, lessonRuns.length),
        p95Ms: percentile(durations, 0.95),
        avgMs: average(durations),
        suspiciousPasses,
      },
      project: {
        learners: learners.size,
        submitters: projectSubmitters.size,
        rate: rate(projectSubmitters.size, learners.size),
      },
      retention7d: {
        eligible,
        retained,
        rate: rate(retained, eligible),
      },
      certificate: {
        learners: learners.size,
        earners: certEarners.size,
        rate: rate(certEarners.size, learners.size),
      },
    },
    tracks: Object.keys(TRACK_LABELS).map((trackKey) => {
      const item = byTrack.get(trackKey) ?? { opened: new Set<string>(), runs: 0, passed: 0 };
      return {
        trackKey,
        label: TRACK_LABELS[trackKey],
        opened: item.opened.size,
        runs: item.runs,
        passed: item.passed,
        rate: rate(item.passed, item.runs),
      };
    }),
    runtimes: Array.from(runtimeStats.entries())
      .map(([runtime, item]) => ({
        runtime,
        label: RUNTIME_LABELS[runtime] ?? runtime,
        containerized: CONTAINER_RUNTIMES.has(runtime),
        runs: item.runs,
        passed: item.passed,
        failed: item.runs - item.passed,
        rate: rate(item.passed, item.runs),
        p95Ms: percentile(item.durations, 0.95),
        totalMinutes: Math.round((item.totalMs / 60_000) * 10) / 10,
      }))
      .sort((a, b) => b.runs - a.runs),
    outcomes: {
      lessonsPassed: allLessons.size,
      lessonLearners: allLessonLearners.size,
      projectsSubmitted: allProjects.size,
      examPassers: allExamPassers.size,
      certificateEarners: allCertificateEarners.size,
      tracks: Object.keys(TRACK_LABELS).map((trackKey) => {
        const item = outcomeMap.get(trackKey)!;
        return {
          trackKey,
          label: TRACK_LABELS[trackKey],
          lessonsPassed: item.lessons.size,
          lessonLearners: item.learners.size,
          projectsSubmitted: item.projects.size,
          examPassers: item.exams.size,
          certificateEarners: item.certificates.size,
        };
      }),
    },
    lessons,
    daily,
  };
}

/** POST /api/analytics：客户端只允许 lesson_open。 */
export async function handleAnalytics(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }
  const user = await getSessionUser(req);
  if (!user) {
    // 访客课时打开不进入内测统计，也不要在浏览器里制造 401 噪音。
    res.statusCode = 204;
    res.end();
    return;
  }
  let body: Record<string, unknown>;
  try {
    body = await readBody(req);
  } catch (error) {
    sendJson(res, 400, { error: error instanceof Error ? error.message : '请求无效' });
    return;
  }
  const name = body.name as AnalyticsEventName;
  if (!CLIENT_EVENTS.has(name)) {
    sendJson(res, 400, { error: '该事件只能由服务端记录' });
    return;
  }
  const trackKey = cleanKey(body.trackKey, 30);
  const chapterKey = cleanKey(body.chapterKey);
  const lessonKey = cleanKey(body.lessonKey);
  if (!trackKey || !chapterKey || !lessonKey) {
    sendJson(res, 400, { error: '缺少课时标识' });
    return;
  }
  const track = getServerTrack(trackKey as Parameters<typeof getServerTrack>[0]);
  const chapter = track?.chapters.find((item) => item.key === chapterKey);
  if (!chapter?.lessons.some((item) => item.key === lessonKey)) {
    sendJson(res, 400, { error: '未知课时' });
    return;
  }
  await recordAnalyticsEvent(user.id, name, { trackKey, chapterKey, lessonKey });
  sendJson(res, 200, { ok: true });
}

/** GET /api/admin/metrics：管理员看板。 */
export async function handleAdminMetrics(req: IncomingMessage, res: ServerResponse): Promise<void> {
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
  if (!user.isAdmin) {
    sendJson(res, 403, { error: '只有管理员可以查看内测指标' });
    return;
  }
  const [events, users] = await Promise.all([readAnalyticsEvents(), Promise.resolve(listUserSummaries())]);
  sendJson(res, 200, buildBetaMetrics(users, events));
}

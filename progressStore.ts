/**
 * 登录用户的学习进度与游戏化快照。
 *
 * 设计要点（2026-12 加固）：
 * - 通关状态（status: 'passed'）是服务端事实：只由 /api/run 真实通过后写入，
 *   客户端 PUT 只能同步代码草稿，不能创建或撤销通关。
 * - 同一用户的读-改-写串行化，避免并发请求互相覆盖。
 * - 文件写入走 writeJsonAtomic，临时文件名唯一，不会出现 rename ENOENT。
 */
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getSessionUser } from './auth';
import { appendAudit } from './audit';
import { writeJsonAtomic } from './server/atomicJson';
import { HttpError, readJsonBody } from './server/http';

const DATA_DIR = path.join(process.cwd(), '.data');
const USERS_DIR = path.join(DATA_DIR, 'users');

const MAX_BODY = 1024 * 1024; // 1MB：全课程初始代码约 118KB，旧值 256KB 容易被撑爆后静默不同步
const MAX_GAMIFICATION_BODY = 64 * 1024;
const XP_PER_LESSON = 20;
const WEEKLY_BONUS_XP = 50;

const SAFE_KEY_RE = /^[a-z0-9:_-]{1,120}$/i;
const SAFE_SYNC_CODE_RE = /^[A-Z0-9]{6}$/;
const SYNC_FILE_RE = /^[A-Z0-9]{6}\.json$/;

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function userProgressFile(uid: string): string {
  return path.join(USERS_DIR, uid, 'progress.json');
}

function userGamificationFile(uid: string): string {
  return path.join(USERS_DIR, uid, 'gamification.json');
}

function syncProgressFile(code: string): string {
  return path.join(USERS_DIR, '_sync', `${code}.json`);
}

function readJsonFile(file: string): JsonRecord {
  try {
    const raw = fs.readFileSync(file, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    return isRecord(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * 同一用户的写操作串行化（内存锁，单进程有效）。
 * 单实例部署下足够；多实例需要换成文件锁或数据库。
 */
const userLocks = new Map<string, Promise<unknown>>();

export function withUserLock<T>(uid: string, task: () => Promise<T>): Promise<T> {
  const previous = userLocks.get(uid) ?? Promise.resolve();
  const next = previous.then(task, task);
  const tail = next.then(
    () => undefined,
    () => undefined,
  );
  userLocks.set(uid, tail);
  void tail.then(() => {
    if (userLocks.get(uid) === tail) userLocks.delete(uid);
  });
  return next;
}

export interface StoredUserProgress {
  progress: JsonRecord;
  updatedAt: number;
}

export function sanitizeProgress(input: unknown): JsonRecord | null {
  if (!isRecord(input)) return null;
  try {
    return JSON.stringify(input).length > MAX_BODY ? null : input;
  } catch {
    return null;
  }
}

export function sanitizeGamification(input: unknown): JsonRecord | null {
  if (!isRecord(input)) return null;
  try {
    return JSON.stringify(input).length > MAX_GAMIFICATION_BODY ? null : input;
  } catch {
    return null;
  }
}

export function isValidSyncCode(code: string): boolean {
  return SAFE_SYNC_CODE_RE.test(code);
}

/**
 * 合并客户端上传的进度与服务端已有进度。
 *
 * - status 只保留服务端记录的 'passed'；客户端传 'passed' 会被丢弃（防止伪造证书），
 *   客户端也无法把已通关改回未通关（防止误清）。
 * - code / lastRunAt 属于草稿数据，允许客户端更新，但会做类型校验。
 */
export function mergeClientProgress(existing: JsonRecord, incoming: JsonRecord): JsonRecord {
  const merged: JsonRecord = {};
  const keys = new Set([...Object.keys(existing), ...Object.keys(incoming)]);
  for (const key of keys) {
    if (!SAFE_KEY_RE.test(key)) continue;
    const serverRecord = isRecord(existing[key]) ? existing[key] : undefined;
    const clientRecord = isRecord(incoming[key]) ? incoming[key] : undefined;
    const next: JsonRecord = { ...(serverRecord ?? {}), ...(clientRecord ?? {}) };
    if (serverRecord?.status === 'passed') next.status = 'passed';
    else delete next.status;
    if (typeof next.code !== 'string') delete next.code;
    if (typeof next.lastRunAt !== 'number' || !Number.isFinite(next.lastRunAt)) delete next.lastRunAt;
    if (Object.keys(next).length === 0) continue;
    merged[key] = next;
  }
  return merged;
}

/**
 * 服务端记录一次真实通关。
 * 只有 /api/run 在测试模式下真实通过（passed > 0）才会调用。
 */
export async function markLessonPassed(
  uid: string,
  trackKey: string,
  chapterKey: string,
  lessonKey: string,
): Promise<boolean> {
  const id = `${trackKey}:${chapterKey}:${lessonKey}`;
  if (!SAFE_KEY_RE.test(id)) return false;
  return withUserLock(uid, async () => {
    const current = await readUserProgress(uid);
    const existing = current.progress[id];
    if (isRecord(existing) && existing.status === 'passed') return false;
    const progress = {
      ...current.progress,
      [id]: { ...(isRecord(existing) ? existing : {}), status: 'passed', lastRunAt: Date.now() },
    };
    await writeJsonAtomic(userProgressFile(uid), { progress, updatedAt: Date.now() }, 0);
    return true;
  });
}

export async function readUserProgress(uid: string): Promise<StoredUserProgress> {
  const data = readJsonFile(userProgressFile(uid));
  return {
    progress: isRecord(data.progress) ? data.progress : {},
    updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : 0,
  };
}

export async function writeUserProgress(uid: string, incoming: JsonRecord): Promise<number> {
  return withUserLock(uid, async () => {
    const current = await readUserProgress(uid);
    const progress = mergeClientProgress(current.progress, incoming);
    const updatedAt = Date.now();
    await writeJsonAtomic(userProgressFile(uid), { progress, updatedAt }, 0);
    return updatedAt;
  });
}

export async function readUserGamification(uid: string): Promise<JsonRecord> {
  const data = readJsonFile(userGamificationFile(uid));
  return isRecord(data.gamification) ? data.gamification : {};
}

/**
 * 游戏化快照落库前的服务端校验：
 * - awarded / weekLessons 只保留服务端确认通关的课时，XP 不超过这些课时应得的上限；
 * - 其余字段（连续天数、每周目标等）保留客户端值，它们不参与证书判定。
 */
export function normalizeGamificationForServer(input: JsonRecord, passedIds: Set<string>): JsonRecord {
  const filterIds = (value: unknown): string[] =>
    Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string' && passedIds.has(id)) : [];
  const awarded = filterIds(input.awarded);
  const weekLessons = filterIds(input.weekLessons);
  const weeklyGoalAwarded = input.weeklyGoalAwarded === true;
  const maxXp = awarded.length * XP_PER_LESSON + (weeklyGoalAwarded ? WEEKLY_BONUS_XP : 0);
  const rawXp = Number(input.xp);
  const xp = Number.isFinite(rawXp) ? Math.max(0, Math.min(Math.floor(rawXp), maxXp)) : 0;
  return { ...input, awarded, weekLessons, weeklyGoalAwarded, xp };
}

export async function writeUserGamification(uid: string, incoming: JsonRecord): Promise<void> {
  await withUserLock(uid, async () => {
    const progress = await readUserProgress(uid);
    const passedIds = new Set(
      Object.entries(progress.progress)
        .filter(([, record]) => isRecord(record) && record.status === 'passed')
        .map(([id]) => id),
    );
    const gamification = normalizeGamificationForServer(incoming, passedIds);
    await writeJsonAtomic(userGamificationFile(uid), { gamification, updatedAt: Date.now() }, 0);
  });
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function parseBody(req: IncomingMessage, maxBytes: number): Promise<JsonRecord> {
  return readJsonBody<JsonRecord>(req, maxBytes, '同步内容过大，请清理部分课时代码后重试');
}

export async function handleUserProgress(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const user = await getSessionUser(req);
  if (!user) {
    sendJson(res, 401, { error: '请先登录' });
    return;
  }
  if (req.method === 'GET') {
    const data = await readUserProgress(user.id);
    sendJson(res, 200, data);
    return;
  }
  if (req.method !== 'PUT') {
    sendJson(res, 405, { error: '方法不允许' });
    return;
  }
  let body: JsonRecord;
  try {
    body = await parseBody(req, MAX_BODY + 64 * 1024);
  } catch (error) {
    if (error instanceof HttpError) {
      sendJson(res, error.status, { error: error.message });
      return;
    }
    throw error;
  }
  const progress = sanitizeProgress(body.progress);
  if (!progress) {
    sendJson(res, 400, { error: 'progress 必须是对象且不超过 1MB' });
    return;
  }
  const updatedAt = await writeUserProgress(user.id, progress);
  appendAudit(user.id, 'progress.sync', `${Object.keys(progress).length} lessons`);
  sendJson(res, 200, { updatedAt });
}

export async function handleUserGamification(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const user = await getSessionUser(req);
  if (!user) {
    sendJson(res, 401, { error: '请先登录' });
    return;
  }
  if (req.method === 'GET') {
    const data = await readUserGamification(user.id);
    sendJson(res, 200, { gamification: data });
    return;
  }
  if (req.method !== 'PUT') {
    sendJson(res, 405, { error: '方法不允许' });
    return;
  }
  let body: JsonRecord;
  try {
    body = await parseBody(req, MAX_GAMIFICATION_BODY + 8 * 1024);
  } catch (error) {
    if (error instanceof HttpError) {
      sendJson(res, error.status, { error: error.message });
      return;
    }
    throw error;
  }
  const gamification = sanitizeGamification(body.gamification);
  if (!gamification) {
    sendJson(res, 400, { error: 'gamification 必须是对象且不超过 64KB' });
    return;
  }
  await writeUserGamification(user.id, gamification);
  appendAudit(user.id, 'gamification.sync');
  sendJson(res, 200, { ok: true });
}

export interface ProgressSnapshot {
  progress: JsonRecord;
  gamification: JsonRecord;
}

function cloneSnapshot(data: JsonRecord): ProgressSnapshot {
  return {
    progress: isRecord(data.progress) ? data.progress : {},
    gamification: isRecord(data.gamification) ? data.gamification : {},
  };
}

export async function handleProgressSync(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const code = (url.searchParams.get('code') ?? '').toUpperCase();
  if (!isValidSyncCode(code)) {
    sendJson(res, 400, { error: '同步码必须是 6 位大写字母或数字' });
    return;
  }
  const file = syncProgressFile(code);
  if (req.method === 'GET') {
    if (!fs.existsSync(file)) {
      sendJson(res, 404, { error: '同步码不存在' });
      return;
    }
    sendJson(res, 200, cloneSnapshot(readJsonFile(file)));
    return;
  }
  if (req.method !== 'PUT') {
    sendJson(res, 405, { error: '方法不允许' });
    return;
  }
  let body: JsonRecord;
  try {
    body = await parseBody(req, MAX_BODY + MAX_GAMIFICATION_BODY + 64 * 1024);
  } catch (error) {
    if (error instanceof HttpError) {
      sendJson(res, error.status, { error: error.message });
      return;
    }
    throw error;
  }
  const progress = sanitizeProgress(body.progress ?? {});
  const gamification = sanitizeGamification(body.gamification ?? {});
  if (!progress || !gamification) {
    sendJson(res, 400, { error: 'progress / gamification 必须是对象且不超过大小上限' });
    return;
  }
  if (!SYNC_FILE_RE.test(path.basename(file))) {
    sendJson(res, 400, { error: '同步码非法' });
    return;
  }
  await writeJsonAtomic(file, { progress, gamification, updatedAt: Date.now() }, 0);
  sendJson(res, 200, { ok: true });
}
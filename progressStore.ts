/**
 * 进度存储：
 * - 匿名同步（MVP）：6 位同步码 + 服务端 JSON 文件，知道码即可读写，适合临时分享；
 * - 登录用户：/api/me/progress 与 /api/me/gamification，按会话用户隔离，见文件底部。
 *
 * 单实例文件存储，不是多实例数据库；公开生产应换 Postgres + 权限审计。
 */
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getSessionUser } from './auth';
import { appendAudit } from './audit';

const DATA_DIR = path.join(process.cwd(), '.data', 'progress');
const USER_DIR = path.join(process.cwd(), '.data', 'users');
const CODE_RE = /^[A-Z0-9]{6}$/;
const MAX_BODY = 256 * 1024;
const MAX_GAMIFICATION_BODY = 64 * 1024;

export function isValidSyncCode(code: string): boolean {
  return CODE_RE.test(code);
}

export function sanitizeProgress(input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const json = JSON.stringify(input);
  if (json.length > MAX_BODY) return null;
  return input as Record<string, unknown>;
}

/** 游戏化快照（XP、连学、周目标）比进度小，单独限制体积。 */
export function sanitizeGamification(input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const json = JSON.stringify(input);
  if (json.length > MAX_GAMIFICATION_BODY) return null;
  return input as Record<string, unknown>;
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function fileFor(code: string): string {
  return path.join(DATA_DIR, `${code}.json`);
}

function readBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > MAX_BODY) {
        req.destroy();
        reject(new Error('请求体过大'));
      }
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(data));
      } catch {
        reject(new Error('请求体不是合法 JSON'));
      }
    });
    req.on('error', reject);
  });
}

export async function handleProgressSync(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const code = (url.searchParams.get('code') ?? '').toUpperCase();
  if (!isValidSyncCode(code)) {
    sendJson(res, 400, { error: '同步码必须是 6 位大写字母或数字' });
    return;
  }

  if (req.method === 'GET') {
    try {
      const raw = await fs.promises.readFile(fileFor(code), 'utf-8');
      const data = JSON.parse(raw) as { progress?: unknown; updatedAt?: number };
      sendJson(res, 200, {
        code,
        progress: data.progress ?? {},
        updatedAt: data.updatedAt ?? 0,
      });
    } catch {
      sendJson(res, 404, { error: '该同步码还没有上传过进度' });
    }
    return;
  }

  if (req.method === 'PUT' || req.method === 'POST') {
    let body: unknown;
    try {
      body = await readBody(req);
    } catch (e) {
      sendJson(res, 400, { error: e instanceof Error ? e.message : '请求无效' });
      return;
    }
    const record = body as { progress?: unknown };
    const progress = sanitizeProgress(record?.progress);
    if (!progress) {
      sendJson(res, 400, { error: 'progress 必须是不超过 256KB 的对象' });
      return;
    }
    await fs.promises.mkdir(DATA_DIR, { recursive: true });
    const updatedAt = Date.now();
    await fs.promises.writeFile(fileFor(code), JSON.stringify({ progress, updatedAt }), 'utf-8');
    sendJson(res, 200, { code, updatedAt });
    return;
  }

  res.statusCode = 405;
  res.end('Method Not Allowed');
}

function userProgressFile(uid: string): string {
  return path.join(USER_DIR, uid, 'progress.json');
}

export interface StoredUserProgress {
  progress: Record<string, unknown>;
  updatedAt: number;
}

export async function readUserProgress(uid: string): Promise<StoredUserProgress> {
  try {
    const raw = await fs.promises.readFile(userProgressFile(uid), 'utf-8');
    const data = JSON.parse(raw) as { progress?: unknown; updatedAt?: number };
    return {
      progress: (data.progress ?? {}) as Record<string, unknown>,
      updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : 0,
    };
  } catch {
    return { progress: {}, updatedAt: 0 };
  }
}

export async function writeUserProgress(
  uid: string,
  progress: Record<string, unknown>,
): Promise<number> {
  const dir = path.dirname(userProgressFile(uid));
  await fs.promises.mkdir(dir, { recursive: true });
  const updatedAt = Date.now();
  const tmp = `${userProgressFile(uid)}.${process.pid}.tmp`;
  await fs.promises.writeFile(tmp, JSON.stringify({ progress, updatedAt }), 'utf-8');
  await fs.promises.rename(tmp, userProgressFile(uid));
  appendAudit(uid, 'progress.sync', `${Object.keys(progress).length} 个课时`);
  return updatedAt;
}

function userGamificationFile(uid: string): string {
  return path.join(USER_DIR, uid, 'gamification.json');
}

export interface StoredUserGamification {
  gamification: Record<string, unknown>;
  updatedAt: number;
}

export async function readUserGamification(uid: string): Promise<StoredUserGamification> {
  try {
    const raw = await fs.promises.readFile(userGamificationFile(uid), 'utf-8');
    const data = JSON.parse(raw) as { gamification?: unknown; updatedAt?: number };
    return {
      gamification: (data.gamification ?? {}) as Record<string, unknown>,
      updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : 0,
    };
  } catch {
    return { gamification: {}, updatedAt: 0 };
  }
}

export async function writeUserGamification(
  uid: string,
  gamification: Record<string, unknown>,
): Promise<number> {
  const file = userGamificationFile(uid);
  await fs.promises.mkdir(path.dirname(file), { recursive: true });
  const updatedAt = Date.now();
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.promises.writeFile(tmp, JSON.stringify({ gamification, updatedAt }), 'utf-8');
  await fs.promises.rename(tmp, file);
  appendAudit(uid, 'gamification.sync', `XP ${String(gamification.xp ?? 0)}`);
  return updatedAt;
}

/**
 * 登录用户的云端进度：GET/PUT /api/me/progress
 * 与匿名同步码分开存储；必须携带有效会话 Cookie。
 */
export async function handleUserProgress(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const user = await getSessionUser(req);
  if (!user) {
    sendJson(res, 401, { error: '请先登录' });
    return;
  }
  if (req.method === 'GET') {
    const data = await readUserProgress(user.id);
    sendJson(res, 200, { progress: data.progress, updatedAt: data.updatedAt });
    return;
  }
  if (req.method === 'PUT' || req.method === 'POST') {
    let body: unknown;
    try {
      body = await readBody(req);
    } catch (e) {
      sendJson(res, 400, { error: e instanceof Error ? e.message : '请求无效' });
      return;
    }
    const progress = sanitizeProgress((body as { progress?: unknown })?.progress);
    if (!progress) {
      sendJson(res, 400, { error: 'progress 必须是不超过 256KB 的对象' });
      return;
    }
    const updatedAt = await writeUserProgress(user.id, progress);
    sendJson(res, 200, { updatedAt });
    return;
  }
  res.statusCode = 405;
  res.end('Method Not Allowed');
}

/**
 * 登录用户的游戏化快照：GET/PUT /api/me/gamification
 * 与课时进度分开存储，避免证书校验把 XP 字段误当成课时。
 */
export async function handleUserGamification(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const user = await getSessionUser(req);
  if (!user) {
    sendJson(res, 401, { error: '请先登录' });
    return;
  }
  if (req.method === 'GET') {
    const data = await readUserGamification(user.id);
    sendJson(res, 200, { gamification: data.gamification, updatedAt: data.updatedAt });
    return;
  }
  if (req.method === 'PUT' || req.method === 'POST') {
    let body: unknown;
    try {
      body = await readBody(req);
    } catch (e) {
      sendJson(res, 400, { error: e instanceof Error ? e.message : '请求无效' });
      return;
    }
    const gamification = sanitizeGamification((body as { gamification?: unknown })?.gamification);
    if (!gamification) {
      sendJson(res, 400, { error: 'gamification 必须是不超过 64KB 的对象' });
      return;
    }
    const updatedAt = await writeUserGamification(user.id, gamification);
    sendJson(res, 200, { updatedAt });
    return;
  }
  res.statusCode = 405;
  res.end('Method Not Allowed');
}

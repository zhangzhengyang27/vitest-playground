/**
 * 单实例账号系统（无外部依赖）
 *
 * - 密码：scrypt + 随机 salt，绝不存明文；
 * - 会话：HMAC-SHA256 签名的 HttpOnly Cookie，7 天过期；
 * - 存储：.data/users.json（原子写），适合单机/小团队；
 * - 边界：没有邮箱验证、找回密码、OAuth、多实例共享数据库。
 *   公开生产应换成 Postgres + 成熟身份服务。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { appendAudit } from './audit';
import { writeJsonAtomicSync } from './server/atomicJson';
import { clientIp, createRateLimiter, HttpError, readJsonBody } from './server/http';

const DATA_DIR = path.join(process.cwd(), '.data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const SECRET_FILE = path.join(DATA_DIR, 'auth-secret');
const COOKIE = 'vp_session';
const SESSION_TTL = 7 * 24 * 3600;

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: number;
  /** 修改密码时递增，使旧签名会话立即失效 */
  sessionVersion?: number;
}

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  createdAt: number;
  isAdmin: boolean;
}

export function isAdminEmail(email: string): boolean {
  const allow = (process.env.COMMUNITY_ADMIN_EMAILS ?? '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return allow.includes(email.trim().toLowerCase());
}

function toPublic(user: UserRecord): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
    isAdmin: isAdminEmail(user.email),
  };
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

/** 会话密钥只读一次磁盘：每个带 cookie 的请求都会验签，重复 readFileSync 会拖慢所有接口。 */
let cachedSecret: string | null = null;

function getSecret(): string {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  if (cachedSecret) return cachedSecret;
  ensureDataDir();
  try {
    cachedSecret = fs.readFileSync(SECRET_FILE, 'utf-8').trim();
  } catch {
    cachedSecret = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(SECRET_FILE, cachedSecret, { encoding: 'utf-8', mode: 0o600 });
  }
  return cachedSecret;
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url');
}

function sign(value: string): string {
  return crypto.createHmac('sha256', getSecret()).update(value).digest('base64url');
}

function issueSession(userId: string, version = 0): string {
  const payload = b64url(
    JSON.stringify({
      uid: userId,
      ver: version,
      exp: Math.floor(Date.now() / 1000) + SESSION_TTL,
    }),
  );
  return `${payload}.${sign(payload)}`;
}

function parseSession(req: IncomingMessage): { uid: string; ver: number } | null {
  const raw = req.headers.cookie ?? '';
  const match = raw.split(';').map((s) => s.trim()).find((s) => s.startsWith(`${COOKIE}=`));
  if (!match) return null;
  let token: string;
  try {
    token = decodeURIComponent(match.slice(COOKIE.length + 1));
  } catch {
    return null;
  }
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      uid?: string;
      ver?: number;
      exp?: number;
    };
    if (!data.uid || !data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return { uid: data.uid, ver: typeof data.ver === 'number' ? data.ver : 0 };
  } catch {
    return null;
  }
}

function readUsers(): UserRecord[] {
  ensureDataDir();
  try {
    const raw = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8')) as UserRecord[];
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function writeUsers(users: UserRecord[]) {
  ensureDataDir();
  writeJsonAtomicSync(USERS_FILE, users, 2);
}

const scryptAsync = promisify(crypto.scrypt);

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt}:${hash.toString('hex')}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  // 异步 scrypt：同步版本会阻塞事件循环约 100ms，并发登录时拖慢所有正在跑的测试
  const actual = (await scryptAsync(password, salt, 64)) as Buffer;
  const expected = Buffer.from(hash, 'hex');
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

export async function getSessionUser(req: IncomingMessage): Promise<PublicUser | null> {
  const session = parseSession(req);
  if (!session) return null;
  const user = readUsers().find((u) => u.id === session.uid);
  if (!user) return null;
  if ((user.sessionVersion ?? 0) !== session.ver) return null;
  return toPublic(user);
}

export function findUserByEmail(email: string): UserRecord | undefined {
  return readUsers().find((u) => u.email === email.trim().toLowerCase());
}

export function getUserRecord(id: string): UserRecord | undefined {
  return readUsers().find((u) => u.id === id);
}

/** 只暴露运营指标需要的账号字段，不把密码哈希带出账号模块。 */
export function listUserSummaries(): Array<Pick<UserRecord, 'id' | 'name' | 'email' | 'createdAt'>> {
  return readUsers().map(({ id, name, email, createdAt }) => ({ id, name, email, createdAt }));
}

export function saveUserRecord(user: UserRecord): void {
  const users = readUsers();
  const index = users.findIndex((u) => u.id === user.id);
  if (index >= 0) users[index] = user;
  else users.push(user);
  writeUsers(users);
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function setSessionCookie(res: ServerResponse, token: string | null) {
  const secure = process.env.COOKIE_SECURE === 'true';
  const value = token
    ? `${COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL}${secure ? '; Secure' : ''}`
    : `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure ? '; Secure' : ''}`;
  res.setHeader('Set-Cookie', value);
}

/** 登录/注册/改密的尝试频率：20 次/分钟/IP，带过期清理，Map 不会无限增长。 */
const attempts = createRateLimiter(20, 60_000, 2000);

function allowAttempt(ip: string): boolean {
  return attempts.allow(ip);
}

function ipOf(req: IncomingMessage): string {
  return clientIp(req);
}

function validEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 120;
}

export async function handleAuth(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const action = url.pathname.split('/').filter(Boolean).pop() ?? '';
  if (req.method === 'GET' && action === 'me') {
    sendJson(res, 200, { user: await getSessionUser(req) });
    return;
  }
  if (req.method === 'POST' && action === 'logout') {
    const current = await getSessionUser(req);
    if (current) appendAudit(current.id, 'account.logout', `IP ${ipOf(req)}`);
    setSessionCookie(res, null);
    sendJson(res, 200, { ok: true });
    return;
  }
  if (req.method === 'POST' && action === 'change-password') {
    const current = await getSessionUser(req);
    if (!current) {
      sendJson(res, 401, { error: '请先登录' });
      return;
    }
    if (!allowAttempt(ipOf(req))) {
      sendJson(res, 429, { error: '尝试太频繁，请稍后再试' });
      return;
    }
    let body: Record<string, unknown>;
    try {
      body = await readJsonBody(req, 32 * 1024, '请求体过大');
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 400;
      sendJson(res, status, { error: e instanceof Error ? e.message : '请求无效' });
      return;
    }
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    if (newPassword.length < 8 || newPassword.length > 72) {
      sendJson(res, 400, { error: '新密码长度需为 8-72 个字符' });
      return;
    }
    const record = getUserRecord(current.id);
    if (!record || !(await verifyPassword(currentPassword, record.passwordHash))) {
      sendJson(res, 401, { error: '当前密码不正确' });
      return;
    }
    const nextVersion = (record.sessionVersion ?? 0) + 1;
    const updated: UserRecord = {
      ...record,
      passwordHash: await hashPassword(newPassword),
      sessionVersion: nextVersion,
    };
    saveUserRecord(updated);
    // 换发当前会话；其它旧会话因 sessionVersion 不匹配立即失效
    setSessionCookie(res, issueSession(updated.id, nextVersion));
    appendAudit(updated.id, 'account.password_changed', `IP ${ipOf(req)}`);
    sendJson(res, 200, { user: toPublic(updated) });
    return;
  }
  if (req.method !== 'POST' || (action !== 'register' && action !== 'login')) {
    sendJson(res, 404, { error: '未知账号接口' });
    return;
  }
  if (!allowAttempt(ipOf(req))) {
    sendJson(res, 429, { error: '尝试太频繁，请稍后再试' });
    return;
  }
  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req, 32 * 1024, '请求体过大');
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 400;
    sendJson(res, status, { error: e instanceof Error ? e.message : '请求无效' });
    return;
  }
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!validEmail(email)) {
    sendJson(res, 400, { error: '邮箱格式不正确' });
    return;
  }
  if (password.length < 8 || password.length > 72) {
    sendJson(res, 400, { error: '密码长度需为 8-72 个字符' });
    return;
  }

  if (action === 'register') {
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 30) : '';
    if (!name) {
      sendJson(res, 400, { error: '昵称不能为空' });
      return;
    }
    if (findUserByEmail(email)) {
      sendJson(res, 409, { error: '该邮箱已注册' });
      return;
    }
    const user: UserRecord = {
      id: `u_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`,
      email,
      name,
      passwordHash: await hashPassword(password),
      createdAt: Date.now(),
    };
    saveUserRecord(user);
    setSessionCookie(res, issueSession(user.id));
    appendAudit(user.id, 'account.register', `IP ${ipOf(req)}`);
    sendJson(res, 201, { user: toPublic(user) });
    return;
  }

  const user = findUserByEmail(email);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    sendJson(res, 401, { error: '邮箱或密码错误' });
    return;
  }
  setSessionCookie(res, issueSession(user.id, user.sessionVersion ?? 0));
  appendAudit(user.id, 'account.login', `IP ${ipOf(req)}`);
  sendJson(res, 200, { user: toPublic(user) });
}

/**
 * 账号活动审计：追加写 .data/audit.log（JSON Lines），按用户读取最近事件。
 * 仅用于单实例演示；生产应写数据库/日志系统，并做保留期与脱敏。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getSessionUser } from './auth';

const DATA_DIR = path.join(process.cwd(), '.data');
const AUDIT_FILE = path.join(DATA_DIR, 'audit.log');
const MAX_READ = 100;

export interface AuditEvent {
  id: string;
  userId: string;
  action: string;
  detail?: string;
  at: number;
}

export function appendAudit(userId: string, action: string, detail?: string): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const event: AuditEvent = {
      id: `a_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`,
      userId,
      action,
      detail,
      at: Date.now(),
    };
    fs.appendFileSync(AUDIT_FILE, `${JSON.stringify(event)}\n`, 'utf-8');
  } catch {
    // 审计失败不能阻断主流程
  }
}

export function readAudit(userId: string, limit = 20): AuditEvent[] {
  try {
    const lines = fs.readFileSync(AUDIT_FILE, 'utf-8').trim().split('\n').filter(Boolean);
    const events: AuditEvent[] = [];
    for (let i = lines.length - 1; i >= 0 && events.length < Math.min(limit, MAX_READ); i -= 1) {
      try {
        const event = JSON.parse(lines[i]) as AuditEvent;
        if (event.userId === userId) events.push(event);
      } catch {
        // 跳过损坏行
      }
    }
    return events;
  } catch {
    return [];
  }
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

/** GET /api/me/audit：当前登录用户最近 20 条活动。 */
export async function handleMyAudit(req: IncomingMessage, res: ServerResponse): Promise<void> {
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
  sendJson(res, 200, { events: readAudit(user.id) });
}

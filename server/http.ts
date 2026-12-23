/**
 * 服务端 HTTP 小工具：请求体读取、可信客户端 IP、滑动窗口限流。
 *
 * 之前的 readBody 在超限时直接 `req.destroy()`，连接被重置，
 * 浏览器只会看到「网络错误」，拿不到服务端想返回的 400/413 文案。
 * 这里改成「继续 drain、丢弃超限数据、正常回包」。
 */
import type { IncomingMessage } from 'node:http';

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

export type JsonRecord = Record<string, unknown>;

/**
 * 读取并解析 JSON 请求体；超过 maxBytes 抛 HttpError(413)，不是合法对象抛 HttpError(400)。
 * 超限后不再缓存数据，但仍然读完请求流，保证响应能送达客户端。
 */
export function readJsonBody<T = JsonRecord>(req: IncomingMessage, maxBytes: number, tooLargeMessage = '提交内容过大'): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    let tooLarge = false;
    let settled = false;

    const fail = (error: Error) => {
      if (settled) return;
      settled = true;
      reject(error);
    };
    const done = (value: T) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    req.on('data', (chunk: Buffer) => {
      if (settled) return;
      size += chunk.length;
      if (size > maxBytes) {
        tooLarge = true;
        chunks.length = 0;
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      if (tooLarge) {
        fail(new HttpError(413, tooLargeMessage));
        return;
      }
      try {
        const raw = Buffer.concat(chunks).toString('utf-8');
        const parsed = JSON.parse(raw || '{}') as unknown;
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new HttpError(400, '请求体必须是 JSON 对象');
        }
        done(parsed as T);
      } catch (error) {
        fail(error instanceof HttpError ? error : new HttpError(400, '请求体不是合法 JSON'));
      }
    });

    req.on('error', (error) => fail(error instanceof Error ? error : new Error(String(error))));
  });
}

/**
 * 客户端 IP。
 * 只有显式配置 TRUST_PROXY=true 时才信任 X-Forwarded-For / X-Real-IP：
 * 默认直连部署下请求头可以被任意伪造，信任它等于让登录限流失效。
 */
export function clientIp(req: IncomingMessage): string {
  if (process.env.TRUST_PROXY === 'true') {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded) {
      const first = forwarded.split(',')[0]?.trim();
      if (first) return first;
    }
    const realIp = req.headers['x-real-ip'];
    if (typeof realIp === 'string' && realIp) return realIp;
  }
  return req.socket?.remoteAddress ?? 'unknown';
}

export interface RateLimiter {
  allow(key: string, now?: number): boolean;
  size(): number;
}

/**
 * 滑动窗口限流器，带过期清理：Map 不会随 IP 数量无限增长。
 */
export function createRateLimiter(limit: number, windowMs = 60_000, maxKeys = 2000): RateLimiter {
  const hits = new Map<string, number[]>();

  const sweep = (now: number) => {
    for (const [key, times] of hits) {
      const alive = times.filter((at) => at > now - windowMs);
      if (alive.length === 0) hits.delete(key);
      else hits.set(key, alive);
    }
  };

  return {
    allow(key: string, now = Date.now()): boolean {
      const recent = (hits.get(key) ?? []).filter((at) => at > now - windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return false;
      }
      recent.push(now);
      hits.set(key, recent);
      if (hits.size > maxKeys) sweep(now);
      return true;
    },
    size(): number {
      return hits.size;
    },
  };
}
/**
 * 最早加载的 .env 引导（必须在任何服务端模块之前 import）。
 *
 * 背景：很多服务端模块在**顶层**读 process.env（并发上限、镜像名、数据库账号等）。
 * 而 `vite.config.ts` 里的 loadEnv 注入发生在 defineConfig 回调执行时——那时所有
 * import 的 handler 模块早已求值完毕，.env 里的运维参数根本读不到。
 *
 * 这个模块不依赖 vite：自己解析 .env / .env.local，并在 vite.config.ts 的第一行
 * 被 import，利用 ESM 按声明顺序求值的规则，保证先注入再加载其它模块。
 *
 * 规则与 Vite 保持一致：已存在的 process.env 优先（shell 变量覆盖文件值）。
 */
import fs from 'node:fs';
import path from 'node:path';

function parseDotEnv(raw: string, into: Record<string, string>): void {
  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const match = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!match) continue;
    const key = match[1];
    let value = match[2] ?? '';
    const quoted = /^(['"])([\s\S]*)\1$/.exec(value);
    if (quoted) {
      value = quoted[2];
      if (quoted[1] === '"') value = value.replace(/\\n/g, '\n');
    } else {
      // 未加引号时去掉行尾注释：只有空白 + # 之后才算注释
      const hashAt = value.search(/\s#/);
      if (hashAt >= 0) value = value.slice(0, hashAt);
      value = value.trim();
    }
    into[key] = value;
  }
}

/** 读取目录下的 .env 与 .env.local，返回合并结果（.env.local 覆盖 .env）。 */
export function readDotEnv(dir: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const name of ['.env', '.env.local']) {
    const file = path.join(dir, name);
    try {
      parseDotEnv(fs.readFileSync(file, 'utf-8'), result);
    } catch {
      // 文件不存在或不可读都跳过
    }
  }
  return result;
}

/** 把 .env 注入 process.env（不覆盖已有值），返回实际写入的键。 */
export function loadDotEnv(dir = process.cwd()): string[] {
  const parsed = readDotEnv(dir);
  const applied: string[] = [];
  for (const [key, value] of Object.entries(parsed)) {
    if (process.env[key] !== undefined) continue;
    process.env[key] = value;
    applied.push(key);
  }
  return applied;
}

loadDotEnv();
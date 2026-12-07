/**
 * 在一次性临时目录里执行 Node 脚本。
 *
 * 只负责“把文件跑起来并收集 stdout/stderr”，不注入测试；调用方决定脚本来源。
 * Node 22 的 --experimental-strip-types 负责去掉 TS 类型标注。
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { buildChildEnv, RUNS_ROOT } from '../../vitestServerRunner';
import type { RunResult } from '../../src/pages/vitest-learn/types';

const DEFAULT_TIMEOUT = 10_000;
const MAX_OUTPUT = 80_000;

function killGroup(pid: number | undefined) {
  if (!pid) return;
  try {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', String(pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      process.kill(-pid, 'SIGKILL');
    }
  } catch {
    // 进程可能已经退出
  }
}

export interface NodeScriptOptions {
  source: string;
  /** 临时目录里的文件名，如 preview.ts / test-demo.ts */
  fileName: string;
  signal?: AbortSignal;
  timeoutMs?: number;
  /** 成功但没有 stdout 时的提示 */
  emptyOutputMessage: string;
  /** 失败且没有 stdout/stderr 时的提示 */
  failureMessage: string;
}

export async function runNodeScript(options: NodeScriptOptions): Promise<RunResult> {
  const { source, fileName, signal } = options;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT;
  await fs.promises.mkdir(RUNS_ROOT, { recursive: true });
  const runDir = await fs.promises.mkdtemp(path.join(RUNS_ROOT, 'preview-'));
  const file = path.join(runDir, path.basename(fileName));

  try {
    await fs.promises.writeFile(file, source, 'utf-8');

    return await new Promise<RunResult>((resolve) => {
      let settled = false;
      let timedOut = false;
      let out = '';
      let timer: NodeJS.Timeout | undefined;

      const finish = (result: RunResult) => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        resolve(result);
      };

      const child = spawn(process.execPath, ['--experimental-strip-types', file], {
        cwd: runDir,
        env: buildChildEnv(runDir),
        detached: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      });

      const onAbort = () => {
        killGroup(child.pid);
        finish({
          success: false,
          output: '已取消本次运行',
          passed: 0,
          failed: 0,
          kind: 'run',
        });
      };

      if (signal) {
        if (signal.aborted) {
          onAbort();
          return;
        }
        signal.addEventListener('abort', onAbort, { once: true });
      }

      const append = (chunk: Buffer) => {
        if (out.length >= MAX_OUTPUT) return;
        out += chunk.toString('utf-8');
        if (out.length > MAX_OUTPUT) out = out.slice(0, MAX_OUTPUT) + '\n…（输出过长，已截断）';
      };
      child.stdout?.on('data', append);
      child.stderr?.on('data', append);

      timer = setTimeout(() => {
        timedOut = true;
        killGroup(child.pid);
      }, timeoutMs);

      child.on('close', (code) => {
        signal?.removeEventListener('abort', onAbort);
        const success = !timedOut && code === 0;
        const body = out.trim();
        finish({
          success,
          output: timedOut
            ? `代码运行超过 ${timeoutMs / 1000} 秒，已终止。\n${body.slice(-3000)}`
            : body || (success ? options.emptyOutputMessage : options.failureMessage),
          passed: 0,
          failed: success ? 0 : 1,
          kind: 'run',
        });
      });

      child.on('error', (error) => {
        signal?.removeEventListener('abort', onAbort);
        finish({
          success: false,
          output: `无法启动代码运行进程：${error.message}`,
          passed: 0,
          failed: 1,
          kind: 'run',
        });
      });
    });
  } finally {
    await fs.promises.rm(runDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

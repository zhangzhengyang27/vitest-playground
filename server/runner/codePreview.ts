/**
 * 课时「运行代码」：只执行用户当前文件，不注入测试、不跑断言。
 *
 * 与 Vitest 运行器分开，避免把“代码能不能跑”和“测试过不过”混成同一个动作。
 * 当前支持前端 TS/JS 课时；纯函数型 jsdom 课时可通过 `preview` 追加一段示例调用，
 * 让用户不用自己写 console.log 也能看到真实输出。Node 22 的
 * `--experimental-strip-types` 负责去掉类型标注，子进程独立临时目录执行。
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { buildChildEnv, RUNS_ROOT } from '../../vitestServerRunner';
import type { Lesson, RunResult } from '../../src/pages/vitest-learn/types';

const PREVIEW_TIMEOUT = 10_000;
const MAX_OUTPUT = 80_000;

/** 只有 TDD 前端课时、且不是浏览器组件/Next/Playwright 时，才适合直接跑模块。 */
export function canPreviewLesson(lesson: Lesson): boolean {
  if (!lesson.grader) return false;
  if (lesson.previewKind === 'jsdom') return false;
  if (lesson.runtime && lesson.runtime !== 'vitest') return false;
  if (lesson.environment === 'jsdom' && !lesson.preview?.trim()) return false;
  const entry = lesson.entry?.trim() || 'lesson.ts';
  return entry.endsWith('.ts') || entry.endsWith('.js');
}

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

export async function runCodePreview(
  lesson: Lesson,
  userCode: string,
  signal?: AbortSignal,
): Promise<RunResult> {
  if (!canPreviewLesson(lesson)) {
    return {
      success: false,
      output: '本课暂不支持独立运行代码；可以先使用「运行测试」验证。',
      passed: 0,
      failed: 1,
      kind: 'run',
    };
  }

  await fs.promises.mkdir(RUNS_ROOT, { recursive: true });
  const runDir = await fs.promises.mkdtemp(path.join(RUNS_ROOT, 'preview-'));
  const entry = path.basename(lesson.entry?.trim() || 'lesson.ts');
  const file = path.join(runDir, entry);
  const preview = lesson.preview?.trim();
  const source = preview
    ? `${userCode.replace(/\s*$/, '')}\n\n// 服务端提供的运行示例\n${preview}\n`
    : userCode;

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

      const child = spawn(
        process.execPath,
        ['--experimental-strip-types', file],
        {
          cwd: runDir,
          env: buildChildEnv(runDir),
          detached: true,
          stdio: ['ignore', 'pipe', 'pipe'],
        },
      );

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
      }, PREVIEW_TIMEOUT);

      child.on('close', (code) => {
        signal?.removeEventListener('abort', onAbort);
        const success = !timedOut && code === 0;
        const body = out.trim();
        finish({
          success,
          output: timedOut
            ? `代码运行超过 ${PREVIEW_TIMEOUT / 1000} 秒，已终止。\n${body.slice(-3000)}`
            : body ||
              (success
                ? '代码已运行，但没有输出。可以在代码末尾写 console.log(...) 查看结果。'
                : '代码运行失败，没有输出。请检查语法或运行错误。'),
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

/**
 * jsdom / React 课时的「运行代码」。
 *
 * 前端纯函数课时由 `codePreview.ts` 直接跑 Node；组件与 DOM 课时需要 JSX 和浏览器
 * 全局对象，因此这里用 esbuild 把「用户入口 + 课时的 preview 示例」打成一个临时 ESM，
 * 再在独立子进程里用 happy-dom + react-dom/server 执行，只返回渲染/调用结果。
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { build as esbuildBuild } from 'esbuild';
import { buildChildEnv, RUNS_ROOT } from '../../vitestServerRunner';
import type { Lesson, RunResult } from '../../src/pages/vitest-learn/types';

const ROOT = process.cwd();
const PREVIEW_TIMEOUT = 15_000;
const MAX_OUTPUT = 80_000;

function isSafeRelativeFile(name: string): boolean {
  if (!name || name.includes('\\') || name.startsWith('/') || name.includes('..')) return false;
  return name.split('/').every((part) => part.length > 0 && /^[A-Za-z0-9._\-\[\]()]+$/.test(part));
}

/** 只有显式标记 previewKind: 'jsdom' 的 jsdom 课时才走这条链路。 */
export function canPreviewJsdomLesson(lesson: Lesson): boolean {
  return (
    lesson.environment === 'jsdom' &&
    lesson.previewKind === 'jsdom' &&
    Boolean(lesson.grader) &&
    Boolean(lesson.preview?.trim()) &&
    (!lesson.runtime || lesson.runtime === 'vitest')
  );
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
    // 进程可能已经退出。
  }
}

function buildHarness(importPath: string, preview: string): string {
  return `import { Window } from 'happy-dom';

const window = new Window({ url: 'http://localhost/' });
globalThis.window = window;
globalThis.document = window.document;
globalThis.localStorage = window.localStorage;
globalThis.HTMLElement = window.HTMLElement;
globalThis.HTMLFormElement = window.HTMLFormElement;
globalThis.HTMLInputElement = window.HTMLInputElement;
globalThis.Event = window.Event;
globalThis.MouseEvent = window.MouseEvent;
globalThis.KeyboardEvent = window.KeyboardEvent;
globalThis.Node = window.Node;
globalThis.DOMParser = window.DOMParser;
globalThis.FormData = window.FormData;
globalThis.getComputedStyle = window.getComputedStyle.bind(window);

const React = await import('react');
const { renderToStaticMarkup } = await import('react-dom/server');
const lesson = await import('${importPath}');

const output = await (async () => {
${preview}
})();

if (output !== undefined) {
  console.log(typeof output === 'string' ? output : JSON.stringify(output, null, 2));
}
`;
}

export async function runJsdomCodePreview(
  lesson: Lesson,
  userCode: string,
  signal?: AbortSignal,
): Promise<RunResult> {
  if (!canPreviewJsdomLesson(lesson)) {
    return {
      success: false,
      output: '本课暂不支持独立运行代码；可以先使用「运行测试」验证。',
      passed: 0,
      failed: 1,
      kind: 'run',
    };
  }

  const entry = path.basename(lesson.entry?.trim() || 'lesson.tsx');
  const entryBase = entry.replace(/\.(tsx|ts|jsx|js)$/i, '');
  const entryExt = entry.endsWith('.ts') ? '.ts' : entry.endsWith('.js') ? '.js' : entry.endsWith('.jsx') ? '.jsx' : '.tsx';
  const importPath = `./${entryBase}${entryExt}`;
  const preview = lesson.preview!.trim();

  await fs.promises.mkdir(RUNS_ROOT, { recursive: true });
  const runDir = await fs.promises.mkdtemp(path.join(RUNS_ROOT, 'jsdom-preview-'));

  try {
    await fs.promises.symlink(
      path.join(ROOT, 'node_modules'),
      path.join(runDir, 'node_modules'),
      process.platform === 'win32' ? 'junction' : 'dir',
    );

    for (const [name, contents] of Object.entries(lesson.extraFiles ?? {})) {
      if (!isSafeRelativeFile(name)) throw new Error(`非法额外文件: ${name}`);
      const target = path.join(runDir, name);
      await fs.promises.mkdir(path.dirname(target), { recursive: true });
      await fs.promises.writeFile(target, contents, 'utf-8');
    }

    await fs.promises.writeFile(path.join(runDir, entry), userCode, 'utf-8');
    await fs.promises.writeFile(path.join(runDir, 'preview.tsx'), buildHarness(importPath, preview), 'utf-8');

    try {
      await esbuildBuild({
        absWorkingDir: runDir,
        entryPoints: ['preview.tsx'],
        outfile: 'preview.mjs',
        bundle: true,
        platform: 'node',
        format: 'esm',
        target: 'node22',
        jsx: 'automatic',
        external: ['react', 'react-dom', 'react-dom/server', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'happy-dom'],
        logLevel: 'silent',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return {
        success: false,
        output: `JSX/DOM 构建失败：${message}`,
        passed: 0,
        failed: 1,
        kind: 'run',
      };
    }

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

      const child = spawn(process.execPath, [path.join(runDir, 'preview.mjs')], {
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
                ? '代码已运行，但没有输出。请检查 preview 示例是否调用了本课公开 API。'
                : '代码运行失败，没有输出。请检查 JSX、DOM 或运行错误。'),
          passed: 0,
          failed: success ? 0 : 1,
          kind: 'run',
        });
      });

      child.on('error', (error) => {
        signal?.removeEventListener('abort', onAbort);
        finish({
          success: false,
          output: `无法启动 JSX/DOM 预览进程：${error.message}`,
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

/**
 * 真实 Next.js App Router 运行器。
 *
 * 每次运行都在 `.vitest-runs/next-*` 独立目录里：
 * 1. 装配一个最小 Next 工程（app/layout.tsx + 用户提交的 page/route）；
 * 2. 用 `next dev` 启动真实 App Router 开发服务器；
 * 3. 用 Playwright Chromium 访问页面 / Route Handler，收集 JSON reporter 结果。
 *
 * 用户代码只写 entry 指定文件，测试文件、隐藏测试、Next 配置都由服务端决定。
 */
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { chromium } from 'playwright';
import type { Lesson, RunResult } from '../../src/pages/vitest-learn/types';
import { buildChildEnv, RUNS_ROOT } from '../../vitestServerRunner';
import { DEFAULT_RUN_TIMEOUT, failResult, type RunContext, type RunnerAdapter } from './core';
import { parsePlaywrightJson, stripAnsi } from './playwrightRunner';

const ROOT = process.cwd();
const NEXT_BIN = path.join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next');
const PLAYWRIGHT_CLI = path.join(ROOT, 'node_modules', '@playwright', 'test', 'cli.js');
const MAX_FILES = 24;
const NEXT_START_TIMEOUT = 30_000;

const DEFAULT_LAYOUT = `import type { ReactNode } from 'react';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
`;

const DEFAULT_TSCONFIG = JSON.stringify(
  {
    compilerOptions: {
      target: 'ES2017',
      lib: ['dom', 'dom.iterable', 'esnext'],
      allowJs: true,
      skipLibCheck: true,
      strict: false,
      noEmit: true,
      esModuleInterop: true,
      module: 'esnext',
      moduleResolution: 'bundler',
      resolveJsonModule: true,
      isolatedModules: true,
      jsx: 'preserve',
      incremental: true,
      plugins: [{ name: 'next' }],
    },
    include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts', '.next/dev/types/**/*.ts'],
    exclude: ['node_modules'],
  },
  null,
  2,
);

function isSafeRelativeFile(name: string): boolean {
  if (!name || name.includes('\\') || name.startsWith('/') || name.includes('..')) return false;
  return name.split('/').every((part) => part.length > 0 && /^[A-Za-z0-9._\-\[\]()]+$/.test(part));
}

function isNextEntry(name: string): boolean {
  return isSafeRelativeFile(name) && /^app\/.+\.(tsx|ts)$/.test(name);
}

export function buildNextConfig(): string {
  return `/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  typescript: { ignoreBuildErrors: true },
  agentRules: false,
  experimental: { agentUpgrade: false },
};
export default nextConfig;
`;
}

export function buildNextPlaywrightConfig(): string {
  return `import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: ['lesson.spec.ts', 'lesson.hidden.spec.ts'],
  outputDir: 'test-results',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30000,
  expect: { timeout: 5000 },
  reporter: [['json', { outputFile: 'result.json' }]],
  use: {
    baseURL: process.env.E2E_BASE_URL,
    headless: true,
    screenshot: 'off',
    video: 'off',
    trace: 'off',
    launchOptions: { executablePath: process.env.E2E_CHROMIUM_PATH },
  },
});
`;
}

/**
 * 服务端装配 Next 沙箱文件。
 * `entry` 必须是 app/ 下的 .tsx/.ts；测试文件固定为 lesson.spec.ts，
 * 隐藏测试固定为 lesson.hidden.spec.ts，不接受客户端传入。
 */
export function buildNextFiles(lesson: Lesson, userCode: string): Record<string, string> {
  const entry = lesson.entry?.trim() || 'app/page.tsx';
  if (!isNextEntry(entry)) throw new Error(`Next 课时入口必须是 app/ 下的 .tsx/.ts 文件: ${entry}`);
  if (!lesson.grader) throw new Error('Next 课时必须提供 grader 测试文件');

  const files: Record<string, string> = {
    'package.json': JSON.stringify({ name: 'next-lesson-sandbox', private: true, type: 'module' }, null, 2),
    'next.config.mjs': buildNextConfig(),
    'tsconfig.json': DEFAULT_TSCONFIG,
    'next-env.d.ts': '/// <reference types="next" />\n/// <reference types="next/image-types/global" />\n',
  };

  for (const [name, contents] of Object.entries(lesson.extraFiles ?? {})) {
    if (!isSafeRelativeFile(name)) throw new Error(`非法 Next 额外文件: ${name}`);
    files[name] = contents;
  }

  if (!files['app/layout.tsx'] && entry !== 'app/layout.tsx') files['app/layout.tsx'] = DEFAULT_LAYOUT;
  files[entry] = userCode;
  files['lesson.spec.ts'] = lesson.grader;
  if (lesson.hiddenGrader) files['lesson.hidden.spec.ts'] = lesson.hiddenGrader;

  if (Object.keys(files).length > MAX_FILES) throw new Error(`Next 课时文件数量超过上限（${MAX_FILES}）`);
  return files;
}

/** Next 课时只有声明 previewUrl 时，才提供“运行代码”入口。 */
export function canPreviewNextLesson(lesson: Lesson): boolean {
  return lesson.runtime === 'next' && Boolean(lesson.grader) && Boolean(lesson.previewUrl?.trim());
}

function buildNextEnv(runDir: string, port: number): NodeJS.ProcessEnv {
  const env = buildChildEnv(runDir);
  env.NODE_ENV = 'development';
  env.NEXT_TELEMETRY_DISABLED = '1';
  env.PORT = String(port);
  env.HOSTNAME = '127.0.0.1';
  // Next / Chromium 在 Windows 上需要这些目录创建缓存和临时配置；不含业务密钥。
  for (const key of ['LOCALAPPDATA', 'APPDATA', 'TEMP', 'TMP', 'USERPROFILE']) {
    const value = process.env[key];
    if (value) env[key] = value;
  }
  return env;
}

function buildPlaywrightEnv(runDir: string, baseURL: string): NodeJS.ProcessEnv {
  const env = buildChildEnv(runDir);
  env.E2E_BASE_URL = baseURL;
  env.E2E_CHROMIUM_PATH = chromium.executablePath();
  for (const key of ['LOCALAPPDATA', 'APPDATA', 'TEMP', 'TMP', 'USERPROFILE']) {
    const value = process.env[key];
    if (value) env[key] = value;
  }
  return env;
}

function killTree(child: ChildProcess | undefined): void {
  if (!child?.pid) return;
  try {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      process.kill(-child.pid, 'SIGKILL');
    }
  } catch {
    // 进程组可能已经退出。
  }
}

async function findFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        server.close();
        reject(new Error('无法分配 Next 端口'));
        return;
      }
      const { port } = address;
      server.close(() => resolve(port));
    });
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** 用 node:http 探测就绪，避免在 happy-dom 测试环境里被浏览器 fetch 的 CORS/OPTIONS 规则干扰。 */
function probe(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const request = http.get(url, { timeout: 1500 }, (response) => {
      response.resume();
      resolve(true);
    });
    request.on('error', () => resolve(false));
    request.on('timeout', () => {
      request.destroy();
      resolve(false);
    });
  });
}

async function waitForServer(
  url: string,
  child: ChildProcess,
  log: () => string,
  signal: AbortSignal | undefined,
  timeoutMs: number,
): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (signal?.aborted) throw new Error('已取消本次运行');
    if (child.exitCode !== null) {
      throw new Error(`Next 开发服务器提前退出（退出码 ${child.exitCode}）:\n${log().slice(-3000)}`);
    }
    if (await probe(url)) return;
    await sleep(250);
  }
  throw new Error(`Next 开发服务器启动超时（${Math.round(timeoutMs / 1000)}s）:\n${log().slice(-3000)}`);
}

const MAX_PREVIEW_OUTPUT = 20_000;

function truncatePreviewOutput(value: string): string {
  return value.length > MAX_PREVIEW_OUTPUT
    ? `${value.slice(0, MAX_PREVIEW_OUTPUT)}\n…（输出过长，已截断）`
    : value;
}

/** 启动真实 next dev 后访问 previewUrl，把页面文本或 Route Handler JSON 作为运行输出。 */
async function renderNextPreview(
  baseURL: string,
  route: string,
  signal: AbortSignal | undefined,
  timeoutMs: number,
): Promise<RunResult> {
  if (signal?.aborted) return failResult('已取消本次运行');
  const url = new URL(route, baseURL).toString();
  const browser = await chromium.launch({ headless: true });
  const onAbort = () => {
    void browser.close().catch(() => undefined);
  };
  signal?.addEventListener('abort', onAbort, { once: true });

  try {
    const page = await browser.newPage();
    const response = await page.goto(url, {
      waitUntil: 'networkidle',
      timeout: Math.max(1_000, timeoutMs),
    });
    if (!response) return failResult(`Next 页面没有返回响应: ${route}`);

    const status = response.status();
    const contentType = (response.headers()['content-type'] || '').toLowerCase();
    if (contentType.includes('application/json')) {
      const body = truncatePreviewOutput(await response.text());
      const success = response.ok();
      return {
        success,
        output: `Next.js Route Handler\nGET ${route}\nHTTP ${status}\n\n${body}`,
        passed: 0,
        failed: success ? 0 : 1,
        kind: 'run',
      };
    }

    const title = await page.title().catch(() => '');
    const visible = (await page.locator('body').innerText().catch(() => '')).trim();
    const html = visible || (await page.content()).slice(0, MAX_PREVIEW_OUTPUT);
    const failure = /Unhandled Runtime Error|Application error|Failed to compile|Module not found/i.test(
      `${visible}\n${html}`,
    );
    const success = response.ok() && !failure;
    return {
      success,
      output: truncatePreviewOutput(
        `Next.js 真实页面\nGET ${route}\nHTTP ${status}\n标题: ${title || '(无)'}\n\n${visible || '(页面没有可见文本)'}`,
      ),
      passed: 0,
      failed: success ? 0 : 1,
      kind: 'run',
    };
  } catch (error) {
    if (signal?.aborted) return failResult('已取消本次运行');
    return failResult(`Next 页面访问失败: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    signal?.removeEventListener('abort', onAbort);
    await browser.close().catch(() => undefined);
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function finishPlaywrightRun(runDir: string, stdout: string, exitCode: number): RunResult {
  const reportPath = path.join(runDir, 'result.json');
  let raw = '';
  try {
    raw = fs.readFileSync(reportPath, 'utf8');
  } catch {
    return failResult(`Next 页面测试没有生成结果文件（退出码 ${exitCode}）:\n${stdout.slice(-2500) || '没有输出'}`);
  }
  const result = parsePlaywrightJson(raw, stdout, exitCode);
  return { ...result, output: `Next.js 真实运行时\n${result.output}` };
}

function spawnPlaywright(
  runDir: string,
  baseURL: string,
  options: { testName?: string; signal?: AbortSignal; timeoutMs: number },
): Promise<RunResult> {
  return new Promise((resolve) => {
    const args = [PLAYWRIGHT_CLI, 'test', '--config=playwright.config.ts'];
    if (options.testName) args.push(`--grep=${escapeRegExp(options.testName)}`);

    const child = spawn(process.execPath, args, {
      cwd: runDir,
      env: buildPlaywrightEnv(runDir, baseURL),
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let out = '';
    child.stdout.on('data', (chunk) => {
      if (out.length < 1_000_000) out += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      if (out.length < 1_000_000) out += chunk.toString();
    });

    let settled = false;
    let terminalMessage: string | null = null;
    let timer: NodeJS.Timeout | undefined;
    let fallbackTimer: NodeJS.Timeout | undefined;

    const finish = (result: RunResult) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      if (fallbackTimer) clearTimeout(fallbackTimer);
      options.signal?.removeEventListener('abort', onAbort);
      resolve(result);
    };

    const onAbort = () => {
      if (terminalMessage) return;
      terminalMessage = '已取消本次运行';
      killTree(child);
      fallbackTimer = setTimeout(() => finish(failResult(terminalMessage!)), 5000);
    };

    if (options.signal) {
      if (options.signal.aborted) {
        onAbort();
        return;
      }
      options.signal.addEventListener('abort', onAbort, { once: true });
    }

    timer = setTimeout(() => {
      if (terminalMessage) return;
      terminalMessage = `Next 页面测试超时（${Math.round(options.timeoutMs / 1000)}s）:\n${out.slice(-2500)}`;
      killTree(child);
      fallbackTimer = setTimeout(() => finish(failResult(terminalMessage!)), 5000);
    }, options.timeoutMs);

    child.on('error', (error) => finish(failResult(`无法启动 Playwright: ${error.message}`)));
    child.on('close', (code) => {
      if (settled) return;
      if (terminalMessage) {
        finish(failResult(terminalMessage));
        return;
      }
      finish(finishPlaywrightRun(runDir, out, code ?? 1));
    });
  });
}

export interface NextRunOptions {
  testName?: string;
  /** 传入后不跑 Playwright 测试，改为访问该路径并返回页面/接口输出 */
  previewUrl?: string;
  signal?: AbortSignal;
  timeoutMs?: number;
}

export async function runNextInSandbox(
  files: Record<string, string>,
  options: NextRunOptions = {},
): Promise<RunResult> {
  const names = Object.keys(files);
  if (names.length === 0) return failResult('缺少 Next 课时文件');
  if (names.length > MAX_FILES) return failResult(`文件数量超过上限（${MAX_FILES}）`);
  if (!fs.existsSync(NEXT_BIN)) return failResult('Next.js 未安装，请先运行 pnpm install');
  if (!fs.existsSync(PLAYWRIGHT_CLI)) return failResult('@playwright/test 未安装，请先运行 pnpm install');

  const executablePath = chromium.executablePath();
  if (!executablePath || !fs.existsSync(executablePath)) {
    return failResult('Playwright Chromium 未安装，请先运行 pnpm exec playwright install chromium');
  }

  const timeoutMs = Math.min(options.timeoutMs ?? DEFAULT_RUN_TIMEOUT, DEFAULT_RUN_TIMEOUT);
  const deadline = Date.now() + timeoutMs;
  await fs.promises.mkdir(RUNS_ROOT, { recursive: true });
  const runDir = await fs.promises.mkdtemp(path.join(RUNS_ROOT, 'next-'));
  let nextChild: ChildProcess | undefined;
  let nextLog = '';

  try {
    await fs.promises.symlink(
      path.join(ROOT, 'node_modules'),
      path.join(runDir, 'node_modules'),
      process.platform === 'win32' ? 'junction' : 'dir',
    );
    for (const [name, contents] of Object.entries(files)) {
      if (!isSafeRelativeFile(name)) throw new Error(`非法文件名: ${name}`);
      const target = path.join(runDir, name);
      await fs.promises.mkdir(path.dirname(target), { recursive: true });
      await fs.promises.writeFile(target, contents);
    }
    await fs.promises.writeFile(path.join(runDir, 'playwright.config.ts'), buildNextPlaywrightConfig());

    const port = await findFreePort();
    nextChild = spawn(process.execPath, [NEXT_BIN, 'dev', '-p', String(port), '-H', '127.0.0.1'], {
      cwd: runDir,
      env: buildNextEnv(runDir, port),
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    nextChild.stdout?.on('data', (chunk) => {
      if (nextLog.length < 200_000) nextLog += chunk.toString();
    });
    nextChild.stderr?.on('data', (chunk) => {
      if (nextLog.length < 200_000) nextLog += chunk.toString();
    });

    const remaining = Math.max(1_000, deadline - Date.now());
    await waitForServer(`http://127.0.0.1:${port}/`, nextChild, () => nextLog, options.signal, Math.min(NEXT_START_TIMEOUT, remaining));

    if (options.previewUrl) {
      return await renderNextPreview(
        `http://127.0.0.1:${port}`,
        options.previewUrl,
        options.signal,
        Math.max(1_000, deadline - Date.now()),
      );
    }

    const testRemaining = Math.max(1_000, deadline - Date.now());
    const result = await spawnPlaywright(runDir, `http://127.0.0.1:${port}`, {
      testName: options.testName,
      signal: options.signal,
      timeoutMs: testRemaining,
    });
    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return failResult(`Next 运行失败: ${message}\n${stripAnsi(nextLog).slice(-3000)}`.trim());
  } finally {
    killTree(nextChild);
    await sleep(150);
    try {
      await fs.promises.rm(runDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    } catch {
      // Windows 上 Next 子进程可能稍后才释放 .next 文件；清理失败不覆盖本次运行结果。
    }
  }
}

export const nextAdapter: RunnerAdapter = {
  runtime: 'next',
  buildFiles: (ctx: RunContext) => buildNextFiles(ctx.lesson, ctx.userCode),
  run: (ctx: RunContext) => {
    try {
      return runNextInSandbox(buildNextFiles(ctx.lesson, ctx.userCode), {
        testName: ctx.testName,
        signal: ctx.signal,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return Promise.resolve(failResult(`Next 运行失败: ${message}`));
    }
  },
};

const NEXT_PREVIEW_TIMEOUT = 45_000;

/** “运行代码”：启动真实 next dev，访问课时声明的 previewUrl，返回页面文本或接口 JSON。 */
export async function runNextCodePreview(
  lesson: Lesson,
  userCode: string,
  signal?: AbortSignal,
): Promise<RunResult> {
  if (!canPreviewNextLesson(lesson)) {
    return failResult('本课暂不支持独立运行代码；可以先使用「运行测试」验证。');
  }
  try {
    return await runNextInSandbox(buildNextFiles(lesson, userCode), {
      previewUrl: lesson.previewUrl!.trim(),
      signal,
      timeoutMs: NEXT_PREVIEW_TIMEOUT,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return failResult(`Next 运行失败: ${message}`);
  }
}

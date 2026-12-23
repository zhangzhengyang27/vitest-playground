/**
 * Playwright E2E 运行器：在一次性沙箱里启动本地夹具站点，再用真实的
 * `@playwright/test` + Chromium 跑用户提交的 E2E 测试。
 *
 * 与 Vitest 运行器一致：服务端决定文件名与夹具，客户端只提交测试代码；
 * 单次运行独立进程组、独立目录、独立端口，结束或超时后强制清理。
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';
import type { Lesson, RunResult, TestCaseSummary } from '../../src/pages/vitest-learn/types';
import { buildChildEnv, RUNS_ROOT } from '../../vitestServerRunner';
import {
  EXAMPLE_GUARD_MESSAGE,
  isExampleEditSatisfied,
  isExampleLesson,
} from '../../src/pages/vitest-learn/exampleLesson';
import { DEFAULT_RUN_TIMEOUT, failResult, type RunContext, type RunnerAdapter } from './core';

const ROOT = process.cwd();
const PLAYWRIGHT_CLI = path.join(ROOT, 'node_modules', '@playwright', 'test', 'cli.js');
const FIXTURES_ROOT = path.join(ROOT, 'server', 'fixtures', 'e2e');
const MAX_FILES = 8;

const DEFAULT_TODOS = {
  items: [
    { id: 1, title: '阅读测试文档', done: false },
    { id: 2, title: '写第一个 E2E', done: true },
  ],
};

/** 只允许服务端夹具名，避免把任意文件读进沙箱。 */
function safeFixtureName(value: string): string {
  if (!/^[a-z0-9-]+$/.test(value)) throw new Error(`非法 E2E 夹具: ${value}`);
  return value;
}

export function buildPlaywrightFiles(lesson: Lesson, userCode: string): Record<string, string> {
  const fileName = lesson.entry?.trim() || 'lesson.spec.ts';
  if (fileName !== 'lesson.spec.ts') throw new Error(`Playwright 课时入口必须是 lesson.spec.ts`);
  return { [fileName]: userCode };
}

export function buildPlaywrightConfig(): string {
  return `import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: 'lesson.spec.ts',
  outputDir: 'test-results',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 15000,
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

interface FixtureServer {
  url: string;
  close: () => Promise<void>;
}

async function startFixtureServer(fixture: string): Promise<FixtureServer> {
  const name = safeFixtureName(fixture);
  const htmlPath = path.join(FIXTURES_ROOT, `${name}.html`);
  if (!fs.existsSync(htmlPath)) throw new Error(`E2E 夹具不存在: ${name}`);
  const html = await fs.promises.readFile(htmlPath, 'utf8');

  const server = http.createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    if (req.method !== 'GET') {
      res.statusCode = 405;
      res.end('Method Not Allowed');
      return;
    }
    if (url.pathname === '/' || url.pathname === '/index.html') {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.end(html);
      return;
    }
    if (url.pathname === '/api/todos') {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.end(JSON.stringify(DEFAULT_TODOS));
      return;
    }
    if (url.pathname === '/favicon.ico') {
      res.statusCode = 204;
      res.end();
      return;
    }
    res.statusCode = 404;
    res.end('Not Found');
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const address = server.address();
  if (!address || typeof address === 'string') {
    server.close();
    throw new Error('无法启动 E2E 夹具服务');
  }

  return {
    url: `http://127.0.0.1:${address.port}`,
    close: async () => {
      server.closeAllConnections?.();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    },
  };
}

interface PlaywrightError {
  message?: string;
  location?: { line?: number; column?: number; file?: string };
}

interface PlaywrightResult {
  status?: string;
  duration?: number;
  error?: PlaywrightError;
  errors?: PlaywrightError[];
}

interface PlaywrightTest {
  status?: string;
  expectedStatus?: string;
  results?: PlaywrightResult[];
}

interface PlaywrightSpec {
  title?: string;
  file?: string;
  line?: number;
  column?: number;
  tests?: PlaywrightTest[];
}

interface PlaywrightSuite {
  title?: string;
  file?: string;
  line?: number;
  specs?: PlaywrightSpec[];
  suites?: PlaywrightSuite[];
}

interface PlaywrightJson {
  suites?: PlaywrightSuite[];
  errors?: PlaywrightError[];
  stats?: { expected?: number; unexpected?: number; skipped?: number; flaky?: number };
}

const ANSI_RE = /\x1B\[[0-9;]*[A-Za-z]/g;

export function stripAnsi(value: string): string {
  return value.replace(ANSI_RE, '');
}

function firstErrorLine(result: PlaywrightResult): string {
  const message = result.error?.message ?? result.errors?.[0]?.message ?? '';
  const line = stripAnsi(message)
    .split('\n')
    .map((item) => item.trim())
    .find(Boolean);
  return (line ?? '测试失败').slice(0, 200);
}

function resultLine(result: PlaywrightResult): number | undefined {
  return result.error?.location?.line ?? result.errors?.[0]?.location?.line;
}

/**
 * 解析 @playwright/test 的 JSON reporter。
 *
 * 结构是 suite 树：根 suite 通常对应测试文件，spec 才是用户看到的用例；
 * 一个 spec 可能有多个 project/retry 的结果，这里取最后一个结果作为最终状态。
 */
export function parsePlaywrightJson(raw: string, stdout: string, exitCode: number): RunResult {
  let data: PlaywrightJson;
  try {
    data = JSON.parse(raw) as PlaywrightJson;
  } catch {
    return failResult(`Playwright 结果解析失败，原始输出:\n${(stdout || raw).slice(-2000)}`);
  }

  const specs: Array<PlaywrightSpec & { file?: string }> = [];
  const walk = (suite: PlaywrightSuite, inheritedFile?: string) => {
    const file = suite.file ?? inheritedFile;
    for (const spec of suite.specs ?? []) specs.push({ ...spec, file: spec.file ?? file });
    for (const child of suite.suites ?? []) walk(child, file);
  };
  for (const suite of data.suites ?? []) walk(suite);

  let passed = 0;
  let failed = 0;
  let pending = 0;
  const tests: TestCaseSummary[] = [];
  const markers: NonNullable<RunResult['markers']> = [];
  const lines: string[] = ['Playwright Results', '===================', ''];

  for (const spec of specs) {
    const test = spec.tests?.[0];
    const results = test?.results ?? [];
    const result = results[results.length - 1];
    const status: TestCaseSummary['status'] = !result
      ? 'skipped'
      : result.status === 'passed'
        ? 'passed'
        : result.status === 'skipped'
          ? 'skipped'
          : 'failed';
    if (status === 'passed') passed += 1;
    else if (status === 'failed') failed += 1;
    else pending += 1;

    const name = spec.title ?? '(未命名测试)';
    const fileName = spec.file ? path.basename(spec.file) : undefined;
    const duration = typeof result?.duration === 'number' ? Math.round(result.duration) : undefined;
    const line = (result ? resultLine(result) : undefined) ?? spec.line;
    tests.push({ name, status, duration, file: fileName, line });

    const icon = status === 'passed' ? '✓' : status === 'failed' ? '✗' : '○';
    lines.push(`  ${icon} ${name}${duration !== undefined ? ` (${duration}ms)` : ''}`);
    if (status === 'failed' && result) {
      const message = firstErrorLine(result);
      markers.push({ line: line ?? 1, message, file: fileName });
      const detail = stripAnsi(result.error?.message ?? result.errors?.[0]?.message ?? message)
        .split('\n')
        .slice(1, 8)
        .map((item) => `    ${item}`)
        .join('\n');
      if (detail.trim()) lines.push(detail);
    }
  }

  const globalErrors = (data.errors ?? []).map((error) => stripAnsi(error.message ?? '').split('\n')[0]).filter(Boolean);
  if (globalErrors.length) {
    lines.push('', '--- 运行错误 ---');
    for (const error of globalErrors) lines.push(`  ${error}`);
  }
  lines.push('', `通过: ${passed}  失败: ${failed}  跳过: ${pending}`);
  if (specs.length === 0) lines.push('（没有收集到用例，请检查测试文件或导入错误）');

  const success = exitCode === 0 && failed === 0 && passed > 0 && globalErrors.length === 0;
  const output = [lines.join('\n'), stdout.trim() ? `\n--- Playwright stdout ---\n${stdout.slice(-3000)}` : '']
    .filter(Boolean)
    .join('\n');
  return { success, output, passed, failed, pending, tests, markers };
}

function buildPlaywrightEnv(runDir: string, baseURL: string): NodeJS.ProcessEnv {
  const env = buildChildEnv(runDir);
  env.E2E_BASE_URL = baseURL;
  env.E2E_CHROMIUM_PATH = chromium.executablePath();
  // Chromium 在 Windows 上需要这些目录来创建临时配置；它们不含业务密钥。
  for (const key of ['LOCALAPPDATA', 'APPDATA', 'TEMP', 'TMP']) {
    const value = process.env[key];
    if (value) env[key] = value;
  }
  return env;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface PlaywrightRunOptions {
  fixture: string;
  testName?: string;
  signal?: AbortSignal;
  timeoutMs?: number;
}

function finishRun(runDir: string, stdout: string, exitCode: number): RunResult {
  const reportPath = path.join(runDir, 'result.json');
  let raw = '';
  try {
    raw = fs.readFileSync(reportPath, 'utf8');
  } catch {
    return failResult(
      `Playwright 没有生成结果文件（退出码 ${exitCode}）:\n${stdout.slice(-2000) || '没有输出'}`,
    );
  }
  return parsePlaywrightJson(raw, stdout, exitCode);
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

    const killGroup = () => {
      try {
        if (!child.pid) return;
        if (process.platform === 'win32') {
          spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
        } else {
          process.kill(-child.pid, 'SIGKILL');
        }
      } catch {
        // 进程组可能已退出。
      }
    };

    const onAbort = () => {
      if (terminalMessage) return;
      terminalMessage = '已取消本次运行';
      killGroup();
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
      terminalMessage = `Playwright 运行超时（${options.timeoutMs / 1000}s，可能有用例卡住）:\n${out.slice(-2000)}`;
      killGroup();
      fallbackTimer = setTimeout(() => finish(failResult(terminalMessage!)), 5000);
    }, options.timeoutMs);

    child.on('error', (error) => {
      finish(failResult(`无法启动 Playwright: ${error.message}`));
    });

    child.on('close', (code) => {
      if (settled) return;
      if (terminalMessage) {
        finish(failResult(terminalMessage));
        return;
      }
      finish(finishRun(runDir, out, code ?? 1));
    });
  });
}

export async function runPlaywrightInSandbox(
  files: Record<string, string>,
  options: PlaywrightRunOptions,
): Promise<RunResult> {
  const names = Object.keys(files);
  if (names.length === 0) return failResult('缺少测试文件');
  if (names.length > MAX_FILES) return failResult(`文件数量超过上限（${MAX_FILES}）`);
  if (!fs.existsSync(PLAYWRIGHT_CLI)) {
    return failResult('@playwright/test 未安装，请先运行 pnpm install');
  }

  const executablePath = chromium.executablePath();
  if (!executablePath || !fs.existsSync(executablePath)) {
    return failResult('Playwright Chromium 未安装，请先运行 pnpm exec playwright install chromium');
  }

  const timeoutMs = Math.min(options.timeoutMs ?? DEFAULT_RUN_TIMEOUT, DEFAULT_RUN_TIMEOUT);
  await fs.promises.mkdir(RUNS_ROOT, { recursive: true });
  const runDir = await fs.promises.mkdtemp(path.join(RUNS_ROOT, 'e2e-'));
  let fixtureServer: FixtureServer | undefined;
  try {
    fixtureServer = await startFixtureServer(options.fixture);
    for (const [name, contents] of Object.entries(files)) {
      if (!/^[A-Za-z0-9._-]+$/.test(name) || name.includes('..')) {
        throw new Error(`非法文件名: ${name}`);
      }
      await fs.promises.writeFile(path.join(runDir, name), contents);
    }
    await fs.promises.writeFile(path.join(runDir, 'playwright.config.ts'), buildPlaywrightConfig());
    return await spawnPlaywright(runDir, fixtureServer.url, {
      testName: options.testName,
      signal: options.signal,
      timeoutMs,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return failResult(`Playwright 运行失败: ${message}`);
  } finally {
    await fixtureServer?.close();
    await fs.promises.rm(runDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

export const playwrightAdapter: RunnerAdapter = {
  runtime: 'playwright',
  buildFiles: (ctx) => buildPlaywrightFiles(ctx.lesson, ctx.userCode),
  run: async (ctx) => {
    // 示例课守卫：E2E 课时没有 grader，初始示例原样运行也会通过；先要求动手改过再开浏览器。
    if (isExampleLesson(ctx.lesson) && !isExampleEditSatisfied(ctx.userCode, ctx.lesson.code)) {
      return failResult(EXAMPLE_GUARD_MESSAGE);
    }
    return runPlaywrightInSandbox(buildPlaywrightFiles(ctx.lesson, ctx.userCode), {
      fixture: ctx.lesson.e2eFixture ?? 'todo-board',
      testName: ctx.testName,
      signal: ctx.signal,
    });
  },
};

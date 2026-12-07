/**
 * Python pytest 运行器：把课时装配成普通 Python 文件，在一次性 Docker 容器里
 * 用 pytest 执行。容器无网络、非 root、限内存/CPU/进程数，跑完即删临时目录。
 *
 * 只接受服务端课时数据装配出的文件；客户端只提交当前代码。
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { CoverageFile, CoverageSummary, Lesson, RunResult } from '../../src/pages/vitest-learn/types';
import { DEFAULT_RUN_TIMEOUT, failResult, type RunContext, type RunnerAdapter } from './core';

const ROOT = process.cwd();
const RUNS_ROOT = path.join(ROOT, '.vitest-runs');
const PYTHON_IMAGE = process.env.PYTEST_RUNNER_IMAGE || 'vitest-playground-python-runner:latest';
const MAX_FILES = 40;
const MAX_FILE_BYTES = 200_000;

const PROTECTED_PYTHON_NAMES = new Set([
  'pytest.ini',
  'pyproject.toml',
  'setup.cfg',
  'tox.ini',
  'conftest.py',
  'result.json',
  'coverage.json',
]);

/** 允许扁平名与目录名；拒绝绝对路径、反斜杠、空段、`.`/`..` 段与 Python 配置覆盖。 */
export function sanitizePythonPath(name: unknown): string {
  if (typeof name !== 'string' || !name || name.length > 160) {
    throw new Error('非法 Python 文件名');
  }
  if (name.includes('\\') || name.startsWith('/')) throw new Error(`非法 Python 文件名: ${name}`);
  const parts = name.split('/');
  if (parts.some((part) => !part || part === '.' || part === '..')) {
    throw new Error(`非法 Python 文件名: ${name}`);
  }
  if (!/^[A-Za-z0-9_][A-Za-z0-9._/-]*$/.test(name)) {
    throw new Error(`非法 Python 文件名: ${name}`);
  }
  if (PROTECTED_PYTHON_NAMES.has(parts[parts.length - 1].toLowerCase())) {
    throw new Error(`Python 运行器保留文件名: ${name}`);
  }
  if (name.endsWith('.pyc') || name.includes('__pycache__')) {
    throw new Error(`非法 Python 文件名: ${name}`);
  }
  return name;
}

/** pytest 课时的文件装配规则：grader 为可见测试，hiddenGrader 为隐藏测试。 */
export function buildPytestFiles(lesson: Lesson, userCode: string): Record<string, string> {
  const files: Record<string, string> = {};
  const entry = sanitizePythonPath(lesson.entry?.trim() || 'lesson.py');
  const visibleTest = 'test_lesson.py';
  if (lesson.grader?.trim()) {
    files[entry] = userCode;
    files[visibleTest] = lesson.grader;
    if (lesson.hiddenGrader?.trim()) files['test_hidden.py'] = lesson.hiddenGrader;
  } else {
    files[visibleTest] = userCode;
    if (lesson.hiddenGrader?.trim()) files['test_hidden.py'] = lesson.hiddenGrader;
  }
  for (const [name, content] of Object.entries(lesson.extraFiles ?? {})) {
    files[sanitizePythonPath(name)] = content;
  }
  return files;
}

interface PytestJsonTest {
  nodeid?: string;
  lineno?: number;
  outcome?: string;
  duration?: number;
  call?: { longrepr?: unknown };
  setup?: { longrepr?: unknown };
  teardown?: { longrepr?: unknown };
  crash?: { message?: string };
}

interface PytestJson {
  exitcode?: number;
  tests?: PytestJsonTest[];
}

function asText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value === null || value === undefined) return '';
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function testName(nodeid: string): string {
  const parts = nodeid.split('::');
  return parts.slice(1).join(' · ') || parts[0];
}

function testFile(nodeid: string): string {
  return path.basename(nodeid.split('::')[0] || '');
}

function failureText(test: PytestJsonTest): string {
  return asText(test.call?.longrepr || test.setup?.longrepr || test.teardown?.longrepr || test.crash?.message);
}

/** 从 pytest longrepr 里找出用户实现文件的行号，优先把错误标到 lesson.py。 */
function userMarker(test: PytestJsonTest, entry: string): { line: number; file?: string; message: string } {
  const raw = failureText(test);
  const escaped = entry.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`${escaped}:(\\d+)`).exec(raw);
  const firstLine = raw.split('\n').find((line) => line.trim()) ?? '测试失败';
  return {
    line: match ? Number(match[1]) : (test.lineno ?? 1),
    file: match ? entry : testFile(test.nodeid ?? ''),
    message: firstLine.trim().slice(0, 200),
  };
}

/** 解析 pytest-json-report；失败返回可展示的 RunResult，不把原始异常吞掉。 */
export function parsePytestJson(raw: string, stdout: string, exitCode: number, entry = 'lesson.py'): RunResult {
  let data: PytestJson;
  try {
    data = JSON.parse(raw) as PytestJson;
  } catch {
    return failResult(`pytest 结果解析失败，原始输出:\n${(stdout || raw).slice(-2000)}`);
  }
  const items = Array.isArray(data.tests) ? data.tests : [];
  let passed = 0;
  let failed = 0;
  let pending = 0;
  const tests: RunResult['tests'] = [];
  const markers: RunResult['markers'] = [];
  const lines: string[] = ['pytest Results', '==============', ''];
  for (const test of items) {
    const nodeid = test.nodeid ?? '';
    const outcome = test.outcome ?? 'unknown';
    const status = outcome === 'passed' || outcome === 'xpassed'
      ? 'passed'
      : outcome === 'skipped' || outcome === 'xfailed'
        ? 'skipped'
        : 'failed';
    if (status === 'passed') passed += 1;
    else if (status === 'failed') failed += 1;
    else pending += 1;
    const name = testName(nodeid);
    const duration = typeof test.duration === 'number' ? Math.round(test.duration * 1000) : undefined;
    tests.push({ name, status, duration, file: testFile(nodeid), line: test.lineno });
    const icon = status === 'passed' ? '✓' : status === 'failed' ? '✗' : '○';
    lines.push(`  ${icon} ${name}${duration !== undefined ? ` (${duration}ms)` : ''}`);
    if (status === 'failed') {
      const marker = userMarker(test, entry);
      markers.push(marker);
      const detail = failureText(test)
        .split('\n')
        .slice(0, 8)
        .map((line) => `    ${line}`)
        .join('\n');
      if (detail.trim()) lines.push(detail);
    }
  }
  lines.push('');
  lines.push(`通过: ${passed}  失败: ${failed}  跳过: ${pending}`);
  const success = exitCode === 0 && failed === 0 && passed > 0;
  if (!success && items.length === 0) {
    lines.push('（pytest 没有收集到用例，请检查测试文件名或导入错误）');
  }
  const output = [lines.join('\n'), stdout.trim() ? `\n--- pytest stdout ---\n${stdout.slice(-3000)}` : '']
    .filter(Boolean)
    .join('\n');
  return { success, output, passed, failed, pending, tests, markers };
}

/** pytest-cov 的 JSON 输出映射为站点统一的 CoverageSummary。 */
export function readPytestCoverage(runDir: string): CoverageSummary | undefined {
  const reportPath = path.join(runDir, 'coverage.json');
  if (!fs.existsSync(reportPath)) return undefined;
  try {
    const raw = JSON.parse(fs.readFileSync(reportPath, 'utf-8')) as {
      totals?: { percent_covered?: number; num_statements?: number };
      files?: Record<string, { summary?: { percent_covered?: number; num_statements?: number } }>;
    };
    const totalPercent = typeof raw.totals?.percent_covered === 'number'
      ? Math.round(raw.totals.percent_covered * 10) / 10
      : null;
    const total: CoverageFile = {
      file: '总计',
      lines: totalPercent,
      statements: raw.totals?.num_statements ?? null,
      branches: null,
      functions: null,
    };
    const files: CoverageFile[] = Object.entries(raw.files ?? {}).map(([file, item]) => ({
      file: file.replace(/\\/g, '/'),
      lines: typeof item.summary?.percent_covered === 'number'
        ? Math.round(item.summary.percent_covered * 10) / 10
        : null,
      statements: item.summary?.num_statements ?? null,
      branches: null,
      functions: null,
    }));
    return { total, files };
  } catch {
    return undefined;
  }
}

export async function writePythonFiles(runDir: string, files: Record<string, string>) {
  const names = Object.keys(files);
  if (names.length === 0) throw new Error('缺少文件');
  if (names.length > MAX_FILES) throw new Error(`文件数量超过上限（${MAX_FILES}）`);
  for (const [name, content] of Object.entries(files)) {
    const safe = sanitizePythonPath(name);
    if (Buffer.byteLength(content, 'utf-8') > MAX_FILE_BYTES) throw new Error(`文件过大: ${safe}`);
    const target = path.join(runDir, safe);
    await fs.promises.mkdir(path.dirname(target), { recursive: true });
    await fs.promises.writeFile(target, content, 'utf-8');
  }
}

function commandArgs(entry: string, coverage: boolean, testName?: string): string[] {
  const args = [
    '-m',
    'pytest',
    '-q',
    '-p',
    'no:cacheprovider',
    '--disable-warnings',
    '--json-report',
    '--json-report-file=result.json',
  ];
  if (testName) args.push('-k', testName);
  if (coverage) {
    const module = entry.replace(/\.py$/i, '').replace(/\//g, '.');
    args.push(`--cov=${module}`, '--cov-report=json:coverage.json');
  }
  return args;
}

interface ContainerResult {
  stdout: string;
  code: number | null;
  timedOut: boolean;
  aborted: boolean;
  error?: string;
}

interface ContainerRuntimeOptions {
  /** 项目数据库运行时只加入内部专用网络；普通课时保持 none。 */
  network?: string;
  /** 只由服务端注入容器，例如项目专属 DATABASE_URL。 */
  env?: Record<string, string>;
}

function envArgs(env: Record<string, string> | undefined): string[] {
  if (!env) return [];
  const args: string[] = [];
  for (const [key, value] of Object.entries(env)) {
    if (!/^[A-Z][A-Z0-9_]*$/.test(key)) throw new Error(`非法容器环境变量名: ${key}`);
    if (typeof value !== 'string' || value.includes('\n') || value.length > 2000) {
      throw new Error(`非法容器环境变量值: ${key}`);
    }
    args.push('-e', `${key}=${value}`);
  }
  return args;
}

function spawnContainer(
  runDir: string,
  args: string[],
  timeoutMs: number,
  signal?: AbortSignal,
  runtime: ContainerRuntimeOptions = {},
): Promise<ContainerResult> {
  return new Promise((resolve) => {
    const name = `pytest-run-${process.pid}-${Date.now().toString(36)}`;
    const dockerArgs = [
      'run',
      '--rm',
      '--name',
      name,
      '--network',
      runtime.network || 'none',
      ...envArgs(runtime.env),
      '--memory',
      '512m',
      '--cpus',
      '1',
      '--pids-limit',
      '128',
      '--cap-drop',
      'ALL',
      '--security-opt',
      'no-new-privileges',
      '-e',
      'PYTHONUNBUFFERED=1',
      '-e',
      'PYTHONDONTWRITEBYTECODE=1',
      '-v',
      `${path.resolve(runDir).replace(/\\/g, '/')}:/app/run`,
      '-w',
      '/app/run',
      PYTHON_IMAGE,
      'python',
      ...args,
    ];
    const child = spawn('docker', dockerArgs, {
      cwd: ROOT,
      env: {
        PATH: process.env.PATH ?? '',
        HOME: process.env.HOME ?? process.env.USERPROFILE ?? '',
        DOCKER_HOST: process.env.DOCKER_HOST ?? '',
        DOCKER_CONFIG: process.env.DOCKER_CONFIG ?? '',
      },
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let out = '';
    let settled = false;
    let timer: NodeJS.Timeout | undefined;
    let fallbackTimer: NodeJS.Timeout | undefined;
    let terminal: 'timedOut' | 'aborted' | 'error' | null = null;

    const finish = (result: ContainerResult) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      if (fallbackTimer) clearTimeout(fallbackTimer);
      signal?.removeEventListener('abort', onAbort);
      resolve(result);
    };

    const kill = () => {
      try {
        spawn('docker', ['kill', name], { stdio: 'ignore' });
        if (child.pid) {
          if (process.platform === 'win32') spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
          else process.kill(-child.pid, 'SIGKILL');
        }
      } catch {
        /* 容器可能已退出 */
      }
    };

    const onAbort = () => {
      if (terminal) return;
      terminal = 'aborted';
      kill();
      fallbackTimer = setTimeout(
        () => finish({ stdout: out, code: null, timedOut: false, aborted: true }),
        5000,
      );
    };

    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }

    timer = setTimeout(() => {
      if (terminal) return;
      terminal = 'timedOut';
      kill();
      fallbackTimer = setTimeout(
        () => finish({ stdout: out, code: null, timedOut: true, aborted: false }),
        5000,
      );
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      if (out.length < 1_000_000) out += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      if (out.length < 1_000_000) out += chunk.toString();
    });
    child.on('close', (code) => {
      if (terminal === 'timedOut') return finish({ stdout: out, code, timedOut: true, aborted: false });
      if (terminal === 'aborted') return finish({ stdout: out, code, timedOut: false, aborted: true });
      finish({ stdout: out, code, timedOut: false, aborted: false });
    });
    child.on('error', (error) => {
      finish({ stdout: out, code: null, timedOut: false, aborted: false, error: error.message });
    });
  });
}

async function makeRunDir(): Promise<string> {
  await fs.promises.mkdir(RUNS_ROOT, { recursive: true });
  return fs.promises.mkdtemp(path.join(RUNS_ROOT, 'pytest-'));
}

export interface PythonRunOptions {
  /** 用户代码入口，默认 lesson.py */
  entry?: string;
  coverage?: boolean;
  testName?: string;
  signal?: AbortSignal;
  /** 项目数据库运行时使用；普通课时不传。 */
  network?: string;
  env?: Record<string, string>;
}

/** 通用 pytest 文件执行：项目工作区与课时运行共用同一套 Docker 沙箱。 */
export async function runPythonFiles(
  files: Record<string, string>,
  options: PythonRunOptions = {},
  timeoutMs = DEFAULT_RUN_TIMEOUT,
): Promise<RunResult> {
  const effectiveTimeout = Math.min(timeoutMs, DEFAULT_RUN_TIMEOUT);
  const runDir = await makeRunDir();
  const entry = options.entry?.trim() || 'lesson.py';
  try {
    await writePythonFiles(runDir, files);
    const res = await spawnContainer(
      runDir,
      commandArgs(entry, options.coverage === true, options.testName),
      effectiveTimeout,
      options.signal,
      { network: options.network, env: options.env },
    );
    if (res.error) {
      return failResult(
        `启动 Python 沙箱失败: ${res.error}\n（请先构建镜像：docker build -f docker/Dockerfile.python-runner -t vitest-playground-python-runner:latest .）`,
      );
    }
    if (res.aborted) return failResult('已取消本次运行');
    if (res.timedOut) {
      return failResult(`pytest 运行超时（${effectiveTimeout / 1000}s，可能有用例陷入死循环）:\n${res.stdout.slice(-2000)}`);
    }
    const resultPath = path.join(runDir, 'result.json');
    if (fs.existsSync(resultPath)) {
      const result = parsePytestJson(fs.readFileSync(resultPath, 'utf-8'), res.stdout, res.code ?? 1, entry);
      const coverage = options.coverage === true ? readPytestCoverage(runDir) : undefined;
      return coverage ? { ...result, coverage } : result;
    }
    if (res.code === 125) {
      return failResult(
        `Python 沙箱镜像不可用。请构建：docker build -f docker/Dockerfile.python-runner -t vitest-playground-python-runner:latest .\n${res.stdout.slice(-2000)}`,
      );
    }
    return failResult(`pytest 未生成结果文件，输出:\n${res.stdout.slice(-3000)}`);
  } finally {
    await fs.promises.rm(runDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

/** 执行一次课时 pytest；目录生命周期完全归属本次调用。 */
export async function runPytestContainer(
  files: Record<string, string>,
  ctx: RunContext,
  timeoutMs = DEFAULT_RUN_TIMEOUT,
): Promise<RunResult> {
  return runPythonFiles(
    files,
    {
      entry: ctx.lesson.entry?.trim() || 'lesson.py',
      coverage: ctx.lesson.coverage === true,
      testName: ctx.testName,
      signal: ctx.signal,
    },
    timeoutMs,
  );
}

export const pytestAdapter: RunnerAdapter = {
  runtime: 'pytest',
  buildFiles: (ctx) => buildPytestFiles(ctx.lesson, ctx.userCode),
  run: (ctx) => runPytestContainer(pytestAdapter.buildFiles(ctx), ctx),
};

/** 兼容直接调用：服务端路由通常走 adapter。 */
export async function runPytestLesson(lesson: Lesson, userCode: string, options: Partial<RunContext> = {}): Promise<RunResult> {
  const ctx: RunContext = { lesson, userCode, ...options };
  return runPytestContainer(pytestAdapter.buildFiles(ctx), ctx);
}

/** 独立运行 Python 课时：只执行入口文件与额外文件，不注入测试。 */
export function canPreviewPythonLesson(lesson: Lesson): boolean {
  if (!lesson.grader?.trim()) return false;
  if (lesson.runtime && lesson.runtime !== 'pytest') return false;
  const entry = lesson.entry?.trim() || 'lesson.py';
  return entry.endsWith('.py');
}

export function buildPythonPreviewFiles(lesson: Lesson, userCode: string): Record<string, string> {
  const entry = sanitizePythonPath(lesson.entry?.trim() || 'lesson.py');
  return buildPythonFilesWithEntry(lesson, entry, userCode);
}

/** 测试专项运行示例：使用独立入口，不与用户正在编写的 test_lesson.py 冲突。 */
export function buildPythonDemoFiles(lesson: Lesson, demo: string): Record<string, string> {
  return buildPythonFilesWithEntry(lesson, 'test_demo.py', demo);
}

function buildPythonFilesWithEntry(
  lesson: Lesson,
  entry: string,
  source: string,
): Record<string, string> {
  const files: Record<string, string> = { [entry]: source };
  for (const [name, content] of Object.entries(lesson.extraFiles ?? {})) {
    const safe = sanitizePythonPath(name);
    if (safe === entry) throw new Error('额外文件不能覆盖入口文件');
    files[safe] = content;
  }
  return files;
}

const PYTHON_PREVIEW_TIMEOUT = 15_000;
const MAX_PREVIEW_OUTPUT = 80_000;

function previewFailure(output: string): RunResult {
  return {
    success: false,
    output,
    passed: 0,
    failed: 1,
    kind: 'run',
  };
}

async function runPythonPreviewSource(
  lesson: Lesson,
  entry: string,
  source: string,
  signal?: AbortSignal,
): Promise<RunResult> {
  const runDir = await makeRunDir();
  try {
    await writePythonFiles(runDir, buildPythonFilesWithEntry(lesson, entry, source));
    const res = await spawnContainer(
      runDir,
      [entry],
      Math.min(PYTHON_PREVIEW_TIMEOUT, DEFAULT_RUN_TIMEOUT),
      signal,
    );
    if (res.error) {
      return previewFailure(
        `启动 Python 沙箱失败: ${res.error}\n（请先构建镜像：docker build -f docker/Dockerfile.python-runner -t vitest-playground-python-runner:latest .）`,
      );
    }
    if (res.aborted) return previewFailure('已取消本次运行');
    if (res.timedOut) {
      return previewFailure(
        `代码运行超过 ${PYTHON_PREVIEW_TIMEOUT / 1000} 秒，已终止。\n${res.stdout.slice(-3000)}`,
      );
    }
    if (res.code === 125) {
      return previewFailure(
        `Python 沙箱镜像不可用。请构建：docker build -f docker/Dockerfile.python-runner -t vitest-playground-python-runner:latest .\n${res.stdout.slice(-2000)}`,
      );
    }
    const success = res.code === 0;
    let body = res.stdout.trim();
    if (body.length > MAX_PREVIEW_OUTPUT) {
      body = `${body.slice(0, MAX_PREVIEW_OUTPUT)}\n…（输出过长，已截断）`;
    }
    return {
      success,
      output: body || (
        success
          ? '代码已运行，但没有输出。可以在代码末尾写 print(...) 查看结果。'
          : '代码运行失败，没有输出。请检查语法或运行错误。'
      ),
      passed: 0,
      failed: success ? 0 : 1,
      kind: 'run',
    };
  } finally {
    await fs.promises.rm(runDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

/** 在一次性 Python 容器里执行入口文件；成功但没输出时明确提示用户加 print。 */
export async function runPythonCodePreview(
  lesson: Lesson,
  userCode: string,
  signal?: AbortSignal,
): Promise<RunResult> {
  if (!canPreviewPythonLesson(lesson)) {
    return previewFailure('本课暂不支持独立运行代码；可以先使用「运行测试」验证。');
  }
  const entry = sanitizePythonPath(lesson.entry?.trim() || 'lesson.py');
  return runPythonPreviewSource(lesson, entry, userCode, signal);
}

/** 测试专项课时：执行服务端演示脚本，不执行用户正在编写的测试文件。 */
export function canPreviewPythonTestDemo(lesson: Lesson): boolean {
  if (!lesson.demo?.trim()) return false;
  if (lesson.runtime && lesson.runtime !== 'pytest') return false;
  return true;
}

export async function runPythonTestDemo(lesson: Lesson, signal?: AbortSignal): Promise<RunResult> {
  if (!canPreviewPythonTestDemo(lesson)) {
    return previewFailure('本课暂未提供运行示例；可以直接使用「运行测试」验证。');
  }
  return runPythonPreviewSource(lesson, 'test_demo.py', lesson.demo!.trim(), signal);
}

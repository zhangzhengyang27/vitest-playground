/**
 * Vitest 测试出口项目（服务端私有部分）。
 *
 * 公开 starter 在 src/content/projects；本文件保存隐藏验收测试、参考实现
 * 与代码审查规则。客户端只能提交 allowlist 内的文件，验收测试强制覆盖。
 */
import { runInSandbox } from '../../vitestServerRunner';
import { vitestQualityGateProject, type VitestProjectTemplate } from '../../src/content/projects/vitest-quality-gate';
import { vitestComponentLibraryProject } from '../../src/content/projects/vitest-component-library';
import { vitestApiContractProject } from '../../src/content/projects/vitest-api-contract';
import { vitestFrontendAppProjectServer } from './frontendAppProject';
import type { ProjectAcceptanceReport, ProjectCodeReview, RunResult } from '../../src/pages/vitest-learn/types';

export interface VitestProjectDefinition extends VitestProjectTemplate {
  acceptance: string;
  referenceFiles: Record<string, string>;
  acceptanceCriteria: Array<{ name: string; label: string }>;
  /** 自定义代码审查；缺省使用质量门禁规则。 */
  review?: (files: Record<string, string>) => ProjectCodeReview;
}

const acceptance = `import { describe, test, expect } from 'vitest';
import { evaluateQualityGate } from './qualityGate';

describe('CI 质量门禁验收', () => {
  test('全绿报告通过', () => {
    const decision = evaluateQualityGate({ coverage: 90, failed: 0, flaky: 0, durationMs: 1200 });
    expect(decision.pass).toBe(true);
    expect(decision.reasons).toEqual([]);
  });

  test('失败用例阻断', () => {
    const decision = evaluateQualityGate({ coverage: 90, failed: 2, flaky: 0, durationMs: 1200 });
    expect(decision.pass).toBe(false);
    expect(decision.reasons.some((reason) => reason.includes('失败'))).toBe(true);
  });

  test('覆盖率低于 80 阻断', () => {
    const decision = evaluateQualityGate({ coverage: 79, failed: 0, flaky: 0, durationMs: 1200 });
    expect(decision.pass).toBe(false);
    expect(decision.reasons.some((reason) => reason.includes('覆盖'))).toBe(true);
  });

  test('flaky 用例阻断', () => {
    const decision = evaluateQualityGate({ coverage: 90, failed: 0, flaky: 1, durationMs: 1200 });
    expect(decision.pass).toBe(false);
    expect(decision.reasons.some((reason) => reason.toLowerCase().includes('flaky'))).toBe(true);
  });

  test('耗时超过 2000ms 阻断', () => {
    const decision = evaluateQualityGate({ coverage: 90, failed: 0, flaky: 0, durationMs: 2001 });
    expect(decision.pass).toBe(false);
    expect(decision.reasons.some((reason) => reason.includes('耗时'))).toBe(true);
  });

  test('多个原因同时返回', () => {
    const decision = evaluateQualityGate({ coverage: 70, failed: 3, flaky: 2, durationMs: 3000 });
    expect(decision.pass).toBe(false);
    expect(decision.reasons.length).toBeGreaterThanOrEqual(4);
  });
});
`;

const acceptanceCriteria = [
  { name: '全绿报告通过', label: '全部指标达标时 pass=true 且 reasons 为空' },
  { name: '失败用例阻断', label: 'failed > 0 时阻断并给出失败原因' },
  { name: '覆盖率低于 80 阻断', label: 'coverage < 80 时阻断并给出覆盖率原因' },
  { name: 'flaky 用例阻断', label: 'flaky > 0 时阻断并给出 flaky 原因' },
  { name: '耗时超过 2000ms 阻断', label: 'durationMs > 2000 时阻断并给出耗时原因' },
  { name: '多个原因同时返回', label: '多个指标不达标时聚合全部原因' },
];

const componentAcceptance = `// @vitest-environment happy-dom

import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Button } from './Button';

afterEach(cleanup);

describe('Button 组件验收', () => {
  test('默认 primary 且有默认 type', () => {
    render(<Button>保存</Button>);
    const button = screen.getByRole('button', { name: '保存' });
    expect(button.getAttribute('data-variant')).toBe('primary');
    expect(button.getAttribute('type')).toBe('button');
  });

  test('secondary 变体', () => {
    render(<Button variant="secondary">取消</Button>);
    expect(screen.getByRole('button', { name: '取消' }).getAttribute('data-variant')).toBe('secondary');
  });

  test('disabled 阻止点击', () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>删除</Button>);
    const button = screen.getByRole('button', { name: '删除' }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  test('正常点击触发 onClick', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>提交</Button>);
    fireEvent.click(screen.getByRole('button', { name: '提交' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
`;

const componentCriteria = [
  { name: '默认 primary 且有默认 type', label: '默认 data-variant="primary"，type="button"' },
  { name: 'secondary 变体', label: 'variant="secondary" 时正确暴露 data-variant' },
  { name: 'disabled 阻止点击', label: 'disabled 时原生按钮禁用且不触发 onClick' },
  { name: '正常点击触发 onClick', label: '正常状态点击触发一次 onClick' },
];

const componentReference = `import type { ReactNode } from 'react';

export type ButtonProps = {
  children: ReactNode;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  onClick?: () => void;
};

export function Button({ children, variant = 'primary', disabled = false, onClick }: ButtonProps) {
  return (
    <button
      type="button"
      data-variant={variant}
      disabled={disabled}
      onClick={disabled ? undefined : onClick}
    >
      {children}
    </button>
  );
}
`;

const componentTests = `// @vitest-environment happy-dom

import { afterEach, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Button } from './Button';

afterEach(cleanup);

test('渲染按钮文字', () => {
  render(<Button>保存</Button>);
  expect(screen.getByRole('button', { name: '保存' })).toBeTruthy();
});

test('点击触发 onClick', () => {
  let count = 0;
  render(<Button onClick={() => { count += 1; }}>提交</Button>);
  fireEvent.click(screen.getByRole('button', { name: '提交' }));
  expect(count).toBe(1);
});
`;

const contractAcceptance = `import { afterAll, afterEach, beforeAll, describe, expect, test } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { ApiError, createTodo, listTodos } from './todoClient';

const API = 'http://localhost/api';

const server = setupServer(
  http.get(API + '/todos', ({ request }) => {
    const url = new URL(request.url);
    if (url.searchParams.get('done') !== 'false' || url.searchParams.get('limit') !== '1') {
      return HttpResponse.json({ detail: 'bad query' }, { status: 400 });
    }
    return HttpResponse.json({ items: [{ id: 1, title: 'A', done: false }], total: 1 });
  }),
  http.post(API + '/todos', async ({ request }) => {
    const body = await request.json() as { title: string };
    return HttpResponse.json({ id: 1, title: body.title, done: false }, { status: 201 });
  }),
);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('Todo API 契约验收', () => {
  test('列表请求带 done/limit 查询参数', async () => {
    await expect(listTodos({ done: false, limit: 1 })).resolves.toEqual({
      items: [{ id: 1, title: 'A', done: false }],
      total: 1,
    });
  });

  test('创建任务发送 POST JSON', async () => {
    await expect(createTodo('写测试')).resolves.toEqual({ id: 1, title: '写测试', done: false });
  });

  test('404 映射为带 status 的 ApiError', async () => {
    server.use(http.get(API + '/todos', () => HttpResponse.json({ detail: 'not found' }, { status: 404 })));
    await expect(listTodos()).rejects.toMatchObject({ status: 404 });
  });

  test('网络错误也映射为 ApiError', async () => {
    server.use(http.get(API + '/todos', () => HttpResponse.error()));
    await expect(listTodos()).rejects.toBeInstanceOf(ApiError);
  });
});
`;

const contractCriteria = [
  { name: '列表请求带 done/limit 查询参数', label: 'GET /todos 正确拼接 done 与 limit' },
  { name: '创建任务发送 POST JSON', label: 'POST /todos 发送 JSON 并解析 201 响应' },
  { name: '404 映射为带 status 的 ApiError', label: '非 2xx 响应转换为 ApiError(status)' },
  { name: '网络错误也映射为 ApiError', label: 'fetch 网络失败也转换为 ApiError' },
];

const contractReference = `export type Todo = { id: number; title: string; done: boolean };
export type TodoPage = { items: Todo[]; total: number };
export type TodoFilter = { done?: boolean; limit?: number };

const API = 'http://localhost/api';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new ApiError(0, '网络请求失败');
  }
  if (!response.ok) throw new ApiError(response.status, 'HTTP ' + response.status);
  return response.json() as Promise<T>;
}

export async function listTodos(filter: TodoFilter = {}): Promise<TodoPage> {
  const params = new URLSearchParams();
  if (filter.done !== undefined) params.set('done', String(filter.done));
  if (filter.limit !== undefined) params.set('limit', String(filter.limit));
  const suffix = params.toString() ? '?' + params.toString() : '';
  return request<TodoPage>(API + '/todos' + suffix);
}

export async function createTodo(title: string): Promise<Todo> {
  return request<Todo>(API + '/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });
}
`;

const contractTests = `import { expect, test } from 'vitest';
import { listTodos } from './todoClient';

test('列表函数存在', () => {
  expect(typeof listTodos).toBe('function');
});

test('另一个客户端契约占位', () => {
  expect(true).toBe(true);
});
`;


const referenceGate = `export type QualityReport = {
  coverage: number;
  failed: number;
  flaky: number;
  durationMs: number;
};

export type GateDecision = {
  pass: boolean;
  reasons: string[];
};

export function evaluateQualityGate(report: QualityReport): GateDecision {
  const reasons: string[] = [];
  if (report.failed > 0) reasons.push(\`失败用例 \${report.failed} 个\`);
  if (report.coverage < 80) reasons.push(\`覆盖率 \${report.coverage}% 低于 80%\`);
  if (report.flaky > 0) reasons.push(\`flaky 用例 \${report.flaky} 个\`);
  if (report.durationMs > 2000) reasons.push(\`流水线耗时 \${report.durationMs}ms 超过 2000ms\`);
  return { pass: reasons.length === 0, reasons };
}
`;

const referenceTests = `import { test, expect } from 'vitest';
import { evaluateQualityGate } from './qualityGate';

test('全绿报告应通过', () => {
  expect(evaluateQualityGate({ coverage: 80, failed: 0, flaky: 0, durationMs: 1000 }).pass).toBe(true);
});

test('失败用例应阻断', () => {
  expect(evaluateQualityGate({ coverage: 90, failed: 1, flaky: 0, durationMs: 1000 }).pass).toBe(false);
});
`;

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

function buildComponentReview(files: Record<string, string>): ProjectCodeReview {
  const issues: ProjectCodeReview['issues'] = [];
  const button = stripComments(files['Button.tsx'] ?? '');
  const tests = files['Button.test.tsx'] ?? '';
  const readme = files['README.md'] ?? '';
  const add = (severity: ProjectCodeReview['issues'][number]['severity'], file: string, message: string) => {
    issues.push({ severity, file, message });
  };

  if (!/export\s+function\s+Button\s*\(/.test(button)) add('high', 'Button.tsx', '未导出 Button 组件');
  if (!/data-variant=/.test(button)) add('high', 'Button.tsx', '未通过 data-variant 暴露按钮变体');
  if (!/disabled=\{disabled\}/.test(button)) add('medium', 'Button.tsx', '未把 disabled 转发到原生 button');
  if (!/onClick=\{disabled\s*\?\s*undefined\s*:\s*onClick\}/.test(button)) {
    add('medium', 'Button.tsx', '禁用时没有阻止 onClick');
  }
  if (!/type=["']button["']/.test(button)) add('low', 'Button.tsx', '缺少默认 type="button"');
  const testCount = (tests.match(/\btest\s*\(/g) ?? []).length;
  if (testCount < 2) add('medium', 'Button.test.tsx', `自有测试只有 ${testCount} 个，建议至少 2 个覆盖核心行为`);
  if (readme.trim().length < 80) add('low', 'README.md', '项目说明过短，建议补充组件契约与验收方式');

  const penalty = { high: 20, medium: 8, low: 3 } as const;
  const score = Math.max(0, 100 - issues.reduce((sum, issue) => sum + penalty[issue.severity], 0));
  return { score, issues };
}

function buildContractReview(files: Record<string, string>): ProjectCodeReview {
  const issues: ProjectCodeReview['issues'] = [];
  const client = stripComments(files['todoClient.ts'] ?? '');
  const tests = files['todoClient.test.ts'] ?? '';
  const readme = files['README.md'] ?? '';
  const add = (severity: ProjectCodeReview['issues'][number]['severity'], file: string, message: string) => {
    issues.push({ severity, file, message });
  };

  if (!/export\s+async\s+function\s+listTodos\s*\(/.test(client)) add('high', 'todoClient.ts', '未导出 listTodos');
  if (!/export\s+async\s+function\s+createTodo\s*\(/.test(client)) add('high', 'todoClient.ts', '未导出 createTodo');
  if (!/class\s+ApiError/.test(client)) add('high', 'todoClient.ts', '缺少统一的 ApiError 错误类型');
  if (!/URLSearchParams/.test(client)) add('medium', 'todoClient.ts', '列表查询参数没有使用 URLSearchParams');
  if (!/method:\s*['"]POST['"]/.test(client)) add('medium', 'todoClient.ts', '创建任务没有发送 POST 请求');
  if (!/response\.ok/.test(client)) add('medium', 'todoClient.ts', '没有统一检查非 2xx 响应');
  const testCount = (tests.match(/\btest\s*\(/g) ?? []).length;
  if (testCount < 2) add('medium', 'todoClient.test.ts', `自有测试只有 ${testCount} 个，建议至少 2 个契约用例`);
  if (readme.trim().length < 80) add('low', 'README.md', '项目说明过短，建议补充接口契约与错误语义');

  const penalty = { high: 20, medium: 8, low: 3 } as const;
  const score = Math.max(0, 100 - issues.reduce((sum, issue) => sum + penalty[issue.severity], 0));
  return { score, issues };
}

export const vitestQualityGateProjectServer: VitestProjectDefinition = {
  ...vitestQualityGateProject,
  acceptance,
  acceptanceCriteria,
  referenceFiles: {
    'qualityGate.ts': referenceGate,
    'qualityGate.test.ts': referenceTests,
    'README.md': vitestQualityGateProject.files['README.md'],
  },
};

export const vitestComponentLibraryProjectServer: VitestProjectDefinition = {
  ...vitestComponentLibraryProject,
  acceptance: componentAcceptance,
  acceptanceCriteria: componentCriteria,
  referenceFiles: {
    'Button.tsx': componentReference,
    'Button.test.tsx': componentTests,
    'README.md': vitestComponentLibraryProject.files['README.md'],
  },
  review: buildComponentReview,
};

export const vitestApiContractProjectServer: VitestProjectDefinition = {
  ...vitestApiContractProject,
  acceptance: contractAcceptance,
  acceptanceCriteria: contractCriteria,
  referenceFiles: {
    'todoClient.ts': contractReference,
    'todoClient.test.ts': contractTests,
    'README.md': vitestApiContractProject.files['README.md'],
  },
  review: buildContractReview,
};

export const VITEST_PROJECTS: Record<string, VitestProjectDefinition> = {
  [vitestQualityGateProject.key]: vitestQualityGateProjectServer,
  [vitestComponentLibraryProject.key]: vitestComponentLibraryProjectServer,
  [vitestApiContractProject.key]: vitestApiContractProjectServer,
  [vitestFrontendAppProjectServer.key]: vitestFrontendAppProjectServer,
};

const MAX_FILE_BYTES = 200_000;

export function isVitestProject(projectKey: string): boolean {
  return projectKey in VITEST_PROJECTS;
}

/** 合并 starter 与用户文件；只允许 allowlist，验收测试强制使用服务端版本。 */
export function buildVitestProjectFiles(
  projectKey: string,
  incoming: Record<string, string>,
): { project: VitestProjectDefinition; files: Record<string, string> } {
  const project = VITEST_PROJECTS[projectKey];
  if (!project) throw new Error('未知项目');
  const files: Record<string, string> = { ...project.files };
  for (const [name, content] of Object.entries(incoming)) {
    const safe = name.trim();
    if (!/^[A-Za-z0-9._-]+$/.test(safe) || safe.includes('..')) {
      throw new Error(`文件名不合法: ${safe}`);
    }
    if (safe === project.acceptancePath) throw new Error('验收测试由服务端提供');
    if (!project.allowedFiles.includes(safe)) throw new Error(`项目不允许文件: ${safe}`);
    if (typeof content !== 'string') throw new Error(`文件内容必须是字符串: ${safe}`);
    if (Buffer.byteLength(content, 'utf-8') > MAX_FILE_BYTES) throw new Error(`文件过大: ${safe}`);
    files[safe] = content;
  }
  if (!files[project.entry]) throw new Error(`缺少入口文件: ${project.entry}`);
  files[project.acceptancePath] = project.acceptance;
  return { project, files };
}

export function buildVitestProjectReview(files: Record<string, string>): ProjectCodeReview {
  const issues: ProjectCodeReview['issues'] = [];
  const gate = files['qualityGate.ts'] ?? '';
  const tests = files['qualityGate.test.ts'] ?? '';
  const readme = files['README.md'] ?? '';
  const add = (severity: ProjectCodeReview['issues'][number]['severity'], file: string, message: string) => {
    issues.push({ severity, file, message });
  };

  if (!/export\s+function\s+evaluateQualityGate\s*\(/.test(gate)) {
    add('high', 'qualityGate.ts', '未导出 evaluateQualityGate 函数');
  }
  if (!/coverage\s*<\s*80/.test(gate)) add('high', 'qualityGate.ts', '缺少覆盖率低于 80 的阻断规则');
  if (!/failed\s*>\s*0/.test(gate)) add('medium', 'qualityGate.ts', '缺少失败用例阻断规则');
  if (!/flaky\s*>\s*0/.test(gate)) add('medium', 'qualityGate.ts', '缺少 flaky 用例阻断规则');
  if (!/durationMs\s*>\s*2000/.test(gate)) add('medium', 'qualityGate.ts', '缺少流水线耗时超过 2000ms 的阻断规则');
  if (!/reasons\.push|reasons\s*=\s*\[/.test(gate)) add('medium', 'qualityGate.ts', '未聚合阻断原因');
  const testCount = (tests.match(/\btest\s*\(/g) ?? []).length;
  if (testCount < 2) add('medium', 'qualityGate.test.ts', `自有测试只有 ${testCount} 个，建议至少 2 个覆盖核心规则`);
  if (readme.trim().length < 80) add('low', 'README.md', '项目说明过短，建议补充门禁规则与验收方式');

  const penalty = { high: 20, medium: 8, low: 3 } as const;
  const score = Math.max(0, 100 - issues.reduce((sum, issue) => sum + penalty[issue.severity], 0));
  return { score, issues };
}

export function buildVitestProjectReport(
  project: VitestProjectDefinition,
  result: RunResult,
  files?: Record<string, string>,
): ProjectAcceptanceReport {
  const tests = new Map(
    (result.tests ?? [])
      .filter((test) => test.file === project.acceptancePath)
      .map((test) => [test.name, test]),
  );
  const criteria = project.acceptanceCriteria.map((criterion) => {
    const test = tests.get(criterion.name);
    return {
      ...criterion,
      status: test?.status === 'passed' ? ('passed' as const) : ('failed' as const),
      duration: test?.duration,
    };
  });
  const passed = criteria.filter((criterion) => criterion.status === 'passed').length;
  const failed = criteria.length - passed;
  const durationMs = criteria.reduce((sum, criterion) => sum + (criterion.duration ?? 0), 0);
  return {
    projectKey: project.key,
    title: project.title,
    status: result.success && failed === 0 ? 'passed' : 'failed',
    passed,
    failed,
    total: criteria.length,
    generatedAt: Date.now(),
    durationMs: durationMs ? Math.round(durationMs) : undefined,
    database: false,
    environment: ['Node 22', 'Vitest 4.1'],
    criteria,
    review: files ? (project.review ?? buildVitestProjectReview)(files) : undefined,
  };
}

export async function runVitestProject(
  projectKey: string,
  incoming: Record<string, string>,
  signal?: AbortSignal,
): Promise<RunResult> {
  const { project, files } = buildVitestProjectFiles(projectKey, incoming);
  const result = await runInSandbox(files, { signal });
  return { ...result, report: buildVitestProjectReport(project, result, files) };
}

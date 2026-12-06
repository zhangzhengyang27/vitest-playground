/**
 * 前端应用 Capstone 的服务端私有部分：隐藏验收、参考实现与代码审查。
 */
import { runInSandbox } from '../../vitestServerRunner';
import { vitestFrontendAppProject } from '../../src/content/projects/vitest-frontend-app';
import type { VitestProjectTemplate } from '../../src/content/projects/vitest-quality-gate';
import type { ProjectAcceptanceReport, ProjectCodeReview, RunResult } from '../../src/pages/vitest-learn/types';
import type { VitestProjectDefinition } from './qualityGateProject';

const typesReference = `export type Task = {
  id: number;
  title: string;
  done: boolean;
};
`;

const routerReference = `export type Route =
  | { name: 'home' }
  | { name: 'task'; id: number }
  | { name: 'not-found' };

export function parseRoute(path: string): Route {
  if (path === '/' || path === '') return { name: 'home' };
  const match = /^\\/tasks\\/(\\d+)$/.exec(path);
  if (!match) return { name: 'not-found' };
  const id = Number(match[1]);
  return Number.isSafeInteger(id) && id > 0 ? { name: 'task', id } : { name: 'not-found' };
}
`;

const apiReference = `import type { Task } from './types';

export type Fetcher = (input: string, init?: RequestInit) => Promise<Pick<Response, 'ok' | 'json'>>;

export async function fetchTasks(fetcher: Fetcher = fetch as unknown as Fetcher): Promise<Task[]> {
  const response = await fetcher('/api/tasks');
  if (!response.ok) throw new Error('加载任务失败');
  return response.json() as Promise<Task[]>;
}
`;

const appReference = `import { useEffect, useState, type FormEvent } from 'react';
import { fetchTasks } from './api';
import type { Task } from './types';

export type AppProps = {
  loadTasks?: () => Promise<Task[]>;
};

export function App({ loadTasks = fetchTasks }: AppProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    loadTasks()
      .then((items) => {
        if (!cancelled) setTasks(items);
      })
      .catch(() => {
        if (!cancelled) setError('加载任务失败');
      });
    return () => {
      cancelled = true;
    };
  }, [loadTasks]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const value = title.trim();
    if (!value) return;
    setTasks((current) => [...current, { id: Date.now(), title: value, done: false }]);
    setTitle('');
  }

  return (
    <main>
      <h1>任务看板</h1>
      {error ? <p role="alert">{error}</p> : null}
      <form onSubmit={handleSubmit}>
        <label htmlFor="new-task">新任务</label>
        <input id="new-task" value={title} onChange={(event) => setTitle(event.target.value)} />
        <button type="submit">添加</button>
      </form>
      <ul aria-label="任务列表">
        {tasks.map((task) => (
          <li key={task.id}>{task.title}</li>
        ))}
      </ul>
    </main>
  );
}

export default App;
`;

const appTestsReference = `// @vitest-environment happy-dom

import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('任务看板参考测试', () => {
  test('展示标题和空列表', () => {
    render(<App loadTasks={async () => []} />);
    expect(screen.getByRole('heading', { name: '任务看板' })).toBeTruthy();
    expect(screen.getByRole('list', { name: '任务列表' }).children).toHaveLength(0);
  });
});
`;

const acceptance = `// @vitest-environment happy-dom

import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { App } from './App';
import { fetchTasks } from './api';
import { parseRoute } from './router';

afterEach(cleanup);

describe('前端应用 Capstone 验收', () => {
  test('路由解析', () => {
    expect(parseRoute('/')).toEqual({ name: 'home' });
    expect(parseRoute('/tasks/42')).toEqual({ name: 'task', id: 42 });
    expect(parseRoute('/tasks/abc')).toEqual({ name: 'not-found' });
  });

  test('API 成功返回任务', async () => {
    const fetcher = async () => ({
      ok: true,
      json: async () => [{ id: 1, title: '写周报', done: false }],
    });
    await expect(fetchTasks(fetcher)).resolves.toEqual([{ id: 1, title: '写周报', done: false }]);
  });

  test('API 非 2xx 抛错', async () => {
    const fetcher = async () => ({ ok: false, json: async () => ({}) });
    await expect(fetchTasks(fetcher)).rejects.toThrow('加载任务失败');
  });

  test('渲染远程任务', async () => {
    render(<App loadTasks={async () => [{ id: 1, title: '写周报', done: false }]} />);
    expect(await screen.findByText('写周报')).toBeTruthy();
  });

  test('表单新增任务并清空输入', async () => {
    render(<App loadTasks={async () => []} />);
    const input = screen.getByLabelText('新任务') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '复习测试' } });
    fireEvent.click(screen.getByRole('button', { name: '添加' }));
    expect(await screen.findByText('复习测试')).toBeTruthy();
    expect(input.value).toBe('');
  });

  test('加载失败显示错误提示', async () => {
    render(<App loadTasks={async () => { throw new Error('boom'); }} />);
    expect((await screen.findByRole('alert')).textContent).toBe('加载任务失败');
  });
});
`;

const acceptanceCriteria = [
  { name: '路由解析', label: ' / 与 /tasks/:id 解析正确，非法 id 返回 not-found' },
  { name: 'API 成功返回任务', label: 'fetchTasks 请求 /api/tasks 并返回任务数组' },
  { name: 'API 非 2xx 抛错', label: '非 2xx 响应抛出“加载任务失败”' },
  { name: '渲染远程任务', label: 'App 挂载后展示 loadTasks 返回的任务' },
  { name: '表单新增任务并清空输入', label: '提交表单后新任务出现且输入框清空' },
  { name: '加载失败显示错误提示', label: '加载失败时显示 role="alert" 错误态' },
];

function buildFrontendAppReview(files: Record<string, string>): ProjectCodeReview {
  const issues: ProjectCodeReview['issues'] = [];
  const router = files['router.ts'] ?? '';
  const api = files['api.ts'] ?? '';
  const app = files['App.tsx'] ?? '';
  const tests = files['App.test.tsx'] ?? '';
  const readme = files['README.md'] ?? '';
  const add = (severity: ProjectCodeReview['issues'][number]['severity'], file: string, message: string) => {
    issues.push({ severity, file, message });
  };

  if (!/export\s+function\s+parseRoute/.test(router)) add('high', 'router.ts', '未导出 parseRoute');
  if (!/tasks/.test(router) || !/not-found/.test(router)) add('high', 'router.ts', '路由规则不完整');
  if (!/fetchTasks/.test(api) || !/response\.ok/.test(api)) add('high', 'api.ts', '缺少 fetchTasks 或非 2xx 检查');
  if (!/useEffect/.test(app)) add('high', 'App.tsx', '挂载时没有加载任务');
  if (!/onSubmit/.test(app)) add('medium', 'App.tsx', '表单没有提交处理');
  if (!/role=["']alert["']/.test(app)) add('medium', 'App.tsx', '缺少错误提示');
  const testCount = (tests.match(/\btest\s*\(/g) ?? []).length;
  if (testCount < 2) add('medium', 'App.test.tsx', `自有测试只有 ${testCount} 个，建议至少 2 个`);
  if (readme.trim().length < 80) add('low', 'README.md', 'README 过短，建议补充启动、测试与部署步骤');

  const penalty = { high: 20, medium: 8, low: 3 } as const;
  const score = Math.max(0, 100 - issues.reduce((sum, issue) => sum + penalty[issue.severity], 0));
  return { score, issues };
}

export const vitestFrontendAppProjectServer: VitestProjectDefinition = {
  ...(vitestFrontendAppProject as VitestProjectTemplate),
  acceptance,
  acceptanceCriteria,
  referenceFiles: {
    'types.ts': typesReference,
    'router.ts': routerReference,
    'api.ts': apiReference,
    'App.tsx': appReference,
    'App.test.tsx': appTestsReference,
    'README.md': vitestFrontendAppProject.files['README.md'],
  },
  review: buildFrontendAppReview,
};

export function buildFrontendAppReport(
  project: VitestProjectDefinition,
  result: RunResult,
  files: Record<string, string>,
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
  return {
    projectKey: project.key,
    title: project.title,
    status: result.success && passed === criteria.length ? 'passed' : 'failed',
    passed,
    failed: criteria.length - passed,
    total: criteria.length,
    generatedAt: Date.now(),
    database: false,
    environment: ['Node 22', 'Vitest 4.1', 'happy-dom'],
    criteria,
    review: buildFrontendAppReview(files),
  };
}

export async function runFrontendAppProject(
  incoming: Record<string, string>,
  signal?: AbortSignal,
): Promise<RunResult> {
  const project = vitestFrontendAppProjectServer;
  const files: Record<string, string> = { ...project.files };
  for (const [name, content] of Object.entries(incoming)) {
    if (!project.allowedFiles.includes(name) || name === project.acceptancePath) continue;
    if (typeof content === 'string') files[name] = content;
  }
  files[project.acceptancePath] = project.acceptance;
  const result = await runInSandbox(files, { signal });
  return { ...result, report: buildFrontendAppReport(project, result, files) };
}

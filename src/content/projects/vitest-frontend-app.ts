/**
 * 前端应用 Capstone（公开模板）。
 *
 * 目标不是再写一个纯函数，而是把路由、API、表单、错误态和组件测试
 * 串成一个可运行、可验收的小型任务看板。隐藏验收在 server/projects。
 */
import type { VitestProjectTemplate } from './vitest-quality-gate';

const typesStarter = `export type Task = {
  id: number;
  title: string;
  done: boolean;
};
`;

const routerStarter = `export type Route =
  | { name: 'home' }
  | { name: 'task'; id: number }
  | { name: 'not-found' };

export function parseRoute(path: string): Route {
  // TODO: 支持 / 与 /tasks/:id，id 必须是正整数
  return { name: 'not-found' };
}
`;

const apiStarter = `import type { Task } from './types';

export type Fetcher = (input: string, init?: RequestInit) => Promise<Pick<Response, 'ok' | 'json'>>;

export async function fetchTasks(fetcher: Fetcher = fetch as unknown as Fetcher): Promise<Task[]> {
  // TODO: GET /api/tasks，非 2xx 抛错
  return [];
}
`;

const appStarter = `import { useState, type FormEvent } from 'react';
import type { Task } from './types';

export type AppProps = {
  loadTasks?: () => Promise<Task[]>;
};

export function App({ loadTasks }: AppProps) {
  const [tasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
  }

  return (
    <main>
      <h1>任务看板</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="new-task">新任务</label>
        <input id="new-task" value={title} onChange={(event) => setTitle(event.target.value)} />
        <button type="submit">添加</button>
      </form>
      <ul>
        {tasks.map((task) => (
          <li key={task.id}>{task.title}</li>
        ))}
      </ul>
      {loadTasks ? null : null}
    </main>
  );
}

export default App;
`;

const appTestStarter = `// @vitest-environment happy-dom

import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('任务看板', () => {
  test('默认展示标题', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: '任务看板' })).toBeTruthy();
  });
});
`;

const readme = `# 前端应用 Capstone：任务看板

你要完成一个小型 React 任务看板，并让它具备可测试的路由、API、表单和错误态。

## 功能

1. \`parseRoute\` 支持 \`/\` 和 \`/tasks/:id\`，非法 id 返回 \`not-found\`。
2. \`fetchTasks\` 请求 \`/api/tasks\`，非 2xx 抛出“加载任务失败”。
3. \`App\` 挂载时加载任务；加载失败显示 \`role="alert"\`。
4. 表单输入后点击“添加”，任务出现在列表中且输入框清空。
5. 至少补 2 个自己的测试，并在 README 写明启动、测试与部署步骤。

## 提交

平台会隐藏注入 6 个验收用例，并重新覆盖验收测试文件。你只需要实现业务代码和自有测试。
`;

export const vitestFrontendAppProject: VitestProjectTemplate = {
  key: 'frontend-app-capstone',
  title: '前端应用 Capstone：任务看板',
  description: '用 React 完成路由、API、表单与错误态，给真实前端应用建立可验收的最小闭环。',
  entry: 'App.tsx',
  acceptancePath: 'app.acceptance.test.tsx',
  acceptanceSummary: '服务端隐藏注入 6 个验收用例：路由解析、API 成功/失败、任务渲染、表单新增和错误提示。',
  files: {
    'types.ts': typesStarter,
    'router.ts': routerStarter,
    'api.ts': apiStarter,
    'App.tsx': appStarter,
    'App.test.tsx': appTestStarter,
    'README.md': readme,
  },
  allowedFiles: ['types.ts', 'router.ts', 'api.ts', 'App.tsx', 'App.test.tsx', 'README.md'],
};

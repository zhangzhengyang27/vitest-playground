/**
 * Vitest 测试出口项目模板：API 契约客户端（公开部分）。
 *
 * 只包含 starter 文件与项目说明；隐藏验收测试和参考实现放在
 * server/projects/qualityGateProject.ts，不会进入客户端 bundle。
 */
import type { VitestProjectTemplate } from './vitest-quality-gate';

const clientStarter = `export type Todo = { id: number; title: string; done: boolean };
export type TodoPage = { items: Todo[]; total: number };
export type TodoFilter = { done?: boolean; limit?: number };

const API = 'http://localhost/api';

export async function listTodos(filter: TodoFilter = {}): Promise<TodoPage> {
  // TODO: 拼出 done/limit 查询参数，非 2xx 时抛出 ApiError
  const response = await fetch(API + '/todos');
  return response.json() as Promise<TodoPage>;
}

export async function createTodo(title: string): Promise<Todo> {
  // TODO: 发送 POST JSON，处理 201/422
  const response = await fetch(API + '/todos');
  return response.json() as Promise<Todo>;
}
`;

const testStarter = `import { expect, test } from 'vitest';

test('TODO: 为 listTodos 和 createTodo 写契约测试', () => {
  expect(true).toBe(true);
});
`;

const readme = `# API 契约客户端（测试出口项目）

目标：实现一个不依赖后端实现的 Todo API 客户端，用契约测试固定请求和错误语义。

## 接口

- \`listTodos({ done?, limit? })\`：GET /api/todos，返回 \`{ items, total }\`
- \`createTodo(title)\`：POST /api/todos，返回 201 创建的任务
- 非 2xx 响应统一抛出 \`ApiError\`，带 \`status\` 和可读 message

## 验收

平台会隐藏注入 4 个 MSW + Vitest 用例：
查询参数、POST 请求体、404/500 错误映射、网络错误。
你还需要在 \`todoClient.test.ts\` 里补充自己的契约测试。
`;

export const vitestApiContractProject: VitestProjectTemplate = {
  key: 'vitest-api-contract',
  title: '测试出口项目：API 契约客户端',
  description: '实现 Todo API 客户端，用 MSW 固定请求参数、JSON 请求体和错误语义。',
  entry: 'todoClient.ts',
  acceptancePath: 'todoClient.acceptance.test.ts',
  acceptanceSummary: '服务端会隐藏注入 4 个 MSW + Vitest 用例：查询参数、POST 请求体、404/500 错误映射和网络错误。',
  files: {
    'todoClient.ts': clientStarter,
    'todoClient.test.ts': testStarter,
    'README.md': readme,
  },
  allowedFiles: ['todoClient.ts', 'todoClient.test.ts', 'README.md'],
};

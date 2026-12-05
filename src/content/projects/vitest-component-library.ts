/**
 * Vitest 测试出口项目模板：组件库按钮（公开部分）。
 *
 * 只包含 starter 文件与项目说明；隐藏验收测试和参考实现放在
 * server/projects/qualityGateProject.ts，不会进入客户端 bundle。
 */
import type { VitestProjectTemplate } from './vitest-quality-gate';

const buttonStarter = `import type { ReactNode } from 'react';

export type ButtonProps = {
  children: ReactNode;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  onClick?: () => void;
};

export function Button({ children, variant = 'primary', disabled = false, onClick }: ButtonProps) {
  // TODO: 输出 data-variant、转发 disabled/onClick，并保证默认 type="button"
  return <button>{children}</button>;
}
`;

const testStarter = `// @vitest-environment happy-dom

import { afterEach, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Button } from './Button';

afterEach(cleanup);

test('按钮有可访问名称', () => {
  render(<Button>保存</Button>);
  expect(screen.getByRole('button', { name: '保存' })).toBeTruthy();
});
`;

const readme = `# 组件库按钮（测试出口项目）

目标：实现一个可被设计系统和业务复用的 Button，并用 React Testing Library 验证它对用户和辅助技术暴露的语义。

## 要求

- 默认 \`variant="primary"\`，通过 \`data-variant\` 暴露变体
- 支持 \`secondary\` 变体
- \`disabled\` 时原生按钮禁用，且点击不触发 \`onClick\`
- 正常状态点击触发 \`onClick\`
- 默认 \`type="button"\`，避免在表单里意外提交

## 验收

平台会隐藏注入 4 个 Vitest + happy-dom 用例，按角色和可访问名称查询按钮。
你还需要在 \`Button.test.tsx\` 里补充自己的测试。
`;

export const vitestComponentLibraryProject: VitestProjectTemplate = {
  key: 'vitest-component-library',
  title: '测试出口项目：组件库按钮',
  description: '实现一个可复用的 Button，并用 React Testing Library 验证变体、禁用状态和点击行为。',
  entry: 'Button.tsx',
  acceptancePath: 'Button.acceptance.test.tsx',
  acceptanceSummary: '服务端会隐藏注入 4 个 Vitest + happy-dom 用例：变体、禁用点击、正常点击和默认 type。',
  files: {
    'Button.tsx': buttonStarter,
    'Button.test.tsx': testStarter,
    'README.md': readme,
  },
  allowedFiles: ['Button.tsx', 'Button.test.tsx', 'README.md'],
};

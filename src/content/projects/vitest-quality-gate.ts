/**
 * Vitest 测试出口项目模板（公开部分）。
 *
 * 只包含 starter 文件与项目说明；隐藏验收测试和参考实现放在
 * server/projects/qualityGateProject.ts，不会进入客户端 bundle。
 */
export interface VitestProjectTemplate {
  key: string;
  title: string;
  description: string;
  entry: string;
  acceptancePath: string;
  /** 面向学习者的验收范围说明；不包含隐藏测试代码。 */
  acceptanceSummary: string;
  files: Record<string, string>;
  allowedFiles: string[];
}

const gateStarter = `export type QualityReport = {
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
  // TODO: 失败用例、覆盖率、flaky、耗时任一不达标都要阻断，并说明原因
  return { pass: true, reasons: [] };
}
`;

const testStarter = `import { test, expect } from 'vitest';
import { evaluateQualityGate } from './qualityGate';

test('全绿报告应通过', () => {
  const decision = evaluateQualityGate({ coverage: 80, failed: 0, flaky: 0, durationMs: 1000 });
  expect(decision.pass).toBe(true);
});
`;

const readme = `# CI 质量门禁（测试出口项目）

目标：实现一个可以被 CI 直接调用的质量门禁，根据覆盖率、失败用例、flaky 用例和流水线耗时决定是否允许合并。

## 规则

- 失败用例 \`failed > 0\`：阻断
- 覆盖率 \`coverage < 80\`：阻断
- flaky 用例 \`flaky > 0\`：阻断
- 流水线耗时 \`durationMs > 2000\`：阻断
- 全部达标才返回 \`pass: true\`

## 返回结构

\`\`\`ts
{ pass: boolean; reasons: string[] }
\`\`\`

每个不达标项都要写入 \`reasons\`；多个问题同时存在时不能只返回第一个。

## 验收

平台会隐藏注入 6 个 Vitest 用例，覆盖全绿、单项阻断、边界值和多原因聚合。
你还需要在 \`qualityGate.test.ts\` 里补充自己的测试，并在 README 说明门禁规则。
`;

export const vitestQualityGateProject: VitestProjectTemplate = {
  key: 'vitest-quality-gate',
  title: '测试出口项目：CI 质量门禁',
  description: '实现一个可被 CI 调用的质量门禁，综合失败用例、覆盖率、flaky 与耗时决定是否允许合并。',
  entry: 'qualityGate.ts',
  acceptancePath: 'qualityGate.acceptance.test.ts',
  acceptanceSummary: '服务端会隐藏注入 6 个 Vitest 用例：全绿通过、失败用例、覆盖率、flaky、耗时和多原因聚合。',
  files: {
    'qualityGate.ts': gateStarter,
    'qualityGate.test.ts': testStarter,
    'README.md': readme,
  },
  allowedFiles: ['qualityGate.ts', 'qualityGate.test.ts', 'README.md'],
};

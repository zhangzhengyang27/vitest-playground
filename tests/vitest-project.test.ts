import { describe, expect, test } from 'vitest';
import {
  buildVitestProjectFiles,
  buildVitestProjectReport,
  buildVitestProjectReview,
  runVitestProject,
  vitestApiContractProjectServer,
  vitestComponentLibraryProjectServer,
  vitestQualityGateProjectServer,
} from '../server/projects/qualityGateProject';
import { vitestQualityGateProject } from '../src/content/projects/vitest-quality-gate';
import { vitestComponentLibraryProject } from '../src/content/projects/vitest-component-library';
import { vitestApiContractProject } from '../src/content/projects/vitest-api-contract';
import type { RunResult } from '../src/pages/vitest-learn/types';

describe('Vitest 测试出口项目', () => {
  test('starter 文件齐全，验收测试由服务端注入', () => {
    const { project, files } = buildVitestProjectFiles(vitestQualityGateProject.key, {});
    expect(project.key).toBe('vitest-quality-gate');
    expect(files['qualityGate.ts']).toContain('evaluateQualityGate');
    expect(files[project.acceptancePath]).toContain('CI 质量门禁验收');
  });

  test('拒绝越权文件与客户端验收测试', () => {
    expect(() => buildVitestProjectFiles(vitestQualityGateProject.key, { '../secret.ts': 'x' })).toThrow();
    expect(() => buildVitestProjectFiles(vitestQualityGateProject.key, { 'other.ts': 'x' })).toThrow();
    expect(() =>
      buildVitestProjectFiles(vitestQualityGateProject.key, {
        'qualityGate.acceptance.test.ts': 'test("覆盖", () => {})',
      }),
    ).toThrow('验收测试由服务端提供');
  });

  test('报告只统计隐藏验收文件，用户同名测试不能覆盖', () => {
    const result: RunResult = {
      success: true,
      output: '',
      passed: 2,
      failed: 0,
      tests: [
        { name: '全绿报告通过', status: 'failed', file: 'qualityGate.test.ts' },
        { name: '全绿报告通过', status: 'passed', file: vitestQualityGateProject.acceptancePath },
        { name: '失败用例阻断', status: 'passed', file: vitestQualityGateProject.acceptancePath },
      ],
    };
    const report = buildVitestProjectReport(vitestQualityGateProjectServer, result);
    expect(report.passed).toBe(2);
    expect(report.failed).toBe(4);
    expect(report.status).toBe('failed');
  });

  test('参考实现代码审查为满分，starter 缺少规则会扣分', () => {
    expect(buildVitestProjectReview(vitestQualityGateProjectServer.referenceFiles).score).toBe(100);
    expect(buildVitestProjectReview(vitestQualityGateProjectServer.files).score).toBeLessThan(100);
  });

  test('参考实现真实运行通过 6/6 验收项', async () => {
    const result = await runVitestProject(
      vitestQualityGateProject.key,
      vitestQualityGateProjectServer.referenceFiles,
    );
    expect(result.success).toBe(true);
    expect(result.report?.status).toBe('passed');
    expect(result.report?.passed).toBe(6);
    expect(result.report?.total).toBe(6);
  }, 60_000);

  test('组件库项目参考实现真实运行通过 4/4 验收项', async () => {
    const { project, files } = buildVitestProjectFiles(vitestComponentLibraryProject.key, {});
    expect(project.entry).toBe('Button.tsx');
    expect(files['Button.tsx']).toContain('data-variant');
    const result = await runVitestProject(
      vitestComponentLibraryProject.key,
      vitestComponentLibraryProjectServer.referenceFiles,
    );
    expect(result.success).toBe(true);
    expect(result.report?.status).toBe('passed');
    expect(result.report?.passed).toBe(4);
    expect(result.report?.total).toBe(4);
    expect(result.report?.review?.score).toBe(100);
  }, 60_000);

  test('API 契约项目参考实现真实运行通过 4/4 验收项', async () => {
    const result = await runVitestProject(
      vitestApiContractProject.key,
      vitestApiContractProjectServer.referenceFiles,
    );
    expect(result.success).toBe(true);
    expect(result.report?.status).toBe('passed');
    expect(result.report?.passed).toBe(4);
    expect(result.report?.total).toBe(4);
    expect(result.report?.review?.score).toBe(100);
  }, 60_000);
});

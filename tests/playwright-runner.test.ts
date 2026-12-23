import { describe, expect, test } from 'vitest';
import {
  buildPlaywrightFiles,
  parsePlaywrightJson,
  playwrightAdapter,
  runPlaywrightInSandbox,
} from '../server/runner/playwrightRunner';
import { vitestChapters } from '../src/content/tracks/vitest';

function playwrightReport(suites: unknown[], errors: unknown[] = []) {
  return JSON.stringify({ suites, errors, stats: { expected: 1, unexpected: 0, skipped: 0, flaky: 0 } });
}

describe('Playwright E2E 运行链路', () => {
  test('课时装配只允许 lesson.spec.ts', () => {
    const chapter = vitestChapters.find((item) => item.key === 'playwright-e2e');
    const lesson = chapter?.lessons[0];
    expect(lesson).toBeTruthy();
    expect(buildPlaywrightFiles(lesson!, 'test("x", async () => {})')).toEqual({
      'lesson.spec.ts': 'test("x", async () => {})',
    });
    expect(() => buildPlaywrightFiles({ ...lesson!, entry: '../escape.spec.ts' }, '')).toThrow();
  });

  test('解析通过、失败与跳过用例，并保留失败行号', () => {
    const report = playwrightReport([
      {
        title: 'lesson.spec.ts',
        file: 'lesson.spec.ts',
        specs: [
          {
            title: '通过用例',
            file: 'lesson.spec.ts',
            line: 3,
            tests: [{ status: 'expected', results: [{ status: 'passed', duration: 120 }] }],
          },
          {
            title: '失败用例',
            file: 'lesson.spec.ts',
            line: 9,
            tests: [
              {
                status: 'unexpected',
                results: [
                  {
                    status: 'failed',
                    duration: 80,
                    error: {
                      message: 'Error: expect(locator).toBeVisible()\nlocator resolved to hidden',
                      location: { line: 11, file: 'lesson.spec.ts' },
                    },
                  },
                ],
              },
            ],
          },
          {
            title: '跳过用例',
            file: 'lesson.spec.ts',
            line: 15,
            tests: [{ status: 'skipped', results: [{ status: 'skipped', duration: 0 }] }],
          },
        ],
      },
    ]);
    const result = parsePlaywrightJson(report, '', 1);
    expect(result.passed).toBe(1);
    expect(result.failed).toBe(1);
    expect(result.pending).toBe(1);
    expect(result.success).toBe(false);
    expect(result.tests?.map((item) => item.status)).toEqual(['passed', 'failed', 'skipped']);
    expect(result.markers?.[0]?.line).toBe(11);
    expect(result.markers?.[0]?.file).toBe('lesson.spec.ts');
  });

  test('没有用例时不允许误判为成功', () => {
    const result = parsePlaywrightJson(playwrightReport([]), 'no tests', 0);
    expect(result.success).toBe(false);
    expect(result.output).toContain('没有收集到用例');
  });

  test('示例课：E2E 初始示例原样提交被入口守卫拦截', async () => {
    const chapter = vitestChapters.find((item) => item.key === 'playwright-e2e');
    const lesson = chapter?.lessons.find((item) => item.key === 'e2e-first');
    expect(lesson).toBeTruthy();
    const result = await playwrightAdapter.run({ lesson: lesson!, userCode: lesson!.code });
    expect(result.success).toBe(false);
    expect(result.output).toContain('本课是示例课');
  });

  for (const lessonKey of ['e2e-first', 'e2e-form', 'e2e-filter', 'e2e-network']) {
    test(`课时 ${lessonKey} 的参考答案真实浏览器通过`, async () => {
      const chapter = vitestChapters.find((item) => item.key === 'playwright-e2e');
      const lesson = chapter?.lessons.find((item) => item.key === lessonKey);
      expect(lesson?.runtime).toBe('playwright');
      expect(lesson?.solution).toBeTruthy();
      const result = await runPlaywrightInSandbox(buildPlaywrightFiles(lesson!, lesson!.solution!), {
        fixture: lesson!.e2eFixture ?? 'todo-board',
      });
      expect(result.output).not.toContain('Playwright 运行失败');
      expect(result.failed).toBe(0);
      expect(result.success).toBe(true);
      expect(result.passed).toBeGreaterThanOrEqual(1);
    }, 60_000);
  }
});

import { describe, expect, test } from 'vitest';
import { buildNextFiles, runNextInSandbox } from '../server/runner/nextRunner';
import { nextjsChapter } from '../src/content/tracks/frontend/nextjs';

const runtimeLessons = nextjsChapter.lessons.filter((lesson) => lesson.runtime === 'next');

describe('Next.js 真实运行时装配', () => {
  test('装配 App Router 入口、布局、可见与隐藏测试', () => {
    const lesson = runtimeLessons.find((item) => item.key === 'next-runtime-page');
    expect(lesson).toBeTruthy();
    const files = buildNextFiles(lesson!, 'export default function Page() { return null; }');
    expect(files['app/page.tsx']).toContain('export default function Page');
    expect(files['app/layout.tsx']).toContain('RootLayout');
    expect(files['lesson.spec.ts']).toContain("from '@playwright/test'");
    expect(files['lesson.hidden.spec.ts']).toContain('Unhandled Runtime Error');
    expect(files['next.config.mjs']).toContain('agentRules: false');
  });

  test('支持 route.ts 入口，并拒绝越界路径', () => {
    const lesson = runtimeLessons.find((item) => item.key === 'next-runtime-route-handler');
    expect(lesson).toBeTruthy();
    const files = buildNextFiles(lesson!, 'export async function GET() { return Response.json({ ok: true }); }');
    expect(files['app/api/health/route.ts']).toContain('export async function GET');
    expect(() => buildNextFiles({ ...lesson!, entry: '../escape.tsx' }, '')).toThrow();
    expect(() => buildNextFiles({ ...lesson!, entry: 'app/page.js' }, '')).toThrow();
  });
});

const realNext = process.env.NEXT_RUNNER_CHECK === '1' ? describe : describe.skip;

realNext('Next.js 真实运行时（需 NEXT_RUNNER_CHECK=1）', () => {
  for (const lesson of runtimeLessons) {
    test(`课时 ${lesson.key} 的参考答案在真实 next dev 中通过`, async () => {
      expect(lesson.solution).toBeTruthy();
      const result = await runNextInSandbox(buildNextFiles(lesson, lesson.solution!));
      expect(result.output).not.toContain('Next 运行失败');
      expect(result.failed).toBe(0);
      expect(result.success).toBe(true);
      expect(result.passed).toBeGreaterThanOrEqual(1);
    }, 120_000);

    test(`课时 ${lesson.key} 的 starter 按预期失败`, async () => {
      const result = await runNextInSandbox(buildNextFiles(lesson, lesson.code));
      expect(result.success).toBe(false);
      expect(result.failed).toBeGreaterThanOrEqual(1);
    }, 120_000);
  }
});

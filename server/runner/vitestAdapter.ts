/**
 * Vitest 适配器：把现有 `vitestServerRunner` 的装配与执行能力包成通用 Runner 契约。
 * 旧 `/api/run-vitest` 保持不变，新 `/api/run` 通过这里按 track 分派。
 */
import { buildLessonFiles, resolveRunOptions, runInSandbox } from '../../vitestServerRunner';
import type { RunnerAdapter } from './core';

export const vitestAdapter: RunnerAdapter = {
  runtime: 'vitest',
  buildFiles: (ctx) => buildLessonFiles(ctx.lesson, ctx.userCode),
  run: async (ctx) => {
    const { coverage, benchmark } = resolveRunOptions(ctx.lesson);
    return runInSandbox(buildLessonFiles(ctx.lesson, ctx.userCode), {
      coverage,
      benchmark,
      testName: ctx.testName,
      signal: ctx.signal,
    });
  },
};

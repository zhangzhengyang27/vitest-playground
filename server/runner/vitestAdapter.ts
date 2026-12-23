/**
 * Vitest 适配器：把现有 `vitestServerRunner` 的装配与执行能力包成通用 Runner 契约。
 * 旧 `/api/run-vitest` 保持不变，新 `/api/run` 通过这里按 track 分派。
 */
import { buildLessonFiles, resolveRunOptions, runInSandbox } from '../../vitestServerRunner';
import {
  EXAMPLE_GUARD_MESSAGE,
  isExampleEditSatisfied,
  isExampleLesson,
} from '../../src/pages/vitest-learn/exampleLesson';
import { failResult, type RunnerAdapter } from './core';

export const vitestAdapter: RunnerAdapter = {
  runtime: 'vitest',
  buildFiles: (ctx) => buildLessonFiles(ctx.lesson, ctx.userCode),
  run: async (ctx) => {
    // 示例课守卫入口预检：benchmark 课时走 bench 表格解析，没法在沙箱里挂隐藏守卫 spec，
    // 统一在这里先拦一次；普通示例课也能省去一次无谓的 vitest 启动。
    if (
      isExampleLesson(ctx.lesson) &&
      !isExampleEditSatisfied(ctx.userCode, ctx.lesson.code, { requireExpect: !ctx.lesson.benchmark })
    ) {
      return failResult(EXAMPLE_GUARD_MESSAGE);
    }
    const { coverage, benchmark } = resolveRunOptions(ctx.lesson);
    return runInSandbox(buildLessonFiles(ctx.lesson, ctx.userCode), {
      coverage,
      benchmark,
      testName: ctx.testName,
      signal: ctx.signal,
    });
  },
};

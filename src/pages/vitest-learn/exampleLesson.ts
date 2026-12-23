import type { Lesson } from './types';

/** 示例课判定只需要课时数据里的这几个字段（服务端课程数据与前端公开数据都满足） */
export type ExampleLessonShape = Pick<Lesson, 'code' | 'grader' | 'hiddenGrader' | 'runtime'>;

/**
 * 示例课：没有 grader / hiddenGrader 的 Vitest / Playwright 课时。
 *
 * 这些课时的初始 code 本身就是一份可运行的示例，原样点「运行测试」也会 passed > 0；
 * 因此必须由用户动手改一处才算完成（示例课守卫）。这里是唯一事实来源：
 * - scripts/gen-public-data.ts 用它写出公开标记 `exampleGuard`（课时页据此显示「示例课」标签）；
 * - vitestServerRunner / vitestAdapter / playwrightRunner 用同一函数决定是否启用守卫。
 */
export function isExampleLesson(lesson: ExampleLessonShape): boolean {
  const runtime = lesson.runtime ?? 'vitest';
  if (runtime !== 'vitest' && runtime !== 'playwright') return false;
  if (lesson.grader?.trim() || lesson.hiddenGrader?.trim()) return false;
  return Boolean(lesson.code.trim());
}

/** 示例课守卫统一提示语（前端据此弹出更明确的错误提示）。 */
export const EXAMPLE_GUARD_MESSAGE =
  '本课是示例课：初始代码只是可运行的示例，请在它基础上动手修改一处（例如调整或新增一条断言）后再运行。';

/** 统计代码里 expect(...) 调用数。 */
export function countExpectCalls(text: string): number {
  return (text.match(/\bexpect\s*\(/g) ?? []).length;
}

/** 去掉空白差异后比较，避免只改缩进/换行就绕过守卫。 */
export function normalizeExampleCode(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * 用户代码是否满足示例课完成度：
 * - 必须相对初始示例有实际改动（不只是空白差异）；
 * - 断言型测试（requireExpect）还至少要有一条 expect(...)。
 */
export function isExampleEditSatisfied(
  current: string,
  initial: string,
  options: { requireExpect?: boolean } = {},
): boolean {
  const { requireExpect = true } = options;
  if (normalizeExampleCode(current) === normalizeExampleCode(initial)) return false;
  if (requireExpect && countExpectCalls(current) < 1) return false;
  return true;
}
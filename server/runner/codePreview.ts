/**
 * 课时「运行代码」：只执行用户当前文件，不注入测试、不跑断言。
 *
 * 与 Vitest 运行器分开，避免把“代码能不能跑”和“测试过不过”混成同一个动作。
 * 当前支持前端 TS/JS 课时；纯函数型 jsdom 课时可通过 `preview` 追加一段示例调用，
 * 让用户不用自己写 console.log 也能看到真实输出。
 */
import { runNodeScript } from './nodeScript';
import type { Lesson, RunResult } from '../../src/pages/vitest-learn/types';

/** 只有 TDD 前端课时、且不是浏览器组件/Next/Playwright 时，才适合直接跑模块。 */
export function canPreviewLesson(lesson: Lesson): boolean {
  if (!lesson.grader) return false;
  if (lesson.previewKind === 'jsdom') return false;
  if (lesson.runtime && lesson.runtime !== 'vitest') return false;
  if (lesson.environment === 'jsdom' && !lesson.preview?.trim()) return false;
  const entry = lesson.entry?.trim() || 'lesson.ts';
  return entry.endsWith('.ts') || entry.endsWith('.js');
}

export async function runCodePreview(
  lesson: Lesson,
  userCode: string,
  signal?: AbortSignal,
): Promise<RunResult> {
  if (!canPreviewLesson(lesson)) {
    return {
      success: false,
      output: '本课暂不支持独立运行代码；可以先使用「运行测试」验证。',
      passed: 0,
      failed: 1,
      kind: 'run',
    };
  }

  const entry = lesson.entry?.trim() || 'lesson.ts';
  const preview = lesson.preview?.trim();
  const source = preview
    ? `${userCode.replace(/\s*$/, '')}\n\n// 服务端提供的运行示例\n${preview}\n`
    : userCode;

  return runNodeScript({
    source,
    fileName: entry,
    signal,
    emptyOutputMessage: '代码已运行，但没有输出。可以在代码末尾写 console.log(...) 查看结果。',
    failureMessage: '代码运行失败，没有输出。请检查语法或运行错误。',
  });
}

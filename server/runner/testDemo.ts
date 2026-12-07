/**
 * 测试专项「运行示例」：执行服务端准备的演示脚本，不执行编辑器里的测试文件。
 *
 * 测试课的学习目标是写断言，但断言之前应先看见被测行为。示例脚本由课程数据
 * 提供，通常是纯 JS/TS，不依赖浏览器、MSW 或 Playwright；它只负责把行为打印
 * 出来，真正的测试仍由「运行测试」完成。
 */
import { runNodeScript } from './nodeScript';
import type { Lesson, RunResult } from '../../src/pages/vitest-learn/types';

export function canPreviewTestDemo(lesson: Lesson): boolean {
  if (!lesson.demo?.trim()) return false;
  if (lesson.runtime && lesson.runtime !== 'vitest' && lesson.runtime !== 'playwright') return false;
  return true;
}

export async function runTestDemo(lesson: Lesson, signal?: AbortSignal): Promise<RunResult> {
  if (!canPreviewTestDemo(lesson)) {
    return {
      success: false,
      output: '本课暂未提供运行示例；可以直接使用「运行测试」验证。',
      passed: 0,
      failed: 1,
      kind: 'run',
    };
  }

  return runNodeScript({
    source: lesson.demo!.trim(),
    fileName: 'test-demo.ts',
    signal,
    emptyOutputMessage: '示例已运行，但没有输出。',
    failureMessage: '示例运行失败，没有输出。请检查示例脚本。',
  });
}

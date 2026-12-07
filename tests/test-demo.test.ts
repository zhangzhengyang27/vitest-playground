import { describe, expect, it } from 'vitest';
import { serverTracks } from '../src/pages/vitest-learn/tracks.server';
import { canPreviewTestDemo, runTestDemo } from '../server/runner/testDemo';
import { canPreviewPythonTestDemo, runPythonTestDemo } from '../server/runner/pytestRunner';
import type { Lesson } from '../src/pages/vitest-learn/types';

function testOnlyLessons(trackKey: 'vitest' | 'python'): Lesson[] {
  const track = serverTracks.find((item) => item.key === trackKey)!;
  return track.chapters
    .filter((chapter) => chapter.category === 'testing' || trackKey === 'python')
    .flatMap((chapter) => chapter.lessons)
    .filter((lesson) => !lesson.grader);
}

describe('测试专项运行示例', () => {
  it('前端 63 节测试专项全部提供示例', () => {
    const lessons = testOnlyLessons('vitest');
    expect(lessons).toHaveLength(63);
    expect(lessons.filter((lesson) => !canPreviewTestDemo(lesson))).toEqual([]);
  });

  it('Python 16 节测试专项全部提供示例', () => {
    const lessons = testOnlyLessons('python');
    expect(lessons).toHaveLength(16);
    expect(lessons.filter((lesson) => !canPreviewPythonTestDemo(lesson))).toEqual([]);
  });

  it('代表性前端示例能真实执行并产生输出', async () => {
    const samples = ['first-test', 'vi-mock', 'fake-timers', 'test-each', 'msw-errors', 'e2e-network'];
    const track = serverTracks.find((item) => item.key === 'vitest')!;
    const lessons = track.chapters.flatMap((chapter) => chapter.lessons);
    for (const key of samples) {
      const lesson = lessons.find((item) => item.key === key)!;
      const result = await runTestDemo(lesson);
      expect(result.success, `${key}: ${result.output}`).toBe(true);
      expect(result.output.trim().length).toBeGreaterThan(0);
    }
  }, 60_000);

  it('全部前端示例按需执行: TEST_DEMO_CHECK=1', async () => {
    if (process.env.TEST_DEMO_CHECK !== '1') return;
    const track = serverTracks.find((item) => item.key === 'vitest')!;
    const lessons = track.chapters
      .flatMap((chapter) => chapter.lessons)
      .filter((lesson) => canPreviewTestDemo(lesson));
    for (const lesson of lessons) {
      const result = await runTestDemo(lesson);
      expect(result.success, `${lesson.key}: ${result.output}`).toBe(true);
    }
  }, 180_000);

  it('Python 示例真实执行: PYTHON_DEMO_CHECK=1', async () => {
    if (process.env.PYTHON_DEMO_CHECK !== '1') return;
    const track = serverTracks.find((item) => item.key === 'python')!;
    const lessons = track.chapters
      .flatMap((chapter) => chapter.lessons)
      .filter((lesson) => canPreviewPythonTestDemo(lesson));
    expect(lessons).toHaveLength(16);
    for (const lesson of lessons) {
      const result = await runPythonTestDemo(lesson);
      expect(result.success, `${lesson.key}: ${result.output}`).toBe(true);
    }
  }, 180_000);
});

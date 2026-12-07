import { describe, expect, it } from 'vitest';
import { serverTracks } from '../src/pages/vitest-learn/tracks.server';
import { canPreviewLesson } from '../server/runner/codePreview';
import { canPreviewJsdomLesson } from '../server/runner/jsdomPreview';
import { canPreviewNextLesson } from '../server/runner/nextRunner';
import { canPreviewPythonLesson } from '../server/runner/pytestRunner';
import { canPreviewJavaLesson } from '../server/runner/javaRunner';
import { canPreviewJavaSpringLesson } from '../server/runner/javaSpringPreviews';

function canRun(lesson: Parameters<typeof canPreviewLesson>[0]): boolean {
  return (
    canPreviewJavaLesson(lesson) ||
    canPreviewJavaSpringLesson(lesson) ||
    canPreviewPythonLesson(lesson) ||
    canPreviewNextLesson(lesson) ||
    canPreviewJsdomLesson(lesson) ||
    canPreviewLesson(lesson)
  );
}

describe('代码优先覆盖率基线', () => {
  it('前端 87/150、Python 84/100、Java 40/40，总计 211/290', () => {
    const counts = Object.fromEntries(
      serverTracks.map((track) => {
        const lessons = track.chapters.flatMap((chapter) => chapter.lessons);
        return [
          track.key,
          {
            runnable: lessons.filter(canRun).length,
            total: lessons.length,
          },
        ];
      }),
    );

    expect(counts).toEqual({
      vitest: { runnable: 87, total: 150 },
      python: { runnable: 84, total: 100 },
      java: { runnable: 40, total: 40 },
    });
    expect(Object.values(counts).reduce((sum, item) => sum + item.runnable, 0)).toBe(211);
    expect(Object.values(counts).reduce((sum, item) => sum + item.total, 0)).toBe(290);
  });

  it('剩余 79 节全部是测试专项，不强行伪装成运行代码', () => {
    const remaining = serverTracks.flatMap((track) =>
      track.chapters.flatMap((chapter) =>
        chapter.lessons
          .filter((lesson) => !canRun(lesson))
          .map((lesson) => ({ track: track.key, chapter: chapter.key, lesson })),
      ),
    );

    expect(remaining).toHaveLength(79);
    expect(remaining.every(({ track, chapter }) => track === 'vitest' || track === 'python')).toBe(true);
    expect(
      remaining.every(({ chapter }) =>
        ['basics', 'structure', 'mock', 'async', 'array-object', 'timers', 'snapshot', 'advanced', 'coverage-advanced', 'test-doubles', 'fixture', 'vitest-vs-jest', 'test-strategy', 'quality-lab', 'quality-gates', 'playwright-e2e', 'python-pytest', 'python-pytest-advanced', 'python-fastapi'].includes(chapter),
      ),
    ).toBe(true);
  });

  it('Spring 10 节全部标记 springPreview 且有独立应用配置', () => {
    const spring = serverTracks
      .find((track) => track.key === 'java')!
      .chapters.find((chapter) => chapter.key === 'java-spring')!;
    expect(spring.lessons).toHaveLength(10);
    expect(spring.lessons.every((lesson) => lesson.springPreview === true)).toBe(true);
    expect(spring.lessons.every(canPreviewJavaSpringLesson)).toBe(true);
  });
});

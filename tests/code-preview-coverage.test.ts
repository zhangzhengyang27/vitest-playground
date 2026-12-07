import { describe, expect, it } from 'vitest';
import { serverTracks } from '../src/pages/vitest-learn/tracks.server';
import { canPreviewLesson } from '../server/runner/codePreview';
import { canPreviewJsdomLesson } from '../server/runner/jsdomPreview';
import { canPreviewNextLesson } from '../server/runner/nextRunner';
import { canPreviewPythonLesson, canPreviewPythonTestDemo } from '../server/runner/pytestRunner';
import { canPreviewJavaLesson } from '../server/runner/javaRunner';
import { canPreviewJavaSpringLesson } from '../server/runner/javaSpringPreviews';
import { canPreviewTestDemo } from '../server/runner/testDemo';
import type { Lesson } from '../src/pages/vitest-learn/types';

function canRunCode(lesson: Lesson): boolean {
  return (
    canPreviewJavaLesson(lesson) ||
    canPreviewJavaSpringLesson(lesson) ||
    canPreviewPythonLesson(lesson) ||
    canPreviewNextLesson(lesson) ||
    canPreviewJsdomLesson(lesson) ||
    canPreviewLesson(lesson)
  );
}

function canRunDemo(lesson: Lesson): boolean {
  return canPreviewTestDemo(lesson) || canPreviewPythonTestDemo(lesson);
}

describe('代码优先覆盖率基线', () => {
  it('代码运行 211 节 + 测试专项示例 79 节，覆盖 290 节', () => {
    const counts = Object.fromEntries(
      serverTracks.map((track) => {
        const lessons = track.chapters.flatMap((chapter) => chapter.lessons);
        return [
          track.key,
          {
            code: lessons.filter(canRunCode).length,
            demo: lessons.filter(canRunDemo).length,
            total: lessons.length,
          },
        ];
      }),
    );

    expect(counts).toEqual({
      vitest: { code: 87, demo: 63, total: 150 },
      python: { code: 84, demo: 16, total: 100 },
      java: { code: 40, demo: 0, total: 40 },
    });
    expect(Object.values(counts).reduce((sum, item) => sum + item.code, 0)).toBe(211);
    expect(Object.values(counts).reduce((sum, item) => sum + item.demo, 0)).toBe(79);
    expect(Object.values(counts).reduce((sum, item) => sum + item.total, 0)).toBe(290);
  });

  it('79 节测试专项全部有运行示例，且没有任何课时两种能力都没有', () => {
    const lessons = serverTracks.flatMap((track) =>
      track.chapters.flatMap((chapter) =>
        chapter.lessons.map((lesson) => ({ track: track.key, chapter: chapter.key, lesson })),
      ),
    );
    const demoOnly = lessons.filter(({ lesson }) => !canRunCode(lesson) && canRunDemo(lesson));

    expect(demoOnly).toHaveLength(79);
    expect(demoOnly.every(({ track }) => track === 'vitest' || track === 'python')).toBe(true);
    expect(lessons.every(({ lesson }) => canRunCode(lesson) || canRunDemo(lesson))).toBe(true);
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

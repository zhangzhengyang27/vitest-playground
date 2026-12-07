import { describe, expect, it } from 'vitest';
import { javaChapters } from '../src/content/tracks/java';
import {
  buildJavaPreviewFiles,
  canPreviewJavaLesson,
  runJavaCodePreview,
} from '../server/runner/javaRunner';

const allLessons = javaChapters.flatMap((chapter) =>
  chapter.lessons.map((lesson) => ({ chapter, lesson })),
);
const previewable = allLessons.filter(({ lesson }) => canPreviewJavaLesson(lesson));

describe('Java 独立运行代码', () => {
  it('30 节普通 Java 课时都有可运行 Preview', () => {
    expect(previewable).toHaveLength(30);
    expect(previewable.every(({ lesson }) => lesson.runtime === undefined || lesson.runtime === 'junit')).toBe(true);
  });

  it('Spring 课时不提供普通 Preview，改用 springPreview 启动真实应用', () => {
    const spring = allLessons.filter(({ lesson }) => lesson.runtime === 'java-spring');
    expect(spring).toHaveLength(10);
    expect(spring.every(({ lesson }) => !canPreviewJavaLesson(lesson))).toBe(true);
    expect(spring.every(({ lesson }) => lesson.springPreview === true)).toBe(true);
  });

  it('只装配入口类与 Preview，不注入 JUnit 测试', () => {
    const hello = previewable.find(({ lesson }) => lesson.key === 'hello')!;
    const files = buildJavaPreviewFiles(hello.lesson, hello.lesson.code);
    expect(Object.keys(files).sort()).toEqual([
      'src/main/java/Lesson.java',
      'src/main/java/Preview.java',
    ]);
    expect(files['src/main/java/Preview.java']).toContain('public static void main');
    expect(Object.keys(files).some((name) => name.includes('Test'))).toBe(false);
  });

  const check = process.env.JAVA_PREVIEW_CHECK === '1' ? it : it.skip;
  check('真实编译并执行 Preview.main，返回 stdout', async () => {
    const hello = previewable.find(({ lesson }) => lesson.key === 'hello')!;
    const result = await runJavaCodePreview(hello.lesson, hello.lesson.solution ?? hello.lesson.code);
    expect(result.kind).toBe('run');
    expect(result.success).toBe(true);
    expect(result.output).toContain('Hello, Ada!');
  }, 40_000);
});

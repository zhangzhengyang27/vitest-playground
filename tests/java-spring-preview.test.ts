import { describe, expect, it } from 'vitest';
import { getServerTrack } from '../src/pages/vitest-learn/tracks.server';
import type { Lesson } from '../src/pages/vitest-learn/types';
import {
  JAVA_SPRING_PREVIEWS,
  buildJavaSpringPreviewFiles,
  canPreviewJavaSpringLesson,
} from '../server/runner/javaSpringPreviews';
import { runJavaSpringPreview } from '../server/runner/javaSpringPreview';

const KEYS = Object.keys(JAVA_SPRING_PREVIEWS);
const EXPECTED: Record<string, string> = {
  'spring-boot-start': 'Spring 应用已启动',
  'spring-rest-controller': 'Hello, Ada!',
  'spring-service-di': 'lesson.greet("Ada") = Hello, Ada!',
  'spring-validation': '合法输入错误数: 0',
  'spring-jpa-entity': '保存成功: id=',
  'spring-jpa-repository': 'findByTitle("Spring") = [Spring]',
  'spring-transaction': '捕获异常: rollback',
  'spring-exception-handler': '状态: 400',
  'spring-config-properties': 'app.name = StackGym',
  'spring-cors': 'access-control-allow-origin: https://example.com',
};

const check = process.env.JAVA_SPRING_PREVIEW_CHECK === '1';
const only = process.env.JAVA_SPRING_PREVIEW_KEY?.trim();
const track = getServerTrack('java')!;
const lessonByKey = new Map<string, Lesson>(
  track.chapters.flatMap((chapter) => chapter.lessons.map((lesson) => [lesson.key, lesson] as const)),
);

describe('Java Spring 课时运行代码', () => {
  it('10 节 Spring 课时都声明了 springPreview 并装配真实应用', () => {
    expect(KEYS).toHaveLength(10);
    for (const key of KEYS) {
      const lesson = lessonByKey.get(key);
      expect(lesson, key).toBeTruthy();
      expect(lesson!.springPreview, key).toBe(true);
      expect(canPreviewJavaSpringLesson(lesson!), key).toBe(true);
      const files = buildJavaSpringPreviewFiles(lesson!, lesson!.solution || lesson!.code);
      expect(files['pom.xml'], key).toContain('spring-boot-maven-plugin');
      expect(files['src/main/resources/application.properties'], key).toContain('server.port=8080');
      expect(
        Object.keys(files).some((name) => name.endsWith('/PreviewApplication.java')),
        key,
      ).toBe(key !== 'spring-boot-start');
      expect(
        files['src/main/java/com/stackgym/lesson/PreviewRunner.java'],
        key,
      ).toContain('implements ApplicationRunner');
    }
  });

  for (const key of KEYS) {
    it.skipIf(!check || (only && key !== only))(`${key} 能启动真实应用并返回预览输出`, async () => {
      const lesson = lessonByKey.get(key)!;
      const result = await runJavaSpringPreview(lesson, lesson.solution || lesson.code);
      expect(result.success, `${key}\n${result.output}`).toBe(true);
      expect(result.output, key).toContain(EXPECTED[key]);
    }, 180_000);
  }
});

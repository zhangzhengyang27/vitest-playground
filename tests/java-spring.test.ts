import { describe, expect, it } from 'vitest';
import { junitAdapter } from '../server/runner/javaRunner';
import { getTrackChapters } from '../src/pages/vitest-learn/tracks.server';

const enabled = process.env.JAVA_SPRING_CHECK === '1';
const lessons = getTrackChapters('java')
  .flatMap((chapter) => chapter.lessons)
  .filter((lesson) => lesson.runtime === 'java-spring');

describe.skipIf(!enabled).sequential('Java Spring Boot 真实运行', () => {
  for (const lesson of lessons) {
    it(`参考答案通过：${lesson.key}`, async () => {
      const result = await junitAdapter.run({ lesson, userCode: lesson.solution ?? '' });
      expect(result.success, result.output).toBe(true);
      expect(result.failed).toBe(0);
    }, 180_000);
  }
});

import { describe, expect, it } from 'vitest';
import { pythonChapters } from '../src/content/tracks/python';
import { runPytestLesson } from '../server/runner/pytestRunner';

/**
 * 真实 Docker 课程校验，默认跳过，避免每次 pnpm test 都逐节启动容器。
 *
 * PowerShell:
 *   $env:PYTHON_CURRICULUM_CHECK='1'; pnpm vitest run tests/python-curriculum.test.ts
 * 只跑某一章:
 *   $env:PYTHON_CHAPTER='python-basics'; ...
 */
const enabled = process.env.PYTHON_CURRICULUM_CHECK === '1';
const chapterFilter = process.env.PYTHON_CHAPTER;
const lessons = pythonChapters
  .filter((chapter) => !chapterFilter || chapter.key === chapterFilter)
  .flatMap((chapter) => chapter.lessons.map((lesson) => ({ chapter, lesson })));

describe.skipIf(!enabled).sequential('Python 30 核心 + 40 进阶课程真实运行校验', () => {
  for (const { chapter, lesson } of lessons) {
    it(`${chapter.key}/${lesson.key} starter 必须失败、solution 必须通过`, async () => {
      expect(lesson.solution?.trim()).toBeTruthy();
      const starter = await runPytestLesson(lesson, lesson.code);
      expect(starter.success, `starter 不应通过:\n${starter.output}`).toBe(false);

      const solution = await runPytestLesson(lesson, lesson.solution!);
      expect(solution.success, `solution 应通过:\n${solution.output}`).toBe(true);
      expect(solution.failed, `solution 不应有失败用例`).toBe(0);
      if (lesson.coverage) {
        expect(solution.coverage?.total.lines, 'coverage 课程应返回覆盖率').toBeGreaterThan(0);
      }
    }, 180_000);
  }
});

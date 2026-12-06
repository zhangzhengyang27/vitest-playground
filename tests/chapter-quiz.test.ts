import { describe, expect, it } from 'vitest';
import { getChapterQuiz } from '../src/pages/vitest-learn/chapterQuiz';
import { chapters } from '../src/pages/vitest-learn/publicData';
import { pythonChapters } from '../src/content/tracks/python';
import { javaChapters } from '../src/content/tracks/java';

const TRACK_CHAPTERS = [
  { name: 'vitest', chapters },
  { name: 'python', chapters: pythonChapters },
  { name: 'java', chapters: javaChapters },
];

function expectValidQuizzes(chapterKey: string) {
  const quizzes = getChapterQuiz(chapterKey);
  expect(quizzes.length, `${chapterKey} 应有检查题`).toBeGreaterThanOrEqual(2);
  for (const quiz of quizzes) {
    expect(quiz.question.trim()).not.toBe('');
    expect(quiz.options.length).toBeGreaterThanOrEqual(2);
    expect(quiz.answer).toBeGreaterThanOrEqual(0);
    expect(quiz.answer).toBeLessThan(quiz.options.length);
    expect(new Set(quiz.options).size).toBe(quiz.options.length);
  }
}

describe('章节检查点覆盖', () => {
  for (const track of TRACK_CHAPTERS) {
    it(`${track.name} 每个章节都有合法的检查题`, () => {
      for (const chapter of track.chapters) {
        expectValidQuizzes(chapter.key);
      }
    });

    it(`${track.name} 所有缺课时小测的课时都有章节检查兜底`, () => {
      for (const chapter of track.chapters) {
        const missing = chapter.lessons.filter((lesson) => !lesson.quiz || lesson.quiz.length === 0);
        if (missing.length > 0) {
          expectValidQuizzes(chapter.key);
        }
      }
    });
  }

  it('未知章节返回空数组', () => {
    expect(getChapterQuiz('not-a-chapter')).toEqual([]);
  });
});

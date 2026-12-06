import { describe, expect, it } from 'vitest';
import { getChapterQuiz } from '../src/pages/vitest-learn/chapterQuiz';
import { pythonChapters } from '../src/content/tracks/python';
import { javaChapters } from '../src/content/tracks/java';

describe('Python / Java 章节检查点', () => {
  for (const track of [
    { name: 'python', chapters: pythonChapters },
    { name: 'java', chapters: javaChapters },
  ]) {
    it(`${track.name} 每个章节都有合法的检查题`, () => {
      for (const chapter of track.chapters) {
        const quizzes = getChapterQuiz(chapter.key);
        expect(quizzes.length, `${track.name}/${chapter.key} 应有检查题`).toBeGreaterThanOrEqual(2);
        for (const quiz of quizzes) {
          expect(quiz.question.trim()).not.toBe('');
          expect(quiz.options.length).toBeGreaterThanOrEqual(2);
          expect(quiz.answer).toBeGreaterThanOrEqual(0);
          expect(quiz.answer).toBeLessThan(quiz.options.length);
        }
      }
    });
  }

  it('未知章节返回空数组', () => {
    expect(getChapterQuiz('not-a-chapter')).toEqual([]);
  });
});

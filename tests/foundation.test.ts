import { describe, expect, it } from 'vitest';
import { frontendFoundationChapters } from '../src/content/tracks/frontend';

const PATH_CHAPTERS = [
  'html-foundations',
  'css-layout',
  'javascript-core',
  'javascript-advanced',
  'typescript-foundations',
  'browser-network',
];

describe('前端共同基础路径', () => {
  it('六章全部存在，每章 4 节，共 24 节', () => {
    const modules = PATH_CHAPTERS.map((key) =>
      frontendFoundationChapters.find((chapter) => chapter.key === key),
    );
    expect(modules.every(Boolean)).toBe(true);
    const lessons = modules.flatMap((chapter) => chapter?.lessons.slice(0, 4) ?? []);
    expect(lessons).toHaveLength(24);
    const ids = modules.flatMap((chapter) =>
      (chapter?.lessons.slice(0, 4) ?? []).map((lesson) => `${chapter?.key}:${lesson.key}`),
    );
    expect(new Set(ids).size).toBe(24);
  });
});

import { describe, expect, test } from 'vitest';
import { CHAPTER_GUIDES, getChapterGuide } from '../src/pages/vitest-learn/chapterGuides';
import { getTrackChapters } from '../src/pages/vitest-learn/tracks.server';

describe('章节导读覆盖', () => {
  test('三条轨道每个章节都有知识地图', () => {
    const chapterKeys = ['vitest', 'python', 'java'].flatMap((track) =>
      getTrackChapters(track as 'vitest' | 'python' | 'java').map((chapter) => chapter.key),
    );
    expect(chapterKeys).toHaveLength(55);
    for (const key of chapterKeys) {
      expect(CHAPTER_GUIDES[key], `missing guide: ${key}`).toBeDefined();
    }
  });

  test('导读包含目标、三个核心概念和至少两个常见坑', () => {
    for (const [key, guide] of Object.entries(CHAPTER_GUIDES)) {
      expect(guide.goal.length, key).toBeGreaterThan(12);
      expect(guide.concepts.length, key).toBe(3);
      for (const concept of guide.concepts) {
        expect(concept.name.length, key).toBeGreaterThan(1);
        expect(concept.detail.length, key).toBeGreaterThan(12);
      }
      expect(guide.pitfalls.length, key).toBeGreaterThanOrEqual(2);
    }
  });

  test('未知章节返回 undefined', () => {
    expect(getChapterGuide('not-a-chapter')).toBeUndefined();
    expect(getChapterGuide(undefined)).toBeUndefined();
  });
});

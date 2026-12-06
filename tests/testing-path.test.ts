import { describe, expect, it } from 'vitest';
import { vitestChapters } from '../src/content/tracks/vitest';
import { TESTING_PATH_STAGES } from '../src/pages/vitest-learn/testingPath';

const testingChapters = vitestChapters.filter((chapter) => chapter.category === 'testing');

describe('测试工程师路径', () => {
  it('覆盖全部 20 个测试章节且不重复', () => {
    const keys = TESTING_PATH_STAGES.flatMap((stage) => stage.chapters);
    expect(new Set(keys).size).toBe(keys.length);
    expect(new Set(keys)).toEqual(new Set(testingChapters.map((chapter) => chapter.key)));
  });

  it('六个阶段合计 76 节测试课', () => {
    const total = TESTING_PATH_STAGES.reduce((sum, stage) => {
      return (
        sum +
        stage.chapters.reduce((chapterSum, key) => {
          const chapter = testingChapters.find((item) => item.key === key);
          expect(chapter, `阶段 ${stage.key} 引用了不存在的章节 ${key}`).toBeTruthy();
          return chapterSum + (chapter?.lessons.length ?? 0);
        }, 0)
      );
    }, 0);
    expect(TESTING_PATH_STAGES).toHaveLength(6);
    expect(total).toBe(76);
  });

  it('只引用测试分类章节', () => {
    const testingKeys = new Set(testingChapters.map((chapter) => chapter.key));
    for (const stage of TESTING_PATH_STAGES) {
      for (const key of stage.chapters) expect(testingKeys.has(key), `${stage.key} -> ${key}`).toBe(true);
    }
  });

  it('每个阶段都有可展示的完成产出', () => {
    for (const stage of TESTING_PATH_STAGES) {
      expect(stage.outcomes.length).toBeGreaterThanOrEqual(2);
      expect(stage.outcomes.every((item) => item.trim().length > 0)).toBe(true);
    }
  });

  it('阶段行动直达测试出口页面', () => {
    const actions = TESTING_PATH_STAGES.flatMap((stage) => (stage.action ? [stage.action] : []));
    expect(actions.map((action) => action.to)).toEqual([
      '/testing/project/vitest-api-contract',
      '/testing/portfolio',
    ]);
    expect(actions.every((action) => action.label.trim().length > 0)).toBe(true);
  });
});

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  setLessonProgress,
  isLessonPassed,
  clearProgress,
  getLessonProgress,
  loadProgress,
  computeBadges,
  awardLessonXp,
  loadGamification,
  weeklyProgress,
  setWeeklyGoal,
  weekStartKey,
} from '../src/pages/vitest-learn/progress';

describe('computeBadges（成就徽章进度模型）', () => {
  const base = { chaptersTotal: 16, lessonsTotal: 56 };

  test('零进度：全部未解锁，current 为 0', () => {
    const badges = computeBadges({ ...base, chaptersCompleted: 0, lessonsPassed: 0 });
    expect(badges.every((b) => !b.ok)).toBe(true);
    expect(badges.find((b) => b.id === 'first')?.current).toBe(0);
    expect(badges.find((b) => b.id === 'half')?.goal).toBe(28); // ceil(56/2)
  });

  test('完成 1 课时：初次通关解锁，小有成效显示 1/10', () => {
    const badges = computeBadges({ ...base, chaptersCompleted: 0, lessonsPassed: 1 });
    const first = badges.find((b) => b.id === 'first')!;
    const ten = badges.find((b) => b.id === 'ten')!;
    expect(first.ok).toBe(true);
    expect(ten.ok).toBe(false);
    expect(ten.current).toBe(1);
    expect(ten.goal).toBe(10);
  });

  test('完成 10 课时：小有成效解锁，渐入佳境未过半', () => {
    const badges = computeBadges({ ...base, chaptersCompleted: 0, lessonsPassed: 10 });
    expect(badges.find((b) => b.id === 'ten')?.ok).toBe(true);
    expect(badges.find((b) => b.id === 'half')?.ok).toBe(false);
  });

  test('整章攻克只看完整通关章数，不受课时数影响', () => {
    // 通关 10 课时但没有任何一章完整通关
    expect(
      computeBadges({ ...base, chaptersCompleted: 0, lessonsPassed: 10 }).find((b) => b.id === 'chapter')?.ok,
    ).toBe(false);
    // 只通关 1 门课但恰是某章唯一一门（构造：3 章各 1 门）
    expect(
      computeBadges({ chaptersTotal: 3, lessonsTotal: 3, chaptersCompleted: 1, lessonsPassed: 1 }).find(
        (b) => b.id === 'chapter',
      )?.ok,
    ).toBe(true);
  });

  test('全部通关：测试大师解锁', () => {
    const badges = computeBadges({ ...base, chaptersCompleted: 16, lessonsPassed: 56 });
    expect(badges.every((b) => b.ok)).toBe(true);
    expect(badges.find((b) => b.id === 'master')?.current).toBe(56);
  });

  test('零课时总数时过半/大师不误判解锁', () => {
    const badges = computeBadges({ chaptersTotal: 0, lessonsTotal: 0, chaptersCompleted: 0, lessonsPassed: 0 });
    expect(badges.find((b) => b.id === 'half')?.ok).toBe(false);
    expect(badges.find((b) => b.id === 'master')?.ok).toBe(false);
  });
});

describe('学习进度持久化', () => {
  beforeEach(() => {
    clearProgress();
  });

  test('初始状态无通过记录', () => {
    expect(isLessonPassed('basics', 'first-test')).toBe(false);
  });

  test('标记通过后可通过校验', () => {
    setLessonProgress('basics', 'first-test', { status: 'passed' });
    expect(isLessonPassed('basics', 'first-test')).toBe(true);
  });

  test('保存的代码可被读取', () => {
    setLessonProgress('basics', 'first-test', { code: 'const a = 1;' });
    expect(getLessonProgress('basics', 'first-test').code).toBe('const a = 1;');
  });

  test('clearProgress 清空所有进度', () => {
    setLessonProgress('basics', 'first-test', { status: 'passed' });
    clearProgress();
    expect(isLessonPassed('basics', 'first-test')).toBe(false);
  });

  test('不同学习轨道的同名课时互不影响', () => {
    setLessonProgress('basics', 'first-test', { status: 'passed' }, 'python');
    expect(isLessonPassed('basics', 'first-test', 'python')).toBe(true);
    expect(isLessonPassed('basics', 'first-test', 'vitest')).toBe(false);
  });

  test('旧版 chapter:lesson key 自动迁移到 vitest:chapter:lesson', () => {
    localStorage.setItem(
      'vitest-playground-progress-v1',
      JSON.stringify({ 'basics:first-test': { status: 'passed' } }),
    );
    expect(isLessonPassed('basics', 'first-test')).toBe(true);
    expect(loadProgress()['vitest:basics:first-test']?.status).toBe('passed');
  });
});

describe('每周学习目标', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-05T10:00:00'));
    clearProgress();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('周一作为每周起点', () => {
    expect(weekStartKey(new Date('2026-12-05T10:00:00'))).toBe('2026-11-30');
    expect(weekStartKey(new Date('2026-11-30T00:00:00'))).toBe('2026-11-30');
  });

  test('默认目标为 5 课，可切换到 3/5/7 课', () => {
    expect(weeklyProgress().goal).toBe(5);
    expect(setWeeklyGoal(3).goal).toBe(3);
    expect(weeklyProgress().goal).toBe(3);
    expect(setWeeklyGoal(99).goal).toBe(5);
  });

  test('同一课时本周重复通关只计一次，不同课时累计', () => {
    setWeeklyGoal(5);
    const first = awardLessonXp('basics', 'first-test');
    expect(first.weekly.completed).toBe(1);
    expect(first.awarded).toBe(true);

    const repeat = awardLessonXp('basics', 'first-test');
    expect(repeat.weekly.completed).toBe(1);
    expect(repeat.awarded).toBe(false);

    const second = awardLessonXp('basics', 'matchers-basic');
    expect(second.weekly.completed).toBe(2);
    expect(weeklyProgress().completed).toBe(2);
  });

  test('达标时只发一次 +50 XP，之后继续学习不重复发', () => {
    setWeeklyGoal(3);
    awardLessonXp('basics', 'one');
    awardLessonXp('basics', 'two');
    const third = awardLessonXp('basics', 'three');

    expect(third.weekly.justReached).toBe(true);
    expect(third.weekly.bonusXp).toBe(50);
    expect(third.weekly.bonusAwarded).toBe(true);
    expect(third.totalXp).toBe(110); // 3 * 20 + 50

    const fourth = awardLessonXp('basics', 'four');
    expect(fourth.weekly.justReached).toBe(false);
    expect(fourth.weekly.bonusAwarded).toBe(true);
    expect(fourth.totalXp).toBe(130);
  });

  test('跨周重置计数但保留用户目标', () => {
    setWeeklyGoal(3);
    awardLessonXp('basics', 'one');
    expect(weeklyProgress().completed).toBe(1);

    vi.setSystemTime(new Date('2026-12-12T10:00:00'));
    expect(weeklyProgress().goal).toBe(3);
    expect(weeklyProgress().completed).toBe(0);

    const replay = awardLessonXp('basics', 'one');
    expect(replay.awarded).toBe(false); // 历史已发过课时 XP
    expect(replay.weekly.completed).toBe(1);
    expect(replay.totalXp).toBe(20);
  });

  test('旧版游戏化数据自动补齐每周字段', () => {
    localStorage.setItem(
      'vitest-playground-gamification-v1',
      JSON.stringify({ xp: 40, streak: 2, lastActiveDate: '2026-12-05', activeDays: ['2026-12-05'], awarded: [] }),
    );
    const g = loadGamification();
    expect(g.weeklyGoal).toBe(5);
    expect(g.weekLessons).toEqual([]);
    expect(g.weeklyGoalAwarded).toBe(false);
    expect(g.weekKey).toBe('2026-11-30');
  });
});

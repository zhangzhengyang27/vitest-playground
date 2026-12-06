import { describe, expect, it } from 'vitest';
import { EXAM_BANKS, FRONTEND_EXAM_BANK, TESTING_EXAM_BANK, pickExamQuestions } from '../examBank';

describe('考试口径拆分', () => {
  it('前端基础题库至少 15 题，且不包含测试专项题', () => {
    expect(FRONTEND_EXAM_BANK.length).toBeGreaterThanOrEqual(15);
    expect(FRONTEND_EXAM_BANK.every((q) => !q.id.startsWith('q-basic-matcher'))).toBe(true);
    expect(FRONTEND_EXAM_BANK.some((q) => q.id === 'q-html-nav')).toBe(true);
    expect(EXAM_BANKS.frontend).toBe(FRONTEND_EXAM_BANK);
  });

  it('测试专项题库至少 10 题，且不包含前端基础题', () => {
    expect(TESTING_EXAM_BANK.length).toBeGreaterThanOrEqual(10);
    expect(TESTING_EXAM_BANK.every((q) => !q.id.startsWith('q-html-nav'))).toBe(true);
    expect(TESTING_EXAM_BANK.some((q) => q.id === 'q-basic-matcher')).toBe(true);
    expect(EXAM_BANKS.vitest).toBe(TESTING_EXAM_BANK);
  });

  it('两个前端口径都能独立组 10 题', () => {
    expect(pickExamQuestions(10, 'frontend')).toHaveLength(10);
    expect(pickExamQuestions(10, 'vitest')).toHaveLength(10);
    expect(pickExamQuestions(10, 'frontend').every((q) => FRONTEND_EXAM_BANK.includes(q))).toBe(true);
    expect(pickExamQuestions(10, 'vitest').every((q) => TESTING_EXAM_BANK.includes(q))).toBe(true);
  });
});

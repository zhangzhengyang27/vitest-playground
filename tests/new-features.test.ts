import { describe, expect, it, beforeEach } from 'vitest';
import { generateMutants } from '../mutationEngine';
import { gradeReview } from '../reviewEngine';
import { buildHintMessages, fallbackHint } from '../aiTutor';
import { findLesson } from '../vitestServerRunner';
import { isValidSyncCode, sanitizeGamification, sanitizeProgress } from '../progressStore';
import { EXAM_BANK, EXAM_BANKS, pickExamQuestions } from '../examBank';
import { evaluateCertificate, evaluateCompletionCertificate } from '../certificate';
import { chapters, tracks } from '../src/pages/vitest-learn/publicData';
import {
  awardLessonXp,
  clearProgress,
  levelInfo,
  loadGamification,
} from '../src/pages/vitest-learn/progress';
import type { Lesson } from '../src/pages/vitest-learn/types';

describe('变异测试生成器', () => {
  it('只改一个位置，生成不超过上限的变异体', () => {
    const source = `export function f(a: number) {\n  return a > 0 && true;\n}\n`;
    const mutants = generateMutants(source, 3);
    expect(mutants.length).toBeGreaterThan(0);
    expect(mutants.length).toBeLessThanOrEqual(3);
    for (const m of mutants) {
      expect(m.source).not.toBe(source);
      expect(m.line).toBeGreaterThan(0);
    }
  });

  it('跳过 import 与注释行', () => {
    const mutants = generateMutants(`import x from 'y';\n// a > b\n`);
    expect(mutants).toHaveLength(0);
  });
});

describe('AI 测试审阅判分', () => {
  it('命中得分、选错扣分、最低 0', () => {
    expect(gradeReview(['a', 'b'], ['a', 'b'], 'ok').score).toBe(100);
    expect(gradeReview(['a', 'b'], ['a'], 'ok').score).toBe(50);
    expect(gradeReview(['a', 'b'], ['a', 'x'], 'ok').score).toBe(0);
  });
});

describe('AI 助教提示边界', () => {
  const lesson: Lesson = {
    key: 'secret',
    title: '示例',
    description: '示例目标',
    code: '',
    tips: ['先看断言'],
    solution: 'SOLUTION_SECRET',
    hiddenGrader: 'HIDDEN_SECRET',
    grader: 'VISIBLE_TEST',
  };

  it('提示上下文不包含 solution / hiddenGrader', () => {
    const text = JSON.stringify(buildHintMessages({ lesson, code: 'code', output: 'out', level: 1 }));
    expect(text).not.toContain('SOLUTION_SECRET');
    expect(text).not.toContain('HIDDEN_SECRET');
  });

  it('本地回退提示不泄露答案', () => {
    const hint = fallbackHint({ lesson, code: 'code', output: 'out', level: 3 });
    expect(hint).not.toContain('SOLUTION_SECRET');
    expect(hint).not.toContain('HIDDEN_SECRET');
  });
});

describe('服务端考试题库', () => {
  it('题库充足、ID 唯一、答案与解析合法', () => {
    expect(EXAM_BANK.length).toBeGreaterThanOrEqual(10);
    const ids = new Set(EXAM_BANK.map((q) => q.id));
    expect(ids.size).toBe(EXAM_BANK.length);
    for (const q of EXAM_BANK) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(q.explanation.length).toBeGreaterThan(8);
    }
  });

  it('随机抽 10 题不重复，且不超过题库', () => {
    const picked = pickExamQuestions(10);
    expect(picked).toHaveLength(Math.min(10, EXAM_BANKS.frontend.length));
    expect(new Set(picked.map((q) => q.id)).size).toBe(picked.length);
    expect(pickExamQuestions(1000)).toHaveLength(EXAM_BANKS.frontend.length);
  });

  it('前端基础、测试专项、Python、Java 题库独立且都可组卷', () => {
    expect(EXAM_BANKS.frontend).not.toBe(EXAM_BANK);
    expect(EXAM_BANKS.frontend.length).toBeGreaterThanOrEqual(15);
    expect(EXAM_BANKS.vitest.length).toBeGreaterThanOrEqual(10);
    expect(EXAM_BANKS.frontend.some((q) => q.id.startsWith('q-basic-matcher'))).toBe(false);
    expect(EXAM_BANKS.vitest.some((q) => q.id.startsWith('q-html-nav'))).toBe(false);
    expect(EXAM_BANKS.python.length).toBeGreaterThanOrEqual(10);
    expect(new Set(EXAM_BANKS.python.map((q) => q.id)).size).toBe(EXAM_BANKS.python.length);
    expect(EXAM_BANKS.java.length).toBeGreaterThanOrEqual(10);
    expect(new Set(EXAM_BANKS.java.map((q) => q.id)).size).toBe(EXAM_BANKS.java.length);
    const picked = pickExamQuestions(10, 'python');
    expect(picked).toHaveLength(10);
    expect(new Set(picked.map((q) => q.id)).size).toBe(10);
    expect(picked.every((q) => q.id.startsWith('py-'))).toBe(true);
    expect(pickExamQuestions(10, 'java')).toHaveLength(10);
  });
});

describe('服务端证书校验', () => {
  const allPassed = Object.fromEntries(
    chapters.flatMap((c) => c.lessons.map((l) => [`vitest:${c.key}:${l.key}`, { status: 'passed' }])),
  );

  it('全部课时 + 考试 80 分才发证，证书编号稳定', () => {
    const ok = evaluateCertificate('u_demo', allPassed, 123, { score: 80, at: 1000 });
    expect(ok.eligible).toBe(true);
    expect(ok.passed).toBe(ok.total);
    expect(ok.certificateId).toMatch(/^VP-\d{4}-[A-F0-9]{10}$/);
    const again = evaluateCertificate('u_demo', allPassed, 123, { score: 80, at: 1000 });
    expect(again.certificateId).toBe(ok.certificateId);
  });

  it('Python 30 节核心全部通过 + 80 分可发独立证书', () => {
    const pythonChapters = tracks.find((track) => track.key === 'python')?.chapters ?? [];
    expect(pythonChapters.flatMap((c) => c.lessons)).toHaveLength(100);
    expect(pythonChapters.flatMap((c) => c.lessons).filter((lesson) => lesson.optional)).toHaveLength(70);
    const pythonPassed = Object.fromEntries(
      pythonChapters.flatMap((c) => c.lessons.map((l) => [`python:${c.key}:${l.key}`, { status: 'passed' }])),
    );
    const cert = evaluateCertificate('u_python', pythonPassed, 456, { score: 80, at: 2000 }, 'python');
    expect(cert.trackKey).toBe('python');
    expect(cert.total).toBe(30);
    expect(cert.passed).toBe(30);
    expect(cert.eligible).toBe(true);
    expect(cert.certificateId).toMatch(/^VP-\d{4}-[A-F0-9]{10}$/);
    const again = evaluateCertificate('u_python', pythonPassed, 456, { score: 80, at: 2000 }, 'python');
    expect(again.certificateId).toBe(cert.certificateId);
  });

  it('Python 只完成进阶选修不会误发证书', () => {
    const pythonChapters = tracks.find((track) => track.key === 'python')?.chapters ?? [];
    const optionalOnly = Object.fromEntries(
      pythonChapters.flatMap((c) =>
        c.lessons
          .filter((lesson) => lesson.optional)
          .map((lesson) => [`python:${c.key}:${lesson.key}`, { status: 'passed' }]),
      ),
    );
    const cert = evaluateCertificate('u_optional', optionalOnly, 1, { score: 100, at: 1 }, 'python');
    expect(cert.total).toBe(30);
    expect(cert.passed).toBe(0);
    expect(cert.eligible).toBe(false);
  });

  it('Python 全部 100 节通过发完课证书，30 节核心仍发就业证书', () => {
    const pythonChapters = tracks.find((track) => track.key === 'python')?.chapters ?? [];
    const allPython = Object.fromEntries(
      pythonChapters.flatMap((c) => c.lessons.map((l) => [`python:${c.key}:${l.key}`, { status: 'passed' }])),
    );
    const completion = evaluateCompletionCertificate('u_python', allPython, 456, 'python');
    expect(completion.total).toBe(100);
    expect(completion.passed).toBe(100);
    expect(completion.eligible).toBe(true);
    expect(completion.certificateId).toMatch(/^VC-\d{4}-[A-F0-9]{10}$/);
    const employment = evaluateCertificate('u_python', allPython, 456, { score: 90, at: 2000 }, 'python');
    expect(employment.total).toBe(30);
    expect(employment.passed).toBe(30);
    expect(employment.eligible).toBe(true);
  });

  it('只完成 30 节核心不误发完课证书', () => {
    const pythonChapters = tracks.find((track) => track.key === 'python')?.chapters ?? [];
    const coreOnly = Object.fromEntries(
      pythonChapters.flatMap((c) =>
        c.lessons
          .filter((lesson) => !lesson.optional)
          .map((lesson) => [`python:${c.key}:${lesson.key}`, { status: 'passed' }]),
      ),
    );
    const completion = evaluateCompletionCertificate('u_core', coreOnly, 1, 'python');
    expect(completion.total).toBe(100);
    expect(completion.passed).toBe(30);
    expect(completion.eligible).toBe(false);
    expect(completion.certificateId).toBeNull();
  });

  it('Java 40 节全部通过 + 80 分可发独立证书', () => {
    const javaChapters = tracks.find((track) => track.key === 'java')?.chapters ?? [];
    expect(javaChapters.flatMap((c) => c.lessons)).toHaveLength(40);
    const javaPassed = Object.fromEntries(
      javaChapters.flatMap((c) => c.lessons.map((l) => [`java:${c.key}:${l.key}`, { status: 'passed' }])),
    );
    const cert = evaluateCertificate('u_java', javaPassed, 789, { score: 85, at: 3000 }, 'java');
    expect(cert.trackKey).toBe('java');
    expect(cert.total).toBe(40);
    expect(cert.passed).toBe(40);
    expect(cert.eligible).toBe(true);
    expect(cert.certificateId).toMatch(/^VP-\d{4}-[A-F0-9]{10}$/);
    const again = evaluateCertificate('u_java', javaPassed, 789, { score: 85, at: 3000 }, 'java');
    expect(again.certificateId).toBe(cert.certificateId);
  });

  it('缺课时或考试不足 80 分都不发证', () => {
    const missing = { ...allPassed };
    delete (missing as Record<string, unknown>)[Object.keys(missing)[0]];
    expect(evaluateCertificate('u_demo', missing, 1, { score: 100, at: 1 }).eligible).toBe(false);
    expect(evaluateCertificate('u_demo', allPassed, 1, { score: 79, at: 1 }).eligible).toBe(false);
    expect(evaluateCertificate('u_demo', allPassed, 1, null).eligible).toBe(false);
  });
});

describe('公开课程数据不泄露私有字段', () => {
  it('所有课时都不含 hiddenGrader / solution / review 答案', () => {
    const lessons = chapters.flatMap((c) => c.lessons);
    expect(lessons.length).toBeGreaterThan(0);
    for (const l of lessons) {
      expect(l).not.toHaveProperty('hiddenGrader');
      expect(l).not.toHaveProperty('solution');
      if (l.review) {
        expect(l.review).not.toHaveProperty('correct');
        expect(l.review).not.toHaveProperty('explanation');
      }
    }
  });

  it('服务端仍能拿到私有字段（数据契约未被破坏）', () => {
    const tdd = findLesson('tdd-practice', 'tdd-fizzbuzz');
    expect(tdd?.hiddenGrader).toBeTruthy();
  });
});

describe('XP / 等级', () => {
  beforeEach(() => clearProgress());

  it('首次通关发 XP，重复通关不重复发', () => {
    const first = awardLessonXp('quality-lab', 'mutation-basics');
    expect(first.awarded).toBe(true);
    expect(first.totalXp).toBe(20);
    const again = awardLessonXp('quality-lab', 'mutation-basics');
    expect(again.awarded).toBe(false);
    expect(loadGamification().xp).toBe(20);
  });

  it('等级曲线在阈值处升级', () => {
    expect(levelInfo(0).level).toBe(1);
    expect(levelInfo(99).level).toBe(1);
    expect(levelInfo(100).level).toBe(2);
  });
});

describe('多文件项目课', () => {
  it('三个项目课都有 grader 与额外文件（真正的多文件）', () => {
    for (const key of ['project-cart', 'project-api', 'project-react']) {
      const lesson = findLesson('projects', key);
      expect(lesson?.grader, key).toBeTruthy();
      expect(Object.keys(lesson?.extraFiles ?? {}).length, key).toBeGreaterThan(0);
    }
  });
});

describe('匿名云同步', () => {
  it('同步码只接受 6 位大写字母/数字', () => {
    expect(isValidSyncCode('ABC234')).toBe(true);
    expect(isValidSyncCode('abc234')).toBe(false);
    expect(isValidSyncCode('ABC23')).toBe(false);
    expect(isValidSyncCode('ABC-23')).toBe(false);
  });

  it('拒绝非对象或超大 progress（上限 1MB）', () => {
    expect(sanitizeProgress(null)).toBeNull();
    expect(sanitizeProgress([])).toBeNull();
    expect(sanitizeProgress({ a: 1 })).toEqual({ a: 1 });
    // 课程代码全量约 118KB，300KB 属于正常范围，不应被拒
    expect(sanitizeProgress({ big: 'x'.repeat(300 * 1024) })).not.toBeNull();
    expect(sanitizeProgress({ big: 'x'.repeat(1024 * 1024 + 1) })).toBeNull();
  });

  it('拒绝非对象或超大 gamification', () => {
    expect(sanitizeGamification(null)).toBeNull();
    expect(sanitizeGamification([])).toBeNull();
    expect(sanitizeGamification({ xp: 20 })).toEqual({ xp: 20 });
    expect(sanitizeGamification({ big: 'x'.repeat(70 * 1024) })).toBeNull();
  });
});

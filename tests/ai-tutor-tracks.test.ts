import { describe, expect, it } from 'vitest';
import { buildHintMessages, fallbackHint, TRACK_GUIDANCE } from '../aiTutor';
import { getServerTrack } from '../src/pages/vitest-learn/tracks.server';
import type { Lesson } from '../src/pages/vitest-learn/types';

const lesson: Lesson = {
  key: 'sample',
  title: '示例课',
  description: '示例目标',
  code: '',
  tips: ['示例提示'],
  solution: 'SOLUTION_SECRET',
  hiddenGrader: 'HIDDEN_SECRET',
};

describe('AI 助教跨轨', () => {
  it('Python/Java 课时可以通过服务端轨道解析', () => {
    const pythonLesson = getServerTrack('python')?.chapters[0]?.lessons[0];
    const javaLesson = getServerTrack('java')?.chapters[0]?.lessons[0];
    expect(pythonLesson?.key).toBeTruthy();
    expect(javaLesson?.key).toBeTruthy();
  });

  it('三条轨道有各自的提示策略', () => {
    expect(TRACK_GUIDANCE.vitest).toContain('断言');
    expect(TRACK_GUIDANCE.python).toContain('traceback');
    expect(TRACK_GUIDANCE.java).toContain('编译');
    for (const trackKey of ['vitest', 'python', 'java'] as const) {
      const messages = buildHintMessages({ lesson, code: 'x', output: 'y', level: 1, trackKey });
      expect(messages[0].content).toContain(TRACK_GUIDANCE[trackKey]);
    }
  });

  it('提示词会标注当前轨道，且不泄露答案', () => {
    const python = JSON.stringify(buildHintMessages({ lesson, code: 'x', output: 'y', level: 1, trackKey: 'python' }));
    const java = JSON.stringify(buildHintMessages({ lesson, code: 'x', output: 'y', level: 1, trackKey: 'java' }));
    expect(python).toContain('Python 全栈');
    expect(java).toContain('Java 全栈');
    expect(python).not.toContain('SOLUTION_SECRET');
    expect(python).not.toContain('HIDDEN_SECRET');
  });

  it('三层本地回退都按轨道给方向，且不含答案', () => {
    for (const trackKey of ['vitest', 'python', 'java'] as const) {
      for (const level of [1, 2, 3] as const) {
        const text = fallbackHint({ lesson, code: '', output: 'lesson.py:12: AssertionError', level, trackKey });
        expect(text.length).toBeGreaterThan(10);
        expect(text).not.toContain('SOLUTION_SECRET');
        expect(text).not.toContain('HIDDEN_SECRET');
      }
    }
    expect(fallbackHint({ lesson, code: '', output: 'Lesson.java:8: error', level: 1, trackKey: 'java' })).toContain('编译');
  });
});

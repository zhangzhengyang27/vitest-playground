import { describe, expect, it } from 'vitest';
import { buildHintMessages } from '../aiTutor';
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

  it('提示词会标注当前轨道，且不泄露答案', () => {
    const python = JSON.stringify(buildHintMessages({ lesson, code: 'x', output: 'y', level: 1, trackKey: 'python' }));
    const java = JSON.stringify(buildHintMessages({ lesson, code: 'x', output: 'y', level: 1, trackKey: 'java' }));
    expect(python).toContain('Python 全栈');
    expect(java).toContain('Java 全栈');
    expect(python).not.toContain('SOLUTION_SECRET');
    expect(python).not.toContain('HIDDEN_SECRET');
  });
});

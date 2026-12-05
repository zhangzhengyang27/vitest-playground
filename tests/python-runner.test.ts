import { describe, expect, it } from 'vitest';
import type { Lesson } from '../src/pages/vitest-learn/types';
import { buildPytestFiles, parsePytestJson, sanitizePythonPath } from '../server/runner/pytestRunner';

const lesson: Lesson = {
  key: 'hello',
  title: 'hello',
  description: 'hello',
  code: 'def greet():\n    pass\n',
  grader: 'from lesson import greet\n\ndef test_x():\n    assert greet() == "hi"\n',
  hiddenGrader: 'from lesson import greet\n\ndef test_hidden():\n    assert greet() == "hi"\n',
};

describe('Python pytest 文件装配', () => {
  it('TDD 课时写入实现、可见测试与隐藏测试', () => {
    const files = buildPytestFiles(lesson, 'def greet():\n    return "hi"\n');
    expect(Object.keys(files).sort()).toEqual(['lesson.py', 'test_hidden.py', 'test_lesson.py']);
    expect(files['lesson.py']).toContain('return "hi"');
    expect(files['test_lesson.py']).toContain('from lesson import greet');
    expect(files['test_hidden.py']).toContain('test_hidden');
  });

  it('拒绝路径穿越、绝对路径与 pytest 配置覆盖', () => {
    expect(() => sanitizePythonPath('../evil.py')).toThrow();
    expect(() => sanitizePythonPath('/tmp/evil.py')).toThrow();
    expect(() => sanitizePythonPath('conftest.py')).toThrow();
    expect(() => sanitizePythonPath('pkg/../evil.py')).toThrow();
    expect(sanitizePythonPath('pkg/test_app.py')).toBe('pkg/test_app.py');
  });
});

describe('pytest JSON 解析', () => {
  it('通过用例映射为 success', () => {
    const raw = JSON.stringify({
      exitcode: 0,
      tests: [
        { nodeid: 'test_lesson.py::test_a', lineno: 3, outcome: 'passed', duration: 0.01 },
        { nodeid: 'test_lesson.py::test_b', lineno: 7, outcome: 'passed', duration: 0.02 },
      ],
    });
    const result = parsePytestJson(raw, '', 0);
    expect(result.success).toBe(true);
    expect(result.passed).toBe(2);
    expect(result.failed).toBe(0);
    expect(result.tests).toHaveLength(2);
  });

  it('失败用例输出失败消息，并把 lesson.py 行号标进 markers', () => {
    const raw = JSON.stringify({
      exitcode: 1,
      tests: [
        {
          nodeid: 'test_lesson.py::test_a',
          lineno: 4,
          outcome: 'failed',
          duration: 0.01,
          call: { longrepr: 'def test_a():\n>       assert greet() == "hi"\nE       AssertionError\n\nlesson.py:2: AssertionError' },
        },
      ],
    });
    const result = parsePytestJson(raw, '', 1);
    expect(result.success).toBe(false);
    expect(result.failed).toBe(1);
    expect(result.markers?.[0]).toMatchObject({ file: 'lesson.py', line: 2 });
    expect(result.output).toContain('AssertionError');
  });

  it('没有收集到用例时不伪造成功', () => {
    const result = parsePytestJson(JSON.stringify({ exitcode: 5, tests: [] }), '', 5);
    expect(result.success).toBe(false);
    expect(result.output).toContain('没有收集到用例');
  });
});

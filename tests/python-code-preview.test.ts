import { describe, expect, it } from 'vitest';
import type { Lesson } from '../src/pages/vitest-learn/types';
import {
  buildPythonPreviewFiles,
  canPreviewPythonLesson,
  runPythonCodePreview,
} from '../server/runner/pytestRunner';

const lesson = (overrides: Partial<Lesson> = {}): Lesson => ({
  key: 'python-preview-demo',
  title: 'Python 运行示例',
  description: '只运行代码，不跑 pytest。',
  code: 'def add(a, b):\n    return a + b\n',
  grader: 'from lesson import add\n\ndef test_add():\n    assert add(1, 2) == 3\n',
  runtime: 'pytest',
  entry: 'lesson.py',
  ...overrides,
});

describe('Python 课时独立运行', () => {
  it('只装配入口文件与额外文件，不注入测试', () => {
    const files = buildPythonPreviewFiles(
      lesson({ extraFiles: { 'data.txt': 'hello' } }),
      'print("ok")\n',
    );
    expect(files).toEqual({
      'lesson.py': 'print("ok")\n',
      'data.txt': 'hello',
    });
  });

  it('只开放 pytest 入口文件，拒绝 Spring、测试文件与非 Python 文件', () => {
    expect(canPreviewPythonLesson(lesson())).toBe(true);
    expect(canPreviewPythonLesson(lesson({ grader: undefined }))).toBe(false);
    expect(canPreviewPythonLesson(lesson({ runtime: 'java-spring' }))).toBe(false);
    expect(canPreviewPythonLesson(lesson({ entry: 'Lesson.java' }))).toBe(false);
  });
});

const enabled = process.env.PYTHON_PREVIEW_CHECK === '1';

describe.skipIf(!enabled).sequential('Python 独立运行真实容器', () => {
  it('执行代码并返回 print 输出', async () => {
    const result = await runPythonCodePreview(
      lesson(),
      'values = [3, 1, 2]\nprint(sorted(values))\n',
    );
    expect(result.success).toBe(true);
    expect(result.kind).toBe('run');
    expect(result.output).toContain('[1, 2, 3]');
  });

  it('语法错误返回失败，不伪装成 pytest 断言失败', async () => {
    const result = await runPythonCodePreview(lesson(), 'def broken(:\n    pass\n');
    expect(result.success).toBe(false);
    expect(result.kind).toBe('run');
    expect(result.output.length).toBeGreaterThan(0);
  });
});

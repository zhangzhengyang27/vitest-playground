import { describe, expect, it } from 'vitest';
import { canPreviewLesson, runCodePreview } from '../server/runner/codePreview';
import type { Lesson } from '../src/pages/vitest-learn/types';

const lesson = (overrides: Partial<Lesson> = {}): Lesson => ({
  key: 'preview-demo',
  title: '预览示例',
  description: '只运行代码，不跑测试。',
  code: 'export function add(a: number, b: number) { return a + b; }',
  grader: "import { expect, test } from 'vitest'; test('add', () => expect(1).toBe(1));",
  ...overrides,
});

describe('课时独立运行代码', () => {
  it('直接执行用户代码并返回 console 输出', async () => {
    const result = await runCodePreview(
      lesson(),
      `export function add(a: number, b: number) { return a + b; }
console.log(JSON.stringify({ sum: add(1, 2) }));`,
    );
    expect(result.success).toBe(true);
    expect(result.kind).toBe('run');
    expect(result.output).toContain('"sum":3');
  });

  it('语法错误返回失败而不是测试断言失败', async () => {
    const result = await runCodePreview(lesson(), 'export function add( {');
    expect(result.success).toBe(false);
    expect(result.kind).toBe('run');
    expect(result.output.length).toBeGreaterThan(0);
  });

  it('jsdom 纯函数课时可通过 preview 示例直接运行', async () => {
    const result = await runCodePreview(
      lesson({
        environment: 'jsdom',
        preview: `console.log(greet('Ada'));`,
      }),
      `export function greet(name: string) { return 'hi ' + name; }`,
    );
    expect(result.success).toBe(true);
    expect(result.kind).toBe('run');
    expect(result.output).toContain('hi Ada');
  });

  it('jsdom、Next 与测试文件课时不开放独立运行', () => {
    expect(canPreviewLesson(lesson({ environment: 'jsdom' }))).toBe(false);
    expect(canPreviewLesson(lesson({ environment: 'jsdom', preview: 'console.log(1)' }))).toBe(true);
    expect(canPreviewLesson(lesson({ runtime: 'next' }))).toBe(false);
    expect(canPreviewLesson(lesson({ grader: undefined }))).toBe(false);
    expect(canPreviewLesson(lesson())).toBe(true);
  });
});

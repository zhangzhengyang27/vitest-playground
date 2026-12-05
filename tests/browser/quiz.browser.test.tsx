/**
 * 真实 Chromium 中的组件测试。
 * 目的：验证布局、真实 DOM 尺寸与浏览器 API；这些是 jsdom/happy-dom 无法可靠覆盖的。
 */
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import QuizCard from '../../src/pages/vitest-learn/Quiz';

const quizzes = [
  {
    question: 'expect([1,2,3]).toContain(2) 会通过吗？',
    options: ['会', '不会'],
    answer: 0,
  },
];

describe('Vitest Browser Mode', () => {
  it('在真实浏览器中渲染组件并产生非零布局', () => {
    const { container } = render(<QuizCard quizzes={quizzes} />);
    const card = container.querySelector('.ant-card') as HTMLElement | null;
    expect(card).not.toBeNull();
    expect(card!.getBoundingClientRect().width).toBeGreaterThan(0);
    expect(window.innerWidth).toBeGreaterThan(0);
    expect(typeof window.requestAnimationFrame).toBe('function');
  });

  it('可以访问真实 Canvas 2D 上下文', () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    expect(ctx).not.toBeNull();
    ctx!.fillStyle = '#2563eb';
    ctx!.fillRect(0, 0, 10, 10);
    expect(ctx!.getImageData(1, 1, 1, 1).data[2]).toBeGreaterThan(0);
  });
});

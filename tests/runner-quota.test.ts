import { describe, expect, it } from 'vitest';
import { createKeyedLimiter, detectRunAnomaly } from '../server/runner/core';
import type { RunResult } from '../src/pages/vitest-learn/types';

describe('按用户 Runner 配额', () => {
  it('同一账号 1 个运行 + 1 个排队，超出返回 USER_RUNNER_BUSY', async () => {
    const limiter = createKeyedLimiter(1, 1);
    const release1 = await limiter.acquire('u1');
    const pending = limiter.acquire('u1');
    await expect(limiter.acquire('u1')).rejects.toThrow('USER_RUNNER_BUSY');
    expect(limiter.activeCount('u1')).toBe(1);
    expect(limiter.queuedCount('u1')).toBe(1);

    release1();
    const release2 = await pending;
    expect(limiter.activeCount('u1')).toBe(1);
    expect(limiter.queuedCount('u1')).toBe(0);
    release2();
    expect(limiter.activeCount('u1')).toBe(0);
  });

  it('不同账号互不阻塞', async () => {
    const limiter = createKeyedLimiter(1, 1);
    const releaseA = await limiter.acquire('a');
    const releaseB = await limiter.acquire('b');
    expect(limiter.activeCount('a')).toBe(1);
    expect(limiter.activeCount('b')).toBe(1);
    releaseA();
    releaseB();
  });

  it('排队请求被浏览器中断后释放等待位', async () => {
    const limiter = createKeyedLimiter(1, 1);
    const release = await limiter.acquire('u1');
    const controller = new AbortController();
    const pending = limiter.acquire('u1', controller.signal);
    controller.abort();
    await expect(pending).rejects.toThrow('RUN_ABORTED');
    expect(limiter.queuedCount('u1')).toBe(0);
    release();
    expect(limiter.activeCount('u1')).toBe(0);
  });

  it('真实用例在过短时间内通过时标记 fast_pass', () => {
    const passed: RunResult = {
      success: true,
      passed: 1,
      failed: 0,
      output: 'ok',
      tests: [{ name: 'slow', status: 'passed' }],
    };
    expect(detectRunAnomaly(passed, 100)).toBe('fast_pass');
    expect(detectRunAnomaly(passed, 300)).toBeUndefined();
    expect(detectRunAnomaly({ ...passed, success: false }, 100)).toBeUndefined();
    expect(detectRunAnomaly({ ...passed, tests: [] }, 100)).toBeUndefined();
  });
});

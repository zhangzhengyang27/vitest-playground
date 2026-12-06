/**
 * 通用 Runner 核心契约：轨道运行时适配器只负责「怎么装配、怎么执行、怎么解析」，
 * HTTP 入口、限流与课时查找仍由单一服务端模块处理。
 */
import type { Lesson, RunResult, TrackRuntime } from '../../src/pages/vitest-learn/types';

export const DEFAULT_RUN_TIMEOUT = 60_000;

export interface RunContext {
  lesson: Lesson;
  userCode: string;
  /** 只跑匹配的用例；Vitest 用 --testNamePattern，pytest 用 -k */
  testName?: string;
  signal?: AbortSignal;
}

export interface RunnerAdapter {
  runtime: TrackRuntime;
  /** 服务端装配沙箱文件（不得使用客户端提交的文件名） */
  buildFiles(ctx: RunContext): Record<string, string>;
  /** 在独立临时目录 / 容器内执行并归一化为 RunResult */
  run(ctx: RunContext): Promise<RunResult>;
}

export function failResult(output: string): RunResult {
  return { success: false, output, passed: 0, failed: 1 };
}

export type RunAnomaly = 'fast_pass';

/**
 * 服务端异常通过检测：真实运行器启动至少数百毫秒，
 * 有用例通过且总耗时低于阈值时标记，供管理员看板排查绕过/伪造结果。
 */
export function detectRunAnomaly(
  result: RunResult,
  durationMs: number,
  thresholdMs = 250,
): RunAnomaly | undefined {
  if (!result.success || result.failed > 0 || result.passed <= 0) return undefined;
  if (!Array.isArray(result.tests) || result.tests.length === 0) return undefined;
  if (!Number.isFinite(durationMs) || durationMs < 0 || durationMs >= thresholdMs) return undefined;
  return 'fast_pass';
}

interface KeyedWaiter {
  resolve: (release: () => void) => void;
  reject: (error: Error) => void;
  signal?: AbortSignal;
  onAbort?: () => void;
}

interface KeyedState {
  active: number;
  waiters: KeyedWaiter[];
}

export interface KeyedLimiter {
  /** 获取某个 key 的并发槽位；超过排队上限时抛 USER_RUNNER_BUSY。 */
  acquire(key: string, signal?: AbortSignal): Promise<() => void>;
  activeCount(key: string): number;
  queuedCount(key: string): number;
}

/**
 * 按用户隔离的并发/排队限制，避免单个账号占满全局 Runner 队列。
 * 全局并发与总队列仍由 runWithSlot 控制，这里只做公平性约束。
 */
export function createKeyedLimiter(maxActivePerKey = 1, maxQueuePerKey = 1): KeyedLimiter {
  const states = new Map<string, KeyedState>();

  function stateFor(key: string): KeyedState {
    const existing = states.get(key);
    if (existing) return existing;
    const created: KeyedState = { active: 0, waiters: [] };
    states.set(key, created);
    return created;
  }

  function cleanup(key: string, state: KeyedState) {
    if (state.active === 0 && state.waiters.length === 0 && states.get(key) === state) {
      states.delete(key);
    }
  }

  function releaseFor(key: string, state: KeyedState): () => void {
    let released = false;
    return () => {
      if (released) return;
      released = true;
      const next = state.waiters.shift();
      if (next) {
        if (next.signal && next.onAbort) next.signal.removeEventListener('abort', next.onAbort);
        // 槽位直接转交给下一个等待者，active 不变。
        next.resolve(releaseFor(key, state));
        return;
      }
      state.active = Math.max(0, state.active - 1);
      cleanup(key, state);
    };
  }

  return {
    acquire(key, signal) {
      const state = stateFor(key);
      if (signal?.aborted) return Promise.reject(new Error('RUN_ABORTED'));
      if (state.active < maxActivePerKey) {
        state.active += 1;
        return Promise.resolve(releaseFor(key, state));
      }
      if (state.waiters.length >= maxQueuePerKey) {
        cleanup(key, state);
        return Promise.reject(new Error('USER_RUNNER_BUSY'));
      }
      return new Promise<() => void>((resolve, reject) => {
        const waiter: KeyedWaiter = { resolve, reject, signal };
        if (signal) {
          waiter.onAbort = () => {
            const index = state.waiters.indexOf(waiter);
            if (index >= 0) state.waiters.splice(index, 1);
            cleanup(key, state);
            reject(new Error('RUN_ABORTED'));
          };
          signal.addEventListener('abort', waiter.onAbort, { once: true });
        }
        state.waiters.push(waiter);
      });
    },
    activeCount(key) {
      return states.get(key)?.active ?? 0;
    },
    queuedCount(key) {
      return states.get(key)?.waiters.length ?? 0;
    },
  };
}

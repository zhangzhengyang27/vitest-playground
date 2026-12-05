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

import type { Chapter } from '../../../pages/vitest-learn/types';

export const performanceChapter: Chapter = {
  key: 'web-performance',
  title: '第十二章：Web 性能与可观测性',
  description: '把性能预算、可视区间、并发队列与错误上报写成可测试的纯逻辑，而不是上线后再猜。',
  lessons: [
    {
      key: 'perf-budget',
      title: '12.1 性能预算检查',
      description:
        '性能预算让“变慢”变成可阻断的规则。实现 checkPerformanceBudget，比较 LCP、CLS、INP 与预算并列出超标项。',
      code: `export interface WebVitals {
  lcp: number;
  cls: number;
  inp: number;
}

export type PerformanceBudget = WebVitals;

export interface BudgetViolation {
  metric: keyof WebVitals;
  value: number;
  budget: number;
  over: number;
}

export function checkPerformanceBudget(
  vitals: WebVitals,
  budget: PerformanceBudget,
): { passed: boolean; violations: BudgetViolation[] } {
  // TODO: 找出超过预算的指标，over 为超出量
  return { passed: true, violations: [] };
}
`,
      solution: `export interface WebVitals {
  lcp: number;
  cls: number;
  inp: number;
}

export type PerformanceBudget = WebVitals;

export interface BudgetViolation {
  metric: keyof WebVitals;
  value: number;
  budget: number;
  over: number;
}

export function checkPerformanceBudget(
  vitals: WebVitals,
  budget: PerformanceBudget,
): { passed: boolean; violations: BudgetViolation[] } {
  const metrics: Array<keyof WebVitals> = ['lcp', 'cls', 'inp'];
  const violations = metrics
    .filter((metric) => vitals[metric] > budget[metric])
    .map((metric) => ({
      metric,
      value: vitals[metric],
      budget: budget[metric],
      over: Number((vitals[metric] - budget[metric]).toFixed(3)),
    }));

  return { passed: violations.length === 0, violations };
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { checkPerformanceBudget } from './lesson';

describe('checkPerformanceBudget', () => {
  test('超过 LCP 预算时返回具体超标项', () => {
    const result = checkPerformanceBudget(
      { lcp: 3000, cls: 0.05, inp: 120 },
      { lcp: 2500, cls: 0.1, inp: 200 },
    );
    expect(result.passed).toBe(false);
    expect(result.violations).toEqual([{ metric: 'lcp', value: 3000, budget: 2500, over: 500 }]);
  });

  test('全部在预算内时通过', () => {
    expect(
      checkPerformanceBudget({ lcp: 2000, cls: 0.02, inp: 100 }, { lcp: 2500, cls: 0.1, inp: 200 }),
    ).toEqual({ passed: true, violations: [] });
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { checkPerformanceBudget } from './lesson';

describe('checkPerformanceBudget 隐藏校验', () => {
  test('等值不算超标，多个指标超标会全部列出', () => {
    const result = checkPerformanceBudget(
      { lcp: 2500, cls: 0.2, inp: 300 },
      { lcp: 2500, cls: 0.1, inp: 200 },
    );
    expect(result.violations.map((item) => item.metric)).toEqual(['cls', 'inp']);
    expect(result.passed).toBe(false);
  });
});
`,
      tips: [
        '预算应该是产品指标，不是“尽量快”这种无法验证的口号',
        '边界值等于预算应视为通过，避免临界抖动导致误报',
        'CLS 是小数，计算超出量时要控制精度',
      ],
      quiz: [
        {
          question: 'LCP 主要衡量什么？',
          options: ['最大内容绘制时间', '累计布局偏移', '交互延迟', '代码体积'],
          answer: 0,
        },
      ],
    },
    {
      key: 'virtual-list-range',
      title: '12.2 虚拟列表可视区间',
      description:
        '长列表只渲染视口附近的项目。实现 getVisibleRange，根据滚动位置、行高与 overscan 计算 start/end。',
      code: `export interface RangeOptions {
  scrollTop: number;
  viewportHeight: number;
  itemHeight: number;
  total: number;
  overscan?: number;
}

export interface VisibleRange {
  start: number;
  end: number;
}

export function getVisibleRange(options: RangeOptions): VisibleRange {
  // TODO: end 为开区间，结果需要夹在 0..total
  return { start: 0, end: 0 };
}
`,
      solution: `export interface RangeOptions {
  scrollTop: number;
  viewportHeight: number;
  itemHeight: number;
  total: number;
  overscan?: number;
}

export interface VisibleRange {
  start: number;
  end: number;
}

export function getVisibleRange(options: RangeOptions): VisibleRange {
  const { scrollTop, viewportHeight, itemHeight, total, overscan = 0 } = options;
  if (total <= 0 || itemHeight <= 0 || viewportHeight <= 0) return { start: 0, end: 0 };

  const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const end = Math.min(
    total,
    Math.ceil((scrollTop + viewportHeight) / itemHeight) + overscan,
  );
  return { start, end };
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { getVisibleRange } from './lesson';

describe('getVisibleRange', () => {
  test('顶部视口包含 overscan', () => {
    expect(
      getVisibleRange({ scrollTop: 0, viewportHeight: 300, itemHeight: 50, total: 100, overscan: 2 }),
    ).toEqual({ start: 0, end: 8 });
  });

  test('滚动后按行高换算区间', () => {
    expect(
      getVisibleRange({ scrollTop: 500, viewportHeight: 300, itemHeight: 50, total: 100, overscan: 2 }),
    ).toEqual({ start: 8, end: 18 });
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { getVisibleRange } from './lesson';

describe('getVisibleRange 隐藏校验', () => {
  test('接近底部时 end 不会超过总数', () => {
    expect(
      getVisibleRange({ scrollTop: 450, viewportHeight: 200, itemHeight: 50, total: 10, overscan: 1 }),
    ).toEqual({ start: 8, end: 10 });
  });

  test('空列表返回 0..0', () => {
    expect(
      getVisibleRange({ scrollTop: 0, viewportHeight: 300, itemHeight: 50, total: 0 }),
    ).toEqual({ start: 0, end: 0 });
  });
});
`,
      tips: [
        'start/end 使用左闭右开区间，slice(start, end) 刚好不重复',
        'overscan 用来提前渲染视口上下的缓冲项，减少快速滚动白屏',
        '所有结果都要 clamp 到合法范围，滚动越界不能产生负索引',
      ],
      quiz: [
        {
          question: '虚拟列表的核心目的是？',
          options: ['把所有 DOM 都渲染出来', '只渲染视口附近的项目', '增加图片数量', '取消滚动'],
          answer: 1,
        },
      ],
    },
    {
      key: 'task-queue',
      title: '12.3 并发任务队列',
      description:
        '批量上传、预加载和埋点不能无限并发。实现 createTaskQueue，限制同时运行的任务数并保持排队顺序。',
      code: `export interface TaskQueue {
  add<T>(task: () => Promise<T>): Promise<T>;
  readonly active: number;
  readonly pending: number;
}

export function createTaskQueue(limit: number): TaskQueue {
  // TODO: 同时最多运行 limit 个任务，其余排队
  return {
    add: (task) => task(),
    active: 0,
    pending: 0,
  };
}
`,
      solution: `export interface TaskQueue {
  add<T>(task: () => Promise<T>): Promise<T>;
  readonly active: number;
  readonly pending: number;
}

export function createTaskQueue(limit: number): TaskQueue {
  if (limit < 1) throw new Error('limit 必须大于 0');
  let active = 0;
  const queue: Array<() => void> = [];

  const next = () => {
    while (active < limit && queue.length > 0) {
      const start = queue.shift();
      if (!start) return;
      active += 1;
      start();
    }
  };

  return {
    add<T>(task: () => Promise<T>): Promise<T> {
      return new Promise<T>((resolve, reject) => {
        queue.push(() => {
          task().then(
            (value) => {
              active -= 1;
              next();
              resolve(value);
            },
            (error) => {
              active -= 1;
              next();
              reject(error);
            },
          );
        });
        next();
      });
    },
    get active() {
      return active;
    },
    get pending() {
      return queue.length;
    },
  };
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { createTaskQueue } from './lesson';

describe('createTaskQueue', () => {
  test('限制并发并让第三个任务排队', async () => {
    const queue = createTaskQueue(2);
    const resolvers: Array<() => void> = [];
    const make = (value: number) =>
      new Promise<number>((resolve) => {
        resolvers.push(() => resolve(value));
      });

    const first = queue.add(() => make(1));
    const second = queue.add(() => make(2));
    const third = queue.add(() => make(3));

    expect(queue.active).toBe(2);
    expect(queue.pending).toBe(1);

    resolvers[0]();
    await first;
    expect(queue.active).toBe(2);
    expect(queue.pending).toBe(0);

    resolvers[1]();
    resolvers[2]();
    await Promise.all([second, third]);
    expect(queue.active).toBe(0);
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { createTaskQueue } from './lesson';

describe('createTaskQueue 隐藏校验', () => {
  test('串行队列保持提交顺序与结果', async () => {
    const queue = createTaskQueue(1);
    const values: string[] = [];
    const tasks = ['a', 'b', 'c'].map((value) =>
      queue.add(async () => {
        values.push(value);
        return value.toUpperCase();
      }),
    );

    await expect(Promise.all(tasks)).resolves.toEqual(['A', 'B', 'C']);
    expect(values).toEqual(['a', 'b', 'c']);
    expect(queue.active).toBe(0);
  });
});
`,
      tips: [
        'active 统计正在执行的任务，pending 统计还没启动的任务',
        '任务结束后必须先递减 active，再尝试启动下一个，否则队列会卡住',
        '并发限制不是越多越好，要结合浏览器连接数、接口限流和内存',
      ],
      quiz: [
        {
          question: '并发队列中 pending 通常表示？',
          options: ['已完成任务数', '排队等待启动的任务数', '失败任务数', '最大并发数'],
          answer: 1,
        },
      ],
    },
    {
      key: 'error-normalizer',
      title: '12.4 错误归一化与上报',
      description:
        '上报系统不能收到十种不同形状的错误。实现 normalizeError，把 Error、字符串和未知对象统一成可聚合的报告。',
      code: `export interface ErrorReport {
  name: string;
  message: string;
  stack?: string;
  context: Record<string, unknown>;
  fingerprint: string;
}

export function normalizeError(
  error: unknown,
  context: Record<string, unknown> = {},
): ErrorReport {
  // TODO: 统一 name/message/stack，并生成稳定 fingerprint
  return {
    name: 'Error',
    message: String(error),
    context,
    fingerprint: '',
  };
}
`,
      solution: `export interface ErrorReport {
  name: string;
  message: string;
  stack?: string;
  context: Record<string, unknown>;
  fingerprint: string;
}

function messageOf(error: unknown): string {
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  try {
    const json = JSON.stringify(error);
    return json === undefined ? String(error) : json;
  } catch {
    return String(error);
  }
}

function fingerprintOf(name: string, message: string, context: Record<string, unknown>): string {
  const contextKey = Object.keys(context)
    .sort()
    .map((key) => key + ':' + String(context[key]))
    .join(',');
  const input = name + '|' + message + '|' + contextKey;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

export function normalizeError(
  error: unknown,
  context: Record<string, unknown> = {},
): ErrorReport {
  const name = error instanceof Error ? error.name : typeof error === 'string' ? 'Error' : 'UnknownError';
  const message = messageOf(error);
  const stack = error instanceof Error ? error.stack : undefined;
  const safeContext = { ...context };

  return {
    name,
    message,
    ...(stack ? { stack } : {}),
    context: safeContext,
    fingerprint: fingerprintOf(name, message, safeContext),
  };
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { normalizeError } from './lesson';

describe('normalizeError', () => {
  test('Error 保留名称、消息、堆栈与上下文', () => {
    const report = normalizeError(new Error('boom'), { route: '/checkout' });
    expect(report.name).toBe('Error');
    expect(report.message).toBe('boom');
    expect(report.stack).toBeTruthy();
    expect(report.context).toEqual({ route: '/checkout' });
    expect(report.fingerprint).toMatch(/^[0-9a-f]+$/);
  });

  test('相同错误生成相同指纹，不同消息生成不同指纹', () => {
    const first = normalizeError(new Error('boom'), { route: '/x' });
    const second = normalizeError(new Error('boom'), { route: '/x' });
    const other = normalizeError(new Error('other'), { route: '/x' });
    expect(second.fingerprint).toBe(first.fingerprint);
    expect(other.fingerprint).not.toBe(first.fingerprint);
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { normalizeError } from './lesson';

describe('normalizeError 隐藏校验', () => {
  test('字符串与未知对象也能被归一化', () => {
    const text = normalizeError('离线');
    expect(text.name).toBe('Error');
    expect(text.message).toBe('离线');
    expect(text.stack).toBeUndefined();

    const object = normalizeError({ code: 500 }, { route: '/api' });
    expect(object.name).toBe('UnknownError');
    expect(object.message).toContain('500');
    expect(object.context).toEqual({ route: '/api' });
  });
});
`,
      tips: [
        '上报前统一错误形状，后端才能按 fingerprint 聚合而不是逐条刷屏',
        'fingerprint 应基于错误类型、消息和关键上下文，不能包含随机数',
        'context 只放排查所需的非敏感信息，令牌和密码绝不能上报',
      ],
      quiz: [
        {
          question: '错误 fingerprint 的主要用途是？',
          options: ['加密错误', '把同类错误聚合到一起', '修复代码', '替代堆栈'],
          answer: 1,
        },
      ],
    },
  ],
};

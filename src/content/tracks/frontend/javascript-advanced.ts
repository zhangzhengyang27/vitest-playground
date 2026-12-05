import type { Chapter } from '../../../pages/vitest-learn/types';

export const javascriptAdvancedChapter: Chapter = {
  key: 'javascript-advanced',
  title: '第四章：JavaScript 进阶',
  description: '事件、并发、迭代器与错误处理，写出能应对真实业务复杂度的 JavaScript。',
  lessons: [
    {
      key: 'js-event-emitter',
      title: '4.1 事件订阅与退订',
      description:
        '组件通信、埋点和状态管理都离不开事件模型。实现 createEmitter，支持 on、off、emit，并让 on 返回一个退订函数。',
      code: `export type Listener = (payload?: unknown) => void;

export interface Emitter {
  on: (event: string, listener: Listener) => () => void;
  off: (event: string, listener: Listener) => void;
  emit: (event: string, payload?: unknown) => void;
}

export function createEmitter(): Emitter {
  // TODO: 用 Map<string, Set<Listener>> 保存监听器
  return {
    on: () => () => undefined,
    off: () => undefined,
    emit: () => undefined,
  };
}
`,
      solution: `export type Listener = (payload?: unknown) => void;

export interface Emitter {
  on: (event: string, listener: Listener) => () => void;
  off: (event: string, listener: Listener) => void;
  emit: (event: string, payload?: unknown) => void;
}

export function createEmitter(): Emitter {
  const listeners = new Map<string, Set<Listener>>();

  const off = (event: string, listener: Listener) => {
    listeners.get(event)?.delete(listener);
  };

  return {
    on: (event, listener) => {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event)!.add(listener);
      return () => off(event, listener);
    },
    off,
    emit: (event, payload) => {
      listeners.get(event)?.forEach((listener) => listener(payload));
    },
  };
}
`,
      grader: `import { describe, expect, test, vi } from 'vitest';
import { createEmitter } from './lesson';

describe('createEmitter', () => {
  test('订阅后能收到事件，退订后不再收到', () => {
    const emitter = createEmitter();
    const listener = vi.fn();
    const unsubscribe = emitter.on('save', listener);
    emitter.emit('save', { id: 1 });
    expect(listener).toHaveBeenCalledWith({ id: 1 });
    unsubscribe();
    emitter.emit('save', { id: 2 });
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
`,
      hiddenGrader: `import { describe, expect, test, vi } from 'vitest';
import { createEmitter } from './lesson';

describe('createEmitter 隐藏校验', () => {
  test('多个监听器互不影响，off 只移除指定监听器', () => {
    const emitter = createEmitter();
    const a = vi.fn();
    const b = vi.fn();
    emitter.on('change', a);
    emitter.on('change', b);
    emitter.off('change', a);
    emitter.emit('change', 1);
    expect(a).not.toHaveBeenCalled();
    expect(b).toHaveBeenCalledWith(1);
  });
});
`,
      tips: [
        '用 Set 保存监听器可以天然去重，也方便删除',
        'on 返回退订函数，组件卸载时调用，避免内存泄漏',
        'emit 时要复制一份监听器列表，防止回调中退订导致遍历异常',
      ],
      quiz: [
        {
          question: '事件订阅最常见的清理时机是？',
          options: ['页面首次渲染', '组件卸载', '每次点击', '浏览器关闭'],
          answer: 1,
        },
      ],
    },
    {
      key: 'js-map-limit',
      title: '4.2 并发控制 mapLimit',
      description:
        '一次性发起 100 个请求会压垮浏览器和后端。实现 mapLimit，把任务并发限制在 limit 内，同时保持结果顺序。',
      code: `export async function mapLimit<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  // TODO: 控制并发数，结果顺序必须与 items 一致
  return Promise.all(items.map(worker));
}
`,
      solution: `export async function mapLimit<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  async function run(): Promise<void> {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await worker(items[index]);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => run());
  await Promise.all(workers);
  return results;
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { mapLimit } from './lesson';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('mapLimit', () => {
  test('限制并发且保持结果顺序', async () => {
    let active = 0;
    let maxActive = 0;
    const result = await mapLimit([1, 2, 3, 4], 2, async (item) => {
      active += 1;
      maxActive = Math.max(maxActive, active);
      await sleep(10);
      active -= 1;
      return item * 2;
    });
    expect(result).toEqual([2, 4, 6, 8]);
    expect(maxActive).toBeLessThanOrEqual(2);
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { mapLimit } from './lesson';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('mapLimit 隐藏校验', () => {
  test('limit 为 1 时严格串行', async () => {
    let active = 0;
    let maxActive = 0;
    await mapLimit([1, 2, 3], 1, async () => {
      active += 1;
      maxActive = Math.max(maxActive, active);
      await sleep(5);
      active -= 1;
    });
    expect(maxActive).toBe(1);
  });
});
`,
      tips: [
        '结果数组预先分配，按原下标写入，顺序就不会乱',
        '用 cursor 让完成的任务自动领取下一个，而不是一次性启动全部',
        'limit 要同时处理 0、负数或大于数组长度的情况',
      ],
      quiz: [
        {
          question: 'mapLimit 与 Promise.all 的关键区别是？',
          options: ['不支持异步', '限制同时运行的任务数', '结果会排序', '只能处理数字'],
          answer: 1,
        },
      ],
    },
    {
      key: 'js-generator-range',
      title: '4.3 生成器与 range',
      description:
        '生成器可以按需产出序列，适合分页、流式处理和自定义迭代。实现 range(start, end, step)，支持正负步长。',
      code: `export function* range(start: number, end: number, step = 1): Generator<number> {
  // TODO: 按 step 产出 [start, end) 的数字
  return;
}
`,
      solution: `export function* range(start: number, end: number, step = 1): Generator<number> {
  if (step === 0) throw new Error('step 不能为 0');
  if (step > 0) {
    for (let value = start; value < end; value += step) yield value;
  } else {
    for (let value = start; value > end; value += step) yield value;
  }
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { range } from './lesson';

describe('range', () => {
  test('按正步长产出左闭右开区间', () => {
    expect([...range(1, 6, 2)]).toEqual([1, 3, 5]);
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { range } from './lesson';

describe('range 隐藏校验', () => {
  test('支持负步长', () => {
    expect([...range(5, 0, -2)]).toEqual([5, 3, 1]);
  });
});
`,
      tips: [
        '生成器用 yield 逐个产出值，不会一次性分配整个数组',
        '正步长和负步长的循环条件不同，不能共用 value < end',
        'step 为 0 会导致死循环，应该显式抛错',
      ],
      quiz: [
        {
          question: '生成器函数在 function 后面的星号表示？',
          options: ['乘法', '生成器函数', '异步函数', '私有函数'],
          answer: 1,
        },
      ],
    },
    {
      key: 'js-safe-json',
      title: '4.4 安全解析 JSON',
      description:
        '来自接口、缓存或 localStorage 的 JSON 可能损坏。实现 safeJsonParse，返回成功/失败的可辨识结果，而不是把异常抛给调用方。',
      code: `export type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export function safeJsonParse<T>(input: string): ParseResult<T> {
  // TODO: 捕获 JSON.parse 异常并返回结果对象
  return { ok: true, value: JSON.parse(input) as T };
}
`,
      solution: `export type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export function safeJsonParse<T>(input: string): ParseResult<T> {
  try {
    return { ok: true, value: JSON.parse(input) as T };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'JSON 解析失败' };
  }
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { safeJsonParse } from './lesson';

describe('safeJsonParse', () => {
  test('合法 JSON 返回 ok: true', () => {
    const result = safeJsonParse<{ name: string }>('{"name":"TestLab"}');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.name).toBe('TestLab');
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { safeJsonParse } from './lesson';

describe('safeJsonParse 隐藏校验', () => {
  test('损坏 JSON 返回 ok: false 而不是抛错', () => {
    const result = safeJsonParse('{broken');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
  });
});
`,
      tips: [
        '可辨识联合让调用方必须检查 ok 才能访问 value',
        '不要把 JSON.parse 的异常直接抛给 UI 层',
        '错误信息可以展示给开发者，但不要泄漏敏感内容',
      ],
      quiz: [
        {
          question: '可辨识联合通常靠哪个字段区分分支？',
          options: ['id', 'ok', 'length', 'type 只能是 string'],
          answer: 1,
        },
      ],
    },
  ],
};

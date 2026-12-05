import type { Chapter } from '../../../pages/vitest-learn/types';

export const engineeringChapter: Chapter = {
  key: 'frontend-engineering',
  title: '第八章：前端工程化与性能',
  description: '环境配置、防抖节流与请求缓存，决定前端代码能否稳定上线并保持流畅。',
  lessons: [
    {
      key: 'eng-api-base',
      title: '8.1 环境变量与 API 地址',
      description:
        '开发、预览和生产环境的 API 地址不同。实现 resolveApiBase，优先读取 VITE_API_BASE，去掉末尾斜杠，缺省回退到 /api。',
      code: `export function resolveApiBase(env: Record<string, string | undefined>): string {
  // TODO: 读取 VITE_API_BASE，去掉末尾斜杠，缺省 /api
  return '';
}
`,
      solution: `export function resolveApiBase(env: Record<string, string | undefined>): string {
  const value = (env.VITE_API_BASE ?? '/api').trim();
  if (!value) return '/api';
  return value.replace(/\\/+$/, '');
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { resolveApiBase } from './lesson';

describe('resolveApiBase', () => {
  test('读取环境变量并去掉末尾斜杠', () => {
    expect(resolveApiBase({ VITE_API_BASE: 'https://api.testlab.dev/' })).toBe('https://api.testlab.dev');
    expect(resolveApiBase({})).toBe('/api');
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { resolveApiBase } from './lesson';

describe('resolveApiBase 隐藏校验', () => {
  test('空字符串回退到默认值', () => {
    expect(resolveApiBase({ VITE_API_BASE: '   ' })).toBe('/api');
  });
});
`,
      tips: [
        'Vite 只会把 VITE_ 前缀的变量注入客户端代码',
        '统一去掉末尾斜杠，拼接口时不会出现 //users',
        '环境变量缺失时要有安全的默认值，不能让页面直接崩溃',
      ],
      quiz: [
        {
          question: 'Vite 默认会暴露给客户端的环境变量前缀是？',
          options: ['APP_', 'VITE_', 'PUBLIC_', 'NEXT_'],
          answer: 1,
        },
      ],
    },
    {
      key: 'eng-debounce',
      title: '8.2 防抖 debounce',
      description:
        '搜索框每输入一个字符就请求一次会浪费资源。实现 debounce，在最后一次调用后等待 wait 毫秒再执行。',
      code: `export function debounce<T extends (...args: any[]) => void>(
  fn: T,
  wait: number,
): (...args: Parameters<T>) => void {
  // TODO: 重置计时器，只在停止调用 wait 毫秒后执行
  return fn;
}
`,
      solution: `export function debounce<T extends (...args: any[]) => void>(
  fn: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}
`,
      grader: `import { describe, expect, test, vi, afterEach } from 'vitest';
import { debounce } from './lesson';

describe('debounce', () => {
  afterEach(() => vi.useRealTimers());

  test('连续调用只在最后一次后执行', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const debounced = debounce(fn, 100);
    debounced('a');
    debounced('b');
    vi.advanceTimersByTime(99);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('b');
  });
});
`,
      hiddenGrader: `import { describe, expect, test, vi, afterEach } from 'vitest';
import { debounce } from './lesson';

describe('debounce 隐藏校验', () => {
  afterEach(() => vi.useRealTimers());

  test('间隔超过 wait 的调用会分别执行', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const debounced = debounce(fn, 50);
    debounced();
    vi.advanceTimersByTime(50);
    debounced();
    vi.advanceTimersByTime(50);
    expect(fn).toHaveBeenCalledTimes(2);
  });
});
`,
      tips: [
        'debounce 适合搜索联想、窗口 resize 等高频但只需最后一次结果的场景',
        '每次新调用都要 clearTimeout，否则旧定时器会继续执行',
        '返回函数要保留 this/参数语义，泛型可以保证调用方类型安全',
      ],
      quiz: [
        {
          question: 'debounce 的典型执行时机是？',
          options: ['每次调用立即执行', '停止调用一段时间后执行一次', '每隔固定时间执行', '只执行第一次'],
          answer: 1,
        },
      ],
    },
    {
      key: 'eng-throttle',
      title: '8.3 节流 throttle',
      description:
        '滚动、拖拽等持续事件需要固定频率执行。实现 throttle，保证 wait 毫秒内最多执行一次。',
      code: `export function throttle<T extends (...args: any[]) => void>(
  fn: T,
  wait: number,
): (...args: Parameters<T>) => void {
  // TODO: 限制单位时间内的执行次数
  return fn;
}
`,
      solution: `export function throttle<T extends (...args: any[]) => void>(
  fn: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let last = -Infinity;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - last >= wait) {
      last = now;
      fn(...args);
    }
  };
}
`,
      grader: `import { describe, expect, test, vi, afterEach } from 'vitest';
import { throttle } from './lesson';

describe('throttle', () => {
  afterEach(() => vi.useRealTimers());

  test('同一时间窗口内只执行一次', () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const fn = vi.fn();
    const throttled = throttle(fn, 100);
    throttled(1);
    throttled(2);
    expect(fn).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(100);
    throttled(3);
    expect(fn).toHaveBeenCalledTimes(2);
  });
});
`,
      hiddenGrader: `import { describe, expect, test, vi, afterEach } from 'vitest';
import { throttle } from './lesson';

describe('throttle 隐藏校验', () => {
  afterEach(() => vi.useRealTimers());

  test('跨窗口后使用最新参数执行', () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const fn = vi.fn();
    const throttled = throttle(fn, 50);
    throttled('a');
    vi.advanceTimersByTime(60);
    throttled('b');
    expect(fn).toHaveBeenLastCalledWith('b');
  });
});
`,
      tips: [
        '节流适合滚动、拖拽、鼠标移动等持续事件',
        'leading 模式先执行再计时，交互反馈更及时',
        '如果需要 trailing 保证最后一次也执行，要额外设计定时器',
      ],
      quiz: [
        {
          question: 'debounce 与 throttle 的核心区别是？',
          options: ['没有区别', 'debounce 等停止后执行，throttle 固定频率执行', 'throttle 只能用于点击', 'debounce 不能传参数'],
          answer: 1,
        },
      ],
    },
    {
      key: 'eng-query-cache',
      title: '8.4 带过期时间的请求缓存',
      description:
        '重复请求同一份数据既慢又浪费流量。实现 createQueryCache(ttlMs)，set 后可在 TTL 内读取，过期自动失效。',
      code: `export interface QueryCache {
  get: <T>(key: string) => T | undefined;
  set: (key: string, value: unknown) => void;
}

export function createQueryCache(ttlMs: number): QueryCache {
  // TODO: 用 Map 保存值，并记录过期时间
  return {
    get: () => undefined,
    set: () => undefined,
  };
}
`,
      solution: `export interface QueryCache {
  get: <T>(key: string) => T | undefined;
  set: (key: string, value: unknown) => void;
}

export function createQueryCache(ttlMs: number): QueryCache {
  const cache = new Map<string, { value: unknown; expiresAt: number }>();
  return {
    get: <T>(key: string): T | undefined => {
      const entry = cache.get(key);
      if (!entry) return undefined;
      if (Date.now() > entry.expiresAt) {
        cache.delete(key);
        return undefined;
      }
      return entry.value as T;
    },
    set: (key, value) => {
      cache.set(key, { value, expiresAt: Date.now() + ttlMs });
    },
  };
}
`,
      grader: `import { describe, expect, test, vi, afterEach } from 'vitest';
import { createQueryCache } from './lesson';

describe('createQueryCache', () => {
  afterEach(() => vi.useRealTimers());

  test('TTL 内命中，过期后失效', () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const cache = createQueryCache(1000);
    cache.set('profile', { name: 'Ada' });
    expect(cache.get<{ name: string }>('profile')).toEqual({ name: 'Ada' });
    vi.advanceTimersByTime(1001);
    expect(cache.get('profile')).toBeUndefined();
  });
});
`,
      hiddenGrader: `import { describe, expect, test, vi, afterEach } from 'vitest';
import { createQueryCache } from './lesson';

describe('createQueryCache 隐藏校验', () => {
  afterEach(() => vi.useRealTimers());

  test('不同 key 互不影响', () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const cache = createQueryCache(1000);
    cache.set('a', 1);
    cache.set('b', 2);
    expect(cache.get<number>('a')).toBe(1);
    expect(cache.get<number>('b')).toBe(2);
  });
});
`,
      tips: [
        '缓存 key 要能唯一标识请求参数，否则会串数据',
        'TTL 适合变化不频繁的数据，实时性要求高的接口不要缓存',
        '过期后主动 delete，避免 Map 无限增长',
      ],
      quiz: [
        {
          question: '请求缓存最需要关注的风险是？',
          options: ['颜色不一致', '数据过期或串 key', '字体加载', '按钮尺寸'],
          answer: 1,
        },
      ],
    },
  ],
};

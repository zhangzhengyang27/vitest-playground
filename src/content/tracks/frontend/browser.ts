import type { Chapter } from '../../../pages/vitest-learn/types';

export const browserChapter: Chapter = {
  key: 'browser-network',
  title: '第六章：浏览器与网络',
  description: 'URL、fetch、存储与事件委托，是前端和真实浏览器、后端接口打交道的基础。',
  lessons: [
    {
      key: 'browser-query-string',
      title: '6.1 URL 与查询参数',
      description:
        '搜索、分页和筛选都要拼查询参数。实现 buildQuery，自动编码、跳过 undefined，并生成以 ? 开头的字符串。',
      code: `export function buildQuery(params: Record<string, string | number | boolean | undefined>): string {
  // TODO: 用 URLSearchParams 生成查询串
  return '';
}
`,
      solution: `export function buildQuery(params: Record<string, string | number | boolean | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) search.set(key, String(value));
  });
  const query = search.toString();
  return query ? '?' + query : '';
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { buildQuery } from './lesson';

describe('buildQuery', () => {
  test('编码参数并跳过 undefined', () => {
    const query = buildQuery({ q: '前端 测试', page: 2, empty: undefined, debug: false });
    expect(query).toContain('q=%E5%89%8D%E7%AB%AF+%E6%B5%8B%E8%AF%95');
    expect(query).toContain('page=2');
    expect(query).toContain('debug=false');
    expect(query).not.toContain('empty');
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { buildQuery } from './lesson';

describe('buildQuery 隐藏校验', () => {
  test('没有参数时返回空字符串', () => {
    expect(buildQuery({})).toBe('');
    expect(buildQuery({ a: undefined })).toBe('');
  });
});
`,
      tips: [
        'URLSearchParams 会自动处理空格、中文和特殊字符编码',
        'undefined 表示“没有这个筛选条件”，不应该出现在 URL 里',
        '布尔值要显式转成字符串，避免拼出 debug=undefined',
      ],
      quiz: [
        {
          question: '浏览器里最适合安全拼接查询参数的 API 是？',
          options: ['字符串加号', 'URLSearchParams', 'JSON.stringify', 'eval'],
          answer: 1,
        },
      ],
    },
    {
      key: 'browser-fetch-json',
      title: '6.2 fetch 与错误处理',
      description:
        'fetch 只在网络失败时 reject，HTTP 500 仍然会 resolve。实现 fetchJson，检查 response.ok 并把非 2xx 转成可读错误。',
      code: `export interface FetchLike {
  (url: string): Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;
}

export async function fetchJson<T>(url: string, fetchImpl: FetchLike = fetch as unknown as FetchLike): Promise<T> {
  // TODO: 检查 ok，失败时抛出 HTTP 状态错误
  return (await fetchImpl(url)).json() as Promise<T>;
}
`,
      solution: `export interface FetchLike {
  (url: string): Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;
}

export async function fetchJson<T>(url: string, fetchImpl: FetchLike = fetch as unknown as FetchLike): Promise<T> {
  const response = await fetchImpl(url);
  if (!response.ok) throw new Error('请求失败：HTTP ' + response.status);
  return response.json() as Promise<T>;
}
`,
      grader: `import { describe, expect, test, vi } from 'vitest';
import { fetchJson } from './lesson';

describe('fetchJson', () => {
  test('成功时返回解析后的 JSON', async () => {
    const fakeFetch = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ name: 'TestLab' }) }));
    await expect(fetchJson('/api/profile', fakeFetch)).resolves.toEqual({ name: 'TestLab' });
  });

  test('HTTP 错误必须抛出异常', async () => {
    const fakeFetch = vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) }));
    await expect(fetchJson('/api/profile', fakeFetch)).rejects.toThrow('500');
  });
});
`,
      hiddenGrader: `import { describe, expect, test, vi } from 'vitest';
import { fetchJson } from './lesson';

describe('fetchJson 隐藏校验', () => {
  test('404 也不会被当成成功数据', async () => {
    const fakeFetch = vi.fn(async () => ({ ok: false, status: 404, json: async () => ({ error: 'not found' }) }));
    await expect(fetchJson('/api/missing', fakeFetch)).rejects.toThrow('404');
  });
});
`,
      tips: [
        'fetch 不会因为 4xx/5xx 自动 reject，必须自己检查 response.ok',
        '把 HTTP 错误和网络错误分开提示，排查会快很多',
        '调用方只需要拿到 T，不应该重复写 json 解析逻辑',
      ],
      quiz: [
        {
          question: 'fetch 收到 500 响应时默认会？',
          options: ['抛出异常', '正常 resolve', '返回 null', '自动重试'],
          answer: 1,
        },
      ],
    },
    {
      key: 'browser-storage',
      title: '6.3 本地存储封装',
      description:
        'localStorage 只能存字符串，还可能遇到损坏 JSON。实现 createStorage，带命名空间、JSON 序列化和安全读取。',
      environment: 'jsdom',
      code: `export interface StorageApi {
  get: <T>(key: string) => T | null;
  set: (key: string, value: unknown) => void;
  remove: (key: string) => void;
}

export function createStorage(prefix = 'app'): StorageApi {
  // TODO: 用 localStorage 实现带前缀的安全存储
  return {
    get: () => null,
    set: () => undefined,
    remove: () => undefined,
  };
}
`,
      solution: `export interface StorageApi {
  get: <T>(key: string) => T | null;
  set: (key: string, value: unknown) => void;
  remove: (key: string) => void;
}

export function createStorage(prefix = 'app'): StorageApi {
  const fullKey = (key: string) => prefix + ':' + key;
  return {
    get: function get<T>(key: string): T | null {
      try {
        const raw = localStorage.getItem(fullKey(key));
        return raw === null ? null : (JSON.parse(raw) as T);
      } catch {
        return null;
      }
    },
    set: (key, value) => {
      localStorage.setItem(fullKey(key), JSON.stringify(value));
    },
    remove: (key) => {
      localStorage.removeItem(fullKey(key));
    },
  };
}
`,
      grader: `import { describe, expect, test, beforeEach } from 'vitest';
import { createStorage } from './lesson';

describe('createStorage', () => {
  beforeEach(() => localStorage.clear());

  test('按命名空间读写 JSON', () => {
    const storage = createStorage('testlab');
    storage.set('profile', { name: 'Ada' });
    expect(localStorage.getItem('testlab:profile')).toBe('{"name":"Ada"}');
    expect(storage.get<{ name: string }>('profile')).toEqual({ name: 'Ada' });
    storage.remove('profile');
    expect(storage.get('profile')).toBeNull();
  });
});
`,
      hiddenGrader: `import { describe, expect, test, beforeEach } from 'vitest';
import { createStorage } from './lesson';

describe('createStorage 隐藏校验', () => {
  beforeEach(() => localStorage.clear());

  test('损坏 JSON 不会让页面崩溃', () => {
    const storage = createStorage('testlab');
    localStorage.setItem('testlab:broken', '{oops');
    expect(storage.get('broken')).toBeNull();
  });
});
`,
      tips: [
        '加前缀可以避免同一个域名下多个应用互相覆盖 key',
        '读取时捕获 JSON 解析异常，坏数据不应该白屏',
        'localStorage 只适合少量、非敏感数据，不要存 token 等机密信息',
      ],
      quiz: [
        {
          question: 'localStorage 存储的值类型是？',
          options: ['任意对象', '字符串', '二进制', '数字'],
          answer: 1,
        },
      ],
    },
    {
      key: 'browser-event-delegate',
      title: '6.4 事件委托',
      description:
        '列表有一百个按钮时，不必绑一百个监听器。实现 delegate，在根节点监听一次，通过 closest 找到目标元素。',
      environment: 'jsdom',
      code: `export function delegate(
  root: HTMLElement,
  selector: string,
  type: keyof HTMLElementEventMap,
  handler: (element: HTMLElement) => void,
): () => void {
  // TODO: 在 root 上监听，委托给匹配 selector 的子元素
  return () => undefined;
}
`,
      solution: `export function delegate(
  root: HTMLElement,
  selector: string,
  type: keyof HTMLElementEventMap,
  handler: (element: HTMLElement) => void,
): () => void {
  const listener = (event: Event) => {
    const target = event.target as HTMLElement | null;
    const matched = target?.closest(selector);
    if (matched && root.contains(matched)) handler(matched as HTMLElement);
  };
  root.addEventListener(type, listener);
  return () => root.removeEventListener(type, listener);
}
`,
      grader: `import { describe, expect, test, vi } from 'vitest';
import { delegate } from './lesson';

describe('delegate', () => {
  test('点击子元素也能触发委托回调', () => {
    document.body.innerHTML = '<div id="root"><button data-action="save"><span>保存</span></button></div>';
    const root = document.querySelector('#root') as HTMLElement;
    const handler = vi.fn();
    const stop = delegate(root, '[data-action="save"]', 'click', handler);
    (root.querySelector('span') as HTMLElement).click();
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].getAttribute('data-action')).toBe('save');
    stop();
  });
});
`,
      hiddenGrader: `import { describe, expect, test, vi } from 'vitest';
import { delegate } from './lesson';

describe('delegate 隐藏校验', () => {
  test('取消监听后不再触发', () => {
    document.body.innerHTML = '<div id="root"><button data-action="save">保存</button></div>';
    const root = document.querySelector('#root') as HTMLElement;
    const handler = vi.fn();
    const stop = delegate(root, '[data-action="save"]', 'click', handler);
    stop();
    (root.querySelector('button') as HTMLElement).click();
    expect(handler).not.toHaveBeenCalled();
  });
});
`,
      tips: [
        '事件冒泡让父节点可以统一处理子节点事件',
        'closest 会从实际点击的元素向上找，点到按钮里的图标也能命中',
        '组件卸载时调用返回的清理函数，避免重复监听',
      ],
      quiz: [
        {
          question: '事件委托依赖浏览器的哪个机制？',
          options: ['事件冒泡', 'CSS 动画', 'localStorage', 'HTTP 缓存'],
          answer: 0,
        },
      ],
    },
  ],
};

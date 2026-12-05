import type { Chapter } from '../../../pages/vitest-learn/types';

export const nextjsChapter: Chapter = {
  key: 'nextjs-architecture',
  title: '第十章：Next.js 应用架构',
  description:
    '用可测试的纯函数理解 App Router：动态路由、searchParams、缓存标签与 metadata，把框架概念变成可验证的代码。',
  lessons: [
    {
      key: 'next-route-match',
      title: '10.1 App Router 动态路由匹配',
      description:
        '根据文件路由 pattern 解析 pathname。实现 matchRoute，支持 /blog/[slug] 与 /docs/[...rest] 两种动态段。',
      code: `export type RouteParams = Record<string, string>;

/**
 * pattern 示例：/blog/[slug]、/docs/[...rest]、/about
 * 匹配成功返回参数对象，失败返回 null。
 */
export function matchRoute(pattern: string, pathname: string): RouteParams | null {
  // TODO: 按 / 分段，处理 [slug] 和 [...rest]
  return null;
}
`,
      solution: `export type RouteParams = Record<string, string>;

export function matchRoute(pattern: string, pathname: string): RouteParams | null {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = pathname.split('/').filter(Boolean);
  const params: RouteParams = {};

  for (let i = 0; i < patternParts.length; i += 1) {
    const part = patternParts[i];
    if (part.startsWith('[...') && part.endsWith(']')) {
      const name = part.slice(4, -1);
      const rest = pathParts.slice(i);
      if (rest.length === 0) return null;
      params[name] = rest.map((item) => decodeURIComponent(item)).join('/');
      return params;
    }
    if (part.startsWith('[') && part.endsWith(']')) {
      const value = pathParts[i];
      if (!value) return null;
      params[part.slice(1, -1)] = decodeURIComponent(value);
      continue;
    }
    if (part !== pathParts[i]) return null;
  }

  return patternParts.length === pathParts.length ? params : null;
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { matchRoute } from './lesson';

describe('matchRoute', () => {
  test('动态段会提取为参数', () => {
    expect(matchRoute('/blog/[slug]', '/blog/react')).toEqual({ slug: 'react' });
  });

  test('缺少动态段或静态段不一致时返回 null', () => {
    expect(matchRoute('/blog/[slug]', '/blog')).toBeNull();
    expect(matchRoute('/about', '/blog')).toBeNull();
    expect(matchRoute('/about', '/about')).toEqual({});
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { matchRoute } from './lesson';

describe('matchRoute 隐藏校验', () => {
  test('catch-all 段会保留多级路径并解码', () => {
    expect(matchRoute('/docs/[...rest]', '/docs/a/b')).toEqual({ rest: 'a/b' });
    expect(matchRoute('/docs/[...rest]', '/docs/%E4%B8%AD%E6%96%87')).toEqual({ rest: '中文' });
    expect(matchRoute('/docs/[...rest]', '/docs')).toBeNull();
  });
});
`,
      tips: [
        '先把 pattern 与 pathname 都按 / 分段，再逐段比较，逻辑最直观',
        'catch-all 段一旦匹配就消费剩余所有段，不能再要求长度相等',
        '路径参数进入业务前要 decodeURIComponent',
      ],
      quiz: [
        {
          question: 'App Router 中 `[...slug]` 表示？',
          options: ['可选动态段', '捕获剩余所有路径段', '静态段', '只匹配数字'],
          answer: 1,
        },
      ],
    },
    {
      key: 'next-search-params',
      title: '10.2 searchParams 规范化',
      description:
        'URL 参数永远不可信。实现 normalizeSearchParams，把字符串或字符串数组归一为稳定的分页、标签和排序状态。',
      code: `export interface SearchState {
  page: number;
  tag?: string;
  sort: 'asc' | 'desc';
}

export function normalizeSearchParams(
  input: Record<string, string | string[] | undefined>,
): SearchState {
  // TODO: page 默认 1 并限制在 1..100；tag 取首项并 trim；sort 只接受 asc/desc
  return { page: 1, sort: 'desc' };
}
`,
      solution: `export interface SearchState {
  page: number;
  tag?: string;
  sort: 'asc' | 'desc';
}

export function normalizeSearchParams(
  input: Record<string, string | string[] | undefined>,
): SearchState {
  const read = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  const parsedPage = Number.parseInt(read(input.page) ?? '', 10);
  const page = Number.isFinite(parsedPage) ? Math.min(100, Math.max(1, parsedPage)) : 1;
  const tag = read(input.tag)?.trim();
  const rawSort = read(input.sort);
  const sort = rawSort === 'asc' || rawSort === 'desc' ? rawSort : 'desc';

  return { page, ...(tag ? { tag } : {}), sort };
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { normalizeSearchParams } from './lesson';

describe('normalizeSearchParams', () => {
  test('读取并清洗分页、标签与排序', () => {
    expect(normalizeSearchParams({ page: '2', tag: ' react ', sort: 'asc' })).toEqual({
      page: 2,
      tag: 'react',
      sort: 'asc',
    });
  });

  test('缺省值稳定', () => {
    expect(normalizeSearchParams({})).toEqual({ page: 1, sort: 'desc' });
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { normalizeSearchParams } from './lesson';

describe('normalizeSearchParams 隐藏校验', () => {
  test('数组取首项，非法分页被夹紧，未知排序回退', () => {
    expect(normalizeSearchParams({ page: '999', tag: ['vue', 'react'], sort: 'newest' })).toEqual({
      page: 100,
      tag: 'vue',
      sort: 'desc',
    });
    expect(normalizeSearchParams({ page: 'abc' }).page).toBe(1);
  });
});
`,
      tips: [
        'searchParams 的值可能是 string、string[] 或缺失，先统一读取首项',
        '分页要同时处理 NaN、负数和超大值，不能只做 parseInt',
        '排序字段使用白名单，未知值回退到稳定默认值',
      ],
      quiz: [
        {
          question: '服务端组件读取 searchParams 时最应该做什么？',
          options: ['直接相信用户输入', '归一化并校验后再使用', '全部转成 any', '忽略所有参数'],
          answer: 1,
        },
      ],
    },
    {
      key: 'next-tag-cache',
      title: '10.3 缓存标签与失效',
      description:
        '增量缓存需要按标签失效。实现 createTaggedCache：相同 key 复用结果，invalidate(tag) 只清除关联条目。',
      code: `type Loader<T> = () => Promise<T>;

export function createTaggedCache() {
  return {
    async get<T>(key: string, tags: string[], loader: Loader<T>): Promise<T> {
      // TODO: 命中缓存直接返回；并发请求同一 key 只执行一次 loader
      return loader();
    },
    invalidate(tag: string): void {
      // TODO: 删除包含该 tag 的缓存
    },
    size(): number {
      return 0;
    },
  };
}
`,
      solution: `type Loader<T> = () => Promise<T>;

interface CacheEntry {
  value: unknown;
  tags: string[];
}

export function createTaggedCache() {
  const entries = new Map<string, CacheEntry>();
  const pending = new Map<string, Promise<unknown>>();

  return {
    async get<T>(key: string, tags: string[], loader: Loader<T>): Promise<T> {
      const hit = entries.get(key);
      if (hit) return hit.value as T;

      const inFlight = pending.get(key);
      if (inFlight) return inFlight as Promise<T>;

      const promise = loader()
        .then((value) => {
          entries.set(key, { value, tags: [...tags] });
          return value;
        })
        .finally(() => pending.delete(key));

      pending.set(key, promise);
      return promise;
    },
    invalidate(tag: string): void {
      for (const [key, entry] of entries) {
        if (entry.tags.includes(tag)) entries.delete(key);
      }
    },
    size(): number {
      return entries.size;
    },
  };
}
`,
      grader: `import { describe, expect, test, vi } from 'vitest';
import { createTaggedCache } from './lesson';

describe('createTaggedCache', () => {
  test('相同 key 复用结果，按标签失效后重新加载', async () => {
    const cache = createTaggedCache();
    const load = vi.fn(async () => ({ title: '文章' }));

    const first = await cache.get('post:1', ['posts'], load);
    const second = await cache.get('post:1', ['posts'], load);
    expect(first).toBe(second);
    expect(load).toHaveBeenCalledTimes(1);

    cache.invalidate('posts');
    await cache.get('post:1', ['posts'], load);
    expect(load).toHaveBeenCalledTimes(2);
  });
});
`,
      hiddenGrader: `import { describe, expect, test, vi } from 'vitest';
import { createTaggedCache } from './lesson';

describe('createTaggedCache 隐藏校验', () => {
  test('无关标签不会误删缓存，并发请求只加载一次', async () => {
    const cache = createTaggedCache();
    let resolve!: (value: number) => void;
    const load = vi.fn(() => new Promise<number>((done) => { resolve = done; }));

    const first = cache.get('n', ['numbers'], load);
    const second = cache.get('n', ['numbers'], load);
    expect(load).toHaveBeenCalledTimes(1);

    resolve(42);
    expect(await first).toBe(42);
    expect(await second).toBe(42);

    cache.invalidate('other');
    expect(cache.size()).toBe(1);
  });
});
`,
      tips: [
        '缓存 key 要包含资源身份，标签用于批量失效',
        '同一 key 的并发请求要合并，否则缓存还没写入就会重复打后端',
        '失效只删除匹配标签的条目，不要一有变化就清空全部',
      ],
      quiz: [
        {
          question: 'Next.js 的 revalidateTag 主要解决什么问题？',
          options: ['路由跳转', '按标签让缓存数据失效', '生成 CSS', '编译 TypeScript'],
          answer: 1,
        },
      ],
    },
    {
      key: 'next-metadata',
      title: '10.4 Metadata 生成',
      description:
        '页面标题、描述和分享信息应该由数据统一生成。实现 buildMetadata，处理默认值、路径拼接、截断与 noIndex。',
      code: `export interface PageMetaInput {
  title: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
}

export interface PageMetadata {
  title: string;
  description: string;
  openGraph: { title: string; description: string; url: string };
  robots: { index: boolean; follow: boolean };
}

export function buildMetadata(input: PageMetaInput, site = 'https://example.com'): PageMetadata {
  // TODO: 补默认标题/描述，拼出规范化 URL，并根据 noIndex 设置 robots
  return {
    title: input.title,
    description: input.description ?? '',
    openGraph: { title: input.title, description: input.description ?? '', url: site },
    robots: { index: true, follow: true },
  };
}
`,
      solution: `export interface PageMetaInput {
  title: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
}

export interface PageMetadata {
  title: string;
  description: string;
  openGraph: { title: string; description: string; url: string };
  robots: { index: boolean; follow: boolean };
}

export function buildMetadata(input: PageMetaInput, site = 'https://example.com'): PageMetadata {
  const title = input.title.trim() || '未命名页面';
  const description = (input.description?.trim() || title).slice(0, 120);
  const path = input.path?.trim() || '/';
  const normalizedPath = path.startsWith('/') ? path : '/' + path;
  const base = site.replace(/\\/+$/, '');

  return {
    title,
    description,
    openGraph: { title, description, url: base + normalizedPath },
    robots: { index: !input.noIndex, follow: true },
  };
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { buildMetadata } from './lesson';

describe('buildMetadata', () => {
  test('生成标题、描述与规范化分享 URL', () => {
    const meta = buildMetadata(
      { title: ' 前端开发 ', description: '从 HTML 开始', path: '/testing' },
      'https://example.com/',
    );
    expect(meta.title).toBe('前端开发');
    expect(meta.description).toBe('从 HTML 开始');
    expect(meta.openGraph.url).toBe('https://example.com/testing');
    expect(meta.robots.index).toBe(true);
  });

  test('缺少描述时回退到标题', () => {
    expect(buildMetadata({ title: '课程' }).description).toBe('课程');
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { buildMetadata } from './lesson';

describe('buildMetadata 隐藏校验', () => {
  test('noIndex、相对路径与过长描述都会被处理', () => {
    const meta = buildMetadata(
      { title: '私有页', description: 'x'.repeat(200), path: 'private', noIndex: true },
      'https://example.com',
    );
    expect(meta.description).toHaveLength(120);
    expect(meta.openGraph.url).toBe('https://example.com/private');
    expect(meta.robots.index).toBe(false);
    expect(meta.robots.follow).toBe(true);
  });
});
`,
      tips: [
        '页面标题为空时要给兜底，避免生成空 title',
        '描述过长会稀释搜索结果，通常截断到 120 字左右',
        'path 可能带或不带前导 /，拼 URL 前统一规范化',
      ],
      quiz: [
        {
          question: 'Next.js 的 metadata 主要在什么阶段生成？',
          options: ['浏览器点击时', '服务端渲染/生成页面时', 'CSS 加载时', '数据库迁移时'],
          answer: 1,
        },
      ],
    },
  ],
};

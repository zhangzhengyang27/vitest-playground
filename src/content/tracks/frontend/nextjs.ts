import type { Chapter } from '../../../pages/vitest-learn/types';

export const nextjsChapter: Chapter = {
  key: 'nextjs-architecture',
  title: '第十章：Next.js 应用与真实运行时',
  description:
    '先用可测试的纯函数理解 App Router 的动态路由、searchParams、缓存标签与 metadata，再用真实 next dev + Chromium 完成页面、动态路由、Server Component、Route Handler、Server Actions 与缓存失效。',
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
    {
      key: 'next-runtime-page',
      title: '10.5 真实 App Router 页面',
      description:
        '这一节不再用纯函数模拟，而是把 app/page.tsx 放进一次性沙箱，启动真实 next dev，再用 Playwright Chromium 访问页面。完成首页标题与说明文字。',
      runtime: 'next',
      entry: 'app/page.tsx',
      previewUrl: '/',
      code: `export default function HomePage() {
  return (
    <main>
      <h1>待实现</h1>
    </main>
  );
}
`,
      solution: `export default function HomePage() {
  return (
    <main>
      <h1>你好，Next.js</h1>
      <p>真实 App Router 页面</p>
    </main>
  );
}
`,
      grader: `import { expect, test } from '@playwright/test';

test('首页展示真实 Next 页面', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: '你好，Next.js' })).toBeVisible();
  await expect(page.getByText('真实 App Router 页面')).toBeVisible();
});
`,
      hiddenGrader: `import { expect, test } from '@playwright/test';

test('首页有 main 且没有运行时错误提示', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('main h1')).toHaveText('你好，Next.js');
  await expect(page.locator('body')).not.toContainText('Unhandled Runtime Error');
});
`,
      tips: [
        '这个课时会真实启动 next dev，首次运行需要几秒钟，属于正常现象',
        'app/page.tsx 就是根路由 / 的页面组件，修改后刷新即可看到变化',
        '先保证页面能渲染，再处理交互和样式',
      ],
      quiz: [
        {
          question: 'App Router 中 app/page.tsx 对应的 URL 是？',
          options: ['/page', '/app', '/', '/index.html'],
          answer: 2,
        },
      ],
    },
    {
      key: 'next-runtime-dynamic',
      title: '10.6 真实动态路由',
      description:
        '在真实 Next 运行时里实现 app/blog/[slug]/page.tsx，从 params 读取文章 slug 并渲染标题。Next 16 的 params 是 Promise，需要 await。',
      runtime: 'next',
      entry: 'app/blog/[slug]/page.tsx',
      previewUrl: '/blog/hello-next',
      code: `export default function BlogPage() {
  return (
    <main>
      <h1>文章</h1>
    </main>
  );
}
`,
      solution: `export default async function BlogPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <main>
      <h1>{slug}</h1>
    </main>
  );
}
`,
      grader: `import { expect, test } from '@playwright/test';

test('动态路由读取 slug', async ({ page }) => {
  await page.goto('/blog/hello-next');
  await expect(page.getByRole('heading', { name: 'hello-next' })).toBeVisible();
});
`,
      hiddenGrader: `import { expect, test } from '@playwright/test';

test('另一个 slug 也能正确渲染', async ({ page }) => {
  await page.goto('/blog/testlab-2026');
  await expect(page.getByRole('heading', { name: 'testlab-2026' })).toBeVisible();
});
`,
      tips: [
        '文件名里的 [slug] 是动态段，访问 /blog/hello-next 时 slug 就是 hello-next',
        'Next 16 的 params 是 Promise，直接 params.slug 会拿到 undefined',
        '动态路由要同时验证两个不同 slug，避免把值写死',
      ],
      quiz: [
        {
          question: 'app/blog/[slug]/page.tsx 中 slug 的来源是？',
          options: ['CSS 变量', 'URL 动态段', 'package.json', '环境变量'],
          answer: 1,
        },
      ],
    },
    {
      key: 'next-runtime-server-data',
      title: '10.7 Server Component 异步数据',
      description:
        '在 Server Component 中异步加载商品列表并渲染。页面在服务端完成数据读取，浏览器只接收最终 HTML；用真实 Next 运行时验证列表内容与顺序。',
      runtime: 'next',
      entry: 'app/products/page.tsx',
      previewUrl: '/products',
      code: `async function loadProducts() {
  await new Promise((resolve) => setTimeout(resolve, 10));
  return [
    { id: 1, name: '机械键盘' },
    { id: 2, name: '人体工学鼠标' },
    { id: 3, name: '4K 显示器' },
  ];
}

export default async function ProductsPage() {
  await loadProducts();
  return (
    <main>
      <h1>商品</h1>
      <ul></ul>
    </main>
  );
}
`,
      solution: `async function loadProducts() {
  await new Promise((resolve) => setTimeout(resolve, 10));
  return [
    { id: 1, name: '机械键盘' },
    { id: 2, name: '人体工学鼠标' },
    { id: 3, name: '4K 显示器' },
  ];
}

export default async function ProductsPage() {
  const products = await loadProducts();
  return (
    <main>
      <h1>商品</h1>
      <ul>
        {products.map((product) => (
          <li key={product.id}>{product.name}</li>
        ))}
      </ul>
    </main>
  );
}
`,
      grader: `import { expect, test } from '@playwright/test';

test('Server Component 渲染商品列表', async ({ page }) => {
  await page.goto('/products');
  await expect(page.getByRole('heading', { name: '商品' })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await expect(page.getByText('机械键盘')).toBeVisible();
  await expect(page.getByText('人体工学鼠标')).toBeVisible();
});
`,
      hiddenGrader: `import { expect, test } from '@playwright/test';

test('商品列表保持服务端返回顺序', async ({ page }) => {
  await page.goto('/products');
  await expect(page.getByRole('listitem')).toHaveText([
    '机械键盘',
    '人体工学鼠标',
    '4K 显示器',
  ]);
});
`,
      tips: [
        'Server Component 可以直接写 async/await，不需要 useEffect',
        '数据读取在服务端完成，浏览器收到的是已经渲染好的 HTML',
        '列表渲染必须给每一项稳定的 key，这里用商品 id',
      ],
      quiz: [
        {
          question: 'Server Component 读取数据通常发生在？',
          options: ['浏览器 useEffect 中', '服务端渲染阶段', 'CSS 加载阶段', '用户点击按钮后'],
          answer: 1,
        },
      ],
    },
    {
      key: 'next-runtime-route-handler',
      title: '10.8 Route Handler API',
      description:
        '实现 app/api/health/route.ts 的 GET 处理器，从查询参数读取 name 并返回 JSON。用 Playwright request 直接验证真实 HTTP 响应。',
      runtime: 'next',
      entry: 'app/api/health/route.ts',
      previewUrl: '/api/health?name=testlab',
      code: `export async function GET() {
  return Response.json({ ok: false });
}
`,
      solution: `export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get('name')?.trim() || 'world';
  return Response.json({ ok: true, message: \`hello \${name}\` });
}
`,
      grader: `import { expect, test } from '@playwright/test';

test('Route Handler 返回 JSON', async ({ request }) => {
  const response = await request.get('/api/health?name=testlab');
  expect(response.ok()).toBeTruthy();
  expect(await response.json()).toEqual({ ok: true, message: 'hello testlab' });
});
`,
      hiddenGrader: `import { expect, test } from '@playwright/test';

test('缺少 name 时回退到 world', async ({ request }) => {
  const response = await request.get('/api/health');
  expect(response.ok()).toBeTruthy();
  expect(await response.json()).toEqual({ ok: true, message: 'hello world' });
});
`,
      tips: [
        'Route Handler 放在 app/api/**/route.ts，GET 函数导出的就是 HTTP GET',
        'request.url 是完整 URL，用 new URL 解析查询参数最稳妥',
        '返回 JSON 用 Response.json，浏览器和 Playwright 都能直接解析',
      ],
      quiz: [
        {
          question: 'App Router 中 Route Handler 的固定文件名是？',
          options: ['handler.ts', 'route.ts', 'api.ts', 'server.ts'],
          answer: 1,
        },
      ],
    },
    {
      key: 'next-runtime-server-action',
      title: '10.9 真实 Server Actions 表单',
      description:
        '用 Server Action 处理表单提交：在服务端把任务写入内存列表，再用 revalidatePath 让 /todos 重新渲染。真实 Next 运行时验证点击后的页面结果。',
      runtime: 'next',
      entry: 'app/todos/page.tsx',
      previewUrl: '/todos',
      code: `import { revalidatePath } from 'next/cache';

const todos: string[] = [];

async function addTodo(formData: FormData) {
  'use server';
  const title = String(formData.get('title') ?? '').trim();
  if (title) {
    // TODO: 写入 todos，并让 /todos 重新渲染
  }
}

export default function Page() {
  return (
    <main>
      <h1>待办</h1>
      <form action={addTodo}>
        <input name="title" aria-label="任务" />
        <button type="submit">添加</button>
      </form>
      <ul>
        {todos.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </main>
  );
}
`,
      solution: `import { revalidatePath } from 'next/cache';

const todos: string[] = [];

async function addTodo(formData: FormData) {
  'use server';
  const title = String(formData.get('title') ?? '').trim();
  if (title) {
    todos.push(title);
    revalidatePath('/todos');
  }
}

export default function Page() {
  return (
    <main>
      <h1>待办</h1>
      <form action={addTodo}>
        <input name="title" aria-label="任务" />
        <button type="submit">添加</button>
      </form>
      <ul>
        {todos.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </main>
  );
}
`,
      grader: `import { expect, test } from '@playwright/test';

test('Server Action 添加任务后刷新列表', async ({ page }) => {
  await page.goto('/todos');
  await page.getByLabel('任务').fill('写一个 Server Action');
  await page.getByRole('button', { name: '添加' }).click();
  await expect(page.getByRole('listitem')).toHaveText(['写一个 Server Action']);
});
`,
      hiddenGrader: `import { expect, test } from '@playwright/test';

test('空任务不会写入列表', async ({ page }) => {
  await page.goto('/todos');
  const before = await page.getByRole('listitem').count();
  await page.getByRole('button', { name: '添加' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(before);
});
`,
      tips: [
        "函数体第一行写 'use server'，这个函数就会变成服务端可调用的 Server Action",
        'Server Action 里可以直接写数据库或文件操作，不需要手写 API 路由',
        '修改数据后调用 revalidatePath，让使用同一路径的页面重新渲染',
      ],
      quiz: [
        {
          question: 'Server Action 中让 /todos 页面重新渲染，应调用？',
          options: ['router.refresh()', 'revalidatePath("/todos")', 'useEffect()', 'fetch("/todos")'],
          answer: 1,
        },
      ],
    },
    {
      key: 'next-runtime-cache-invalidation',
      title: '10.10 真实缓存失效',
      description:
        '用 unstable_cache 缓存一次昂贵计算结果，在 Server Action 中调用 revalidateTag 精确失效；验证普通刷新命中缓存，点击刷新按钮后版本递增。',
      runtime: 'next',
      entry: 'app/cache/page.tsx',
      previewUrl: '/cache',
      code: `import { revalidateTag, unstable_cache } from 'next/cache';

let version = 0;

const getVersion = unstable_cache(
  async () => {
    version += 1;
    return version;
  },
  ['version'],
  { tags: ['version'] },
);

async function refreshVersion() {
  'use server';
  // TODO: 让 version 标签失效
}

export default async function Page() {
  const current = await getVersion();
  return (
    <main>
      <h1>缓存版本</h1>
      <p data-testid="version">{current}</p>
      <form action={refreshVersion}>
        <button type="submit">刷新缓存</button>
      </form>
    </main>
  );
}
`,
      solution: `import { revalidateTag, unstable_cache } from 'next/cache';

let version = 0;

const getVersion = unstable_cache(
  async () => {
    version += 1;
    return version;
  },
  ['version'],
  { tags: ['version'] },
);

async function refreshVersion() {
  'use server';
  revalidateTag('version', { expire: 0 });
}

export default async function Page() {
  const current = await getVersion();
  return (
    <main>
      <h1>缓存版本</h1>
      <p data-testid="version">{current}</p>
      <form action={refreshVersion}>
        <button type="submit">刷新缓存</button>
      </form>
    </main>
  );
}
`,
      grader: `import { expect, test } from '@playwright/test';

test('普通刷新命中缓存，Server Action 后失效', async ({ page }) => {
  await page.goto('/cache');
  const first = await page.getByTestId('version').innerText();
  await page.reload();
  await expect(page.getByTestId('version')).toHaveText(first);
  await page.getByRole('button', { name: '刷新缓存' }).click();
  await expect(page.getByTestId('version')).not.toHaveText(first);
});
`,
      hiddenGrader: `import { expect, test } from '@playwright/test';

test('失效后版本递增且再次命中缓存', async ({ page }) => {
  await page.goto('/cache');
  const before = Number(await page.getByTestId('version').innerText());
  await page.getByRole('button', { name: '刷新缓存' }).click();
  await page.reload();
  const after = Number(await page.getByTestId('version').innerText());
  expect(after).toBe(before + 1);
  await page.reload();
  await expect(page.getByTestId('version')).toHaveText(String(after));
});
`,
      tips: [
        "unstable_cache 的第三个参数 tags 用来标记缓存，Server Action 里用 revalidateTag 精确失效",
        "Next 16 的 revalidateTag 需要第二个参数，expire: 0 表示立即失效并刷新当前路由",
        '普通刷新仍然命中缓存，只有标签失效后才重新执行数据函数',
      ],
      quiz: [
        {
          question: '要精确让带 version 标签的缓存失效，应调用？',
          options: ['revalidateTag("version", { expire: 0 })', 'revalidatePath("/version")', 'router.push("/version")', 'cache.delete("version")'],
          answer: 0,
        },
      ],
    },
  ],
};

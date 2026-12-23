/* StackGym 全栈训练场 Service Worker：仅生产环境注册。
 * 策略：导航请求 network-first（保证课程更新），静态资源 stale-while-revalidate。
 * 绝不缓存 /api/*（测试运行、AI 提示、审阅都是实时结果）。
 */
const CACHE = 'stackgym-v7';
const CORE = ['/', '/favicon.png', '/og-cover.png', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(CORE)).catch(() => undefined),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((resp) => {
          // SPA 所有路由返回同一份 index.html：只缓存根路径。
          // 按 URL 逐个 drop 会让每个课时 URL 都存一份 HTML，缓存无限膨胀。
          if (resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE).then((cache) => cache.put('/', copy)).catch(() => undefined);
          }
          return resp;
        })
        .catch(() => caches.match('/')),
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      const network = fetch(req)
        .then((resp) => {
          if (resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => undefined);
          }
          return resp;
        })
        .catch(() => hit);
      return hit || network;
    }),
  );
});

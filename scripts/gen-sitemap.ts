/**
 * 生成全量 sitemap（含每个课时深链）。
 * 运行：pnpm gen:sitemap（build 前自动执行）
 */
import fs from 'node:fs';
import path from 'node:path';
import { vitestChapters } from '../src/content/tracks/vitest.ts';
import { pythonChapters } from '../src/content/tracks/python.ts';
import { javaChapters } from '../src/content/tracks/java.ts';

const DOMAIN = 'https://vitest-playground.zhangzhengyang.com';
const today = new Date().toISOString().slice(0, 10);

const urls: Array<{ loc: string; priority: string; changefreq: string }> = [
  { loc: '/', priority: '1.0', changefreq: 'weekly' },
  { loc: '/foundation', priority: '0.8', changefreq: 'weekly' },
  { loc: '/testing', priority: '0.9', changefreq: 'weekly' },
  { loc: '/testing/path', priority: '0.8', changefreq: 'weekly' },
  { loc: '/testing/project', priority: '0.8', changefreq: 'weekly' },
  { loc: '/testing/project/vitest-quality-gate', priority: '0.8', changefreq: 'weekly' },
  { loc: '/testing/project/vitest-component-library', priority: '0.8', changefreq: 'weekly' },
  { loc: '/testing/project/vitest-api-contract', priority: '0.8', changefreq: 'weekly' },
  { loc: '/frontend/project/frontend-app-capstone', priority: '0.8', changefreq: 'weekly' },
  { loc: '/testing/portfolio', priority: '0.8', changefreq: 'weekly' },
  { loc: '/testing/certificate', priority: '0.7', changefreq: 'monthly' },
  { loc: '/python', priority: '0.9', changefreq: 'weekly' },
  { loc: '/python/projects', priority: '0.8', changefreq: 'weekly' },
  { loc: '/python/project', priority: '0.8', changefreq: 'weekly' },
  { loc: '/python/project/python-cli-expense', priority: '0.8', changefreq: 'weekly' },
  { loc: '/python/project/python-rest-library', priority: '0.8', changefreq: 'weekly' },
  { loc: '/python/project/python-fullstack-board', priority: '0.8', changefreq: 'weekly' },
  { loc: '/python/project/certificate', priority: '0.7', changefreq: 'monthly' },
  { loc: '/java', priority: '0.8', changefreq: 'weekly' },
  { loc: '/java/project', priority: '0.8', changefreq: 'weekly' },
  { loc: '/java/project/certificate', priority: '0.7', changefreq: 'monthly' },
  { loc: '/progress', priority: '0.5', changefreq: 'monthly' },
  { loc: '/interview', priority: '0.7', changefreq: 'monthly' },
  { loc: '/community', priority: '0.6', changefreq: 'monthly' },
  { loc: '/certificate', priority: '0.5', changefreq: 'monthly' },
  { loc: '/completion-certificate', priority: '0.5', changefreq: 'monthly' },
  { loc: '/exam', priority: '0.6', changefreq: 'monthly' },
  { loc: '/visual-lab', priority: '0.6', changefreq: 'monthly' },
  { loc: '/privacy', priority: '0.3', changefreq: 'yearly' },
  { loc: '/terms', priority: '0.3', changefreq: 'yearly' },
  { loc: '/about', priority: '0.5', changefreq: 'monthly' },
];

for (const chapter of vitestChapters) {
  urls.push({ loc: `/vitest-learn/${chapter.key}`, priority: '0.8', changefreq: 'weekly' });
  for (const lesson of chapter.lessons) {
    urls.push({
      loc: `/vitest-learn/${chapter.key}/${lesson.key}`,
      priority: '0.7',
      changefreq: 'monthly',
    });
  }
}

for (const chapter of pythonChapters) {
  urls.push({ loc: `/python/${chapter.key}`, priority: '0.8', changefreq: 'weekly' });
  for (const lesson of chapter.lessons) {
    urls.push({
      loc: `/python/${chapter.key}/${lesson.key}`,
      priority: '0.7',
      changefreq: 'monthly',
    });
  }
}

for (const chapter of javaChapters) {
  urls.push({ loc: `/java/${chapter.key}`, priority: '0.8', changefreq: 'weekly' });
  for (const lesson of chapter.lessons) {
    urls.push({
      loc: `/java/${chapter.key}/${lesson.key}`,
      priority: '0.7',
      changefreq: 'monthly',
    });
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${DOMAIN}${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

const out = path.join(process.cwd(), 'public/sitemap.xml');
fs.writeFileSync(out, xml, 'utf-8');
console.log(`[gen:sitemap] ${urls.length} URLs → public/sitemap.xml`);

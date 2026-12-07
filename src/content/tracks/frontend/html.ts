import type { Chapter } from '../../../pages/vitest-learn/types';

export const htmlChapter: Chapter = {
  key: 'html-foundations',
  title: '第一章：HTML 语义与可访问性',
  description: '从页面骨架、文章结构到表单与表格，写出机器和人都能读懂的 HTML。',
  lessons: [
    {
      key: 'html-page-shell',
      title: '1.1 语义化页面骨架',
      description:
        '一个页面至少要有 lang、charset、viewport、title 和 description。实现 renderPage，把标题与描述渲染成完整的 HTML 文档骨架。',
      environment: 'jsdom',
      preview: `console.log(renderPage({ title: '前端开发', description: '从语义化 HTML 开始' }));`,
      code: `export interface PageOptions {
  title: string;
  description: string;
}

export function renderPage(options: PageOptions): string {
  // TODO: 返回包含 doctype、html[lang]、head、title、meta description 和 main 的完整文档
  return '';
}
`,
      solution: `export interface PageOptions {
  title: string;
  description: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderPage(options: PageOptions): string {
  const title = escapeHtml(options.title);
  const description = escapeHtml(options.description);
  return '<!doctype html>' +
    '<html lang="zh-CN">' +
    '<head>' +
    '<meta charset="UTF-8" />' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0" />' +
    '<title>' + title + '</title>' +
    '<meta name="description" content="' + description + '" />' +
    '</head>' +
    '<body><main><h1>' + title + '</h1><p>' + description + '</p></main></body>' +
    '</html>';
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { renderPage } from './lesson';

describe('renderPage', () => {
  test('生成完整、可识别的文档骨架', () => {
    const html = renderPage({ title: '前端开发', description: '从语义化 HTML 开始' });
    const doc = new DOMParser().parseFromString(html, 'text/html');
    expect(doc.documentElement.lang).toBe('zh-CN');
    expect(doc.title).toBe('前端开发');
    expect(doc.querySelector('meta[charset]')?.getAttribute('charset')?.toLowerCase()).toBe('utf-8');
    expect(doc.querySelector('meta[name="viewport"]')?.getAttribute('content')).toContain('width=device-width');
    expect(doc.querySelector('meta[name="description"]')?.getAttribute('content')).toBe('从语义化 HTML 开始');
    expect(doc.querySelector('main h1')?.textContent).toBe('前端开发');
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { renderPage } from './lesson';

describe('renderPage 隐藏校验', () => {
  test('转义标题中的特殊字符', () => {
    const html = renderPage({ title: 'A < B & C', description: '安全第一' });
    const doc = new DOMParser().parseFromString(html, 'text/html');
    expect(doc.title).toBe('A < B & C');
    expect(doc.querySelector('main h1')?.textContent).toBe('A < B & C');
  });
});
`,
      tips: [
        'lang 帮助屏幕阅读器和搜索引擎判断页面语言',
        'viewport 是移动端正确缩放的前提；桌面端项目同样应保留',
        'title 与 meta description 是搜索结果里的第一印象',
        '把用户输入插入 HTML 前必须转义，避免标签注入',
      ],
      quiz: [
        {
          question: '页面根元素上最应该声明哪个属性来说明语言？',
          options: ['class', 'lang', 'role', 'dir'],
          answer: 1,
        },
      ],
    },
    {
      key: 'html-article',
      title: '1.2 文章与章节结构',
      description:
        '用 article、header、section、h1/h2 组织一篇内容，而不是一堆 div。实现 renderArticle，让标题、摘要和每个小节都有正确的语义层级。',
      environment: 'jsdom',
      preview: `console.log(renderArticle({
  title: '前端学习路线',
  summary: '从基础到工程化',
  sections: [{ heading: 'HTML', body: '先写语义结构' }],
}));`,
      code: `export interface ArticleSection {
  heading: string;
  body: string;
}

export interface Article {
  title: string;
  summary: string;
  sections: ArticleSection[];
}

export function renderArticle(article: Article): string {
  // TODO: 使用 article / header / h1 / p / section / h2 组织内容
  return '<article></article>';
}
`,
      solution: `export interface ArticleSection {
  heading: string;
  body: string;
}

export interface Article {
  title: string;
  summary: string;
  sections: ArticleSection[];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderArticle(article: Article): string {
  const sections = article.sections
    .map((section) => '<section><h2>' + escapeHtml(section.heading) + '</h2><p>' + escapeHtml(section.body) + '</p></section>')
    .join('');
  return '<article>' +
    '<header><h1>' + escapeHtml(article.title) + '</h1><p>' + escapeHtml(article.summary) + '</p></header>' +
    sections +
    '</article>';
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { renderArticle } from './lesson';

describe('renderArticle', () => {
  test('用 article 和 section 表达内容层级', () => {
    const html = renderArticle({
      title: '前端学习路线',
      summary: '从基础到工程化',
      sections: [
        { heading: 'HTML', body: '先写语义结构' },
        { heading: 'CSS', body: '再做布局与视觉' },
      ],
    });
    const article = new DOMParser().parseFromString(html, 'text/html').querySelector('article');
    expect(article).toBeTruthy();
    expect(article?.querySelector('header h1')?.textContent).toBe('前端学习路线');
    expect(article?.querySelectorAll('section')).toHaveLength(2);
    expect(article?.querySelectorAll('section h2')[1]?.textContent).toBe('CSS');
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { renderArticle } from './lesson';

describe('renderArticle 隐藏校验', () => {
  test('没有小节时仍保留文章语义', () => {
    const html = renderArticle({ title: '只有标题', summary: '摘要', sections: [] });
    const article = new DOMParser().parseFromString(html, 'text/html').querySelector('article');
    expect(article?.querySelector('h1')?.textContent).toBe('只有标题');
    expect(article?.querySelectorAll('section')).toHaveLength(0);
  });
});
`,
      tips: [
        'article 表示可独立分发的内容，section 表示文章内部的主题分区',
        '一个页面通常只有一个 h1，小节从 h2 开始',
        'header 可以出现在 article 内部，不必是页面顶部',
      ],
      quiz: [
        {
          question: '文章内部的主题分区更适合用哪个元素？',
          options: ['div', 'section', 'span', 'aside'],
          answer: 1,
        },
      ],
    },
    {
      key: 'html-login-form',
      title: '1.3 可访问的登录表单',
      description:
        '表单的每个输入都应该有可点击的 label、正确的 type 与 autocomplete。实现 renderLoginForm，让键盘和屏幕阅读器用户都能完成登录。',
      environment: 'jsdom',
      preview: `console.log(renderLoginForm());`,
      code: `export function renderLoginForm(): string {
  // TODO: 渲染带 label、email/password 输入和提交按钮的表单
  return '<form></form>';
}
`,
      solution: `export function renderLoginForm(): string {
  return '<form aria-label="登录">' +
    '<label for="email">邮箱</label>' +
    '<input id="email" name="email" type="email" autocomplete="email" required />' +
    '<label for="password">密码</label>' +
    '<input id="password" name="password" type="password" autocomplete="current-password" required />' +
    '<button type="submit">登录</button>' +
    '</form>';
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { renderLoginForm } from './lesson';

describe('renderLoginForm', () => {
  test('label 与输入框正确关联', () => {
    const doc = new DOMParser().parseFromString(renderLoginForm(), 'text/html');
    const form = doc.querySelector('form');
    const email = doc.querySelector('input#email') as HTMLInputElement | null;
    const password = doc.querySelector('input#password') as HTMLInputElement | null;
    expect(form).toBeTruthy();
    expect(doc.querySelector('label[for="email"]')?.textContent).toBe('邮箱');
    expect(doc.querySelector('label[for="password"]')?.textContent).toBe('密码');
    expect(email?.type).toBe('email');
    expect(email?.autocomplete).toBe('email');
    expect(password?.type).toBe('password');
    expect(password?.autocomplete).toBe('current-password');
    expect(doc.querySelector('button')?.getAttribute('type')).toBe('submit');
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { renderLoginForm } from './lesson';

describe('renderLoginForm 隐藏校验', () => {
  test('两个输入都是必填', () => {
    const doc = new DOMParser().parseFromString(renderLoginForm(), 'text/html');
    expect(doc.querySelectorAll('input[required]')).toHaveLength(2);
  });
});
`,
      tips: [
        'label 的 for 必须等于输入框的 id，点击文字才能聚焦输入框',
        'type=email 会触发浏览器校验和合适的移动键盘',
        'autocomplete 让密码管理器知道该填什么',
        '按钮默认 type 是 submit，但显式写出更清晰',
      ],
      quiz: [
        {
          question: 'label 与 input 建立关联，依靠哪组属性？',
          options: ['id 与 class', 'for 与 id', 'name 与 type', 'role 与 aria'],
          answer: 1,
        },
      ],
    },
    {
      key: 'html-price-table',
      title: '1.4 语义化数据表格',
      description:
        '表格不是布局工具。实现 renderPriceTable，用 caption、thead、tbody、th[scope] 让价格表既好读又能被辅助技术理解。',
      environment: 'jsdom',
      preview: `console.log(renderPriceTable([
  { name: '前端开发', price: 199 },
  { name: 'Python 全栈', price: 299 },
]));`,
      code: `export interface PriceRow {
  name: string;
  price: number;
}

export function renderPriceTable(rows: PriceRow[]): string {
  // TODO: 使用 table / caption / thead / tbody / th[scope] 渲染价格表
  return '';
}
`,
      solution: `export interface PriceRow {
  name: string;
  price: number;
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderPriceTable(rows: PriceRow[]): string {
  const body = rows
    .map((row) => '<tr><td>' + escapeHtml(row.name) + '</td><td>' + row.price + '</td></tr>')
    .join('');
  return '<table>' +
    '<caption>课程价格</caption>' +
    '<thead><tr><th scope="col">课程</th><th scope="col">价格</th></tr></thead>' +
    '<tbody>' + body + '</tbody>' +
    '</table>';
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { renderPriceTable } from './lesson';

describe('renderPriceTable', () => {
  test('表格有标题、表头和正确行数', () => {
    const html = renderPriceTable([
      { name: '前端开发', price: 199 },
      { name: 'Python 全栈', price: 299 },
    ]);
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const table = doc.querySelector('table');
    expect(table?.querySelector('caption')?.textContent).toBe('课程价格');
    expect(table?.querySelectorAll('thead th')).toHaveLength(2);
    expect(table?.querySelector('th')?.getAttribute('scope')).toBe('col');
    expect(table?.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(table?.querySelector('tbody tr td')?.textContent).toBe('前端开发');
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { renderPriceTable } from './lesson';

describe('renderPriceTable 隐藏校验', () => {
  test('空数据只保留表头', () => {
    const doc = new DOMParser().parseFromString(renderPriceTable([]), 'text/html');
    expect(doc.querySelectorAll('tbody tr')).toHaveLength(0);
    expect(doc.querySelector('thead')).toBeTruthy();
  });
});
`,
      tips: [
        'caption 是表格的标题，应该写在 table 内部',
        'th 的 scope=col/row 告诉辅助技术表头属于哪一列或哪一行',
        '数据表格不要用 div + flex 模拟，语义会全部丢失',
      ],
      quiz: [
        {
          question: '表头单元格应优先使用哪个元素？',
          options: ['td', 'th', 'div', 'span'],
          answer: 1,
        },
      ],
    },
  ],
};

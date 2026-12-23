/**
 * AUTO-GENERATED FILE — DO NOT EDIT.
 * 由 scripts/gen-public-data.ts 从 tracks.server.ts 生成。
 * 已剥离 solution / hiddenGrader / review 答案。
 * 修改课程请编辑课程数据，然后运行 pnpm gen:data。
 */
import type { Chapter, Track } from './types';

export const tracks: Track[] = [
  {
    "key": "vitest",
    "title": "前端开发实验室",
    "shortTitle": "前端开发",
    "description": "从 HTML、CSS、JavaScript、TypeScript、浏览器与 React，到 React 进阶、真实 Next.js、状态管理、Web 性能和 Vitest / Playwright 测试，一条完整的前端开发路线。",
    "route": "/testing",
    "language": "typescript",
    "runtime": "vitest",
    "status": "live",
    "plannedLessons": 150,
    "accent": "#7170ff",
    "icon": "experiment",
    "highlights": [
      "37 章 / 150 课",
      "74 节前端基础",
      "5 个应用章节",
      "Vitest + Playwright + 真实 Next.js"
    ],
    "modules": [
      "HTML 与可访问性",
      "CSS 与设计系统",
      "JavaScript 核心",
      "JavaScript 进阶",
      "TypeScript",
      "浏览器与网络",
      "React 开发",
      "工程化与构建",
      "React 进阶",
      "Next.js 应用与真实运行时",
      "状态管理与数据流",
      "Web 性能与可观测性",
      "响应式与浏览器渲染",
      "表单鉴权与 Web 安全",
      "部署与持续交付",
      "测试工程"
    ],
    "certificateTitle": "前端开发与测试工程证书",
    "examKey": "vitest",
    "chapters": [
      {
        "key": "html-foundations",
        "title": "第一章：HTML 语义与可访问性",
        "description": "从页面骨架、文章结构到表单与表格，写出机器和人都能读懂的 HTML。",
        "lessons": [
          {
            "key": "html-page-shell",
            "title": "1.1 语义化页面骨架",
            "description": "一个页面至少要有 lang、charset、viewport、title 和 description。实现 renderPage，把标题与描述渲染成完整的 HTML 文档骨架。",
            "environment": "jsdom",
            "preview": "console.log(renderPage({ title: '前端开发', description: '从语义化 HTML 开始' }));",
            "code": "export interface PageOptions {\n  title: string;\n  description: string;\n}\n\nexport function renderPage(options: PageOptions): string {\n  // TODO: 返回包含 doctype、html[lang]、head、title、meta description 和 main 的完整文档\n  return '';\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { renderPage } from './lesson';\n\ndescribe('renderPage', () => {\n  test('生成完整、可识别的文档骨架', () => {\n    const html = renderPage({ title: '前端开发', description: '从语义化 HTML 开始' });\n    const doc = new DOMParser().parseFromString(html, 'text/html');\n    expect(doc.documentElement.lang).toBe('zh-CN');\n    expect(doc.title).toBe('前端开发');\n    expect(doc.querySelector('meta[charset]')?.getAttribute('charset')?.toLowerCase()).toBe('utf-8');\n    expect(doc.querySelector('meta[name=\"viewport\"]')?.getAttribute('content')).toContain('width=device-width');\n    expect(doc.querySelector('meta[name=\"description\"]')?.getAttribute('content')).toBe('从语义化 HTML 开始');\n    expect(doc.querySelector('main h1')?.textContent).toBe('前端开发');\n  });\n});\n",
            "tips": [
              "lang 帮助屏幕阅读器和搜索引擎判断页面语言",
              "viewport 是移动端正确缩放的前提；桌面端项目同样应保留",
              "title 与 meta description 是搜索结果里的第一印象",
              "把用户输入插入 HTML 前必须转义，避免标签注入"
            ],
            "quiz": [
              {
                "question": "页面根元素上最应该声明哪个属性来说明语言？",
                "options": [
                  "class",
                  "lang",
                  "role",
                  "dir"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "html-article",
            "title": "1.2 文章与章节结构",
            "description": "用 article、header、section、h1/h2 组织一篇内容，而不是一堆 div。实现 renderArticle，让标题、摘要和每个小节都有正确的语义层级。",
            "environment": "jsdom",
            "preview": "console.log(renderArticle({\n  title: '前端学习路线',\n  summary: '从基础到工程化',\n  sections: [{ heading: 'HTML', body: '先写语义结构' }],\n}));",
            "code": "export interface ArticleSection {\n  heading: string;\n  body: string;\n}\n\nexport interface Article {\n  title: string;\n  summary: string;\n  sections: ArticleSection[];\n}\n\nexport function renderArticle(article: Article): string {\n  // TODO: 使用 article / header / h1 / p / section / h2 组织内容\n  return '<article></article>';\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { renderArticle } from './lesson';\n\ndescribe('renderArticle', () => {\n  test('用 article 和 section 表达内容层级', () => {\n    const html = renderArticle({\n      title: '前端学习路线',\n      summary: '从基础到工程化',\n      sections: [\n        { heading: 'HTML', body: '先写语义结构' },\n        { heading: 'CSS', body: '再做布局与视觉' },\n      ],\n    });\n    const article = new DOMParser().parseFromString(html, 'text/html').querySelector('article');\n    expect(article).toBeTruthy();\n    expect(article?.querySelector('header h1')?.textContent).toBe('前端学习路线');\n    expect(article?.querySelectorAll('section')).toHaveLength(2);\n    expect(article?.querySelectorAll('section h2')[1]?.textContent).toBe('CSS');\n  });\n});\n",
            "tips": [
              "article 表示可独立分发的内容，section 表示文章内部的主题分区",
              "一个页面通常只有一个 h1，小节从 h2 开始",
              "header 可以出现在 article 内部，不必是页面顶部"
            ],
            "quiz": [
              {
                "question": "文章内部的主题分区更适合用哪个元素？",
                "options": [
                  "div",
                  "section",
                  "span",
                  "aside"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "html-login-form",
            "title": "1.3 可访问的登录表单",
            "description": "表单的每个输入都应该有可点击的 label、正确的 type 与 autocomplete。实现 renderLoginForm，让键盘和屏幕阅读器用户都能完成登录。",
            "environment": "jsdom",
            "preview": "console.log(renderLoginForm());",
            "code": "export function renderLoginForm(): string {\n  // TODO: 渲染带 label、email/password 输入和提交按钮的表单\n  return '<form></form>';\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { renderLoginForm } from './lesson';\n\ndescribe('renderLoginForm', () => {\n  test('label 与输入框正确关联', () => {\n    const doc = new DOMParser().parseFromString(renderLoginForm(), 'text/html');\n    const form = doc.querySelector('form');\n    const email = doc.querySelector('input#email') as HTMLInputElement | null;\n    const password = doc.querySelector('input#password') as HTMLInputElement | null;\n    expect(form).toBeTruthy();\n    expect(doc.querySelector('label[for=\"email\"]')?.textContent).toBe('邮箱');\n    expect(doc.querySelector('label[for=\"password\"]')?.textContent).toBe('密码');\n    expect(email?.type).toBe('email');\n    expect(email?.autocomplete).toBe('email');\n    expect(password?.type).toBe('password');\n    expect(password?.autocomplete).toBe('current-password');\n    expect(doc.querySelector('button')?.getAttribute('type')).toBe('submit');\n  });\n});\n",
            "tips": [
              "label 的 for 必须等于输入框的 id，点击文字才能聚焦输入框",
              "type=email 会触发浏览器校验和合适的移动键盘",
              "autocomplete 让密码管理器知道该填什么",
              "按钮默认 type 是 submit，但显式写出更清晰"
            ],
            "quiz": [
              {
                "question": "label 与 input 建立关联，依靠哪组属性？",
                "options": [
                  "id 与 class",
                  "for 与 id",
                  "name 与 type",
                  "role 与 aria"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "html-price-table",
            "title": "1.4 语义化数据表格",
            "description": "表格不是布局工具。实现 renderPriceTable，用 caption、thead、tbody、th[scope] 让价格表既好读又能被辅助技术理解。",
            "environment": "jsdom",
            "preview": "console.log(renderPriceTable([\n  { name: '前端开发', price: 199 },\n  { name: 'Python 全栈', price: 299 },\n]));",
            "code": "export interface PriceRow {\n  name: string;\n  price: number;\n}\n\nexport function renderPriceTable(rows: PriceRow[]): string {\n  // TODO: 使用 table / caption / thead / tbody / th[scope] 渲染价格表\n  return '';\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { renderPriceTable } from './lesson';\n\ndescribe('renderPriceTable', () => {\n  test('表格有标题、表头和正确行数', () => {\n    const html = renderPriceTable([\n      { name: '前端开发', price: 199 },\n      { name: 'Python 全栈', price: 299 },\n    ]);\n    const doc = new DOMParser().parseFromString(html, 'text/html');\n    const table = doc.querySelector('table');\n    expect(table?.querySelector('caption')?.textContent).toBe('课程价格');\n    expect(table?.querySelectorAll('thead th')).toHaveLength(2);\n    expect(table?.querySelector('th')?.getAttribute('scope')).toBe('col');\n    expect(table?.querySelectorAll('tbody tr')).toHaveLength(2);\n    expect(table?.querySelector('tbody tr td')?.textContent).toBe('前端开发');\n  });\n});\n",
            "tips": [
              "caption 是表格的标题，应该写在 table 内部",
              "th 的 scope=col/row 告诉辅助技术表头属于哪一列或哪一行",
              "数据表格不要用 div + flex 模拟，语义会全部丢失"
            ],
            "quiz": [
              {
                "question": "表头单元格应优先使用哪个元素？",
                "options": [
                  "td",
                  "th",
                  "div",
                  "span"
                ],
                "answer": 1
              }
            ]
          }
        ],
        "category": "foundation"
      },
      {
        "key": "css-layout",
        "title": "第二章：CSS 布局与设计系统",
        "description": "从盒模型、Flex、Grid 到主题变量，建立可复用的页面布局与视觉规则。",
        "lessons": [
          {
            "key": "css-box-model",
            "title": "2.1 盒模型与卡片样式",
            "description": "盒模型决定内容、内边距、边框和外边距如何占空间。实现 createCardStyle，用 border-box、内边距、边框和圆角做一个稳定的卡片基础样式。",
            "code": "export function createCardStyle(): Record<string, string> {\n  // TODO: 返回 border-box 卡片样式\n  return {};\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { createCardStyle } from './lesson';\n\ndescribe('createCardStyle', () => {\n  test('卡片使用 border-box 并有稳定的内边距与边框', () => {\n    expect(createCardStyle()).toEqual({\n      boxSizing: 'border-box',\n      padding: '24px',\n      border: '1px solid #e2e8f0',\n      borderRadius: '14px',\n      background: '#ffffff',\n    });\n  });\n});\n",
            "tips": [
              "box-sizing: border-box 让 width 包含 padding 和 border，布局更可预测",
              "卡片的内边距、边框和圆角应该来自同一套设计 token",
              "样式对象不要复用同一个可变对象，避免一处修改污染全局"
            ],
            "quiz": [
              {
                "question": "border-box 下，width 包含哪些部分？",
                "options": [
                  "只有内容",
                  "内容 + padding + border",
                  "只有 margin",
                  "内容 + margin"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "css-flex-toolbar",
            "title": "2.2 Flex 工具栏",
            "description": "Flex 适合一维排列。实现 createToolbarStyle，让标题和操作按钮分布在两端，并在空间不足时换行。",
            "code": "export function createToolbarStyle(): Record<string, string> {\n  // TODO: 使用 flex、justify-content、align-items、gap 和换行\n  return {};\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { createToolbarStyle } from './lesson';\n\ndescribe('createToolbarStyle', () => {\n  test('工具栏两端对齐并支持换行', () => {\n    expect(createToolbarStyle()).toEqual({\n      display: 'flex',\n      alignItems: 'center',\n      justifyContent: 'space-between',\n      gap: '12px',\n      flexWrap: 'wrap',\n    });\n  });\n});\n",
            "tips": [
              "justify-content 控制主轴，align-items 控制交叉轴",
              "gap 比给子元素加 margin 更适合控制间距",
              "flex-wrap: wrap 让工具栏在窄容器里自动换行"
            ],
            "quiz": [
              {
                "question": "Flex 容器中，控制主轴对齐的属性是？",
                "options": [
                  "align-items",
                  "justify-content",
                  "place-self",
                  "grid-area"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "css-grid-dashboard",
            "title": "2.3 Grid 仪表盘",
            "description": "Grid 适合二维布局。实现 createGridStyle(columns)，用 repeat + minmax(0, 1fr) 创建不会被子元素撑破的等宽网格。",
            "code": "export function createGridStyle(columns: number): Record<string, string> {\n  // TODO: 根据 columns 生成 grid-template-columns\n  return {};\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { createGridStyle } from './lesson';\n\ndescribe('createGridStyle', () => {\n  test('根据列数生成等宽网格', () => {\n    const style = createGridStyle(3);\n    expect(style.display).toBe('grid');\n    expect(style.gridTemplateColumns).toBe('repeat(3, minmax(0, 1fr))');\n    expect(style.gap).toBe('20px');\n  });\n});\n",
            "tips": [
              "minmax(0, 1fr) 允许网格项收缩，避免长内容撑破布局",
              "repeat() 让列数由参数控制，比手写 1fr 更易复用",
              "Grid 适合整体页面骨架，Flex 更适合组件内部的一维排列"
            ],
            "quiz": [
              {
                "question": "为什么推荐 minmax(0, 1fr) 而不是直接 1fr？",
                "options": [
                  "颜色更好看",
                  "允许网格项收缩，避免内容撑破",
                  "自动加边框",
                  "兼容旧浏览器"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "css-theme-tokens",
            "title": "2.4 主题变量与设计 token",
            "description": "把品牌色、背景色、圆角和间距收敛成 CSS 变量，组件只消费变量。实现 createTheme，让主题可以整体替换。",
            "code": "export function createTheme(primary: string, surface: string): Record<string, string> {\n  // TODO: 返回 --color-primary / --color-surface / --radius-card / --space-4\n  return {};\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { createTheme } from './lesson';\n\ndescribe('createTheme', () => {\n  test('生成可被组件消费的主题变量', () => {\n    expect(createTheme('#059669', '#ffffff')).toEqual({\n      '--color-primary': '#059669',\n      '--color-surface': '#ffffff',\n      '--radius-card': '14px',\n      '--space-4': '16px',\n    });\n  });\n});\n",
            "tips": [
              "CSS 变量让运行时换主题不需要重新编译样式",
              "颜色、间距、圆角都应该有语义化命名，而不是一堆魔法数字",
              "组件只消费 token，品牌升级时不需要逐个改页面"
            ],
            "quiz": [
              {
                "question": "CSS 自定义属性通常以什么前缀声明？",
                "options": [
                  "$",
                  "--",
                  "@",
                  "::"
                ],
                "answer": 1
              }
            ]
          }
        ],
        "category": "foundation"
      },
      {
        "key": "javascript-core",
        "title": "第三章：JavaScript 核心",
        "description": "数组、字符串、闭包与不可变数据，是前端业务代码每天都会用到的基本功。",
        "lessons": [
          {
            "key": "js-group-by",
            "title": "3.1 数组分组 groupBy",
            "description": "列表页经常需要按状态、分类或日期分组。实现 groupBy，把数组按 key 函数归并成对象，并保持元素原始顺序。",
            "code": "export function groupBy<T>(items: T[], getKey: (item: T) => string): Record<string, T[]> {\n  // TODO: 用 reduce 把元素按 key 分组\n  return {};\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { groupBy } from './lesson';\n\ndescribe('groupBy', () => {\n  test('按状态分组并保持顺序', () => {\n    const tasks = [\n      { id: 1, status: 'todo' },\n      { id: 2, status: 'done' },\n      { id: 3, status: 'todo' },\n    ];\n    const result = groupBy(tasks, (task) => task.status);\n    expect(result.todo.map((task) => task.id)).toEqual([1, 3]);\n    expect(result.done.map((task) => task.id)).toEqual([2]);\n  });\n});\n",
            "tips": [
              "reduce 的初始值决定返回值类型，泛型参数要写清楚",
              "不要直接修改传入的数组；分组结果是新的对象和数组",
              "保持输入顺序，用户看到的列表才稳定"
            ],
            "quiz": [
              {
                "question": "groupBy 最适合用哪个数组方法实现？",
                "options": [
                  "map",
                  "filter",
                  "reduce",
                  "find"
                ],
                "answer": 2
              }
            ]
          },
          {
            "key": "js-slugify",
            "title": "3.2 字符串清洗 slugify",
            "description": "把文章标题转换成 URL slug：转小写、去首尾空格、删除标点、把空白折叠成连字符。实现 slugify。",
            "code": "export function slugify(input: string): string {\n  // TODO: 清洗字符串并生成 URL 友好的 slug\n  return input;\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { slugify } from './lesson';\n\ndescribe('slugify', () => {\n  test('处理大小写、标点和多余空格', () => {\n    expect(slugify('  Hello, World!  ')).toBe('hello-world');\n    expect(slugify('React 19 + Vite')).toBe('react-19-vite');\n  });\n});\n",
            "tips": [
              "先 normalize 再处理重音字符，URL 更干净",
              "多个空白、下划线和连字符应折叠成一个连字符",
              "最后一定要去掉首尾连字符"
            ],
            "quiz": [
              {
                "question": "slug 中通常使用什么分隔单词？",
                "options": [
                  "空格",
                  "连字符",
                  "斜杠",
                  "冒号"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "js-counter-closure",
            "title": "3.3 闭包与计数器",
            "description": "闭包让函数记住创建时的状态。实现 createCounter，返回 increment、decrement 和 value，多个计数器之间互不影响。",
            "code": "export interface Counter {\n  increment: () => number;\n  decrement: () => number;\n  value: () => number;\n}\n\nexport function createCounter(start = 0): Counter {\n  // TODO: 用闭包保存计数状态\n  return {\n    increment: () => 0,\n    decrement: () => 0,\n    value: () => 0,\n  };\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { createCounter } from './lesson';\n\ndescribe('createCounter', () => {\n  test('递增、递减并读取当前值', () => {\n    const counter = createCounter(3);\n    expect(counter.value()).toBe(3);\n    expect(counter.increment()).toBe(4);\n    expect(counter.decrement()).toBe(3);\n  });\n});\n",
            "tips": [
              "闭包保存的变量不会挂到全局，也不会被外部直接改写",
              "每次调用 createCounter 都会创建一份独立状态",
              "返回对象的方法共享同一个 count 变量"
            ],
            "quiz": [
              {
                "question": "闭包的核心能力是？",
                "options": [
                  "自动缓存 DOM",
                  "函数记住并访问外部作用域变量",
                  "把函数变成类",
                  "阻止所有错误"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "js-immutable-todo",
            "title": "3.4 不可变数据更新",
            "description": "React 和状态管理都依赖不可变更新。实现 updateTodo，根据 id 修改一条待办，返回新数组，且不修改原对象。",
            "code": "export interface Todo {\n  id: number;\n  text: string;\n  done: boolean;\n}\n\nexport function updateTodo(todos: Todo[], id: number, patch: Partial<Todo>): Todo[] {\n  // TODO: 返回更新后的新数组，不修改原数组与原对象\n  return todos;\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { updateTodo } from './lesson';\n\ndescribe('updateTodo', () => {\n  test('只更新目标项并返回新数组', () => {\n    const todos = [\n      { id: 1, text: '写测试', done: false },\n      { id: 2, text: '写实现', done: false },\n    ];\n    const next = updateTodo(todos, 1, { done: true });\n    expect(next).not.toBe(todos);\n    expect(next[0]).toEqual({ id: 1, text: '写测试', done: true });\n    expect(next[1]).toBe(todos[1]);\n  });\n});\n",
            "tips": [
              "map + 展开运算符合并 patch，是 React 状态更新的常见写法",
              "不要直接改 todo.done，否则 React 可能不会重新渲染",
              "未命中的元素可以保持引用不变，减少无意义渲染"
            ],
            "quiz": [
              {
                "question": "不可变更新的含义是？",
                "options": [
                  "永远不修改任何变量",
                  "创建新对象/数组，不修改原值",
                  "只使用 const",
                  "禁止使用对象"
                ],
                "answer": 1
              }
            ]
          }
        ],
        "category": "foundation"
      },
      {
        "key": "javascript-advanced",
        "title": "第四章：JavaScript 进阶",
        "description": "事件、并发、迭代器与错误处理，写出能应对真实业务复杂度的 JavaScript。",
        "lessons": [
          {
            "key": "js-event-emitter",
            "title": "4.1 事件订阅与退订",
            "description": "组件通信、埋点和状态管理都离不开事件模型。实现 createEmitter，支持 on、off、emit，并让 on 返回一个退订函数。",
            "code": "export type Listener = (payload?: unknown) => void;\n\nexport interface Emitter {\n  on: (event: string, listener: Listener) => () => void;\n  off: (event: string, listener: Listener) => void;\n  emit: (event: string, payload?: unknown) => void;\n}\n\nexport function createEmitter(): Emitter {\n  // TODO: 用 Map<string, Set<Listener>> 保存监听器\n  return {\n    on: () => () => undefined,\n    off: () => undefined,\n    emit: () => undefined,\n  };\n}\n",
            "grader": "import { describe, expect, test, vi } from 'vitest';\nimport { createEmitter } from './lesson';\n\ndescribe('createEmitter', () => {\n  test('订阅后能收到事件，退订后不再收到', () => {\n    const emitter = createEmitter();\n    const listener = vi.fn();\n    const unsubscribe = emitter.on('save', listener);\n    emitter.emit('save', { id: 1 });\n    expect(listener).toHaveBeenCalledWith({ id: 1 });\n    unsubscribe();\n    emitter.emit('save', { id: 2 });\n    expect(listener).toHaveBeenCalledTimes(1);\n  });\n});\n",
            "tips": [
              "用 Set 保存监听器可以天然去重，也方便删除",
              "on 返回退订函数，组件卸载时调用，避免内存泄漏",
              "emit 时要复制一份监听器列表，防止回调中退订导致遍历异常"
            ],
            "quiz": [
              {
                "question": "事件订阅最常见的清理时机是？",
                "options": [
                  "页面首次渲染",
                  "组件卸载",
                  "每次点击",
                  "浏览器关闭"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "js-map-limit",
            "title": "4.2 并发控制 mapLimit",
            "description": "一次性发起 100 个请求会压垮浏览器和后端。实现 mapLimit，把任务并发限制在 limit 内，同时保持结果顺序。",
            "code": "export async function mapLimit<T, R>(\n  items: T[],\n  limit: number,\n  worker: (item: T) => Promise<R>,\n): Promise<R[]> {\n  // TODO: 控制并发数，结果顺序必须与 items 一致\n  return Promise.all(items.map(worker));\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { mapLimit } from './lesson';\n\nconst sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));\n\ndescribe('mapLimit', () => {\n  test('限制并发且保持结果顺序', async () => {\n    let active = 0;\n    let maxActive = 0;\n    const result = await mapLimit([1, 2, 3, 4], 2, async (item) => {\n      active += 1;\n      maxActive = Math.max(maxActive, active);\n      await sleep(10);\n      active -= 1;\n      return item * 2;\n    });\n    expect(result).toEqual([2, 4, 6, 8]);\n    expect(maxActive).toBeLessThanOrEqual(2);\n  });\n});\n",
            "tips": [
              "结果数组预先分配，按原下标写入，顺序就不会乱",
              "用 cursor 让完成的任务自动领取下一个，而不是一次性启动全部",
              "limit 要同时处理 0、负数或大于数组长度的情况"
            ],
            "quiz": [
              {
                "question": "mapLimit 与 Promise.all 的关键区别是？",
                "options": [
                  "不支持异步",
                  "限制同时运行的任务数",
                  "结果会排序",
                  "只能处理数字"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "js-generator-range",
            "title": "4.3 生成器与 range",
            "description": "生成器可以按需产出序列，适合分页、流式处理和自定义迭代。实现 range(start, end, step)，支持正负步长。",
            "code": "export function* range(start: number, end: number, step = 1): Generator<number> {\n  // TODO: 按 step 产出 [start, end) 的数字\n  return;\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { range } from './lesson';\n\ndescribe('range', () => {\n  test('按正步长产出左闭右开区间', () => {\n    expect([...range(1, 6, 2)]).toEqual([1, 3, 5]);\n  });\n});\n",
            "tips": [
              "生成器用 yield 逐个产出值，不会一次性分配整个数组",
              "正步长和负步长的循环条件不同，不能共用 value < end",
              "step 为 0 会导致死循环，应该显式抛错"
            ],
            "quiz": [
              {
                "question": "生成器函数在 function 后面的星号表示？",
                "options": [
                  "乘法",
                  "生成器函数",
                  "异步函数",
                  "私有函数"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "js-safe-json",
            "title": "4.4 安全解析 JSON",
            "description": "来自接口、缓存或 localStorage 的 JSON 可能损坏。实现 safeJsonParse，返回成功/失败的可辨识结果，而不是把异常抛给调用方。",
            "code": "export type ParseResult<T> =\n  | { ok: true; value: T }\n  | { ok: false; error: string };\n\nexport function safeJsonParse<T>(input: string): ParseResult<T> {\n  // TODO: 捕获 JSON.parse 异常并返回结果对象\n  return { ok: true, value: JSON.parse(input) as T };\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { safeJsonParse } from './lesson';\n\ndescribe('safeJsonParse', () => {\n  test('合法 JSON 返回 ok: true', () => {\n    const result = safeJsonParse<{ name: string }>('{\"name\":\"TestLab\"}');\n    expect(result.ok).toBe(true);\n    if (result.ok) expect(result.value.name).toBe('TestLab');\n  });\n});\n",
            "tips": [
              "可辨识联合让调用方必须检查 ok 才能访问 value",
              "不要把 JSON.parse 的异常直接抛给 UI 层",
              "错误信息可以展示给开发者，但不要泄漏敏感内容"
            ],
            "quiz": [
              {
                "question": "可辨识联合通常靠哪个字段区分分支？",
                "options": [
                  "id",
                  "ok",
                  "length",
                  "type 只能是 string"
                ],
                "answer": 1
              }
            ]
          }
        ],
        "category": "foundation"
      },
      {
        "key": "typescript-foundations",
        "title": "第五章：TypeScript 类型系统",
        "description": "用联合类型、泛型、工具类型和可辨识联合，把运行时错误提前到编辑器里。",
        "lessons": [
          {
            "key": "ts-union-narrow",
            "title": "5.1 联合类型与类型收窄",
            "description": "接口字段经常是 string | number | boolean | null。实现 formatValue，用类型收窄把每种值转换成适合展示的中文文本。",
            "code": "export function formatValue(value: string | number | boolean | null): string {\n  // TODO: null -> 空；boolean -> 是/否；其余转字符串\n  return String(value);\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { formatValue } from './lesson';\n\ndescribe('formatValue', () => {\n  test('处理 null、布尔值、数字和字符串', () => {\n    expect(formatValue(null)).toBe('空');\n    expect(formatValue(true)).toBe('是');\n    expect(formatValue(false)).toBe('否');\n    expect(formatValue(42)).toBe('42');\n    expect(formatValue('TestLab')).toBe('TestLab');\n  });\n});\n",
            "tips": [
              "typeof 可以收窄 string/number/boolean，null 需要单独判断",
              "不要用 if (!value) 判断 null，否则 0 和空字符串也会被当成空",
              "返回值类型明确后，调用方不需要再猜格式"
            ],
            "quiz": [
              {
                "question": "typeof null 的结果是？",
                "options": [
                  "null",
                  "undefined",
                  "object",
                  "boolean"
                ],
                "answer": 2
              }
            ]
          },
          {
            "key": "ts-generic-unique",
            "title": "5.2 泛型去重 uniqueBy",
            "description": "同一个泛型函数要能处理用户、订单、课程等不同对象。实现 uniqueBy，根据 key 函数去重，并保留第一次出现的元素。",
            "code": "export function uniqueBy<T>(items: T[], getKey: (item: T) => string): T[] {\n  // TODO: 用 Set 记录已出现的 key\n  return items;\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { uniqueBy } from './lesson';\n\ndescribe('uniqueBy', () => {\n  test('按 id 去重并保留第一个元素', () => {\n    const users = [\n      { id: 'a', name: 'Alice' },\n      { id: 'b', name: 'Bob' },\n      { id: 'a', name: 'Alice 2' },\n    ];\n    const result = uniqueBy(users, (user) => user.id);\n    expect(result.map((user) => user.name)).toEqual(['Alice', 'Bob']);\n  });\n});\n",
            "tips": [
              "泛型 T 让函数不依赖具体对象结构，key 函数负责提取唯一标识",
              "Set 的查找是 O(1)，比每次 some/includes 更适合大列表",
              "保留第一次出现的元素，符合大多数列表去重预期"
            ],
            "quiz": [
              {
                "question": "泛型 T 的主要作用是？",
                "options": [
                  "让代码运行更快",
                  "让函数适配多种具体类型",
                  "自动生成测试",
                  "替代 interface"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "ts-merge-config",
            "title": "5.3 Partial 与配置合并",
            "description": "配置对象通常有默认值，调用方只覆盖一部分字段。实现 mergeConfig，用 Partial<T> 表达可选覆盖，并返回完整配置。",
            "code": "export function mergeConfig<T extends Record<string, unknown>>(\n  defaults: T,\n  overrides: Partial<T>,\n): T {\n  // TODO: 返回合并后的新对象\n  return defaults;\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { mergeConfig } from './lesson';\n\ndescribe('mergeConfig', () => {\n  test('只覆盖传入的字段，其余保留默认值', () => {\n    const defaults = { theme: 'light', pageSize: 20, debug: false };\n    const config = mergeConfig(defaults, { pageSize: 50 });\n    expect(config).toEqual({ theme: 'light', pageSize: 50, debug: false });\n    expect(defaults.pageSize).toBe(20);\n  });\n});\n",
            "tips": [
              "Partial<T> 把 T 的所有字段变成可选，适合表达补丁对象",
              "展开合并是浅合并，嵌套对象需要额外处理",
              "不要修改 defaults，配置对象可能被多个模块共享"
            ],
            "quiz": [
              {
                "question": "Partial<T> 会把 T 的字段变成？",
                "options": [
                  "只读",
                  "必填",
                  "可选",
                  "全部删除"
                ],
                "answer": 2
              }
            ]
          },
          {
            "key": "ts-discriminated-response",
            "title": "5.4 可辨识联合与响应解包",
            "description": "接口响应通常是成功或失败二选一。实现 unwrapResponse，成功时返回 data，失败时抛出带业务错误的 Error。",
            "code": "export type ApiResponse<T> =\n  | { ok: true; data: T }\n  | { ok: false; error: string };\n\nexport function unwrapResponse<T>(response: ApiResponse<T>): T {\n  // TODO: 成功返回 data，失败抛错\n  throw new Error('TODO');\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { unwrapResponse } from './lesson';\n\ndescribe('unwrapResponse', () => {\n  test('成功响应返回 data', () => {\n    const data = unwrapResponse({ ok: true, data: { id: 1 } });\n    expect(data).toEqual({ id: 1 });\n  });\n\n  test('失败响应抛出业务错误', () => {\n    expect(() => unwrapResponse({ ok: false, error: '无权限' })).toThrow('无权限');\n  });\n});\n",
            "tips": [
              "ok 是判别字段，TypeScript 能据此自动收窄 data/error 分支",
              "错误分支不要返回 undefined 让调用方猜，抛出明确错误更好",
              "API 层统一解包，页面层只处理成功数据和用户提示"
            ],
            "quiz": [
              {
                "question": "可辨识联合能够自动收窄，依赖什么？",
                "options": [
                  "字段数量",
                  "共同的判别字段",
                  "注释",
                  "文件名"
                ],
                "answer": 1
              }
            ]
          }
        ],
        "category": "foundation"
      },
      {
        "key": "browser-network",
        "title": "第六章：浏览器与网络",
        "description": "URL、fetch、存储与事件委托，是前端和真实浏览器、后端接口打交道的基础。",
        "lessons": [
          {
            "key": "browser-query-string",
            "title": "6.1 URL 与查询参数",
            "description": "搜索、分页和筛选都要拼查询参数。实现 buildQuery，自动编码、跳过 undefined，并生成以 ? 开头的字符串。",
            "code": "export function buildQuery(params: Record<string, string | number | boolean | undefined>): string {\n  // TODO: 用 URLSearchParams 生成查询串\n  return '';\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { buildQuery } from './lesson';\n\ndescribe('buildQuery', () => {\n  test('编码参数并跳过 undefined', () => {\n    const query = buildQuery({ q: '前端 测试', page: 2, empty: undefined, debug: false });\n    expect(query).toContain('q=%E5%89%8D%E7%AB%AF+%E6%B5%8B%E8%AF%95');\n    expect(query).toContain('page=2');\n    expect(query).toContain('debug=false');\n    expect(query).not.toContain('empty');\n  });\n});\n",
            "tips": [
              "URLSearchParams 会自动处理空格、中文和特殊字符编码",
              "undefined 表示“没有这个筛选条件”，不应该出现在 URL 里",
              "布尔值要显式转成字符串，避免拼出 debug=undefined"
            ],
            "quiz": [
              {
                "question": "浏览器里最适合安全拼接查询参数的 API 是？",
                "options": [
                  "字符串加号",
                  "URLSearchParams",
                  "JSON.stringify",
                  "eval"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "browser-fetch-json",
            "title": "6.2 fetch 与错误处理",
            "description": "fetch 只在网络失败时 reject，HTTP 500 仍然会 resolve。实现 fetchJson，检查 response.ok 并把非 2xx 转成可读错误。",
            "code": "export interface FetchLike {\n  (url: string): Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;\n}\n\nexport async function fetchJson<T>(url: string, fetchImpl: FetchLike = fetch as unknown as FetchLike): Promise<T> {\n  // TODO: 检查 ok，失败时抛出 HTTP 状态错误\n  return (await fetchImpl(url)).json() as Promise<T>;\n}\n",
            "grader": "import { describe, expect, test, vi } from 'vitest';\nimport { fetchJson } from './lesson';\n\ndescribe('fetchJson', () => {\n  test('成功时返回解析后的 JSON', async () => {\n    const fakeFetch = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ name: 'TestLab' }) }));\n    await expect(fetchJson('/api/profile', fakeFetch)).resolves.toEqual({ name: 'TestLab' });\n  });\n\n  test('HTTP 错误必须抛出异常', async () => {\n    const fakeFetch = vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) }));\n    await expect(fetchJson('/api/profile', fakeFetch)).rejects.toThrow('500');\n  });\n});\n",
            "tips": [
              "fetch 不会因为 4xx/5xx 自动 reject，必须自己检查 response.ok",
              "把 HTTP 错误和网络错误分开提示，排查会快很多",
              "调用方只需要拿到 T，不应该重复写 json 解析逻辑"
            ],
            "quiz": [
              {
                "question": "fetch 收到 500 响应时默认会？",
                "options": [
                  "抛出异常",
                  "正常 resolve",
                  "返回 null",
                  "自动重试"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "browser-storage",
            "title": "6.3 本地存储封装",
            "description": "localStorage 只能存字符串，还可能遇到损坏 JSON。实现 createStorage，带命名空间、JSON 序列化和安全读取。",
            "environment": "jsdom",
            "code": "export interface StorageApi {\n  get: <T>(key: string) => T | null;\n  set: (key: string, value: unknown) => void;\n  remove: (key: string) => void;\n}\n\nexport function createStorage(prefix = 'app'): StorageApi {\n  // TODO: 用 localStorage 实现带前缀的安全存储\n  return {\n    get: () => null,\n    set: () => undefined,\n    remove: () => undefined,\n  };\n}\n",
            "grader": "import { describe, expect, test, beforeEach } from 'vitest';\nimport { createStorage } from './lesson';\n\ndescribe('createStorage', () => {\n  beforeEach(() => localStorage.clear());\n\n  test('按命名空间读写 JSON', () => {\n    const storage = createStorage('testlab');\n    storage.set('profile', { name: 'Ada' });\n    expect(localStorage.getItem('testlab:profile')).toBe('{\"name\":\"Ada\"}');\n    expect(storage.get<{ name: string }>('profile')).toEqual({ name: 'Ada' });\n    storage.remove('profile');\n    expect(storage.get('profile')).toBeNull();\n  });\n});\n",
            "tips": [
              "加前缀可以避免同一个域名下多个应用互相覆盖 key",
              "读取时捕获 JSON 解析异常，坏数据不应该白屏",
              "localStorage 只适合少量、非敏感数据，不要存 token 等机密信息"
            ],
            "quiz": [
              {
                "question": "localStorage 存储的值类型是？",
                "options": [
                  "任意对象",
                  "字符串",
                  "二进制",
                  "数字"
                ],
                "answer": 1
              }
            ],
            "preview": "const storage = lesson.createStorage('demo');\nstorage.set('profile', { name: 'Ada' });\nconsole.log(JSON.stringify({\n  value: storage.get('profile'),\n  raw: localStorage.getItem('demo:profile'),\n}));",
            "previewKind": "jsdom"
          },
          {
            "key": "browser-event-delegate",
            "title": "6.4 事件委托",
            "description": "列表有一百个按钮时，不必绑一百个监听器。实现 delegate，在根节点监听一次，通过 closest 找到目标元素。",
            "environment": "jsdom",
            "code": "export function delegate(\n  root: HTMLElement,\n  selector: string,\n  type: keyof HTMLElementEventMap,\n  handler: (element: HTMLElement) => void,\n): () => void {\n  // TODO: 在 root 上监听，委托给匹配 selector 的子元素\n  return () => undefined;\n}\n",
            "grader": "import { describe, expect, test, vi } from 'vitest';\nimport { delegate } from './lesson';\n\ndescribe('delegate', () => {\n  test('点击子元素也能触发委托回调', () => {\n    document.body.innerHTML = '<div id=\"root\"><button data-action=\"save\"><span>保存</span></button></div>';\n    const root = document.querySelector('#root') as HTMLElement;\n    const handler = vi.fn();\n    const stop = delegate(root, '[data-action=\"save\"]', 'click', handler);\n    (root.querySelector('span') as HTMLElement).click();\n    expect(handler).toHaveBeenCalledTimes(1);\n    expect(handler.mock.calls[0][0].getAttribute('data-action')).toBe('save');\n    stop();\n  });\n});\n",
            "tips": [
              "事件冒泡让父节点可以统一处理子节点事件",
              "closest 会从实际点击的元素向上找，点到按钮里的图标也能命中",
              "组件卸载时调用返回的清理函数，避免重复监听"
            ],
            "quiz": [
              {
                "question": "事件委托依赖浏览器的哪个机制？",
                "options": [
                  "事件冒泡",
                  "CSS 动画",
                  "localStorage",
                  "HTTP 缓存"
                ],
                "answer": 0
              }
            ],
            "preview": "const root = document.createElement('div');\nroot.innerHTML = '<button data-id=\"42\">删除</button>';\nconst hits: string[] = [];\nconst off = lesson.delegate(root, 'button', 'click', (element) => hits.push(element.getAttribute('data-id') || ''));\nroot.querySelector('button').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));\noff();\nconsole.log(JSON.stringify({ hits }));",
            "previewKind": "jsdom"
          }
        ],
        "category": "foundation"
      },
      {
        "key": "react-foundations",
        "title": "第七章：React 开发基础",
        "description": "从组件、状态、受控表单到列表渲染，建立 React 应用最核心的心智模型。",
        "lessons": [
          {
            "key": "react-badge-props",
            "title": "7.1 组件与 props",
            "description": "组件把 UI 拆成可复用的函数。实现 Badge，接收 tone 和 children，输出带语义类名与 data 属性的标签。",
            "environment": "jsdom",
            "code": "import type { FC, ReactNode } from 'react';\n\nexport type BadgeTone = 'success' | 'warning' | 'danger';\n\nexport const Badge: FC<{ tone?: BadgeTone; children: ReactNode }> = ({ children }) => {\n  // TODO: 渲染带 badge badge-{tone} 类名和 data-tone 的 span\n  return <span>{children}</span>;\n};\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { render, screen } from '@testing-library/react';\nimport { Badge } from './lesson';\n\ndescribe('Badge', () => {\n  test('渲染默认 tone 与文本', () => {\n    render(<Badge>稳定</Badge>);\n    const badge = screen.getByText('稳定');\n    expect(badge.className).toContain('badge-success');\n    expect(badge.getAttribute('data-tone')).toBe('success');\n  });\n});\n",
            "tips": [
              "props 是组件的输入，children 表示标签包裹的内容",
              "给 tone 提供默认值，调用方不传也能得到合理样式",
              "样式类名和 data 属性都可以作为测试与样式系统的稳定接口"
            ],
            "quiz": [
              {
                "question": "React 组件接收的属性对象通常叫什么？",
                "options": [
                  "state",
                  "props",
                  "context",
                  "ref"
                ],
                "answer": 1
              }
            ],
            "preview": "const { Badge } = lesson;\nconsole.log(renderToStaticMarkup(<Badge tone=\"success\">已通过</Badge>));",
            "previewKind": "jsdom"
          },
          {
            "key": "react-toggle-state",
            "title": "7.2 状态与事件",
            "description": "状态驱动 UI，而不是直接改 DOM。实现 Toggle，用 useState 保存开关状态，并通过 aria-pressed 暴露给辅助技术。",
            "environment": "jsdom",
            "code": "import { useState, type FC } from 'react';\n\nexport const Toggle: FC<{ label: string }> = ({ label }) => {\n  const [, setOn] = useState(false);\n  // TODO: 渲染按钮，显示开启/关闭状态，点击切换\n  return <button type=\"button\">{label}</button>;\n};\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { render, screen, fireEvent } from '@testing-library/react';\nimport { Toggle } from './lesson';\n\ndescribe('Toggle', () => {\n  test('点击后状态切换并更新 aria-pressed', () => {\n    render(<Toggle label=\"通知\" />);\n    const button = screen.getByRole('button', { name: /通知/ });\n    expect(button.getAttribute('aria-pressed')).toBe('false');\n    fireEvent.click(button);\n    expect(button.getAttribute('aria-pressed')).toBe('true');\n    expect(button.textContent).toContain('开');\n  });\n});\n",
            "tips": [
              "状态更新函数可以接收旧值，避免闭包拿到过期状态",
              "aria-pressed 让屏幕阅读器知道这是一个可切换按钮",
              "测试用户可见结果，不要断言组件内部的 state 变量"
            ],
            "quiz": [
              {
                "question": "React 中触发重新渲染通常靠？",
                "options": [
                  "直接改 DOM",
                  "更新 state",
                  "修改全局变量",
                  "刷新页面"
                ],
                "answer": 1
              }
            ],
            "preview": "const { Toggle } = lesson;\nconsole.log(renderToStaticMarkup(<Toggle label=\"通知\" />));",
            "previewKind": "jsdom"
          },
          {
            "key": "react-search-form",
            "title": "7.3 受控表单",
            "description": "受控输入的值来自 state，用户输入通过 onChange 写回。实现 SearchBox，提交时把去掉首尾空格的关键词交给 onSearch。",
            "environment": "jsdom",
            "code": "import { useState, type FC } from 'react';\n\nexport const SearchBox: FC<{ onSearch: (value: string) => void }> = ({ onSearch }) => {\n  const [value, setValue] = useState('');\n  // TODO: 绑定受控 input，提交表单时调用 onSearch(value.trim())\n  return <form><input value={value} onChange={(event) => setValue(event.target.value)} /></form>;\n};\n",
            "grader": "import { describe, expect, test, vi } from 'vitest';\nimport { render, screen, fireEvent } from '@testing-library/react';\nimport { SearchBox } from './lesson';\n\ndescribe('SearchBox', () => {\n  test('输入并提交时回传去空格的关键词', () => {\n    const onSearch = vi.fn();\n    render(<SearchBox onSearch={onSearch} />);\n    const input = screen.getByRole('textbox', { name: '搜索课程' });\n    fireEvent.change(input, { target: { value: '  React  ' } });\n    fireEvent.click(screen.getByRole('button', { name: '搜索' }));\n    expect(onSearch).toHaveBeenCalledWith('React');\n  });\n});\n",
            "tips": [
              "受控组件：value 来自 state，onChange 负责把新值写回",
              "表单提交要 preventDefault，否则浏览器会刷新页面",
              "搜索前 trim，避免用户误输入空格导致空结果"
            ],
            "quiz": [
              {
                "question": "受控 input 的 value 应该来自？",
                "options": [
                  "DOM 自身",
                  "组件 state 或 props",
                  "随机数",
                  "URL 自动生成"
                ],
                "answer": 1
              }
            ],
            "preview": "const { SearchBox } = lesson;\nconsole.log(renderToStaticMarkup(<SearchBox onSearch={() => undefined} />));",
            "previewKind": "jsdom"
          },
          {
            "key": "react-todo-list",
            "title": "7.4 列表与条件渲染",
            "description": "列表渲染需要稳定的 key，空状态需要单独处理。实现 TodoList，有数据时渲染列表，没有数据时显示“暂无任务”。",
            "environment": "jsdom",
            "code": "import type { FC } from 'react';\n\nexport interface Todo {\n  id: string;\n  text: string;\n  done: boolean;\n}\n\nexport const TodoList: FC<{ todos: Todo[] }> = ({ todos }) => {\n  // TODO: 空数组显示“暂无任务”，否则渲染带 key 的列表\n  return null;\n};\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { render, screen } from '@testing-library/react';\nimport { TodoList } from './lesson';\n\ndescribe('TodoList', () => {\n  test('渲染任务列表并保留完成状态', () => {\n    render(\n      <TodoList\n        todos={[\n          { id: '1', text: '写测试', done: false },\n          { id: '2', text: '写实现', done: true },\n        ]}\n      />,\n    );\n    expect(screen.getByText('写测试')).toBeTruthy();\n    expect(screen.getByText('写实现').getAttribute('data-done')).toBe('true');\n  });\n\n  test('空列表显示空状态', () => {\n    render(<TodoList todos={[]} />);\n    expect(screen.getByText('暂无任务')).toBeTruthy();\n  });\n});\n",
            "tips": [
              "key 应该使用数据里的稳定 id，不要用数组下标",
              "空状态是产品体验的一部分，不要只渲染空白",
              "列表项上的 data 属性可以同时服务样式和测试"
            ],
            "quiz": [
              {
                "question": "React 列表 key 最推荐使用？",
                "options": [
                  "数组下标",
                  "稳定且唯一的数据 id",
                  "随机数",
                  "组件名"
                ],
                "answer": 1
              }
            ],
            "preview": "const { TodoList } = lesson;\nconsole.log(renderToStaticMarkup(<TodoList todos={[\n  { id: '1', text: '写作业', done: false },\n  { id: '2', text: '跑步', done: true },\n]} />));",
            "previewKind": "jsdom"
          }
        ],
        "category": "foundation"
      },
      {
        "key": "frontend-engineering",
        "title": "第八章：前端工程化与性能",
        "description": "环境配置、防抖节流与请求缓存，决定前端代码能否稳定上线并保持流畅。",
        "lessons": [
          {
            "key": "eng-api-base",
            "title": "8.1 环境变量与 API 地址",
            "description": "开发、预览和生产环境的 API 地址不同。实现 resolveApiBase，优先读取 VITE_API_BASE，去掉末尾斜杠，缺省回退到 /api。",
            "code": "export function resolveApiBase(env: Record<string, string | undefined>): string {\n  // TODO: 读取 VITE_API_BASE，去掉末尾斜杠，缺省 /api\n  return '';\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { resolveApiBase } from './lesson';\n\ndescribe('resolveApiBase', () => {\n  test('读取环境变量并去掉末尾斜杠', () => {\n    expect(resolveApiBase({ VITE_API_BASE: 'https://api.testlab.dev/' })).toBe('https://api.testlab.dev');\n    expect(resolveApiBase({})).toBe('/api');\n  });\n});\n",
            "tips": [
              "Vite 只会把 VITE_ 前缀的变量注入客户端代码",
              "统一去掉末尾斜杠，拼接口时不会出现 //users",
              "环境变量缺失时要有安全的默认值，不能让页面直接崩溃"
            ],
            "quiz": [
              {
                "question": "Vite 默认会暴露给客户端的环境变量前缀是？",
                "options": [
                  "APP_",
                  "VITE_",
                  "PUBLIC_",
                  "NEXT_"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "eng-debounce",
            "title": "8.2 防抖 debounce",
            "description": "搜索框每输入一个字符就请求一次会浪费资源。实现 debounce，在最后一次调用后等待 wait 毫秒再执行。",
            "code": "export function debounce<T extends (...args: any[]) => void>(\n  fn: T,\n  wait: number,\n): (...args: Parameters<T>) => void {\n  // TODO: 重置计时器，只在停止调用 wait 毫秒后执行\n  return fn;\n}\n",
            "grader": "import { describe, expect, test, vi, afterEach } from 'vitest';\nimport { debounce } from './lesson';\n\ndescribe('debounce', () => {\n  afterEach(() => vi.useRealTimers());\n\n  test('连续调用只在最后一次后执行', () => {\n    vi.useFakeTimers();\n    const fn = vi.fn();\n    const debounced = debounce(fn, 100);\n    debounced('a');\n    debounced('b');\n    vi.advanceTimersByTime(99);\n    expect(fn).not.toHaveBeenCalled();\n    vi.advanceTimersByTime(1);\n    expect(fn).toHaveBeenCalledTimes(1);\n    expect(fn).toHaveBeenCalledWith('b');\n  });\n});\n",
            "tips": [
              "debounce 适合搜索联想、窗口 resize 等高频但只需最后一次结果的场景",
              "每次新调用都要 clearTimeout，否则旧定时器会继续执行",
              "返回函数要保留 this/参数语义，泛型可以保证调用方类型安全"
            ],
            "quiz": [
              {
                "question": "debounce 的典型执行时机是？",
                "options": [
                  "每次调用立即执行",
                  "停止调用一段时间后执行一次",
                  "每隔固定时间执行",
                  "只执行第一次"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "eng-throttle",
            "title": "8.3 节流 throttle",
            "description": "滚动、拖拽等持续事件需要固定频率执行。实现 throttle，保证 wait 毫秒内最多执行一次。",
            "code": "export function throttle<T extends (...args: any[]) => void>(\n  fn: T,\n  wait: number,\n): (...args: Parameters<T>) => void {\n  // TODO: 限制单位时间内的执行次数\n  return fn;\n}\n",
            "grader": "import { describe, expect, test, vi, afterEach } from 'vitest';\nimport { throttle } from './lesson';\n\ndescribe('throttle', () => {\n  afterEach(() => vi.useRealTimers());\n\n  test('同一时间窗口内只执行一次', () => {\n    vi.useFakeTimers();\n    vi.setSystemTime(0);\n    const fn = vi.fn();\n    const throttled = throttle(fn, 100);\n    throttled(1);\n    throttled(2);\n    expect(fn).toHaveBeenCalledTimes(1);\n    vi.advanceTimersByTime(100);\n    throttled(3);\n    expect(fn).toHaveBeenCalledTimes(2);\n  });\n});\n",
            "tips": [
              "节流适合滚动、拖拽、鼠标移动等持续事件",
              "leading 模式先执行再计时，交互反馈更及时",
              "如果需要 trailing 保证最后一次也执行，要额外设计定时器"
            ],
            "quiz": [
              {
                "question": "debounce 与 throttle 的核心区别是？",
                "options": [
                  "没有区别",
                  "debounce 等停止后执行，throttle 固定频率执行",
                  "throttle 只能用于点击",
                  "debounce 不能传参数"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "eng-query-cache",
            "title": "8.4 带过期时间的请求缓存",
            "description": "重复请求同一份数据既慢又浪费流量。实现 createQueryCache(ttlMs)，set 后可在 TTL 内读取，过期自动失效。",
            "code": "export interface QueryCache {\n  get: <T>(key: string) => T | undefined;\n  set: (key: string, value: unknown) => void;\n}\n\nexport function createQueryCache(ttlMs: number): QueryCache {\n  // TODO: 用 Map 保存值，并记录过期时间\n  return {\n    get: () => undefined,\n    set: () => undefined,\n  };\n}\n",
            "grader": "import { describe, expect, test, vi, afterEach } from 'vitest';\nimport { createQueryCache } from './lesson';\n\ndescribe('createQueryCache', () => {\n  afterEach(() => vi.useRealTimers());\n\n  test('TTL 内命中，过期后失效', () => {\n    vi.useFakeTimers();\n    vi.setSystemTime(0);\n    const cache = createQueryCache(1000);\n    cache.set('profile', { name: 'Ada' });\n    expect(cache.get<{ name: string }>('profile')).toEqual({ name: 'Ada' });\n    vi.advanceTimersByTime(1001);\n    expect(cache.get('profile')).toBeUndefined();\n  });\n});\n",
            "tips": [
              "缓存 key 要能唯一标识请求参数，否则会串数据",
              "TTL 适合变化不频繁的数据，实时性要求高的接口不要缓存",
              "过期后主动 delete，避免 Map 无限增长"
            ],
            "quiz": [
              {
                "question": "请求缓存最需要关注的风险是？",
                "options": [
                  "颜色不一致",
                  "数据过期或串 key",
                  "字体加载",
                  "按钮尺寸"
                ],
                "answer": 1
              }
            ]
          }
        ],
        "category": "foundation"
      },
      {
        "key": "react-advanced",
        "title": "第九章：React 进阶模式",
        "description": "从自定义 Hook、Effect 清理、Context + Reducer 到错误边界，处理真实 React 应用里的状态与失败。",
        "lessons": [
          {
            "key": "react-debounced-value",
            "title": "9.1 自定义 Hook：useDebouncedValue",
            "description": "把“延迟更新”封装成可复用 Hook。实现 useDebouncedValue，在 delay 毫秒内只有最后一次输入会写入返回值。",
            "environment": "jsdom",
            "code": "import { useEffect, useState } from 'react';\n\nexport function useDebouncedValue<T>(value: T, delay = 300): T {\n  const [debounced, setDebounced] = useState(value);\n  // TODO: value 变化后启动定时器，到期再 setDebounced；卸载或再次变化时清理\n  return debounced;\n}\n",
            "grader": "import { afterEach, describe, expect, test, vi } from 'vitest';\nimport { act, renderHook } from '@testing-library/react';\nimport { useDebouncedValue } from './lesson';\n\ndescribe('useDebouncedValue', () => {\n  afterEach(() => vi.useRealTimers());\n\n  test('延迟到期后才更新值', () => {\n    vi.useFakeTimers();\n    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), {\n      initialProps: { value: 'a' },\n    });\n\n    expect(result.current).toBe('a');\n    rerender({ value: 'ab' });\n    expect(result.current).toBe('a');\n\n    act(() => vi.advanceTimersByTime(299));\n    expect(result.current).toBe('a');\n\n    act(() => vi.advanceTimersByTime(1));\n    expect(result.current).toBe('ab');\n  });\n});\n",
            "tips": [
              "Hook 名称必须以 use 开头，才能被 React 的规则检查识别",
              "Effect 返回清理函数，下一次 effect 或卸载时会先执行它",
              "假定时器测试要包在 act 里，让 React 处理状态更新"
            ],
            "quiz": [
              {
                "question": "useEffect 返回的函数什么时候执行？",
                "options": [
                  "组件首次渲染前",
                  "依赖变化或组件卸载前",
                  "每次 setState 后立即执行",
                  "只在测试中执行"
                ],
                "answer": 1
              }
            ],
            "preview": "const { useDebouncedValue } = lesson;\nfunction Demo() {\n  const value = useDebouncedValue('初始值', 10);\n  return <p>{value}</p>;\n}\nconsole.log(renderToStaticMarkup(<Demo />));",
            "previewKind": "jsdom"
          },
          {
            "key": "react-effect-fetch",
            "title": "9.2 useEffect：请求取消与状态机",
            "description": "异步请求离开页面后仍可能返回。实现 UserCard，用 AbortController 取消过期请求，并区分 loading、ready、error。",
            "environment": "jsdom",
            "code": "import { useEffect, useState, type FC } from 'react';\n\nexport interface UserState {\n  status: 'loading' | 'ready' | 'error';\n  name?: string;\n}\n\nexport const UserCard: FC<{\n  userId: string;\n  load: (id: string, signal: AbortSignal) => Promise<string>;\n}> = ({ userId, load }) => {\n  const [state, setState] = useState<UserState>({ status: 'loading' });\n  // TODO: 请求用户，组件卸载或 userId 变化时 abort 旧请求\n  return <p>{state.status === 'ready' ? state.name : state.status === 'error' ? '加载失败' : '加载中…'}</p>;\n};\n",
            "grader": "import { describe, expect, test, vi } from 'vitest';\nimport { render, screen } from '@testing-library/react';\nimport { UserCard } from './lesson';\n\ndescribe('UserCard', () => {\n  test('加载成功后显示用户名，并传递 userId 与 signal', async () => {\n    const load = vi.fn(async () => 'Ada');\n    render(<UserCard userId=\"u1\" load={load} />);\n\n    expect(screen.getByText('加载中…')).toBeTruthy();\n    expect(await screen.findByText('Ada')).toBeTruthy();\n    expect(load).toHaveBeenCalledTimes(1);\n    expect(load.mock.calls[0][0]).toBe('u1');\n    expect(load.mock.calls[0][1]).toBeInstanceOf(AbortSignal);\n  });\n});\n",
            "tips": [
              "每次 Effect 创建自己的 AbortController，清理函数负责 abort",
              "请求返回后先检查 signal.aborted，避免把过期结果写进新页面",
              "loading / ready / error 是比多个布尔值更不容易出错的状态模型"
            ],
            "quiz": [
              {
                "question": "Effect 清理函数最适合用来做什么？",
                "options": [
                  "修改全局变量",
                  "取消订阅、定时器或请求",
                  "替代所有错误处理",
                  "强制组件刷新"
                ],
                "answer": 1
              }
            ],
            "preview": "const { UserCard } = lesson;\nconsole.log(renderToStaticMarkup(\n  <UserCard userId=\"1\" load={async () => 'Ada'} />,\n));",
            "previewKind": "jsdom"
          },
          {
            "key": "react-context-reducer",
            "title": "9.3 Context + useReducer：购物车",
            "description": "把跨层共享状态收进 Provider。实现 CartProvider 与 useCart，用 reducer 管理加入、移除和清空，并计算总价。",
            "environment": "jsdom",
            "code": "import { createContext, useContext, useReducer, type FC, type ReactNode } from 'react';\n\nexport interface CartItem {\n  id: string;\n  name: string;\n  price: number;\n  qty: number;\n}\n\ntype Action =\n  | { type: 'add'; item: Omit<CartItem, 'qty'> }\n  | { type: 'remove'; id: string }\n  | { type: 'clear' };\n\nexport function cartReducer(state: CartItem[], action: Action): CartItem[] {\n  // TODO: add 已存在时 qty+1；remove 按 id 删除；clear 清空\n  return state;\n}\n\ninterface CartValue {\n  items: CartItem[];\n  total: number;\n  add: (item: Omit<CartItem, 'qty'>) => void;\n  remove: (id: string) => void;\n  clear: () => void;\n}\n\nconst CartContext = createContext<CartValue | null>(null);\n\nexport const CartProvider: FC<{ children: ReactNode }> = ({ children }) => {\n  const [items, dispatch] = useReducer(cartReducer, []);\n  const total = 0;\n  return (\n    <CartContext.Provider\n      value={{\n        items,\n        total,\n        add: (item) => dispatch({ type: 'add', item }),\n        remove: (id) => dispatch({ type: 'remove', id }),\n        clear: () => dispatch({ type: 'clear' }),\n      }}\n    >\n      {children}\n    </CartContext.Provider>\n  );\n};\n\nexport function useCart(): CartValue {\n  const value = useContext(CartContext);\n  if (!value) throw new Error('useCart 必须在 CartProvider 内使用');\n  return value;\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { fireEvent, render, screen } from '@testing-library/react';\nimport { CartProvider, useCart } from './lesson';\n\nconst Probe = () => {\n  const { total, items, add, remove } = useCart();\n  return (\n    <div>\n      <output data-testid=\"total\">{total}</output>\n      <span data-testid=\"count\">{items.reduce((sum, item) => sum + item.qty, 0)}</span>\n      <button onClick={() => add({ id: 'p1', name: '键盘', price: 100 })}>加入键盘</button>\n      <button onClick={() => remove('p1')}>移除键盘</button>\n    </div>\n  );\n};\n\ndescribe('购物车 Context', () => {\n  test('重复加入同一商品会累加数量与总价', () => {\n    render(<CartProvider><Probe /></CartProvider>);\n    fireEvent.click(screen.getByRole('button', { name: '加入键盘' }));\n    expect(screen.getByTestId('total').textContent).toBe('100');\n    fireEvent.click(screen.getByRole('button', { name: '加入键盘' }));\n    expect(screen.getByTestId('total').textContent).toBe('200');\n    expect(screen.getByTestId('count').textContent).toBe('2');\n    fireEvent.click(screen.getByRole('button', { name: '移除键盘' }));\n    expect(screen.getByTestId('total').textContent).toBe('0');\n  });\n});\n",
            "tips": [
              "reducer 只做纯计算，不直接改原数组",
              "Provider 暴露 value 时把 dispatch 包成业务动作，组件不需要知道 action 细节",
              "Context 默认 null，useCart 在 Provider 外使用时立刻报错"
            ],
            "quiz": [
              {
                "question": "useReducer 相比 useState 更适合什么场景？",
                "options": [
                  "只有一个布尔值",
                  "多个相关状态与复杂更新规则",
                  "纯样式计算",
                  "发网络请求"
                ],
                "answer": 1
              }
            ],
            "preview": "const { cartReducer } = lesson;\nlet state = cartReducer([], { type: 'add', item: { id: 'book', name: '书', price: 39 } });\nstate = cartReducer(state, { type: 'add', item: { id: 'book', name: '书', price: 39 } });\nstate = cartReducer(state, { type: 'add', item: { id: 'pen', name: '笔', price: 5 } });\nconsole.log(JSON.stringify(state));",
            "previewKind": "jsdom"
          },
          {
            "key": "react-error-boundary",
            "title": "9.4 错误边界与恢复",
            "description": "渲染阶段抛错会让整棵组件树白屏。实现 ErrorBoundary，展示兜底 UI，并在 resetKey 变化时尝试恢复。",
            "environment": "jsdom",
            "code": "import { Component, type ErrorInfo, type ReactNode } from 'react';\n\ninterface Props {\n  children: ReactNode;\n  fallback: ReactNode;\n  resetKey?: unknown;\n}\n\ninterface State {\n  hasError: boolean;\n}\n\nexport class ErrorBoundary extends Component<Props, State> {\n  state: State = { hasError: false };\n\n  static getDerivedStateFromError(): State {\n    return { hasError: true };\n  }\n\n  componentDidCatch(error: Error, info: ErrorInfo): void {\n    // TODO: 记录错误（error 与 info.componentStack）\n  }\n\n  componentDidUpdate(prevProps: Props): void {\n    // TODO: resetKey 变化时清除错误状态\n  }\n\n  render(): ReactNode {\n    // TODO: hasError 时渲染 fallback\n    return this.props.children;\n  }\n}\n",
            "grader": "import { describe, expect, test, vi } from 'vitest';\nimport { render, screen } from '@testing-library/react';\nimport { ErrorBoundary } from './lesson';\n\nconst Boom = () => {\n  throw new Error('render failed');\n};\n\ndescribe('ErrorBoundary', () => {\n  test('子组件渲染抛错时展示 fallback', () => {\n    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});\n    render(<ErrorBoundary fallback={<p>页面出错了</p>}><Boom /></ErrorBoundary>);\n    expect(screen.getByText('页面出错了')).toBeTruthy();\n    spy.mockRestore();\n  });\n});\n",
            "tips": [
              "错误边界只能捕获渲染、生命周期和子树构造阶段的错误",
              "getDerivedStateFromError 负责切换 UI，componentDidCatch 负责记录日志",
              "resetKey 是受控恢复入口，比在边界内部随意 setState 更可预测"
            ],
            "quiz": [
              {
                "question": "React 错误边界不能捕获哪类错误？",
                "options": [
                  "子组件渲染错误",
                  "生命周期错误",
                  "事件处理函数里的错误",
                  "构造函数错误"
                ],
                "answer": 2
              }
            ],
            "preview": "const { ErrorBoundary } = lesson;\nconst boundary = new ErrorBoundary({ fallback: <p>已捕获</p>, children: null });\nboundary.state = ErrorBoundary.getDerivedStateFromError();\nconsole.log(renderToStaticMarkup(boundary.render()));",
            "previewKind": "jsdom"
          }
        ],
        "category": "foundation"
      },
      {
        "key": "nextjs-architecture",
        "title": "第十章：Next.js 应用与真实运行时",
        "description": "先用可测试的纯函数理解 App Router 的动态路由、searchParams、缓存标签与 metadata，再用真实 next dev + Chromium 完成页面、动态路由、Server Component、Route Handler、Server Actions 与缓存失效。",
        "lessons": [
          {
            "key": "next-route-match",
            "title": "10.1 App Router 动态路由匹配",
            "description": "根据文件路由 pattern 解析 pathname。实现 matchRoute，支持 /blog/[slug] 与 /docs/[...rest] 两种动态段。",
            "code": "export type RouteParams = Record<string, string>;\n\n/**\n * pattern 示例：/blog/[slug]、/docs/[...rest]、/about\n * 匹配成功返回参数对象，失败返回 null。\n */\nexport function matchRoute(pattern: string, pathname: string): RouteParams | null {\n  // TODO: 按 / 分段，处理 [slug] 和 [...rest]\n  return null;\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { matchRoute } from './lesson';\n\ndescribe('matchRoute', () => {\n  test('动态段会提取为参数', () => {\n    expect(matchRoute('/blog/[slug]', '/blog/react')).toEqual({ slug: 'react' });\n  });\n\n  test('缺少动态段或静态段不一致时返回 null', () => {\n    expect(matchRoute('/blog/[slug]', '/blog')).toBeNull();\n    expect(matchRoute('/about', '/blog')).toBeNull();\n    expect(matchRoute('/about', '/about')).toEqual({});\n  });\n});\n",
            "tips": [
              "先把 pattern 与 pathname 都按 / 分段，再逐段比较，逻辑最直观",
              "catch-all 段一旦匹配就消费剩余所有段，不能再要求长度相等",
              "路径参数进入业务前要 decodeURIComponent"
            ],
            "quiz": [
              {
                "question": "App Router 中 `[...slug]` 表示？",
                "options": [
                  "可选动态段",
                  "捕获剩余所有路径段",
                  "静态段",
                  "只匹配数字"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "next-search-params",
            "title": "10.2 searchParams 规范化",
            "description": "URL 参数永远不可信。实现 normalizeSearchParams，把字符串或字符串数组归一为稳定的分页、标签和排序状态。",
            "code": "export interface SearchState {\n  page: number;\n  tag?: string;\n  sort: 'asc' | 'desc';\n}\n\nexport function normalizeSearchParams(\n  input: Record<string, string | string[] | undefined>,\n): SearchState {\n  // TODO: page 默认 1 并限制在 1..100；tag 取首项并 trim；sort 只接受 asc/desc\n  return { page: 1, sort: 'desc' };\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { normalizeSearchParams } from './lesson';\n\ndescribe('normalizeSearchParams', () => {\n  test('读取并清洗分页、标签与排序', () => {\n    expect(normalizeSearchParams({ page: '2', tag: ' react ', sort: 'asc' })).toEqual({\n      page: 2,\n      tag: 'react',\n      sort: 'asc',\n    });\n  });\n\n  test('缺省值稳定', () => {\n    expect(normalizeSearchParams({})).toEqual({ page: 1, sort: 'desc' });\n  });\n});\n",
            "tips": [
              "searchParams 的值可能是 string、string[] 或缺失，先统一读取首项",
              "分页要同时处理 NaN、负数和超大值，不能只做 parseInt",
              "排序字段使用白名单，未知值回退到稳定默认值"
            ],
            "quiz": [
              {
                "question": "服务端组件读取 searchParams 时最应该做什么？",
                "options": [
                  "直接相信用户输入",
                  "归一化并校验后再使用",
                  "全部转成 any",
                  "忽略所有参数"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "next-tag-cache",
            "title": "10.3 缓存标签与失效",
            "description": "增量缓存需要按标签失效。实现 createTaggedCache：相同 key 复用结果，invalidate(tag) 只清除关联条目。",
            "code": "type Loader<T> = () => Promise<T>;\n\nexport function createTaggedCache() {\n  return {\n    async get<T>(key: string, tags: string[], loader: Loader<T>): Promise<T> {\n      // TODO: 命中缓存直接返回；并发请求同一 key 只执行一次 loader\n      return loader();\n    },\n    invalidate(tag: string): void {\n      // TODO: 删除包含该 tag 的缓存\n    },\n    size(): number {\n      return 0;\n    },\n  };\n}\n",
            "grader": "import { describe, expect, test, vi } from 'vitest';\nimport { createTaggedCache } from './lesson';\n\ndescribe('createTaggedCache', () => {\n  test('相同 key 复用结果，按标签失效后重新加载', async () => {\n    const cache = createTaggedCache();\n    const load = vi.fn(async () => ({ title: '文章' }));\n\n    const first = await cache.get('post:1', ['posts'], load);\n    const second = await cache.get('post:1', ['posts'], load);\n    expect(first).toBe(second);\n    expect(load).toHaveBeenCalledTimes(1);\n\n    cache.invalidate('posts');\n    await cache.get('post:1', ['posts'], load);\n    expect(load).toHaveBeenCalledTimes(2);\n  });\n});\n",
            "tips": [
              "缓存 key 要包含资源身份，标签用于批量失效",
              "同一 key 的并发请求要合并，否则缓存还没写入就会重复打后端",
              "失效只删除匹配标签的条目，不要一有变化就清空全部"
            ],
            "quiz": [
              {
                "question": "Next.js 的 revalidateTag 主要解决什么问题？",
                "options": [
                  "路由跳转",
                  "按标签让缓存数据失效",
                  "生成 CSS",
                  "编译 TypeScript"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "next-metadata",
            "title": "10.4 Metadata 生成",
            "description": "页面标题、描述和分享信息应该由数据统一生成。实现 buildMetadata，处理默认值、路径拼接、截断与 noIndex。",
            "code": "export interface PageMetaInput {\n  title: string;\n  description?: string;\n  path?: string;\n  noIndex?: boolean;\n}\n\nexport interface PageMetadata {\n  title: string;\n  description: string;\n  openGraph: { title: string; description: string; url: string };\n  robots: { index: boolean; follow: boolean };\n}\n\nexport function buildMetadata(input: PageMetaInput, site = 'https://example.com'): PageMetadata {\n  // TODO: 补默认标题/描述，拼出规范化 URL，并根据 noIndex 设置 robots\n  return {\n    title: input.title,\n    description: input.description ?? '',\n    openGraph: { title: input.title, description: input.description ?? '', url: site },\n    robots: { index: true, follow: true },\n  };\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { buildMetadata } from './lesson';\n\ndescribe('buildMetadata', () => {\n  test('生成标题、描述与规范化分享 URL', () => {\n    const meta = buildMetadata(\n      { title: ' 前端开发 ', description: '从 HTML 开始', path: '/testing' },\n      'https://example.com/',\n    );\n    expect(meta.title).toBe('前端开发');\n    expect(meta.description).toBe('从 HTML 开始');\n    expect(meta.openGraph.url).toBe('https://example.com/testing');\n    expect(meta.robots.index).toBe(true);\n  });\n\n  test('缺少描述时回退到标题', () => {\n    expect(buildMetadata({ title: '课程' }).description).toBe('课程');\n  });\n});\n",
            "tips": [
              "页面标题为空时要给兜底，避免生成空 title",
              "描述过长会稀释搜索结果，通常截断到 120 字左右",
              "path 可能带或不带前导 /，拼 URL 前统一规范化"
            ],
            "quiz": [
              {
                "question": "Next.js 的 metadata 主要在什么阶段生成？",
                "options": [
                  "浏览器点击时",
                  "服务端渲染/生成页面时",
                  "CSS 加载时",
                  "数据库迁移时"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "next-runtime-page",
            "title": "10.5 真实 App Router 页面",
            "description": "这一节不再用纯函数模拟，而是把 app/page.tsx 放进一次性沙箱，启动真实 next dev，再用 Playwright Chromium 访问页面。完成首页标题与说明文字。",
            "runtime": "next",
            "entry": "app/page.tsx",
            "previewUrl": "/",
            "code": "export default function HomePage() {\n  return (\n    <main>\n      <h1>待实现</h1>\n    </main>\n  );\n}\n",
            "grader": "import { expect, test } from '@playwright/test';\n\ntest('首页展示真实 Next 页面', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('heading', { name: '你好，Next.js' })).toBeVisible();\n  await expect(page.getByText('真实 App Router 页面')).toBeVisible();\n});\n",
            "tips": [
              "这个课时会真实启动 next dev，首次运行需要几秒钟，属于正常现象",
              "app/page.tsx 就是根路由 / 的页面组件，修改后刷新即可看到变化",
              "先保证页面能渲染，再处理交互和样式"
            ],
            "quiz": [
              {
                "question": "App Router 中 app/page.tsx 对应的 URL 是？",
                "options": [
                  "/page",
                  "/app",
                  "/",
                  "/index.html"
                ],
                "answer": 2
              }
            ]
          },
          {
            "key": "next-runtime-dynamic",
            "title": "10.6 真实动态路由",
            "description": "在真实 Next 运行时里实现 app/blog/[slug]/page.tsx，从 params 读取文章 slug 并渲染标题。Next 16 的 params 是 Promise，需要 await。",
            "runtime": "next",
            "entry": "app/blog/[slug]/page.tsx",
            "previewUrl": "/blog/hello-next",
            "code": "export default function BlogPage() {\n  return (\n    <main>\n      <h1>文章</h1>\n    </main>\n  );\n}\n",
            "grader": "import { expect, test } from '@playwright/test';\n\ntest('动态路由读取 slug', async ({ page }) => {\n  await page.goto('/blog/hello-next');\n  await expect(page.getByRole('heading', { name: 'hello-next' })).toBeVisible();\n});\n",
            "tips": [
              "文件名里的 [slug] 是动态段，访问 /blog/hello-next 时 slug 就是 hello-next",
              "Next 16 的 params 是 Promise，直接 params.slug 会拿到 undefined",
              "动态路由要同时验证两个不同 slug，避免把值写死"
            ],
            "quiz": [
              {
                "question": "app/blog/[slug]/page.tsx 中 slug 的来源是？",
                "options": [
                  "CSS 变量",
                  "URL 动态段",
                  "package.json",
                  "环境变量"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "next-runtime-server-data",
            "title": "10.7 Server Component 异步数据",
            "description": "在 Server Component 中异步加载商品列表并渲染。页面在服务端完成数据读取，浏览器只接收最终 HTML；用真实 Next 运行时验证列表内容与顺序。",
            "runtime": "next",
            "entry": "app/products/page.tsx",
            "previewUrl": "/products",
            "code": "async function loadProducts() {\n  await new Promise((resolve) => setTimeout(resolve, 10));\n  return [\n    { id: 1, name: '机械键盘' },\n    { id: 2, name: '人体工学鼠标' },\n    { id: 3, name: '4K 显示器' },\n  ];\n}\n\nexport default async function ProductsPage() {\n  await loadProducts();\n  return (\n    <main>\n      <h1>商品</h1>\n      <ul></ul>\n    </main>\n  );\n}\n",
            "grader": "import { expect, test } from '@playwright/test';\n\ntest('Server Component 渲染商品列表', async ({ page }) => {\n  await page.goto('/products');\n  await expect(page.getByRole('heading', { name: '商品' })).toBeVisible();\n  await expect(page.getByRole('listitem')).toHaveCount(3);\n  await expect(page.getByText('机械键盘')).toBeVisible();\n  await expect(page.getByText('人体工学鼠标')).toBeVisible();\n});\n",
            "tips": [
              "Server Component 可以直接写 async/await，不需要 useEffect",
              "数据读取在服务端完成，浏览器收到的是已经渲染好的 HTML",
              "列表渲染必须给每一项稳定的 key，这里用商品 id"
            ],
            "quiz": [
              {
                "question": "Server Component 读取数据通常发生在？",
                "options": [
                  "浏览器 useEffect 中",
                  "服务端渲染阶段",
                  "CSS 加载阶段",
                  "用户点击按钮后"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "next-runtime-route-handler",
            "title": "10.8 Route Handler API",
            "description": "实现 app/api/health/route.ts 的 GET 处理器，从查询参数读取 name 并返回 JSON。用 Playwright request 直接验证真实 HTTP 响应。",
            "runtime": "next",
            "entry": "app/api/health/route.ts",
            "previewUrl": "/api/health?name=testlab",
            "code": "export async function GET() {\n  return Response.json({ ok: false });\n}\n",
            "grader": "import { expect, test } from '@playwright/test';\n\ntest('Route Handler 返回 JSON', async ({ request }) => {\n  const response = await request.get('/api/health?name=testlab');\n  expect(response.ok()).toBeTruthy();\n  expect(await response.json()).toEqual({ ok: true, message: 'hello testlab' });\n});\n",
            "tips": [
              "Route Handler 放在 app/api/**/route.ts，GET 函数导出的就是 HTTP GET",
              "request.url 是完整 URL，用 new URL 解析查询参数最稳妥",
              "返回 JSON 用 Response.json，浏览器和 Playwright 都能直接解析"
            ],
            "quiz": [
              {
                "question": "App Router 中 Route Handler 的固定文件名是？",
                "options": [
                  "handler.ts",
                  "route.ts",
                  "api.ts",
                  "server.ts"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "next-runtime-server-action",
            "title": "10.9 真实 Server Actions 表单",
            "description": "用 Server Action 处理表单提交：在服务端把任务写入内存列表，再用 revalidatePath 让 /todos 重新渲染。真实 Next 运行时验证点击后的页面结果。",
            "runtime": "next",
            "entry": "app/todos/page.tsx",
            "previewUrl": "/todos",
            "code": "import { revalidatePath } from 'next/cache';\n\nconst todos: string[] = [];\n\nasync function addTodo(formData: FormData) {\n  'use server';\n  const title = String(formData.get('title') ?? '').trim();\n  if (title) {\n    // TODO: 写入 todos，并让 /todos 重新渲染\n  }\n}\n\nexport default function Page() {\n  return (\n    <main>\n      <h1>待办</h1>\n      <form action={addTodo}>\n        <input name=\"title\" aria-label=\"任务\" />\n        <button type=\"submit\">添加</button>\n      </form>\n      <ul>\n        {todos.map((item) => (\n          <li key={item}>{item}</li>\n        ))}\n      </ul>\n    </main>\n  );\n}\n",
            "grader": "import { expect, test } from '@playwright/test';\n\ntest('Server Action 添加任务后刷新列表', async ({ page }) => {\n  await page.goto('/todos');\n  await page.getByLabel('任务').fill('写一个 Server Action');\n  await page.getByRole('button', { name: '添加' }).click();\n  await expect(page.getByRole('listitem')).toHaveText(['写一个 Server Action']);\n});\n",
            "tips": [
              "函数体第一行写 'use server'，这个函数就会变成服务端可调用的 Server Action",
              "Server Action 里可以直接写数据库或文件操作，不需要手写 API 路由",
              "修改数据后调用 revalidatePath，让使用同一路径的页面重新渲染"
            ],
            "quiz": [
              {
                "question": "Server Action 中让 /todos 页面重新渲染，应调用？",
                "options": [
                  "router.refresh()",
                  "revalidatePath(\"/todos\")",
                  "useEffect()",
                  "fetch(\"/todos\")"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "next-runtime-cache-invalidation",
            "title": "10.10 真实缓存失效",
            "description": "用 unstable_cache 缓存一次昂贵计算结果，在 Server Action 中调用 revalidateTag 精确失效；验证普通刷新命中缓存，点击刷新按钮后版本递增。",
            "runtime": "next",
            "entry": "app/cache/page.tsx",
            "previewUrl": "/cache",
            "code": "import { revalidateTag, unstable_cache } from 'next/cache';\n\nlet version = 0;\n\nconst getVersion = unstable_cache(\n  async () => {\n    version += 1;\n    return version;\n  },\n  ['version'],\n  { tags: ['version'] },\n);\n\nasync function refreshVersion() {\n  'use server';\n  // TODO: 让 version 标签失效\n}\n\nexport default async function Page() {\n  const current = await getVersion();\n  return (\n    <main>\n      <h1>缓存版本</h1>\n      <p data-testid=\"version\">{current}</p>\n      <form action={refreshVersion}>\n        <button type=\"submit\">刷新缓存</button>\n      </form>\n    </main>\n  );\n}\n",
            "grader": "import { expect, test } from '@playwright/test';\n\ntest('普通刷新命中缓存，Server Action 后失效', async ({ page }) => {\n  await page.goto('/cache');\n  const first = await page.getByTestId('version').innerText();\n  await page.reload();\n  await expect(page.getByTestId('version')).toHaveText(first);\n  await page.getByRole('button', { name: '刷新缓存' }).click();\n  await expect(page.getByTestId('version')).not.toHaveText(first);\n});\n",
            "tips": [
              "unstable_cache 的第三个参数 tags 用来标记缓存，Server Action 里用 revalidateTag 精确失效",
              "Next 16 的 revalidateTag 需要第二个参数，expire: 0 表示立即失效并刷新当前路由",
              "普通刷新仍然命中缓存，只有标签失效后才重新执行数据函数"
            ],
            "quiz": [
              {
                "question": "要精确让带 version 标签的缓存失效，应调用？",
                "options": [
                  "revalidateTag(\"version\", { expire: 0 })",
                  "revalidatePath(\"/version\")",
                  "router.push(\"/version\")",
                  "cache.delete(\"version\")"
                ],
                "answer": 0
              }
            ]
          }
        ],
        "category": "foundation"
      },
      {
        "key": "state-management",
        "title": "第十一章：状态管理与数据流",
        "description": "从可订阅 Store、选择器、乐观更新到撤销历史，理解状态管理库背后的最小机制。",
        "lessons": [
          {
            "key": "store-subscribe",
            "title": "11.1 可订阅 Store",
            "description": "状态管理库的核心不是魔法，而是 getState / setState / subscribe。实现一个带退订能力的极简 Store。",
            "code": "export interface Store<T> {\n  getState(): T;\n  setState(next: T | ((prev: T) => T)): void;\n  subscribe(listener: (state: T) => void): () => void;\n}\n\nexport function createStore<T>(initial: T): Store<T> {\n  // TODO: 保存当前状态与监听器；setState 后通知所有订阅者\n  return {\n    getState: () => initial,\n    setState: () => {},\n    subscribe: () => () => {},\n  };\n}\n",
            "grader": "import { describe, expect, test, vi } from 'vitest';\nimport { createStore } from './lesson';\n\ndescribe('createStore', () => {\n  test('setState 支持值或更新函数，并通知订阅者', () => {\n    const store = createStore({ count: 0 });\n    const listener = vi.fn();\n    const unsubscribe = store.subscribe(listener);\n\n    store.setState({ count: 1 });\n    expect(store.getState()).toEqual({ count: 1 });\n    expect(listener).toHaveBeenCalledWith({ count: 1 });\n\n    store.setState((prev) => ({ count: prev.count + 1 }));\n    expect(store.getState()).toEqual({ count: 2 });\n    expect(listener).toHaveBeenCalledTimes(2);\n\n    unsubscribe();\n    store.setState({ count: 9 });\n    expect(listener).toHaveBeenCalledTimes(2);\n  });\n});\n",
            "tips": [
              "Store 只负责保存状态和通知，不负责渲染",
              "setState 支持函数式更新，避免异步更新时读到旧状态",
              "subscribe 必须返回退订函数，否则组件卸载后会泄漏监听器"
            ],
            "quiz": [
              {
                "question": "发布订阅模式中，subscribe 通常返回什么？",
                "options": [
                  "最新状态",
                  "退订函数",
                  "Promise",
                  "组件实例"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "store-selector",
            "title": "11.2 选择器与变更通知",
            "description": "组件只关心自己用到的一小段状态。实现 createSelector，只在选中的值变化时通知订阅者。",
            "code": "interface Store<T> {\n  getState(): T;\n  setState(next: T): void;\n  subscribe(listener: (state: T) => void): () => void;\n}\n\nexport function createStore<T>(initial: T): Store<T> {\n  let state = initial;\n  const listeners = new Set<(state: T) => void>();\n  return {\n    getState: () => state,\n    setState(next) {\n      state = next;\n      listeners.forEach((listener) => listener(state));\n    },\n    subscribe(listener) {\n      listeners.add(listener);\n      return () => listeners.delete(listener);\n    },\n  };\n}\n\nexport function createSelector<T, S>(\n  store: Store<T>,\n  selector: (state: T) => S,\n  equals: (a: S, b: S) => boolean = Object.is,\n): { get(): S; subscribe(listener: (value: S) => void): () => void } {\n  // TODO: 只在 selector 结果变化时通知\n  return { get: () => selector(store.getState()), subscribe: () => () => {} };\n}\n",
            "grader": "import { describe, expect, test, vi } from 'vitest';\nimport { createSelector, createStore } from './lesson';\n\ndescribe('createSelector', () => {\n  test('只关心 count 时，name 变化不触发通知', () => {\n    const store = createStore({ count: 0, name: 'a' });\n    const selectCount = createSelector(store, (state) => state.count);\n    const listener = vi.fn();\n    const unsubscribe = selectCount.subscribe(listener);\n\n    store.setState({ count: 0, name: 'b' });\n    expect(listener).not.toHaveBeenCalled();\n\n    store.setState({ count: 1, name: 'b' });\n    expect(listener).toHaveBeenCalledWith(1);\n    expect(selectCount.get()).toBe(1);\n\n    unsubscribe();\n    store.setState({ count: 2, name: 'b' });\n    expect(listener).toHaveBeenCalledTimes(1);\n  });\n});\n",
            "tips": [
              "选择器让组件只订阅需要的切片，减少无效渲染",
              "比较函数默认用 Object.is；返回新对象时要传结构比较",
              "selector 应该是纯函数，不要在 selector 里发请求或改状态"
            ],
            "quiz": [
              {
                "question": "选择器的主要价值是什么？",
                "options": [
                  "让状态变多",
                  "只订阅关心的状态切片",
                  "替代所有组件",
                  "自动发请求"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "optimistic-update",
            "title": "11.3 乐观更新与回滚",
            "description": "先展示操作成功，再等服务端确认；失败则恢复旧状态。实现 optimisticUpdate，把三个阶段交给 onState 观察。",
            "code": "export interface OptimisticResult<T> {\n  state: T;\n  rolledBack: boolean;\n  error?: unknown;\n}\n\nexport async function optimisticUpdate<T>(\n  current: T,\n  optimistic: T,\n  request: () => Promise<T>,\n  onState: (state: T) => void,\n): Promise<OptimisticResult<T>> {\n  // TODO: 先展示 optimistic；成功后展示服务端结果；失败恢复 current\n  return { state: current, rolledBack: false };\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { optimisticUpdate } from './lesson';\n\ndescribe('optimisticUpdate', () => {\n  test('成功后依次展示乐观值与服务端结果', async () => {\n    const states: string[] = [];\n    const result = await optimisticUpdate('旧标题', '新标题', async () => '服务端标题', (state) => {\n      states.push(state);\n    });\n\n    expect(states).toEqual(['新标题', '服务端标题']);\n    expect(result.state).toBe('服务端标题');\n    expect(result.rolledBack).toBe(false);\n  });\n});\n",
            "tips": [
              "乐观更新要同时设计成功与失败路径，不能只考虑 happy path",
              "服务端返回的数据通常比本地猜测更可信，成功后再以服务端为准",
              "回滚时要恢复完整快照，避免只恢复部分字段造成状态撕裂"
            ],
            "quiz": [
              {
                "question": "乐观更新失败后最合理的动作是？",
                "options": [
                  "保持假成功",
                  "回滚到操作前状态并提示",
                  "刷新整个浏览器",
                  "忽略错误"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "undo-history",
            "title": "11.4 撤销与重做历史",
            "description": "编辑器、表单和画布都需要撤销。实现 createHistory，用 past / present / future 管理时间线。",
            "code": "export interface HistoryStore<T> {\n  getState(): T;\n  push(next: T): void;\n  undo(): T;\n  redo(): T;\n  readonly canUndo: boolean;\n  readonly canRedo: boolean;\n}\n\nexport function createHistory<T>(initial: T): HistoryStore<T> {\n  // TODO: 维护 past、present、future；新 push 会清空 redo\n  return {\n    getState: () => initial,\n    push: () => {},\n    undo: () => initial,\n    redo: () => initial,\n    canUndo: false,\n    canRedo: false,\n  };\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { createHistory } from './lesson';\n\ndescribe('createHistory', () => {\n  test('push 后可撤销，撤销后可重做', () => {\n    const history = createHistory('A');\n    history.push('B');\n    history.push('C');\n    expect(history.getState()).toBe('C');\n\n    expect(history.undo()).toBe('B');\n    expect(history.undo()).toBe('A');\n    expect(history.canUndo).toBe(false);\n\n    expect(history.redo()).toBe('B');\n    expect(history.redo()).toBe('C');\n    expect(history.canRedo).toBe(false);\n  });\n});\n",
            "tips": [
              "past、present、future 三段式是撤销/重做最常见的数据结构",
              "撤销后执行新操作，旧的 future 分支必须丢弃",
              "如果历史会无限增长，需要设置上限或做快照压缩"
            ],
            "quiz": [
              {
                "question": "撤销后执行新操作，redo 栈应该？",
                "options": [
                  "保留",
                  "清空",
                  "倒序",
                  "复制到 undo 栈"
                ],
                "answer": 1
              }
            ]
          }
        ],
        "category": "foundation"
      },
      {
        "key": "web-performance",
        "title": "第十二章：Web 性能与可观测性",
        "description": "把性能预算、可视区间、并发队列与错误上报写成可测试的纯逻辑，而不是上线后再猜。",
        "lessons": [
          {
            "key": "perf-budget",
            "title": "12.1 性能预算检查",
            "description": "性能预算让“变慢”变成可阻断的规则。实现 checkPerformanceBudget，比较 LCP、CLS、INP 与预算并列出超标项。",
            "code": "export interface WebVitals {\n  lcp: number;\n  cls: number;\n  inp: number;\n}\n\nexport type PerformanceBudget = WebVitals;\n\nexport interface BudgetViolation {\n  metric: keyof WebVitals;\n  value: number;\n  budget: number;\n  over: number;\n}\n\nexport function checkPerformanceBudget(\n  vitals: WebVitals,\n  budget: PerformanceBudget,\n): { passed: boolean; violations: BudgetViolation[] } {\n  // TODO: 找出超过预算的指标，over 为超出量\n  return { passed: true, violations: [] };\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { checkPerformanceBudget } from './lesson';\n\ndescribe('checkPerformanceBudget', () => {\n  test('超过 LCP 预算时返回具体超标项', () => {\n    const result = checkPerformanceBudget(\n      { lcp: 3000, cls: 0.05, inp: 120 },\n      { lcp: 2500, cls: 0.1, inp: 200 },\n    );\n    expect(result.passed).toBe(false);\n    expect(result.violations).toEqual([{ metric: 'lcp', value: 3000, budget: 2500, over: 500 }]);\n  });\n\n  test('全部在预算内时通过', () => {\n    expect(\n      checkPerformanceBudget({ lcp: 2000, cls: 0.02, inp: 100 }, { lcp: 2500, cls: 0.1, inp: 200 }),\n    ).toEqual({ passed: true, violations: [] });\n  });\n});\n",
            "tips": [
              "预算应该是产品指标，不是“尽量快”这种无法验证的口号",
              "边界值等于预算应视为通过，避免临界抖动导致误报",
              "CLS 是小数，计算超出量时要控制精度"
            ],
            "quiz": [
              {
                "question": "LCP 主要衡量什么？",
                "options": [
                  "最大内容绘制时间",
                  "累计布局偏移",
                  "交互延迟",
                  "代码体积"
                ],
                "answer": 0
              }
            ]
          },
          {
            "key": "virtual-list-range",
            "title": "12.2 虚拟列表可视区间",
            "description": "长列表只渲染视口附近的项目。实现 getVisibleRange，根据滚动位置、行高与 overscan 计算 start/end。",
            "code": "export interface RangeOptions {\n  scrollTop: number;\n  viewportHeight: number;\n  itemHeight: number;\n  total: number;\n  overscan?: number;\n}\n\nexport interface VisibleRange {\n  start: number;\n  end: number;\n}\n\nexport function getVisibleRange(options: RangeOptions): VisibleRange {\n  // TODO: end 为开区间，结果需要夹在 0..total\n  return { start: 0, end: 0 };\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { getVisibleRange } from './lesson';\n\ndescribe('getVisibleRange', () => {\n  test('顶部视口包含 overscan', () => {\n    expect(\n      getVisibleRange({ scrollTop: 0, viewportHeight: 300, itemHeight: 50, total: 100, overscan: 2 }),\n    ).toEqual({ start: 0, end: 8 });\n  });\n\n  test('滚动后按行高换算区间', () => {\n    expect(\n      getVisibleRange({ scrollTop: 500, viewportHeight: 300, itemHeight: 50, total: 100, overscan: 2 }),\n    ).toEqual({ start: 8, end: 18 });\n  });\n});\n",
            "tips": [
              "start/end 使用左闭右开区间，slice(start, end) 刚好不重复",
              "overscan 用来提前渲染视口上下的缓冲项，减少快速滚动白屏",
              "所有结果都要 clamp 到合法范围，滚动越界不能产生负索引"
            ],
            "quiz": [
              {
                "question": "虚拟列表的核心目的是？",
                "options": [
                  "把所有 DOM 都渲染出来",
                  "只渲染视口附近的项目",
                  "增加图片数量",
                  "取消滚动"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "task-queue",
            "title": "12.3 并发任务队列",
            "description": "批量上传、预加载和埋点不能无限并发。实现 createTaskQueue，限制同时运行的任务数并保持排队顺序。",
            "code": "export interface TaskQueue {\n  add<T>(task: () => Promise<T>): Promise<T>;\n  readonly active: number;\n  readonly pending: number;\n}\n\nexport function createTaskQueue(limit: number): TaskQueue {\n  // TODO: 同时最多运行 limit 个任务，其余排队\n  return {\n    add: (task) => task(),\n    active: 0,\n    pending: 0,\n  };\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { createTaskQueue } from './lesson';\n\ndescribe('createTaskQueue', () => {\n  test('限制并发并让第三个任务排队', async () => {\n    const queue = createTaskQueue(2);\n    const resolvers: Array<() => void> = [];\n    const make = (value: number) =>\n      new Promise<number>((resolve) => {\n        resolvers.push(() => resolve(value));\n      });\n\n    const first = queue.add(() => make(1));\n    const second = queue.add(() => make(2));\n    const third = queue.add(() => make(3));\n\n    expect(queue.active).toBe(2);\n    expect(queue.pending).toBe(1);\n\n    resolvers[0]();\n    await first;\n    expect(queue.active).toBe(2);\n    expect(queue.pending).toBe(0);\n\n    resolvers[1]();\n    resolvers[2]();\n    await Promise.all([second, third]);\n    expect(queue.active).toBe(0);\n  });\n});\n",
            "tips": [
              "active 统计正在执行的任务，pending 统计还没启动的任务",
              "任务结束后必须先递减 active，再尝试启动下一个，否则队列会卡住",
              "并发限制不是越多越好，要结合浏览器连接数、接口限流和内存"
            ],
            "quiz": [
              {
                "question": "并发队列中 pending 通常表示？",
                "options": [
                  "已完成任务数",
                  "排队等待启动的任务数",
                  "失败任务数",
                  "最大并发数"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "error-normalizer",
            "title": "12.4 错误归一化与上报",
            "description": "上报系统不能收到十种不同形状的错误。实现 normalizeError，把 Error、字符串和未知对象统一成可聚合的报告。",
            "code": "export interface ErrorReport {\n  name: string;\n  message: string;\n  stack?: string;\n  context: Record<string, unknown>;\n  fingerprint: string;\n}\n\nexport function normalizeError(\n  error: unknown,\n  context: Record<string, unknown> = {},\n): ErrorReport {\n  // TODO: 统一 name/message/stack，并生成稳定 fingerprint\n  return {\n    name: 'Error',\n    message: String(error),\n    context,\n    fingerprint: '',\n  };\n}\n",
            "grader": "import { describe, expect, test } from 'vitest';\nimport { normalizeError } from './lesson';\n\ndescribe('normalizeError', () => {\n  test('Error 保留名称、消息、堆栈与上下文', () => {\n    const report = normalizeError(new Error('boom'), { route: '/checkout' });\n    expect(report.name).toBe('Error');\n    expect(report.message).toBe('boom');\n    expect(report.stack).toBeTruthy();\n    expect(report.context).toEqual({ route: '/checkout' });\n    expect(report.fingerprint).toMatch(/^[0-9a-f]+$/);\n  });\n\n  test('相同错误生成相同指纹，不同消息生成不同指纹', () => {\n    const first = normalizeError(new Error('boom'), { route: '/x' });\n    const second = normalizeError(new Error('boom'), { route: '/x' });\n    const other = normalizeError(new Error('other'), { route: '/x' });\n    expect(second.fingerprint).toBe(first.fingerprint);\n    expect(other.fingerprint).not.toBe(first.fingerprint);\n  });\n});\n",
            "tips": [
              "上报前统一错误形状，后端才能按 fingerprint 聚合而不是逐条刷屏",
              "fingerprint 应基于错误类型、消息和关键上下文，不能包含随机数",
              "context 只放排查所需的非敏感信息，令牌和密码绝不能上报"
            ],
            "quiz": [
              {
                "question": "错误 fingerprint 的主要用途是？",
                "options": [
                  "加密错误",
                  "把同类错误聚合到一起",
                  "修复代码",
                  "替代堆栈"
                ],
                "answer": 1
              }
            ]
          }
        ],
        "category": "foundation"
      },
      {
        "key": "responsive-ui",
        "title": "应用篇 1：响应式界面",
        "description": "从断点、流式字号、响应式网格到容器查询，把页面做成真正适配手机与桌面的界面。",
        "lessons": [
          {
            "key": "responsive-breakpoint",
            "title": "响应式断点",
            "description": "实现 toBreakpoint：手机 < 640、平板 < 1024、其余为桌面，并覆盖边界值。",
            "code": "export type Breakpoint = 'mobile' | 'tablet' | 'desktop';\n\nexport function toBreakpoint(width: number): Breakpoint {\n  // TODO: 按 640 / 1024 两个断点返回设备类型\n  return 'mobile';\n}\n",
            "tips": [
              "断点边界要用 639/640 这类相邻值测试，避免“刚好差一像素”回归。",
              "移动优先时先写小屏样式，再用 min-width 逐级增强。",
              "断点应由内容决定，不要机械照抄某个设备的固定宽度。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { toBreakpoint } from './lesson';\n\ndescribe('toBreakpoint', () => {\n  test('在断点边界返回正确设备类型', () => {\n    expect(toBreakpoint(390)).toBe('mobile');\n    expect(toBreakpoint(639)).toBe('mobile');\n    expect(toBreakpoint(640)).toBe('tablet');\n    expect(toBreakpoint(1023)).toBe('tablet');\n    expect(toBreakpoint(1024)).toBe('desktop');\n  });\n});\n"
          },
          {
            "key": "responsive-fluid-type",
            "title": "流式字号 clamp()",
            "description": "实现 fluidType，把最小字号、视口单位和最大字号组合成 clamp() 表达式。",
            "code": "export function fluidType(min: number, preferredVw: number, max: number): string {\n  // TODO: 校验范围并返回 clamp(minpx, preferredvw, maxpx)\n  return '';\n}\n",
            "tips": [
              "clamp() 的三个参数依次是最小值、首选值、最大值。",
              "字号用 rem/px 做上下限，中间值用 vw，兼顾可读性与缩放。",
              "把非法范围尽早抛错，比生成坏 CSS 更容易排查。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { fluidType } from './lesson';\n\ndescribe('fluidType', () => {\n  test('生成 clamp 表达式', () => {\n    expect(fluidType(16, 4, 24)).toBe('clamp(16px, 4vw, 24px)');\n    expect(fluidType(14, 2.5, 18)).toBe('clamp(14px, 2.5vw, 18px)');\n  });\n  test('最小字号大于最大字号时抛错', () => {\n    expect(() => fluidType(24, 4, 16)).toThrow();\n  });\n});\n"
          },
          {
            "key": "responsive-grid-columns",
            "title": "响应式网格列数",
            "description": "实现 gridColumns：手机 1 列、平板 2 列、桌面 3 列，供 CSS Grid 的 repeat() 使用。",
            "code": "export function gridColumns(width: number): number {\n  // TODO: 返回 1 / 2 / 3\n  return 1;\n}\n",
            "tips": [
              "列数变化要配合 gap 和 minmax()，避免卡片被挤扁。",
              "响应式网格优先用 auto-fit/minmax，不一定需要 JS 计算列数。",
              "本课用 JS 返回列数，是为了让你能对断点逻辑写快速单测。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { gridColumns } from './lesson';\n\ndescribe('gridColumns', () => {\n  test('窄屏单列，中屏两列，宽屏三列', () => {\n    expect(gridColumns(390)).toBe(1);\n    expect(gridColumns(768)).toBe(2);\n    expect(gridColumns(1440)).toBe(3);\n  });\n});\n"
          },
          {
            "key": "responsive-container-rule",
            "title": "容器查询规则",
            "description": "实现 containerRule，生成带容器名和最小宽度的 @container 规则，并校验非法名称。",
            "code": "export function containerRule(name: string, minWidth: number, declarations: string): string {\n  // TODO: 生成 @container 规则；name 只允许字母、数字和短横线\n  return '';\n}\n",
            "tips": [
              "容器查询让组件按父容器宽度响应，而不是只看整个视口。",
              "容器名要符合 CSS 标识符规则，拼接前先校验。",
              "组件库里的卡片、侧栏特别适合容器查询。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { containerRule } from './lesson';\n\ndescribe('containerRule', () => {\n  test('生成容器查询规则', () => {\n    expect(containerRule('card', 420, 'display: grid;')).toBe(\n      '@container card (min-width: 420px) {\\n  display: grid;\\n}',\n    );\n  });\n  test('非法容器名抛错', () => {\n    expect(() => containerRule('card; body', 420, 'display: grid;')).toThrow();\n  });\n});\n"
          }
        ],
        "category": "foundation"
      },
      {
        "key": "dom-rendering",
        "title": "应用篇 2：DOM 与浏览器渲染",
        "description": "用真实 DOM API 查询、渲染列表、做事件委托，并理解浏览器如何安全地更新界面。",
        "lessons": [
          {
            "environment": "jsdom",
            "key": "dom-read-title",
            "title": "查询与读取 DOM",
            "description": "实现 readTitle：从根节点查询 [data-testid=\"title\"]，返回去空格后的文本。",
            "code": "export function readTitle(root: ParentNode): string {\n  // TODO: 查询 [data-testid=\"title\"] 并读取 textContent\n  return '';\n}\n",
            "tips": [
              "优先用 data-testid 或语义角色查询，避免依赖脆弱的样式类名。",
              "textContent 可能包含空白，展示前要 trim。",
              "查询结果可能为 null，类型上要显式处理。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { readTitle } from './lesson';\n\ndescribe('readTitle', () => {\n  test('读取并去掉首尾空格', () => {\n    const root = document.createElement('section');\n    root.innerHTML = '<h1 data-testid=\"title\">  StackGym  </h1>';\n    expect(readTitle(root)).toBe('StackGym');\n  });\n});\n",
            "preview": "const root = document.createElement('div');\nroot.innerHTML = '<h1 data-testid=\"title\">你好，DOM</h1>';\nconsole.log(lesson.readTitle(root));",
            "previewKind": "jsdom"
          },
          {
            "environment": "jsdom",
            "key": "dom-render-list",
            "title": "渲染列表",
            "description": "实现 renderList：清空容器，把字符串数组渲染成 li，并保留顺序。",
            "code": "export function renderList(root: HTMLElement, items: string[]): void {\n  // TODO: 清空 root，并为每个 item 创建 li\n}\n",
            "tips": [
              "replaceChildren 一次替换全部子节点，比先 innerHTML=\"\" 再逐个 append 更清晰。",
              "列表项文本用 textContent，天然避免 HTML 注入。",
              "真实 React/Vue 会做 diff，但理解手动 DOM 更新有助于排查渲染问题。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { renderList } from './lesson';\n\ndescribe('renderList', () => {\n  test('渲染数量、顺序和文本', () => {\n    const root = document.createElement('ul');\n    renderList(root, ['HTML', 'CSS', 'JavaScript']);\n    const items = [...root.querySelectorAll('li')];\n    expect(items).toHaveLength(3);\n    expect(items.map((item) => item.textContent)).toEqual(['HTML', 'CSS', 'JavaScript']);\n  });\n});\n",
            "preview": "const root = document.createElement('div');\nlesson.renderList(root, ['HTML', 'CSS', 'JavaScript']);\nconsole.log(root.innerHTML);",
            "previewKind": "jsdom"
          },
          {
            "environment": "jsdom",
            "key": "dom-event-delegation",
            "title": "事件委托",
            "description": "实现 bindDelete：在列表根节点监听 click，通过 closest 找到 data-id，并返回解绑函数。",
            "code": "export function bindDelete(root: HTMLElement, onDelete: (id: string) => void): () => void {\n  // TODO: 事件委托 + 返回清理函数\n  return () => {};\n}\n",
            "tips": [
              "事件委托把监听器放在父节点，列表增删时不用反复绑定。",
              "closest 要确认命中的元素仍在 root 内，避免外部节点冒泡误伤。",
              "组件卸载时一定要移除监听器，否则会泄漏。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { bindDelete } from './lesson';\n\ndescribe('bindDelete', () => {\n  test('点击子按钮时把对应 id 传给回调', () => {\n    const root = document.createElement('ul');\n    root.innerHTML = '<li data-id=\"a\"><button>删除</button></li><li data-id=\"b\"><button>删除</button></li>';\n    const seen: string[] = [];\n    bindDelete(root, (id) => seen.push(id));\n    (root.querySelector('li[data-id=\"b\"] button') as HTMLButtonElement).click();\n    expect(seen).toEqual(['b']);\n  });\n});\n",
            "preview": "const root = document.createElement('div');\nroot.innerHTML = '<button data-id=\"7\" class=\"delete\">删除</button>';\nconst hits: string[] = [];\nconst off = lesson.bindDelete(root, (id) => hits.push(id));\nroot.querySelector('.delete').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));\noff();\nconsole.log(JSON.stringify({ hits }));",
            "previewKind": "jsdom"
          },
          {
            "environment": "jsdom",
            "key": "dom-safe-html",
            "title": "安全写入文本",
            "description": "实现 renderMessage：用 textContent 写入用户消息，保证 HTML 标签不会被浏览器执行。",
            "code": "export function renderMessage(root: HTMLElement, message: string): void {\n  // TODO: 安全地把 message 写入 root\n}\n",
            "tips": [
              "textContent 把输入当纯文本，是展示用户内容最安全的默认选择。",
              "innerHTML 只在内容可信或已经过严格 sanitize 时使用。",
              "安全测试要断言“没有生成元素”，而不只是检查文本包含。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { renderMessage } from './lesson';\n\ndescribe('renderMessage', () => {\n  test('HTML 被当作纯文本而不是元素', () => {\n    const root = document.createElement('div');\n    renderMessage(root, '<img src=x onerror=alert(1)>你好');\n    expect(root.querySelector('img')).toBeNull();\n    expect(root.textContent).toBe('<img src=x onerror=alert(1)>你好');\n  });\n});\n",
            "preview": "const root = document.createElement('div');\nlesson.renderMessage(root, '<img src=x onerror=\"alert(1)\">安全内容');\nconsole.log(root.innerHTML);",
            "previewKind": "jsdom"
          }
        ],
        "category": "foundation"
      },
      {
        "key": "forms-auth",
        "title": "应用篇 3：表单与鉴权",
        "description": "从表单校验、FormData 取值到 token 过期判断和路由守卫，完成真实应用的输入与访问控制。",
        "lessons": [
          {
            "key": "form-validate-signup",
            "title": "注册表单校验",
            "description": "实现 validateSignup，返回 email/password 字段错误；邮箱格式错误或密码少于 8 位都要报错。",
            "code": "export type SignupInput = { email: string; password: string };\n\nexport function validateSignup(input: SignupInput): Record<string, string> {\n  // TODO: 返回字段错误对象\n  return {};\n}\n",
            "tips": [
              "校验函数返回字段错误对象，UI 才能把错误显示在对应输入框下。",
              "前端校验是体验优化，服务端仍必须重复校验。",
              "错误文案要具体，避免只返回一个布尔值。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { validateSignup } from './lesson';\n\ndescribe('validateSignup', () => {\n  test('返回具体字段错误', () => {\n    expect(validateSignup({ email: 'bad', password: '123' })).toEqual({\n      email: '请输入有效邮箱',\n      password: '密码至少 8 位',\n    });\n  });\n  test('合法输入没有错误', () => {\n    expect(validateSignup({ email: 'a@b.com', password: '12345678' })).toEqual({});\n  });\n});\n"
          },
          {
            "environment": "jsdom",
            "key": "form-read-values",
            "title": "读取 FormData",
            "description": "实现 readForm，把原生表单的 name/value 读成普通对象，供提交前校验或请求体使用。",
            "code": "export function readForm(form: HTMLFormElement): Record<string, string> {\n  // TODO: 用 FormData 读取表单值\n  return {};\n}\n",
            "tips": [
              "FormData 只会收集有 name 的控件，这是很多“表单值丢失”问题的根因。",
              "多选框和文件字段的值类型不同，真实项目要按字段单独处理。",
              "把读取和校验拆开，提交逻辑更容易测试。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { readForm } from './lesson';\n\ndescribe('readForm', () => {\n  test('读取 input 的 name 和 value', () => {\n    const form = document.createElement('form');\n    form.innerHTML = '<input name=\"email\" value=\"a@b.com\"><input name=\"plan\" value=\"pro\">';\n    expect(readForm(form)).toEqual({ email: 'a@b.com', plan: 'pro' });\n  });\n});\n",
            "preview": "const form = document.createElement('form');\nform.innerHTML = '<input name=\"email\" value=\"ada@example.com\"><input name=\"role\" value=\"admin\">';\nconsole.log(JSON.stringify(lesson.readForm(form)));",
            "previewKind": "jsdom"
          },
          {
            "key": "auth-token-expiry",
            "title": "判断 Token 过期",
            "description": "实现 isTokenExpired：解析 JWT 的 payload.exp，与当前时间比较；格式错误按过期处理。",
            "code": "export function isTokenExpired(token: string, nowSeconds = Math.floor(Date.now() / 1000)): boolean {\n  // TODO: 解析 JWT 第二段 payload，比较 exp\n  return true;\n}\n",
            "tips": [
              "这里只解析 payload 做前端体验判断，绝不能替代服务端签名校验。",
              "JWT 使用 base64url，解析前要把 -/_ 换回 +// 并补 padding。",
              "过期或格式错误都应保守地视为不可用。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { isTokenExpired } from './lesson';\n\nfunction tokenWith(exp: number): string {\n  return `x.${btoa(JSON.stringify({ exp }))}.y`;\n}\n\ndescribe('isTokenExpired', () => {\n  test('比较 exp 与当前时间', () => {\n    expect(isTokenExpired(tokenWith(200), 100)).toBe(false);\n    expect(isTokenExpired(tokenWith(100), 100)).toBe(true);\n    expect(isTokenExpired(tokenWith(50), 100)).toBe(true);\n  });\n  test('格式错误按过期处理', () => {\n    expect(isTokenExpired('not-a-jwt', 100)).toBe(true);\n  });\n});\n"
          },
          {
            "key": "auth-route-guard",
            "title": "路由访问守卫",
            "description": "实现 canAccess：token 未过期且用户角色包含目标角色时放行，否则拒绝。",
            "code": "export type Session = { tokenExpired: boolean; roles: string[] };\n\nexport function canAccess(session: Session | null, requiredRole: string): boolean {\n  // TODO: 未登录、过期、角色不足都返回 false\n  return false;\n}\n",
            "tips": [
              "前端守卫只负责跳转和隐藏入口，真正的权限必须在服务端校验。",
              "把 session 建模为可空，强迫调用方处理未登录分支。",
              "角色判断用 includes，不要用字符串包含（admin 不应匹配 superadmin）。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { canAccess } from './lesson';\n\ndescribe('canAccess', () => {\n  test('登录、未过期且角色匹配才放行', () => {\n    expect(canAccess({ tokenExpired: false, roles: ['admin'] }, 'admin')).toBe(true);\n    expect(canAccess({ tokenExpired: false, roles: ['user'] }, 'admin')).toBe(false);\n  });\n});\n"
          }
        ],
        "category": "foundation"
      },
      {
        "key": "web-security",
        "title": "应用篇 4：Web 安全",
        "description": "覆盖 XSS 转义、危险 URL、CSRF 请求头和 CORS 决策，建立前端安全边界。",
        "lessons": [
          {
            "key": "security-escape-html",
            "title": "HTML 转义",
            "description": "实现 escapeHtml，转义 & < > \" '，让用户输入可以安全地放进 HTML 模板。",
            "code": "export function escapeHtml(input: string): string {\n  // TODO: 转义 5 个 HTML 特殊字符\n  return input;\n}\n",
            "tips": [
              "转义顺序要先处理 &，否则会把已经生成的实体再转义一次。",
              "现代框架默认转义插值，危险的是 v-html、dangerouslySetInnerHTML 等逃生口。",
              "能用 textContent 就不要手写 HTML 拼接。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { escapeHtml } from './lesson';\n\ndescribe('escapeHtml', () => {\n  test('转义所有关键字符', () => {\n    expect(escapeHtml('<script>alert(\"x\")</script>')).toBe(\n      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;',\n    );\n  });\n  test('保留普通文本', () => {\n    expect(escapeHtml('A & B')).toBe('A &amp; B');\n  });\n});\n"
          },
          {
            "key": "security-safe-url",
            "title": "安全跳转 URL",
            "description": "实现 safeUrl：只允许 http/https 和站内相对路径，拦截 javascript:、data: 等危险协议。",
            "code": "export function safeUrl(raw: string, base = 'https://example.com'): string {\n  // TODO: 解析 URL，只放行 http/https，否则返回 '#'\n  return raw;\n}\n",
            "tips": [
              "用 URL 解析而不是字符串 startsWith，协议判断才可靠。",
              "跳转地址来自用户输入时，还要防开放重定向。",
              "相对路径会基于 base 解析，部署到子路径时要传对 base。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { safeUrl } from './lesson';\n\ndescribe('safeUrl', () => {\n  test('允许 https 和站内相对路径', () => {\n    expect(safeUrl('https://stackgym.dev')).toBe('https://stackgym.dev/');\n    expect(safeUrl('/account')).toBe('https://example.com/account');\n  });\n  test('拦截 javascript: 协议', () => {\n    expect(safeUrl('javascript:alert(1)')).toBe('#');\n  });\n});\n"
          },
          {
            "key": "security-csrf-header",
            "title": "CSRF 请求头",
            "description": "实现 withCsrf，把 token 加进请求头且不修改原对象；空 token 直接抛错。",
            "code": "export function withCsrf(headers: Record<string, string>, token: string): Record<string, string> {\n  // TODO: 返回带 X-CSRF-Token 的新对象\n  return headers;\n}\n",
            "tips": [
              "CSRF token 要放在服务端校验的自定义头里，不要只放在 Cookie。",
              "返回新对象能避免多个请求共享同一个 headers 对象时互相污染。",
              "SameSite Cookie 能降低风险，但不能完全替代 CSRF token。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { withCsrf } from './lesson';\n\ndescribe('withCsrf', () => {\n  test('添加请求头且不修改原对象', () => {\n    const original = { Accept: 'application/json' };\n    const next = withCsrf(original, 'abc123');\n    expect(next).toEqual({ Accept: 'application/json', 'X-CSRF-Token': 'abc123' });\n    expect(original).toEqual({ Accept: 'application/json' });\n  });\n  test('空 token 抛错', () => {\n    expect(() => withCsrf({}, '  ')).toThrow();\n  });\n});\n"
          },
          {
            "key": "security-cors-decision",
            "title": "CORS 响应决策",
            "description": "实现 corsHeaders：origin 在白名单内时返回允许头，否则返回 null，供服务端拒绝跨域。",
            "code": "export function corsHeaders(origin: string, allowedOrigins: string[]): Record<string, string> | null {\n  // TODO: 精确匹配白名单，返回 ACAO/ACAC\n  return null;\n}\n",
            "tips": [
              "带 credentials 的 CORS 不能用 Access-Control-Allow-Origin: *。",
              "origin 必须精确匹配，不要用 startsWith 做白名单。",
              "CORS 是浏览器读取响应的规则，不是服务端鉴权。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { corsHeaders } from './lesson';\n\ndescribe('corsHeaders', () => {\n  test('白名单 origin 返回允许头', () => {\n    expect(corsHeaders('https://app.example.com', ['https://app.example.com'])).toEqual({\n      'Access-Control-Allow-Origin': 'https://app.example.com',\n      'Access-Control-Allow-Credentials': 'true',\n    });\n  });\n  test('非白名单返回 null', () => {\n    expect(corsHeaders('https://evil.example', ['https://app.example.com'])).toBeNull();\n  });\n});\n"
          }
        ],
        "category": "foundation"
      },
      {
        "key": "frontend-delivery",
        "title": "应用篇 5：部署与持续交付",
        "description": "把环境变量、构建缓存、健康检查和版本发布串成一条可验证的前端交付链路。",
        "lessons": [
          {
            "key": "delivery-client-env",
            "title": "校验构建环境变量",
            "description": "实现 readClientEnv：读取 VITE_API_URL 和 VITE_APP_ENV，缺失或 URL 非法时抛错。",
            "code": "export type ClientEnv = { apiUrl: string; appEnv: string };\n\nexport function readClientEnv(env: Record<string, string | undefined>): ClientEnv {\n  // TODO: 校验必填项与 URL\n  return { apiUrl: '', appEnv: '' };\n}\n",
            "tips": [
              "Vite 只暴露 VITE_ 前缀变量给浏览器，别把服务端密钥放进去。",
              "构建时缺失变量应尽早失败，不要等到运行时白屏。",
              "环境变量文件不要提交真实密钥，用 .env.example 记录字段。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { readClientEnv } from './lesson';\n\ndescribe('readClientEnv', () => {\n  test('读取并去掉空格', () => {\n    expect(readClientEnv({ VITE_API_URL: ' https://api.example.com ', VITE_APP_ENV: ' production ' })).toEqual({\n      apiUrl: 'https://api.example.com',\n      appEnv: 'production',\n    });\n  });\n  test('缺少变量抛错', () => {\n    expect(() => readClientEnv({ VITE_API_URL: 'https://api.example.com' })).toThrow();\n  });\n});\n"
          },
          {
            "key": "delivery-cache-key",
            "title": "CI 缓存键",
            "description": "实现 cacheKey：用 Node 主版本和 lockfile 哈希生成稳定缓存键，哈希只取前 12 位。",
            "code": "export function cacheKey(lockHash: string, nodeVersion: string): string {\n  // TODO: 生成 node-<major>-<hash12>\n  return '';\n}\n",
            "tips": [
              "缓存键要同时包含运行时版本和依赖锁文件哈希。",
              "哈希截断到 12 位通常足够区分，又能保持键短。",
              "缓存键变了要能自动失效，不要把随机数放进去。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { cacheKey } from './lesson';\n\ndescribe('cacheKey', () => {\n  test('组合主版本和哈希前缀', () => {\n    expect(cacheKey('abcdef1234567890', 'v22.12.0')).toBe('node-22-abcdef123456');\n    expect(cacheKey('abcdef1234567890', '20.1.0')).toBe('node-20-abcdef123456');\n  });\n});\n"
          },
          {
            "key": "delivery-health-check",
            "title": "部署健康检查",
            "description": "实现 isDeployHealthy：状态码 2xx 且延迟不超过预算才视为健康。",
            "code": "export type Health = { status: number; latencyMs: number };\n\nexport function isDeployHealthy(health: Health, budgetMs: number): boolean {\n  // TODO: 2xx 且 latencyMs <= budgetMs\n  return false;\n}\n",
            "tips": [
              "健康检查要同时看状态码和延迟，避免“能返回但慢到不可用”。",
              "部署后先跑 smoke test，再切流量。",
              "健康端点不要依赖过多下游，否则会把局部故障放大成整体不可用。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { isDeployHealthy } from './lesson';\n\ndescribe('isDeployHealthy', () => {\n  test('2xx 且延迟在预算内才健康', () => {\n    expect(isDeployHealthy({ status: 200, latencyMs: 120 }, 300)).toBe(true);\n    expect(isDeployHealthy({ status: 500, latencyMs: 120 }, 300)).toBe(false);\n    expect(isDeployHealthy({ status: 200, latencyMs: 301 }, 300)).toBe(false);\n  });\n});\n"
          },
          {
            "key": "delivery-bump-version",
            "title": "发布版本号",
            "description": "实现 bumpVersion：支持 patch/minor/major 三种语义化版本递增，非法输入抛错。",
            "code": "export type Bump = 'patch' | 'minor' | 'major';\n\nexport function bumpVersion(current: string, bump: Bump): string {\n  // TODO: 解析 x.y.z 并递增对应位\n  return current;\n}\n",
            "tips": [
              "语义化版本的主版本用于不兼容变更，次版本用于向后兼容的新功能。",
              "发版脚本要拒绝非法版本，不要静默返回原值。",
              "版本号通常由 CI 根据提交类型自动计算，避免手改漏改。"
            ],
            "grader": "import { describe, expect, test } from 'vitest';\n\nimport { bumpVersion } from './lesson';\n\ndescribe('bumpVersion', () => {\n  test('按语义化版本递增并清零低位', () => {\n    expect(bumpVersion('1.2.3', 'patch')).toBe('1.2.4');\n    expect(bumpVersion('1.2.3', 'minor')).toBe('1.3.0');\n    expect(bumpVersion('1.2.3', 'major')).toBe('2.0.0');\n  });\n  test('非法版本抛错', () => {\n    expect(() => bumpVersion('1.2', 'patch')).toThrow();\n  });\n});\n"
          }
        ],
        "category": "foundation"
      },
      {
        "key": "basics",
        "title": "第十三章：Vitest 基础入门",
        "description": "了解 Vitest 的基本概念、环境配置和运行方式",
        "lessons": [
          {
            "key": "first-test",
            "title": "13.1 第一个测试用例",
            "description": "编写你的第一个 Vitest 测试",
            "code": "// Vitest 测试入门\n// test() 或 it() 用于定义测试用例\n\n// 待测试的加法函数\nfunction add(a, b) {\n  return a + b;\n}\n\n// 编写你的第一个测试\ntest('add function should return correct sum', () => {\n  expect(add(1, 2)).toBe(3);\n});\n\n// 尝试添加更多测试用例！\n// 1. 测试 add(0, 0) 应该等于 0\n// 2. 测试 add(-1, 1) 应该等于 0\n// 3. 测试 add(100, 200) 应该等于 300\n",
            "tips": [
              "test() 是 Vitest 的核心函数，用于定义一个测试用例",
              "expect() 接收实际值，返回匹配器对象",
              "toBe() 是严格相等匹配器，使用 Object.is 比较",
              "it() 是 test() 的别名，语义更自然"
            ],
            "quiz": [
              {
                "question": "Vitest 中用于定义测试用例的两个等价函数是？",
                "options": [
                  "test() 与 it()",
                  "describe() 与 expect()",
                  "assert() 与 should()",
                  "run() 与 check()"
                ],
                "answer": 0
              },
              {
                "question": "toBe(3) 使用的是哪种相等判断？",
                "options": [
                  "== 宽松相等",
                  "Object.is 严格相等",
                  "JSON 字符串比较",
                  "深比较"
                ],
                "answer": 1
              }
            ],
            "demo": "\nconst add = (a, b) => a + b;\nconst cases = [[1, 2, 3], [0, 0, 0], [-1, 1, 0], [100, 200, 300]];\nfor (const [a, b, expected] of cases) {\n  console.log('add(' + a + ', ' + b + ') = ' + add(a, b) + '（期望 ' + expected + '）');\n}\n",
            "exampleGuard": true
          },
          {
            "key": "matchers-basic",
            "title": "13.2 常用匹配器",
            "description": "学习各种断言匹配器的用法",
            "code": "// 常用匹配器示例\ntest('common matchers demo', () => {\n  // 1. 严格相等 toBe\n  expect(2 + 2).toBe(4);\n  expect('hello').toBe('hello');\n\n  // 2. 深度相等 toEqual（用于对象和数组）\n  expect({ name: 'Vitest' }).toEqual({ name: 'Vitest' });\n  expect([1, 2, 3]).toEqual([1, 2, 3]);\n\n  // 3. 真假判断\n  expect(null).toBeNull();\n  expect(undefined).toBeUndefined();\n  expect('').toBeFalsy();\n  expect(1).toBeTruthy();\n\n  // 4. 包含判断\n  expect('Hello Vitest').toContain('Vitest');\n  expect([1, 2, 3]).toContain(2);\n\n  // 5. 正则匹配\n  expect('hello world').toMatch(/hello/);\n\n  // 6. 数值比较\n  expect(10).toBeGreaterThan(5);\n  expect(3).toBeLessThan(10);\n});\n",
            "tips": [
              "toBe() 使用 Object.is() 进行比较",
              "toEqual() 递归检查对象/数组的每个属性",
              "toContain() 可以检查数组、字符串、Map、Set 等",
              "使用 .not 取反任何匹配器"
            ],
            "demo": "\nconst deepEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);\nconsole.log('toBe(2 + 2, 4) =', Object.is(2 + 2, 4));\nconsole.log('toEqual({name:\"Vitest\"}, {name:\"Vitest\"}) =', deepEqual({ name: 'Vitest' }, { name: 'Vitest' }));\nconsole.log('null 是 null =', null === null);\nconsole.log('空字符串为假 =', !'');\nconsole.log('字符串包含 Vitest =', 'Hello Vitest'.includes('Vitest'));\nconsole.log('正则匹配 hello =', /hello/.test('hello world'));\nconsole.log('10 > 5 =', 10 > 5);\n",
            "exampleGuard": true
          },
          {
            "key": "run-mode",
            "title": "13.3 测试运行模式",
            "description": "了解 Vitest 的各种运行方式",
            "code": "// Vitest 运行模式\n// 在终端运行不同的命令体验效果\n\n// 运行所有测试（watch 模式，会监听文件变化）\n// vitest\n\n// 单次运行（CI/CD 常用）\n// vitest run\n\n// 指定文件运行\n// vitest run src/example.test.ts\n\n// UI 模式（可视化界面）\n// vitest --ui\n\n// 覆盖模式（不watch，只跑一次）\n// vitest --run\n\n// 只运行包含指定名称的测试\n// vitest -t \"add function\"\n\n// 下面用真实用例演示各种运行方式的效果\ndescribe('Vitest CLI Commands', () => {\n  test('vitest run - 单次运行测试', () => {\n    expect(true).toBe(true);\n  });\n\n  test('vitest -t \"demo\" 只运行匹配的测试', () => {\n    expect('demo').toContain('demo');\n  });\n});\n",
            "tips": [
              "vitest run 执行一次测试后退出",
              "vitest (不带参数) 默认进入 watch 模式",
              "vitest --ui 提供可视化测试界面",
              "按 q 退出 watch 模式"
            ],
            "demo": "\nconst commands = ['vitest（watch）', 'vitest run（单次）', 'vitest --ui（界面）', 'vitest -t \"add\"（按名称筛选）'];\nconsole.log('常用运行方式：');\nfor (const command of commands) console.log('- ' + command);\nconst tests = ['add works', 'add handles zero', 'subtract works'];\nconsole.log('按名称筛选 add：', tests.filter((name) => name.includes('add')));\n",
            "exampleGuard": true
          }
        ],
        "category": "testing"
      },
      {
        "key": "structure",
        "title": "第十四章：测试结构",
        "description": "学习 describe、it、beforeEach 等测试组织结构",
        "lessons": [
          {
            "key": "describe-it",
            "title": "14.1 describe 和 it",
            "description": "用 describe 分组测试，用 it 描述测试用例",
            "code": "// describe 用于将相关测试分组\n// it 是 test 的别名，语义更自然\n\ndescribe('Calculator', () => {\n  describe('add', () => {\n    it('should add two positive numbers', () => {\n      expect(1 + 2).toBe(3);\n    });\n\n    it('should handle negative numbers', () => {\n      expect(-1 + 1).toBe(0);\n    });\n  });\n\n  describe('subtract', () => {\n    it('should subtract two numbers', () => {\n      expect(5 - 3).toBe(2);\n    });\n  });\n});\n",
            "tips": [
              "describe 创建测试套件，it/test 创建测试用例",
              "嵌套的 describe 有助于组织相关测试",
              "describe 内的变量对子测试可见",
              "描述文本推荐使用 \"should\" 风格"
            ],
            "demo": "\nconst suite = {\n  name: 'Calculator',\n  children: [\n    { name: 'add', tests: ['should add two positive numbers', 'should handle negative numbers'] },\n    { name: 'subtract', tests: ['should subtract two numbers'] },\n  ],\n};\nconsole.log(JSON.stringify(suite, null, 2));\n",
            "exampleGuard": true
          },
          {
            "key": "before-after",
            "title": "14.2 生命周期钩子",
            "description": "beforeEach/afterEach/beforeAll/afterAll 的使用",
            "code": "// 生命周期钩子在测试套件中执行\ndescribe('Lifecycle Hooks Demo', () => {\n  let counter = 0;\n\n  beforeAll(() => {\n    // 在所有测试之前执行一次\n    console.log('beforeAll - 首次执行');\n  });\n\n  beforeEach(() => {\n    // 在每个测试之前执行\n    counter += 1;\n    console.log('beforeEach - 重置状态');\n  });\n\n  afterEach(() => {\n    // 在每个测试之后执行\n    console.log('afterEach - 清理');\n  });\n\n  afterAll(() => {\n    // 在所有测试之后执行一次\n    console.log('afterAll - 全部结束');\n  });\n\n  test('first test', () => {\n    expect(counter).toBe(1);\n  });\n\n  test('second test', () => {\n    expect(counter).toBe(2);\n  });\n});\n",
            "tips": [
              "beforeAll/afterAll 在整个套件前后执行一次",
              "beforeEach/afterEach 在每个测试前后执行",
              "beforeEach 最常用于重置共享状态",
              "异步操作记得用 async/await"
            ],
            "demo": "\nconst log = [];\nlog.push('beforeAll：连接数据库');\nfor (const name of ['first operation', 'second operation']) {\n  log.push('beforeEach：重置数据');\n  log.push('test：' + name);\n  log.push('afterEach：清理数据');\n}\nlog.push('afterAll：断开数据库');\nconsole.log(log.join('\\n'));\n",
            "exampleGuard": true
          },
          {
            "key": "skip-only",
            "title": "14.3 跳过和专注测试",
            "description": "使用 skip、only、todo 控制测试执行",
            "code": "// 跳过某些测试，只运行特定的测试\n\ntest('always run this', () => {\n  expect(true).toBe(true);\n});\n\n// skip - 跳过这个测试\ntest.skip('skip this test', () => {\n  throw new Error('This should never run');\n});\n\n// only - 只运行这个测试（调试时很有用）\ntest.only('only this test runs', () => {\n  expect('focused').toBeTruthy();\n});\n\n// todo - 标记待实现的测试\ntest.todo('implement this later');\n",
            "tips": [
              "test.skip() 或 it.skip() 跳过测试",
              "test.only() 只运行这一个测试",
              "test.todo() 标记计划要写的测试",
              "describe.skip/describe.only 可以控制整个套件"
            ],
            "demo": "\nconst tests = [\n  { name: 'always run this', status: 'run' },\n  { name: 'skip this test', status: 'skip' },\n  { name: 'only this test runs', status: 'only' },\n  { name: 'implement this later', status: 'todo' },\n];\nfor (const item of tests) console.log(item.status.toUpperCase().padEnd(5), item.name);\nconsole.log('实际执行：always run this + only this test runs');\n",
            "exampleGuard": true
          }
        ],
        "category": "testing"
      },
      {
        "key": "mock",
        "title": "第十五章：Mock 与 Stub",
        "description": "学习模拟函数、模块和方法监控",
        "lessons": [
          {
            "key": "vi-fn",
            "title": "15.1 vi.fn() 模拟函数",
            "description": "创建和控制函数的调用行为",
            "code": "// vi.fn() 创建一个模拟函数\ntest('vi.fn() basics', () => {\n  // 创建模拟函数\n  const mockFn = vi.fn();\n\n  // 调用函数\n  mockFn('hello', 123);\n\n  // 检查调用次数\n  expect(mockFn).toHaveBeenCalledTimes(1);\n\n  // 检查调用参数\n  expect(mockFn).toHaveBeenCalledWith('hello', 123);\n\n  // 检查返回值\n  mockFn.mockReturnValue('mocked');\n  expect(mockFn()).toBe('mocked');\n});\n",
            "tips": [
              "mockFn.mock.calls 记录所有调用参数",
              "mockReturnValue 设置固定返回值",
              "mockImplementation 自定义实现逻辑",
              "mockClear() 清除调用记录"
            ],
            "demo": "\nfunction createMock(implementation) {\n  const calls = [];\n  const fn = (...args) => {\n    calls.push(args);\n    return implementation ? implementation(...args) : undefined;\n  };\n  fn.calls = calls;\n  return fn;\n}\nconst mockFn = createMock();\nmockFn('hello', 123);\nconsole.log('调用参数：', JSON.stringify(mockFn.calls));\nconst withReturn = createMock(() => 'mocked');\nconsole.log('mockReturnValue 后：', withReturn());\n",
            "exampleGuard": true
          },
          {
            "key": "vi-mock",
            "title": "15.2 vi.mock() 模块模拟",
            "description": "模拟整个模块的导入",
            "code": "// vi.mock() 用于模拟整个模块\n// 注意：需要将模拟代码写在模块顶部\n\n// 假设我们有一个 API 模块\n// api.ts\n// export const fetchUser = (id) => fetch(`/api/users/${id}`);\n\n// 测试文件\nvi.mock('./api', () => ({\n  fetchUser: vi.fn().mockResolvedValue({ id: 1, name: 'Test' })\n}));\n\ntest('mocked fetchUser', async () => {\n  const { fetchUser } = await import('./api');\n  const user = await fetchUser(1);\n  expect(user.name).toBe('Test');\n});\n",
            "extraFiles": {
              "api.ts": "// 真实 API 模块（测试中会被 vi.mock 替换）\nexport const fetchUser = (id: number) => Promise.resolve({ id, name: `User ${id}` });\nexport const getUser = (id: number) => Promise.resolve({ id, name: `User ${id}` });\nexport const createUser = (data: { name: string }) => Promise.resolve({ id: 99, ...data });\nexport const deleteUser = (id: number) => Promise.resolve(true);\n"
            },
            "tips": [
              "vi.mock() 会提升到文件顶部自动执行",
              "使用 mockResolvedValue 模拟异步成功",
              "使用 mockRejectedValue 模拟异步失败",
              "mockResolvedValueOnce 只在下次调用生效"
            ],
            "demo": "\nconst realApi = {\n  fetchUser: async (id) => ({ id, name: 'User ' + id }),\n};\nconst mockedApi = {\n  fetchUser: async () => ({ id: 1, name: 'Test' }),\n};\n(async () => {\n  console.log('真实模块：', await realApi.fetchUser(7));\n  console.log('替换后的模块：', await mockedApi.fetchUser(7));\n})();\n",
            "exampleGuard": true
          },
          {
            "key": "vi-spy",
            "title": "15.3 vi.spyOn() 方法监控",
            "description": "监听对象方法的调用",
            "code": "// vi.spyOn() 监听对象方法，不改变其行为\nconst obj = {\n  getName: () => 'original',\n  value: 42\n};\n\ntest('spyOn method', () => {\n  const spy = vi.spyOn(obj, 'getName');\n\n  // 调用方法\n  const result = obj.getName();\n\n  // 验证调用\n  expect(spy).toHaveBeenCalled();\n  expect(result).toBe('original'); // 原行为保持不变\n\n  // 修改实现\n  spy.mockReturnValue('mocked');\n  expect(obj.getName()).toBe('mocked');\n\n  // 恢复原实现\n  spy.mockRestore();\n  expect(obj.getName()).toBe('original');\n});\n",
            "tips": [
              "spyOn 不会改变原方法的实现",
              "mockRestore() 恢复原始方法",
              "常用于测试方法的调用次数和参数",
              "只能 spy 对象上已存在的属性"
            ],
            "demo": "\nconst obj = { getName: () => 'original' };\nconst original = obj.getName;\nlet calls = 0;\nobj.getName = function () {\n  calls += 1;\n  return original();\n};\nconsole.log('监控后调用：', obj.getName(), '；调用次数：', calls);\nobj.getName = () => 'mocked';\nconsole.log('替换实现：', obj.getName());\nobj.getName = original;\nconsole.log('恢复后：', obj.getName());\n",
            "exampleGuard": true
          },
          {
            "key": "vi-clear",
            "title": "15.4 清除和重置 Mock",
            "description": "学习如何清理 mock 状态",
            "code": "// 清除和重置 mock\nconst mockFn = vi.fn();\n\ntest('clear mocks', () => {\n  mockFn('call 1');\n  mockFn('call 2');\n\n  expect(mockFn).toHaveBeenCalledTimes(2);\n\n  // 清除调用记录\n  mockFn.mockClear();\n\n  expect(mockFn).toHaveBeenCalledTimes(0);\n});\n",
            "tips": [
              "mockClear() 只清除调用记录",
              "mockReset() 完全重置 mock 状态",
              "vi.restoreAllMocks() 恢复所有被 spy 的方法",
              "在 beforeEach 中常用 mockClear()"
            ],
            "demo": "\nfunction createMock() {\n  let calls = 0;\n  const fn = () => {\n    calls += 1;\n    return 'value';\n  };\n  fn.count = () => calls;\n  fn.clear = () => { calls = 0; };\n  return fn;\n}\nconst mock = createMock();\nmock();\nmock();\nconsole.log('清除前调用次数：', mock.count());\nmock.clear();\nconsole.log('清除后调用次数：', mock.count());\n",
            "exampleGuard": true
          }
        ],
        "category": "testing"
      },
      {
        "key": "async",
        "title": "第十六章：异步测试",
        "description": "测试 Promise、async/await 和错误处理",
        "lessons": [
          {
            "key": "async-await",
            "title": "16.1 async/await 测试",
            "description": "用 async/await 测试异步函数",
            "code": "// 使用 async/await 测试异步函数\nconst fetchData = () => Promise.resolve({ id: 1, name: 'Async' });\n\ntest('async function with await', async () => {\n  const data = await fetchData();\n  expect(data.name).toBe('Async');\n});\n\n// 使用 resolves/rejects 匹配器\ntest('async with resolves', async () => {\n  await expect(fetchData()).resolves.toEqual({ id: 1, name: 'Async' });\n});\n\n// 模拟异步数据\nconst fetchUser = (id) => Promise.resolve({ id, name: `User ${id}` });\n\ntest('fetch user', async () => {\n  const user = await fetchUser(42);\n  expect(user).toEqual({ id: 42, name: 'User 42' });\n});\n",
            "tips": [
              "测试函数标记 async，await 等待 Promise",
              "resolves/rejects 自动 unwrap Promise",
              "记得在 test 函数前加 async",
              "await expect().resolves 更易读"
            ],
            "demo": "\nasync function fetchData() {\n  await new Promise((resolve) => setTimeout(resolve, 10));\n  return { status: 'ok', items: 3 };\n}\n(async () => {\n  const data = await fetchData();\n  console.log('await 结果：', JSON.stringify(data));\n})();\n",
            "exampleGuard": true
          },
          {
            "key": "promise-test",
            "title": "16.2 Promise 链式测试",
            "description": "使用 .then().catch() 链式调用",
            "code": "// Promise 链式测试\nconst fetchData = () => Promise.resolve({ id: 1, name: 'Async' });\n\ntest('promise chain', () => {\n  return fetchData()\n    .then(data => {\n      expect(data.name).toBe('Async');\n      return data.id;\n    })\n    .then(id => {\n      expect(id).toBe(1);\n    });\n});\n\n// 使用 .rejects 测试错误\nconst fetchWithError = () => Promise.reject(new Error('Not found'));\n\ntest('promise rejection', () => {\n  return expect(fetchWithError()).rejects.toThrow('Not found');\n});\n",
            "tips": [
              "返回 Promise 以确保 Vitest 等待完成",
              ".rejects.toThrow() 检查抛出的错误",
              ".finally() 常用于清理资源",
              "不要忘记 return Promise"
            ],
            "demo": "\nPromise.resolve(21)\n  .then((value) => value * 2)\n  .then((value) => console.log('链式结果：', value));\nPromise.reject(new Error('boom')).catch((error) => console.log('捕获错误：', error.message));\n",
            "exampleGuard": true
          },
          {
            "key": "error-handling",
            "title": "16.3 错误处理测试",
            "description": "测试同步和异步代码的错误抛出",
            "code": "// 测试错误抛出\nconst throwError = () => {\n  throw new Error('Sync error!');\n};\n\ntest('sync error', () => {\n  expect(throwError).toThrow('Sync error!');\n  expect(throwError).toThrowError(/sync/i);\n});\n\n// 异步错误处理\nconst asyncError = async () => {\n  throw new Error('Async error!');\n};\n\ntest('async error with rejects', async () => {\n  await expect(asyncError()).rejects.toThrow('Async error!');\n});\n",
            "tips": [
              "toThrow() 期望函数抛出错误",
              "async 错误用 .rejects.toThrow()",
              "可以用 try/catch 手动验证错误信息",
              "toThrow() 期望的是函数，不是函数调用"
            ],
            "demo": "\nfunction parseAge(text) {\n  const age = Number(text);\n  if (Number.isNaN(age)) throw new Error('not a number');\n  if (age < 0) throw new Error('negative age');\n  return age;\n}\nfor (const input of ['18', 'abc', '-1']) {\n  try {\n    console.log('parseAge(' + input + ') =', parseAge(input));\n  } catch (error) {\n    console.log('parseAge(' + input + ') 抛出：', error.message);\n  }\n}\n",
            "exampleGuard": true
          }
        ],
        "category": "testing"
      },
      {
        "key": "array-object",
        "title": "第十七章：数组和对象测试",
        "description": "深度匹配器、嵌套对象和数组测试技巧",
        "lessons": [
          {
            "key": "deep-equal",
            "title": "17.1 toEqual vs toBe",
            "description": "深度相等与严格相等的区别",
            "code": "// toBe vs toEqual\ntest('toBe vs toEqual', () => {\n  const obj = { name: 'test' };\n\n  // toBe 使用 Object.is() - 比较引用\n  expect(obj).not.toBe({ name: 'test' }); // 不同引用\n\n  // toEqual 深度比较 - 递归检查每个属性\n  expect(obj).toEqual({ name: 'test' }); // 相同内容\n\n  // 数组也适用\n  const arr = [1, 2, 3];\n  expect(arr).not.toBe([1, 2, 3]);\n  expect(arr).toEqual([1, 2, 3]);\n\n  // 嵌套对象\n  const nested = { user: { name: 'Alice', age: 25 } };\n  expect(nested).toEqual({ user: { name: 'Alice', age: 25 } });\n});\n",
            "tips": [
              "toBe() 使用 Object.is() 比较引用",
              "toEqual() 递归比较每个属性值",
              "对于原始类型两者效果相同",
              "对象和数组比较用 toEqual()"
            ],
            "demo": "\nconst a = { user: { name: 'Ada' }, roles: ['admin'] };\nconst b = { user: { name: 'Ada' }, roles: ['admin'] };\nconsole.log('toBe 引用相等：', a === b);\nconsole.log('TODO 深度相等：', JSON.stringify(a) === JSON.stringify(b));\n",
            "exampleGuard": true
          },
          {
            "key": "array-matchers",
            "title": "17.2 数组匹配器",
            "description": "测试数组长度、包含和部分匹配",
            "code": "// 数组匹配器\ntest('array matchers', () => {\n  const numbers = [1, 2, 3, 4, 5];\n  const users = [\n    { name: 'Alice', age: 25 },\n    { name: 'Bob', age: 30 }\n  ];\n\n  // 数组长度\n  expect(numbers).toHaveLength(5);\n\n  // 包含元素\n  expect(numbers).toContain(3);\n  expect(users).toContainEqual({ name: 'Alice', age: 25 });\n\n  // 包含（使用深度相等）\n  expect(numbers).toContain(3);\n\n  // 数组元素满足条件\n  expect(numbers).toEqual(\n    expect.arrayContaining([1, 2, 3])\n  );\n\n  // 对象数组成员\n  expect(users).toEqual(\n    expect.arrayContaining([\n      expect.objectContaining({ name: 'Alice' })\n    ])\n  );\n});\n",
            "tips": [
              "toHaveLength() 检查数组长度",
              "toContain() 检查元素存在（严格相等）",
              "toContainEqual() 检查深度相等",
              "arrayContaining + objectContaining 组合使用"
            ],
            "demo": "\nconst items = [\n  { id: 1, done: false },\n  { id: 2, done: true },\n  { id: 3, done: false },\n];\nconsole.log('数组长度：', items.length);\nconsole.log('包含 id=2：', items.some((item) => item.id === 2));\nconsole.log('有未完成项：', items.some((item) => !item.done));\nconsole.log('全部都有 id：', items.every((item) => typeof item.id === 'number'));\n",
            "exampleGuard": true
          },
          {
            "key": "object-matchers",
            "title": "17.3 对象匹配器",
            "description": "测试对象属性、部分匹配和扩展",
            "code": "// 对象匹配器\ntest('object matchers', () => {\n  const user = {\n    id: 1,\n    name: 'Alice',\n    email: 'alice@example.com',\n    age: 25,\n    address: {\n      city: 'Beijing',\n      zip: '100000'\n    }\n  };\n\n  // 对象部分匹配\n  expect(user).toEqual(\n    expect.objectContaining({\n      name: 'Alice',\n      age: 25\n    })\n  );\n\n  // 检查对象键\n  expect(user).toHaveProperty('id');\n  expect(user).toHaveProperty('address.city');\n\n  // 嵌套对象匹配\n  expect(user).toEqual(\n    expect.objectContaining({\n      address: expect.objectContaining({\n        city: 'Beijing'\n      })\n    })\n  );\n});\n",
            "tips": [
              "toHaveProperty() 检查嵌套属性",
              "objectContaining() 只需包含指定属性",
              "可以嵌套使用 objectContaining",
              "用 not 排除某些属性"
            ],
            "demo": "\nconst user = { id: 1, name: 'Ada', role: 'admin' };\nconsole.log('部分字段匹配：', user.id === 1 && user.name === 'Ada');\nconsole.log('扩展后对象：', JSON.stringify({ ...user, active: true }));\nconsole.log('嵌套对象：', JSON.stringify({ profile: { city: 'Yangzhou' } }));\n",
            "exampleGuard": true
          },
          {
            "key": "combined-matchers",
            "title": "17.4 组合匹配器",
            "description": "组合使用多个匹配器",
            "code": "// 组合匹配器\ntest('combined matchers', () => {\n  const users = [\n    { id: 1, name: 'Alice', role: 'admin', active: true },\n    { id: 2, name: 'Bob', role: 'user', active: true },\n    { id: 3, name: 'Carol', role: 'user', active: false }\n  ];\n\n  // 数组 + 对象组合\n  expect(users).toEqual(\n    expect.arrayContaining([\n      expect.objectContaining({\n        role: 'admin',\n        active: true\n      })\n    ])\n  );\n\n  // 至少包含一个匹配\n  expect(users).toEqual(\n    expect.arrayContaining([\n      expect.objectContaining({ name: 'Alice' }),\n      expect.objectContaining({ name: 'Bob' })\n    ])\n  );\n});\n",
            "tips": [
              "arrayContaining + objectContaining 组合",
              "every() + expect.any() 检查所有元素",
              "expect.any(Type) 匹配任何该类型的值",
              "可以无限嵌套匹配器"
            ],
            "demo": "\nconst order = {\n  id: 'A1',\n  items: [\n    { name: 'keyboard', price: 199 },\n    { name: 'mouse', price: 99 },\n  ],\n  total: 298,\n};\nconsole.log('有商品：', order.items.length > 0);\nconsole.log('包含 keyboard：', order.items.some((item) => item.name === 'keyboard'));\nconsole.log('总价等于各项之和：', order.total === order.items.reduce((sum, item) => sum + item.price, 0));\n",
            "exampleGuard": true
          }
        ],
        "category": "testing"
      },
      {
        "key": "timers",
        "title": "第十八章：Timer 和 Fake Timers",
        "description": "控制时间、模拟 setTimeout 和 setInterval",
        "lessons": [
          {
            "key": "fake-timers",
            "title": "18.1 假时钟",
            "description": "使用 fake timers 控制时间",
            "code": "// fake timers - 假时钟\nbeforeEach(() => {\n  vi.useFakeTimers();\n});\n\nafterEach(() => {\n  vi.useRealTimers();\n});\n\ntest('fake timers basic', () => {\n  const callback = vi.fn();\n\n  setTimeout(callback, 1000);\n\n  // 时间未到，callback 未执行\n  expect(callback).not.toHaveBeenCalled();\n\n  // 快进 1 秒\n  vi.advanceTimersByTime(1000);\n\n  // callback 执行了\n  expect(callback).toHaveBeenCalled();\n});\n",
            "tips": [
              "vi.useFakeTimers() 启用假时钟",
              "vi.useRealTimers() 恢复正常时钟",
              "advanceTimersByTime(ms) 快进指定时间",
              "beforeEach/afterEach 管理时钟状态"
            ],
            "demo": "\n(async () => {\n  const events = [];\n  setTimeout(() => events.push('timer 20ms'), 20);\n  events.push('同步代码');\n  await new Promise((resolve) => setTimeout(resolve, 50));\n  console.log(events.join(' -> '));\n})();\n",
            "exampleGuard": true
          },
          {
            "key": "setinterval",
            "title": "18.2 setInterval 测试",
            "description": "测试定时器循环",
            "code": "// setInterval 测试\nbeforeEach(() => {\n  vi.useFakeTimers();\n});\n\nafterEach(() => {\n  vi.useRealTimers();\n});\n\ntest('setInterval', () => {\n  const fn = vi.fn();\n  let count = 0;\n\n  const id = setInterval(() => {\n    count++;\n    fn();\n  }, 100);\n\n  // 快进 350ms，应该执行 3 次\n  vi.advanceTimersByTime(350);\n\n  expect(count).toBe(3);\n  expect(fn).toHaveBeenCalledTimes(3);\n\n  // 清除定时器\n  clearInterval(id);\n\n  // 再快进 500ms，不应该再执行\n  vi.advanceTimersByTime(500);\n  expect(fn).toHaveBeenCalledTimes(3);\n});\n",
            "tips": [
              "setInterval 会在每个周期执行",
              "记得在适当时候 clearInterval",
              "用 advanceTimersByTime 快进",
              "可以用 clearInterval 停止"
            ],
            "demo": "\n(async () => {\n  let count = 0;\n  const timer = setInterval(() => {\n    count += 1;\n    console.log('tick', count);\n    if (count === 3) clearInterval(timer);\n  }, 10);\n  await new Promise((resolve) => setTimeout(resolve, 60));\n  console.log('最终次数：', count);\n})();\n",
            "exampleGuard": true
          },
          {
            "key": "date-fake",
            "title": "18.3 Date 对象假时钟",
            "description": "模拟 Date.now() 和 Date 对象",
            "code": "// Date 假时钟\nbeforeEach(() => {\n  vi.useFakeTimers();\n});\n\nafterEach(() => {\n  vi.useRealTimers();\n});\n\ntest('fake Date', () => {\n  const now = new Date('2024-01-01T10:00:00Z');\n  vi.setSystemTime(now);\n\n  expect(Date.now()).toBe(now.getTime());\n  expect(new Date().toISOString()).toBe('2024-01-01T10:00:00.000Z');\n\n  // 快进 1 小时\n  vi.advanceTimersByTime(60 * 60 * 1000);\n\n  expect(Date.now()).toBe(now.getTime() + 60 * 60 * 1000);\n});\n",
            "tips": [
              "vi.setSystemTime() 设置系统时间",
              "Date.now() 会返回设定的时间",
              "可以配合 advanceTimersByTime",
              "setSystemTime(0) 重置为 1970"
            ],
            "demo": "\nconst fixed = new Date('2026-01-01T00:00:00.000Z').getTime();\nconsole.log('固定时间：', new Date(fixed).toISOString());\nconsole.log('一天后：', new Date(fixed + 24 * 60 * 60 * 1000).toISOString());\nconsole.log('当前年份：', new Date(fixed).getUTCFullYear());\n",
            "exampleGuard": true
          }
        ],
        "category": "testing"
      },
      {
        "key": "snapshot",
        "title": "第十九章：Snapshot 测试",
        "description": "快照测试用于 UI 和数据验证",
        "lessons": [
          {
            "key": "snapshot-basic",
            "title": "19.1 基础快照",
            "description": "创建和使用快照",
            "code": "// 快照测试\ntest('snapshot basic', () => {\n  const user = {\n    id: 1,\n    name: 'Alice',\n    email: 'alice@example.com',\n    createdAt: new Date('2024-01-01')\n  };\n\n  // 首次运行会创建快照\n  expect(user).toMatchSnapshot();\n});\n\n// 内联快照\ntest('inline snapshot', () => {\n  const user = { name: 'Bob', age: 25 };\n\n  // 快照内容直接内联在断言处\n  expect(user).toMatchInlineSnapshot(`\n    {\n      \"age\": 25,\n      \"name\": \"Bob\",\n    }\n  `);\n});\n",
            "tips": [
              "首次运行会创建 .snap 文件",
              "代码变更后需要更新快照 (-u)",
              "快照记录数据/UI 的精确状态",
              "用 --updateSnapshot 更新"
            ],
            "demo": "\nconst user = { id: 1, name: 'Ada', roles: ['admin', 'editor'] };\nconst snapshot = JSON.stringify(user, null, 2);\nconsole.log('首次生成的快照：');\nconsole.log(snapshot);\n",
            "exampleGuard": true
          },
          {
            "key": "snapshot-update",
            "title": "19.2 更新快照",
            "description": "如何管理和更新快照",
            "code": "// 更新快照\n// 运行测试时添加 -u 或 --update 参数\n// vitest run -u\n\n// 在测试中更新单个快照\ntest('update specific snapshot', () => {\n  const data = { version: '2.0.0', features: ['a', 'b'] };\n\n  // 强制更新这个快照\n  expect(data).toMatchSnapshot({\n    version: '2.0.0',\n    features: ['a', 'b']\n  });\n});\n",
            "tips": [
              "vitest run -u 更新所有快照",
              "只更新失败测试的快照: vitest run -u -f pattern",
              "property matchers 处理动态值",
              "快照应该加入版本控制"
            ],
            "demo": "\nconst oldSnapshot = JSON.stringify({ name: 'Ada', role: 'admin' }, null, 2);\nconst nextValue = { name: 'Ada', role: 'owner' };\nconsole.log('旧快照：');\nconsole.log(oldSnapshot);\nconsole.log('新值：');\nconsole.log(JSON.stringify(nextValue, null, 2));\nconsole.log('需要更新快照：', oldSnapshot !== JSON.stringify(nextValue, null, 2));\n",
            "exampleGuard": true
          }
        ],
        "category": "testing"
      },
      {
        "key": "advanced",
        "title": "第二十章：高级测试技巧",
        "description": "测试配置、重复测试和自定义匹配器",
        "lessons": [
          {
            "key": "test-each",
            "title": "20.1 参数化测试",
            "description": "使用 test.each 运行多次相似测试",
            "code": "// 参数化测试\ndescribe('test.each', () => {\n  // 数组参数\n  test.each([\n    [1, 1, 2],\n    [2, 3, 5],\n    [0, 0, 0]\n  ])('add(%i, %i) should return %i', (a, b, expected) => {\n    expect(a + b).toBe(expected);\n  });\n\n  // 对象参数\n  test.each([\n    { a: 1, b: 2, expected: 3 },\n    { a: 0, b: 0, expected: 0 },\n    { a: -1, b: 1, expected: 0 }\n  ])('add object: $a + $b = $expected', ({ a, b, expected }) => {\n    expect(a + b).toBe(expected);\n  });\n});\n",
            "tips": [
              "test.each() 用法: (数组) 或 (模板字符串)",
              "$variable 语法访问对象属性",
              "%i, %s, %j 格式化输出",
              "大大减少重复代码"
            ],
            "demo": "\nconst cases = [\n  ['Ada', 3],\n  ['Grace', 5],\n  ['Lin', 3],\n];\nfor (const [name, expectedLength] of cases) {\n  console.log('name=' + name + '，期望长度=' + expectedLength + '，实际=' + name.length);\n}\n",
            "exampleGuard": true
          },
          {
            "key": "custom-matchers",
            "title": "20.2 自定义匹配器",
            "description": "创建可重用的自定义断言",
            "code": "// 自定义匹配器（通过 expect.extend）\nexpect.extend({\n  toBeDivisibleBy(received, divisor) {\n    const pass = received % divisor === 0;\n    return {\n      pass,\n      message: () =>\n        pass\n          ? `${received} is divisible by ${divisor}`\n          : `${received} is not divisible by ${divisor}`\n    };\n  }\n});\n\ntest('custom matchers', () => {\n  expect(10).toBeDivisibleBy(5);\n  expect(10).not.toBeDivisibleBy(3);\n});\n",
            "tips": [
              "expect.extend() 添加自定义匹配器",
              "返回 { pass, message } 对象",
              "自动与 .not 配合使用",
              "放在单独文件或 setup 中"
            ],
            "demo": "\nfunction toBeWithin(actual, expected, tolerance) {\n  return Math.abs(actual - expected) <= tolerance;\n}\nconsole.log('3.14 在 3.1 ± 0.05 内：', toBeWithin(3.14, 3.1, 0.05));\nconsole.log('3.2 在 3.1 ± 0.05 内：', toBeWithin(3.2, 3.1, 0.05));\n",
            "exampleGuard": true
          },
          {
            "key": "setup-teardown",
            "title": "20.3 测试配置和隔离",
            "description": "全局设置和测试隔离策略",
            "code": "// 测试配置和隔离\nlet globalState;\n\ndescribe('isolated tests', () => {\n  // 每个测试前重置状态\n  beforeEach(() => {\n    // 重置全局状态\n    globalState = { count: 0 };\n  });\n\n  test('test 1', () => {\n    globalState.count++;\n    expect(globalState.count).toBe(1);\n  });\n\n  test('test 2 - isolated', () => {\n    // 因为 beforeEach 重置，所以是 0\n    expect(globalState.count).toBe(0);\n    globalState.count = 100;\n    expect(globalState.count).toBe(100);\n  });\n});\n",
            "tips": [
              "beforeEach 而不是 beforeAll",
              "每个测试用独立的数据",
              "用 let 而不是 const",
              "mock 也要在 beforeEach 中创建"
            ],
            "demo": "\nconst log = [];\nconst setup = () => log.push('setup：创建临时目录');\nconst teardown = () => log.push('teardown：删除临时目录');\nlog.push('beforeAll');\nfor (const name of ['test 1', 'test 2']) {\n  setup();\n  log.push('run：' + name);\n  teardown();\n}\nlog.push('afterAll');\nconsole.log(log.join('\\n'));\n",
            "exampleGuard": true
          }
        ],
        "category": "testing"
      },
      {
        "key": "coverage-advanced",
        "title": "第二十一章：覆盖率与高级技巧",
        "description": "掌握测试覆盖率、标签筛选、并发/重试、测试组织与 mock 进阶",
        "lessons": [
          {
            "key": "coverage-basics",
            "title": "21.1 测试覆盖率",
            "description": "运行测试后查看右下角「覆盖率（整体）」面板，了解哪些代码被测试覆盖。实现 isLeapYear 让所有断言通过。",
            "code": "// 运行后查看右下角「覆盖率（整体）」面板\nfunction isLeapYear(year: number): boolean {\n  // TODO: 实现闰年判断\n  // 规则：能被 4 整除但不能被 100 整除，或能被 400 整除\n  return false;\n}\n\ntest('闰年判断', () => {\n  expect(isLeapYear(2000)).toBe(true);\n  expect(isLeapYear(1900)).toBe(false);\n  expect(isLeapYear(2024)).toBe(true);\n  expect(isLeapYear(2023)).toBe(false);\n});\n",
            "tips": [
              "覆盖率面板来自 Vitest 的 --coverage（@vitest/coverage-v8）",
              "提高覆盖率能发现未被测试触达的分支",
              "100% 覆盖率不等于没有 bug，但能减少回归风险"
            ],
            "demo": "\nfunction isLeapYear(year) {\n  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);\n}\nfor (const year of [2024, 2023, 1900, 2000]) {\n  console.log(year + ' 是闰年：' + isLeapYear(year));\n}\n",
            "exampleGuard": true
          },
          {
            "key": "test-tags",
            "title": "21.2 测试标签与筛选",
            "description": "用 test.skip / test.only / test.todo 控制运行范围；命令行可用 --testNamePattern 按名称筛选。",
            "code": "test('正常用例', () => {\n  expect(1 + 1).toBe(2);\n});\n\n// 跳过该用例（不计入失败）\ntest.skip('暂时跳过', () => {\n  expect(1).toBe(2);\n});\n\n// 标记待补，不运行但显示在报告中\ntest.todo('补充边界情况测试');\n\ntest.only('只运行我（其余被忽略）', () => {\n  expect('vitest'.length).toBe(6);\n});\n",
            "tips": [
              "test.only 会忽略同文件其他用例，调试时很有用，提交前记得去掉",
              "test.skip 与 test.todo 都不会让套件失败",
              "运行器当前默认全量运行；only 由测试代码控制"
            ],
            "demo": "\nconst tests = [\n  { name: '快速用例', tag: 'run' },\n  { name: '暂时跳过', tag: 'skip' },\n  { name: '只跑这一个', tag: 'only' },\n  { name: '以后再写', tag: 'todo' },\n];\nfor (const test of tests) console.log('[' + test.tag + '] ' + test.name);\nconsole.log('本次实际执行 run 与 only 的用例');\n",
            "exampleGuard": true
          },
          {
            "key": "concurrent",
            "title": "21.3 并发测试",
            "description": "test.concurrent 让用例并行执行，加速 IO/异步密集型测试。用例之间必须互相独立。",
            "code": "function delay(ms: number) {\n  return new Promise((resolve) => setTimeout(resolve, ms));\n}\n\ntest.concurrent('任务 A', async () => {\n  await delay(20);\n  expect(1 + 1).toBe(2);\n});\n\ntest.concurrent('任务 B', async () => {\n  await delay(20);\n  expect('ab'.length).toBe(2);\n});\n\ntest.concurrent('任务 C', async () => {\n  await delay(20);\n  expect([1, 2, 3]).toHaveLength(3);\n});\n",
            "tips": [
              "并发用例共享状态会互相干扰，务必保持独立",
              "并发能显著缩短大量异步用例的总耗时",
              "可在 describe 上用 test.concurrent 影响整组"
            ],
            "demo": "\n(async () => {\n  const started = Date.now();\n  const tasks = [60, 20, 40].map((ms) => new Promise((resolve) => setTimeout(() => resolve(ms), ms)));\n  const values = await Promise.all(tasks);\n  console.log('完成值：', values);\n  console.log('总耗时约：', Date.now() - started, 'ms（不是 120ms）');\n})();\n",
            "exampleGuard": true
          },
          {
            "key": "retry-flaky",
            "title": "21.4 重试不稳定测试",
            "description": "test(name, { retry: n }, fn) 在偶发失败时自动重试，适合对抗 flaky（不稳定）用例。",
            "code": "test('偶发失败，自动重试', { retry: 3 }, () => {\n  // 模拟一个约 50% 概率失败的不稳定断言\n  if (Math.random() > 0.5) {\n    throw new Error('网络抖动');\n  }\n  expect(true).toBe(true);\n});\n\ntest('稳定用例', () => {\n  expect(Math.max(1, 2, 3)).toBe(3);\n});\n",
            "tips": [
              "retry 是权宜之计，根因仍是代码/环境不稳定，应优先修复",
              "重试会重复执行用例，可能拖慢套件",
              "Vitest 默认不重试，需在用例选项里显式开启"
            ],
            "demo": "\nlet attempts = 0;\nfunction flaky() {\n  attempts += 1;\n  if (attempts < 3) throw new Error('flaky failure');\n  return 'ok';\n}\nfunction retry(fn, times) {\n  let lastError;\n  for (let i = 0; i < times; i += 1) {\n    try {\n      return fn();\n    } catch (error) {\n      lastError = error;\n    }\n  }\n  throw lastError;\n}\nconsole.log('重试结果：', retry(flaky, 3), '；实际尝试：', attempts);\n",
            "exampleGuard": true
          },
          {
            "key": "organization",
            "title": "21.5 测试组织与钩子",
            "description": "用嵌套 describe 与 beforeEach/afterEach 组织用例，让结构清晰、状态可控。",
            "code": "describe('购物车', () => {\n  let cart: string[];\n\n  beforeEach(() => {\n    cart = [];\n  });\n\n  afterEach(() => {\n    cart = [];\n  });\n\n  describe('添加商品', () => {\n    test('添加后长度为 1', () => {\n      cart.push('apple');\n      expect(cart).toHaveLength(1);\n    });\n\n    test('可添加多个', () => {\n      cart.push('apple', 'banana');\n      expect(cart).toHaveLength(2);\n    });\n  });\n\n  describe('清空', () => {\n    test('重置后为空', () => {\n      cart.push('apple');\n      cart = [];\n      expect(cart).toHaveLength(0);\n    });\n  });\n});\n",
            "tips": [
              "beforeEach 保证每个用例拿到干净状态",
              "嵌套 describe 让报告层级清晰",
              "钩子执行顺序：外层 beforeEach → 内层 beforeEach → 用例"
            ],
            "demo": "\nconst log = [];\nlog.push('describe Calculator');\nlog.push('beforeEach：重置计算器');\nlog.push('test add');\nlog.push('afterEach：清理状态');\nlog.push('describe subtract');\nlog.push('beforeEach：重置计算器');\nlog.push('test subtract');\nlog.push('afterEach：清理状态');\nconsole.log(log.join('\\n'));\n",
            "exampleGuard": true
          },
          {
            "key": "mock-advanced",
            "title": "21.6 mock 进阶：依次返回与时间控制",
            "description": "mockImplementationOnce 让 mock 每次调用返回不同值；useFakeTimers/useRealTimers 控制时间流逝。",
            "code": "import { vi } from 'vitest';\n\ntest('依次返回不同值', () => {\n  const fn = vi.fn();\n  fn.mockImplementationOnce(() => 1)\n    .mockImplementationOnce(() => 2)\n    .mockImplementationOnce(() => 3);\n\n  expect(fn()).toBe(1);\n  expect(fn()).toBe(2);\n  expect(fn()).toBe(3);\n});\n\ntest('控制时间流逝', () => {\n  vi.useFakeTimers();\n  const start = Date.now();\n  vi.advanceTimersByTime(1500);\n  expect(Date.now() - start).toBe(1500);\n  vi.useRealTimers(); // 用完恢复真实时间\n});\n",
            "tips": [
              "mockImplementationOnce 用尽后回落到默认实现",
              "useFakeTimers 后定时器不会真的等待，用 advanceTimersByTime 推进",
              "务必在测试结束恢复真实时间（useRealTimers 或 afterEach）"
            ],
            "demo": "\nlet call = 0;\nconst mock = () => {\n  call += 1;\n  return call === 1 ? 'first' : 'second';\n};\nconsole.log('第一次：', mock());\nconsole.log('第二次：', mock());\nconsole.log('固定时间：', new Date(1704067200000).toISOString());\n",
            "exampleGuard": true
          },
          {
            "key": "benchmark",
            "title": "21.7 性能基准测试",
            "description": "用 bench() 测量函数耗时。开启基准模式后，vitest 以基准方式运行并报告均值与吞吐量。",
            "benchmark": true,
            "code": "import { bench, describe } from 'vitest';\n\nfunction sum(n: number) {\n  let s = 0;\n  for (let i = 0; i < n; i++) s += i;\n  return s;\n}\n\ndescribe('sum 性能', () => {\n  bench('累加 1000', () => {\n    sum(1000);\n  });\n\n  bench('累加 100000', () => {\n    sum(100000);\n  });\n});\n",
            "tips": [
              "bench 用于度量性能，不同于 test 的正确性断言",
              "报告中的 mean 是平均耗时（ms），hz 是每秒操作数",
              "基准结果会受机器负载影响，只作相对比较"
            ],
            "demo": "\nfunction work(n) {\n  let sum = 0;\n  for (let i = 0; i < n; i += 1) sum += i;\n  return sum;\n}\nconst samples = [];\nfor (let i = 0; i < 5; i += 1) {\n  const started = performance.now();\n  work(100000);\n  samples.push(performance.now() - started);\n}\nconst average = samples.reduce((sum, value) => sum + value, 0) / samples.length;\nconsole.log('5 次采样耗时：', samples.map((value) => value.toFixed(2) + 'ms').join(', '));\nconsole.log('平均耗时：', average.toFixed(2) + 'ms');\n",
            "exampleGuard": true
          }
        ],
        "category": "testing"
      },
      {
        "key": "test-doubles",
        "title": "第二十二章：测试替身",
        "description": "学习 Dummy、Stub、Spy、Fake 四种测试替身",
        "lessons": [
          {
            "key": "dummy",
            "title": "22.1 Dummy（虚设对象）",
            "description": "只作为参数填充物，不使用其值",
            "code": "// Dummy - 虚设对象\n// 只作为参数传递，不关心其实际内容\n\nfunction sendEmail(to, subject, user) {\n  console.log('Sending email to ' + user.email);\n}\n\n// Dummy 使用示例\ntest('sendEmail with dummy', () => {\n  const message = {\n    to: 'test@example.com',\n    subject: 'Welcome',\n    body: 'Hello!'\n  };\n\n  // user 对象只是占位，不使用其属性\n  const dummyUser = {};\n\n  // 不会报错，因为不关心 user 的内容\n  sendEmail(message.to, message.subject, dummyUser);\n});\n\ntest('dummy as placeholder', () => {\n  // Dummy 只填充参数，不使用\n  function greet(name, config) {\n    return 'Hello, ' + name;\n  }\n\n  const dummyConfig = {};\n  expect(greet('World', dummyConfig)).toBe('Hello, World');\n});\n",
            "tips": [
              "Dummy 只作为参数填充，不关心其内容",
              "通常使用空对象或 as 断言",
              "适合只需要满足接口签名的场景",
              "实际测试中 Dummy 很少单独使用"
            ],
            "demo": "\nfunction createReport(logger) {\n  logger.log('生成报表');\n  return 'report-ready';\n}\nconst dummyLogger = { log() {} };\nconsole.log('Dummy 只是占位：', createReport(dummyLogger));\n",
            "exampleGuard": true
          },
          {
            "key": "stub",
            "title": "22.2 Stub（存根）",
            "description": "提供固定返回值，替代真实依赖",
            "code": "// Stub - 存根\n// 提供预设的返回值，替代真实依赖\n\n// 数据库模块\nconst db = {\n  getUserEmail: vi.fn().mockReturnValue('test@example.com')\n};\n\nfunction sendWelcomeEmail(userId) {\n  const email = db.getUserEmail(userId);\n  return 'Welcome email sent to: ' + email;\n}\n\ntest('Stub returns fixed value', () => {\n  const result = sendWelcomeEmail(1);\n\n  expect(result).toBe('Welcome email sent to: test@example.com');\n  expect(db.getUserEmail).toHaveBeenCalledWith(1);\n});\n",
            "tips": [
              "Stub 提供预设的返回值",
              "使用 mockReturnValue 设置固定值",
              "使用 mockResolvedValue 模拟 Promise 成功",
              "使用 mockRejectedValue 模拟 Promise 失败"
            ],
            "demo": "\nfunction loadUser(repo) {\n  return repo.findById(1);\n}\nconst stubRepo = { findById: () => ({ id: 1, name: 'Stub User' }) };\nconsole.log('Stub 固定返回：', loadUser(stubRepo));\n",
            "exampleGuard": true
          },
          {
            "key": "spy",
            "title": "22.3 Spy（监视器）",
            "description": "监控函数调用，不改变原行为",
            "code": "// Spy - 监视器\n// 监控函数是否被调用，保留原实现\n\nconst calculator = {\n  add: (a, b) => a + b,\n  multiply: (a, b) => a * b\n};\n\ntest('spy on method', () => {\n  // 用 spyOn 监控方法\n  const spy = vi.spyOn(calculator, 'add');\n\n  // 调用原方法\n  const result = calculator.add(2, 3);\n\n  // 验证被调用\n  expect(spy).toHaveBeenCalled();\n  expect(spy).toHaveBeenCalledWith(2, 3);\n\n  // 结果仍然是原始值\n  expect(result).toBe(5);\n\n  // 可以修改实现\n  spy.mockReturnValue(100);\n  expect(calculator.add(1, 1)).toBe(100);\n\n  // 恢复原实现\n  spy.mockRestore();\n  expect(calculator.add(2, 3)).toBe(5);\n});\n",
            "tips": [
              "Spy 监控函数调用，不改变原行为",
              "vi.spyOn() 创建监视器",
              "mockRestore() 恢复原始实现",
              "可以验证调用次数、参数、顺序"
            ],
            "demo": "\nconst service = {\n  save(value) {\n    return 'saved:' + value;\n  },\n};\nconst calls = [];\nconst original = service.save;\nservice.save = function (value) {\n  calls.push(value);\n  return original(value);\n};\nservice.save('Ada');\nconsole.log('Spy 记录调用：', calls);\nconsole.log('原行为仍在：', service.save('Lin'));\n",
            "exampleGuard": true
          },
          {
            "key": "fake",
            "title": "22.4 Fake（伪对象）",
            "description": "有简化实现的真实对象",
            "code": "// Fake - 伪对象\n// 有简化实现的真实对象，用于需要状态或复杂交互的场景\n\n// 真实的 Socket 连接（需要 TCP 服务器）\nclass RealSocket {\n  connect() { /* 连接逻辑 */ }\n  send(data) { /* 发送逻辑 */ }\n  on(event, callback) { /* 监听逻辑 */ }\n}\n\n// Fake Socket（测试用，有完整实现但不连接真实服务器）\nclass FakeSocket {\n  constructor() {\n    this.listeners = new Map();\n    this.messages = [];\n  }\n\n  connect() {\n    console.log('Fake: connected');\n  }\n\n  send(data) {\n    this.messages.push(data);\n  }\n\n  on(event, callback) {\n    if (!this.listeners.has(event)) {\n      this.listeners.set(event, []);\n    }\n    this.listeners.get(event).push(callback);\n  }\n\n  // 测试用的辅助方法\n  trigger(event, data) {\n    const callbacks = this.listeners.get(event) || [];\n    callbacks.forEach(cb => cb(data));\n  }\n\n  getMessages() {\n    return this.messages;\n  }\n}\n\ntest('FakeSocket for testing', () => {\n  const socket = new FakeSocket();\n  const receivedMessages = [];\n\n  socket.on('message', (data) => {\n    receivedMessages.push(data);\n  });\n\n  // 模拟接收消息\n  socket.trigger('message', 'Hello from server');\n  socket.trigger('message', 'Another message');\n\n  expect(receivedMessages).toEqual(['Hello from server', 'Another message']);\n  expect(socket.getMessages()).toEqual([]);\n});\n",
            "tips": [
              "Fake 有完整实现，但不需要外部依赖",
              "适合需要状态或复杂交互的场景",
              "可以添加测试辅助方法（如 trigger）",
              "比 Stub 更接近真实对象"
            ],
            "demo": "\nfunction createFakeRepo() {\n  const rows = new Map();\n  return {\n    save(user) { rows.set(user.id, user); },\n    findById(id) { return rows.get(id) ?? null; },\n  };\n}\nconst repo = createFakeRepo();\nrepo.save({ id: 1, name: 'Ada' });\nconsole.log('Fake 保存后读取：', repo.findById(1));\nconsole.log('Fake 未命中：', repo.findById(2));\n",
            "exampleGuard": true
          },
          {
            "key": "test-doubles-summary",
            "title": "22.5 测试替身对比",
            "description": "四种测试替身的适用场景总结",
            "code": "// 四种测试替身对比\n\n// 1. Dummy - 只作为参数\nconst dummyUser = {};\n\n// 2. Stub - 提供固定返回值\nconst stubFn = vi.fn(() => 'fixed value');\n\n// 3. Spy - 监控调用，保留原行为\nconst obj = {\n  method: () => 'original'\n};\n\n// 4. Fake - 有简化实现的真实对象\nclass FakeDB {\n  constructor() {\n    this.data = new Map();\n  }\n\n  save(key, value) {\n    this.data.set(key, value);\n  }\n  get(key) {\n    return this.data.get(key);\n  }\n}\n\ntest('test doubles summary', () => {\n  // Stub：返回固定值\n  expect(stubFn()).toBe('fixed value');\n\n  // Spy：监控调用，保留原行为\n  const spy = vi.spyOn(obj, 'method');\n  expect(obj.method()).toBe('original');\n  expect(spy).toHaveBeenCalled();\n  spy.mockRestore();\n\n  // Fake：有状态的简化实现\n  const db = new FakeDB();\n  db.save('k', 'v');\n  expect(db.get('k')).toBe('v');\n\n  // Dummy：只是占位参数，不关心内容\n  expect(dummyUser).toBeDefined();\n});\n\n// 选择原则\n// - 只关心是否调用：Spy\n// - 需要固定返回值：Stub\n// - 需要状态或复杂交互：Fake\n// - 只是填充参数：Dummy\n",
            "tips": [
              "Dummy：参数填充，不需要实现",
              "Stub：替代依赖，提供固定值",
              "Spy：监控调用，保留原行为",
              "Fake：有完整实现但更简单（无外部依赖）",
              "实际开发中，vi.fn() 最常用"
            ],
            "demo": "\nconst rows = [\n  ['Dummy', '只填充参数，不参与逻辑', 'logger = { log() {} }'],\n  ['Stub', '固定返回值', 'repo.findById = () => user'],\n  ['Spy', '记录调用，保留原行为', 'spyOn(service, \"save\")'],\n  ['Fake', '简化但可工作的实现', '内存 Map 仓库'],\n];\nfor (const row of rows) console.log(row[0].padEnd(6), row[1], '| 例：' + row[2]);\n",
            "exampleGuard": true
          }
        ],
        "category": "testing"
      },
      {
        "key": "fixture",
        "title": "第二十三章：测试数据构建",
        "description": "学习如何构建可重用的测试数据",
        "lessons": [
          {
            "key": "implicit-inline",
            "title": "23.1 隐式 vs 内联 Fixture",
            "description": "对比硬编码和内联数据的方式",
            "code": "// 隐式 Fixture - 硬编码数据\n// 问题：数据分散，难以维护\ndescribe('Bad Fixture Examples', () => {\n  it('test 1', () => {\n    const user = { name: 'Alice', age: 25, email: 'alice@test.com' };\n    // 使用 user...\n  });\n\n  it('test 2', () => {\n    const user = { name: 'Bob', age: 30, email: 'bob@test.com' };\n    // 使用 user...\n  });\n\n  // 问题：每个测试都定义一遍，数据不一致风险\n});\n\n// 内联 Fixture - 每个测试单独创建\ndescribe('Inline Fixture', () => {\n  it('adds active todo', () => {\n    const todo = {\n      title: 'Test todo',\n      content: 'Test content',\n      state: 'active'  // 每次都写一遍\n    };\n    // 使用 todo...\n  });\n\n  it('adds completed todo', () => {\n    const todo = {\n      title: 'Done todo',\n      content: 'Done content',\n      state: 'completed'  // 重复代码\n    };\n    // 使用 todo...\n  });\n});\n",
            "tips": [
              "避免在每个测试中重复定义相似数据",
              "使用展开运算符合并基础数据",
              "内联适合数据差异大的情况",
              "共享基础数据减少重复"
            ],
            "demo": "\nconst inlineUser = { name: 'Ada', role: 'admin' };\nfunction makeUser() {\n  return { name: 'Ada', role: 'admin' };\n}\nconsole.log('内联数据：', inlineUser);\nconsole.log('工厂数据：', makeUser());\nconsole.log('两者字段一致：', JSON.stringify(inlineUser) === JSON.stringify(makeUser()));\n",
            "exampleGuard": true
          },
          {
            "key": "factory-function",
            "title": "23.2 工厂函数",
            "description": "使用工厂函数创建可配置的测试数据",
            "code": "// 工厂函数 - 封装数据创建逻辑\n\n// 简单工厂函数\nfunction createUser(name) {\n  return {\n    id: Date.now(),\n    name,\n    email: name.toLowerCase() + '@example.com',\n    role: 'user'\n  };\n}\n\n// 带参数的工厂函数\nfunction createUserWithRole(name, role) {\n  return {\n    id: Date.now(),\n    name,\n    email: name.toLowerCase() + '@example.com',\n    role\n  };\n}\n\ndescribe('Factory Function Pattern', () => {\n  test('creates user with defaults', () => {\n    const user = createUser('Alice');\n\n    expect(user.name).toBe('Alice');\n    expect(user.email).toBe('alice@example.com');\n    expect(user.role).toBe('user');\n  });\n\n  test('creates user with custom role', () => {\n    const admin = createUserWithRole('Bob', 'admin');\n    const guest = createUserWithRole('Carol', 'guest');\n\n    expect(admin.role).toBe('admin');\n    expect(guest.role).toBe('guest');\n  });\n});\n",
            "tips": [
              "工厂函数封装数据创建逻辑",
              "使用默认参数减少重复",
              "支持部分覆盖（Partial）",
              "可以创建专门化工厂函数"
            ],
            "demo": "\nfunction makeUser(overrides = {}) {\n  return { name: 'Ada', role: 'student', active: true, ...overrides };\n}\nconsole.log('默认用户：', makeUser());\nconsole.log('管理员：', makeUser({ role: 'admin' }));\nconsole.log('未激活：', makeUser({ active: false }));\n",
            "exampleGuard": true
          },
          {
            "key": "factory-sequence",
            "title": "23.3 序列工厂函数",
            "description": "创建具有唯一标识的测试数据",
            "code": "// 序列工厂 - 自动生成唯一 ID\n\nlet userIdCounter = 0;\nlet emailCounter = 0;\n\nfunction createTestUser(overrides) {\n  const id = ++userIdCounter;\n  return {\n    id,\n    name: 'User' + id,\n    email: 'user' + (++emailCounter) + '@test.com',\n    role: 'user',\n    ...overrides\n  };\n}\n\ndescribe('Sequence Factory', () => {\n  beforeEach(() => {\n    userIdCounter = 0;\n    emailCounter = 0;\n  });\n\n  test('generates unique ids', () => {\n    const user1 = createTestUser();\n    const user2 = createTestUser();\n    const user3 = createTestUser();\n\n    expect(user1.id).toBe(1);\n    expect(user2.id).toBe(2);\n    expect(user3.id).toBe(3);\n  });\n\n  test('generates unique emails', () => {\n    const user1 = createTestUser();\n    const user2 = createTestUser();\n\n    expect(user1.email).toBe('user1@test.com');\n    expect(user2.email).toBe('user2@test.com');\n  });\n});\n",
            "tips": [
              "序列工厂自动生成唯一 ID",
              "使用 beforeEach 重置计数器",
              "可以创建关联实体（如 Order 引用 User）",
              "reset() 方法清理状态"
            ],
            "demo": "\nlet sequence = 0;\nfunction makeUser() {\n  sequence += 1;\n  return { id: sequence, name: 'User ' + sequence };\n}\nconsole.log(makeUser());\nconsole.log(makeUser());\nconsole.log(makeUser());\n",
            "exampleGuard": true
          }
        ],
        "category": "testing"
      },
      {
        "key": "vitest-vs-jest",
        "title": "第二十四章：Vitest 与 Jest 对比",
        "description": "了解 Vitest 与 Jest 的异同",
        "lessons": [
          {
            "key": "syntax-comparison",
            "title": "24.1 语法对比",
            "description": "Vitest 和 Jest 语法的相似之处",
            "code": "// Vitest 和 Jest 语法几乎完全一致\n// 以下代码在两者中都正常工作\n\n// 基本测试\ntest('basic test', () => {\n  expect(1 + 1).toBe(2);\n});\n\n// 使用 describe 分组\ndescribe('Math', () => {\n  it('adds numbers', () => {\n    expect(1 + 2).toBe(3);\n  });\n});\n\n// 生命周期钩子\nbeforeEach(() => {\n  // 初始化\n});\n\nafterEach(() => {\n  // 清理\n});\n\n// 常用匹配器语法一致，实际使用时需写在 test 内并先定义变量：\n// expect(value).toBe(expected);\n// expect(value).toEqual(expected);\n// expect(value).toContain(item);\n// expect(value).toThrow();\n",
            "tips": [
              "Vitest 兼容 Jest 的所有 API",
              "Vitest 使用 vi.fn() 而不是 jest.fn()",
              "Vitest 配置更简单，复用 Vite 配置",
              "Vitest 基于 Vite，启动和热更新更快"
            ],
            "demo": "\nconst rows = [\n  ['定义测试', 'test() / it()', 'test() / it()'],\n  ['分组', 'describe()', 'describe()'],\n  ['断言', 'expect()', 'expect()'],\n  ['mock 函数', 'vi.fn()', 'jest.fn()'],\n];\nfor (const row of rows) console.log(row[0].padEnd(8), 'Vitest: ' + row[1].padEnd(14), 'Jest: ' + row[2]);\n",
            "exampleGuard": true
          },
          {
            "key": "migration-guide",
            "title": "24.2 Jest 迁移到 Vitest",
            "description": "从 Jest 迁移到 Vitest 的指南",
            "code": "// Jest 到 Vitest 迁移检查清单\n\n// 1. Mock 函数\n// Jest: jest.fn()  ->  Vitest: vi.fn()\n// Jest: jest.spyOn() ->  Vitest: vi.spyOn()\n\n// Vitest 写法\nconst mockFn = vi.fn();\n\n// 2. Mock 模块\n// Jest: jest.mock()  ->  Vitest: vi.mock()\n\n// 3. 恢复 Mock\n// Jest: jest.restoreAllMocks()  ->  Vitest: vi.restoreAllMocks()\n\n// 4. 定时器\n// Jest: jest.useFakeTimers()  ->  Vitest: vi.useFakeTimers()\n// Jest: jest.runAllTimers()  ->  Vitest: vi.runAllTimers()\n\ntest('vitest 版 mock API', () => {\n  mockFn('a');\n  expect(mockFn).toHaveBeenCalledWith('a');\n\n  const spy = vi.spyOn({ greet: () => 'hi' }, 'greet');\n  expect(spy).not.toHaveBeenCalled();\n  spy.mockRestore();\n});\n",
            "extraFiles": {
              "database.ts": "// 真实数据库模块（测试中会被 vi.mock 替换）\nexport const query = (sql: string) => [{ id: 1, name: 'Real data' }];\nexport const connect = () => ({ connected: true });\n"
            },
            "tips": [
              "Vitest 兼容 Jest 的大部分 API",
              "只需将 jest.fn() 改为 vi.fn()",
              "Vitest 配置更简单，集成度更高",
              "迁移成本低，大多数测试无需修改"
            ],
            "demo": "\nconst mapping = [\n  ['jest.fn()', 'vi.fn()'],\n  ['jest.mock()', 'vi.mock()'],\n  ['jest.spyOn()', 'vi.spyOn()'],\n  ['jest.useFakeTimers()', 'vi.useFakeTimers()'],\n];\nfor (const [from, to] of mapping) console.log(from + ' -> ' + to);\n",
            "exampleGuard": true
          },
          {
            "key": "why-vitest",
            "title": "24.3 为什么选择 Vitest",
            "description": "Vitest 的优势和使用场景",
            "code": "// Vitest 的优势\n\n/*\n1. 极速启动\n   - 基于 Vite，按需编译\n   - 冷启动比 Jest 快 10-20 倍\n\n2. 优秀的开发体验\n   - 热模块替换 (HMR)\n   - 文件监视模式，开箱即用\n\n3. 原生 TypeScript 支持\n   - 无需额外配置\n   - 类型检查自动完成\n\n4. 兼容 Jest API\n   - 迁移成本低\n   - 社区资源丰富\n\n5. 与 Vite 生态集成\n   - 统一的配置体系\n   - 共享插件系统\n*/\n\n// 使用场景\ndescribe('When to Use Vitest', () => {\n  test('Vite 项目首选', () => {\n    // Vite 项目直接使用 Vitest\n    expect(true).toBe(true);\n  });\n\n  test('需要快速反馈的 TDD', () => {\n    // Vitest 的 watch 模式更快\n    expect(true).toBe(true);\n  });\n\n  test('TypeScript 项目', () => {\n    // 原生支持，无需额外配置\n    expect(true).toBe(true);\n  });\n});\n",
            "tips": [
              "新 Vite 项目强烈推荐使用 Vitest",
              "Vitest 在大型项目启动速度优势明显",
              "TypeScript 项目使用 Vitest 配置更简单",
              "Vitest 和 Jest 可以共存，逐步迁移"
            ],
            "demo": "\nconsole.log('Vitest 与 Vite 共享配置和转换链路');\nconsole.log('原生 ESM、TypeScript、JSX 开箱即用');\nconsole.log('与 Jest API 高度兼容，迁移成本低');\nconsole.log('浏览器与 Node 环境可切换，覆盖率集成简单');\n",
            "exampleGuard": true
          }
        ],
        "category": "testing"
      },
      {
        "key": "test-strategy",
        "title": "第二十五章：测试策略",
        "description": "状态验证、行为验证与测试风格",
        "lessons": [
          {
            "key": "state-vs-behavior",
            "title": "25.1 状态验证 vs 行为验证",
            "description": "两种验证方式的选择",
            "code": "// 状态验证 - 检查对象的最终状态\nclass Counter {\n  constructor() {\n    this.count = 0;\n  }\n\n  increment() {\n    this.count++;\n  }\n\n  getCount() {\n    return this.count;\n  }\n}\n\ntest('state verification', () => {\n  const counter = new Counter();\n\n  counter.increment();\n  counter.increment();\n\n  // 验证最终状态\n  expect(counter.getCount()).toBe(2);\n});\n\n// 行为验证 - 检查方法是否被调用\nclass Service {\n  constructor(notifier) {\n    this.notifier = notifier;\n  }\n\n  notify(message) {\n    this.notifier.send(message);\n  }\n}\n\ntest('behavior verification', () => {\n  const notifier = { send: vi.fn() };\n  const service = new Service(notifier);\n\n  service.notify('hello');\n\n  // 验证行为（方法调用）\n  expect(notifier.send).toHaveBeenCalledWith('hello');\n});\n",
            "tips": [
              "优先使用状态验证，更稳定",
              "行为验证用于无法检查状态的场景",
              "行为验证检查\"是否调用\"，状态验证检查\"结果是什么\"",
              "过度使用行为验证会让测试脆弱"
            ],
            "demo": "\nconst account = { balance: 100 };\nconst audit = [];\nfunction transfer(amount) {\n  account.balance -= amount;\n  audit.push('transfer:' + amount);\n}\ntransfer(30);\nconsole.log('状态验证：余额 =', account.balance);\nconsole.log('行为验证：审计记录 =', audit);\n",
            "exampleGuard": true
          },
          {
            "key": "solitary-sociable",
            "title": "25.2 独居测试 vs 群居测试",
            "description": "Mock 所有依赖 vs 使用真实依赖",
            "code": "// ===== 待测试的业务类 =====\nclass RealInventoryService {\n  checkStock(productId) {\n    return productId > 0;\n  }\n}\n\nclass RealEmailService {\n  sendEmail(to, subject) {\n    return true;\n  }\n}\n\nclass OrderProcessor {\n  constructor(inventory, email) {\n    this.inventory = inventory;\n    this.email = email;\n    this.lastOrder = null;\n  }\n\n  processOrder(productId, quantity, email) {\n    if (!this.inventory.checkStock(productId)) {\n      throw new Error('Out of stock');\n    }\n    this.email.sendEmail(email, 'Order confirmed');\n    this.lastOrder = { productId, quantity };\n    return this.lastOrder;\n  }\n\n  getLastOrder() {\n    return this.lastOrder;\n  }\n}\n\n// 独居测试 (Solitary) - Mock 所有依赖\ndescribe('Solitary Testing', () => {\n  test('processes order with mocks', () => {\n    // Mock 所有依赖\n    const emailService = { sendEmail: vi.fn() };\n    const inventoryService = { checkStock: vi.fn().mockReturnValue(true) };\n\n    // 使用 Mock 的服务\n    const processor = new OrderProcessor(inventoryService, emailService);\n\n    processor.processOrder(1, 2, 'test@example.com');\n\n    // 验证行为\n    expect(emailService.sendEmail).toHaveBeenCalled();\n    expect(inventoryService.checkStock).toHaveBeenCalledWith(1);\n  });\n});\n\n// 群居测试 (Sociable) - 使用真实依赖\ndescribe('Sociable Testing', () => {\n  test('processes order with real services', () => {\n    // 使用真实服务（无外部 I/O，运行快）\n    const emailService = new RealEmailService();\n    const inventoryService = new RealInventoryService();\n\n    const processor = new OrderProcessor(inventoryService, emailService);\n\n    processor.processOrder(1, 2, 'test@example.com');\n\n    // 验证最终结果\n    expect(processor.getLastOrder()).toBeDefined();\n    expect(processor.getLastOrder().productId).toBe(1);\n  });\n});\n",
            "tips": [
              "独居测试：Mock 所有依赖，快速隔离",
              "群居测试：使用真实依赖，更真实",
              "没有绝对的好坏，根据场景选择",
              "大多数单元测试适合独居风格"
            ],
            "demo": "\nfunction priceWithTax(rateProvider) {\n  return 100 * (1 + rateProvider());\n}\nconst fixedRate = () => 0.1;\nconst realRate = () => 0.06;\nconsole.log('独居测试（stub 税率）：', priceWithTax(fixedRate));\nconsole.log('群居测试（真实依赖）：', priceWithTax(realRate));\n",
            "exampleGuard": true
          },
          {
            "key": "what-not-to-test",
            "title": "25.3 不需要测试的代码",
            "description": "识别不需要测试的代码",
            "code": "// 不需要测试的代码类型\n\n// 1. 简单的 Getter/Setter\nclass User {\n  constructor(name) {\n    this._name = name;\n  }\n\n  // 只是转发，没有逻辑\n  get name() { return this._name; }\n  set name(value) { this._name = value; }\n}\n\n// 2. 第三方库的简单包装\n// 如果只是转发调用，不测试\n// function isEqual(a, b) {\n//   return _.isEqual(a, b);  // 测试 lodash 还是 isEqual？\n// }\n\n// 3. 明显不重要的代码\nfunction log(message) {\n  console.log(message);  // console 测试没有意义\n}\n\n// 4. 已经被其他测试覆盖\n// 单元测试 + 集成测试覆盖同一功能\n\n// 有实际逻辑的代码才需要测试\nfunction isAdult(age) {\n  return age >= 18;\n}\n\ntest('只测试有逻辑的代码', () => {\n  expect(isAdult(18)).toBe(true);\n  expect(isAdult(17)).toBe(false);\n});\n",
            "tips": [
              "简单 Getter/Setter 不需要测试",
              "只转发调用的包装函数不测试",
              "测试使用代码，而不是工具代码",
              "测试有逻辑判断的部分",
              "配置对象只是数据，不需要测试"
            ],
            "demo": "\nconst examples = [\n  ['普通 getter', '框架已经保证，重复测试价值低'],\n  ['第三方库内部实现', '应测自己的集成边界'],\n  ['业务规则', '必须测，且要覆盖边界'],\n  ['纯样式细节', '优先用可访问性/行为断言'],\n];\nfor (const [example, reason] of examples) console.log(example.padEnd(12), reason);\n",
            "exampleGuard": true
          }
        ],
        "category": "testing"
      },
      {
        "key": "tdd-practice",
        "title": "第二十六章：TDD 实战演练",
        "description": "红—绿—重构：先看会失败的测试，再写实现让它通过，并用隐藏校验验证你是否真的掌握",
        "lessons": [
          {
            "key": "tdd-fizzbuzz",
            "title": "26.1 TDD：实现 FizzBuzz",
            "description": "经典 TDD 练习。先阅读下方给定的测试用例，然后在编辑器中实现 fizzBuzz，让它全部通过。",
            "code": "// TDD 练习：实现 fizzBuzz\n// 规则：\n// - 能同时被 3 和 5 整除 -> 'FizzBuzz'\n// - 能被 3 整除        -> 'Fizz'\n// - 能被 5 整除        -> 'Buzz'\n// - 否则返回数字本身（字符串形式）\nexport function fizzBuzz(n: number): string {\n  // TODO: 实现你的逻辑\n  return String(n);\n}\n",
            "grader": "import { fizzBuzz } from './lesson';\n\ndescribe('fizzBuzz', () => {\n  test('非 3/5 倍数返回数字本身', () => {\n    expect(fizzBuzz(1)).toBe('1');\n    expect(fizzBuzz(2)).toBe('2');\n    expect(fizzBuzz(4)).toBe('4');\n  });\n\n  test('3 的倍数返回 Fizz', () => {\n    expect(fizzBuzz(3)).toBe('Fizz');\n    expect(fizzBuzz(6)).toBe('Fizz');\n  });\n\n  test('5 的倍数返回 Buzz', () => {\n    expect(fizzBuzz(5)).toBe('Buzz');\n    expect(fizzBuzz(10)).toBe('Buzz');\n  });\n\n  test('15 的倍数返回 FizzBuzz', () => {\n    expect(fizzBuzz(15)).toBe('FizzBuzz');\n    expect(fizzBuzz(30)).toBe('FizzBuzz');\n  });\n});\n",
            "tips": [
              "TDD 节奏：先让测试变红（失败），再写最小实现变绿",
              "先用最简单的方式通过，再考虑重构",
              "隐藏校验会检查 1~100 的全部情况，硬编码几组答案是行不通的"
            ],
            "quiz": [
              {
                "question": "TDD 的经典三步节奏是？",
                "options": [
                  "红—绿—重构",
                  "写—测—删",
                  "设计—编码—发布",
                  "分支—合并—部署"
                ],
                "answer": 0
              },
              {
                "question": "为什么需要“隐藏校验”？",
                "options": [
                  "让页面更美观",
                  "防止只针对可见测试硬编码答案",
                  "加快运行速度",
                  "替代可见测试"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "tdd-anagram",
            "title": "26.2 TDD：判断变位词",
            "description": "实现 isAnagram(a, b)：判断两个字符串是否为变位词（组成字母与数量相同、顺序可不同）。忽略大小写与空格。",
            "code": "// TDD 练习：实现 isAnagram\n// 判断两个字符串是否为变位词（组成字母相同、数量相同，顺序可不同）\n// 忽略大小写，忽略空格\nexport function isAnagram(a: string, b: string): boolean {\n  // TODO: 实现你的逻辑\n  return false;\n}\n",
            "grader": "import { isAnagram } from './lesson';\n\ndescribe('isAnagram', () => {\n  test('是变位词', () => {\n    expect(isAnagram('listen', 'silent')).toBe(true);\n    expect(isAnagram('rail safety', 'fairy tales')).toBe(true);\n  });\n\n  test('不是变位词', () => {\n    expect(isAnagram('hello', 'world')).toBe(false);\n    expect(isAnagram('a', 'aa')).toBe(false);\n  });\n\n  test('忽略大小写与空格', () => {\n    expect(isAnagram('Tom Marvolo Riddle', 'I am Lord Voldemort')).toBe(true);\n  });\n});\n",
            "tips": [
              "思路：把两个字符串归一化（转小写、去空格、排序）后比较",
              "空字符串互为变位词",
              "字母数量必须一致，多一个少一个都不行"
            ],
            "quiz": [
              {
                "question": "判断变位词的关键步骤是？",
                "options": [
                  "比较字符串长度",
                  "归一化后比较字符构成",
                  "比较首字母",
                  "反转字符串"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "tdd-leapyear",
            "title": "26.3 TDD：判断闰年",
            "description": "实现 isLeapYear(year)：闰年规则——能被 400 整除，或能被 4 整除但不能被 100 整除。",
            "code": "// TDD 练习：实现 isLeapYear\n// 闰年规则：\n// - 能被 400 整除           -> true\n// - 能被 100 整除（但非400） -> false\n// - 能被 4 整除              -> true\n// - 其他                     -> false\nexport function isLeapYear(year: number): boolean {\n  // TODO: 实现你的逻辑\n  return false;\n}\n",
            "grader": "import { isLeapYear } from './lesson';\n\ndescribe('isLeapYear', () => {\n  test('能被 400 整除是闰年', () => {\n    expect(isLeapYear(2000)).toBe(true);\n    expect(isLeapYear(1600)).toBe(true);\n  });\n\n  test('能被 100 但不能被 400 整除不是闰年', () => {\n    expect(isLeapYear(1900)).toBe(false);\n    expect(isLeapYear(2100)).toBe(false);\n  });\n\n  test('能被 4 整除但不能被 100 整除是闰年', () => {\n    expect(isLeapYear(2024)).toBe(true);\n    expect(isLeapYear(2020)).toBe(true);\n  });\n\n  test('不能被 4 整除不是闰年', () => {\n    expect(isLeapYear(2023)).toBe(false);\n    expect(isLeapYear(2021)).toBe(false);\n  });\n});\n",
            "tips": [
              "先判 400，再判 100，最后判 4，顺序很重要",
              "能被 100 整除的年份大多是“世纪年”，只有能被 400 整除才是闰年",
              "不要漏掉边界：如 1900 不是闰年，2000 是闰年"
            ],
            "quiz": [
              {
                "question": "下列关于闰年的说法正确的是？",
                "options": [
                  "能被 4 整除就是闰年",
                  "能被 100 整除一定不是闰年",
                  "能被 400 整除是闰年",
                  "每 4 年一定有一个闰年"
                ],
                "answer": 2
              }
            ]
          },
          {
            "key": "tdd-palindrome",
            "title": "26.4 TDD：判断回文",
            "description": "实现 isPalindrome(s)：判断字符串是否为回文（正读反读一致），忽略大小写与非字母数字字符。",
            "code": "// TDD 练习：实现 isPalindrome\n// 判断字符串是否为回文（正读反读一致）\n// 忽略大小写，忽略非字母数字字符\nexport function isPalindrome(s: string): boolean {\n  // TODO: 实现你的逻辑\n  return false;\n}\n",
            "grader": "import { isPalindrome } from './lesson';\n\ndescribe('isPalindrome', () => {\n  test('是回文', () => {\n    expect(isPalindrome('level')).toBe(true);\n    expect(isPalindrome('racecar')).toBe(true);\n    expect(isPalindrome('A man a plan a canal Panama')).toBe(true);\n  });\n\n  test('不是回文', () => {\n    expect(isPalindrome('hello')).toBe(false);\n    expect(isPalindrome('abc')).toBe(false);\n  });\n\n  test('忽略大小写与符号', () => {\n    expect(isPalindrome('Noon')).toBe(true);\n    expect(isPalindrome('Able was I ere I saw Elba')).toBe(true);\n  });\n});\n",
            "tips": [
              "先归一化：转小写、去掉非字母数字，再判断正反向是否相等",
              "空字符串视为回文",
              "可以用双指针从两端向中间比较，避免生成反转字符串"
            ],
            "quiz": [
              {
                "question": "判断回文时通常需要先做哪一步？",
                "options": [
                  "排序",
                  "归一化（去符号/统一大小写）",
                  "反转整个字符串再比较长度",
                  "转大写即可"
                ],
                "answer": 1
              }
            ]
          },
          {
            "key": "tdd-caesar",
            "title": "26.5 TDD：凯撒密码",
            "description": "实现 caesarCipher(str, shift)：把英文字母向前平移 shift 位。只平移字母、保留大小写、非字母字符原样保留；平移越过 z 回到 a；shift 可为负数。",
            "code": "// TDD 练习：实现 caesarCipher\n// 凯撒密码：把英文字母向前平移 shift 位\n// 规则：只平移字母，保留大小写；非字母字符原样保留；\n//       平移超过 z 回到 a；shift 可为负数（反向平移）\nexport function caesarCipher(str: string, shift: number): string {\n  // TODO: 实现你的逻辑\n  return str;\n}\n",
            "grader": "import { caesarCipher } from './lesson';\n\ndescribe('caesarCipher', () => {\n  test('向后平移', () => {\n    expect(caesarCipher('abc', 1)).toBe('bcd');\n    expect(caesarCipher('xyz', 1)).toBe('yza');\n  });\n\n  test('保留大小写', () => {\n    expect(caesarCipher('ABC', 1)).toBe('BCD');\n    expect(caesarCipher('AbC', 2)).toBe('CdE');\n  });\n\n  test('非字母字符原样保留', () => {\n    expect(caesarCipher('a b!', 1)).toBe('b c!');\n    expect(caesarCipher('Hello, World!', 3)).toBe('Khoor, Zruog!');\n  });\n\n  test('负数 shift 反向平移', () => {\n    expect(caesarCipher('bcd', -1)).toBe('abc');\n  });\n});\n",
            "tips": [
              "用取模运算处理“越过字母表末尾绕回”的情况",
              "只对字母做平移，先判断 ASCII 范围（A-Z / a-z）",
              "负数 shift 表示反向平移，取模时记得先 +26 再取模避免负数"
            ],
            "quiz": [
              {
                "question": "凯撒密码处理“越过 z 绕回 a”通常用？",
                "options": [
                  "if 判断分支",
                  "取模运算",
                  "字符串拼接",
                  "递归"
                ],
                "answer": 1
              }
            ]
          }
        ],
        "category": "testing"
      },
      {
        "key": "react-testing",
        "title": "第二十七章：React 组件测试（jsdom）",
        "description": "在 jsdom 环境中用 @testing-library/react 测试 React 组件：渲染、交互与受控输入。课时已给定测试，请你实现组件让它通过。",
        "lessons": [
          {
            "key": "rt-greeting",
            "title": "27.1 渲染组件",
            "description": "实现 Greeting 组件：接收 name 属性，渲染 <h1>Hello, {name}!</h1>。用 render + getByText 验证。",
            "environment": "jsdom",
            "code": "import { type FC } from 'react';\n\nexport const Greeting: FC<{ name: string }> = ({ name }) => {\n  // TODO: 返回 <h1>Hello, {name}!</h1>\n  return null;\n};\n",
            "grader": "import { render, screen } from '@testing-library/react';\nimport { describe, test, expect } from 'vitest';\nimport { Greeting } from './lesson';\n\ndescribe('Greeting', () => {\n  test('渲染问候语', () => {\n    render(<Greeting name=\"Vitest\" />);\n    expect(screen.getByText('Hello, Vitest!')).toBeTruthy();\n  });\n});\n",
            "tips": [
              "用 render(<Comp />) 把组件挂载到 jsdom 的文档中",
              "screen.getByText(...) 找不到文本会直接抛错，从而让测试失败",
              "组件名需与测试导入一致（这里导出 Greeting）"
            ],
            "quiz": [
              {
                "question": "在 @testing-library/react 中，把组件挂载到 DOM 通常用？",
                "options": [
                  "mount()",
                  "render()",
                  "attach()",
                  "display()"
                ],
                "answer": 1
              }
            ],
            "preview": "const { Greeting } = lesson;\nconsole.log(renderToStaticMarkup(<Greeting name=\"Ada\" />));",
            "previewKind": "jsdom"
          },
          {
            "key": "rt-counter",
            "title": "27.2 状态与事件",
            "description": "实现 Counter 组件：渲染一个按钮，文字为 \"count is {n}\"（n 初始 0），点击按钮 n+1。用 fireEvent 触发点击。",
            "environment": "jsdom",
            "code": "import { useState, type FC } from 'react';\n\nexport const Counter: FC = () => {\n  const [count, setCount] = useState(0);\n  // TODO: 渲染 <button>，文字为 `count is ${count}`\n  //       点击时 setCount(count + 1)\n  return null;\n};\n",
            "grader": "import { render, screen, fireEvent } from '@testing-library/react';\nimport { describe, test, expect } from 'vitest';\nimport { Counter } from './lesson';\n\ndescribe('Counter', () => {\n  test('初始为 0，点击后加 1', () => {\n    render(<Counter />);\n    const btn = screen.getByRole('button', { name: /count is 0/i });\n    expect(btn).toBeTruthy();\n    fireEvent.click(btn);\n    expect(screen.getByRole('button', { name: /count is 1/i })).toBeTruthy();\n  });\n});\n",
            "tips": [
              "useState 提供状态与更新函数",
              "fireEvent.click(btn) 模拟一次用户点击",
              "按钮的可访问名称（accessible name）包含其文本内容"
            ],
            "quiz": [
              {
                "question": "模拟一次按钮点击应优先使用？",
                "options": [
                  "btn.click()",
                  "fireEvent.click(btn)",
                  "dispatch(click)",
                  "trigger(btn)"
                ],
                "answer": 1
              }
            ],
            "preview": "const { Counter } = lesson;\nconsole.log(renderToStaticMarkup(<Counter />));",
            "previewKind": "jsdom"
          },
          {
            "key": "rt-mirror",
            "title": "27.3 受控输入",
            "description": "实现 Mirror 组件：渲染一个 <input> 和一个 <p>，让 <p> 实时显示 input 的当前值（受控组件）。",
            "environment": "jsdom",
            "code": "import { useState, type FC } from 'react';\n\nexport const Mirror: FC = () => {\n  const [value, setValue] = useState('');\n  // TODO: 渲染 <input>（受控）与 <p>，\n  //       <p> 实时显示 input 的当前值\n  return null;\n};\n",
            "grader": "import { render, screen, fireEvent } from '@testing-library/react';\nimport { describe, test, expect } from 'vitest';\nimport { Mirror } from './lesson';\n\ndescribe('Mirror', () => {\n  test('输入内容实时回显', () => {\n    render(<Mirror />);\n    const input = screen.getByRole('textbox');\n    fireEvent.change(input, { target: { value: 'Vitest' } });\n    expect(screen.getByText('Vitest')).toBeTruthy();\n  });\n});\n",
            "tips": [
              "受控组件：value 来自 state，onChange 把新值写回 state",
              "getByRole('textbox') 可定位 input",
              "fireEvent.change(input, { target: { value } }) 触发受控更新"
            ],
            "quiz": [
              {
                "question": "受控组件的 input 值应该来自？",
                "options": [
                  "DOM 自身",
                  "React state",
                  "随机数",
                  "ref"
                ],
                "answer": 1
              }
            ],
            "preview": "const { Mirror } = lesson;\nconsole.log(renderToStaticMarkup(<Mirror />));",
            "previewKind": "jsdom"
          }
        ],
        "category": "testing"
      },
      {
        "key": "tdd-advanced",
        "title": "第二十八章：TDD 进阶实战",
        "description": "更多经典 TDD kata：罗马数字、有效括号。测试已给出，请实现让它们通过。",
        "lessons": [
          {
            "key": "roman",
            "title": "28.1 TDD：罗马数字",
            "description": "实现 toRoman(n)，把阿拉伯数字（1-3999）转成罗马数字。测试已给出，请实现让它们通过。",
            "code": "export function toRoman(n: number): string {\n  // TODO: 实现阿拉伯数字 -> 罗马数字\n  return '';\n}\n",
            "grader": "import { toRoman } from './lesson';\n\ndescribe('toRoman', () => {\n  test('基本符号', () => {\n    expect(toRoman(1)).toBe('I');\n    expect(toRoman(5)).toBe('V');\n    expect(toRoman(10)).toBe('X');\n    expect(toRoman(50)).toBe('L');\n    expect(toRoman(100)).toBe('C');\n    expect(toRoman(500)).toBe('D');\n    expect(toRoman(1000)).toBe('M');\n  });\n\n  test('组合与减法', () => {\n    expect(toRoman(4)).toBe('IV');\n    expect(toRoman(9)).toBe('IX');\n    expect(toRoman(40)).toBe('XL');\n    expect(toRoman(90)).toBe('XC');\n    expect(toRoman(400)).toBe('CD');\n    expect(toRoman(900)).toBe('CM');\n  });\n\n  test('综合', () => {\n    expect(toRoman(1994)).toBe('MCMXCIV');\n    expect(toRoman(2024)).toBe('MMXXIV');\n    expect(toRoman(3999)).toBe('MMMCMXCIX');\n  });\n});\n",
            "tips": [
              "用「值-符号」映射表（从大到小）配合贪心取法",
              "减法组合出现在 4/9/40/90/400/900",
              "循环减去能容纳的最大符号，直到 n 为 0"
            ]
          },
          {
            "key": "valid-parens",
            "title": "28.2 TDD：有效括号",
            "description": "实现 isValid(s)，判断括号串是否合法（(), [], {} 三种，且正确嵌套）。测试已给出。",
            "code": "export function isValid(s: string): boolean {\n  // TODO: 用栈判断括号是否匹配\n  return false;\n}\n",
            "grader": "import { isValid } from './lesson';\n\ndescribe('isValid', () => {\n  test('有效', () => {\n    expect(isValid('()')).toBe(true);\n    expect(isValid('()[]{}')).toBe(true);\n    expect(isValid('([])')).toBe(true);\n    expect(isValid('{[]}')).toBe(true);\n  });\n\n  test('无效', () => {\n    expect(isValid('(')).toBe(false);\n    expect(isValid(')(')).toBe(false);\n    expect(isValid('([)]')).toBe(false);\n    expect(isValid('{')).toBe(false);\n  });\n});\n",
            "tips": [
              "用栈：遇到左括号入栈，遇到右括号与栈顶匹配",
              "匹配不上或结束后栈非空都算无效",
              "空串视为有效"
            ]
          }
        ],
        "category": "testing"
      },
      {
        "key": "quality-lab",
        "title": "第二十九章：测试质量实验室",
        "description": "测试全绿不等于测试有效：用变异测试和 AI 测试审阅，练“发现坏测试”的能力。",
        "lessons": [
          {
            "key": "mutation-basics",
            "title": "29.1 变异测试：测试真的能发现回归吗？",
            "description": "先让测试全绿，再运行变异测试；补断言，把存活的变异体逐个杀死。",
            "code": "import { describe, test, expect } from 'vitest';\nimport { add, isAdult, isPositive } from './calculator';\n\ndescribe('calculator', () => {\n  test('add', () => {\n    expect(add(1, 2)).toBe(3);\n  });\n\n  test('isAdult', () => {\n    expect(isAdult(20)).toBe(true);\n  });\n\n  test('isPositive', () => {\n    expect(isPositive(1)).toBe(true);\n  });\n});\n",
            "mutation": {
              "sourceFile": "calculator.ts",
              "source": "export function add(a: number, b: number) {\n  return a + b;\n}\n\nexport function isAdult(age: number) {\n  return age >= 18;\n}\n\nexport function isPositive(n: number) {\n  return n > 0;\n}\n",
              "threshold": 70,
              "maxMutants": 6,
              "description": "把 +、>=、true、> 改坏，看测试能不能发现。"
            },
            "tips": [
              "测试通过只说明“当前代码满足断言”，不说明断言覆盖了所有分支",
              "边界值：18 岁、相等、负数，都是最容易漏的输入",
              "变异体存活 = 你的测试在这个位置没有有效断言"
            ],
            "demo": "\nfunction add(a, b) { return a + b; }\nfunction isAdult(age) { return age >= 18; }\nfunction isPositive(n) { return n > 0; }\nconsole.log('add(1, 2) =', add(1, 2));\nconsole.log('isAdult(20) =', isAdult(20), '；isAdult(17) =', isAdult(17));\nconsole.log('isPositive(1) =', isPositive(1), '；isPositive(0) =', isPositive(0));\nconsole.log('若把 >= 改成 >，isAdult(18) 会从 true 变成 false；只测 20 杀不死这个变异体');\n",
            "exampleGuard": true
          },
          {
            "key": "mutation-boundaries",
            "title": "29.2 变异测试：边界与逻辑组合",
            "description": "折扣函数有多个分支和组合条件；用变异测试找出没被杀死的逻辑漏洞。",
            "code": "import { describe, test, expect } from 'vitest';\nimport { discount } from './pricing';\n\ndescribe('discount', () => {\n  test('会员满 100 打八折', () => {\n    expect(discount(100, true)).toBe(80);\n  });\n\n  test('非会员不满 100 原价', () => {\n    expect(discount(50, false)).toBe(50);\n  });\n});\n",
            "mutation": {
              "sourceFile": "pricing.ts",
              "source": "export function discount(price: number, isMember: boolean) {\n  if (price < 0) throw new Error('price must be >= 0');\n  if (price >= 100 && isMember) return price * 0.8;\n  if (price >= 100) return price * 0.9;\n  return price;\n}\n",
              "threshold": 80,
              "maxMutants": 5,
              "description": "把 >= 改成 >、&& 改成 ||，看边界和组合条件是否被测到。"
            },
            "tips": [
              ">= 改成 > 后，price=100 的行为会变；你的测试有没有正好测 100？",
              "&& 改成 || 后，“满 100 但不是会员”会走错分支；补一个组合用例",
              "边界测试要同时测“刚好等于”和“刚好小于”"
            ],
            "demo": "\nfunction discount(price, isMember) {\n  if (price < 0) throw new Error('price must be >= 0');\n  if (price >= 100 && isMember) return price * 0.8;\n  if (price >= 100) return price * 0.9;\n  return price;\n}\nfor (const [price, member] of [[99, true], [100, true], [100, false]]) {\n  console.log('discount(' + price + ', ' + member + ') =', discount(price, member));\n}\nconsole.log('边界 100 与非会员组合，分别对应 >= 和 && 两个变异点');\n",
            "exampleGuard": true
          },
          {
            "key": "mutation-branches",
            "title": "29.3 变异测试：把每个 return 都逼出来",
            "description": "密码校验有多个提前返回；用变异测试检查你是不是只测了“合法密码”。",
            "code": "import { describe, test, expect } from 'vitest';\nimport { validatePassword } from './password';\n\ndescribe('validatePassword', () => {\n  test('合法密码', () => {\n    expect(validatePassword('Abcdef12')).toBe(true);\n  });\n});\n",
            "mutation": {
              "sourceFile": "password.ts",
              "source": "export function validatePassword(pw: string) {\n  if (pw.length >= 8 && /[A-Z]/.test(pw) && /[0-9]/.test(pw)) {\n    return true;\n  }\n  return false;\n}\n",
              "threshold": 70,
              "maxMutants": 6,
              "description": "把 >=、&&、return true 改坏，检查每个失败分支是否都有用例。"
            },
            "tips": [
              "只测一个合法密码，通常杀不死“条件被放宽/收紧”的变异体",
              "补：太短、没有大写、没有数字、刚好 8 位四类用例",
              "每个提前 return 都应该有一个能让它执行的输入"
            ],
            "demo": "\nfunction validatePassword(password) {\n  if (password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password)) return true;\n  return false;\n}\nfor (const password of ['Abcdef12', 'Abc1', 'abcdef12', 'Abcdefgh']) {\n  console.log(password.padEnd(10), '=>', validatePassword(password));\n}\nconsole.log('只测 Abcdef12，会漏掉太短、没有大写、没有数字三个失败分支');\n",
            "exampleGuard": true
          },
          {
            "key": "review-happy-path",
            "title": "29.4 AI 测试审阅：只测 happy path",
            "description": "AI 写的测试能跑绿，但只验证了“函数被调用过”。找出它漏掉的关键问题。",
            "code": "import { describe, test, expect } from 'vitest';\nimport { divide } from './calculator';\n\ndescribe('divide', () => {\n  test('works', () => {\n    const result = divide(10, 2);\n    expect(result).toBeDefined();\n  });\n});\n",
            "extraFiles": {
              "calculator.ts": "export function divide(a: number, b: number) {\n  if (b === 0) throw new Error('cannot divide by zero');\n  return a / b;\n}\n"
            },
            "tips": [
              "先看断言强度，再看分支覆盖",
              "toBeDefined 几乎是最弱的断言之一"
            ],
            "demo": "\nfunction divide(a, b) {\n  if (b === 0) throw new Error('cannot divide by zero');\n  return a / b;\n}\nconsole.log('happy path：divide(10, 2) =', divide(10, 2));\ntry {\n  divide(1, 0);\n} catch (error) {\n  console.log('除数为 0：', error.message);\n}\nconsole.log('只用 toBeDefined 断言，5、0、NaN 都能通过');\n",
            "exampleGuard": true,
            "review": {
              "aiCode": "import { describe, test, expect } from 'vitest';\nimport { divide } from './calculator';\n\ndescribe('divide', () => {\n  test('works', () => {\n    const result = divide(10, 2);\n    expect(result).toBeDefined();\n  });\n});\n",
              "issues": [
                {
                  "id": "happy-only",
                  "label": "只覆盖正常输入，没有除数为 0 的用例"
                },
                {
                  "id": "weak-assert",
                  "label": "只断言 toBeDefined，没有验证结果等于 5"
                },
                {
                  "id": "no-throw",
                  "label": "没有验证除数为 0 时应抛错"
                },
                {
                  "id": "import-order",
                  "label": "应该把 import 语句放到 describe 里面"
                }
              ]
            }
          },
          {
            "key": "review-overmock",
            "title": "29.5 AI 测试审阅：过度 mock",
            "description": "AI 把依赖全部 mock 掉，然后断言 mock 被调用；这测试到底验证了什么？",
            "code": "import { describe, test, expect, vi } from 'vitest';\nimport { UserService } from './user-service';\n\ntest('getUser', async () => {\n  const repo = {\n    findById: vi.fn().mockResolvedValue({ id: 1, name: 'Ada' }),\n  };\n  const service = new UserService(repo);\n\n  const user = await service.getUser(1);\n\n  expect(repo.findById).toHaveBeenCalledWith(1);\n  expect(user).toEqual({ id: 1, name: 'Ada' });\n});\n",
            "extraFiles": {
              "user-service.ts": "type User = { id: number; name: string };\ntype Repo = { findById: (id: number) => Promise<User | null> };\n\nexport class UserService {\n  constructor(private repo: Repo) {}\n  async getUser(id: number) {\n    const user = await this.repo.findById(id);\n    if (!user) throw new Error('not found');\n    return user;\n  }\n}\n"
            },
            "tips": [
              "mock 的边界：隔离 I/O，不隔离被测逻辑",
              "每个 if 分支至少一个用例"
            ],
            "demo": "\nconst repo = { findById: async () => ({ id: 1, name: 'Ada' }) };\nclass UserService {\n  constructor(repository) { this.repo = repository; }\n  async getUser(id) {\n    const user = await this.repo.findById(id);\n    if (!user) throw new Error('not found');\n    return user;\n  }\n}\n(async () => {\n  const service = new UserService(repo);\n  console.log('真实映射结果：', await service.getUser(1));\n  const missing = new UserService({ findById: async () => null });\n  try {\n    await missing.getUser(999);\n  } catch (error) {\n    console.log('not found 分支：', error.message);\n  }\n})();\n",
            "exampleGuard": true,
            "review": {
              "aiCode": "import { describe, test, expect, vi } from 'vitest';\nimport { UserService } from './user-service';\n\ntest('getUser', async () => {\n  const repo = {\n    findById: vi.fn().mockResolvedValue({ id: 1, name: 'Ada' }),\n  };\n  const service = new UserService(repo);\n\n  const user = await service.getUser(1);\n\n  expect(repo.findById).toHaveBeenCalledWith(1);\n  expect(user).toEqual({ id: 1, name: 'Ada' });\n});\n",
              "issues": [
                {
                  "id": "mock-only",
                  "label": "只验证 mock 被调用，没有验证真实的查询/映射逻辑"
                },
                {
                  "id": "no-not-found",
                  "label": "没有覆盖用户不存在时的分支"
                },
                {
                  "id": "over-mock",
                  "label": "把依赖全部 mock 掉，测试与实现细节耦合"
                },
                {
                  "id": "must-done",
                  "label": "async 测试必须使用 done 回调，否则一定失败"
                }
              ]
            }
          },
          {
            "key": "review-snapshot",
            "title": "29.6 AI 测试审阅：快照太宽",
            "description": "一个 toMatchSnapshot 覆盖整个 DOM，看起来省事，为什么它是坏测试？",
            "environment": "jsdom",
            "code": "import { render } from '@testing-library/react';\nimport { expect, test } from 'vitest';\nimport { UserCard } from './UserCard';\n\ntest('UserCard', () => {\n  const { container } = render(<UserCard name=\"Ada\" role=\"admin\" />);\n  expect(container).toMatchSnapshot();\n});\n",
            "extraFiles": {
              "UserCard.tsx": "export function UserCard({ name, role }: { name: string; role: string }) {\n  return (\n    <div className=\"user-card\">\n      <h2>{name}</h2>\n      <p>{role}</p>\n    </div>\n  );\n}\n"
            },
            "tips": [
              "快照是“实现细节探测器”，不是行为断言",
              "优先 getByRole / getByText"
            ],
            "demo": "\nconst userCard = { name: 'Ada', role: 'admin', className: 'user-card' };\nconsole.log('大快照会锁死整段结构：', JSON.stringify({ div: { className: userCard.className, children: ['h2:Ada', 'p:admin'] } }, null, 2));\nconsole.log('语义断言只关心用户可见行为：', userCard.name === 'Ada' && userCard.role === 'admin');\n",
            "exampleGuard": true,
            "review": {
              "aiCode": "import { render } from '@testing-library/react';\nimport { expect, test } from 'vitest';\nimport { UserCard } from './UserCard';\n\ntest('UserCard', () => {\n  const { container } = render(<UserCard name=\"Ada\" role=\"admin\" />);\n  expect(container).toMatchSnapshot();\n});\n",
              "issues": [
                {
                  "id": "snapshot-broad",
                  "label": "快照覆盖整个 DOM，任何无关结构/样式变化都会失败"
                },
                {
                  "id": "no-semantic",
                  "label": "没有用角色/文本等语义断言验证用户可见行为"
                },
                {
                  "id": "missing-props",
                  "label": "没有覆盖普通用户、缺失字段等不同 props"
                },
                {
                  "id": "snapshot-git",
                  "label": "快照测试必须提交到 git，否则不能运行"
                }
              ]
            }
          }
        ],
        "category": "testing"
      },
      {
        "key": "projects",
        "title": "第三十章：项目实战：多文件与作品集",
        "description": "从单文件练习走到多文件项目：购物车、异步 API 客户端、React 列表组件，每个都能写进作品集。",
        "lessons": [
          {
            "key": "project-cart",
            "title": "30.1 项目 1：购物车计价（多文件）",
            "description": "实现 calculateTotal：数量校验、会员折扣、两位小数。测试会同时 import 你的实现、类型和商品目录。",
            "code": "import type { CartItem } from './types';\n\n/**\n * 计算购物车总价。\n * 规则：\n * - 空购物车返回 0\n * - quantity <= 0 抛错\n * - 会员在商品小计基础上打 9 折\n * - 结果保留两位小数（四舍五入到分）\n */\nexport function calculateTotal(items: CartItem[], isMember = false): number {\n  // TODO: 在这里实现\n  return 0;\n}\n",
            "grader": "import { describe, test, expect } from 'vitest';\nimport { calculateTotal } from './lesson';\nimport { PRODUCTS } from './catalog';\nimport type { CartItem } from './types';\n\nconst [keyboard, mouse] = PRODUCTS;\n\ndescribe('calculateTotal（多文件项目）', () => {\n  test('空购物车返回 0', () => {\n    expect(calculateTotal([])).toBe(0);\n  });\n\n  test('按数量累加商品小计', () => {\n    const items: CartItem[] = [\n      { product: keyboard, quantity: 2 },\n      { product: mouse, quantity: 1 },\n    ];\n    expect(calculateTotal(items)).toBe(keyboard.price * 2 + mouse.price);\n  });\n\n  test('会员打 9 折并保留两位小数', () => {\n    const items: CartItem[] = [{ product: keyboard, quantity: 1 }];\n    expect(calculateTotal(items, true)).toBe(Math.round(keyboard.price * 0.9 * 100) / 100);\n  });\n\n  test('非法数量抛错', () => {\n    expect(() => calculateTotal([{ product: keyboard, quantity: 0 }])).toThrow();\n    expect(() => calculateTotal([{ product: keyboard, quantity: -1 }])).toThrow();\n  });\n});\n",
            "extraFiles": {
              "types.ts": "export interface Product {\n  id: string;\n  name: string;\n  price: number;\n}\n\nexport interface CartItem {\n  product: Product;\n  quantity: number;\n}\n",
              "catalog.ts": "import type { Product } from './types';\n\nexport const PRODUCTS: Product[] = [\n  { id: 'kb-01', name: '机械键盘', price: 399 },\n  { id: 'ms-02', name: '无线鼠标', price: 129 },\n];\n"
            },
            "tips": [
              "先读 types.ts 和 catalog.ts：多文件项目的契约在类型里",
              "先处理空数组和非法数量，再算钱",
              "折扣要作用在“整个小计”上，不是单个商品"
            ]
          },
          {
            "key": "project-api",
            "title": "30.2 项目 2：异步 API 客户端（依赖注入）",
            "description": "实现 fetchUser：校验 id、调用注入的 HttpClient、把 404 原样抛给调用方。测试用 fake client，不联网。",
            "code": "import type { HttpClient } from './http';\n\nexport interface User {\n  id: number;\n  name: string;\n}\n\n/**\n * 通过注入的 HttpClient 获取用户。\n * - id 必须是正整数，否则抛错且不应发起请求\n * - 请求路径：/users/{id}\n * - 404 等错误原样抛给调用方\n */\nexport async function fetchUser(client: HttpClient, id: number): Promise<User> {\n  // TODO: 在这里实现\n  throw new Error('not implemented');\n}\n",
            "grader": "import { describe, test, expect, vi } from 'vitest';\nimport { fetchUser } from './lesson';\nimport type { HttpClient } from './http';\n\nfunction fakeClient(result: unknown): HttpClient {\n  return { get: vi.fn().mockResolvedValue(result) } as unknown as HttpClient;\n}\n\ndescribe('fetchUser（依赖注入）', () => {\n  test('调用 /users/:id 并返回用户', async () => {\n    const client = fakeClient({ id: 1, name: 'Ada' });\n    await expect(fetchUser(client, 1)).resolves.toEqual({ id: 1, name: 'Ada' });\n    expect(client.get).toHaveBeenCalledWith('/users/1');\n  });\n\n  test('非法 id 不发请求', async () => {\n    const client = fakeClient({});\n    await expect(fetchUser(client, 0)).rejects.toThrow();\n    await expect(fetchUser(client, -1)).rejects.toThrow();\n    expect(client.get).not.toHaveBeenCalled();\n  });\n\n  test('404 原样抛出', async () => {\n    const client = { get: vi.fn().mockRejectedValue(new Error('404')) } as unknown as HttpClient;\n    await expect(fetchUser(client, 2)).rejects.toThrow('404');\n  });\n});\n",
            "extraFiles": {
              "http.ts": "export interface HttpClient {\n  get<T>(url: string): Promise<T>;\n}\n"
            },
            "tips": [
              "依赖注入让测试不需要联网：fake client 就是测试替身",
              "先校验参数，再发请求——非法输入不应产生副作用",
              "不要把 404 吞掉；让调用方决定怎么处理"
            ]
          },
          {
            "key": "project-react",
            "title": "30.3 项目 3：React 待办列表（组件 + 多文件）",
            "description": "实现 TodoList：渲染、切换完成状态、空状态。测试用 Testing Library 按用户可见行为查询。",
            "code": "import { useState } from 'react';\nimport type { Todo } from './types';\nimport { TodoItem } from './TodoItem';\n\nexport function TodoList({ initial = [] }: { initial?: Todo[] }) {\n  // TODO: 用 useState 管理 todos，渲染 TodoItem，并处理切换\n  return <div>TodoList</div>;\n}\n",
            "grader": "import { afterEach, describe, test, expect } from 'vitest';\nimport { cleanup, fireEvent, render, screen } from '@testing-library/react';\nimport { TodoList } from './lesson';\nimport type { Todo } from './types';\n\nafterEach(cleanup);\n\nconst todos: Todo[] = [\n  { id: '1', text: '写测试', done: false },\n  { id: '2', text: '写实现', done: true },\n];\n\ndescribe('TodoList（React 组件）', () => {\n  test('渲染所有待办', () => {\n    render(<TodoList initial={todos} />);\n    expect(screen.getByText('写测试')).toBeTruthy();\n    expect(screen.getByText('写实现')).toBeTruthy();\n  });\n\n  test('点击复选框切换完成状态', () => {\n    render(<TodoList initial={todos} />);\n    const checkbox = screen.getByRole('checkbox', { name: '写测试' }) as HTMLInputElement;\n    expect(checkbox.checked).toBe(false);\n    fireEvent.click(checkbox);\n    expect(checkbox.checked).toBe(true);\n  });\n\n  test('空列表显示提示', () => {\n    render(<TodoList initial={[]} />);\n    expect(screen.getByText('暂无待办')).toBeTruthy();\n  });\n});\n",
            "extraFiles": {
              "types.ts": "export interface Todo {\n  id: string;\n  text: string;\n  done: boolean;\n}\n",
              "TodoItem.tsx": "import type { Todo } from './types';\n\nexport function TodoItem({ todo, onToggle }: { todo: Todo; onToggle: (id: string) => void }) {\n  return (\n    <label>\n      <input\n        type=\"checkbox\"\n        checked={todo.done}\n        aria-label={todo.text}\n        onChange={() => onToggle(todo.id)}\n      />\n      <span>{todo.text}</span>\n        </label>\n  );\n}\n"
            },
            "environment": "jsdom",
            "tips": [
              "组件测试查询“用户能看到什么”，不要查 class 名",
              "用 aria-label 给复选框可访问名称，getByRole 更稳",
              "切换状态用函数式 setState，避免闭包旧值"
            ],
            "preview": "const { TodoList } = lesson;\nconsole.log(renderToStaticMarkup(<TodoList initial={[\n  { id: '1', text: '写作业', done: false },\n  { id: '2', text: '跑步', done: true },\n]} />));",
            "previewKind": "jsdom"
          }
        ],
        "category": "testing"
      },
      {
        "key": "quality-gates",
        "title": "第三十一章：测试出口与质量门禁",
        "description": "用契约测试、MSW、可控时钟、可访问性查询和 CI 质量门禁，把零散测试能力收束成可交付的测试工程实践。",
        "lessons": [
          {
            "key": "contract-fetch",
            "title": "31.1 API 契约测试：替换 fetch",
            "description": "用 vi.stubGlobal 替换全局 fetch，验证请求路径、响应结构和错误状态，不联网也能测 API 客户端。",
            "code": "type Todo = { id: number; title: string; done: boolean };\n\nasync function fetchTodo(id: number): Promise<Todo> {\n  const response = await fetch('/api/todos/' + id);\n  if (!response.ok) throw new Error('HTTP ' + response.status);\n  return response.json() as Promise<Todo>;\n}\n\ntest('请求路径和成功响应符合契约', async () => {\n  const mockFetch = vi.fn().mockResolvedValue({\n    ok: true,\n    status: 200,\n    json: async () => ({ id: 1, title: '写测试', done: false }),\n  });\n  vi.stubGlobal('fetch', mockFetch);\n\n  await expect(fetchTodo(1)).resolves.toEqual({ id: 1, title: '写测试', done: false });\n  expect(mockFetch).toHaveBeenCalledWith('/api/todos/1');\n\n  vi.unstubAllGlobals();\n});\n",
            "tips": [
              "全局 fetch 是外部依赖，测试前替换、测试后恢复，避免污染其他用例",
              "契约测试同时验证“请求怎么发”和“响应怎么解析”",
              "错误状态码要显式断言，不能只测 happy path"
            ],
            "quiz": [
              {
                "question": "为什么契约测试要替换 fetch？",
                "options": [
                  "让测试依赖真实网络",
                  "让外部依赖可控、快速且可重复",
                  "让生产代码不需要错误处理",
                  "为了增加测试文件行数"
                ],
                "answer": 1
              }
            ],
            "demo": "\nasync function fetchUser(fetchImpl, id) {\n  const response = await fetchImpl('/api/users/' + id);\n  return { status: response.status, body: await response.json() };\n}\nconst fakeFetch = async (url) => ({\n  status: 200,\n  json: async () => ({ id: 1, path: url }),\n});\n(async () => {\n  console.log('请求结果：', await fetchUser(fakeFetch, 1));\n})();\n",
            "exampleGuard": true
          },
          {
            "key": "flaky-clock",
            "title": "31.2 消除 flaky：用假时钟固定时间",
            "description": "用 vi.useFakeTimers + setSystemTime 固定 now，验证 TTL 边界，避免真实时间导致的偶发失败。",
            "code": "function isExpired(createdAt: number, ttlMs: number, now = Date.now()): boolean {\n  return now - createdAt >= ttlMs;\n}\n\ntest('TTL 未到时不应过期', () => {\n  vi.useFakeTimers();\n  vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));\n\n  const createdAt = Date.now();\n  expect(isExpired(createdAt, 1000)).toBe(false);\n\n  vi.useRealTimers();\n});\n",
            "tips": [
              "真实时间、随机数、网络是 flaky 的三大来源，测试里都要可控",
              "setSystemTime 固定起点，advanceTimersByTime 推进到期边界",
              "afterEach 恢复真实时钟，避免影响后续测试"
            ],
            "quiz": [
              {
                "question": "测试 TTL 时最稳妥的时间策略是？",
                "options": [
                  "真实等待 1 秒",
                  "固定系统时间并推进假时钟",
                  "把 TTL 改成 0",
                  "只测一次，失败就重跑"
                ],
                "answer": 1
              }
            ],
            "demo": "\nfunction isExpired(createdAt, ttlMs, now = Date.now()) {\n  return now - createdAt > ttlMs;\n}\nconst createdAt = new Date('2026-01-01T00:00:00Z').getTime();\nconsole.log('刚好过期边界：', isExpired(createdAt, 1000, createdAt + 1000));\nconsole.log('超过 1ms：', isExpired(createdAt, 1000, createdAt + 1001));\n",
            "exampleGuard": true
          },
          {
            "key": "a11y-role",
            "title": "31.3 可访问性查询：按角色找元素",
            "description": "用 getByRole 和可访问名称测试按钮；当按钮文字变化或结构变化时，测试仍然表达用户意图。",
            "code": "import { render, screen } from '@testing-library/react';\n\nfunction SearchButton({ label = '搜索', disabled = false }: { label?: string; disabled?: boolean }) {\n  return <button disabled={disabled}>{label}</button>;\n}\n\ntest('按钮有可访问名称', () => {\n  render(<SearchButton />);\n  expect(screen.getByRole('button', { name: '搜索' })).toBeTruthy();\n});\n",
            "environment": "jsdom",
            "tips": [
              "优先 getByRole，而不是依赖 class 或 DOM 层级",
              "可访问名称来自文字、aria-label 或 aria-labelledby",
              "断言禁用状态可以直接读 button.disabled，避免依赖额外匹配器"
            ],
            "quiz": [
              {
                "question": "为什么组件测试优先使用 getByRole？",
                "options": [
                  "它比 getByText 更快",
                  "它按用户和辅助技术的语义查询，结构变化时更稳",
                  "它只能查按钮",
                  "它不需要渲染组件"
                ],
                "answer": 1
              }
            ],
            "demo": "\nconst button = { role: 'button', name: '保存' };\nconsole.log('按角色查找：', button.role === 'button');\nconsole.log('按可访问名称查找：', button.name === '保存');\nconsole.log('即使按钮内部结构变化，角色和名称仍是用户意图');\n",
            "exampleGuard": true
          },
          {
            "key": "msw-fetch",
            "title": "31.4 MSW：用 Service Worker 拦截真实 fetch",
            "description": "用 msw/node 的 setupServer 拦截真实 fetch，按 URL 返回可控响应，让 API 客户端测试不再依赖后端。",
            "code": "import { afterAll, afterEach, beforeAll, expect, test } from 'vitest';\nimport { http, HttpResponse } from 'msw';\nimport { setupServer } from 'msw/node';\n\ntype Todo = { id: number; title: string; done: boolean };\n\nconst API = 'http://localhost/api';\n\nasync function fetchTodo(id: number): Promise<Todo> {\n  const response = await fetch(API + '/todos/' + id);\n  if (!response.ok) throw new Error('HTTP ' + response.status);\n  return response.json() as Promise<Todo>;\n}\n\nconst server = setupServer(\n  http.get(API + '/todos/1', () => HttpResponse.json({ id: 1, title: '写测试', done: false })),\n);\n\nbeforeAll(() => server.listen({ onUnhandledRequest: 'error' }));\nafterEach(() => server.resetHandlers());\nafterAll(() => server.close());\n\ntest('MSW 返回可控的任务响应', async () => {\n  await expect(fetchTodo(1)).resolves.toEqual({ id: 1, title: '写测试', done: false });\n});\n",
            "tips": [
              "MSW 在网络层拦截请求，生产代码不需要为测试改写成依赖注入",
              "beforeAll 启动 server，afterEach 重置 handler，afterAll 关闭 server",
              "onUnhandledRequest: \"error\" 能抓出遗漏的请求，而不是静默访问真实网络"
            ],
            "quiz": [
              {
                "question": "MSW 与 vi.mock 的核心区别是？",
                "options": [
                  "MSW 只能 mock 模块",
                  "MSW 在网络层拦截请求，代码不需要改造成本",
                  "MSW 不需要启动 server",
                  "MSW 只能用于浏览器"
                ],
                "answer": 1
              }
            ],
            "demo": "\nasync function getUser(fetchImpl) {\n  const response = await fetchImpl('/api/users/1');\n  return response.json();\n}\nconst handler = async (url) => ({ json: async () => ({ url, id: 1, name: 'Ada' }) });\n(async () => {\n  console.log('MSW 风格 handler 返回：', await getUser(handler));\n})();\n",
            "exampleGuard": true
          },
          {
            "key": "msw-errors",
            "title": "31.5 MSW：网络错误与 HTTP 状态码",
            "description": "用 HttpResponse.error 和状态码模拟断网、500，验证 API 客户端在失败路径上的错误处理。",
            "code": "import { afterAll, afterEach, beforeAll, expect, test } from 'vitest';\nimport { http, HttpResponse } from 'msw';\nimport { setupServer } from 'msw/node';\n\nconst API = 'http://localhost/api';\n\nasync function fetchTodo(id: number): Promise<unknown> {\n  const response = await fetch(API + '/todos/' + id);\n  if (!response.ok) throw new Error('HTTP ' + response.status);\n  return response.json();\n}\n\nconst server = setupServer(\n  http.get(API + '/todos/1', () => HttpResponse.json({ id: 1, title: '正常', done: false })),\n);\n\nbeforeAll(() => server.listen({ onUnhandledRequest: 'error' }));\nafterEach(() => server.resetHandlers());\nafterAll(() => server.close());\n\ntest('正常响应仍可读取', async () => {\n  await expect(fetchTodo(1)).resolves.toEqual({ id: 1, title: '正常', done: false });\n});\n",
            "tips": [
              "失败路径和 happy path 一样重要，500、404、断网都要有可读错误",
              "server.use 只覆盖当前用例，resetHandlers 后恢复默认 handler",
              "HttpResponse.error 模拟网络层失败，适合测重试和降级"
            ],
            "quiz": [
              {
                "question": "测完 500 响应后为什么要 resetHandlers？",
                "options": [
                  "让 MSW 卸载",
                  "清除当前用例的临时 handler，避免污染后续用例",
                  "重置真实服务器",
                  "让 fetch 变成同步"
                ],
                "answer": 1
              }
            ],
            "demo": "\nasync function safeGetUser(fetchImpl) {\n  try {\n    const response = await fetchImpl('/api/users/1');\n    if (response.status >= 500) throw new Error('server error');\n    return await response.json();\n  } catch (error) {\n    return { error: error.message };\n  }\n}\n(async () => {\n  console.log('500 响应：', await safeGetUser(async () => ({ status: 500, json: async () => ({}) })));\n  console.log('网络错误：', await safeGetUser(async () => { throw new Error('network down'); }));\n})();\n",
            "exampleGuard": true
          },
          {
            "key": "msw-request",
            "title": "31.6 MSW：断言请求体与鉴权头",
            "description": "在 handler 里读取 request.json 和 Authorization，同时验证请求怎么发、响应怎么回。",
            "code": "import { afterAll, afterEach, beforeAll, expect, test } from 'vitest';\nimport { http, HttpResponse } from 'msw';\nimport { setupServer } from 'msw/node';\n\nconst API = 'http://localhost/api';\n\nasync function createTodo(title: string, token: string) {\n  const response = await fetch(API + '/todos', {\n    method: 'POST',\n    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },\n    body: JSON.stringify({ title }),\n  });\n  if (!response.ok) throw new Error('HTTP ' + response.status);\n  return response.json() as Promise<{ id: number; title: string; done: boolean }>;\n}\n\nconst server = setupServer(\n  http.post(API + '/todos', async ({ request }) => {\n    const auth = request.headers.get('authorization');\n    const body = await request.json() as { title: string };\n    if (auth !== 'Bearer test-token') {\n      return HttpResponse.json({ detail: 'unauthorized' }, { status: 401 });\n    }\n    return HttpResponse.json({ id: 1, title: body.title, done: false }, { status: 201 });\n  }),\n);\n\nbeforeAll(() => server.listen({ onUnhandledRequest: 'error' }));\nafterEach(() => server.resetHandlers());\nafterAll(() => server.close());\n\ntest('创建任务会带上 JSON 请求体', async () => {\n  await expect(createTodo('写测试', 'test-token')).resolves.toEqual({ id: 1, title: '写测试', done: false });\n});\n",
            "tips": [
              "handler 里的 request 是标准 Request，可以读 header、body 和方法",
              "鉴权和请求体断言放在同一层，避免只测响应不测请求",
              "返回 201 等非 200 成功状态时，用 response.ok 判断而不是 status === 200"
            ],
            "quiz": [
              {
                "question": "handler 中读取 JSON 请求体的正确方式是？",
                "options": [
                  "request.body",
                  "await request.json()",
                  "request.headers.body",
                  "JSON.parse(request)"
                ],
                "answer": 1
              }
            ],
            "demo": "\nasync function createUser(fetchImpl, payload) {\n  return fetchImpl('/api/users', {\n    method: 'POST',\n    headers: { Authorization: 'Bearer token-1' },\n    body: JSON.stringify(payload),\n  });\n}\nconst handler = async (url, init) => ({\n  status: 201,\n  body: JSON.parse(init.body),\n  auth: init.headers.Authorization,\n});\n(async () => {\n  console.log('请求体与鉴权头：', await createUser(handler, { name: 'Ada' }));\n})();\n",
            "exampleGuard": true
          },
          {
            "key": "ci-gate",
            "title": "31.7 CI 质量门禁：什么时候阻断合并",
            "description": "把覆盖率、失败用例和 flaky 重试写成可测试的决策函数，明确什么情况必须阻断流水线。",
            "code": "type QualityReport = {\n  coverage: number;\n  failed: number;\n  flaky: number;\n};\n\nfunction shouldBlockBuild(report: QualityReport): boolean {\n  return report.failed > 0 || report.coverage < 80 || report.flaky > 0;\n}\n\ntest('全部达标时允许合并', () => {\n  expect(shouldBlockBuild({ coverage: 85, failed: 0, flaky: 0 })).toBe(false);\n});\n",
            "tips": [
              "质量门禁要写成纯函数，才能被单元测试覆盖",
              "失败用例、覆盖率阈值和 flaky 是三类不同信号",
              "边界值（80）要单独测，避免 off-by-one"
            ],
            "quiz": [
              {
                "question": "质量门禁最适合怎样实现？",
                "options": [
                  "写死在 CI YAML 里，无法测试",
                  "抽成纯函数并为边界写单元测试",
                  "只在发版前人工检查",
                  "只看覆盖率一个数字"
                ],
                "answer": 1
              }
            ],
            "demo": "\nfunction shouldBlock({ failed, coverage, retries }) {\n  if (failed > 0) return '阻断：存在失败用例';\n  if (coverage < 80) return '阻断：覆盖率低于 80%';\n  if (retries > 0) return '警告：存在 flaky，需要修复';\n  return '通过';\n}\nconsole.log(shouldBlock({ failed: 0, coverage: 90, retries: 0 }));\nconsole.log(shouldBlock({ failed: 1, coverage: 90, retries: 0 }));\nconsole.log(shouldBlock({ failed: 0, coverage: 72, retries: 0 }));\nconsole.log(shouldBlock({ failed: 0, coverage: 90, retries: 2 }));\n",
            "exampleGuard": true
          }
        ],
        "category": "testing"
      },
      {
        "key": "playwright-e2e",
        "title": "第三十二章：Playwright E2E 测试",
        "description": "用真实 Chromium 驱动页面：定位器、表单交互、筛选状态与网络拦截，建立从单元测试到端到端测试的完整链路。",
        "lessons": [
          {
            "key": "e2e-first",
            "title": "32.1 第一个 E2E：打开页面并断言",
            "description": "用 page.goto 打开夹具站点，通过 role 和 test id 定位元素，让真实浏览器替你验证页面。",
            "runtime": "playwright",
            "entry": "lesson.spec.ts",
            "e2eFixture": "todo-board",
            "code": "import { test, expect } from '@playwright/test';\n\ntest('打开任务看板', async ({ page }) => {\n  await page.goto('/');\n  await expect(page.getByRole('heading', { name: '任务看板' })).toBeVisible();\n});\n",
            "tips": [
              "page.goto('/') 会使用服务端注入的 baseURL，不需要写死 localhost 端口",
              "优先用 getByRole 这类面向用户的定位器，样式类名和 DOM 层级都容易变",
              "E2E 断言会自动等待，元素稍晚出现时不要急着加 sleep"
            ],
            "quiz": [
              {
                "question": "Playwright 中 page.goto('/') 的 baseURL 来自哪里？",
                "options": [
                  "浏览器地址栏",
                  "playwright.config 的 use.baseURL",
                  "测试文件的 import 路径",
                  "服务端自动写死为 8000"
                ],
                "answer": 1
              }
            ],
            "demo": "\nconst page = {\n  url: '',\n  async goto(url) { this.url = url; },\n  getByRole(role, options) {\n    return { role, name: options.name, exists: role === 'button' && options.name === '添加任务' };\n  },\n};\n(async () => {\n  await page.goto('http://localhost:4173/');\n  const button = page.getByRole('button', { name: '添加任务' });\n  console.log('打开页面：', page.url);\n  console.log('找到按钮：', button.exists);\n})();\n",
            "exampleGuard": true
          },
          {
            "key": "e2e-form",
            "title": "32.2 表单交互：填写、提交与状态同步",
            "description": "模拟真实用户输入新任务，验证列表数量、统计文案和输入框清空这些联动结果。",
            "runtime": "playwright",
            "entry": "lesson.spec.ts",
            "e2eFixture": "todo-board",
            "code": "import { test, expect } from '@playwright/test';\n\ntest('新增任务后出现在列表中', async ({ page }) => {\n  await page.goto('/');\n  await page.getByRole('textbox', { name: '新任务' }).fill('学习 Playwright');\n  await page.getByRole('button', { name: '添加' }).click();\n  await expect(page.getByText('学习 Playwright')).toBeVisible();\n});\n",
            "tips": [
              "fill 会先清空再输入；输入框已有内容时不要用 type 逐字追加",
              "提交后同时断言列表数量、统计文案和输入框状态，避免只测到一半",
              "错误路径也要覆盖：空标题、后端失败都能暴露真实交互问题"
            ],
            "quiz": [
              {
                "question": "要验证“新增任务后输入框被清空”，最直接的断言是？",
                "options": [
                  "toHaveCount(0)",
                  "toHaveValue('')",
                  "toBeVisible()",
                  "toHaveURL()"
                ],
                "answer": 1
              }
            ],
            "demo": "\nconst state = { tasks: [], input: '' };\nfunction addTask(title) {\n  state.tasks.push(title);\n  state.input = '';\n}\naddTask('写测试');\nconsole.log('列表数量：', state.tasks.length);\nconsole.log('统计文案：', state.tasks.length + ' 项任务');\nconsole.log('输入框已清空：', state.input === '');\n",
            "exampleGuard": true
          },
          {
            "key": "e2e-filter",
            "title": "32.3 定位器与筛选：用角色和状态断言",
            "description": "点击全部 / 未完成 / 已完成筛选，结合 toHaveCount 与 aria-pressed 验证页面状态，而不是只数 DOM 节点。",
            "runtime": "playwright",
            "entry": "lesson.spec.ts",
            "e2eFixture": "todo-board",
            "code": "import { test, expect } from '@playwright/test';\n\ntest('未完成筛选只显示未完成任务', async ({ page }) => {\n  await page.goto('/');\n  await page.getByRole('button', { name: '未完成' }).click();\n  await expect(page.getByTestId('todo-item')).toHaveCount(1);\n});\n",
            "tips": [
              "getByRole + name 比 CSS 选择器更接近用户视角，也更容易发现可访问性问题",
              "toHaveCount 适合断言列表规模，断言具体内容仍要用可见文本或 locator",
              "aria-pressed 能表达筛选按钮的选中状态，比额外加 active 类名更稳定"
            ],
            "quiz": [
              {
                "question": "断言页面上正好有 2 个任务项，最合适的 API 是？",
                "options": [
                  "toHaveText(2)",
                  "toHaveCount(2)",
                  "toBe(2)",
                  "toHaveValue(2)"
                ],
                "answer": 1
              }
            ],
            "demo": "\nconst tasks = [\n  { title: '写测试', done: false },\n  { title: '运行测试', done: true },\n  { title: '提交代码', done: false },\n];\nfor (const filter of ['all', 'active', 'done']) {\n  const visible = tasks.filter((task) => filter === 'all' || (filter === 'done' ? task.done : !task.done));\n  console.log(filter.padEnd(6), '数量：', visible.length, '；按钮 aria-pressed：', filter === 'all');\n}\n",
            "exampleGuard": true
          },
          {
            "key": "e2e-network",
            "title": "32.4 网络拦截：用 page.route 控制后端",
            "description": "不依赖真实后端，用 page.route 直接返回成功和 500 响应，验证页面在可控数据下的渲染与错误提示。",
            "runtime": "playwright",
            "entry": "lesson.spec.ts",
            "e2eFixture": "todo-board",
            "code": "import { test, expect } from '@playwright/test';\n\ntest('用 page.route 模拟后端返回', async ({ page }) => {\n  await page.route('**/api/todos', async (route) => {\n    await route.fulfill({\n      status: 200,\n      contentType: 'application/json',\n      body: JSON.stringify({ items: [{ id: 9, title: '来自 Mock 的任务', done: false }] }),\n    });\n  });\n\n  await page.goto('/');\n  await expect(page.getByText('来自 Mock 的任务')).toBeVisible();\n});\n",
            "tips": [
              "page.route 拦截的是浏览器发出的请求，不是 Node 进程里的 fetch",
              "先注册路由再 goto，否则首个请求可能已经打到真实夹具服务",
              "成功分支和 500/断网分支都测，才能确认错误态不是“碰巧能显示”"
            ],
            "quiz": [
              {
                "question": "page.route('**/api/todos') 主要用来做什么？",
                "options": [
                  "修改测试文件",
                  "拦截浏览器请求并返回可控响应",
                  "启动真实后端",
                  "生成覆盖率报告"
                ],
                "answer": 1
              }
            ],
            "demo": "\nasync function loadTasks(route) {\n  try {\n    const response = await route();\n    if (response.status === 500) throw new Error('加载失败');\n    return response.body;\n  } catch (error) {\n    return { error: error.message };\n  }\n}\n(async () => {\n  console.log('成功响应：', await loadTasks(async () => ({ status: 200, body: ['任务 A'] })));\n  console.log('500 响应：', await loadTasks(async () => ({ status: 500, body: [] })));\n})();\n",
            "exampleGuard": true
          }
        ],
        "category": "testing"
      }
    ]
  },
  {
    "key": "python",
    "title": "Python 全栈实验室",
    "shortTitle": "Python 全栈",
    "description": "从 Python 基础、pytest 到 FastAPI、PostgreSQL 和 Docker，完成一个可部署的后端项目。",
    "route": "/python",
    "language": "python",
    "runtime": "pytest",
    "status": "live",
    "plannedLessons": 100,
    "accent": "#5f9df7",
    "icon": "python",
    "highlights": [
      "30 核心 + 70 进阶已开放",
      "pytest + FastAPI",
      "SQLAlchemy + Docker",
      "完整轨道已开放 100 课"
    ],
    "modules": [
      "Python 基础",
      "pytest 测试",
      "FastAPI 与 PostgreSQL",
      "工程化与 Capstone",
      "Python 工程进阶",
      "FastAPI 进阶",
      "pytest 进阶",
      "数据库进阶",
      "Python 标准库",
      "Docker 与部署",
      "CI 与质量"
    ],
    "certificateTitle": "Python 后端 / 全栈证书",
    "examKey": "python",
    "chapters": [
      {
        "key": "python-basics",
        "title": "Python 基础",
        "description": "从函数、类型和容器开始，逐步掌握控制流、模块、异常与类。实战课时可先运行代码看输出，再用 pytest 验证结果；测试编写课直接运行 pytest。",
        "lessons": [
          {
            "runtime": "pytest",
            "key": "hello-function",
            "title": "1.1 第一个 Python 函数",
            "description": "编写 greet(name)，返回 Hello, name!。先熟悉 Python 函数、返回值和 pytest 断言。",
            "code": "def greet(name: str) -> str:\n    # TODO: 返回 \"Hello, <name>!\"\n    pass\n",
            "grader": "from lesson import greet\n\n\ndef test_greet_returns_message():\n    assert greet(\"Ada\") == \"Hello, Ada!\"\n\n\ndef test_greet_handles_empty_name():\n    assert greet(\"\") == \"Hello, !\"\n",
            "tips": [
              "f-string 用 f\"...\" 开头，变量放进 {} 里。",
              "函数没有显式 return 时会返回 None，断言会失败。",
              "先让第一个断言通过，再处理空字符串这种边界输入。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "format-price",
            "title": "1.2 数字、字符串与格式化",
            "description": "把以分为单位的整数格式化为美元价格，练习整数运算与 f-string 精度。",
            "code": "def format_price(cents: int) -> str:\n    # TODO: 1999 -> \"$19.99\"，0 -> \"$0.00\"\n    pass\n",
            "grader": "from lesson import format_price\n\n\ndef test_formats_dollars_and_cents():\n    assert format_price(1999) == \"$19.99\"\n\n\ndef test_formats_zero():\n    assert format_price(0) == \"$0.00\"\n",
            "tips": [
              "除以 100 得到元；`:.2f` 表示保留两位小数。",
              "美元符号可以直接拼在字符串前面，避免和 f-string 的占位符混淆。",
              "整数除法会丢掉小数，这里要先做浮点除法。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "unique-words",
            "title": "1.3 list、set 与排序",
            "description": "把一句话拆成小写单词并去重，返回按字母排序的列表，练习 split、set 与 sorted。",
            "code": "def unique_words(text: str) -> list[str]:\n    # TODO: 返回去重并排序的小写单词列表\n    pass\n",
            "grader": "from lesson import unique_words\n\n\ndef test_unique_words_sorts_and_dedupes():\n    assert unique_words(\"Python pytest python\") == [\"pytest\", \"python\"]\n\n\ndef test_unique_words_empty_text():\n    assert unique_words(\"\") == []\n",
            "tips": [
              "`text.lower().split()` 先统一大小写再按空白拆分。",
              "`set(...)` 去重，`sorted(...)` 返回新的有序列表。",
              "本题不处理标点；先严格按空白拆分即可。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "fizzbuzz",
            "title": "1.4 if、for 与 while",
            "description": "实现 FizzBuzz，练习条件分支、循环和提前处理边界。",
            "code": "def fizzbuzz(limit: int) -> list[str]:\n    # TODO: 返回 1..limit 的 FizzBuzz 列表\n    # 3 的倍数 -> Fizz，5 的倍数 -> Buzz，15 的倍数 -> FizzBuzz\n    pass\n",
            "grader": "from lesson import fizzbuzz\n\n\ndef test_returns_first_five():\n    assert fizzbuzz(5) == [\"1\", \"2\", \"Fizz\", \"4\", \"Buzz\"]\n\n\ndef test_fizzbuzz_at_fifteen():\n    assert fizzbuzz(15)[-1] == \"FizzBuzz\"\n\n\ndef test_empty_limit():\n    assert fizzbuzz(0) == []\n",
            "tips": [
              "先判断 15 的倍数，再判断 3 和 5，否则 FizzBuzz 会被提前匹配成 Fizz。",
              "`range(1, limit + 1)` 才能包含 limit 本身。",
              "结果里的普通数字要转成字符串，保持列表元素类型一致。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "apply-discount",
            "title": "1.5 函数、参数与作用域",
            "description": "实现带默认参数的折扣函数，并处理非法输入。理解默认参数、返回值和参数校验。",
            "code": "def apply_discount(price: float, percent: float = 10) -> float:\n    # TODO: 返回折后价，保留两位小数\n    # price < 0 或 percent 不在 0..100 时抛 ValueError\n    pass\n",
            "grader": "import pytest\nfrom lesson import apply_discount\n\n\ndef test_default_discount_is_ten_percent():\n    assert apply_discount(100) == 90.0\n\n\ndef test_custom_discount():\n    assert apply_discount(50, 20) == 40.0\n\n\ndef test_negative_price_is_rejected():\n    with pytest.raises(ValueError):\n        apply_discount(-1)\n",
            "tips": [
              "默认参数只在调用方没有传值时生效，不会改变调用方传入的值。",
              "价格保留两位小数可以用 round(value, 2)。",
              "非法输入用 raise ValueError(...) 明确告诉调用方。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "module-import",
            "title": "1.6 模块、包与 import",
            "description": "从服务端提供的 helpers 模块导入 clamp，把分数限制在 0 到 100。练习跨文件导入。",
            "code": "from helpers import clamp\n\n\ndef normalize_score(score: int) -> int:\n    # TODO: 用 clamp 把分数限制在 0..100\n    pass\n",
            "extraFiles": {
              "helpers.py": "def clamp(value: int, low: int, high: int) -> int:\n    return max(low, min(value, high))\n"
            },
            "grader": "from lesson import normalize_score\n\n\ndef test_normal_score_is_unchanged():\n    assert normalize_score(85) == 85\n\n\ndef test_score_above_hundred_is_clamped():\n    assert normalize_score(120) == 100\n\n\ndef test_negative_score_is_clamped():\n    assert normalize_score(-5) == 0\n",
            "tips": [
              "`from helpers import clamp` 导入的是服务端已经放好的模块，不需要自己创建。",
              "先看 clamp 的参数顺序，再决定传哪三个值。",
              "导入失败通常意味着模块名或函数名拼错了。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "read-config",
            "title": "1.7 异常与文件读写",
            "description": "读取 KEY=VALUE 配置文件中的 PORT，处理文件不存在、缺少键和非法数字三类情况。",
            "code": "def read_port(path: str) -> int:\n    # TODO: 读取 path 中第一个 PORT=...，返回整数端口\n    # 文件不存在让 FileNotFoundError 自然抛出；缺少 PORT 或数字非法抛 ValueError\n    pass\n",
            "extraFiles": {
              "settings.env": "# local configuration\nPORT=8000\nDEBUG=1\n",
              "broken.env": "PORT=not-a-number\n",
              "commented.env": "# comment\nPORT = 5432\n"
            },
            "grader": "import pytest\nfrom lesson import read_port\n\n\ndef test_reads_port_from_file():\n    assert read_port(\"settings.env\") == 8000\n\n\ndef test_invalid_port_raises_value_error():\n    with pytest.raises(ValueError):\n        read_port(\"broken.env\")\n\n\ndef test_missing_file_raises_file_not_found():\n    with pytest.raises(FileNotFoundError):\n        read_port(\"missing.env\")\n",
            "tips": [
              "用 with open(...) as file 可以确保文件句柄自动关闭。",
              "转换失败时 int() 会抛 ValueError；不要把它吞掉后返回 None。",
              "缺少 PORT 和端口非法是两种不同错误，但都可以用 ValueError 表达。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "task-dataclass",
            "title": "1.8 类、dataclass 与组合",
            "description": "用 dataclass 表示任务，实现 complete() 返回新对象，理解值对象与不可变更新。",
            "code": "from dataclasses import dataclass\n\n\n@dataclass\nclass Task:\n    title: str\n    done: bool = False\n\n    def complete(self) -> \"Task\":\n        # TODO: 返回一个 done=True 的新 Task，不修改原对象\n        pass\n",
            "grader": "from lesson import Task\n\n\ndef test_defaults_to_not_done():\n    task = Task(\"Write docs\")\n    assert task.title == \"Write docs\"\n    assert task.done is False\n\n\ndef test_complete_returns_new_task():\n    task = Task(\"Write docs\")\n    completed = task.complete()\n    assert completed.done is True\n    assert completed.title == \"Write docs\"\n\n\ndef test_original_is_not_mutated():\n    task = Task(\"Write docs\")\n    task.complete()\n    assert task.done is False\n",
            "tips": [
              "dataclass 会根据字段自动生成 __init__，不需要自己写构造函数。",
              "返回 Task(self.title, True) 会创建新对象，原对象保持不变。",
              "如果要修改原对象，可以直接赋值 self.done = True，但本题要求不可变更新。"
            ]
          }
        ]
      },
      {
        "key": "python-pytest",
        "title": "pytest 测试",
        "description": "从第一个测试开始，掌握异常断言、fixture、参数化、mock 和覆盖率。测试课以你写的测试文件为运行入口。",
        "lessons": [
          {
            "runtime": "pytest",
            "key": "pytest-first-test",
            "title": "2.1 第一个 pytest 测试",
            "description": "为现成的 calculator 模块补全测试文件。理解测试文件命名、import 和 assert。",
            "entry": "test_lesson.py",
            "code": "from calculator import add\n\n\ndef test_add():\n    assert add(2, 3) == 5\n\n\ndef test_subtract():\n    # TODO: 导入 subtract，测试 7 - 4 == 3\n    assert False\n",
            "extraFiles": {
              "calculator.py": "def add(a: int, b: int) -> int:\n    return a + b\n\n\ndef subtract(a: int, b: int) -> int:\n    return a - b\n"
            },
            "tips": [
              "pytest 默认发现 test_*.py 文件里的 test_* 函数。",
              "先把需要的函数 import 进来，再写断言；一个测试只验证一个行为。",
              "测试文件里不需要写 if __name__ == \"__main__\"。"
            ],
            "demo": "\nfrom calculator import add, subtract\n\nprint(\"add(2, 3) =\", add(2, 3))\nprint(\"subtract(7, 4) =\", subtract(7, 4))\nprint(\"add(-2, 2) =\", add(-2, 2))\n"
          },
          {
            "runtime": "pytest",
            "key": "pytest-exceptions",
            "title": "2.2 assert 与异常断言",
            "description": "为 parse_age 补齐正常路径和异常路径测试，学会使用 pytest.raises 与 match。",
            "entry": "test_lesson.py",
            "code": "import pytest\nfrom validators import parse_age\n\n\ndef test_parse_age():\n    assert parse_age(\"18\") == 18\n\n\ndef test_negative_age_is_rejected():\n    # TODO: 用 pytest.raises 断言 ValueError\n    assert False\n",
            "extraFiles": {
              "validators.py": "def parse_age(text: str) -> int:\n    age = int(text)\n    if age < 0:\n        raise ValueError(\"age must be non-negative\")\n    return age\n"
            },
            "tips": [
              "pytest.raises(ValueError) 只有在代码真的抛出异常时才会通过。",
              "match 参数接收正则表达式，可以用来检查错误消息。",
              "异常测试也要覆盖正常路径，避免只测“会报错”。"
            ],
            "demo": "\nfrom validators import parse_age\n\nprint(\"parse_age('18') =\", parse_age(\"18\"))\nfor raw in (\"-1\", \"abc\"):\n    try:\n        parse_age(raw)\n    except ValueError as error:\n        print(\"parse_age(\" + repr(raw) + \") 抛出 ValueError:\", error)\n"
          },
          {
            "runtime": "pytest",
            "key": "pytest-fixtures",
            "title": "2.3 fixture 生命周期",
            "description": "用 fixture 复用购物车数据，理解 fixture 的返回值、参数注入和测试隔离。",
            "entry": "test_lesson.py",
            "code": "import pytest\nfrom orders import total\n\n\n@pytest.fixture\ndef cart():\n    # TODO: 返回两个商品，让总价等于 30.0\n    return []\n\n\ndef test_cart_total(cart):\n    assert total(cart) == 30.0\n",
            "extraFiles": {
              "orders.py": "def total(items: list[dict]) -> float:\n    return round(sum(item[\"price\"] * item[\"qty\"] for item in items), 2)\n"
            },
            "tips": [
              "fixture 函数名就是测试参数名；pytest 会自动注入返回值。",
              "默认 fixture 每个测试都会重新执行，测试之间不会共享同一份数据。",
              "不要在 fixture 里写断言；把断言留给测试函数。"
            ],
            "demo": "\nfrom orders import total\n\ncart = [\n    {\"price\": 10.0, \"qty\": 2},\n    {\"price\": 5.0, \"qty\": 2},\n]\nprint(\"购物车总价 =\", total(cart))\nprint(\"空购物车总价 =\", total([]))\n"
          },
          {
            "runtime": "pytest",
            "key": "pytest-parametrize",
            "title": "2.4 参数化测试",
            "description": "用 parametrize 一次覆盖多组 slugify 输入，减少重复测试函数。",
            "entry": "test_lesson.py",
            "code": "import pytest\nfrom text import slugify\n\n\n@pytest.mark.parametrize(\"raw, expected\", [\n    (\"Hello World\", \"hello-world\"),\n])\ndef test_slugify(raw, expected):\n    assert slugify(raw) == expected\n\n\ndef test_more_cases():\n    # TODO: 用 parametrize 再覆盖至少两组输入\n    assert False\n",
            "extraFiles": {
              "text.py": "import re\n\n\ndef slugify(text: str) -> str:\n    return re.sub(r\"[^a-z0-9]+\", \"-\", text.lower()).strip(\"-\")\n"
            },
            "tips": [
              "parametrize 的第一个参数是参数名列表，第二个参数是元组列表。",
              "测试函数参数要与 parametrize 的参数名一一对应。",
              "先保留一组基础用例，再逐步加入空格、数字和符号边界。"
            ],
            "demo": "\nfrom text import slugify\n\nfor raw in (\"Hello World\", \"  Python 3.13  \", \"already-slug\", \"!!!\"):\n    print(repr(raw), \"->\", repr(slugify(raw)))\n"
          },
          {
            "runtime": "pytest",
            "key": "pytest-mock",
            "title": "2.5 mock 与 monkeypatch",
            "description": "用 monkeypatch 替换真实网络请求，隔离外部依赖，测试 quote 的计算逻辑。",
            "entry": "test_lesson.py",
            "code": "from pricing import quote\n\n\ndef test_quote_uses_rate():\n    # TODO: 用 monkeypatch 替换 pricing.fetch_rate，返回 2.0\n    assert quote(10) == 20.0\n",
            "extraFiles": {
              "pricing.py": "def fetch_rate() -> float:\n    raise RuntimeError(\"network access is disabled in tests\")\n\n\ndef quote(amount: float) -> float:\n    return round(amount * fetch_rate(), 2)\n"
            },
            "tips": [
              "monkeypatch.setattr 会在测试结束后自动恢复原属性。",
              "要替换模块里的函数时，先 import 模块，再 setattr(模块, \"函数名\", 假函数)。",
              "不要在测试里真的发网络请求；用固定的假返回值让测试稳定。"
            ],
            "demo": "\nimport pricing\nfrom pricing import quote\n\npricing.fetch_rate = lambda: 2.0\nprint(\"替换 fetch_rate 后 quote(10) =\", quote(10))\npricing.fetch_rate = lambda: 1.5\nprint(\"替换 fetch_rate 后 quote(20) =\", quote(20))\n"
          },
          {
            "runtime": "pytest",
            "key": "coverage-branches",
            "title": "2.6 coverage 与测试报告",
            "description": "实现三路分支的 classify_number，并用测试覆盖负数和正数分支，观察覆盖率报告。",
            "coverage": true,
            "code": "def classify_number(value: int) -> str:\n    # TODO: 负数 -> \"negative\"，0 -> \"zero\"，正数 -> \"positive\"\n    pass\n",
            "grader": "from lesson import classify_number\n\n\ndef test_negative():\n    assert classify_number(-1) == \"negative\"\n\n\ndef test_zero():\n    assert classify_number(0) == \"zero\"\n\n\ndef test_positive():\n    assert classify_number(1) == \"positive\"\n",
            "tips": [
              "三个分支都要被测试命中，覆盖率才会接近 100%。",
              "先写 if 处理负数，再用 if 处理零，最后 return 正数。",
              "覆盖率不是目的；它只是提醒你还有哪些分支没有被执行。"
            ]
          }
        ]
      },
      {
        "key": "python-fastapi",
        "title": "FastAPI 与数据",
        "description": "从 HTTP 与 JSON 开始，写 GET/POST 接口、Pydantic 校验、错误处理，再用 SQL 与 SQLAlchemy 完成数据读写。",
        "lessons": [
          {
            "runtime": "pytest",
            "key": "http-health",
            "title": "3.1 HTTP、JSON 与 REST",
            "description": "创建第一个 FastAPI 健康检查接口，理解路由、JSON 响应和状态码。",
            "entry": "app.py",
            "code": "from fastapi import FastAPI\n\napp = FastAPI()\n\n# TODO: 添加 GET /health，返回 {\"status\": \"ok\"}\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\n\n\ndef test_health_returns_ok():\n    response = client.get(\"/health\")\n    assert response.status_code == 200\n    assert response.json() == {\"status\": \"ok\"}\n\n\ndef test_health_is_json():\n    response = client.get(\"/health\")\n    assert response.headers[\"content-type\"].startswith(\"application/json\")\n",
            "tips": [
              "FastAPI 用 @app.get(\"/health\") 把函数挂到 GET 路由。",
              "返回 dict 时 FastAPI 会自动序列化为 JSON。",
              "200 表示成功，404 表示路由不存在，405 表示方法不允许。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "http-path-param",
            "title": "3.2 第一个 FastAPI 接口",
            "description": "实现带路径参数的问候接口，理解 URL 参数如何进入函数。",
            "entry": "app.py",
            "code": "from fastapi import FastAPI\n\napp = FastAPI()\n\n# TODO: 添加 GET /greet/{name}，返回 {\"message\": \"Hello, <name>!\"}\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\n\n\ndef test_greets_ada():\n    response = client.get(\"/greet/Ada\")\n    assert response.status_code == 200\n    assert response.json() == {\"message\": \"Hello, Ada!\"}\n\n\ndef test_greets_another_name():\n    assert client.get(\"/greet/Lin\").json()[\"message\"] == \"Hello, Lin!\"\n",
            "tips": [
              "路径里的 {name} 会作为关键字参数传给函数。",
              "FastAPI 会做 URL 解码，中文名字也能正确收到。",
              "函数返回 dict 即可，不需要手动构造 JSONResponse。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "pydantic-model",
            "title": "3.3 Pydantic 请求/响应模型",
            "description": "用 Pydantic 定义 UserIn / UserOut，让非法年龄自动返回 422，并控制响应字段。",
            "entry": "app.py",
            "code": "from fastapi import FastAPI\nfrom pydantic import BaseModel, Field\n\napp = FastAPI()\n\n\nclass UserIn(BaseModel):\n    name: str\n    age: int = Field(ge=0)\n\n\nclass UserOut(UserIn):\n    id: int\n\n\n# TODO: POST /users，返回 UserOut(id=1, name=..., age=...)\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\n\n\ndef test_creates_user():\n    response = client.post(\"/users\", json={\"name\": \"Ada\", \"age\": 30})\n    assert response.status_code == 200\n    assert response.json() == {\"id\": 1, \"name\": \"Ada\", \"age\": 30}\n\n\ndef test_rejects_negative_age():\n    assert client.post(\"/users\", json={\"name\": \"Ada\", \"age\": -1}).status_code == 422\n\n\ndef test_requires_name():\n    assert client.post(\"/users\", json={\"age\": 30}).status_code == 422\n",
            "tips": [
              "Pydantic 的 Field(ge=0) 会把负数请求阻止在路由之前。",
              "response_model 决定响应字段；UserOut 比 UserIn 多一个 id。",
              "payload.model_dump() 可以把模型转成 dict，再用 ** 展开。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "http-query-status",
            "title": "3.4 路径参数、查询参数与状态码",
            "description": "实现列表与详情接口，用 Query 校验分页参数，用 HTTPException 返回 404。",
            "entry": "app.py",
            "code": "from fastapi import FastAPI\n\napp = FastAPI()\n\nITEMS = [\n    {\"id\": 1, \"name\": \"Keyboard\"},\n    {\"id\": 2, \"name\": \"Mouse\"},\n    {\"id\": 3, \"name\": \"Monitor\"},\n    {\"id\": 4, \"name\": \"Cable\"},\n    {\"id\": 5, \"name\": \"Stand\"},\n]\n\n# TODO: GET /items?limit=2&offset=0 和 GET /items/{item_id}\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\n\n\ndef test_lists_first_page():\n    response = client.get(\"/items?limit=2&offset=0\")\n    assert response.status_code == 200\n    assert [item[\"name\"] for item in response.json()[\"items\"]] == [\"Keyboard\", \"Mouse\"]\n    assert response.json()[\"total\"] == 5\n\n\ndef test_supports_offset():\n    response = client.get(\"/items?limit=2&offset=2\")\n    assert [item[\"id\"] for item in response.json()[\"items\"]] == [3, 4]\n\n\ndef test_missing_item_is_404():\n    assert client.get(\"/items/99\").status_code == 404\n",
            "tips": [
              "Query(2, ge=1, le=5) 同时设置默认值和范围校验。",
              "路径参数 item_id 需要声明为 int，FastAPI 会自动转换。",
              "找不到资源时抛 HTTPException(404)，不要返回 None。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "http-errors-deps",
            "title": "3.5 错误处理与依赖注入",
            "description": "用 Depends 抽取 API Key 校验，未授权返回 401，授权后返回当前用户。",
            "entry": "app.py",
            "code": "from fastapi import Depends, FastAPI, Header, HTTPException\n\napp = FastAPI()\n\n\ndef require_key(x_api_key: str | None = Header(default=None)) -> str:\n    # TODO: key == \"secret\" 返回 \"admin\"，否则抛 401\n    return \"anonymous\"\n\n\n@app.get(\"/admin\")\ndef admin(user: str = Depends(require_key)) -> dict[str, str]:\n    return {\"user\": user}\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\n\n\ndef test_missing_key_is_401():\n    assert client.get(\"/admin\").status_code == 401\n\n\ndef test_wrong_key_is_401():\n    assert client.get(\"/admin\", headers={\"x-api-key\": \"wrong\"}).status_code == 401\n\n\ndef test_correct_key_returns_user():\n    response = client.get(\"/admin\", headers={\"x-api-key\": \"secret\"})\n    assert response.status_code == 200\n    assert response.json() == {\"user\": \"admin\"}\n",
            "tips": [
              "Depends(require_key) 让 FastAPI 在进入路由前执行校验。",
              "Header(default=None) 对应请求头 x-api-key，名字会自动转换。",
              "401 表示未认证；不要在错误响应里返回正确的 key。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "sql-basics",
            "title": "3.6 PostgreSQL 与 SQL 基础",
            "description": "用 SQL 建任务表、插入和查询。课堂沙箱用 SQLite 兼容语法演练，生产连接 PostgreSQL。",
            "code": "import sqlite3\n\n\ndef init_db(conn: sqlite3.Connection) -> None:\n    # TODO: 创建 tasks(id, title, done)，title 不能为空\n    pass\n\n\ndef add_task(conn: sqlite3.Connection, title: str) -> int:\n    # TODO: 参数化插入并返回新 id\n    pass\n\n\ndef list_titles(conn: sqlite3.Connection) -> list[str]:\n    # TODO: 按 id 升序返回标题\n    pass\n",
            "grader": "import sqlite3\nimport pytest\n\nfrom lesson import add_task, init_db, list_titles\n\n\ndef make_conn() -> sqlite3.Connection:\n    conn = sqlite3.connect(\":memory:\")\n    init_db(conn)\n    return conn\n\n\ndef test_creates_and_lists_tasks():\n    conn = make_conn()\n    try:\n        add_task(conn, \"Write\")\n        add_task(conn, \"Ship\")\n        assert list_titles(conn) == [\"Write\", \"Ship\"]\n    finally:\n        conn.close()\n\n\ndef test_empty_title_is_rejected():\n    conn = make_conn()\n    try:\n        with pytest.raises(sqlite3.IntegrityError):\n            add_task(conn, \"\")\n    finally:\n        conn.close()\n",
            "tips": [
              "SQL 占位符用 ?，不要把用户输入直接拼进 SQL 字符串。",
              "CHECK (length(title) > 0) 让空标题在数据库层被拒绝。",
              "SQLite 与 PostgreSQL 的基础 SELECT/INSERT 语法相似；连接字符串和类型细节不同。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "sqlalchemy-crud",
            "title": "3.7 SQLAlchemy CRUD",
            "description": "用 SQLAlchemy 2.0 定义 Task 模型，完成任务创建、列表和完成状态更新。沙箱用 SQLite 内存库。",
            "entry": "app.py",
            "code": "from sqlalchemy import String, create_engine, select\nfrom sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column\nfrom sqlalchemy.pool import StaticPool\n\n\nclass Base(DeclarativeBase):\n    pass\n\n\nclass Task(Base):\n    __tablename__ = \"tasks\"\n\n    id: Mapped[int] = mapped_column(primary_key=True)\n    title: Mapped[str] = mapped_column(String(100), nullable=False)\n    done: Mapped[bool] = mapped_column(default=False, nullable=False)\n\n\ndef make_engine(url: str = \"sqlite+pysqlite:///:memory:\"):\n    # TODO: 返回 engine；内存 SQLite 要能跨 Session 复用\n    pass\n\n\ndef add_task(session: Session, title: str) -> Task:\n    # TODO: 新增、commit、refresh，返回 Task\n    pass\n\n\ndef list_tasks(session: Session) -> list[Task]:\n    # TODO: 按 id 升序返回全部任务\n    pass\n\n\ndef complete_task(session: Session, task_id: int) -> Task | None:\n    # TODO: 找不到返回 None；找到则 done=True 并返回\n    pass\n",
            "grader": "from sqlalchemy.orm import Session\n\nfrom app import Base, add_task, complete_task, list_tasks, make_engine\n\n\ndef test_crud_round_trip():\n    engine = make_engine()\n    Base.metadata.create_all(engine)\n    with Session(engine) as session:\n        task = add_task(session, \"Write docs\")\n        assert task.id == 1\n        assert [item.title for item in list_tasks(session)] == [\"Write docs\"]\n\n        completed = complete_task(session, task.id)\n        assert completed is not None\n        assert completed.done is True\n        assert complete_task(session, 999) is None\n\n\ndef test_empty_list():\n    engine = make_engine()\n    Base.metadata.create_all(engine)\n    with Session(engine) as session:\n        assert list_tasks(session) == []\n",
            "tips": [
              "SQLAlchemy 2.0 用 Mapped[...] 和 mapped_column 声明字段。",
              "内存 SQLite 每个连接是独立数据库，测试里用 StaticPool 复用同一连接。",
              "commit 之后 refresh，才能拿到数据库生成的 id。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "api-testclient",
            "title": "3.8 API 测试与 TestClient",
            "description": "为现成的任务 API 写测试，覆盖健康检查、创建、查询和 404 路径。",
            "entry": "test_lesson.py",
            "code": "from fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\n\n\ndef test_health():\n    # TODO: 健康检查应返回 200 和 {\"status\": \"ok\"}\n    assert client.get(\"/health\").status_code == 404\n",
            "extraFiles": {
              "app.py": "from fastapi import FastAPI, HTTPException\nfrom pydantic import BaseModel\n\napp = FastAPI()\nTASKS: dict[int, dict] = {}\n\n\nclass TaskIn(BaseModel):\n    title: str\n\n\n@app.get(\"/health\")\ndef health() -> dict[str, str]:\n    return {\"status\": \"ok\"}\n\n\n@app.post(\"/tasks\", status_code=201)\ndef create_task(payload: TaskIn) -> dict:\n    task_id = len(TASKS) + 1\n    task = {\"id\": task_id, \"title\": payload.title, \"done\": False}\n    TASKS[task_id] = task\n    return task\n\n\n@app.get(\"/tasks/{task_id}\")\ndef get_task(task_id: int) -> dict:\n    if task_id not in TASKS:\n        raise HTTPException(status_code=404, detail=\"task not found\")\n    return TASKS[task_id]\n"
            },
            "tips": [
              "TestClient 会直接调用 ASGI 应用，不需要启动 uvicorn 或占用端口。",
              "创建任务通常返回 201；查询不存在资源返回 404。",
              "测试之间可能共享应用内存状态，尽量使用响应里的 id，不要假设固定 id。"
            ],
            "demo": "\nfrom fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\nhealth = client.get(\"/health\")\nprint(\"GET /health ->\", health.status_code, health.json())\ncreated = client.post(\"/tasks\", json={\"title\": \"写测试\"})\nprint(\"POST /tasks ->\", created.status_code, created.json())\nprint(\"GET /tasks/9999 ->\", client.get(\"/tasks/9999\").status_code)\n"
          }
        ]
      },
      {
        "key": "python-engineering",
        "title": "工程化与 Capstone",
        "description": "把代码组织成可配置、可观测、可测试、可部署的项目，最后独立完成一个任务管理 API。",
        "lessons": [
          {
            "runtime": "pytest",
            "key": "config-env",
            "title": "4.1 项目结构、配置与环境变量",
            "description": "把数据库地址和调试开关从代码中抽离到环境变量，理解 12-factor 配置。",
            "code": "import os\nfrom dataclasses import dataclass\n\n\n@dataclass(frozen=True)\nclass Settings:\n    database_url: str\n    debug: bool\n\n\ndef load_settings(env: dict[str, str] | None = None) -> Settings:\n    # TODO: DATABASE_URL 默认 sqlite:///app.db；DEBUG 为 1/true/yes 时开启\n    pass\n",
            "grader": "from lesson import load_settings\n\n\ndef test_default_settings():\n    settings = load_settings({})\n    assert settings.database_url == \"sqlite:///app.db\"\n    assert settings.debug is False\n\n\ndef test_reads_database_url():\n    settings = load_settings({\"DATABASE_URL\": \"postgresql://db/app\"})\n    assert settings.database_url == \"postgresql://db/app\"\n\n\ndef test_debug_true():\n    assert load_settings({\"DEBUG\": \"true\"}).debug is True\n",
            "tips": [
              "配置从环境变量读取，代码里只保留安全的默认值。",
              "DEBUG 可能有 1/true/yes 多种写法，先统一小写再判断。",
              "Settings 用 frozen dataclass，避免运行中被随意改写。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "logging-middleware",
            "title": "4.2 日志与异常中间件",
            "description": "给 FastAPI 加请求日志中间件，记录方法和路径，为后续排障打基础。",
            "entry": "app.py",
            "code": "import logging\n\nfrom fastapi import FastAPI, Request\n\napp = FastAPI()\nlogger = logging.getLogger(\"app.requests\")\n\n\n# TODO: 添加 HTTP 中间件，记录 \"METHOD PATH\" 到 logger\n@app.get(\"/ping\")\ndef ping() -> dict[str, str]:\n    return {\"pong\": \"ok\"}\n",
            "grader": "import logging\n\nfrom fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\n\n\ndef test_ping_still_works():\n    assert client.get(\"/ping\").json() == {\"pong\": \"ok\"}\n\n\ndef test_request_is_logged(caplog):\n    with caplog.at_level(logging.INFO, logger=\"app.requests\"):\n        client.get(\"/ping\")\n    assert \"GET /ping\" in caplog.text\n",
            "tips": [
              "middleware 接收 request 和 call_next，必须 await call_next(request)。",
              "日志用参数化写法 logger.info(\"%s %s\", method, path)，不要提前拼字符串。",
              "中间件应只做横切逻辑，不要把业务判断塞进去。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "api-key-auth",
            "title": "4.3 简单鉴权",
            "description": "用 API Key 依赖保护 /me 接口，正确区分 401 未认证和 200 成功。",
            "entry": "app.py",
            "code": "from fastapi import Depends, FastAPI, Header, HTTPException\n\napp = FastAPI()\n\nAPI_KEYS = {\"dev-key\": \"developer\", \"ops-key\": \"operator\"}\n\n\ndef current_user(x_api_key: str | None = Header(default=None)) -> str:\n    # TODO: 查 API_KEYS，不存在则抛 401\n    return \"anonymous\"\n\n\n@app.get(\"/me\")\ndef me(user: str = Depends(current_user)) -> dict[str, str]:\n    return {\"user\": user}\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\n\n\ndef test_missing_key_is_401():\n    assert client.get(\"/me\").status_code == 401\n\n\ndef test_wrong_key_is_401():\n    assert client.get(\"/me\", headers={\"x-api-key\": \"nope\"}).status_code == 401\n\n\ndef test_dev_key_is_developer():\n    response = client.get(\"/me\", headers={\"x-api-key\": \"dev-key\"})\n    assert response.status_code == 200\n    assert response.json() == {\"user\": \"developer\"}\n",
            "tips": [
              "不要在路由函数里重复读 Header；用 Depends 抽取成依赖。",
              "API Key 只是入门方案；生产应使用哈希存储、过期时间和 HTTPS。",
              "401 表示没有有效身份，403 表示身份有效但无权限。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "pagination-filter",
            "title": "4.4 分页、过滤与排序",
            "description": "实现分页和排序的纯函数，处理页码、每页数量与非法参数。",
            "code": "def paginate(items: list[dict], page: int = 1, size: int = 2) -> dict:\n    # TODO: page >= 1，1 <= size <= 5；返回 items/total/page/size\n    pass\n\n\ndef sort_tasks(tasks: list[dict], key: str = \"title\") -> list[dict]:\n    # TODO: 返回排序后的新列表，支持 title 和 id\n    pass\n",
            "grader": "import pytest\n\nfrom lesson import paginate, sort_tasks\n\n\ndef test_first_page():\n    result = paginate([{\"id\": 1}, {\"id\": 2}, {\"id\": 3}], page=1, size=2)\n    assert result[\"items\"] == [{\"id\": 1}, {\"id\": 2}]\n    assert result[\"total\"] == 3\n\n\ndef test_third_page_has_one_item():\n    result = paginate([{\"id\": 1}, {\"id\": 2}, {\"id\": 3}], page=3, size=1)\n    assert result[\"items\"] == [{\"id\": 3}]\n\n\ndef test_invalid_page_is_rejected():\n    with pytest.raises(ValueError):\n        paginate([], page=0)\n\n\ndef test_sort_by_title():\n    tasks = [{\"title\": \"B\", \"id\": 2}, {\"title\": \"A\", \"id\": 1}]\n    assert [task[\"title\"] for task in sort_tasks(tasks)] == [\"A\", \"B\"]\n",
            "tips": [
              "分页参数是 API 的公共契约，越界要在进入数据库前拒绝。",
              "切片 items[start:start + size] 不会修改原列表。",
              "sorted 返回新列表；只有 list.sort() 才会原地修改。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "dockerfile-generator",
            "title": "4.5 Dockerfile 与容器运行",
            "description": "生成一个可构建的 Python Web Dockerfile：安装依赖、非 root 运行、暴露端口。",
            "code": "def build_dockerfile() -> str:\n    # TODO: 返回包含 FROM、COPY、pip install、USER app、CMD 的 Dockerfile\n    pass\n",
            "grader": "from lesson import build_dockerfile\n\n\ndef test_has_base_image_and_install():\n    text = build_dockerfile()\n    assert \"FROM python:3.13-slim\" in text\n    assert \"COPY requirements.txt\" in text\n    assert \"pip install\" in text\n\n\ndef test_runs_as_non_root():\n    assert \"USER app\" in build_dockerfile()\n\n\ndef test_has_uvicorn_command():\n    text = build_dockerfile()\n    assert \"uvicorn\" in text and \"EXPOSE 8000\" in text\n",
            "tips": [
              "先 COPY requirements.txt 再安装依赖，能更好利用 Docker 层缓存。",
              "生产容器不要用 root；useradd 后切换 USER app。",
              "CMD 的 JSON 数组形式不会经过 shell 解析，更适合启动服务。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "github-actions-ci",
            "title": "4.6 GitHub Actions CI",
            "description": "生成一个最小 CI 配置：检出代码、安装 Python、安装依赖并运行 pytest。",
            "code": "def build_ci() -> str:\n    # TODO: 返回 GitHub Actions YAML\n    pass\n",
            "grader": "from lesson import build_ci\n\n\ndef test_checks_out_and_sets_python():\n    text = build_ci()\n    assert \"actions/checkout@v4\" in text\n    assert \"actions/setup-python@v5\" in text\n    assert 'python-version: \"3.13\"' in text\n\n\ndef test_installs_and_runs_pytest():\n    text = build_ci()\n    assert \"pip install -r requirements.txt\" in text\n    assert \"pytest\" in text\n",
            "tips": [
              "CI 的第一条命令通常是 actions/checkout，否则 runner 上没有代码。",
              "setup-python 的版本要与 Dockerfile 和本地开发保持一致。",
              "先跑测试，再部署；测试失败时不要继续发布。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "quality-refactor",
            "title": "4.7 代码质量与重构",
            "description": "把标题清洗和状态统计拆成小函数，让聚合逻辑更清晰、更容易测试。",
            "code": "def normalize_title(title: str) -> str:\n    # TODO: 去首尾空格、合并中间空白；空标题抛 ValueError\n    pass\n\n\ndef count_status(tasks: list[dict]) -> dict[str, int]:\n    # TODO: 返回 {\"open\": 数量, \"done\": 数量}\n    pass\n\n\ndef build_summary(tasks: list[dict]) -> dict:\n    # TODO: 返回 {\"total\":..., \"open\":..., \"done\":...}\n    pass\n",
            "grader": "import pytest\n\nfrom lesson import build_summary, count_status, normalize_title\n\n\ndef test_normalizes_spaces():\n    assert normalize_title(\"  Write   docs  \") == \"Write docs\"\n\n\ndef test_empty_title_is_rejected():\n    with pytest.raises(ValueError):\n        normalize_title(\"   \")\n\n\ndef test_counts_status():\n    tasks = [{\"done\": True}, {\"done\": False}, {\"done\": False}]\n    assert count_status(tasks) == {\"open\": 2, \"done\": 1}\n\n\ndef test_builds_summary():\n    tasks = [{\"done\": True}, {\"done\": False}]\n    assert build_summary(tasks) == {\"total\": 2, \"open\": 1, \"done\": 1}\n",
            "tips": [
              "先把一个复杂函数拆成可命名的小步骤，再组合。",
              "\" \".join(text.split()) 是合并任意空白的简洁写法。",
              "统计函数不要修改输入列表；聚合函数只读数据。"
            ]
          },
          {
            "runtime": "pytest",
            "key": "capstone-tasks",
            "title": "4.8 Capstone：任务管理 API",
            "description": "独立完成带创建、列表、详情、更新、删除的任务 API。课堂用内存仓库，生产替换为 PostgreSQL。",
            "entry": "app.py",
            "code": "from fastapi import FastAPI, HTTPException, Query\nfrom pydantic import BaseModel, Field\n\napp = FastAPI()\n\n\nclass TaskCreate(BaseModel):\n    title: str = Field(min_length=1, max_length=100)\n\n\nclass TaskUpdate(BaseModel):\n    title: str | None = Field(default=None, min_length=1, max_length=100)\n    done: bool | None = None\n\n\nTASKS: dict[int, dict] = {}\nNEXT_ID = 1\n\n\ndef reset_store() -> None:\n    global NEXT_ID\n    TASKS.clear()\n    NEXT_ID = 1\n\n\n# TODO: POST /tasks、GET /tasks、GET /tasks/{id}\n# TODO: PATCH /tasks/{id}、DELETE /tasks/{id}\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app, reset_store\n\nclient = TestClient(app)\n\n\ndef setup_function():\n    reset_store()\n\n\ndef test_create_task():\n    response = client.post(\"/tasks\", json={\"title\": \"Write docs\"})\n    assert response.status_code == 201\n    assert response.json() == {\"id\": 1, \"title\": \"Write docs\", \"done\": False}\n\n\ndef test_reject_empty_title():\n    assert client.post(\"/tasks\", json={\"title\": \"\"}).status_code == 422\n\n\ndef test_list_and_filter():\n    client.post(\"/tasks\", json={\"title\": \"A\"})\n    client.post(\"/tasks\", json={\"title\": \"B\"})\n    assert client.get(\"/tasks?done=false\").json()[\"total\"] == 2\n\n\ndef test_pagination():\n    for title in [\"A\", \"B\", \"C\"]:\n        client.post(\"/tasks\", json={\"title\": title})\n    response = client.get(\"/tasks?limit=1&offset=1\")\n    assert [task[\"title\"] for task in response.json()[\"items\"]] == [\"B\"]\n\n\ndef test_get_task():\n    task = client.post(\"/tasks\", json={\"title\": \"Read\"}).json()\n    assert client.get(f\"/tasks/{task['id']}\").json()[\"title\"] == \"Read\"\n\n\ndef test_update_task():\n    task = client.post(\"/tasks\", json={\"title\": \"Old\"}).json()\n    response = client.patch(f\"/tasks/{task['id']}\", json={\"title\": \"New\", \"done\": True})\n    assert response.status_code == 200\n    assert response.json()[\"title\"] == \"New\"\n    assert response.json()[\"done\"] is True\n\n\ndef test_missing_tasks_are_404():\n    assert client.get(\"/tasks/999\").status_code == 404\n    assert client.patch(\"/tasks/999\", json={\"done\": True}).status_code == 404\n\n\ndef test_delete_task():\n    task = client.post(\"/tasks\", json={\"title\": \"Delete me\"}).json()\n    assert client.delete(f\"/tasks/{task['id']}\").status_code == 204\n    assert client.get(f\"/tasks/{task['id']}\").status_code == 404\n",
            "tips": [
              "按资源拆分路由：集合用 /tasks，单个资源用 /tasks/{id}。",
              "PATCH 只更新请求中出现的字段，用 model_dump(exclude_unset=True)。",
              "DELETE 成功返回 204；删除不存在的资源返回 404。",
              "课堂用内存仓库方便验证；生产把 TASKS 换成 SQLAlchemy/PostgreSQL 仓库。"
            ]
          }
        ]
      },
      {
        "key": "python-advanced",
        "title": "Python 工程进阶",
        "description": "在 30 节核心课后继续练习 dataclass、生成器、装饰器、上下文管理、并发、异步与命令行。每节课都有真实 pytest 校验，属于进阶选修，不计入当前就业证书的 30 节核心。",
        "lessons": [
          {
            "runtime": "pytest",
            "optional": true,
            "key": "dataclass-aggregate",
            "title": "5.1 dataclass 与订单聚合",
            "description": "用 dataclass 表达订单，并聚合总件数与总金额，练习结构化数据与生成器表达式。",
            "code": "from dataclasses import dataclass\n\n\n@dataclass\nclass Order:\n    item: str\n    quantity: int\n    unit_price: float\n\n\ndef summarize(orders: list[Order]) -> dict[str, float]:\n    # TODO: 返回 {\"items\": 总件数, \"total\": 总金额}，金额保留两位小数\n    pass\n",
            "grader": "from lesson import Order, summarize\n\n\ndef test_summarizes_two_orders():\n    orders = [Order(\"Book\", 2, 19.99), Order(\"Pen\", 3, 2.5)]\n    assert summarize(orders) == {\"items\": 5, \"total\": 47.48}\n\n\ndef test_empty_orders():\n    assert summarize([]) == {\"items\": 0, \"total\": 0}\n",
            "tips": [
              "`@dataclass` 会自动生成 `__init__` 与 `__repr__`，适合表达订单这类数据。",
              "总件数用 `sum(order.quantity ...)`，不要数订单行数。",
              "金额最后再 `round(..., 2)`，避免每一步都四舍五入造成误差。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "generator-chunks",
            "title": "5.2 生成器与分批处理",
            "description": "实现按固定大小切分的生成器，理解 yield、惰性求值与非法批次大小。",
            "code": "from collections.abc import Iterator\n\n\ndef chunked(values: list[int], size: int) -> Iterator[list[int]]:\n    # TODO: 按 size 分批返回；size <= 0 时抛 ValueError\n    pass\n",
            "grader": "import pytest\nfrom lesson import chunked\n\n\ndef test_chunks_evenly():\n    assert list(chunked([1, 2, 3, 4], 2)) == [[1, 2], [3, 4]]\n\n\ndef test_keeps_last_partial_chunk():\n    assert list(chunked([1, 2, 3, 4, 5], 2)) == [[1, 2], [3, 4], [5]]\n\n\ndef test_empty_values():\n    assert list(chunked([], 3)) == []\n\n\ndef test_rejects_non_positive_size():\n    with pytest.raises(ValueError):\n        list(chunked([1], 0))\n",
            "tips": [
              "生成器函数里出现 `yield` 后，调用函数不会立刻执行，而是返回迭代器。",
              "`range(0, len(values), size)` 可以直接得到每一批的起点。",
              "切片 `values[start:start + size]` 会自动处理最后一批不足 size 的情况。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "decorator-retry",
            "title": "5.3 装饰器与重试",
            "description": "实现一个不带 sleep 的重试装饰器，练习闭包、可变参数和异常重新抛出。",
            "code": "from collections.abc import Callable\nfrom typing import TypeVar\n\nT = TypeVar(\"T\")\n\n\ndef retry(times: int) -> Callable[[Callable[..., T]], Callable[..., T]]:\n    # TODO: 最多调用 times 次；捕获 ValueError，全部失败时抛最后一次\n    # times < 1 时在装饰时立即抛 ValueError\n    pass\n",
            "grader": "import pytest\nfrom lesson import retry\n\n\ndef test_retries_until_success():\n    calls = {\"count\": 0}\n\n    @retry(3)\n    def flaky() -> str:\n        calls[\"count\"] += 1\n        if calls[\"count\"] < 3:\n            raise ValueError(\"not yet\")\n        return \"ok\"\n\n    assert flaky() == \"ok\"\n    assert calls[\"count\"] == 3\n\n\ndef test_reraises_last_error_after_all_attempts():\n    calls = {\"count\": 0}\n\n    @retry(2)\n    def always_fails() -> None:\n        calls[\"count\"] += 1\n        raise ValueError(f\"failure {calls['count']}\")\n\n    with pytest.raises(ValueError, match=\"failure 2\"):\n        always_fails()\n    assert calls[\"count\"] == 2\n\n\ndef test_rejects_invalid_times():\n    with pytest.raises(ValueError):\n        retry(0)\n",
            "tips": [
              "装饰器是“接收函数、返回新函数”的函数；带参数时多一层闭包。",
              "`*args, **kwargs` 原样转发参数，才能装饰任意签名的函数。",
              "不要用 `raise` 丢最后一次异常；循环结束后抛 `last_error` 才能保留报错信息。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "context-manager-order",
            "title": "5.4 上下文管理器",
            "description": "用 @contextmanager 记录进入与退出顺序，并验证异常路径也会执行清理。",
            "code": "from collections.abc import Iterator\nfrom contextlib import contextmanager\n\n\n@contextmanager\ndef tracked(events: list[str]) -> Iterator[list[str]]:\n    # TODO: 进入时追加 \"enter\"，退出时追加 \"exit\"\n    # yield events，异常也要执行退出逻辑\n    pass\n",
            "grader": "import pytest\nfrom lesson import tracked\n\n\ndef test_records_enter_and_exit():\n    events: list[str] = []\n    with tracked(events) as current:\n        assert current is events\n        events.append(\"body\")\n    assert events == [\"enter\", \"body\", \"exit\"]\n\n\ndef test_exit_runs_on_exception():\n    events: list[str] = []\n    with pytest.raises(RuntimeError):\n        with tracked(events):\n            raise RuntimeError(\"boom\")\n    assert events == [\"enter\", \"exit\"]\n",
            "tips": [
              "`@contextmanager` 的函数在 `yield` 之前是进入逻辑，之后是退出逻辑。",
              "把 `yield` 放进 `try/finally`，异常发生时也会执行清理。",
              "`yield events` 而不是 `yield`，调用方才能拿到 with 的 as 值。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "protocol-greeter",
            "title": "5.5 Protocol 与结构化类型",
            "description": "用 Protocol 描述“有 name 属性”的对象，并写不依赖具体类的 greet_all。",
            "code": "from typing import Protocol\n\n\nclass Named(Protocol):\n    name: str\n\n\ndef greet_all(users: list[Named]) -> list[str]:\n    # TODO: 返回 [\"Hello, <name>!\", ...]\n    pass\n",
            "grader": "from dataclasses import dataclass\nfrom lesson import greet_all\n\n\n@dataclass\nclass User:\n    name: str\n\n\ndef test_greets_dataclass_users():\n    assert greet_all([User(\"Ada\"), User(\"Lin\")]) == [\"Hello, Ada!\", \"Hello, Lin!\"]\n\n\ndef test_empty_users():\n    assert greet_all([]) == []\n",
            "tips": [
              "Protocol 是结构化类型：只要对象有 `name: str`，不需要继承这个 Protocol。",
              "类型提示只用于静态检查，运行时仍然直接访问 `user.name`。",
              "列表推导式可以让“输入顺序即输出顺序”。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "exception-chain",
            "title": "5.6 自定义异常与异常链",
            "description": "把底层 ValueError 包装成业务异常，并用 raise ... from ... 保留原始原因。",
            "code": "class AgeError(ValueError):\n    pass\n\n\ndef parse_age(raw: str) -> int:\n    # TODO: 转成整数；非整数时抛 AgeError 并保留 ValueError 作为 __cause__\n    # 范围必须是 0..150，越界抛 AgeError\n    pass\n",
            "grader": "import pytest\nfrom lesson import AgeError, parse_age\n\n\ndef test_parses_valid_age():\n    assert parse_age(\"42\") == 42\n\n\ndef test_wraps_non_numeric_value():\n    with pytest.raises(AgeError) as info:\n        parse_age(\"abc\")\n    assert isinstance(info.value.__cause__, ValueError)\n\n\ndef test_rejects_out_of_range():\n    with pytest.raises(AgeError):\n        parse_age(\"151\")\n",
            "tips": [
              "`raise NewError(...) from error` 会把原始异常保存到 `__cause__`，便于排查。",
              "业务异常继承 `ValueError` 后，调用方仍可按通用值错误捕获。",
              "先转换再判断范围，两个失败路径都要给出明确错误。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "json-store",
            "title": "5.7 JSON 文件持久化",
            "description": "用 pathlib 与 json 保存和读取 UTF-8 文件，练习目录创建、中文与嵌套数据。",
            "code": "import json\nfrom pathlib import Path\n\n\ndef save_json(path: Path, data: dict[str, object]) -> None:\n    # TODO: 自动创建父目录，写 UTF-8 JSON，ensure_ascii=False\n    pass\n\n\ndef load_json(path: Path) -> dict[str, object]:\n    # TODO: 读取并返回 JSON 对象\n    pass\n",
            "grader": "from lesson import load_json, save_json\n\n\ndef test_round_trips_nested_data(tmp_path):\n    target = tmp_path / \"nested\" / \"data.json\"\n    data = {\"name\": \"测试\", \"items\": [1, 2], \"meta\": {\"ok\": True}}\n    save_json(target, data)\n    assert load_json(target) == data\n\n\ndef test_creates_parent_directories(tmp_path):\n    target = tmp_path / \"a\" / \"b\" / \"data.json\"\n    save_json(target, {\"ok\": True})\n    assert target.exists()\n",
            "tips": [
              "`Path.parent.mkdir(parents=True, exist_ok=True)` 可以一次创建多级目录。",
              "`ensure_ascii=False` 才能把中文按原字符写入，而不是 `\\uXXXX`。",
              "读写都显式指定 `encoding=\"utf-8\"`，避免平台默认编码差异。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "thread-pool-map",
            "title": "5.8 线程池并行计算",
            "description": "用 ThreadPoolExecutor.map 并行计算平方，并保持结果与输入顺序一致。",
            "code": "from concurrent.futures import ThreadPoolExecutor\n\n\ndef parallel_square(values: list[int]) -> list[int]:\n    # TODO: 使用线程池并行计算平方，返回顺序与输入一致\n    pass\n",
            "grader": "from lesson import parallel_square\n\n\ndef test_squares_values_in_order():\n    assert parallel_square([1, 2, 3, 4]) == [1, 4, 9, 16]\n\n\ndef test_empty_values():\n    assert parallel_square([]) == []\n\n\ndef test_handles_negative_values():\n    assert parallel_square([-2, 0, 3]) == [4, 0, 9]\n",
            "tips": [
              "`pool.map` 返回迭代器，`list(...)` 才会拿到全部结果。",
              "map 的结果顺序与输入顺序一致，不受线程完成先后影响。",
              "用 `with` 管理线程池，退出时会等待任务并释放线程。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "async-gather",
            "title": "5.9 asyncio.gather 并发",
            "description": "用 async/await 与 asyncio.gather 并发处理一组值，练习协程和结果收集。",
            "code": "import asyncio\n\n\nasync def fetch_all(values: list[int]) -> list[int]:\n    # TODO: 每个值异步等待后返回 value * 2，用 gather 并发执行\n    pass\n",
            "grader": "import asyncio\nfrom lesson import fetch_all\n\n\ndef test_doubles_all_values():\n    assert asyncio.run(fetch_all([1, 2, 3])) == [2, 4, 6]\n\n\ndef test_empty_values():\n    assert asyncio.run(fetch_all([])) == []\n",
            "tips": [
              "`asyncio.gather` 接收多个 awaitable，返回结果列表，顺序与传入顺序一致。",
              "`*(...)` 把生成器展开成多个位置参数，空列表会得到空结果。",
              "协程函数要 `await` 才会执行；测试里用 `asyncio.run` 启动事件循环。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "cli-args",
            "title": "5.10 argparse 命令行参数",
            "description": "用 argparse 解析必填参数、整数默认值和布尔开关，返回可断言的字典。",
            "code": "import argparse\n\n\ndef parse_args(argv: list[str]) -> dict[str, object]:\n    # TODO: 解析 --name（必填）、--count（int，默认 1）、--verbose（开关）\n    # 返回 vars(namespace)\n    pass\n",
            "grader": "import pytest\nfrom lesson import parse_args\n\n\ndef test_parses_required_name():\n    assert parse_args([\"--name\", \"Ada\"]) == {\"name\": \"Ada\", \"count\": 1, \"verbose\": False}\n\n\ndef test_parses_count_and_verbose():\n    args = parse_args([\"--name\", \"Ada\", \"--count\", \"3\", \"--verbose\"])\n    assert args[\"count\"] == 3\n    assert args[\"verbose\"] is True\n\n\ndef test_rejects_missing_name():\n    with pytest.raises(SystemExit):\n        parse_args([])\n",
            "tips": [
              "`required=True` 让 argparse 在缺少参数时直接退出并打印用法。",
              "`type=int` 会在解析阶段转换，非法整数自动报错。",
              "`action=\"store_true\"` 让开关默认为 False，出现时变为 True。"
            ]
          }
        ]
      },
      {
        "key": "python-fastapi-advanced",
        "title": "FastAPI 进阶",
        "description": "从单文件路由走向可维护 API：路由分组、依赖注入、分页、过滤、统一错误、请求 ID、后台任务、API Key、生命周期与请求体校验。属于进阶选修，不计入当前 30 节就业核心。",
        "lessons": [
          {
            "runtime": "pytest",
            "optional": true,
            "key": "router-prefix",
            "title": "6.1 APIRouter 与路由前缀",
            "description": "把资源路由放进 APIRouter，再用 include_router 挂到 /api 前缀下，练习模块化路由。",
            "entry": "app.py",
            "code": "from fastapi import APIRouter, FastAPI\n\napp = FastAPI()\nrouter = APIRouter()\n\n\n# TODO: 给 router 注册 GET /items，返回 [{\"id\": 1}]\n# TODO: 用 app.include_router(router, prefix=\"/api\") 挂载\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\n\n\ndef test_router_is_mounted_under_api():\n    response = client.get(\"/api/items\")\n    assert response.status_code == 200\n    assert response.json() == [{\"id\": 1}]\n\n\ndef test_router_path_is_not_public_without_prefix():\n    assert client.get(\"/items\").status_code == 404\n",
            "tips": [
              "APIRouter 把一组路由收在一起，include_router 时才决定最终前缀。",
              "先注册 router 上的路径，再挂载到 app；顺序反了会少路由。",
              "前缀只在 include_router 加一次，路由里不要再重复写 /api。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "dependency-settings",
            "title": "6.2 依赖注入复用配置",
            "description": "用 Depends 把配置读取抽成依赖，并用 dependency_overrides 在测试中替换。",
            "entry": "app.py",
            "code": "from fastapi import Depends, FastAPI\n\napp = FastAPI()\n\n\ndef get_settings() -> dict[str, str]:\n    return {\"env\": \"test\"}\n\n\n# TODO: GET /config 使用 Depends(get_settings) 并返回配置\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app, get_settings\n\nclient = TestClient(app)\n\n\ndef test_returns_default_settings():\n    assert client.get(\"/config\").json() == {\"env\": \"test\"}\n\n\ndef test_dependency_can_be_overridden():\n    app.dependency_overrides[get_settings] = lambda: {\"env\": \"production\"}\n    try:\n        assert client.get(\"/config\").json() == {\"env\": \"production\"}\n    finally:\n        app.dependency_overrides.clear()\n",
            "tips": [
              "`Depends(get_settings)` 让 FastAPI 在每次请求时调用依赖函数。",
              "测试里用 `app.dependency_overrides[get_settings]` 替换依赖，避免改全局变量。",
              "覆盖后要在 finally 里清空，否则会影响后续测试。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "pagination-model",
            "title": "6.3 分页响应模型",
            "description": "用 Pydantic 响应模型描述分页结果，并实现 limit/offset 查询参数。",
            "entry": "app.py",
            "code": "from fastapi import FastAPI\nfrom pydantic import BaseModel\n\napp = FastAPI()\nITEMS = [{\"id\": index, \"title\": f\"Item {index}\"} for index in range(1, 6)]\n\n\nclass Page(BaseModel):\n    items: list[dict[str, object]]\n    total: int\n    limit: int\n    offset: int\n\n\n# TODO: GET /items，limit 默认 2，offset 默认 0，返回 Page\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\nITEMS = [{\"id\": index, \"title\": f\"Item {index}\"} for index in range(1, 6)]\n\n\ndef test_default_page():\n    data = client.get(\"/items\").json()\n    assert data == {\"items\": ITEMS[:2], \"total\": 5, \"limit\": 2, \"offset\": 0}\n\n\ndef test_custom_offset_and_limit():\n    data = client.get(\"/items?limit=1&offset=2\").json()\n    assert data[\"items\"] == [{\"id\": 3, \"title\": \"Item 3\"}]\n    assert data[\"total\"] == 5\n",
            "tips": [
              "响应模型会校验并裁剪返回字段，避免把内部字段暴露出去。",
              "切片 `ITEMS[offset:offset + limit]` 在 offset 超出时会自然返回空列表。",
              "total 应该表示过滤后的总数，而不是当前页条数。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "search-filter",
            "title": "6.4 搜索、过滤与组合查询",
            "description": "实现 q 与 done 两个可选查询参数，并处理组合过滤和无结果场景。",
            "entry": "app.py",
            "code": "from fastapi import FastAPI\n\napp = FastAPI()\nITEMS = [\n    {\"id\": 1, \"title\": \"Read docs\", \"done\": True},\n    {\"id\": 2, \"title\": \"Write tests\", \"done\": False},\n    {\"id\": 3, \"title\": \"Read code\", \"done\": False},\n]\n\n\n# TODO: GET /items，q 默认空字符串，done 为可选布尔值，组合过滤\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\n\n\ndef test_filters_by_text():\n    assert [item[\"id\"] for item in client.get(\"/items?q=read\").json()] == [1, 3]\n\n\ndef test_filters_by_done():\n    assert [item[\"id\"] for item in client.get(\"/items?done=false\").json()] == [2, 3]\n\n\ndef test_combines_filters():\n    assert [item[\"id\"] for item in client.get(\"/items?q=read&done=false\").json()] == [3]\n",
            "tips": [
              "查询参数用函数默认值声明；`bool | None = None` 表示不传时不参与过滤。",
              "文本搜索先统一小写，才能忽略大小写差异。",
              "先做 q 过滤，再按 done 过滤，两个条件自然组合。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "error-envelope",
            "title": "6.5 统一错误响应",
            "description": "注册 HTTPException 处理器，把错误统一成 {error: {code, message}} 结构。",
            "entry": "app.py",
            "code": "from fastapi import FastAPI, HTTPException, Request\nfrom fastapi.responses import JSONResponse\n\napp = FastAPI()\n\n\n@app.exception_handler(HTTPException)\nasync def http_error_handler(request: Request, exc: HTTPException):\n    # TODO: 返回 {\"error\": {\"code\": exc.status_code, \"message\": exc.detail}}\n    pass\n\n\n# TODO: GET /items/{item_id}，item_id 不为 1 时抛 404 \"Item not found\"\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\n\n\ndef test_returns_item_one():\n    assert client.get(\"/items/1\").json() == {\"id\": 1}\n\n\ndef test_missing_item_uses_error_envelope():\n    response = client.get(\"/items/2\")\n    assert response.status_code == 404\n    assert response.json() == {\"error\": {\"code\": 404, \"message\": \"Item not found\"}}\n",
            "tips": [
              "异常处理器返回 Response 对象，不要返回普通 dict。",
              "`JSONResponse` 要显式传 status_code，否则会变成 200。",
              "错误结构一旦确定，客户端就能统一按 `error.message` 展示。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "request-id",
            "title": "6.6 中间件与请求 ID",
            "description": "编写 HTTP 中间件，为每个响应补上 X-Request-ID，并复用客户端传入的 ID。",
            "entry": "app.py",
            "code": "from fastapi import FastAPI, Request\n\napp = FastAPI()\n\n\n# TODO: 注册 HTTP 中间件，给响应加 X-Request-ID\n# 如果请求头已有 x-request-id 就复用，否则用 \"generated\"\n# TODO: GET /ping 返回 {\"ok\": True}\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\n\n\ndef test_ping_works():\n    assert client.get(\"/ping\").json() == {\"ok\": True}\n\n\ndef test_generates_request_id():\n    assert client.get(\"/ping\").headers[\"x-request-id\"] == \"generated\"\n\n\ndef test_reuses_incoming_request_id():\n    response = client.get(\"/ping\", headers={\"X-Request-ID\": \"trace-123\"})\n    assert response.headers[\"x-request-id\"] == \"trace-123\"\n",
            "tips": [
              "`@app.middleware(\"http\")` 的函数必须 `await call_next(request)`。",
              "先拿到 response 再加响应头，顺序反了拿不到最终响应。",
              "请求头名称在 Starlette 里大小写不敏感，读取时用小写即可。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "background-task",
            "title": "6.7 后台任务",
            "description": "用 BackgroundTasks 在响应返回后记录任务，理解“先响应、后处理”的边界。",
            "entry": "app.py",
            "code": "from fastapi import BackgroundTasks, FastAPI\n\napp = FastAPI()\nJOBS: list[str] = []\n\n\ndef record(job: str) -> None:\n    JOBS.append(job)\n\n\n# TODO: POST /jobs?name=，把 record 加入后台任务，返回 {\"queued\": name}\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import JOBS, app\n\nclient = TestClient(app)\n\n\ndef setup_function():\n    JOBS.clear()\n\n\ndef test_queues_background_job():\n    response = client.post(\"/jobs?name=backup\")\n    assert response.json() == {\"queued\": \"backup\"}\n    assert JOBS == [\"backup\"]\n\n\ndef test_queues_multiple_jobs():\n    client.post(\"/jobs?name=one\")\n    client.post(\"/jobs?name=two\")\n    assert JOBS == [\"one\", \"two\"]\n",
            "tips": [
              "BackgroundTasks 由 FastAPI 注入，不要自己 new。",
              "`add_task(函数, 参数...)` 会记录参数，等响应发送后再调用。",
              "后台任务适合日志、通知等非关键工作；失败不会改变已经返回的响应。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "api-key",
            "title": "6.8 API Key 鉴权依赖",
            "description": "用 Header 读取 X-API-Key，写一个可复用的鉴权依赖并返回 401。",
            "entry": "app.py",
            "code": "from fastapi import Depends, FastAPI, Header, HTTPException\n\napp = FastAPI()\nAPI_KEY = \"secret\"\n\n\ndef require_key(x_api_key: str | None = Header(default=None)) -> None:\n    # TODO: key 不等于 API_KEY 时抛 401 \"invalid api key\"\n    pass\n\n\n# TODO: GET /private 依赖 require_key，返回 {\"ok\": True}\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\n\n\ndef test_accepts_valid_key():\n    response = client.get(\"/private\", headers={\"X-API-Key\": \"secret\"})\n    assert response.status_code == 200\n    assert response.json() == {\"ok\": True}\n\n\ndef test_rejects_missing_key():\n    assert client.get(\"/private\").status_code == 401\n\n\ndef test_rejects_wrong_key():\n    assert client.get(\"/private\", headers={\"X-API-Key\": \"wrong\"}).status_code == 401\n",
            "tips": [
              "函数参数名 `x_api_key` 会自动映射到 `X-API-Key` 请求头。",
              "`dependencies=[Depends(...)]` 只做校验，不把返回值注入路由函数。",
              "401 表示身份未通过，403 才表示身份已知但无权限，不要混用。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "lifespan-health",
            "title": "6.9 lifespan 与健康检查",
            "description": "用 lifespan 管理启动/关闭状态，并让健康检查读取 app.state。",
            "entry": "app.py",
            "code": "from contextlib import asynccontextmanager\n\nfrom fastapi import FastAPI\n\n\n@asynccontextmanager\nasync def lifespan(app: FastAPI):\n    # TODO: 启动时 app.state.ready = True，关闭时 False\n    yield\n\n\napp = FastAPI(lifespan=lifespan)\n\n\n# TODO: GET /health 返回 {\"ready\": app.state.ready}\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app\n\n\ndef test_health_is_ready_inside_lifespan():\n    with TestClient(app) as client:\n        assert client.get(\"/health\").json() == {\"ready\": True}\n\n\ndef test_health_is_not_ready_after_shutdown():\n    with TestClient(app):\n        pass\n    assert app.state.ready is False\n",
            "tips": [
              "lifespan 在应用启动时执行 yield 之前，关闭时执行 yield 之后。",
              "`TestClient` 要用 `with` 才会真正触发 lifespan；直接构造不会启动。",
              "`app.state` 适合放连接池、配置等进程级资源。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "body-validation",
            "title": "6.10 请求体校验与默认值",
            "description": "用 Pydantic Field 限制标题长度和优先级范围，验证 422 错误路径。",
            "entry": "app.py",
            "code": "from fastapi import FastAPI\nfrom pydantic import BaseModel, Field\n\napp = FastAPI()\n\n\nclass TaskCreate(BaseModel):\n    title: str = Field(min_length=1, max_length=50)\n    priority: int = Field(default=3, ge=1, le=5)\n\n\n# TODO: POST /tasks 接收 TaskCreate，返回 model_dump()\n",
            "grader": "from fastapi.testclient import TestClient\nfrom app import app\n\nclient = TestClient(app)\n\n\ndef test_accepts_valid_body():\n    response = client.post(\"/tasks\", json={\"title\": \"Read\", \"priority\": 5})\n    assert response.status_code == 200\n    assert response.json() == {\"title\": \"Read\", \"priority\": 5}\n\n\ndef test_applies_default_priority():\n    assert client.post(\"/tasks\", json={\"title\": \"Read\"}).json()[\"priority\"] == 3\n\n\ndef test_rejects_empty_title():\n    assert client.post(\"/tasks\", json={\"title\": \"\"}).status_code == 422\n\n\ndef test_rejects_priority_out_of_range():\n    assert client.post(\"/tasks\", json={\"title\": \"Read\", \"priority\": 6}).status_code == 422\n",
            "tips": [
              "`Field(min_length=1, max_length=50)` 同时约束字符串长度。",
              "`ge`/`le` 是闭区间，1 和 5 都合法。",
              "校验失败由 FastAPI 自动返回 422，不需要手写 if。"
            ]
          }
        ]
      },
      {
        "key": "python-pytest-advanced",
        "title": "pytest 进阶",
        "description": "从“会写断言”进阶到“会组织测试”：参数化、fixture 工厂与清理、monkeypatch、capsys、tmp_path、异常消息、approx 和测试类。你编写测试文件，服务端用隐藏测试校验被测模块。",
        "lessons": [
          {
            "runtime": "pytest",
            "optional": true,
            "entry": "test_lesson.py",
            "key": "parametrize-slug",
            "title": "7.1 多参数 parametrize",
            "description": "为 slugify 编写多组输入输出测试，练习 parametrize 的元组参数与用例命名。",
            "code": "import pytest\nfrom slugify import slugify\n\n\ndef test_slugify():\n    # TODO: 用 parametrize 覆盖 \"Hello World\"、\"A  B\" 和 \" Python! \"\n    assert False\n",
            "extraFiles": {
              "slugify.py": "import re\n\n\ndef slugify(text: str) -> str:\n    return re.sub(r\"[^a-z0-9]+\", \"-\", text.lower()).strip(\"-\")\n"
            },
            "tips": [
              "`@pytest.mark.parametrize(\"a, b\", [...])` 的每个元组会生成一个独立用例。",
              "参数名顺序要和元组顺序一致，否则测试会拿到错位的值。",
              "先写一个正常输入，再补空格、大小写和标点边界。"
            ],
            "demo": "\nfrom slugify import slugify\n\nfor text in (\"Hello World\", \"A  B\", \" Python! \", \"Python 3.13\"):\n    print(repr(text), \"->\", repr(slugify(text)))\n"
          },
          {
            "runtime": "pytest",
            "optional": true,
            "entry": "test_lesson.py",
            "key": "fixture-factory",
            "title": "7.2 fixture 工厂",
            "description": "写一个返回工厂函数的 fixture，让每个测试按需创建不同角色的用户。",
            "code": "import pytest\nfrom build_user import build_user\n\n\n# TODO: 写一个 make_user fixture，返回可调用对象\n# 然后用它测试默认角色和 admin 角色\ndef test_build_user():\n    assert False\n",
            "extraFiles": {
              "build_user.py": "def build_user(name: str, role: str = \"student\") -> dict[str, object]:\n    return {\"name\": name, \"role\": role, \"active\": True}\n"
            },
            "tips": [
              "fixture 不一定返回数据，也可以返回一个“创建数据”的函数。",
              "工厂 fixture 让每个测试传入不同参数，避免为每个角色写一个 fixture。",
              "fixture 里的内部函数可以叫 `_make`，表示只在这个 fixture 内使用。"
            ],
            "demo": "\nfrom build_user import build_user\n\nprint(\"默认角色：\", build_user(\"Ada\"))\nprint(\"管理员：\", build_user(\"Lin\", \"admin\"))\n"
          },
          {
            "runtime": "pytest",
            "optional": true,
            "entry": "test_lesson.py",
            "key": "fixture-yield-cleanup",
            "title": "7.3 yield fixture 与清理",
            "description": "用 yield fixture 为每个测试提供空列表，并在测试结束后清空，隔离测试状态。",
            "code": "import pytest\nfrom store import add_item\n\n\n# TODO: 写 items fixture：yield 一个空列表，测试结束后 clear\ndef test_add_item():\n    assert False\n",
            "extraFiles": {
              "store.py": "def add_item(items: list[str], name: str) -> list[str]:\n    items.append(name)\n    return items\n"
            },
            "tips": [
              "yield 之前的代码是 setup，yield 之后的代码是 teardown。",
              "fixture 默认是 function 作用域，每个测试都会拿到新的列表。",
              "清理逻辑放在 yield 之后，测试失败时 pytest 仍会执行它。"
            ],
            "demo": "\nfrom store import add_item\n\nitems = []\nprint(\"初始列表：\", items)\nprint(\"add_item 返回：\", add_item(items, \"book\"))\nprint(\"调用后的列表：\", items)\nitems.clear()\nprint(\"清理后：\", items)\n"
          },
          {
            "runtime": "pytest",
            "optional": true,
            "entry": "test_lesson.py",
            "key": "monkeypatch-env",
            "title": "7.4 monkeypatch 环境变量",
            "description": "用 monkeypatch.setenv 和 delenv 测试配置读取的默认值与覆盖值。",
            "code": "from settings import current_mode\n\n\n# TODO: 用 monkeypatch 测试默认 dev 和显式 prod\ndef test_current_mode():\n    assert False\n",
            "extraFiles": {
              "settings.py": "import os\n\n\ndef current_mode() -> str:\n    return os.environ.get(\"APP_MODE\", \"dev\")\n"
            },
            "tips": [
              "`monkeypatch.setenv` 会在测试结束后自动恢复原环境变量。",
              "`delenv(..., raising=False)` 在变量不存在时也不会报错。",
              "不要直接修改 `os.environ`，否则测试之间会互相污染。"
            ],
            "demo": "\nimport os\nfrom settings import current_mode\n\nos.environ.pop(\"APP_MODE\", None)\nprint(\"未设置 APP_MODE：\", current_mode())\nos.environ[\"APP_MODE\"] = \"prod\"\nprint(\"设置 APP_MODE=prod：\", current_mode())\n"
          },
          {
            "runtime": "pytest",
            "optional": true,
            "entry": "test_lesson.py",
            "key": "capsys-output",
            "title": "7.5 capsys 捕获输出",
            "description": "用 capsys 读取 print 到 stdout 的内容，并精确断言换行与格式。",
            "code": "from report import print_summary\n\n\n# TODO: 用 capsys 断言 \"Tests: 3\\n\"\ndef test_print_summary():\n    assert False\n",
            "extraFiles": {
              "report.py": "def print_summary(name: str, count: int) -> None:\n    print(f\"{name}: {count}\")\n"
            },
            "tips": [
              "`capsys.readouterr()` 返回 `out` 和 `err`，读取后缓冲区会清空。",
              "`print` 会自动加换行，所以精确断言时不要漏掉 `\\n`。",
              "如果函数用 logging 而不是 print，应使用 `caplog`。"
            ],
            "demo": "\nfrom report import print_summary\n\nprint_summary(\"Tests\", 3)\nprint_summary(\"Bugs\", 0)\n"
          },
          {
            "runtime": "pytest",
            "optional": true,
            "entry": "test_lesson.py",
            "key": "raises-match",
            "title": "7.6 pytest.raises 消息匹配",
            "description": "用 `pytest.raises(..., match=...)` 同时验证异常类型和错误消息。",
            "code": "import pytest\nfrom validation import parse_positive\n\n\n# TODO: 测试正常值，以及 0 抛出的 \"positive\" 错误\ndef test_parse_positive():\n    assert False\n",
            "extraFiles": {
              "validation.py": "def parse_positive(raw: str) -> int:\n    value = int(raw)\n    if value <= 0:\n        raise ValueError(\"value must be positive\")\n    return value\n"
            },
            "tips": [
              "`match` 是正则表达式，写普通单词即可匹配错误消息的一部分。",
              "只断言异常类型不够，消息匹配能防止“抛对了类型但原因不对”。",
              "正常路径和异常路径都要覆盖，避免只会抛错的实现蒙混过关。"
            ],
            "demo": "\nfrom validation import parse_positive\n\nprint(\"parse_positive('2') =\", parse_positive(\"2\"))\nfor raw in (\"0\", \"-3\"):\n    try:\n        parse_positive(raw)\n    except ValueError as error:\n        print(\"parse_positive(\" + repr(raw) + \") 抛出:\", error)\n"
          },
          {
            "runtime": "pytest",
            "optional": true,
            "entry": "test_lesson.py",
            "key": "approx-average",
            "title": "7.7 pytest.approx 浮点比较",
            "description": "用 pytest.approx 比较浮点平均值，避免二进制浮点误差导致误报。",
            "code": "import pytest\nfrom stats import average\n\n\n# TODO: 用 pytest.approx 测试 [0.1, 0.2, 0.3] 的平均值\ndef test_average():\n    assert False\n",
            "extraFiles": {
              "stats.py": "def average(values: list[float]) -> float:\n    return sum(values) / len(values)\n"
            },
            "tips": [
              "浮点数 `0.1 + 0.2` 不一定精确等于 `0.3`，直接 `==` 容易误报。",
              "`pytest.approx(0.2)` 默认允许很小的相对误差。",
              "对金额等需要精确小数的场景，应使用 `Decimal`，而不是只靠 approx。"
            ],
            "demo": "\nfrom stats import average\n\nprint(\"average([0.1, 0.2, 0.3]) =\", average([0.1, 0.2, 0.3]))\nprint(\"0.1 + 0.2 =\", 0.1 + 0.2)\nprint(\"直接比较 0.1 + 0.2 == 0.3：\", 0.1 + 0.2 == 0.3)\n"
          },
          {
            "runtime": "pytest",
            "optional": true,
            "entry": "test_lesson.py",
            "key": "tmp-path-note",
            "title": "7.8 tmp_path 文件测试",
            "description": "用 tmp_path 创建临时文件，测试保存与读取，避免污染项目目录。",
            "code": "from notes import read_note, save_note\n\n\n# TODO: 用 tmp_path 测试 save_note / read_note 往返\ndef test_note_round_trip():\n    assert False\n",
            "extraFiles": {
              "notes.py": "from pathlib import Path\n\n\ndef save_note(path: Path, text: str) -> None:\n    path.write_text(text, encoding=\"utf-8\")\n\n\ndef read_note(path: Path) -> str:\n    return path.read_text(encoding=\"utf-8\")\n"
            },
            "tips": [
              "`tmp_path` 是 pytest 为每个测试创建的独立临时目录。",
              "用 `tmp_path / \"name.txt\"` 拼路径，跨平台且不需要手动清理。",
              "文件读写显式指定 UTF-8，避免中文在 Windows 默认编码下出错。"
            ],
            "demo": "\nimport tempfile\nfrom pathlib import Path\nfrom notes import read_note, save_note\n\nwith tempfile.TemporaryDirectory() as directory:\n    target = Path(directory) / \"note.txt\"\n    save_note(target, \"hello\")\n    print(\"保存后读取：\", read_note(target))\n    save_note(target, \"你好\")\n    print(\"UTF-8 中文读取：\", read_note(target))\n"
          },
          {
            "runtime": "pytest",
            "optional": true,
            "entry": "test_lesson.py",
            "key": "parametrize-ids",
            "title": "7.9 pytest.param 与用例 ID",
            "description": "用 pytest.param 给边界用例命名，让报告直接显示 pass/fail 边界。",
            "code": "import pytest\nfrom scores import classify\n\n\n# TODO: 用 pytest.param 覆盖 60 和 59，并设置 id\ndef test_classify():\n    assert False\n",
            "extraFiles": {
              "scores.py": "def classify(score: int) -> str:\n    return \"pass\" if score >= 60 else \"fail\"\n"
            },
            "tips": [
              "`pytest.param(value, id=\"...\")` 可以给单个参数组合起可读的名字。",
              "边界值测试至少覆盖 59 和 60，才能证明比较符号没有写反。",
              "用例 ID 会出现在 `pytest -q` 和报告里，方便定位失败。"
            ],
            "demo": "\nfrom scores import classify\n\nfor score in (59, 60, 0, 100):\n    print(\"classify(\" + str(score) + \") =\", classify(score))\n"
          },
          {
            "runtime": "pytest",
            "optional": true,
            "entry": "test_lesson.py",
            "key": "test-class-cart",
            "title": "7.10 测试类与 setup_method",
            "description": "用测试类和 setup_method 组织购物车测试，让每个测试拿到新的 Cart。",
            "code": "from cart import Cart\n\n\n# TODO: 写 TestCart，用 setup_method 创建 self.cart\n# 覆盖空购物车和添加商品\ndef test_cart():\n    assert False\n",
            "extraFiles": {
              "cart.py": "class Cart:\n    def __init__(self) -> None:\n        self.items: list[str] = []\n\n    def add(self, name: str) -> \"Cart\":\n        self.items.append(name)\n        return self\n\n    def total(self) -> int:\n        return len(self.items)\n"
            },
            "tips": [
              "测试类名以 `Test` 开头，pytest 才会收集。",
              "`setup_method` 在每个测试方法前运行，适合创建独立对象。",
              "测试之间不要共享同一个 Cart，否则前一个测试的商品会污染后一个。"
            ],
            "demo": "\nfrom cart import Cart\n\ncart = Cart()\nprint(\"新购物车总数：\", cart.total())\ncart.add(\"book\").add(\"pen\")\nprint(\"添加两件后：\", cart.total())\nprint(\"add 返回自身：\", cart.add(\"note\") is cart)\n"
          }
        ]
      },
      {
        "key": "python-database-advanced",
        "title": "数据库进阶",
        "description": "从 SQL 到 SQLAlchemy：GROUP BY、JOIN、事务、窗口函数、UPSERT、ORM 查询、关系、分页与聚合。课堂用 SQLite 内存库保证可重复，语法可直接迁移到 PostgreSQL。属于进阶选修，不计入当前 30 节就业证书。",
        "lessons": [
          {
            "runtime": "pytest",
            "optional": true,
            "key": "sql-group-by",
            "title": "8.1 GROUP BY 聚合",
            "description": "按部门汇总薪资，练习 GROUP BY、SUM 与 ORDER BY。",
            "code": "import sqlite3\n\n\ndef department_totals(conn: sqlite3.Connection) -> list[tuple[str, int]]:\n    # TODO: 按 department 汇总 salary，按部门名排序\n    pass\n",
            "grader": "import sqlite3\nfrom lesson import department_totals\n\n\ndef make_conn():\n    conn = sqlite3.connect(\":memory:\")\n    conn.executescript(\n        \"\"\"\n        CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);\n        INSERT INTO employees (name, department, salary) VALUES\n          ('Ada', 'eng', 100),\n          ('Lin', 'eng', 200),\n          ('Sam', 'sales', 150);\n        \"\"\"\n    )\n    return conn\n\n\ndef test_groups_and_sums():\n    conn = make_conn()\n    try:\n        assert department_totals(conn) == [(\"eng\", 300), (\"sales\", 150)]\n    finally:\n        conn.close()\n",
            "tips": [
              "SELECT 里的非聚合列必须出现在 GROUP BY 中。",
              "`SUM(salary)` 会按组计算，不是整张表的总和。",
              "ORDER BY department 让结果稳定，测试才能可靠比较列表。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "sql-join",
            "title": "8.2 JOIN 关联查询",
            "description": "把 customers 与 orders 连接起来，返回客户名、订单标题和金额。",
            "code": "import sqlite3\n\n\ndef order_summaries(conn: sqlite3.Connection) -> list[tuple[str, str, int]]:\n    # TODO: JOIN customers 与 orders，按 orders.id 排序\n    pass\n",
            "grader": "import sqlite3\nfrom lesson import order_summaries\n\n\ndef make_conn():\n    conn = sqlite3.connect(\":memory:\")\n    conn.executescript(\n        \"\"\"\n        CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);\n        CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, title TEXT, amount INTEGER);\n        INSERT INTO customers VALUES (1, 'Ada'), (2, 'Lin');\n        INSERT INTO orders VALUES (1, 2, 'Pen', 5), (2, 1, 'Book', 20);\n        \"\"\"\n    )\n    return conn\n\n\ndef test_joins_customer_names():\n    conn = make_conn()\n    try:\n        assert order_summaries(conn) == [(\"Lin\", \"Pen\", 5), (\"Ada\", \"Book\", 20)]\n    finally:\n        conn.close()\n",
            "tips": [
              "JOIN 条件写在 ON 后面，不要漏掉两张表的关联键。",
              "用 `orders JOIN customers` 让订单为主表，没有订单的客户不会出现。",
              "ORDER BY orders.id 比依赖插入顺序更可靠。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "sql-transaction",
            "title": "8.3 事务与回滚",
            "description": "实现账户转账：余额不足时回滚，成功时两条 UPDATE 同时生效。",
            "code": "import sqlite3\n\n\ndef transfer(conn: sqlite3.Connection, from_id: int, to_id: int, amount: int) -> None:\n    # TODO: 校验金额与余额，在事务中完成两条 UPDATE\n    # 余额不足抛 ValueError(\"insufficient funds\")\n    pass\n",
            "grader": "import sqlite3\nimport pytest\nfrom lesson import transfer\n\n\ndef make_conn():\n    conn = sqlite3.connect(\":memory:\")\n    conn.executescript(\n        \"\"\"\n        CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance INTEGER);\n        INSERT INTO accounts VALUES (1, 100), (2, 20);\n        \"\"\"\n    )\n    return conn\n\n\ndef balance(conn, account_id):\n    return conn.execute(\"SELECT balance FROM accounts WHERE id = ?\", (account_id,)).fetchone()[0]\n\n\ndef test_transfers_both_balances():\n    conn = make_conn()\n    try:\n        transfer(conn, 1, 2, 30)\n        assert balance(conn, 1) == 70\n        assert balance(conn, 2) == 50\n    finally:\n        conn.close()\n\n\ndef test_insufficient_funds_rolls_back():\n    conn = make_conn()\n    try:\n        with pytest.raises(ValueError, match=\"insufficient\"):\n            transfer(conn, 2, 1, 999)\n        assert balance(conn, 1) == 100\n        assert balance(conn, 2) == 20\n    finally:\n        conn.close()\n",
            "tips": [
              "`with conn:` 会在成功时提交、异常时回滚，不要手动 commit 后再抛错。",
              "先检查余额，再执行 UPDATE，避免扣款后才发现余额不足。",
              "两条 UPDATE 要么都成功，要么都不生效，这是事务的核心。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "sql-window-rank",
            "title": "8.4 窗口函数取每组第一名",
            "description": "用 ROW_NUMBER 窗口函数找出每个部门薪资最高的员工。",
            "code": "import sqlite3\n\n\ndef top_earners(conn: sqlite3.Connection) -> list[tuple[str, int]]:\n    # TODO: 每个 department 取 salary 最高者，按 name 排序\n    pass\n",
            "grader": "import sqlite3\nfrom lesson import top_earners\n\n\ndef make_conn():\n    conn = sqlite3.connect(\":memory:\")\n    conn.executescript(\n        \"\"\"\n        CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);\n        INSERT INTO employees (name, department, salary) VALUES\n          ('Ada', 'eng', 200), ('Lin', 'eng', 300), ('Sam', 'sales', 150), ('Kim', 'sales', 120);\n        \"\"\"\n    )\n    return conn\n\n\ndef test_returns_one_per_department():\n    conn = make_conn()\n    try:\n        assert top_earners(conn) == [(\"Lin\", 300), (\"Sam\", 150)]\n    finally:\n        conn.close()\n",
            "tips": [
              "窗口函数不会合并行，`ROW_NUMBER()` 给每组打序号，外层再筛 `rn = 1`。",
              "`PARTITION BY department` 表示按部门分组排名。",
              "并列薪资用 name 作为第二排序键，结果才稳定。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "sql-upsert",
            "title": "8.5 UPSERT 插入或更新",
            "description": "用 ON CONFLICT 实现配置项写入：不存在则插入，存在则覆盖值。",
            "code": "import sqlite3\n\n\ndef upsert_setting(conn: sqlite3.Connection, key: str, value: str) -> None:\n    # TODO: settings(key PRIMARY KEY, value)\n    # 不存在插入，存在则更新 value\n    pass\n",
            "grader": "import sqlite3\nfrom lesson import upsert_setting\n\n\ndef make_conn():\n    conn = sqlite3.connect(\":memory:\")\n    conn.execute(\"CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT)\")\n    return conn\n\n\ndef test_inserts_new_key():\n    conn = make_conn()\n    try:\n        upsert_setting(conn, \"theme\", \"dark\")\n        assert conn.execute(\"SELECT value FROM settings WHERE key = 'theme'\").fetchone()[0] == \"dark\"\n    finally:\n        conn.close()\n\n\ndef test_updates_existing_key():\n    conn = make_conn()\n    try:\n        upsert_setting(conn, \"theme\", \"dark\")\n        upsert_setting(conn, \"theme\", \"light\")\n        assert conn.execute(\"SELECT COUNT(*) FROM settings\").fetchone()[0] == 1\n        assert conn.execute(\"SELECT value FROM settings WHERE key = 'theme'\").fetchone()[0] == \"light\"\n    finally:\n        conn.close()\n",
            "tips": [
              "`ON CONFLICT(key)` 依赖主键或唯一索引，否则 SQLite 不知道冲突在哪里。",
              "`excluded.value` 表示本次 INSERT 想写入的新值。",
              "UPSERT 比“先查再决定 insert/update”少一次往返，也避免竞态。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "sqlalchemy-select",
            "title": "8.6 SQLAlchemy 2.0 select",
            "description": "定义 User 模型，用 select、where 和 order_by 查询成年人。",
            "code": "from sqlalchemy import select\nfrom sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column\n\n\nclass Base(DeclarativeBase):\n    pass\n\n\nclass User(Base):\n    __tablename__ = \"users\"\n\n    id: Mapped[int] = mapped_column(primary_key=True)\n    name: Mapped[str]\n    age: Mapped[int]\n\n\ndef find_adults(session: Session) -> list[User]:\n    # TODO: age >= 18，按 name 排序，返回列表\n    pass\n",
            "grader": "from sqlalchemy import create_engine\nfrom sqlalchemy.orm import Session\nfrom lesson import Base, User, find_adults\n\n\ndef make_session():\n    engine = create_engine(\"sqlite://\")\n    Base.metadata.create_all(engine)\n    session = Session(engine)\n    session.add_all([User(name=\"Lin\", age=17), User(name=\"Ada\", age=30), User(name=\"Sam\", age=18)])\n    session.commit()\n    return session\n\n\ndef test_filters_and_sorts_adults():\n    session = make_session()\n    try:\n        assert [user.name for user in find_adults(session)] == [\"Ada\", \"Sam\"]\n    finally:\n        session.close()\n",
            "tips": [
              "SQLAlchemy 2.0 用 `select(User)`，`session.scalars(...)` 直接拿模型对象。",
              "`where(User.age >= 18)` 会生成参数化 SQL，不要把用户输入拼进字符串。",
              "`order_by(User.name)` 保证结果顺序稳定。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "sqlalchemy-relationship",
            "title": "8.7 ORM 一对多关系",
            "description": "定义 User.posts 与 Post.user 的双向关系，并通过关系读取某人的文章标题。",
            "code": "from sqlalchemy import ForeignKey\nfrom sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship\n\n\nclass Base(DeclarativeBase):\n    pass\n\n\nclass User(Base):\n    __tablename__ = \"users\"\n\n    id: Mapped[int] = mapped_column(primary_key=True)\n    name: Mapped[str]\n    posts: Mapped[list[\"Post\"]] = relationship(back_populates=\"user\")\n\n\nclass Post(Base):\n    __tablename__ = \"posts\"\n\n    id: Mapped[int] = mapped_column(primary_key=True)\n    title: Mapped[str]\n    user_id: Mapped[int] = mapped_column(ForeignKey(\"users.id\"))\n    user: Mapped[User] = relationship(back_populates=\"posts\")\n\n\ndef post_titles(session: Session, user_id: int) -> list[str]:\n    # TODO: 读取用户，返回其文章标题列表\n    pass\n",
            "grader": "from sqlalchemy import create_engine\nfrom sqlalchemy.orm import Session\nfrom lesson import Base, Post, User, post_titles\n\n\ndef make_session():\n    engine = create_engine(\"sqlite://\")\n    Base.metadata.create_all(engine)\n    session = Session(engine)\n    ada = User(name=\"Ada\", posts=[Post(title=\"A\"), Post(title=\"B\")])\n    lin = User(name=\"Lin\", posts=[Post(title=\"C\")])\n    session.add_all([ada, lin])\n    session.commit()\n    return session, ada.id, lin.id\n\n\ndef test_returns_titles_for_user():\n    session, ada_id, _ = make_session()\n    try:\n        assert post_titles(session, ada_id) == [\"A\", \"B\"]\n    finally:\n        session.close()\n\n\ndef test_missing_user_returns_empty():\n    session, _, _ = make_session()\n    try:\n        assert post_titles(session, 999) == []\n    finally:\n        session.close()\n",
            "tips": [
              "`relationship(back_populates=...)` 要在两边都写，双向关系才会同步。",
              "`ForeignKey(\"users.id\")` 是数据库层约束，`relationship` 是 ORM 导航。",
              "访问 `user.posts` 会触发查询；列表推导式只是把标题取出来。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "sqlalchemy-transaction",
            "title": "8.8 SQLAlchemy 事务",
            "description": "用 Session 实现账户转账，成功 commit、失败 rollback，并验证余额不变。",
            "code": "from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column\n\n\nclass Base(DeclarativeBase):\n    pass\n\n\nclass Account(Base):\n    __tablename__ = \"accounts\"\n\n    id: Mapped[int] = mapped_column(primary_key=True)\n    balance: Mapped[int]\n\n\ndef transfer(session: Session, from_id: int, to_id: int, amount: int) -> None:\n    # TODO: 校验金额与余额，更新两个 Account，成功 commit\n    # 余额不足 rollback 并抛 ValueError(\"insufficient funds\")\n    pass\n",
            "grader": "from sqlalchemy import create_engine\nfrom sqlalchemy.orm import Session\nimport pytest\nfrom lesson import Account, Base, transfer\n\n\ndef make_session():\n    engine = create_engine(\"sqlite://\")\n    Base.metadata.create_all(engine)\n    session = Session(engine)\n    session.add_all([Account(id=1, balance=100), Account(id=2, balance=20)])\n    session.commit()\n    return session\n\n\ndef test_transfers_balances():\n    session = make_session()\n    try:\n        transfer(session, 1, 2, 30)\n        assert session.get(Account, 1).balance == 70\n        assert session.get(Account, 2).balance == 50\n    finally:\n        session.close()\n\n\ndef test_insufficient_rolls_back():\n    session = make_session()\n    try:\n        with pytest.raises(ValueError, match=\"insufficient\"):\n            transfer(session, 2, 1, 999)\n        assert session.get(Account, 1).balance == 100\n        assert session.get(Account, 2).balance == 20\n    finally:\n        session.close()\n",
            "tips": [
              "Session 的 commit 只应在完整业务成功后调用。",
              "余额不足时先 `rollback()`，再抛错，避免脏状态留在会话里。",
              "测试里用 `session.get(Account, id)` 读取，确保看到提交后的真实值。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "sqlalchemy-pagination",
            "title": "8.9 SQLAlchemy 分页",
            "description": "用 order_by、limit、offset 实现稳定的用户分页，并处理超出范围的页。",
            "code": "from sqlalchemy import select\nfrom sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column\n\n\nclass Base(DeclarativeBase):\n    pass\n\n\nclass User(Base):\n    __tablename__ = \"users\"\n\n    id: Mapped[int] = mapped_column(primary_key=True)\n    name: Mapped[str]\n\n\ndef page_users(session: Session, limit: int, offset: int) -> list[User]:\n    # TODO: 按 id 排序，limit/offset 分页\n    pass\n",
            "grader": "from sqlalchemy import create_engine\nfrom sqlalchemy.orm import Session\nfrom lesson import Base, User, page_users\n\n\ndef make_session():\n    engine = create_engine(\"sqlite://\")\n    Base.metadata.create_all(engine)\n    session = Session(engine)\n    session.add_all([User(name=name) for name in [\"A\", \"B\", \"C\", \"D\", \"E\"]])\n    session.commit()\n    return session\n\n\ndef test_returns_requested_page():\n    session = make_session()\n    try:\n        assert [user.name for user in page_users(session, 2, 1)] == [\"B\", \"C\"]\n    finally:\n        session.close()\n\n\ndef test_offset_beyond_total_is_empty():\n    session = make_session()\n    try:\n        assert page_users(session, 2, 99) == []\n    finally:\n        session.close()\n",
            "tips": [
              "分页必须先有稳定排序，否则数据库可能返回任意顺序。",
              "`limit` 控制每页条数，`offset` 是跳过的条数，不是页码。",
              "offset 超出总数时 SQL 返回空列表，不需要额外判断。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "sqlalchemy-aggregate",
            "title": "8.10 ORM 聚合与 outer join",
            "description": "用 outer join 和 group_by 统计每个用户的文章数，包括 0 篇文章的用户。",
            "code": "from sqlalchemy import ForeignKey, func, select\nfrom sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column\n\n\nclass Base(DeclarativeBase):\n    pass\n\n\nclass User(Base):\n    __tablename__ = \"users\"\n\n    id: Mapped[int] = mapped_column(primary_key=True)\n    name: Mapped[str]\n\n\nclass Post(Base):\n    __tablename__ = \"posts\"\n\n    id: Mapped[int] = mapped_column(primary_key=True)\n    title: Mapped[str]\n    user_id: Mapped[int] = mapped_column(ForeignKey(\"users.id\"))\n\n\ndef post_counts(session: Session) -> list[tuple[str, int]]:\n    # TODO: 返回 (name, count)，按 name 排序，保留 0 篇文章的用户\n    pass\n",
            "grader": "from sqlalchemy import create_engine\nfrom sqlalchemy.orm import Session\nfrom lesson import Base, Post, User, post_counts\n\n\ndef make_session():\n    engine = create_engine(\"sqlite://\")\n    Base.metadata.create_all(engine)\n    session = Session(engine)\n    ada = User(name=\"Ada\", id=1)\n    lin = User(name=\"Lin\", id=2)\n    session.add_all([ada, lin])\n    session.add_all([Post(title=\"A\", user_id=1), Post(title=\"B\", user_id=1)])\n    session.commit()\n    return session\n\n\ndef test_counts_posts_including_zero():\n    session = make_session()\n    try:\n        assert post_counts(session) == [(\"Ada\", 2), (\"Lin\", 0)]\n    finally:\n        session.close()\n",
            "tips": [
              "`outerjoin` 才能保留没有匹配文章的用户；普通 join 会把 0 篇的用户丢掉。",
              "`func.count(Post.id)` 只统计非 NULL 的文章 id，正好得到 0。",
              "`group_by(User.id)` 比按 name 分组更稳妥，重名用户不会合并。"
            ]
          }
        ]
      },
      {
        "key": "python-stdlib",
        "title": "Python 标准库实战",
        "description": "不装第三方包也能解决大部分工程问题：路径扫描、配置合并、CSV 汇总、日期计算、正则提取、计数、分批、子进程、命令行参数与缓存。属于进阶选修，不计入当前 30 节就业证书。",
        "lessons": [
          {
            "runtime": "pytest",
            "optional": true,
            "key": "pathlib-scan",
            "title": "9.1 pathlib 递归扫描",
            "description": "用 Path.rglob 找出目录下所有 Markdown 文件，返回排序后的相对路径。",
            "code": "from pathlib import Path\n\n\ndef find_markdown(root: Path) -> list[str]:\n    # TODO: 递归查找 *.md，返回相对路径并排序\n    pass\n",
            "grader": "from pathlib import Path\nfrom lesson import find_markdown\n\n\ndef test_finds_nested_markdown(tmp_path):\n    (tmp_path / \"README.md\").write_text(\"root\", encoding=\"utf-8\")\n    nested = tmp_path / \"docs\"\n    nested.mkdir()\n    (nested / \"guide.md\").write_text(\"guide\", encoding=\"utf-8\")\n    (nested / \"note.txt\").write_text(\"ignore\", encoding=\"utf-8\")\n    assert find_markdown(tmp_path) == [\"README.md\", \"docs/guide.md\"]\n",
            "tips": [
              "`Path.rglob(\"*.md\")` 会递归匹配，不需要自己写 os.walk。",
              "`relative_to(root)` 只用于展示，不要拿它做安全校验。",
              "目录也可能叫 `fake.md`，`is_file()` 能排除它。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "json-config",
            "title": "9.2 JSON 配置合并",
            "description": "读取 JSON 配置文件并覆盖默认值；文件不存在时直接返回默认配置。",
            "code": "import json\nfrom pathlib import Path\n\n\ndef load_config(path: Path, defaults: dict) -> dict:\n    # TODO: 文件存在时读取 JSON 并 update 到默认值副本\n    pass\n",
            "grader": "import json\nfrom lesson import load_config\n\n\ndef test_uses_defaults_when_missing(tmp_path):\n    assert load_config(tmp_path / \"missing.json\", {\"debug\": False, \"port\": 8000}) == {\"debug\": False, \"port\": 8000}\n\n\ndef test_overrides_file_values(tmp_path):\n    target = tmp_path / \"config.json\"\n    target.write_text(json.dumps({\"port\": 9000}), encoding=\"utf-8\")\n    assert load_config(target, {\"debug\": False, \"port\": 8000}) == {\"debug\": False, \"port\": 9000}\n",
            "tips": [
              "先 `defaults.copy()`，避免修改调用方传入的字典。",
              "`dict.update` 是浅合并；嵌套配置需要递归合并。",
              "JSON 解析失败时让异常抛出，比静默使用默认值更容易排查。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "csv-summary",
            "title": "9.3 CSV 汇总",
            "description": "用 csv.DictReader 读取 name,amount，返回条数与总额。",
            "code": "import csv\nfrom pathlib import Path\n\n\ndef summarize_csv(path: Path) -> dict[str, int]:\n    # TODO: 返回 {\"count\": 行数, \"total\": amount 总和}\n    pass\n",
            "grader": "from lesson import summarize_csv\n\n\ndef test_sums_amounts(tmp_path):\n    target = tmp_path / \"expenses.csv\"\n    target.write_text(\"name,amount\\nbook,20\\npen,5\\n\", encoding=\"utf-8\")\n    assert summarize_csv(target) == {\"count\": 2, \"total\": 25}\n",
            "tips": [
              "`newline=\"\"` 是 csv 模块的推荐写法，避免 Windows 换行重复。",
              "`DictReader` 用表头做 key，比按列下标更抗字段调整。",
              "金额在生产环境通常用 Decimal 或整数分，不要用 float。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "datetime-window",
            "title": "9.4 日期区间计算",
            "description": "解析 ISO 日期并计算包含首尾的天数，覆盖闰年与跨月。",
            "code": "from datetime import date\n\n\ndef parse_date(raw: str) -> date:\n    # TODO: 用 date.fromisoformat\n    pass\n\n\ndef days_inclusive(start: str, end: str) -> int:\n    # TODO: 包含首尾的天数\n    pass\n",
            "grader": "from lesson import days_inclusive, parse_date\n\n\ndef test_parses_iso_date():\n    assert parse_date(\"2026-12-06\").isoformat() == \"2026-12-06\"\n\n\ndef test_counts_both_ends():\n    assert days_inclusive(\"2026-12-01\", \"2026-12-06\") == 6\n",
            "tips": [
              "两个 `date` 相减得到 `timedelta`，`.days` 不包含结束日。",
              "包含首尾通常要 `+1`，先明确业务口径再写代码。",
              "`date.fromisoformat` 只接受 `YYYY-MM-DD`，解析失败会抛 ValueError。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "regex-extract",
            "title": "9.5 正则提取邮箱",
            "description": "从一段文本中提取邮箱，去重后排序，练习 re.findall 与集合。",
            "code": "import re\n\n\ndef extract_emails(text: str) -> list[str]:\n    # TODO: 提取邮箱，去重并排序\n    pass\n",
            "grader": "from lesson import extract_emails\n\n\ndef test_extracts_and_deduplicates():\n    text = \"联系 a@example.com 或 b@test.cn，再次 a@example.com\"\n    assert extract_emails(text) == [\"a@example.com\", \"b@test.cn\"]\n",
            "tips": [
              "正则里的 `.` 要转义成 `\\.`，否则会匹配任意字符。",
              "`set` 去重后再 `sorted`，输出顺序才稳定。",
              "邮箱正则不可能覆盖所有 RFC 边界，工程上要按业务放宽或收紧。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "collections-count",
            "title": "9.6 Counter 词频统计",
            "description": "用正则切词并用 Counter 返回出现次数最多的 N 个词。",
            "code": "from collections import Counter\nimport re\n\n\ndef top_words(text: str, limit: int) -> list[tuple[str, int]]:\n    # TODO: 转小写、只保留字母、统计 top N\n    pass\n",
            "grader": "from lesson import top_words\n\n\ndef test_counts_words():\n    assert top_words(\"Python python test\", 2) == [(\"python\", 2), (\"test\", 1)]\n",
            "tips": [
              "`Counter.most_common(n)` 已按次数降序返回列表。",
              "并列次数时保持首次出现顺序；需要严格字典序要再排序。",
              "`[a-z]+` 会忽略数字和标点，按需求决定是否保留。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "itertools-batches",
            "title": "9.7 itertools 分批",
            "description": "用 islice 把任意可迭代对象切成固定大小的批次，处理不能切片的数据流。",
            "code": "from itertools import islice\n\n\ndef chunked(items, size: int) -> list[list]:\n    # TODO: size <= 0 抛 ValueError；按 size 分批\n    pass\n",
            "grader": "from lesson import chunked\n\n\ndef test_splits_into_batches():\n    assert chunked([1, 2, 3, 4, 5], 2) == [[1, 2], [3, 4], [5]]\n\n\ndef test_rejects_non_positive_size():\n    import pytest\n\n    with pytest.raises(ValueError):\n        chunked([1], 0)\n",
            "tips": [
              "`islice` 消费迭代器，适合生成器、文件行、数据库游标。",
              "不能用 `len()` 或切片处理迭代器，会直接报错。",
              "`size` 必须校验，否则 `islice(..., 0)` 会死循环。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "subprocess-python",
            "title": "9.8 subprocess 子进程",
            "description": "用 sys.executable 启动一个隔离的 Python 进程，捕获标准输出并检查退出码。",
            "code": "import subprocess\nimport sys\n\n\ndef run_python(code: str) -> str:\n    # TODO: 用 sys.executable -c 执行，返回去掉首尾空白的 stdout\n    pass\n",
            "grader": "from lesson import run_python\n\n\ndef test_runs_python_code():\n    assert run_python(\"print(2 + 3)\") == \"5\"\n\n\ndef test_returns_multiline_output():\n    assert run_python(\"print('a')\\nprint('b')\") == \"a\\nb\"\n",
            "tips": [
              "用 `sys.executable` 而不是硬编码 `python`，保证和当前解释器一致。",
              "`check=True` 会在非零退出码时抛 CalledProcessError。",
              "必须设置 timeout，避免子进程卡死拖垮服务。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "argparse-parse",
            "title": "9.9 argparse 命令行参数",
            "description": "构建带必填参数、类型转换和默认值的命令行解析器，并返回字典。",
            "code": "import argparse\n\n\ndef build_parser() -> argparse.ArgumentParser:\n    # TODO: --name 必填，--count 为 int 默认 1\n    pass\n\n\ndef parse_args(argv: list[str]) -> dict:\n    # TODO: 返回 vars(...)\n    pass\n",
            "grader": "import pytest\nfrom lesson import parse_args\n\n\ndef test_parses_name_and_count():\n    assert parse_args([\"--name\", \"Ada\", \"--count\", \"3\"]) == {\"name\": \"Ada\", \"count\": 3}\n\n\ndef test_default_count():\n    assert parse_args([\"--name\", \"Ada\"])[\"count\"] == 1\n\n\ndef test_requires_name():\n    with pytest.raises(SystemExit):\n        parse_args([])\n",
            "tips": [
              "`required=True` 只对可选参数生效，位置参数默认就是必填。",
              "`type=int` 会自动转换，并在非法输入时让 argparse 退出。",
              "库函数不要直接读 `sys.argv`，传入 argv 才方便测试。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "functools-cache",
            "title": "9.10 functools 缓存",
            "description": "用 lru_cache 缓存递归斐波那契，观察 cache_info 的命中次数。",
            "code": "from functools import lru_cache\n\n\n@lru_cache(maxsize=None)\ndef fib(n: int) -> int:\n    # TODO: 递归实现，n < 2 返回 n\n    pass\n",
            "grader": "from lesson import fib\n\n\ndef test_fib_values():\n    assert fib(0) == 0\n    assert fib(10) == 55\n\n\ndef test_cache_is_used():\n    fib.cache_clear()\n    fib(20)\n    assert fib.cache_info().hits > 0\n",
            "tips": [
              "`lru_cache(maxsize=None)` 等价于无上限缓存，适合纯函数。",
              "缓存参数必须可哈希；列表、字典不能直接作为参数。",
              "测试前用 `cache_clear()`，避免不同测试互相影响命中统计。"
            ]
          }
        ]
      },
      {
        "key": "python-docker",
        "title": "Docker 与部署",
        "description": "把 FastAPI 项目装进可复现的容器：Dockerfile、多阶段构建、.dockerignore、Compose、环境变量、健康检查、备份、资源限制、上线清单与回滚。属于进阶选修，不计入当前 30 节就业证书。",
        "lessons": [
          {
            "runtime": "pytest",
            "optional": true,
            "key": "dockerfile-basic",
            "title": "10.1 第一个 Dockerfile",
            "description": "生成一个可复现的 Python 3.13 Slim 镜像：安装依赖、复制代码、暴露端口并启动 uvicorn。",
            "code": "def render_dockerfile() -> str:\n    # TODO: FROM python:3.13-slim，安装 requirements，CMD 启动 uvicorn\n    return \"\"\n",
            "grader": "from lesson import render_dockerfile\n\n\ndef test_uses_pinned_python_image():\n    text = render_dockerfile()\n    assert \"FROM python:3.13-slim\" in text\n    assert \"python:latest\" not in text\n\n\ndef test_installs_requirements_without_cache():\n    assert \"--no-cache-dir\" in render_dockerfile()\n    assert \"requirements.txt\" in render_dockerfile()\n\n\ndef test_starts_uvicorn():\n    text = render_dockerfile()\n    assert \"uvicorn\" in text\n    assert \"0.0.0.0\" in text\n",
            "tips": [
              "先 COPY requirements.txt 再安装依赖，能利用 Docker 层缓存。",
              "固定 `python:3.13-slim`，不要用 `latest`，否则构建不可复现。",
              "容器内必须监听 `0.0.0.0`，只监听 127.0.0.1 时宿主机访问不到。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "dockerfile-multistage",
            "title": "10.2 多阶段构建",
            "description": "在 builder 阶段构建 wheel，在 runtime 阶段只安装 wheel，减少镜像体积。",
            "code": "def render_multistage() -> str:\n    # TODO: 两个 FROM，builder 构建 wheel，runtime 从 builder 复制\n    return \"\"\n",
            "grader": "from lesson import render_multistage\n\n\ndef test_has_builder_stage():\n    text = render_multistage()\n    assert \"AS builder\" in text\n    assert text.count(\"FROM \") >= 2\n\n\ndef test_copies_wheels_from_builder():\n    text = render_multistage()\n    assert \"COPY --from=builder\" in text\n    assert \"--no-index\" in text\n",
            "tips": [
              "builder 阶段可以有编译工具，runtime 阶段只保留运行所需文件。",
              "`--no-index` 强制离线安装，避免 runtime 又去 PyPI 下载。",
              "多阶段构建的收益是体积和攻击面，不是启动速度。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "dockerignore",
            "title": "10.3 .dockerignore",
            "description": "排除 Git、虚拟环境、缓存、密钥和测试产物，避免把无关文件打进构建上下文。",
            "code": "def render_dockerignore() -> str:\n    # TODO: 至少排除 .git、.venv、__pycache__、.env、*.pyc\n    return \"\"\n",
            "grader": "from lesson import render_dockerignore\n\n\ndef test_excludes_secrets_and_git():\n    text = render_dockerignore()\n    assert \".git\" in text\n    assert \".env\" in text\n\n\ndef test_excludes_python_cache():\n    text = render_dockerignore()\n    assert \"__pycache__\" in text\n    assert \"*.pyc\" in text\n",
            "tips": [
              "`.dockerignore` 在构建上下文发送前生效，能显著减少传输量。",
              "不要把 `.env` 打进镜像；生产配置应由运行环境注入。",
              "测试目录是否排除取决于镜像用途，运行镜像通常不需要 tests。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "compose-api-db",
            "title": "10.4 Compose 编排 API 与数据库",
            "description": "生成 docker compose 配置：API 依赖数据库健康检查，数据库使用卷持久化。",
            "code": "def render_compose() -> str:\n    # TODO: services.api / services.db，db 有 healthcheck 和 volume\n    return \"\"\n",
            "grader": "from lesson import render_compose\n\n\ndef test_defines_api_and_db():\n    text = render_compose()\n    assert \"api:\" in text\n    assert \"db:\" in text\n    assert \"postgres:16-alpine\" in text\n\n\ndef test_waits_for_healthy_database():\n    text = render_compose()\n    assert \"healthcheck:\" in text\n    assert \"condition: service_healthy\" in text\n",
            "tips": [
              "`depends_on` 只保证启动顺序，`condition: service_healthy` 才等健康检查。",
              "数据库数据必须挂卷，否则容器删除后数据一起消失。",
              "示例密码只用于本地；生产应使用密钥管理或环境变量。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "env-settings",
            "title": "10.5 环境变量与配置校验",
            "description": "从环境变量读取端口、数据库地址和调试开关，非法端口或缺失必填项直接报错。",
            "code": "REQUIRED = (\"DATABASE_URL\",)\n\n\ndef load_settings(env: dict[str, str]) -> dict:\n    # TODO: PORT 默认 8000，校验 1-65535；DATABASE_URL 必填\n    # DEBUG=1 转 bool\n    pass\n",
            "grader": "import pytest\nfrom lesson import load_settings\n\n\ndef test_reads_required_settings():\n    settings = load_settings({\"DATABASE_URL\": \"postgresql://db/app\", \"PORT\": \"9000\", \"DEBUG\": \"1\"})\n    assert settings == {\"port\": 9000, \"database_url\": \"postgresql://db/app\", \"debug\": True}\n\n\ndef test_rejects_missing_database():\n    with pytest.raises(ValueError, match=\"missing\"):\n        load_settings({})\n\n\ndef test_rejects_invalid_port():\n    with pytest.raises(ValueError):\n        load_settings({\"DATABASE_URL\": \"x\", \"PORT\": \"70000\"})\n",
            "tips": [
              "环境变量永远是字符串，端口和布尔值要显式转换。",
              "启动时快速失败，比运行到第一个请求才发现配置缺失更好。",
              "不要把数据库密码写进代码或镜像，交给部署环境注入。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "healthcheck-contract",
            "title": "10.6 健康检查契约",
            "description": "实现统一健康检查判断：HTTP 200 且 JSON 中 status 为 ok 才算健康。",
            "code": "def is_healthy(status_code: int, payload: object) -> bool:\n    # TODO: 200 且 payload 是 dict 且 status == \"ok\"\n    pass\n",
            "grader": "from lesson import is_healthy\n\n\ndef test_healthy_response():\n    assert is_healthy(200, {\"status\": \"ok\"}) is True\n\n\ndef test_rejects_non_200():\n    assert is_healthy(503, {\"status\": \"ok\"}) is False\n",
            "tips": [
              "健康检查要同时看状态码和业务字段，避免 200 但实际不可用。",
              "不要把数据库密码、版本号等敏感信息放进健康检查响应。",
              "容器编排的 healthcheck 应使用同一个 `/health` 契约。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "backup-command",
            "title": "10.7 数据库备份命令",
            "description": "生成 docker exec + pg_dump 备份命令，处理容器名、数据库名和输出路径。",
            "code": "def backup_command(container: str, database: str) -> list[str]:\n    # TODO: docker exec <container> pg_dump -U postgres -d <database> -f /tmp/backup.sql\n    pass\n",
            "grader": "from lesson import backup_command\n\n\ndef test_builds_pg_dump_command():\n    assert backup_command(\"db\", \"app\") == [\n        \"docker\",\n        \"exec\",\n        \"db\",\n        \"pg_dump\",\n        \"-U\",\n        \"postgres\",\n        \"-d\",\n        \"app\",\n        \"-f\",\n        \"/tmp/backup.sql\",\n    ]\n",
            "tips": [
              "用参数列表而不是拼 shell 字符串，避免空格和注入问题。",
              "备份文件先写容器内 `/tmp`，再用 `docker cp` 拷出或挂载卷。",
              "生产备份要加密、校验恢复，并设置保留周期。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "container-limits",
            "title": "10.8 容器资源限制",
            "description": "生成 docker run 的资源限制参数：内存、CPU、PID 上限与权限收敛。",
            "code": "def run_args(memory_mb: int, cpus: float) -> list[str]:\n    # TODO: 校验正数；--memory、--cpus、--pids-limit、--cap-drop=ALL\n    pass\n",
            "grader": "from lesson import run_args\n\n\ndef test_sets_memory_and_cpu():\n    args = run_args(512, 1.0)\n    assert args[args.index(\"--memory\") + 1] == \"512m\"\n    assert args[args.index(\"--cpus\") + 1] == \"1.0\"\n\n\ndef test_drops_capabilities():\n    assert \"--cap-drop=ALL\" in run_args(256, 0.5)\n\n\ndef test_rejects_zero_resources():\n    import pytest\n\n    with pytest.raises(ValueError):\n        run_args(0, 1)\n",
            "tips": [
              "内存单位写 `512m`，不要只写数字；Docker 默认单位是字节。",
              "`--pids-limit` 能限制 fork 炸弹和进程泄漏。",
              "普通 Web 服务不需要额外 Linux capabilities，直接 `--cap-drop=ALL`。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "deploy-checklist",
            "title": "10.9 上线前配置检查",
            "description": "检查生产环境是否缺少数据库、密钥和监控配置，并返回可读的缺失清单。",
            "code": "REQUIRED = (\"DATABASE_URL\", \"SECRET_KEY\", \"SENTRY_DSN\")\n\n\ndef missing_env(env: dict[str, str]) -> list[str]:\n    # TODO: 返回缺失或空值的 key，保持 REQUIRED 顺序\n    pass\n\n\ndef deployment_ready(env: dict[str, str]) -> bool:\n    # TODO: 没有缺失项才就绪\n    pass\n",
            "grader": "from lesson import deployment_ready, missing_env\n\n\ndef test_lists_missing_keys_in_order():\n    assert missing_env({\"DATABASE_URL\": \"x\"}) == [\"SECRET_KEY\", \"SENTRY_DSN\"]\n\n\ndef test_ready_when_all_present():\n    env = {\"DATABASE_URL\": \"x\", \"SECRET_KEY\": \"y\", \"SENTRY_DSN\": \"z\"}\n    assert deployment_ready(env) is True\n",
            "tips": [
              "必填项列表放在模块常量里，部署脚本和测试共用同一口径。",
              "空字符串和未设置应视为同类问题，避免把空密钥带上线。",
              "真实上线还应检查数据库迁移、备份和回滚开关。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "blue-green-rollback",
            "title": "10.10 蓝绿发布与回滚",
            "description": "实现蓝绿槽位切换与历史回滚，保证发布失败时能回到上一个稳定版本。",
            "code": "def next_slot(active: str) -> str:\n    # TODO: blue -> green，green -> blue，其它抛 ValueError\n    pass\n\n\ndef rollback(history: list[str]) -> str | None:\n    # TODO: 至少两个版本才返回倒数第二个，否则 None\n    pass\n",
            "grader": "import pytest\nfrom lesson import next_slot, rollback\n\n\ndef test_switches_slots():\n    assert next_slot(\"blue\") == \"green\"\n    assert next_slot(\"green\") == \"blue\"\n\n\ndef test_unknown_slot_rejected():\n    with pytest.raises(ValueError):\n        next_slot(\"red\")\n\n\ndef test_rolls_back_to_previous():\n    assert rollback([\"v1\", \"v2\"]) == \"v1\"\n",
            "tips": [
              "蓝绿发布同时保留两个环境，切换流量比原地替换更容易回滚。",
              "回滚目标应来自已验证的历史版本，不要回滚到任意字符串。",
              "真实发布还要做数据库迁移兼容，避免回滚后 schema 不匹配。"
            ]
          }
        ]
      },
      {
        "key": "python-ci",
        "title": "CI 与质量",
        "description": "让每次提交都自动跑测试、lint、类型检查和覆盖率门禁，并生成可追溯的构建产物与发布摘要。属于进阶选修，不计入当前 30 节就业证书。",
        "lessons": [
          {
            "runtime": "pytest",
            "optional": true,
            "key": "ci-workflow",
            "title": "11.1 第一个 GitHub Actions",
            "description": "生成 push / pull_request 触发的测试工作流：检出代码、安装 Python、缓存 pip、运行 pytest。",
            "code": "def render_workflow() -> str:\n    # TODO: actions/checkout@v4、setup-python@v5、pip cache、pytest\n    return \"\"\n",
            "grader": "from lesson import render_workflow\n\n\ndef test_triggers_on_push_and_pr():\n    text = render_workflow()\n    assert \"push:\" in text\n    assert \"pull_request:\" in text\n\n\ndef test_installs_python_and_runs_pytest():\n    text = render_workflow()\n    assert \"actions/checkout@v4\" in text\n    assert \"actions/setup-python@v5\" in text\n    assert \"pytest -q\" in text\n",
            "tips": [
              "CI 至少覆盖 push 和 pull_request，合并前才能看到结果。",
              "`setup-python` 的 `cache: pip` 能复用依赖下载缓存。",
              "先跑最快的测试，再跑构建和部署，反馈越早越便宜。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "ci-matrix",
            "title": "11.2 测试矩阵",
            "description": "用 matrix 同时测试 Python 3.11、3.12、3.13，避免只兼容当前解释器。",
            "code": "def render_matrix() -> str:\n    # TODO: strategy.matrix.python-version 三个版本\n    return \"\"\n",
            "grader": "from lesson import render_matrix\n\n\ndef test_lists_three_python_versions():\n    text = render_matrix()\n    assert '\"3.11\"' in text\n    assert '\"3.12\"' in text\n    assert '\"3.13\"' in text\n\n\ndef test_uses_matrix_variable():\n    assert \"matrix.python-version\" in render_matrix()\n",
            "tips": [
              "矩阵会为每个版本创建独立 job，失败时能看出具体版本。",
              "依赖有最低版本要求时，矩阵下限要覆盖你承诺支持的版本。",
              "矩阵数量越多越慢，按项目实际支持范围选择。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "cache-key",
            "title": "11.3 依赖缓存键",
            "description": "用锁文件内容生成稳定缓存键：同一锁文件命中同一键，内容变化自动失效。",
            "code": "import hashlib\n\n\ndef cache_key(lock_text: str) -> str:\n    # TODO: sha256 前 12 位，加 py- 前缀\n    pass\n",
            "grader": "from lesson import cache_key\n\n\ndef test_is_stable_for_same_lockfile():\n    assert cache_key(\"fastapi==0.115\") == cache_key(\"fastapi==0.115\")\n\n\ndef test_changes_when_lockfile_changes():\n    assert cache_key(\"fastapi==0.115\") != cache_key(\"fastapi==0.116\")\n\n\ndef test_has_prefix():\n    assert cache_key(\"x\").startswith(\"py-\")\n",
            "tips": [
              "缓存键应基于锁文件，而不是手写版本号，才能自动失效。",
              "SHA-256 前 12 位足够区分依赖组合，也方便阅读。",
              "缓存键不要包含分支名，否则每个分支都重新下载依赖。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "quality-gate",
            "title": "11.4 质量门禁",
            "description": "把测试失败、lint 错误和类型错误汇总成门禁结果，任一失败就阻止合并。",
            "code": "def failed_stages(results: dict[str, int]) -> list[str]:\n    # TODO: 按 tests、lint、types 顺序返回值为正数的阶段\n    pass\n\n\ndef quality_gate(results: dict[str, int]) -> bool:\n    # TODO: 没有任何失败阶段才通过\n    pass\n",
            "grader": "from lesson import failed_stages, quality_gate\n\n\ndef test_lists_failed_stages_in_order():\n    assert failed_stages({\"tests\": 0, \"lint\": 2, \"types\": 1}) == [\"lint\", \"types\"]\n\n\ndef test_gate_passes_when_clean():\n    assert quality_gate({\"tests\": 0, \"lint\": 0, \"types\": 0}) is True\n\n\ndef test_gate_fails_on_any_problem():\n    assert quality_gate({\"tests\": 1, \"lint\": 0, \"types\": 0}) is False\n",
            "tips": [
              "门禁顺序固定，报告和 UI 才能稳定展示。",
              "缺失字段按 0 处理，但生产上应要求显式上报每个阶段。",
              "质量门禁应和本地命令一致，避免“本地过、CI 不过”。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "coverage-gate",
            "title": "11.5 覆盖率门禁",
            "description": "校验覆盖率在 0–100 之间，并按阈值返回通过状态与提示。",
            "code": "def coverage_ok(percent: float, threshold: float) -> bool:\n    # TODO: 校验范围，percent >= threshold 才通过\n    pass\n\n\ndef coverage_message(percent: float, threshold: float) -> str:\n    # TODO: 返回 \"coverage 82.0% >= 80.0%\" 或失败提示\n    pass\n",
            "grader": "import pytest\nfrom lesson import coverage_message, coverage_ok\n\n\ndef test_passes_at_threshold():\n    assert coverage_ok(80, 80) is True\n\n\ndef test_fails_below_threshold():\n    assert coverage_ok(79.9, 80) is False\n\n\ndef test_rejects_out_of_range():\n    with pytest.raises(ValueError):\n        coverage_ok(101, 80)\n\n\ndef test_message_is_readable():\n    assert coverage_message(82, 80) == \"coverage 82.0% passed (threshold 80.0%)\"\n",
            "tips": [
              "覆盖率阈值是团队契约，不是越高越好；先覆盖关键路径。",
              "行覆盖率会漏掉分支，重要模块应同时看分支覆盖率。",
              "门禁失败时输出实际值和阈值，方便定位。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "artifact-name",
            "title": "11.6 构建产物命名",
            "description": "把分支名清洗成安全的 artifact 名称，处理斜杠、空格、大小写和超长分支。",
            "code": "import re\n\n\ndef artifact_name(branch: str) -> str:\n    # TODO: 转小写，非字母数字替换为 -，合并连续 -，去首尾 -\n    # 空结果返回 unknown，最长 40\n    pass\n",
            "grader": "from lesson import artifact_name\n\n\ndef test_cleans_feature_branch():\n    assert artifact_name(\"feature/Login Page\") == \"feature-login-page\"\n\n\ndef test_handles_empty_branch():\n    assert artifact_name(\"///\") == \"unknown\"\n\n\ndef test_truncates_long_branch():\n    assert len(artifact_name(\"a\" * 100)) == 40\n",
            "tips": [
              "artifact 名称通常只能包含字母、数字、短横线和下划线。",
              "先替换再合并连续分隔符，顺序反了会留下双横线。",
              "截断前保留可读前缀，避免所有长分支都变成同一串。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "semver-bump",
            "title": "11.7 语义化版本",
            "description": "校验 X.Y.Z 版本并递增 patch，拒绝两位以上前导零和预发布后缀。",
            "code": "import re\n\n\ndef is_semver(version: str) -> bool:\n    # TODO: 只接受 1.2.3 形式，每段非负整数且无前导零\n    pass\n\n\ndef bump_patch(version: str) -> str:\n    # TODO: 校验后 patch + 1\n    pass\n",
            "grader": "import pytest\nfrom lesson import bump_patch, is_semver\n\n\ndef test_accepts_semver():\n    assert is_semver(\"1.2.3\") is True\n    assert is_semver(\"0.0.0\") is True\n\n\ndef test_rejects_invalid_semver():\n    assert is_semver(\"1.2\") is False\n    assert is_semver(\"01.2.3\") is False\n\n\ndef test_bumps_patch():\n    assert bump_patch(\"1.2.9\") == \"1.2.10\"\n\n\ndef test_bump_rejects_invalid():\n    with pytest.raises(ValueError):\n        bump_patch(\"1.2\")\n",
            "tips": [
              "语义化版本的核心是 major/minor/patch 各自表达兼容性。",
              "前导零在 semver 中非法，正则要显式排除。",
              "真实项目还要处理预发布版本 `1.2.3-rc.1`，本课先聚焦稳定版。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "changelog-group",
            "title": "11.8 变更日志分组",
            "description": "按 Conventional Commits 前缀把提交分成 features、fixes、docs 三组。",
            "code": "def group_commits(messages: list[str]) -> dict[str, list[str]]:\n    # TODO: feat / fix / docs 分组，保留原始消息，未知前缀忽略\n    pass\n",
            "grader": "from lesson import group_commits\n\n\ndef test_groups_conventional_commits():\n    groups = group_commits([\"feat: add api\", \"fix: handle 404\", \"docs: update readme\"])\n    assert groups == {\n        \"features\": [\"feat: add api\"],\n        \"fixes\": [\"fix: handle 404\"],\n        \"docs\": [\"docs: update readme\"],\n    }\n\n\ndef test_ignores_unknown_prefixes():\n    assert group_commits([\"chore: bump\", \"random\"])[\"features\"] == []\n",
            "tips": [
              "按第一个冒号切分，提交正文里的冒号不会影响分组。",
              "未知前缀先忽略，避免把 merge commit 当成功能。",
              "变更日志应面向用户，不是简单罗列所有 commit。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "deploy-gate",
            "title": "11.9 发布门禁",
            "description": "只有测试通过、覆盖率达标且没有高危漏洞时才允许部署。",
            "code": "def can_deploy(report: dict) -> bool:\n    # TODO: tests == \"passed\"，coverage >= 80，high_vulnerabilities == 0\n    pass\n",
            "grader": "from lesson import can_deploy\n\n\ndef test_allows_clean_report():\n    assert can_deploy({\"tests\": \"passed\", \"coverage\": 85, \"high_vulnerabilities\": 0}) is True\n\n\ndef test_blocks_failed_tests():\n    assert can_deploy({\"tests\": \"failed\", \"coverage\": 90, \"high_vulnerabilities\": 0}) is False\n\n\ndef test_blocks_low_coverage():\n    assert can_deploy({\"tests\": \"passed\", \"coverage\": 79, \"high_vulnerabilities\": 0}) is False\n\n\ndef test_blocks_high_vulnerabilities():\n    assert can_deploy({\"tests\": \"passed\", \"coverage\": 90, \"high_vulnerabilities\": 1}) is False\n",
            "tips": [
              "发布门禁要同时看测试、覆盖率和安全，不能只看一项。",
              "缺失字段按最保守的值处理，避免报告不完整时误放行。",
              "高危漏洞应阻断发布，中低危可以记录后分批修复。"
            ]
          },
          {
            "runtime": "pytest",
            "optional": true,
            "key": "pipeline-summary",
            "title": "11.10 流水线摘要",
            "description": "把各阶段状态渲染成 Markdown 摘要，成功用 ✅、失败用 ❌、跳过用 ⏭️。",
            "code": "def render_summary(stages: list[dict]) -> str:\n    # TODO: 每行 \"- ✅ name\"；未知状态用 ⏭️\n    pass\n",
            "grader": "from lesson import render_summary\n\n\ndef test_renders_statuses():\n    summary = render_summary(\n        [\n            {\"name\": \"tests\", \"status\": \"passed\"},\n            {\"name\": \"deploy\", \"status\": \"failed\"},\n            {\"name\": \"e2e\", \"status\": \"skipped\"},\n        ]\n    )\n    assert summary == \"- ✅ tests\\n- ❌ deploy\\n- ⏭️ e2e\"\n",
            "tips": [
              "摘要要适合直接贴到 PR 评论，Markdown 列表最通用。",
              "未知状态按跳过处理，避免因为拼写错误显示成功。",
              "生产上还应附带耗时、失败日志链接和重跑入口。"
            ]
          }
        ]
      }
    ]
  },
  {
    "key": "java",
    "title": "Java 全栈实验室",
    "shortTitle": "Java 全栈",
    "description": "从 Java 基础、JUnit 5 到 Spring Boot + JPA + MySQL 项目实战，走通后端开发与测试。",
    "route": "/java",
    "language": "java",
    "runtime": "junit",
    "status": "live",
    "plannedLessons": 40,
    "accent": "#b08cff",
    "icon": "java",
    "highlights": [
      "40 节核心课",
      "Java 21 + JUnit 5 + Mockito",
      "Spring Boot + JPA 实战 10 节",
      "MySQL Capstone 项目"
    ],
    "modules": [
      "Java 基础",
      "JUnit 5 测试",
      "集合与泛型",
      "面向对象进阶",
      "函数式与常用类",
      "JUnit 5 进阶",
      "Spring Boot 与 JPA 实战"
    ],
    "certificateTitle": "Java 后端证书",
    "examKey": "java",
    "chapters": [
      {
        "key": "java-basics",
        "title": "Java 基础",
        "description": "从类、方法、条件、循环到数组与异常，先运行示例看输出，再用 JUnit 5 验证每一步。",
        "lessons": [
          {
            "key": "hello",
            "title": "第一个 Java 类",
            "description": "实现 greet 方法，理解 public class、static 方法与字符串拼接。",
            "code": "public class Lesson {\n    public static String greet(String name) {\n        // TODO: 空值或空白返回 \"Hello, friend!\"，其余去掉首尾空格\n        return \"\";\n    }\n}\n",
            "tips": [
              "Java 的字符串比较用 equals，不要用 ==。",
              "先处理 null 和空白，再拼接正常姓名。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void greetsByName() {\n        assertEquals(\"Hello, Ada!\", Lesson.greet(\"Ada\"));\n    }\n\n    @Test\n    void trimsInput() {\n        assertEquals(\"Hello, Lin!\", Lesson.greet(\"  Lin  \"));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"greet(\\\"Ada\\\") = \" + Lesson.greet(\"Ada\"));\n        System.out.println(\"greet(\\\"  Lin  \\\") = \" + Lesson.greet(\"  Lin  \"));\n        System.out.println(\"greet(null) = \" + Lesson.greet(null));\n    }\n}\n"
          },
          {
            "key": "variables",
            "title": "变量与分支",
            "description": "用 int 参数和 if/else 实现分数等级，覆盖 90、60 两个边界。",
            "code": "public class Lesson {\n    public static String describeScore(int score) {\n        // TODO: 90 分及以上“优秀”，60 分及以上“及格”，其余“不及格”\n        return \"\";\n    }\n}\n",
            "tips": [
              "边界值优先写测试：90、89、60、59。",
              "if 从上到下短路，顺序决定结果。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void excellentAtNinety() {\n        assertEquals(\"优秀\", Lesson.describeScore(90));\n    }\n\n    @Test\n    void passAtSixty() {\n        assertEquals(\"及格\", Lesson.describeScore(60));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"describeScore(90) = \" + Lesson.describeScore(90));\n        System.out.println(\"describeScore(75) = \" + Lesson.describeScore(75));\n        System.out.println(\"describeScore(59) = \" + Lesson.describeScore(59));\n    }\n}\n"
          },
          {
            "key": "conditionals",
            "title": "条件判断与最大值",
            "description": "实现 maxOfThree，练习布尔表达式和方法返回值。",
            "code": "public class Lesson {\n    public static int maxOfThree(int a, int b, int c) {\n        // TODO: 返回三个整数中的最大值\n        return 0;\n    }\n}\n",
            "tips": [
              "可以先用两个数比较，再和第三个数比较。",
              "考虑三个数相等、负数等情况。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void findsLargest() {\n        assertEquals(9, Lesson.maxOfThree(3, 9, 5));\n    }\n\n    @Test\n    void keepsNegativeLargest() {\n        assertEquals(-1, Lesson.maxOfThree(-8, -1, -3));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"maxOfThree(3, 9, 5) = \" + Lesson.maxOfThree(3, 9, 5));\n        System.out.println(\"maxOfThree(-8, -1, -3) = \" + Lesson.maxOfThree(-8, -1, -3));\n    }\n}\n"
          },
          {
            "key": "loops",
            "title": "循环与累加",
            "description": "用 for 循环实现 sumTo，理解循环边界和非正数输入。",
            "code": "public class Lesson {\n    public static int sumTo(int n) {\n        // TODO: 返回 1 + 2 + ... + n；n <= 0 时返回 0\n        return 0;\n    }\n}\n",
            "tips": [
              "先写 n=0 和 n=1 的测试，再写一般情况。",
              "循环条件用 i <= n，避免少加最后一项。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void sumsPositiveRange() {\n        assertEquals(15, Lesson.sumTo(5));\n    }\n\n    @Test\n    void returnsZeroForNonPositive() {\n        assertEquals(0, Lesson.sumTo(0));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"sumTo(5) = \" + Lesson.sumTo(5));\n        System.out.println(\"sumTo(0) = \" + Lesson.sumTo(0));\n    }\n}\n"
          },
          {
            "key": "arrays",
            "title": "数组与空值",
            "description": "计算 int 数组平均值；空数组和 null 都返回 0。",
            "code": "public class Lesson {\n    public static double average(int[] values) {\n        // TODO: null 或空数组返回 0；否则返回平均值\n        return 0;\n    }\n}\n",
            "tips": [
              "先判空再访问 length，避免 NullPointerException。",
              "整数相除会截断，转成 double 再除。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void averagesValues() {\n        assertEquals(3.0, Lesson.average(new int[] { 1, 2, 3, 6 }));\n    }\n\n    @Test\n    void emptyArrayIsZero() {\n        assertEquals(0.0, Lesson.average(new int[] {}));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"average([1, 2, 3, 6]) = \" + Lesson.average(new int[] { 1, 2, 3, 6 }));\n        System.out.println(\"average([]) = \" + Lesson.average(new int[] {}));\n        System.out.println(\"average(null) = \" + Lesson.average(null));\n    }\n}\n"
          },
          {
            "key": "methods",
            "title": "方法拆分与素数",
            "description": "把判断逻辑封装成 isPrime，练习提前返回。",
            "code": "public class Lesson {\n    public static boolean isPrime(int n) {\n        // TODO: 小于 2 不是素数；否则检查 2 到 sqrt(n)\n        return false;\n    }\n}\n",
            "tips": [
              "1 不是素数，2 是最小的素数。",
              "循环到 i * i <= n 就够了。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.assertFalse;\nimport static org.junit.jupiter.api.Assertions.assertTrue;\n\npublic class LessonTest {\n    @Test\n    void recognizesPrimes() {\n        assertTrue(Lesson.isPrime(2));\n        assertTrue(Lesson.isPrime(13));\n    }\n\n    @Test\n    void rejectsCompositesAndOne() {\n        assertFalse(Lesson.isPrime(1));\n        assertFalse(Lesson.isPrime(9));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"isPrime(2) = \" + Lesson.isPrime(2));\n        System.out.println(\"isPrime(13) = \" + Lesson.isPrime(13));\n        System.out.println(\"isPrime(9) = \" + Lesson.isPrime(9));\n    }\n}\n"
          },
          {
            "key": "classes",
            "title": "类、字段与构造器",
            "description": "补全 User 类并实现 describeUser，理解对象字段与 getter。",
            "code": "public class Lesson {\n    public static class User {\n        private final String name;\n        private final int age;\n\n        public User(String name, int age) {\n            // TODO: 保存 name 与 age\n            this.name = \"\";\n            this.age = 0;\n        }\n\n        public String getName() {\n            return name;\n        }\n\n        public int getAge() {\n            return age;\n        }\n    }\n\n    public static String describeUser(User user) {\n        // TODO: 返回 \"name (age)\"\n        return \"\";\n    }\n}\n",
            "tips": [
              "final 字段必须在构造器中赋值。",
              "嵌套类用 Lesson.User 访问。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void storesFields() {\n        Lesson.User user = new Lesson.User(\"Ada\", 36);\n        assertEquals(\"Ada\", user.getName());\n        assertEquals(36, user.getAge());\n    }\n\n    @Test\n    void describesUser() {\n        assertEquals(\"Lin (28)\", Lesson.describeUser(new Lesson.User(\"Lin\", 28)));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        Lesson.User user = new Lesson.User(\"Ada\", 36);\n        System.out.println(\"user.getName() = \" + user.getName());\n        System.out.println(\"user.getAge() = \" + user.getAge());\n        System.out.println(\"describeUser(user) = \" + Lesson.describeUser(user));\n    }\n}\n"
          },
          {
            "key": "exceptions",
            "title": "异常处理",
            "description": "把字符串转成整数，解析失败或 null 时安全返回 0。",
            "code": "public class Lesson {\n    public static int parseIntOrZero(String raw) {\n        // TODO: null、空白或非数字都返回 0\n        return 0;\n    }\n}\n",
            "tips": [
              "NumberFormatException 是 RuntimeException。",
              "catch 后返回兜底值，不让异常穿透。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void parsesNumber() {\n        assertEquals(42, Lesson.parseIntOrZero(\"42\"));\n    }\n\n    @Test\n    void returnsZeroForBadInput() {\n        assertEquals(0, Lesson.parseIntOrZero(\"abc\"));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"parseIntOrZero(\\\"42\\\") = \" + Lesson.parseIntOrZero(\"42\"));\n        System.out.println(\"parseIntOrZero(\\\"abc\\\") = \" + Lesson.parseIntOrZero(\"abc\"));\n        System.out.println(\"parseIntOrZero(null) = \" + Lesson.parseIntOrZero(null));\n    }\n}\n"
          }
        ]
      },
      {
        "key": "java-junit",
        "title": "JUnit 5 测试",
        "description": "先运行示例理解断言 API，再用真实 JUnit 5 写断言、参数化测试和异常测试。",
        "lessons": [
          {
            "key": "first-test",
            "title": "第一个 JUnit 测试",
            "description": "实现 Calculator.add，让可见 JUnit 测试从红变绿。",
            "code": "public class Calculator {\n    public static int add(int a, int b) {\n        // TODO: 返回两个整数之和\n        return 0;\n    }\n}\n",
            "entry": "Calculator.java",
            "tips": [
              "JUnit 5 测试类通常以 Test 结尾。",
              "@Test 标记测试方法，断言用 Assertions。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void addsTwoNumbers() {\n        assertEquals(5, Calculator.add(2, 3));\n    }\n\n    @Test\n    void addsNegativeNumbers() {\n        assertEquals(-4, Calculator.add(-1, -3));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"Calculator.add(2, 3) = \" + Calculator.add(2, 3));\n        System.out.println(\"Calculator.add(-1, -3) = \" + Calculator.add(-1, -3));\n    }\n}\n"
          },
          {
            "key": "assertions",
            "title": "断言与边界",
            "description": "实现 classify，用 assertEquals 覆盖 null、零、正数和负数。",
            "code": "public class Lesson {\n    public static String classify(Integer value) {\n        // TODO: null -> \"null\"，0 -> \"zero\"，正数 -> \"positive\"，负数 -> \"negative\"\n        return \"\";\n    }\n}\n",
            "tips": [
              "Integer 是对象，可能为 null。",
              "== 0 会自动拆箱，但前面已经排除了 null。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void classifiesNullAndZero() {\n        assertEquals(\"null\", Lesson.classify(null));\n        assertEquals(\"zero\", Lesson.classify(0));\n    }\n\n    @Test\n    void classifiesSigns() {\n        assertEquals(\"positive\", Lesson.classify(8));\n        assertEquals(\"negative\", Lesson.classify(-8));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"classify(null) = \" + Lesson.classify(null));\n        System.out.println(\"classify(0) = \" + Lesson.classify(0));\n        System.out.println(\"classify(8) = \" + Lesson.classify(8));\n    }\n}\n"
          },
          {
            "key": "parameterized",
            "title": "参数化测试",
            "description": "实现 isEven，用 @ParameterizedTest 一次覆盖多组输入。",
            "code": "public class Lesson {\n    public static boolean isEven(int value) {\n        // TODO: 判断整数是否为偶数\n        return false;\n    }\n}\n",
            "tips": [
              "参数化测试适合同一逻辑的多组输入。",
              "负数的 % 结果可能为负，但 == 0 仍然可靠。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport org.junit.jupiter.params.ParameterizedTest;\nimport org.junit.jupiter.params.provider.ValueSource;\nimport static org.junit.jupiter.api.Assertions.assertFalse;\nimport static org.junit.jupiter.api.Assertions.assertTrue;\n\npublic class LessonTest {\n    @ParameterizedTest\n    @ValueSource(ints = { 2, 4, 10, -6 })\n    void evenNumbers(int value) {\n        assertTrue(Lesson.isEven(value));\n    }\n\n    @Test\n    void oddNumber() {\n        assertFalse(Lesson.isEven(7));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        for (int value : new int[] { 2, 3, 4, 7 }) {\n            System.out.println(\"isEven(\" + value + \") = \" + Lesson.isEven(value));\n        }\n    }\n}\n"
          },
          {
            "key": "exception-test",
            "title": "异常测试",
            "description": "实现 requirePositive，用 assertThrows 验证非法参数会抛异常。",
            "code": "public class Lesson {\n    public static int requirePositive(int value) {\n        // TODO: value <= 0 时抛出 IllegalArgumentException(\"value must be positive\")\n        return value;\n    }\n}\n",
            "tips": [
              "assertThrows 返回异常对象，可以继续断言 message。",
              "异常消息是接口的一部分，测试要固定它。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\nimport static org.junit.jupiter.api.Assertions.assertThrows;\n\npublic class LessonTest {\n    @Test\n    void returnsPositiveValue() {\n        assertEquals(3, Lesson.requirePositive(3));\n    }\n\n    @Test\n    void rejectsZero() {\n        IllegalArgumentException error =\n            assertThrows(IllegalArgumentException.class, () -> Lesson.requirePositive(0));\n        assertEquals(\"value must be positive\", error.getMessage());\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"requirePositive(3) = \" + Lesson.requirePositive(3));\n        try {\n            Lesson.requirePositive(0);\n        } catch (IllegalArgumentException error) {\n            System.out.println(\"requirePositive(0) threw: \" + error.getMessage());\n        }\n    }\n}\n"
          }
        ]
      },
      {
        "key": "java-collections",
        "title": "集合与泛型",
        "description": "用 List、Map、Set 与泛型处理一组数据，先运行示例看结果，再用测试验证边界。",
        "lessons": [
          {
            "key": "list",
            "title": "List 与过滤",
            "description": "从整数列表中筛出偶数，练习 List、ArrayList 与 null 边界。",
            "code": "import java.util.ArrayList;\nimport java.util.List;\n\npublic class Lesson {\n    public static List<Integer> evens(List<Integer> values) {\n        // TODO: 返回所有偶数；null 列表返回空列表，忽略 null 元素\n        return new ArrayList<>();\n    }\n}\n",
            "tips": [
              "先处理 null 列表，再遍历。",
              "不要修改入参，返回一个新列表。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport java.util.Arrays;\nimport java.util.List;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void keepsEvenNumbers() {\n        assertEquals(List.of(2, 4), Lesson.evens(Arrays.asList(1, 2, 3, 4)));\n    }\n\n    @Test\n    void nullListIsEmpty() {\n        assertEquals(List.of(), Lesson.evens(null));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"evens([1, 2, 3, 4]) = \" + Lesson.evens(java.util.Arrays.asList(1, 2, 3, 4)));\n        System.out.println(\"evens(null) = \" + Lesson.evens(null));\n    }\n}\n"
          },
          {
            "key": "map",
            "title": "Map 与计数",
            "description": "统计单词出现次数，练习 HashMap、getOrDefault 与大小写归一化。",
            "code": "import java.util.HashMap;\nimport java.util.List;\nimport java.util.Map;\n\npublic class Lesson {\n    public static Map<String, Integer> wordCount(List<String> words) {\n        // TODO: 忽略 null/空白，去首尾空格并转小写后计数\n        return new HashMap<>();\n    }\n}\n",
            "tips": [
              "getOrDefault 可以避免先判断 key 是否存在。",
              "归一化放在计数之前，避免 Java/java 被当成两个词。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport java.util.Arrays;\nimport java.util.Map;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void countsIgnoringCase() {\n        Map<String, Integer> result = Lesson.wordCount(Arrays.asList(\"Java\", \"java\", \"JUnit\"));\n        assertEquals(2, result.get(\"java\"));\n        assertEquals(1, result.get(\"junit\"));\n        assertEquals(2, result.size());\n    }\n\n    @Test\n    void nullListIsEmpty() {\n        assertEquals(Map.of(), Lesson.wordCount(null));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"wordCount([Java, java, JUnit]) = \" + Lesson.wordCount(java.util.Arrays.asList(\"Java\", \"java\", \"JUnit\")));\n    }\n}\n"
          },
          {
            "key": "set",
            "title": "Set 与去重排序",
            "description": "用 TreeSet 去重并排序，理解集合与 List 的区别。",
            "code": "import java.util.ArrayList;\nimport java.util.List;\nimport java.util.TreeSet;\n\npublic class Lesson {\n    public static List<Integer> uniqueSorted(int[] values) {\n        // TODO: 去重并按升序返回；null 数组返回空列表\n        return new ArrayList<>();\n    }\n}\n",
            "tips": [
              "TreeSet 自动去重并按自然顺序排序。",
              "返回 List 便于前端或测试按顺序断言。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport java.util.List;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void removesDuplicatesAndSorts() {\n        assertEquals(List.of(1, 2, 5), Lesson.uniqueSorted(new int[] { 5, 2, 2, 1 }));\n    }\n\n    @Test\n    void nullArrayIsEmpty() {\n        assertEquals(List.of(), Lesson.uniqueSorted(null));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"uniqueSorted([5, 2, 2, 1]) = \" + Lesson.uniqueSorted(new int[] { 5, 2, 2, 1 }));\n        System.out.println(\"uniqueSorted(null) = \" + Lesson.uniqueSorted(null));\n    }\n}\n"
          },
          {
            "key": "generics",
            "title": "泛型方法",
            "description": "实现泛型 firstOrNull，理解类型参数与空列表返回值。",
            "code": "import java.util.List;\n\npublic class Lesson {\n    public static <T> T firstOrNull(List<T> values) {\n        // TODO: 列表为空或 null 时返回 null，否则返回第一个元素\n        return null;\n    }\n}\n",
            "tips": [
              "<T> 声明类型参数，调用时由编译器推断。",
              "泛型方法不需要强制类型转换。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport java.util.List;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\nimport static org.junit.jupiter.api.Assertions.assertNull;\n\npublic class LessonTest {\n    @Test\n    void returnsFirstString() {\n        assertEquals(\"Ada\", Lesson.firstOrNull(List.of(\"Ada\", \"Lin\")));\n    }\n\n    @Test\n    void emptyListReturnsNull() {\n        assertNull(Lesson.firstOrNull(List.of()));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"firstOrNull([Ada, Lin]) = \" + Lesson.firstOrNull(java.util.List.of(\"Ada\", \"Lin\")));\n        System.out.println(\"firstOrNull([]) = \" + Lesson.firstOrNull(java.util.List.of()));\n    }\n}\n"
          },
          {
            "key": "group-by-length",
            "title": "Map 分组",
            "description": "按单词长度分组，练习 computeIfAbsent 与 TreeMap 的稳定顺序。",
            "code": "import java.util.ArrayList;\nimport java.util.List;\nimport java.util.Map;\nimport java.util.TreeMap;\n\npublic class Lesson {\n    public static Map<Integer, List<String>> groupByLength(List<String> words) {\n        // TODO: 忽略 null/空白，按 trim 后的长度分组，保持字典序\n        return new TreeMap<>();\n    }\n}\n",
            "tips": [
              "computeIfAbsent 可以在 key 不存在时创建列表。",
              "TreeMap 让输出按长度升序，测试更稳定。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport java.util.Arrays;\nimport java.util.List;\nimport java.util.Map;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void groupsWordsByLength() {\n        Map<Integer, List<String>> result = Lesson.groupByLength(Arrays.asList(\"a\", \"bb\", \"cc\", \"\"));\n        assertEquals(List.of(\"a\"), result.get(1));\n        assertEquals(List.of(\"bb\", \"cc\"), result.get(2));\n        assertEquals(2, result.size());\n    }\n\n    @Test\n    void nullListIsEmpty() {\n        assertEquals(Map.of(), Lesson.groupByLength(null));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"groupByLength([a, bb, cc, \\\"\\\"]) = \" + Lesson.groupByLength(java.util.Arrays.asList(\"a\", \"bb\", \"cc\", \"\")));\n    }\n}\n"
          }
        ]
      },
      {
        "key": "java-oop",
        "title": "面向对象进阶",
        "description": "用继承、接口、多态、record 与 enum 组织可扩展的对象模型，先运行示例观察行为，再用测试验证扩展点。",
        "lessons": [
          {
            "key": "inheritance",
            "title": "继承与抽象类",
            "description": "让 Circle、Rectangle 继承 Shape，并通过抽象方法计算面积。",
            "code": "import java.util.List;\n\npublic class Lesson {\n    public static abstract class Shape {\n        public abstract double area();\n    }\n\n    public static class Circle extends Shape {\n        private final double radius;\n\n        public Circle(double radius) {\n            // TODO: 保存半径\n            this.radius = 0;\n        }\n\n        @Override\n        public double area() {\n            // TODO: π * r * r\n            return 0;\n        }\n    }\n\n    public static class Rectangle extends Shape {\n        private final double width;\n        private final double height;\n\n        public Rectangle(double width, double height) {\n            // TODO: 保存宽高\n            this.width = 0;\n            this.height = 0;\n        }\n\n        @Override\n        public double area() {\n            // TODO: 宽 * 高\n            return 0;\n        }\n    }\n\n    public static double totalArea(List<Shape> shapes) {\n        // TODO: 累加所有图形面积；null 列表或 null 元素跳过\n        return 0;\n    }\n}\n",
            "tips": [
              "抽象方法没有方法体，子类必须实现。",
              "totalArea 只依赖 Shape.area()，不需要判断具体子类。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport java.util.Arrays;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void calculatesCircleArea() {\n        assertEquals(Math.PI * 4, new Lesson.Circle(2).area(), 0.001);\n    }\n\n    @Test\n    void calculatesRectangleAndTotal() {\n        assertEquals(6.0, new Lesson.Rectangle(2, 3).area(), 0.001);\n        assertEquals(Math.PI + 6.0,\n            Lesson.totalArea(Arrays.asList(new Lesson.Circle(1), new Lesson.Rectangle(2, 3))),\n            0.001);\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        Lesson.Circle circle = new Lesson.Circle(2);\n        Lesson.Rectangle rectangle = new Lesson.Rectangle(2, 3);\n        System.out.println(\"circle.area() = \" + circle.area());\n        System.out.println(\"rectangle.area() = \" + rectangle.area());\n        System.out.println(\"totalArea(...) = \" + Lesson.totalArea(java.util.Arrays.asList(circle, rectangle)));\n    }\n}\n"
          },
          {
            "key": "interface",
            "title": "接口与折扣",
            "description": "用 Discount 接口统一折扣策略，并让 lambda 与实现类都能接入。",
            "code": "public class Lesson {\n    public interface Discount {\n        double apply(double price);\n    }\n\n    public static class PercentageDiscount implements Discount {\n        private final double percent;\n\n        public PercentageDiscount(double percent) {\n            // TODO: 保存折扣百分比\n            this.percent = 0;\n        }\n\n        @Override\n        public double apply(double price) {\n            // TODO: 返回打折后的价格\n            return 0;\n        }\n    }\n\n    public static double finalPrice(double price, Discount discount) {\n        // TODO: discount 为 null 时返回原价；结果保留两位小数\n        return 0;\n    }\n}\n",
            "tips": [
              "接口只描述能力，不关心具体实现。",
              "金额结果用四舍五入保留两位，避免浮点尾差。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void appliesPercentageDiscount() {\n        assertEquals(80.0, Lesson.finalPrice(100, new Lesson.PercentageDiscount(20)), 0.001);\n    }\n\n    @Test\n    void acceptsLambda() {\n        assertEquals(90.0, Lesson.finalPrice(100, price -> price - 10), 0.001);\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"finalPrice(100, 20%) = \" + Lesson.finalPrice(100, new Lesson.PercentageDiscount(20)));\n        System.out.println(\"finalPrice(100, lambda) = \" + Lesson.finalPrice(100, price -> price - 10));\n    }\n}\n"
          },
          {
            "key": "polymorphism",
            "title": "多态与接口列表",
            "description": "用 Animal 接口统一 Dog、Cat，体会同一调用在不同对象上的不同行为。",
            "code": "import java.util.List;\n\npublic class Lesson {\n    public interface Animal {\n        String speak();\n    }\n\n    public static class Dog implements Animal {\n        @Override\n        public String speak() {\n            // TODO: 返回 \"Woof\"\n            return \"\";\n        }\n    }\n\n    public static class Cat implements Animal {\n        @Override\n        public String speak() {\n            // TODO: 返回 \"Meow\"\n            return \"\";\n        }\n    }\n\n    public static String chorus(List<Animal> animals) {\n        // TODO: 用空格连接叫声；null 列表或 null 元素跳过\n        return \"\";\n    }\n}\n",
            "tips": [
              "父接口引用可以指向任意实现类。",
              "StringBuilder 适合在循环中拼接字符串。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport java.util.Arrays;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void joinsDifferentAnimals() {\n        assertEquals(\"Woof Meow\", Lesson.chorus(Arrays.asList(new Lesson.Dog(), new Lesson.Cat())));\n    }\n\n    @Test\n    void nullListIsEmpty() {\n        assertEquals(\"\", Lesson.chorus(null));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"chorus([Dog, Cat]) = \" + Lesson.chorus(java.util.Arrays.asList(new Lesson.Dog(), new Lesson.Cat())));\n    }\n}\n"
          },
          {
            "key": "records-enums",
            "title": "Record 与 Enum",
            "description": "用 record 表达不可变区间，用 enum 表达有限方向与转向规则。",
            "code": "public class Lesson {\n    public record Range(int start, int end) {\n        public Range {\n            if (start > end) throw new IllegalArgumentException(\"start must be <= end\");\n        }\n\n        public int length() {\n            // TODO: end - start\n            return 0;\n        }\n\n        public boolean contains(int value) {\n            // TODO: 判断 value 是否在闭区间内\n            return false;\n        }\n    }\n\n    public enum Direction {\n        NORTH, EAST, SOUTH, WEST;\n\n        public Direction turnRight() {\n            // TODO: 顺时针转 90 度\n            return null;\n        }\n    }\n}\n",
            "tips": [
              "record 自动生成构造器、getter、equals 与 hashCode。",
              "enum 的 switch 覆盖所有常量时不需要 default。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\nimport static org.junit.jupiter.api.Assertions.assertFalse;\nimport static org.junit.jupiter.api.Assertions.assertThrows;\nimport static org.junit.jupiter.api.Assertions.assertTrue;\n\npublic class LessonTest {\n    @Test\n    void rangeLengthAndContains() {\n        Lesson.Range range = new Lesson.Range(2, 5);\n        assertEquals(3, range.length());\n        assertTrue(range.contains(2));\n        assertTrue(range.contains(5));\n        assertFalse(range.contains(6));\n    }\n\n    @Test\n    void invalidRangeThrows() {\n        assertThrows(IllegalArgumentException.class, () -> new Lesson.Range(5, 2));\n    }\n\n    @Test\n    void turnsRight() {\n        assertEquals(Lesson.Direction.EAST, Lesson.Direction.NORTH.turnRight());\n        assertEquals(Lesson.Direction.NORTH, Lesson.Direction.WEST.turnRight());\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        Lesson.Range range = new Lesson.Range(2, 5);\n        System.out.println(\"range.length() = \" + range.length());\n        System.out.println(\"range.contains(2) = \" + range.contains(2));\n        System.out.println(\"range.contains(6) = \" + range.contains(6));\n        System.out.println(\"NORTH.turnRight() = \" + Lesson.Direction.NORTH.turnRight());\n    }\n}\n"
          }
        ]
      },
      {
        "key": "java-functional",
        "title": "函数式与常用类",
        "description": "用 lambda、Stream、Optional 与 java.time 写出更简洁的 Java 21 代码，先运行示例看输出，再用测试覆盖边界。",
        "lessons": [
          {
            "key": "lambda",
            "title": "Lambda 与函数式接口",
            "description": "定义 StringRule，让 lambda、方法引用都成为可替换的字符串规则。",
            "code": "import java.util.ArrayList;\nimport java.util.List;\n\npublic class Lesson {\n    @FunctionalInterface\n    public interface StringRule {\n        String apply(String value);\n    }\n\n    public static List<String> transform(List<String> values, StringRule rule) {\n        // TODO: null 列表或 null rule 返回空列表；null 元素跳过\n        return new ArrayList<>();\n    }\n}\n",
            "tips": [
              "@FunctionalInterface 保证接口只有一个抽象方法。",
              "方法引用 String::trim 等价于 value -> value.trim()。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport java.util.Arrays;\nimport java.util.List;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void appliesMethodReference() {\n        assertEquals(List.of(\"a\", \"b\"), Lesson.transform(Arrays.asList(\" a \", \"b\"), String::trim));\n    }\n\n    @Test\n    void appliesLambda() {\n        assertEquals(List.of(\"A\", \"B\"), Lesson.transform(List.of(\"a\", \"b\"), value -> value.toUpperCase()));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"transform(trim) = \" + Lesson.transform(java.util.Arrays.asList(\" a \", \"b\"), String::trim));\n        System.out.println(\"transform(upper) = \" + Lesson.transform(java.util.List.of(\"a\", \"b\"), value -> value.toUpperCase()));\n    }\n}\n"
          },
          {
            "key": "stream-filter",
            "title": "Stream 过滤与排序",
            "description": "用 Stream 的 filter、map、distinct、sorted 处理名字列表。",
            "code": "import java.util.List;\n\npublic class Lesson {\n    public static List<String> longNames(List<String> names, int minLength) {\n        // TODO: 忽略 null/空白，trim 后长度 >= minLength，去重并按字典序排序\n        return List.of();\n    }\n}\n",
            "tips": [
              "Stream 的每一步都返回新流，不会修改原列表。",
              "toList() 返回不可变列表，适合只读结果。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport java.util.Arrays;\nimport java.util.List;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void filtersSortsAndDeduplicates() {\n        assertEquals(List.of(\"Ada\", \"Al\", \"Bo\"),\n            Lesson.longNames(Arrays.asList(\"Bo\", \"Ada\", \"Al\", \"Ada\"), 2));\n    }\n\n    @Test\n    void nullListIsEmpty() {\n        assertEquals(List.of(), Lesson.longNames(null, 2));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"longNames(...) = \" + Lesson.longNames(java.util.Arrays.asList(\"Bo\", \"Ada\", \"Al\", \"Ada\"), 2));\n    }\n}\n"
          },
          {
            "key": "stream-map",
            "title": "Stream 映射与解析",
            "description": "把字符串流映射为整数，跳过空白和非法数字。",
            "code": "import java.util.List;\nimport java.util.Objects;\n\npublic class Lesson {\n    public static List<Integer> parseNumbers(List<String> raw) {\n        // TODO: null 列表返回空；忽略 null/空白/非法数字，保留顺序\n        return List.of();\n    }\n\n    private static Integer parseOrNull(String value) {\n        try {\n            return Integer.parseInt(value.trim());\n        } catch (NumberFormatException error) {\n            return null;\n        }\n    }\n}\n",
            "tips": [
              "map 负责转换，filter 负责剔除失败结果。",
              "Objects::nonNull 是 Predicate 的方法引用。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport java.util.Arrays;\nimport java.util.List;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void parsesValidNumbers() {\n        assertEquals(List.of(42, -7, 3),\n            Lesson.parseNumbers(Arrays.asList(\"42\", \" \", \"x\", \"-7\", \"3\")));\n    }\n\n    @Test\n    void nullListIsEmpty() {\n        assertEquals(List.of(), Lesson.parseNumbers(null));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"parseNumbers(...) = \" + Lesson.parseNumbers(java.util.Arrays.asList(\"42\", \" \", \"x\", \"-7\", \"3\")));\n    }\n}\n"
          },
          {
            "key": "optional",
            "title": "Optional 与查找",
            "description": "用 Optional 表达“可能找不到”，避免把 null 当成正常返回值。",
            "code": "import java.util.List;\nimport java.util.Optional;\n\npublic class Lesson {\n    public static class User {\n        private final String name;\n        private final String email;\n\n        public User(String name, String email) {\n            this.name = name;\n            this.email = email;\n        }\n\n        public String getName() {\n            return name;\n        }\n\n        public String getEmail() {\n            return email;\n        }\n    }\n\n    public static Optional<User> findByEmail(List<User> users, String email) {\n        // TODO: 忽略 null/空白；邮箱 trim 后忽略大小写匹配；找不到返回 Optional.empty()\n        return Optional.empty();\n    }\n}\n",
            "tips": [
              "Optional.empty() 表示没有结果，而不是返回 null。",
              "Optional.of 只能用于确定非 null 的值。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport java.util.List;\nimport java.util.Optional;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\nimport static org.junit.jupiter.api.Assertions.assertTrue;\n\npublic class LessonTest {\n    @Test\n    void findsEmailIgnoringCase() {\n        Lesson.User user = new Lesson.User(\"Ada\", \"ada@example.com\");\n        Optional<Lesson.User> found = Lesson.findByEmail(List.of(user), \" ADA@example.com \");\n        assertTrue(found.isPresent());\n        assertEquals(\"Ada\", found.get().getName());\n    }\n\n    @Test\n    void missingReturnsEmpty() {\n        assertTrue(Lesson.findByEmail(List.of(new Lesson.User(\"Lin\", \"lin@example.com\")), \"x@example.com\").isEmpty());\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        Lesson.User user = new Lesson.User(\"Ada\", \"ada@example.com\");\n        System.out.println(\"findByEmail(...) = \" + Lesson.findByEmail(java.util.List.of(user), \" ADA@example.com \").map(Lesson.User::getName).orElse(\"not found\"));\n    }\n}\n"
          },
          {
            "key": "date-time",
            "title": "java.time 日期计算",
            "description": "用 LocalDate 与 ChronoUnit 计算天数差，并格式化 ISO 日期。",
            "code": "import java.time.LocalDate;\nimport java.time.format.DateTimeFormatter;\nimport java.time.temporal.ChronoUnit;\n\npublic class Lesson {\n    public static long daysBetween(LocalDate start, LocalDate end) {\n        // TODO: 任一为 null 返回 0；否则返回 end - start 的天数\n        return 0;\n    }\n\n    public static String formatIso(LocalDate date) {\n        // TODO: null 返回空字符串；否则输出 yyyy-MM-dd\n        return \"\";\n    }\n}\n",
            "tips": [
              "ChronoUnit.DAYS.between 会保留正负方向。",
              "ISO_LOCAL_DATE 的输出就是 yyyy-MM-dd。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport java.time.LocalDate;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    @Test\n    void countsDaysAcrossLeapYear() {\n        assertEquals(2, Lesson.daysBetween(LocalDate.of(2024, 2, 28), LocalDate.of(2024, 3, 1)));\n    }\n\n    @Test\n    void formatsIsoDate() {\n        assertEquals(\"2026-12-05\", Lesson.formatIso(LocalDate.of(2026, 12, 5)));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"daysBetween(...) = \" + Lesson.daysBetween(java.time.LocalDate.of(2024, 2, 28), java.time.LocalDate.of(2024, 3, 1)));\n        System.out.println(\"formatIso(...) = \" + Lesson.formatIso(java.time.LocalDate.of(2026, 12, 5)));\n    }\n}\n"
          }
        ]
      },
      {
        "key": "java-junit-advanced",
        "title": "JUnit 5 进阶",
        "description": "用生命周期、嵌套测试、Mockito 与 assertAll 组织更接近真实项目的测试，先运行示例观察行为，再写测试。",
        "lessons": [
          {
            "key": "lifecycle",
            "title": "生命周期与测试隔离",
            "description": "实现 Counter，用 @BeforeEach / @AfterEach 保证每个测试都从干净状态开始。",
            "code": "public class Lesson {\n    public static class Counter {\n        private int value;\n\n        public void increment() {\n            // TODO: value 加 1\n        }\n\n        public int value() {\n            return value;\n        }\n\n        public void reset() {\n            // TODO: value 归零\n        }\n    }\n}\n",
            "tips": [
              "@BeforeEach 适合创建每个测试独立的对象。",
              "@AfterEach 可以清理共享资源或验证收尾行为。"
            ],
            "grader": "import org.junit.jupiter.api.AfterEach;\nimport org.junit.jupiter.api.BeforeEach;\nimport org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\npublic class LessonTest {\n    private Lesson.Counter counter;\n\n    @BeforeEach\n    void setUp() {\n        counter = new Lesson.Counter();\n    }\n\n    @AfterEach\n    void tearDown() {\n        counter.reset();\n        assertEquals(0, counter.value());\n    }\n\n    @Test\n    void startsAtZero() {\n        assertEquals(0, counter.value());\n    }\n\n    @Test\n    void increments() {\n        counter.increment();\n        counter.increment();\n        assertEquals(2, counter.value());\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        Lesson.Counter counter = new Lesson.Counter();\n        counter.increment();\n        counter.increment();\n        System.out.println(\"counter.value() = \" + counter.value());\n        counter.reset();\n        System.out.println(\"after reset = \" + counter.value());\n    }\n}\n"
          },
          {
            "key": "nested",
            "title": "嵌套测试与栈",
            "description": "实现 SimpleStack，用 @Nested 按“空栈 / 有元素”组织测试场景。",
            "code": "import java.util.ArrayList;\nimport java.util.List;\n\npublic class SimpleStack {\n    private final List<Integer> items = new ArrayList<>();\n\n    public void push(int value) {\n        // TODO: 入栈\n    }\n\n    public int pop() {\n        // TODO: 弹出栈顶；空栈抛 IllegalStateException(\"empty\")\n        return 0;\n    }\n\n    public int peek() {\n        // TODO: 查看栈顶但不删除；空栈抛 IllegalStateException(\"empty\")\n        return 0;\n    }\n\n    public int size() {\n        return items.size();\n    }\n\n    public boolean isEmpty() {\n        return items.isEmpty();\n    }\n}\n",
            "entry": "SimpleStack.java",
            "tips": [
              "@Nested 适合按状态或场景分组，共享外层测试实例。",
              "栈是后进先出，pop 移除最后一个元素。"
            ],
            "grader": "import org.junit.jupiter.api.Nested;\nimport org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\nimport static org.junit.jupiter.api.Assertions.assertThrows;\nimport static org.junit.jupiter.api.Assertions.assertTrue;\n\npublic class LessonTest {\n    @Nested\n    class WhenEmpty {\n        @Test\n        void isEmpty() {\n            assertTrue(new SimpleStack().isEmpty());\n        }\n\n        @Test\n        void popThrows() {\n            assertThrows(IllegalStateException.class, () -> new SimpleStack().pop());\n        }\n    }\n\n    @Nested\n    class AfterPushes {\n        private final SimpleStack stack = new SimpleStack();\n\n        {\n            stack.push(1);\n            stack.push(2);\n        }\n\n        @Test\n        void popsLastInFirstOut() {\n            assertEquals(2, stack.pop());\n            assertEquals(1, stack.pop());\n        }\n\n        @Test\n        void peekDoesNotRemove() {\n            assertEquals(2, stack.peek());\n            assertEquals(2, stack.size());\n        }\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        SimpleStack stack = new SimpleStack();\n        stack.push(1);\n        stack.push(2);\n        System.out.println(\"stack.peek() = \" + stack.peek());\n        System.out.println(\"stack.pop() = \" + stack.pop());\n        System.out.println(\"stack.size() = \" + stack.size());\n    }\n}\n"
          },
          {
            "key": "mockito",
            "title": "Mockito 替身",
            "description": "用 Mockito 替换 UserRepository，验证 UserService 的返回值和依赖调用。",
            "code": "import java.util.Optional;\n\npublic class Lesson {\n    public interface UserRepository {\n        Optional<String> findName(String id);\n    }\n\n    public static class UserService {\n        private final UserRepository repository;\n\n        public UserService(UserRepository repository) {\n            this.repository = repository;\n        }\n\n        public String displayName(String id) {\n            // TODO: null/空白 id 返回 \"unknown\"；找不到返回 \"unknown\"；找到返回 \"User: \" + name\n            return \"unknown\";\n        }\n    }\n}\n",
            "tips": [
              "Mockito 用 @Mock 创建替身，@InjectMocks 注入被测对象。",
              "when(...).thenReturn(...) 固定依赖返回值，verify 检查调用行为。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport org.junit.jupiter.api.extension.ExtendWith;\nimport org.mockito.InjectMocks;\nimport org.mockito.Mock;\nimport org.mockito.junit.jupiter.MockitoExtension;\nimport java.util.Optional;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\nimport static org.mockito.Mockito.verify;\nimport static org.mockito.Mockito.when;\n\n@ExtendWith(MockitoExtension.class)\npublic class LessonTest {\n    @Mock\n    Lesson.UserRepository repository;\n\n    @InjectMocks\n    Lesson.UserService service;\n\n    @Test\n    void displaysFoundName() {\n        when(repository.findName(\"u1\")).thenReturn(Optional.of(\"Ada\"));\n        assertEquals(\"User: Ada\", service.displayName(\"u1\"));\n        verify(repository).findName(\"u1\");\n    }\n\n    @Test\n    void missingNameIsUnknown() {\n        when(repository.findName(\"u2\")).thenReturn(Optional.empty());\n        assertEquals(\"unknown\", service.displayName(\"u2\"));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        Lesson.UserService service = new Lesson.UserService(id -> java.util.Optional.of(\"Ada\"));\n        System.out.println(\"service.displayName(\\\"u1\\\") = \" + service.displayName(\"u1\"));\n    }\n}\n"
          },
          {
            "key": "assert-all",
            "title": "AssertAll 聚合断言",
            "description": "实现资料校验，用 assertAll 一次报告多个字段的错误，而不是在第一个失败处停下。",
            "code": "import java.util.ArrayList;\nimport java.util.List;\n\npublic class Lesson {\n    public static List<String> validate(String name, int age) {\n        // TODO: name 为空 -> \"name required\"；age < 0 -> \"age must be >= 0\"；age > 150 -> \"age too large\"\n        return new ArrayList<>();\n    }\n}\n",
            "tips": [
              "assertAll 会执行全部断言，最后一起报告失败项。",
              "校验函数返回错误列表，比抛第一个异常更容易展示表单错误。"
            ],
            "grader": "import org.junit.jupiter.api.Test;\nimport java.util.List;\nimport static org.junit.jupiter.api.Assertions.assertAll;\nimport static org.junit.jupiter.api.Assertions.assertEquals;\nimport static org.junit.jupiter.api.Assertions.assertTrue;\n\npublic class LessonTest {\n    @Test\n    void reportsAllFieldErrors() {\n        List<String> errors = Lesson.validate(\"\", -1);\n        assertAll(\n            () -> assertTrue(errors.contains(\"name required\")),\n            () -> assertTrue(errors.contains(\"age must be >= 0\"))\n        );\n    }\n\n    @Test\n    void validProfileHasNoErrors() {\n        assertEquals(List.of(), Lesson.validate(\"Ada\", 36));\n    }\n}\n",
            "preview": "public class Preview {\n    public static void main(String[] args) {\n        System.out.println(\"validate(\\\"\\\", -1) = \" + Lesson.validate(\"\", -1));\n        System.out.println(\"validate(\\\"Ada\\\", 36) = \" + Lesson.validate(\"Ada\", 36));\n    }\n}\n"
          }
        ]
      },
      {
        "key": "java-spring",
        "title": "Spring Boot 与 JPA 实战",
        "description": "从启动类、REST Controller、依赖注入到 JPA、事务、异常处理与 CORS，先运行真实 Spring Boot 应用看接口与 Bean 输出，再用测试验证每一层。",
        "lessons": [
          {
            "key": "spring-boot-start",
            "title": "Spring Boot 启动类",
            "description": "写一个 @SpringBootApplication 启动类，并让 Spring 上下文真正加载。",
            "runtime": "java-spring",
            "springPreview": true,
            "code": "package com.stackgym.lesson;\n\nimport org.springframework.boot.SpringApplication;\nimport org.springframework.boot.autoconfigure.SpringBootApplication;\n\npublic class Lesson {\n    public static void main(String[] args) {\n        // TODO: 给 Lesson 加上 @SpringBootApplication，并启动 SpringApplication\n    }\n}\n",
            "tips": [
              "@SpringBootApplication 组合了配置、自动配置与组件扫描。",
              "启动类通常放在业务包的最外层，才能扫描到子包。"
            ],
            "grader": "package com.stackgym.lesson;\n\nimport org.junit.jupiter.api.Test;\nimport org.springframework.boot.test.context.SpringBootTest;\n\n@SpringBootTest(classes = Lesson.class)\nclass LessonTest {\n    @Test\n    void contextLoads() {\n        // 能加载上下文就说明启动类与自动配置有效\n    }\n}\n"
          },
          {
            "key": "spring-rest-controller",
            "title": "REST Controller 与 MockMvc",
            "description": "用 @RestController / @GetMapping 暴露 /hello，并用 MockMvc 验证状态码与响应体。",
            "runtime": "java-spring",
            "springPreview": true,
            "code": "package com.stackgym.lesson;\n\nimport org.springframework.web.bind.annotation.GetMapping;\nimport org.springframework.web.bind.annotation.RequestParam;\nimport org.springframework.web.bind.annotation.RestController;\n\n@RestController\npublic class Lesson {\n    @GetMapping(\"/hello\")\n    public String hello(@RequestParam(defaultValue = \"world\") String name) {\n        // TODO: 返回 \"Hello, 名字!\"\n        return \"\";\n    }\n}\n",
            "tips": [
              "@RestController 等于 @Controller + @ResponseBody，返回值直接写响应体。",
              "用 MockMvc 验证 HTTP 契约，不要只调用方法本身。"
            ],
            "grader": "package com.stackgym.lesson;\n\nimport org.junit.jupiter.api.Test;\nimport org.springframework.beans.factory.annotation.Autowired;\nimport org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;\nimport org.springframework.test.web.servlet.MockMvc;\n\nimport static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;\nimport static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;\nimport static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;\n\n@WebMvcTest(Lesson.class)\nclass LessonTest {\n    @Autowired\n    MockMvc mockMvc;\n\n    @Test\n    void greetsByName() throws Exception {\n        mockMvc.perform(get(\"/hello\").param(\"name\", \"Ada\"))\n            .andExpect(status().isOk())\n            .andExpect(content().string(\"Hello, Ada!\"));\n    }\n}\n"
          },
          {
            "key": "spring-service-di",
            "title": "Service 与构造器注入",
            "description": "把业务逻辑放进 @Service，通过构造器注入 Repository，并用 Spring 上下文验证装配。",
            "runtime": "java-spring",
            "springPreview": true,
            "code": "package com.stackgym.lesson;\n\nimport org.springframework.stereotype.Service;\n\n@Service\npublic class Lesson {\n    private final GreetingRepository repository;\n\n    public Lesson(GreetingRepository repository) {\n        this.repository = repository;\n    }\n\n    public String greet(String name) {\n        // TODO: 用 repository.prefix() 拼接姓名\n        return \"\";\n    }\n}\n",
            "tips": [
              "构造器注入让依赖显式、可测试，也避免字段注入的可变性问题。",
              "Service 不应该自己 new Repository，而应由容器装配。"
            ],
            "extraFiles": {
              "GreetingRepository.java": "package com.stackgym.lesson;\n\nimport org.springframework.stereotype.Repository;\n\n@Repository\npublic class GreetingRepository {\n    public String prefix() {\n        return \"Hello, \";\n    }\n}\n"
            },
            "grader": "package com.stackgym.lesson;\n\nimport org.junit.jupiter.api.Test;\nimport org.springframework.beans.factory.annotation.Autowired;\nimport org.springframework.boot.test.context.SpringBootTest;\n\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\n@SpringBootTest\nclass LessonTest {\n    @Autowired\n    Lesson lesson;\n\n    @Test\n    void greetsThroughInjectedRepository() {\n        assertEquals(\"Hello, Ada!\", lesson.greet(\"Ada\"));\n    }\n}\n"
          },
          {
            "key": "spring-validation",
            "title": "Bean Validation 参数校验",
            "description": "用 @NotBlank / @Min / @Max 声明约束，并用 Validator 验证合法与非法输入。",
            "runtime": "java-spring",
            "springPreview": true,
            "code": "package com.stackgym.lesson;\n\nimport jakarta.validation.constraints.Max;\nimport jakarta.validation.constraints.Min;\nimport jakarta.validation.constraints.NotBlank;\n\npublic class Lesson {\n    private String name;\n\n    @Min(0)\n    @Max(150)\n    private int age;\n\n    public Lesson() {\n    }\n\n    public Lesson(String name, int age) {\n        this.name = name;\n        this.age = age;\n    }\n\n    public String getName() {\n        return name;\n    }\n\n    public int getAge() {\n        return age;\n    }\n}\n",
            "tips": [
              "约束注解只是声明，必须由 Validator 或 @Valid 触发校验。",
              "先测合法输入，再测空值和边界值，避免只验证正常路径。"
            ],
            "grader": "package com.stackgym.lesson;\n\nimport jakarta.validation.Validation;\nimport jakarta.validation.Validator;\nimport org.junit.jupiter.api.Test;\n\nimport static org.junit.jupiter.api.Assertions.assertEquals;\nimport static org.junit.jupiter.api.Assertions.assertTrue;\n\nclass LessonTest {\n    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();\n\n    @Test\n    void validProfileHasNoErrors() {\n        assertEquals(0, validator.validate(new Lesson(\"Ada\", 36)).size());\n    }\n\n    @Test\n    void rejectsBlankName() {\n        assertTrue(validator.validate(new Lesson(\"  \", 20)).stream()\n            .anyMatch(v -> v.getPropertyPath().toString().equals(\"name\")));\n    }\n}\n"
          },
          {
            "key": "spring-jpa-entity",
            "title": "JPA 实体与 @DataJpaTest",
            "description": "把 Lesson 声明为 @Entity，用 TestEntityManager 验证持久化与主键生成。",
            "runtime": "java-spring",
            "springPreview": true,
            "code": "package com.stackgym.lesson;\n\nimport jakarta.persistence.Column;\nimport jakarta.persistence.Entity;\nimport jakarta.persistence.GeneratedValue;\nimport jakarta.persistence.GenerationType;\nimport jakarta.persistence.Id;\nimport jakarta.persistence.Table;\n\npublic class Lesson {\n    private Long id;\n\n    private String title;\n\n    protected Lesson() {\n    }\n\n    public Lesson(String title) {\n        this.title = title;\n    }\n\n    public Long getId() {\n        return id;\n    }\n\n    public String getTitle() {\n        return title;\n    }\n}\n",
            "tips": [
              "JPA 实体需要无参构造器，可以是 protected。",
              "@DataJpaTest 默认会替换成内存数据库；这里显式关闭替换，使用真实 MySQL，并回滚每个测试。"
            ],
            "grader": "package com.stackgym.lesson;\n\nimport org.junit.jupiter.api.Test;\nimport org.springframework.beans.factory.annotation.Autowired;\nimport org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;\nimport org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;\nimport org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;\n\nimport static org.junit.jupiter.api.Assertions.assertEquals;\nimport static org.junit.jupiter.api.Assertions.assertNotNull;\n\n@DataJpaTest\n@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)\nclass LessonTest {\n    @Autowired\n    TestEntityManager entityManager;\n\n    @Test\n    void persistsAndGeneratesId() {\n        Lesson saved = entityManager.persistAndFlush(new Lesson(\"Spring Boot\"));\n        assertNotNull(saved.getId());\n        assertEquals(\"Spring Boot\", saved.getTitle());\n    }\n}\n"
          },
          {
            "key": "spring-jpa-repository",
            "title": "Repository 派生查询",
            "description": "写一个 JpaRepository 接口与 findByTitle 派生查询，用 MySQL 验证真实 SQL 行为。",
            "runtime": "java-spring",
            "springPreview": true,
            "entry": "LessonRepository.java",
            "code": "package com.stackgym.lesson;\n\nimport java.util.List;\nimport org.springframework.data.jpa.repository.JpaRepository;\n\npublic interface LessonRepository extends JpaRepository<Book, Long> {\n    // TODO: 声明按 title 查询的派生方法\n}\n",
            "tips": [
              "派生查询由方法名生成，字段名必须与实体属性一致。",
              "返回 List 适合可能有多条结果的查询；唯一结果可用 Optional。"
            ],
            "extraFiles": {
              "Book.java": "package com.stackgym.lesson;\n\nimport jakarta.persistence.Column;\nimport jakarta.persistence.Entity;\nimport jakarta.persistence.GeneratedValue;\nimport jakarta.persistence.GenerationType;\nimport jakarta.persistence.Id;\nimport jakarta.persistence.Table;\n\n@Entity\n@Table(name = \"books\")\npublic class Book {\n    @Id\n    @GeneratedValue(strategy = GenerationType.IDENTITY)\n    private Long id;\n\n    @Column(nullable = false)\n    private String title;\n\n    protected Book() {\n    }\n\n    public Book(String title) {\n        this.title = title;\n    }\n\n    public Long getId() {\n        return id;\n    }\n\n    public String getTitle() {\n        return title;\n    }\n}\n"
            },
            "grader": "package com.stackgym.lesson;\n\nimport org.junit.jupiter.api.Test;\nimport org.springframework.beans.factory.annotation.Autowired;\nimport org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;\nimport org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;\n\nimport java.util.List;\n\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\n@DataJpaTest\n@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)\nclass LessonTest {\n    @Autowired\n    LessonRepository repository;\n\n    @Test\n    void findsByDerivedQuery() {\n        repository.save(new Book(\"Spring\"));\n        repository.save(new Book(\"JPA\"));\n        assertEquals(List.of(\"Spring\"), repository.findByTitle(\"Spring\").stream().map(Book::getTitle).toList());\n    }\n}\n"
          },
          {
            "key": "spring-transaction",
            "title": "事务边界与回滚",
            "description": "在 @Transactional 方法里先写入再抛异常，验证整个事务回滚。",
            "runtime": "java-spring",
            "springPreview": true,
            "code": "package com.stackgym.lesson;\n\nimport org.springframework.stereotype.Service;\nimport org.springframework.transaction.annotation.Transactional;\n\n@Service\npublic class Lesson {\n    private final BookRepository repository;\n\n    public Lesson(BookRepository repository) {\n        this.repository = repository;\n    }\n\n    @Transactional\n    public void createThenFail(String title) {\n        repository.save(new Book(title));\n        // TODO: 抛出 IllegalStateException 触发回滚\n    }\n}\n",
            "tips": [
              "默认只有 RuntimeException 会触发回滚，受检异常需要 rollbackFor。",
              "测试事务回滚时不要在测试方法上加 @Transactional，否则边界会混在一起。"
            ],
            "extraFiles": {
              "Book.java": "package com.stackgym.lesson;\n\nimport jakarta.persistence.Column;\nimport jakarta.persistence.Entity;\nimport jakarta.persistence.GeneratedValue;\nimport jakarta.persistence.GenerationType;\nimport jakarta.persistence.Id;\nimport jakarta.persistence.Table;\n\n@Entity\n@Table(name = \"books\")\npublic class Book {\n    @Id\n    @GeneratedValue(strategy = GenerationType.IDENTITY)\n    private Long id;\n\n    @Column(nullable = false)\n    private String title;\n\n    protected Book() {\n    }\n\n    public Book(String title) {\n        this.title = title;\n    }\n\n    public Long getId() {\n        return id;\n    }\n\n    public String getTitle() {\n        return title;\n    }\n}\n",
              "BookRepository.java": "package com.stackgym.lesson;\n\nimport org.springframework.data.jpa.repository.JpaRepository;\n\npublic interface BookRepository extends JpaRepository<Book, Long> {\n}\n"
            },
            "grader": "package com.stackgym.lesson;\n\nimport org.junit.jupiter.api.Test;\nimport org.springframework.beans.factory.annotation.Autowired;\nimport org.springframework.boot.test.context.SpringBootTest;\n\nimport static org.junit.jupiter.api.Assertions.assertEquals;\nimport static org.junit.jupiter.api.Assertions.assertThrows;\n\n@SpringBootTest\nclass LessonTest {\n    @Autowired\n    Lesson lesson;\n\n    @Autowired\n    BookRepository repository;\n\n    @Test\n    void rollsBackWhenRuntimeExceptionThrown() {\n        assertThrows(IllegalStateException.class, () -> lesson.createThenFail(\"Rollback\"));\n        assertEquals(0, repository.count());\n    }\n}\n"
          },
          {
            "key": "spring-exception-handler",
            "title": "全局异常处理",
            "description": "用 @RestControllerAdvice 把 IllegalArgumentException 映射为 400 错误信封。",
            "runtime": "java-spring",
            "springPreview": true,
            "code": "package com.stackgym.lesson;\n\nimport java.util.Map;\nimport org.springframework.http.ResponseEntity;\nimport org.springframework.web.bind.annotation.ExceptionHandler;\nimport org.springframework.web.bind.annotation.RestControllerAdvice;\n\n@RestControllerAdvice\npublic class Lesson {\n    @ExceptionHandler(IllegalArgumentException.class)\n    public ResponseEntity<Map<String, String>> handle(IllegalArgumentException error) {\n        // TODO: 返回 400 与 {\"error\": 错误信息}\n        return null;\n    }\n}\n",
            "tips": [
              "@RestControllerAdvice 让异常处理跨 Controller 复用。",
              "错误响应要有稳定字段，前端和测试才能形成契约。"
            ],
            "extraFiles": {
              "DemoController.java": "package com.stackgym.lesson;\n\nimport org.springframework.web.bind.annotation.GetMapping;\nimport org.springframework.web.bind.annotation.RestController;\n\n@RestController\npublic class DemoController {\n    @GetMapping(\"/boom\")\n    public String boom() {\n        throw new IllegalArgumentException(\"bad request\");\n    }\n}\n"
            },
            "grader": "package com.stackgym.lesson;\n\nimport org.junit.jupiter.api.Test;\nimport org.springframework.beans.factory.annotation.Autowired;\nimport org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;\nimport org.springframework.test.web.servlet.MockMvc;\n\nimport static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;\nimport static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;\nimport static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;\n\n@WebMvcTest(DemoController.class)\nclass LessonTest {\n    @Autowired\n    MockMvc mockMvc;\n\n    @Test\n    void mapsIllegalArgumentToBadRequest() throws Exception {\n        mockMvc.perform(get(\"/boom\"))\n            .andExpect(status().isBadRequest())\n            .andExpect(jsonPath(\"$.error\").value(\"bad request\"));\n    }\n}\n"
          },
          {
            "key": "spring-config-properties",
            "title": "类型安全配置",
            "description": "用 @ConfigurationProperties 绑定 app.name / app.retries，并通过 ApplicationContextRunner 验证。",
            "runtime": "java-spring",
            "springPreview": true,
            "code": "package com.stackgym.lesson;\n\nimport org.springframework.boot.context.properties.ConfigurationProperties;\n\npublic class Lesson {\n    private String name;\n    private int retries;\n\n    public String getName() {\n        return name;\n    }\n\n    public void setName(String name) {\n        this.name = name;\n    }\n\n    public int getRetries() {\n        return retries;\n    }\n\n    public void setRetries(int retries) {\n        this.retries = retries;\n    }\n}\n",
            "tips": [
              "@ConfigurationProperties 需要注册（@EnableConfigurationProperties 或扫描）。",
              "配置类要有 getter/setter 或使用 record/构造器绑定。"
            ],
            "grader": "package com.stackgym.lesson;\n\nimport org.junit.jupiter.api.Test;\nimport org.springframework.boot.context.properties.EnableConfigurationProperties;\nimport org.springframework.boot.test.context.runner.ApplicationContextRunner;\nimport org.springframework.context.annotation.Configuration;\n\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\nclass LessonTest {\n    private final ApplicationContextRunner runner = new ApplicationContextRunner()\n        .withUserConfiguration(Config.class);\n\n    @Test\n    void bindsProperties() {\n        runner.withPropertyValues(\"app.name=StackGym\", \"app.retries=3\").run(context -> {\n            Lesson props = context.getBean(Lesson.class);\n            assertEquals(\"StackGym\", props.getName());\n            assertEquals(3, props.getRetries());\n        });\n    }\n\n    @Configuration\n    @EnableConfigurationProperties(Lesson.class)\n    static class Config {\n    }\n}\n"
          },
          {
            "key": "spring-cors",
            "title": "CORS 跨域配置",
            "description": "用 WebMvcConfigurer 为 /api/** 放行指定来源，并用预检请求验证响应头。",
            "runtime": "java-spring",
            "springPreview": true,
            "code": "package com.stackgym.lesson;\n\nimport org.springframework.context.annotation.Configuration;\nimport org.springframework.web.servlet.config.annotation.CorsRegistry;\nimport org.springframework.web.servlet.config.annotation.WebMvcConfigurer;\n\n@Configuration\npublic class Lesson implements WebMvcConfigurer {\n    @Override\n    public void addCorsMappings(CorsRegistry registry) {\n        // TODO: 允许 https://example.com 访问 /api/**\n    }\n}\n",
            "tips": [
              "CORS 是浏览器策略，服务端要明确 allowedOrigins，不要用 * 搭配凭证。",
              "预检请求是 OPTIONS，测试要带 Origin 和 Access-Control-Request-Method。"
            ],
            "extraFiles": {
              "DemoController.java": "package com.stackgym.lesson;\n\nimport org.springframework.web.bind.annotation.GetMapping;\nimport org.springframework.web.bind.annotation.RestController;\n\n@RestController\npublic class DemoController {\n    @GetMapping(\"/api/hello\")\n    public String hello() {\n        return \"ok\";\n    }\n}\n"
            },
            "grader": "package com.stackgym.lesson;\n\nimport org.junit.jupiter.api.Test;\nimport org.springframework.beans.factory.annotation.Autowired;\nimport org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;\nimport org.springframework.context.annotation.Import;\nimport org.springframework.http.HttpHeaders;\nimport org.springframework.test.web.servlet.MockMvc;\n\nimport static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;\nimport static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;\nimport static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;\n\n@WebMvcTest(DemoController.class)\n@Import(Lesson.class)\nclass LessonTest {\n    @Autowired\n    MockMvc mockMvc;\n\n    @Test\n    void allowsConfiguredOrigin() throws Exception {\n        mockMvc.perform(options(\"/api/hello\")\n                .header(HttpHeaders.ORIGIN, \"https://example.com\")\n                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, \"GET\"))\n            .andExpect(status().isOk())\n            .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, \"https://example.com\"));\n    }\n}\n"
          }
        ]
      }
    ]
  }
];

export const chapters: Chapter[] = tracks.find((track) => track.key === 'vitest')?.chapters ?? [];

/**
 * AUTO-GENERATED FILE — DO NOT EDIT.
 * 由 scripts/gen-public-data.ts 生成：只含章/课的标题与 key，供首页与目录页使用。
 * 需要 code / grader / preview 等完整字段时请引用 publicData.ts。
 */
import type { TrackKey } from './types';

export interface CatalogLesson {
  key: string;
  title: string;
  description: string;
}

export interface CatalogChapter {
  key: string;
  title: string;
  description: string;
  category: 'foundation' | 'testing' | null;
  lessons: CatalogLesson[];
}

export interface CatalogTrack {
  key: TrackKey;
  title: string;
  shortTitle: string;
  description: string;
  runtime: string;
  chapters: CatalogChapter[];
}

export const catalogTracks: CatalogTrack[] = [
  {
    "key": "vitest",
    "title": "前端开发实验室",
    "shortTitle": "前端开发",
    "description": "从 HTML、CSS、JavaScript、TypeScript、浏览器与 React，到 React 进阶、真实 Next.js、状态管理、Web 性能和 Vitest / Playwright 测试，一条完整的前端开发路线。",
    "runtime": "vitest",
    "chapters": [
      {
        "key": "html-foundations",
        "title": "第一章：HTML 语义与可访问性",
        "description": "从页面骨架、文章结构到表单与表格，写出机器和人都能读懂的 HTML。",
        "category": "foundation",
        "lessons": [
          {
            "key": "html-page-shell",
            "title": "1.1 语义化页面骨架",
            "description": "一个页面至少要有 lang、charset、viewport、title 和 description。实现 renderPage，把标题与描述渲染成完整的 HTML 文档骨架。"
          },
          {
            "key": "html-article",
            "title": "1.2 文章与章节结构",
            "description": "用 article、header、section、h1/h2 组织一篇内容，而不是一堆 div。实现 renderArticle，让标题、摘要和每个小节都有正确的语义层级。"
          },
          {
            "key": "html-login-form",
            "title": "1.3 可访问的登录表单",
            "description": "表单的每个输入都应该有可点击的 label、正确的 type 与 autocomplete。实现 renderLoginForm，让键盘和屏幕阅读器用户都能完成登录。"
          },
          {
            "key": "html-price-table",
            "title": "1.4 语义化数据表格",
            "description": "表格不是布局工具。实现 renderPriceTable，用 caption、thead、tbody、th[scope] 让价格表既好读又能被辅助技术理解。"
          }
        ]
      },
      {
        "key": "css-layout",
        "title": "第二章：CSS 布局与设计系统",
        "description": "从盒模型、Flex、Grid 到主题变量，建立可复用的页面布局与视觉规则。",
        "category": "foundation",
        "lessons": [
          {
            "key": "css-box-model",
            "title": "2.1 盒模型与卡片样式",
            "description": "盒模型决定内容、内边距、边框和外边距如何占空间。实现 createCardStyle，用 border-box、内边距、边框和圆角做一个稳定的卡片基础样式。"
          },
          {
            "key": "css-flex-toolbar",
            "title": "2.2 Flex 工具栏",
            "description": "Flex 适合一维排列。实现 createToolbarStyle，让标题和操作按钮分布在两端，并在空间不足时换行。"
          },
          {
            "key": "css-grid-dashboard",
            "title": "2.3 Grid 仪表盘",
            "description": "Grid 适合二维布局。实现 createGridStyle(columns)，用 repeat + minmax(0, 1fr) 创建不会被子元素撑破的等宽网格。"
          },
          {
            "key": "css-theme-tokens",
            "title": "2.4 主题变量与设计 token",
            "description": "把品牌色、背景色、圆角和间距收敛成 CSS 变量，组件只消费变量。实现 createTheme，让主题可以整体替换。"
          }
        ]
      },
      {
        "key": "javascript-core",
        "title": "第三章：JavaScript 核心",
        "description": "数组、字符串、闭包与不可变数据，是前端业务代码每天都会用到的基本功。",
        "category": "foundation",
        "lessons": [
          {
            "key": "js-group-by",
            "title": "3.1 数组分组 groupBy",
            "description": "列表页经常需要按状态、分类或日期分组。实现 groupBy，把数组按 key 函数归并成对象，并保持元素原始顺序。"
          },
          {
            "key": "js-slugify",
            "title": "3.2 字符串清洗 slugify",
            "description": "把文章标题转换成 URL slug：转小写、去首尾空格、删除标点、把空白折叠成连字符。实现 slugify。"
          },
          {
            "key": "js-counter-closure",
            "title": "3.3 闭包与计数器",
            "description": "闭包让函数记住创建时的状态。实现 createCounter，返回 increment、decrement 和 value，多个计数器之间互不影响。"
          },
          {
            "key": "js-immutable-todo",
            "title": "3.4 不可变数据更新",
            "description": "React 和状态管理都依赖不可变更新。实现 updateTodo，根据 id 修改一条待办，返回新数组，且不修改原对象。"
          }
        ]
      },
      {
        "key": "javascript-advanced",
        "title": "第四章：JavaScript 进阶",
        "description": "事件、并发、迭代器与错误处理，写出能应对真实业务复杂度的 JavaScript。",
        "category": "foundation",
        "lessons": [
          {
            "key": "js-event-emitter",
            "title": "4.1 事件订阅与退订",
            "description": "组件通信、埋点和状态管理都离不开事件模型。实现 createEmitter，支持 on、off、emit，并让 on 返回一个退订函数。"
          },
          {
            "key": "js-map-limit",
            "title": "4.2 并发控制 mapLimit",
            "description": "一次性发起 100 个请求会压垮浏览器和后端。实现 mapLimit，把任务并发限制在 limit 内，同时保持结果顺序。"
          },
          {
            "key": "js-generator-range",
            "title": "4.3 生成器与 range",
            "description": "生成器可以按需产出序列，适合分页、流式处理和自定义迭代。实现 range(start, end, step)，支持正负步长。"
          },
          {
            "key": "js-safe-json",
            "title": "4.4 安全解析 JSON",
            "description": "来自接口、缓存或 localStorage 的 JSON 可能损坏。实现 safeJsonParse，返回成功/失败的可辨识结果，而不是把异常抛给调用方。"
          }
        ]
      },
      {
        "key": "typescript-foundations",
        "title": "第五章：TypeScript 类型系统",
        "description": "用联合类型、泛型、工具类型和可辨识联合，把运行时错误提前到编辑器里。",
        "category": "foundation",
        "lessons": [
          {
            "key": "ts-union-narrow",
            "title": "5.1 联合类型与类型收窄",
            "description": "接口字段经常是 string | number | boolean | null。实现 formatValue，用类型收窄把每种值转换成适合展示的中文文本。"
          },
          {
            "key": "ts-generic-unique",
            "title": "5.2 泛型去重 uniqueBy",
            "description": "同一个泛型函数要能处理用户、订单、课程等不同对象。实现 uniqueBy，根据 key 函数去重，并保留第一次出现的元素。"
          },
          {
            "key": "ts-merge-config",
            "title": "5.3 Partial 与配置合并",
            "description": "配置对象通常有默认值，调用方只覆盖一部分字段。实现 mergeConfig，用 Partial<T> 表达可选覆盖，并返回完整配置。"
          },
          {
            "key": "ts-discriminated-response",
            "title": "5.4 可辨识联合与响应解包",
            "description": "接口响应通常是成功或失败二选一。实现 unwrapResponse，成功时返回 data，失败时抛出带业务错误的 Error。"
          }
        ]
      },
      {
        "key": "browser-network",
        "title": "第六章：浏览器与网络",
        "description": "URL、fetch、存储与事件委托，是前端和真实浏览器、后端接口打交道的基础。",
        "category": "foundation",
        "lessons": [
          {
            "key": "browser-query-string",
            "title": "6.1 URL 与查询参数",
            "description": "搜索、分页和筛选都要拼查询参数。实现 buildQuery，自动编码、跳过 undefined，并生成以 ? 开头的字符串。"
          },
          {
            "key": "browser-fetch-json",
            "title": "6.2 fetch 与错误处理",
            "description": "fetch 只在网络失败时 reject，HTTP 500 仍然会 resolve。实现 fetchJson，检查 response.ok 并把非 2xx 转成可读错误。"
          },
          {
            "key": "browser-storage",
            "title": "6.3 本地存储封装",
            "description": "localStorage 只能存字符串，还可能遇到损坏 JSON。实现 createStorage，带命名空间、JSON 序列化和安全读取。"
          },
          {
            "key": "browser-event-delegate",
            "title": "6.4 事件委托",
            "description": "列表有一百个按钮时，不必绑一百个监听器。实现 delegate，在根节点监听一次，通过 closest 找到目标元素。"
          }
        ]
      },
      {
        "key": "react-foundations",
        "title": "第七章：React 开发基础",
        "description": "从组件、状态、受控表单到列表渲染，建立 React 应用最核心的心智模型。",
        "category": "foundation",
        "lessons": [
          {
            "key": "react-badge-props",
            "title": "7.1 组件与 props",
            "description": "组件把 UI 拆成可复用的函数。实现 Badge，接收 tone 和 children，输出带语义类名与 data 属性的标签。"
          },
          {
            "key": "react-toggle-state",
            "title": "7.2 状态与事件",
            "description": "状态驱动 UI，而不是直接改 DOM。实现 Toggle，用 useState 保存开关状态，并通过 aria-pressed 暴露给辅助技术。"
          },
          {
            "key": "react-search-form",
            "title": "7.3 受控表单",
            "description": "受控输入的值来自 state，用户输入通过 onChange 写回。实现 SearchBox，提交时把去掉首尾空格的关键词交给 onSearch。"
          },
          {
            "key": "react-todo-list",
            "title": "7.4 列表与条件渲染",
            "description": "列表渲染需要稳定的 key，空状态需要单独处理。实现 TodoList，有数据时渲染列表，没有数据时显示“暂无任务”。"
          }
        ]
      },
      {
        "key": "frontend-engineering",
        "title": "第八章：前端工程化与性能",
        "description": "环境配置、防抖节流与请求缓存，决定前端代码能否稳定上线并保持流畅。",
        "category": "foundation",
        "lessons": [
          {
            "key": "eng-api-base",
            "title": "8.1 环境变量与 API 地址",
            "description": "开发、预览和生产环境的 API 地址不同。实现 resolveApiBase，优先读取 VITE_API_BASE，去掉末尾斜杠，缺省回退到 /api。"
          },
          {
            "key": "eng-debounce",
            "title": "8.2 防抖 debounce",
            "description": "搜索框每输入一个字符就请求一次会浪费资源。实现 debounce，在最后一次调用后等待 wait 毫秒再执行。"
          },
          {
            "key": "eng-throttle",
            "title": "8.3 节流 throttle",
            "description": "滚动、拖拽等持续事件需要固定频率执行。实现 throttle，保证 wait 毫秒内最多执行一次。"
          },
          {
            "key": "eng-query-cache",
            "title": "8.4 带过期时间的请求缓存",
            "description": "重复请求同一份数据既慢又浪费流量。实现 createQueryCache(ttlMs)，set 后可在 TTL 内读取，过期自动失效。"
          }
        ]
      },
      {
        "key": "react-advanced",
        "title": "第九章：React 进阶模式",
        "description": "从自定义 Hook、Effect 清理、Context + Reducer 到错误边界，处理真实 React 应用里的状态与失败。",
        "category": "foundation",
        "lessons": [
          {
            "key": "react-debounced-value",
            "title": "9.1 自定义 Hook：useDebouncedValue",
            "description": "把“延迟更新”封装成可复用 Hook。实现 useDebouncedValue，在 delay 毫秒内只有最后一次输入会写入返回值。"
          },
          {
            "key": "react-effect-fetch",
            "title": "9.2 useEffect：请求取消与状态机",
            "description": "异步请求离开页面后仍可能返回。实现 UserCard，用 AbortController 取消过期请求，并区分 loading、ready、error。"
          },
          {
            "key": "react-context-reducer",
            "title": "9.3 Context + useReducer：购物车",
            "description": "把跨层共享状态收进 Provider。实现 CartProvider 与 useCart，用 reducer 管理加入、移除和清空，并计算总价。"
          },
          {
            "key": "react-error-boundary",
            "title": "9.4 错误边界与恢复",
            "description": "渲染阶段抛错会让整棵组件树白屏。实现 ErrorBoundary，展示兜底 UI，并在 resetKey 变化时尝试恢复。"
          }
        ]
      },
      {
        "key": "nextjs-architecture",
        "title": "第十章：Next.js 应用与真实运行时",
        "description": "先用可测试的纯函数理解 App Router 的动态路由、searchParams、缓存标签与 metadata，再用真实 next dev + Chromium 完成页面、动态路由、Server Component、Route Handler、Server Actions 与缓存失效。",
        "category": "foundation",
        "lessons": [
          {
            "key": "next-route-match",
            "title": "10.1 App Router 动态路由匹配",
            "description": "根据文件路由 pattern 解析 pathname。实现 matchRoute，支持 /blog/[slug] 与 /docs/[...rest] 两种动态段。"
          },
          {
            "key": "next-search-params",
            "title": "10.2 searchParams 规范化",
            "description": "URL 参数永远不可信。实现 normalizeSearchParams，把字符串或字符串数组归一为稳定的分页、标签和排序状态。"
          },
          {
            "key": "next-tag-cache",
            "title": "10.3 缓存标签与失效",
            "description": "增量缓存需要按标签失效。实现 createTaggedCache：相同 key 复用结果，invalidate(tag) 只清除关联条目。"
          },
          {
            "key": "next-metadata",
            "title": "10.4 Metadata 生成",
            "description": "页面标题、描述和分享信息应该由数据统一生成。实现 buildMetadata，处理默认值、路径拼接、截断与 noIndex。"
          },
          {
            "key": "next-runtime-page",
            "title": "10.5 真实 App Router 页面",
            "description": "这一节不再用纯函数模拟，而是把 app/page.tsx 放进一次性沙箱，启动真实 next dev，再用 Playwright Chromium 访问页面。完成首页标题与说明文字。"
          },
          {
            "key": "next-runtime-dynamic",
            "title": "10.6 真实动态路由",
            "description": "在真实 Next 运行时里实现 app/blog/[slug]/page.tsx，从 params 读取文章 slug 并渲染标题。Next 16 的 params 是 Promise，需要 await。"
          },
          {
            "key": "next-runtime-server-data",
            "title": "10.7 Server Component 异步数据",
            "description": "在 Server Component 中异步加载商品列表并渲染。页面在服务端完成数据读取，浏览器只接收最终 HTML；用真实 Next 运行时验证列表内容与顺序。"
          },
          {
            "key": "next-runtime-route-handler",
            "title": "10.8 Route Handler API",
            "description": "实现 app/api/health/route.ts 的 GET 处理器，从查询参数读取 name 并返回 JSON。用 Playwright request 直接验证真实 HTTP 响应。"
          },
          {
            "key": "next-runtime-server-action",
            "title": "10.9 真实 Server Actions 表单",
            "description": "用 Server Action 处理表单提交：在服务端把任务写入内存列表，再用 revalidatePath 让 /todos 重新渲染。真实 Next 运行时验证点击后的页面结果。"
          },
          {
            "key": "next-runtime-cache-invalidation",
            "title": "10.10 真实缓存失效",
            "description": "用 unstable_cache 缓存一次昂贵计算结果，在 Server Action 中调用 revalidateTag 精确失效；验证普通刷新命中缓存，点击刷新按钮后版本递增。"
          }
        ]
      },
      {
        "key": "state-management",
        "title": "第十一章：状态管理与数据流",
        "description": "从可订阅 Store、选择器、乐观更新到撤销历史，理解状态管理库背后的最小机制。",
        "category": "foundation",
        "lessons": [
          {
            "key": "store-subscribe",
            "title": "11.1 可订阅 Store",
            "description": "状态管理库的核心不是魔法，而是 getState / setState / subscribe。实现一个带退订能力的极简 Store。"
          },
          {
            "key": "store-selector",
            "title": "11.2 选择器与变更通知",
            "description": "组件只关心自己用到的一小段状态。实现 createSelector，只在选中的值变化时通知订阅者。"
          },
          {
            "key": "optimistic-update",
            "title": "11.3 乐观更新与回滚",
            "description": "先展示操作成功，再等服务端确认；失败则恢复旧状态。实现 optimisticUpdate，把三个阶段交给 onState 观察。"
          },
          {
            "key": "undo-history",
            "title": "11.4 撤销与重做历史",
            "description": "编辑器、表单和画布都需要撤销。实现 createHistory，用 past / present / future 管理时间线。"
          }
        ]
      },
      {
        "key": "web-performance",
        "title": "第十二章：Web 性能与可观测性",
        "description": "把性能预算、可视区间、并发队列与错误上报写成可测试的纯逻辑，而不是上线后再猜。",
        "category": "foundation",
        "lessons": [
          {
            "key": "perf-budget",
            "title": "12.1 性能预算检查",
            "description": "性能预算让“变慢”变成可阻断的规则。实现 checkPerformanceBudget，比较 LCP、CLS、INP 与预算并列出超标项。"
          },
          {
            "key": "virtual-list-range",
            "title": "12.2 虚拟列表可视区间",
            "description": "长列表只渲染视口附近的项目。实现 getVisibleRange，根据滚动位置、行高与 overscan 计算 start/end。"
          },
          {
            "key": "task-queue",
            "title": "12.3 并发任务队列",
            "description": "批量上传、预加载和埋点不能无限并发。实现 createTaskQueue，限制同时运行的任务数并保持排队顺序。"
          },
          {
            "key": "error-normalizer",
            "title": "12.4 错误归一化与上报",
            "description": "上报系统不能收到十种不同形状的错误。实现 normalizeError，把 Error、字符串和未知对象统一成可聚合的报告。"
          }
        ]
      },
      {
        "key": "responsive-ui",
        "title": "应用篇 1：响应式界面",
        "description": "从断点、流式字号、响应式网格到容器查询，把页面做成真正适配手机与桌面的界面。",
        "category": "foundation",
        "lessons": [
          {
            "key": "responsive-breakpoint",
            "title": "响应式断点",
            "description": "实现 toBreakpoint：手机 < 640、平板 < 1024、其余为桌面，并覆盖边界值。"
          },
          {
            "key": "responsive-fluid-type",
            "title": "流式字号 clamp()",
            "description": "实现 fluidType，把最小字号、视口单位和最大字号组合成 clamp() 表达式。"
          },
          {
            "key": "responsive-grid-columns",
            "title": "响应式网格列数",
            "description": "实现 gridColumns：手机 1 列、平板 2 列、桌面 3 列，供 CSS Grid 的 repeat() 使用。"
          },
          {
            "key": "responsive-container-rule",
            "title": "容器查询规则",
            "description": "实现 containerRule，生成带容器名和最小宽度的 @container 规则，并校验非法名称。"
          }
        ]
      },
      {
        "key": "dom-rendering",
        "title": "应用篇 2：DOM 与浏览器渲染",
        "description": "用真实 DOM API 查询、渲染列表、做事件委托，并理解浏览器如何安全地更新界面。",
        "category": "foundation",
        "lessons": [
          {
            "key": "dom-read-title",
            "title": "查询与读取 DOM",
            "description": "实现 readTitle：从根节点查询 [data-testid=\"title\"]，返回去空格后的文本。"
          },
          {
            "key": "dom-render-list",
            "title": "渲染列表",
            "description": "实现 renderList：清空容器，把字符串数组渲染成 li，并保留顺序。"
          },
          {
            "key": "dom-event-delegation",
            "title": "事件委托",
            "description": "实现 bindDelete：在列表根节点监听 click，通过 closest 找到 data-id，并返回解绑函数。"
          },
          {
            "key": "dom-safe-html",
            "title": "安全写入文本",
            "description": "实现 renderMessage：用 textContent 写入用户消息，保证 HTML 标签不会被浏览器执行。"
          }
        ]
      },
      {
        "key": "forms-auth",
        "title": "应用篇 3：表单与鉴权",
        "description": "从表单校验、FormData 取值到 token 过期判断和路由守卫，完成真实应用的输入与访问控制。",
        "category": "foundation",
        "lessons": [
          {
            "key": "form-validate-signup",
            "title": "注册表单校验",
            "description": "实现 validateSignup，返回 email/password 字段错误；邮箱格式错误或密码少于 8 位都要报错。"
          },
          {
            "key": "form-read-values",
            "title": "读取 FormData",
            "description": "实现 readForm，把原生表单的 name/value 读成普通对象，供提交前校验或请求体使用。"
          },
          {
            "key": "auth-token-expiry",
            "title": "判断 Token 过期",
            "description": "实现 isTokenExpired：解析 JWT 的 payload.exp，与当前时间比较；格式错误按过期处理。"
          },
          {
            "key": "auth-route-guard",
            "title": "路由访问守卫",
            "description": "实现 canAccess：token 未过期且用户角色包含目标角色时放行，否则拒绝。"
          }
        ]
      },
      {
        "key": "web-security",
        "title": "应用篇 4：Web 安全",
        "description": "覆盖 XSS 转义、危险 URL、CSRF 请求头和 CORS 决策，建立前端安全边界。",
        "category": "foundation",
        "lessons": [
          {
            "key": "security-escape-html",
            "title": "HTML 转义",
            "description": "实现 escapeHtml，转义 & < > \" '，让用户输入可以安全地放进 HTML 模板。"
          },
          {
            "key": "security-safe-url",
            "title": "安全跳转 URL",
            "description": "实现 safeUrl：只允许 http/https 和站内相对路径，拦截 javascript:、data: 等危险协议。"
          },
          {
            "key": "security-csrf-header",
            "title": "CSRF 请求头",
            "description": "实现 withCsrf，把 token 加进请求头且不修改原对象；空 token 直接抛错。"
          },
          {
            "key": "security-cors-decision",
            "title": "CORS 响应决策",
            "description": "实现 corsHeaders：origin 在白名单内时返回允许头，否则返回 null，供服务端拒绝跨域。"
          }
        ]
      },
      {
        "key": "frontend-delivery",
        "title": "应用篇 5：部署与持续交付",
        "description": "把环境变量、构建缓存、健康检查和版本发布串成一条可验证的前端交付链路。",
        "category": "foundation",
        "lessons": [
          {
            "key": "delivery-client-env",
            "title": "校验构建环境变量",
            "description": "实现 readClientEnv：读取 VITE_API_URL 和 VITE_APP_ENV，缺失或 URL 非法时抛错。"
          },
          {
            "key": "delivery-cache-key",
            "title": "CI 缓存键",
            "description": "实现 cacheKey：用 Node 主版本和 lockfile 哈希生成稳定缓存键，哈希只取前 12 位。"
          },
          {
            "key": "delivery-health-check",
            "title": "部署健康检查",
            "description": "实现 isDeployHealthy：状态码 2xx 且延迟不超过预算才视为健康。"
          },
          {
            "key": "delivery-bump-version",
            "title": "发布版本号",
            "description": "实现 bumpVersion：支持 patch/minor/major 三种语义化版本递增，非法输入抛错。"
          }
        ]
      },
      {
        "key": "basics",
        "title": "第十三章：Vitest 基础入门",
        "description": "了解 Vitest 的基本概念、环境配置和运行方式",
        "category": "testing",
        "lessons": [
          {
            "key": "first-test",
            "title": "13.1 第一个测试用例",
            "description": "编写你的第一个 Vitest 测试"
          },
          {
            "key": "matchers-basic",
            "title": "13.2 常用匹配器",
            "description": "学习各种断言匹配器的用法"
          },
          {
            "key": "run-mode",
            "title": "13.3 测试运行模式",
            "description": "了解 Vitest 的各种运行方式"
          }
        ]
      },
      {
        "key": "structure",
        "title": "第十四章：测试结构",
        "description": "学习 describe、it、beforeEach 等测试组织结构",
        "category": "testing",
        "lessons": [
          {
            "key": "describe-it",
            "title": "14.1 describe 和 it",
            "description": "用 describe 分组测试，用 it 描述测试用例"
          },
          {
            "key": "before-after",
            "title": "14.2 生命周期钩子",
            "description": "beforeEach/afterEach/beforeAll/afterAll 的使用"
          },
          {
            "key": "skip-only",
            "title": "14.3 跳过和专注测试",
            "description": "使用 skip、only、todo 控制测试执行"
          }
        ]
      },
      {
        "key": "mock",
        "title": "第十五章：Mock 与 Stub",
        "description": "学习模拟函数、模块和方法监控",
        "category": "testing",
        "lessons": [
          {
            "key": "vi-fn",
            "title": "15.1 vi.fn() 模拟函数",
            "description": "创建和控制函数的调用行为"
          },
          {
            "key": "vi-mock",
            "title": "15.2 vi.mock() 模块模拟",
            "description": "模拟整个模块的导入"
          },
          {
            "key": "vi-spy",
            "title": "15.3 vi.spyOn() 方法监控",
            "description": "监听对象方法的调用"
          },
          {
            "key": "vi-clear",
            "title": "15.4 清除和重置 Mock",
            "description": "学习如何清理 mock 状态"
          }
        ]
      },
      {
        "key": "async",
        "title": "第十六章：异步测试",
        "description": "测试 Promise、async/await 和错误处理",
        "category": "testing",
        "lessons": [
          {
            "key": "async-await",
            "title": "16.1 async/await 测试",
            "description": "用 async/await 测试异步函数"
          },
          {
            "key": "promise-test",
            "title": "16.2 Promise 链式测试",
            "description": "使用 .then().catch() 链式调用"
          },
          {
            "key": "error-handling",
            "title": "16.3 错误处理测试",
            "description": "测试同步和异步代码的错误抛出"
          }
        ]
      },
      {
        "key": "array-object",
        "title": "第十七章：数组和对象测试",
        "description": "深度匹配器、嵌套对象和数组测试技巧",
        "category": "testing",
        "lessons": [
          {
            "key": "deep-equal",
            "title": "17.1 toEqual vs toBe",
            "description": "深度相等与严格相等的区别"
          },
          {
            "key": "array-matchers",
            "title": "17.2 数组匹配器",
            "description": "测试数组长度、包含和部分匹配"
          },
          {
            "key": "object-matchers",
            "title": "17.3 对象匹配器",
            "description": "测试对象属性、部分匹配和扩展"
          },
          {
            "key": "combined-matchers",
            "title": "17.4 组合匹配器",
            "description": "组合使用多个匹配器"
          }
        ]
      },
      {
        "key": "timers",
        "title": "第十八章：Timer 和 Fake Timers",
        "description": "控制时间、模拟 setTimeout 和 setInterval",
        "category": "testing",
        "lessons": [
          {
            "key": "fake-timers",
            "title": "18.1 假时钟",
            "description": "使用 fake timers 控制时间"
          },
          {
            "key": "setinterval",
            "title": "18.2 setInterval 测试",
            "description": "测试定时器循环"
          },
          {
            "key": "date-fake",
            "title": "18.3 Date 对象假时钟",
            "description": "模拟 Date.now() 和 Date 对象"
          }
        ]
      },
      {
        "key": "snapshot",
        "title": "第十九章：Snapshot 测试",
        "description": "快照测试用于 UI 和数据验证",
        "category": "testing",
        "lessons": [
          {
            "key": "snapshot-basic",
            "title": "19.1 基础快照",
            "description": "创建和使用快照"
          },
          {
            "key": "snapshot-update",
            "title": "19.2 更新快照",
            "description": "如何管理和更新快照"
          }
        ]
      },
      {
        "key": "advanced",
        "title": "第二十章：高级测试技巧",
        "description": "测试配置、重复测试和自定义匹配器",
        "category": "testing",
        "lessons": [
          {
            "key": "test-each",
            "title": "20.1 参数化测试",
            "description": "使用 test.each 运行多次相似测试"
          },
          {
            "key": "custom-matchers",
            "title": "20.2 自定义匹配器",
            "description": "创建可重用的自定义断言"
          },
          {
            "key": "setup-teardown",
            "title": "20.3 测试配置和隔离",
            "description": "全局设置和测试隔离策略"
          }
        ]
      },
      {
        "key": "coverage-advanced",
        "title": "第二十一章：覆盖率与高级技巧",
        "description": "掌握测试覆盖率、标签筛选、并发/重试、测试组织与 mock 进阶",
        "category": "testing",
        "lessons": [
          {
            "key": "coverage-basics",
            "title": "21.1 测试覆盖率",
            "description": "运行测试后查看右下角「覆盖率（整体）」面板，了解哪些代码被测试覆盖。实现 isLeapYear 让所有断言通过。"
          },
          {
            "key": "test-tags",
            "title": "21.2 测试标签与筛选",
            "description": "用 test.skip / test.only / test.todo 控制运行范围；命令行可用 --testNamePattern 按名称筛选。"
          },
          {
            "key": "concurrent",
            "title": "21.3 并发测试",
            "description": "test.concurrent 让用例并行执行，加速 IO/异步密集型测试。用例之间必须互相独立。"
          },
          {
            "key": "retry-flaky",
            "title": "21.4 重试不稳定测试",
            "description": "test(name, { retry: n }, fn) 在偶发失败时自动重试，适合对抗 flaky（不稳定）用例。"
          },
          {
            "key": "organization",
            "title": "21.5 测试组织与钩子",
            "description": "用嵌套 describe 与 beforeEach/afterEach 组织用例，让结构清晰、状态可控。"
          },
          {
            "key": "mock-advanced",
            "title": "21.6 mock 进阶：依次返回与时间控制",
            "description": "mockImplementationOnce 让 mock 每次调用返回不同值；useFakeTimers/useRealTimers 控制时间流逝。"
          },
          {
            "key": "benchmark",
            "title": "21.7 性能基准测试",
            "description": "用 bench() 测量函数耗时。开启基准模式后，vitest 以基准方式运行并报告均值与吞吐量。"
          }
        ]
      },
      {
        "key": "test-doubles",
        "title": "第二十二章：测试替身",
        "description": "学习 Dummy、Stub、Spy、Fake 四种测试替身",
        "category": "testing",
        "lessons": [
          {
            "key": "dummy",
            "title": "22.1 Dummy（虚设对象）",
            "description": "只作为参数填充物，不使用其值"
          },
          {
            "key": "stub",
            "title": "22.2 Stub（存根）",
            "description": "提供固定返回值，替代真实依赖"
          },
          {
            "key": "spy",
            "title": "22.3 Spy（监视器）",
            "description": "监控函数调用，不改变原行为"
          },
          {
            "key": "fake",
            "title": "22.4 Fake（伪对象）",
            "description": "有简化实现的真实对象"
          },
          {
            "key": "test-doubles-summary",
            "title": "22.5 测试替身对比",
            "description": "四种测试替身的适用场景总结"
          }
        ]
      },
      {
        "key": "fixture",
        "title": "第二十三章：测试数据构建",
        "description": "学习如何构建可重用的测试数据",
        "category": "testing",
        "lessons": [
          {
            "key": "implicit-inline",
            "title": "23.1 隐式 vs 内联 Fixture",
            "description": "对比硬编码和内联数据的方式"
          },
          {
            "key": "factory-function",
            "title": "23.2 工厂函数",
            "description": "使用工厂函数创建可配置的测试数据"
          },
          {
            "key": "factory-sequence",
            "title": "23.3 序列工厂函数",
            "description": "创建具有唯一标识的测试数据"
          }
        ]
      },
      {
        "key": "vitest-vs-jest",
        "title": "第二十四章：Vitest 与 Jest 对比",
        "description": "了解 Vitest 与 Jest 的异同",
        "category": "testing",
        "lessons": [
          {
            "key": "syntax-comparison",
            "title": "24.1 语法对比",
            "description": "Vitest 和 Jest 语法的相似之处"
          },
          {
            "key": "migration-guide",
            "title": "24.2 Jest 迁移到 Vitest",
            "description": "从 Jest 迁移到 Vitest 的指南"
          },
          {
            "key": "why-vitest",
            "title": "24.3 为什么选择 Vitest",
            "description": "Vitest 的优势和使用场景"
          }
        ]
      },
      {
        "key": "test-strategy",
        "title": "第二十五章：测试策略",
        "description": "状态验证、行为验证与测试风格",
        "category": "testing",
        "lessons": [
          {
            "key": "state-vs-behavior",
            "title": "25.1 状态验证 vs 行为验证",
            "description": "两种验证方式的选择"
          },
          {
            "key": "solitary-sociable",
            "title": "25.2 独居测试 vs 群居测试",
            "description": "Mock 所有依赖 vs 使用真实依赖"
          },
          {
            "key": "what-not-to-test",
            "title": "25.3 不需要测试的代码",
            "description": "识别不需要测试的代码"
          }
        ]
      },
      {
        "key": "tdd-practice",
        "title": "第二十六章：TDD 实战演练",
        "description": "红—绿—重构：先看会失败的测试，再写实现让它通过，并用隐藏校验验证你是否真的掌握",
        "category": "testing",
        "lessons": [
          {
            "key": "tdd-fizzbuzz",
            "title": "26.1 TDD：实现 FizzBuzz",
            "description": "经典 TDD 练习。先阅读下方给定的测试用例，然后在编辑器中实现 fizzBuzz，让它全部通过。"
          },
          {
            "key": "tdd-anagram",
            "title": "26.2 TDD：判断变位词",
            "description": "实现 isAnagram(a, b)：判断两个字符串是否为变位词（组成字母与数量相同、顺序可不同）。忽略大小写与空格。"
          },
          {
            "key": "tdd-leapyear",
            "title": "26.3 TDD：判断闰年",
            "description": "实现 isLeapYear(year)：闰年规则——能被 400 整除，或能被 4 整除但不能被 100 整除。"
          },
          {
            "key": "tdd-palindrome",
            "title": "26.4 TDD：判断回文",
            "description": "实现 isPalindrome(s)：判断字符串是否为回文（正读反读一致），忽略大小写与非字母数字字符。"
          },
          {
            "key": "tdd-caesar",
            "title": "26.5 TDD：凯撒密码",
            "description": "实现 caesarCipher(str, shift)：把英文字母向前平移 shift 位。只平移字母、保留大小写、非字母字符原样保留；平移越过 z 回到 a；shift 可为负数。"
          }
        ]
      },
      {
        "key": "react-testing",
        "title": "第二十七章：React 组件测试（jsdom）",
        "description": "在 jsdom 环境中用 @testing-library/react 测试 React 组件：渲染、交互与受控输入。课时已给定测试，请你实现组件让它通过。",
        "category": "testing",
        "lessons": [
          {
            "key": "rt-greeting",
            "title": "27.1 渲染组件",
            "description": "实现 Greeting 组件：接收 name 属性，渲染 <h1>Hello, {name}!</h1>。用 render + getByText 验证。"
          },
          {
            "key": "rt-counter",
            "title": "27.2 状态与事件",
            "description": "实现 Counter 组件：渲染一个按钮，文字为 \"count is {n}\"（n 初始 0），点击按钮 n+1。用 fireEvent 触发点击。"
          },
          {
            "key": "rt-mirror",
            "title": "27.3 受控输入",
            "description": "实现 Mirror 组件：渲染一个 <input> 和一个 <p>，让 <p> 实时显示 input 的当前值（受控组件）。"
          }
        ]
      },
      {
        "key": "tdd-advanced",
        "title": "第二十八章：TDD 进阶实战",
        "description": "更多经典 TDD kata：罗马数字、有效括号。测试已给出，请实现让它们通过。",
        "category": "testing",
        "lessons": [
          {
            "key": "roman",
            "title": "28.1 TDD：罗马数字",
            "description": "实现 toRoman(n)，把阿拉伯数字（1-3999）转成罗马数字。测试已给出，请实现让它们通过。"
          },
          {
            "key": "valid-parens",
            "title": "28.2 TDD：有效括号",
            "description": "实现 isValid(s)，判断括号串是否合法（(), [], {} 三种，且正确嵌套）。测试已给出。"
          }
        ]
      },
      {
        "key": "quality-lab",
        "title": "第二十九章：测试质量实验室",
        "description": "测试全绿不等于测试有效：用变异测试和 AI 测试审阅，练“发现坏测试”的能力。",
        "category": "testing",
        "lessons": [
          {
            "key": "mutation-basics",
            "title": "29.1 变异测试：测试真的能发现回归吗？",
            "description": "先让测试全绿，再运行变异测试；补断言，把存活的变异体逐个杀死。"
          },
          {
            "key": "mutation-boundaries",
            "title": "29.2 变异测试：边界与逻辑组合",
            "description": "折扣函数有多个分支和组合条件；用变异测试找出没被杀死的逻辑漏洞。"
          },
          {
            "key": "mutation-branches",
            "title": "29.3 变异测试：把每个 return 都逼出来",
            "description": "密码校验有多个提前返回；用变异测试检查你是不是只测了“合法密码”。"
          },
          {
            "key": "review-happy-path",
            "title": "29.4 AI 测试审阅：只测 happy path",
            "description": "AI 写的测试能跑绿，但只验证了“函数被调用过”。找出它漏掉的关键问题。"
          },
          {
            "key": "review-overmock",
            "title": "29.5 AI 测试审阅：过度 mock",
            "description": "AI 把依赖全部 mock 掉，然后断言 mock 被调用；这测试到底验证了什么？"
          },
          {
            "key": "review-snapshot",
            "title": "29.6 AI 测试审阅：快照太宽",
            "description": "一个 toMatchSnapshot 覆盖整个 DOM，看起来省事，为什么它是坏测试？"
          }
        ]
      },
      {
        "key": "projects",
        "title": "第三十章：项目实战：多文件与作品集",
        "description": "从单文件练习走到多文件项目：购物车、异步 API 客户端、React 列表组件，每个都能写进作品集。",
        "category": "testing",
        "lessons": [
          {
            "key": "project-cart",
            "title": "30.1 项目 1：购物车计价（多文件）",
            "description": "实现 calculateTotal：数量校验、会员折扣、两位小数。测试会同时 import 你的实现、类型和商品目录。"
          },
          {
            "key": "project-api",
            "title": "30.2 项目 2：异步 API 客户端（依赖注入）",
            "description": "实现 fetchUser：校验 id、调用注入的 HttpClient、把 404 原样抛给调用方。测试用 fake client，不联网。"
          },
          {
            "key": "project-react",
            "title": "30.3 项目 3：React 待办列表（组件 + 多文件）",
            "description": "实现 TodoList：渲染、切换完成状态、空状态。测试用 Testing Library 按用户可见行为查询。"
          }
        ]
      },
      {
        "key": "quality-gates",
        "title": "第三十一章：测试出口与质量门禁",
        "description": "用契约测试、MSW、可控时钟、可访问性查询和 CI 质量门禁，把零散测试能力收束成可交付的测试工程实践。",
        "category": "testing",
        "lessons": [
          {
            "key": "contract-fetch",
            "title": "31.1 API 契约测试：替换 fetch",
            "description": "用 vi.stubGlobal 替换全局 fetch，验证请求路径、响应结构和错误状态，不联网也能测 API 客户端。"
          },
          {
            "key": "flaky-clock",
            "title": "31.2 消除 flaky：用假时钟固定时间",
            "description": "用 vi.useFakeTimers + setSystemTime 固定 now，验证 TTL 边界，避免真实时间导致的偶发失败。"
          },
          {
            "key": "a11y-role",
            "title": "31.3 可访问性查询：按角色找元素",
            "description": "用 getByRole 和可访问名称测试按钮；当按钮文字变化或结构变化时，测试仍然表达用户意图。"
          },
          {
            "key": "msw-fetch",
            "title": "31.4 MSW：用 Service Worker 拦截真实 fetch",
            "description": "用 msw/node 的 setupServer 拦截真实 fetch，按 URL 返回可控响应，让 API 客户端测试不再依赖后端。"
          },
          {
            "key": "msw-errors",
            "title": "31.5 MSW：网络错误与 HTTP 状态码",
            "description": "用 HttpResponse.error 和状态码模拟断网、500，验证 API 客户端在失败路径上的错误处理。"
          },
          {
            "key": "msw-request",
            "title": "31.6 MSW：断言请求体与鉴权头",
            "description": "在 handler 里读取 request.json 和 Authorization，同时验证请求怎么发、响应怎么回。"
          },
          {
            "key": "ci-gate",
            "title": "31.7 CI 质量门禁：什么时候阻断合并",
            "description": "把覆盖率、失败用例和 flaky 重试写成可测试的决策函数，明确什么情况必须阻断流水线。"
          }
        ]
      },
      {
        "key": "playwright-e2e",
        "title": "第三十二章：Playwright E2E 测试",
        "description": "用真实 Chromium 驱动页面：定位器、表单交互、筛选状态与网络拦截，建立从单元测试到端到端测试的完整链路。",
        "category": "testing",
        "lessons": [
          {
            "key": "e2e-first",
            "title": "32.1 第一个 E2E：打开页面并断言",
            "description": "用 page.goto 打开夹具站点，通过 role 和 test id 定位元素，让真实浏览器替你验证页面。"
          },
          {
            "key": "e2e-form",
            "title": "32.2 表单交互：填写、提交与状态同步",
            "description": "模拟真实用户输入新任务，验证列表数量、统计文案和输入框清空这些联动结果。"
          },
          {
            "key": "e2e-filter",
            "title": "32.3 定位器与筛选：用角色和状态断言",
            "description": "点击全部 / 未完成 / 已完成筛选，结合 toHaveCount 与 aria-pressed 验证页面状态，而不是只数 DOM 节点。"
          },
          {
            "key": "e2e-network",
            "title": "32.4 网络拦截：用 page.route 控制后端",
            "description": "不依赖真实后端，用 page.route 直接返回成功和 500 响应，验证页面在可控数据下的渲染与错误提示。"
          }
        ]
      }
    ]
  },
  {
    "key": "python",
    "title": "Python 全栈实验室",
    "shortTitle": "Python 全栈",
    "description": "从 Python 基础、pytest 到 FastAPI、PostgreSQL 和 Docker，完成一个可部署的后端项目。",
    "runtime": "pytest",
    "chapters": [
      {
        "key": "python-basics",
        "title": "Python 基础",
        "description": "从函数、类型和容器开始，逐步掌握控制流、模块、异常与类。实战课时可先运行代码看输出，再用 pytest 验证结果；测试编写课直接运行 pytest。",
        "category": null,
        "lessons": [
          {
            "key": "hello-function",
            "title": "1.1 第一个 Python 函数",
            "description": "编写 greet(name)，返回 Hello, name!。先熟悉 Python 函数、返回值和 pytest 断言。"
          },
          {
            "key": "format-price",
            "title": "1.2 数字、字符串与格式化",
            "description": "把以分为单位的整数格式化为美元价格，练习整数运算与 f-string 精度。"
          },
          {
            "key": "unique-words",
            "title": "1.3 list、set 与排序",
            "description": "把一句话拆成小写单词并去重，返回按字母排序的列表，练习 split、set 与 sorted。"
          },
          {
            "key": "fizzbuzz",
            "title": "1.4 if、for 与 while",
            "description": "实现 FizzBuzz，练习条件分支、循环和提前处理边界。"
          },
          {
            "key": "apply-discount",
            "title": "1.5 函数、参数与作用域",
            "description": "实现带默认参数的折扣函数，并处理非法输入。理解默认参数、返回值和参数校验。"
          },
          {
            "key": "module-import",
            "title": "1.6 模块、包与 import",
            "description": "从服务端提供的 helpers 模块导入 clamp，把分数限制在 0 到 100。练习跨文件导入。"
          },
          {
            "key": "read-config",
            "title": "1.7 异常与文件读写",
            "description": "读取 KEY=VALUE 配置文件中的 PORT，处理文件不存在、缺少键和非法数字三类情况。"
          },
          {
            "key": "task-dataclass",
            "title": "1.8 类、dataclass 与组合",
            "description": "用 dataclass 表示任务，实现 complete() 返回新对象，理解值对象与不可变更新。"
          }
        ]
      },
      {
        "key": "python-pytest",
        "title": "pytest 测试",
        "description": "从第一个测试开始，掌握异常断言、fixture、参数化、mock 和覆盖率。测试课以你写的测试文件为运行入口。",
        "category": null,
        "lessons": [
          {
            "key": "pytest-first-test",
            "title": "2.1 第一个 pytest 测试",
            "description": "为现成的 calculator 模块补全测试文件。理解测试文件命名、import 和 assert。"
          },
          {
            "key": "pytest-exceptions",
            "title": "2.2 assert 与异常断言",
            "description": "为 parse_age 补齐正常路径和异常路径测试，学会使用 pytest.raises 与 match。"
          },
          {
            "key": "pytest-fixtures",
            "title": "2.3 fixture 生命周期",
            "description": "用 fixture 复用购物车数据，理解 fixture 的返回值、参数注入和测试隔离。"
          },
          {
            "key": "pytest-parametrize",
            "title": "2.4 参数化测试",
            "description": "用 parametrize 一次覆盖多组 slugify 输入，减少重复测试函数。"
          },
          {
            "key": "pytest-mock",
            "title": "2.5 mock 与 monkeypatch",
            "description": "用 monkeypatch 替换真实网络请求，隔离外部依赖，测试 quote 的计算逻辑。"
          },
          {
            "key": "coverage-branches",
            "title": "2.6 coverage 与测试报告",
            "description": "实现三路分支的 classify_number，并用测试覆盖负数和正数分支，观察覆盖率报告。"
          }
        ]
      },
      {
        "key": "python-fastapi",
        "title": "FastAPI 与数据",
        "description": "从 HTTP 与 JSON 开始，写 GET/POST 接口、Pydantic 校验、错误处理，再用 SQL 与 SQLAlchemy 完成数据读写。",
        "category": null,
        "lessons": [
          {
            "key": "http-health",
            "title": "3.1 HTTP、JSON 与 REST",
            "description": "创建第一个 FastAPI 健康检查接口，理解路由、JSON 响应和状态码。"
          },
          {
            "key": "http-path-param",
            "title": "3.2 第一个 FastAPI 接口",
            "description": "实现带路径参数的问候接口，理解 URL 参数如何进入函数。"
          },
          {
            "key": "pydantic-model",
            "title": "3.3 Pydantic 请求/响应模型",
            "description": "用 Pydantic 定义 UserIn / UserOut，让非法年龄自动返回 422，并控制响应字段。"
          },
          {
            "key": "http-query-status",
            "title": "3.4 路径参数、查询参数与状态码",
            "description": "实现列表与详情接口，用 Query 校验分页参数，用 HTTPException 返回 404。"
          },
          {
            "key": "http-errors-deps",
            "title": "3.5 错误处理与依赖注入",
            "description": "用 Depends 抽取 API Key 校验，未授权返回 401，授权后返回当前用户。"
          },
          {
            "key": "sql-basics",
            "title": "3.6 PostgreSQL 与 SQL 基础",
            "description": "用 SQL 建任务表、插入和查询。课堂沙箱用 SQLite 兼容语法演练，生产连接 PostgreSQL。"
          },
          {
            "key": "sqlalchemy-crud",
            "title": "3.7 SQLAlchemy CRUD",
            "description": "用 SQLAlchemy 2.0 定义 Task 模型，完成任务创建、列表和完成状态更新。沙箱用 SQLite 内存库。"
          },
          {
            "key": "api-testclient",
            "title": "3.8 API 测试与 TestClient",
            "description": "为现成的任务 API 写测试，覆盖健康检查、创建、查询和 404 路径。"
          }
        ]
      },
      {
        "key": "python-engineering",
        "title": "工程化与 Capstone",
        "description": "把代码组织成可配置、可观测、可测试、可部署的项目，最后独立完成一个任务管理 API。",
        "category": null,
        "lessons": [
          {
            "key": "config-env",
            "title": "4.1 项目结构、配置与环境变量",
            "description": "把数据库地址和调试开关从代码中抽离到环境变量，理解 12-factor 配置。"
          },
          {
            "key": "logging-middleware",
            "title": "4.2 日志与异常中间件",
            "description": "给 FastAPI 加请求日志中间件，记录方法和路径，为后续排障打基础。"
          },
          {
            "key": "api-key-auth",
            "title": "4.3 简单鉴权",
            "description": "用 API Key 依赖保护 /me 接口，正确区分 401 未认证和 200 成功。"
          },
          {
            "key": "pagination-filter",
            "title": "4.4 分页、过滤与排序",
            "description": "实现分页和排序的纯函数，处理页码、每页数量与非法参数。"
          },
          {
            "key": "dockerfile-generator",
            "title": "4.5 Dockerfile 与容器运行",
            "description": "生成一个可构建的 Python Web Dockerfile：安装依赖、非 root 运行、暴露端口。"
          },
          {
            "key": "github-actions-ci",
            "title": "4.6 GitHub Actions CI",
            "description": "生成一个最小 CI 配置：检出代码、安装 Python、安装依赖并运行 pytest。"
          },
          {
            "key": "quality-refactor",
            "title": "4.7 代码质量与重构",
            "description": "把标题清洗和状态统计拆成小函数，让聚合逻辑更清晰、更容易测试。"
          },
          {
            "key": "capstone-tasks",
            "title": "4.8 Capstone：任务管理 API",
            "description": "独立完成带创建、列表、详情、更新、删除的任务 API。课堂用内存仓库，生产替换为 PostgreSQL。"
          }
        ]
      },
      {
        "key": "python-advanced",
        "title": "Python 工程进阶",
        "description": "在 30 节核心课后继续练习 dataclass、生成器、装饰器、上下文管理、并发、异步与命令行。每节课都有真实 pytest 校验，属于进阶选修，不计入当前就业证书的 30 节核心。",
        "category": null,
        "lessons": [
          {
            "key": "dataclass-aggregate",
            "title": "5.1 dataclass 与订单聚合",
            "description": "用 dataclass 表达订单，并聚合总件数与总金额，练习结构化数据与生成器表达式。"
          },
          {
            "key": "generator-chunks",
            "title": "5.2 生成器与分批处理",
            "description": "实现按固定大小切分的生成器，理解 yield、惰性求值与非法批次大小。"
          },
          {
            "key": "decorator-retry",
            "title": "5.3 装饰器与重试",
            "description": "实现一个不带 sleep 的重试装饰器，练习闭包、可变参数和异常重新抛出。"
          },
          {
            "key": "context-manager-order",
            "title": "5.4 上下文管理器",
            "description": "用 @contextmanager 记录进入与退出顺序，并验证异常路径也会执行清理。"
          },
          {
            "key": "protocol-greeter",
            "title": "5.5 Protocol 与结构化类型",
            "description": "用 Protocol 描述“有 name 属性”的对象，并写不依赖具体类的 greet_all。"
          },
          {
            "key": "exception-chain",
            "title": "5.6 自定义异常与异常链",
            "description": "把底层 ValueError 包装成业务异常，并用 raise ... from ... 保留原始原因。"
          },
          {
            "key": "json-store",
            "title": "5.7 JSON 文件持久化",
            "description": "用 pathlib 与 json 保存和读取 UTF-8 文件，练习目录创建、中文与嵌套数据。"
          },
          {
            "key": "thread-pool-map",
            "title": "5.8 线程池并行计算",
            "description": "用 ThreadPoolExecutor.map 并行计算平方，并保持结果与输入顺序一致。"
          },
          {
            "key": "async-gather",
            "title": "5.9 asyncio.gather 并发",
            "description": "用 async/await 与 asyncio.gather 并发处理一组值，练习协程和结果收集。"
          },
          {
            "key": "cli-args",
            "title": "5.10 argparse 命令行参数",
            "description": "用 argparse 解析必填参数、整数默认值和布尔开关，返回可断言的字典。"
          }
        ]
      },
      {
        "key": "python-fastapi-advanced",
        "title": "FastAPI 进阶",
        "description": "从单文件路由走向可维护 API：路由分组、依赖注入、分页、过滤、统一错误、请求 ID、后台任务、API Key、生命周期与请求体校验。属于进阶选修，不计入当前 30 节就业核心。",
        "category": null,
        "lessons": [
          {
            "key": "router-prefix",
            "title": "6.1 APIRouter 与路由前缀",
            "description": "把资源路由放进 APIRouter，再用 include_router 挂到 /api 前缀下，练习模块化路由。"
          },
          {
            "key": "dependency-settings",
            "title": "6.2 依赖注入复用配置",
            "description": "用 Depends 把配置读取抽成依赖，并用 dependency_overrides 在测试中替换。"
          },
          {
            "key": "pagination-model",
            "title": "6.3 分页响应模型",
            "description": "用 Pydantic 响应模型描述分页结果，并实现 limit/offset 查询参数。"
          },
          {
            "key": "search-filter",
            "title": "6.4 搜索、过滤与组合查询",
            "description": "实现 q 与 done 两个可选查询参数，并处理组合过滤和无结果场景。"
          },
          {
            "key": "error-envelope",
            "title": "6.5 统一错误响应",
            "description": "注册 HTTPException 处理器，把错误统一成 {error: {code, message}} 结构。"
          },
          {
            "key": "request-id",
            "title": "6.6 中间件与请求 ID",
            "description": "编写 HTTP 中间件，为每个响应补上 X-Request-ID，并复用客户端传入的 ID。"
          },
          {
            "key": "background-task",
            "title": "6.7 后台任务",
            "description": "用 BackgroundTasks 在响应返回后记录任务，理解“先响应、后处理”的边界。"
          },
          {
            "key": "api-key",
            "title": "6.8 API Key 鉴权依赖",
            "description": "用 Header 读取 X-API-Key，写一个可复用的鉴权依赖并返回 401。"
          },
          {
            "key": "lifespan-health",
            "title": "6.9 lifespan 与健康检查",
            "description": "用 lifespan 管理启动/关闭状态，并让健康检查读取 app.state。"
          },
          {
            "key": "body-validation",
            "title": "6.10 请求体校验与默认值",
            "description": "用 Pydantic Field 限制标题长度和优先级范围，验证 422 错误路径。"
          }
        ]
      },
      {
        "key": "python-pytest-advanced",
        "title": "pytest 进阶",
        "description": "从“会写断言”进阶到“会组织测试”：参数化、fixture 工厂与清理、monkeypatch、capsys、tmp_path、异常消息、approx 和测试类。你编写测试文件，服务端用隐藏测试校验被测模块。",
        "category": null,
        "lessons": [
          {
            "key": "parametrize-slug",
            "title": "7.1 多参数 parametrize",
            "description": "为 slugify 编写多组输入输出测试，练习 parametrize 的元组参数与用例命名。"
          },
          {
            "key": "fixture-factory",
            "title": "7.2 fixture 工厂",
            "description": "写一个返回工厂函数的 fixture，让每个测试按需创建不同角色的用户。"
          },
          {
            "key": "fixture-yield-cleanup",
            "title": "7.3 yield fixture 与清理",
            "description": "用 yield fixture 为每个测试提供空列表，并在测试结束后清空，隔离测试状态。"
          },
          {
            "key": "monkeypatch-env",
            "title": "7.4 monkeypatch 环境变量",
            "description": "用 monkeypatch.setenv 和 delenv 测试配置读取的默认值与覆盖值。"
          },
          {
            "key": "capsys-output",
            "title": "7.5 capsys 捕获输出",
            "description": "用 capsys 读取 print 到 stdout 的内容，并精确断言换行与格式。"
          },
          {
            "key": "raises-match",
            "title": "7.6 pytest.raises 消息匹配",
            "description": "用 `pytest.raises(..., match=...)` 同时验证异常类型和错误消息。"
          },
          {
            "key": "approx-average",
            "title": "7.7 pytest.approx 浮点比较",
            "description": "用 pytest.approx 比较浮点平均值，避免二进制浮点误差导致误报。"
          },
          {
            "key": "tmp-path-note",
            "title": "7.8 tmp_path 文件测试",
            "description": "用 tmp_path 创建临时文件，测试保存与读取，避免污染项目目录。"
          },
          {
            "key": "parametrize-ids",
            "title": "7.9 pytest.param 与用例 ID",
            "description": "用 pytest.param 给边界用例命名，让报告直接显示 pass/fail 边界。"
          },
          {
            "key": "test-class-cart",
            "title": "7.10 测试类与 setup_method",
            "description": "用测试类和 setup_method 组织购物车测试，让每个测试拿到新的 Cart。"
          }
        ]
      },
      {
        "key": "python-database-advanced",
        "title": "数据库进阶",
        "description": "从 SQL 到 SQLAlchemy：GROUP BY、JOIN、事务、窗口函数、UPSERT、ORM 查询、关系、分页与聚合。课堂用 SQLite 内存库保证可重复，语法可直接迁移到 PostgreSQL。属于进阶选修，不计入当前 30 节就业证书。",
        "category": null,
        "lessons": [
          {
            "key": "sql-group-by",
            "title": "8.1 GROUP BY 聚合",
            "description": "按部门汇总薪资，练习 GROUP BY、SUM 与 ORDER BY。"
          },
          {
            "key": "sql-join",
            "title": "8.2 JOIN 关联查询",
            "description": "把 customers 与 orders 连接起来，返回客户名、订单标题和金额。"
          },
          {
            "key": "sql-transaction",
            "title": "8.3 事务与回滚",
            "description": "实现账户转账：余额不足时回滚，成功时两条 UPDATE 同时生效。"
          },
          {
            "key": "sql-window-rank",
            "title": "8.4 窗口函数取每组第一名",
            "description": "用 ROW_NUMBER 窗口函数找出每个部门薪资最高的员工。"
          },
          {
            "key": "sql-upsert",
            "title": "8.5 UPSERT 插入或更新",
            "description": "用 ON CONFLICT 实现配置项写入：不存在则插入，存在则覆盖值。"
          },
          {
            "key": "sqlalchemy-select",
            "title": "8.6 SQLAlchemy 2.0 select",
            "description": "定义 User 模型，用 select、where 和 order_by 查询成年人。"
          },
          {
            "key": "sqlalchemy-relationship",
            "title": "8.7 ORM 一对多关系",
            "description": "定义 User.posts 与 Post.user 的双向关系，并通过关系读取某人的文章标题。"
          },
          {
            "key": "sqlalchemy-transaction",
            "title": "8.8 SQLAlchemy 事务",
            "description": "用 Session 实现账户转账，成功 commit、失败 rollback，并验证余额不变。"
          },
          {
            "key": "sqlalchemy-pagination",
            "title": "8.9 SQLAlchemy 分页",
            "description": "用 order_by、limit、offset 实现稳定的用户分页，并处理超出范围的页。"
          },
          {
            "key": "sqlalchemy-aggregate",
            "title": "8.10 ORM 聚合与 outer join",
            "description": "用 outer join 和 group_by 统计每个用户的文章数，包括 0 篇文章的用户。"
          }
        ]
      },
      {
        "key": "python-stdlib",
        "title": "Python 标准库实战",
        "description": "不装第三方包也能解决大部分工程问题：路径扫描、配置合并、CSV 汇总、日期计算、正则提取、计数、分批、子进程、命令行参数与缓存。属于进阶选修，不计入当前 30 节就业证书。",
        "category": null,
        "lessons": [
          {
            "key": "pathlib-scan",
            "title": "9.1 pathlib 递归扫描",
            "description": "用 Path.rglob 找出目录下所有 Markdown 文件，返回排序后的相对路径。"
          },
          {
            "key": "json-config",
            "title": "9.2 JSON 配置合并",
            "description": "读取 JSON 配置文件并覆盖默认值；文件不存在时直接返回默认配置。"
          },
          {
            "key": "csv-summary",
            "title": "9.3 CSV 汇总",
            "description": "用 csv.DictReader 读取 name,amount，返回条数与总额。"
          },
          {
            "key": "datetime-window",
            "title": "9.4 日期区间计算",
            "description": "解析 ISO 日期并计算包含首尾的天数，覆盖闰年与跨月。"
          },
          {
            "key": "regex-extract",
            "title": "9.5 正则提取邮箱",
            "description": "从一段文本中提取邮箱，去重后排序，练习 re.findall 与集合。"
          },
          {
            "key": "collections-count",
            "title": "9.6 Counter 词频统计",
            "description": "用正则切词并用 Counter 返回出现次数最多的 N 个词。"
          },
          {
            "key": "itertools-batches",
            "title": "9.7 itertools 分批",
            "description": "用 islice 把任意可迭代对象切成固定大小的批次，处理不能切片的数据流。"
          },
          {
            "key": "subprocess-python",
            "title": "9.8 subprocess 子进程",
            "description": "用 sys.executable 启动一个隔离的 Python 进程，捕获标准输出并检查退出码。"
          },
          {
            "key": "argparse-parse",
            "title": "9.9 argparse 命令行参数",
            "description": "构建带必填参数、类型转换和默认值的命令行解析器，并返回字典。"
          },
          {
            "key": "functools-cache",
            "title": "9.10 functools 缓存",
            "description": "用 lru_cache 缓存递归斐波那契，观察 cache_info 的命中次数。"
          }
        ]
      },
      {
        "key": "python-docker",
        "title": "Docker 与部署",
        "description": "把 FastAPI 项目装进可复现的容器：Dockerfile、多阶段构建、.dockerignore、Compose、环境变量、健康检查、备份、资源限制、上线清单与回滚。属于进阶选修，不计入当前 30 节就业证书。",
        "category": null,
        "lessons": [
          {
            "key": "dockerfile-basic",
            "title": "10.1 第一个 Dockerfile",
            "description": "生成一个可复现的 Python 3.13 Slim 镜像：安装依赖、复制代码、暴露端口并启动 uvicorn。"
          },
          {
            "key": "dockerfile-multistage",
            "title": "10.2 多阶段构建",
            "description": "在 builder 阶段构建 wheel，在 runtime 阶段只安装 wheel，减少镜像体积。"
          },
          {
            "key": "dockerignore",
            "title": "10.3 .dockerignore",
            "description": "排除 Git、虚拟环境、缓存、密钥和测试产物，避免把无关文件打进构建上下文。"
          },
          {
            "key": "compose-api-db",
            "title": "10.4 Compose 编排 API 与数据库",
            "description": "生成 docker compose 配置：API 依赖数据库健康检查，数据库使用卷持久化。"
          },
          {
            "key": "env-settings",
            "title": "10.5 环境变量与配置校验",
            "description": "从环境变量读取端口、数据库地址和调试开关，非法端口或缺失必填项直接报错。"
          },
          {
            "key": "healthcheck-contract",
            "title": "10.6 健康检查契约",
            "description": "实现统一健康检查判断：HTTP 200 且 JSON 中 status 为 ok 才算健康。"
          },
          {
            "key": "backup-command",
            "title": "10.7 数据库备份命令",
            "description": "生成 docker exec + pg_dump 备份命令，处理容器名、数据库名和输出路径。"
          },
          {
            "key": "container-limits",
            "title": "10.8 容器资源限制",
            "description": "生成 docker run 的资源限制参数：内存、CPU、PID 上限与权限收敛。"
          },
          {
            "key": "deploy-checklist",
            "title": "10.9 上线前配置检查",
            "description": "检查生产环境是否缺少数据库、密钥和监控配置，并返回可读的缺失清单。"
          },
          {
            "key": "blue-green-rollback",
            "title": "10.10 蓝绿发布与回滚",
            "description": "实现蓝绿槽位切换与历史回滚，保证发布失败时能回到上一个稳定版本。"
          }
        ]
      },
      {
        "key": "python-ci",
        "title": "CI 与质量",
        "description": "让每次提交都自动跑测试、lint、类型检查和覆盖率门禁，并生成可追溯的构建产物与发布摘要。属于进阶选修，不计入当前 30 节就业证书。",
        "category": null,
        "lessons": [
          {
            "key": "ci-workflow",
            "title": "11.1 第一个 GitHub Actions",
            "description": "生成 push / pull_request 触发的测试工作流：检出代码、安装 Python、缓存 pip、运行 pytest。"
          },
          {
            "key": "ci-matrix",
            "title": "11.2 测试矩阵",
            "description": "用 matrix 同时测试 Python 3.11、3.12、3.13，避免只兼容当前解释器。"
          },
          {
            "key": "cache-key",
            "title": "11.3 依赖缓存键",
            "description": "用锁文件内容生成稳定缓存键：同一锁文件命中同一键，内容变化自动失效。"
          },
          {
            "key": "quality-gate",
            "title": "11.4 质量门禁",
            "description": "把测试失败、lint 错误和类型错误汇总成门禁结果，任一失败就阻止合并。"
          },
          {
            "key": "coverage-gate",
            "title": "11.5 覆盖率门禁",
            "description": "校验覆盖率在 0–100 之间，并按阈值返回通过状态与提示。"
          },
          {
            "key": "artifact-name",
            "title": "11.6 构建产物命名",
            "description": "把分支名清洗成安全的 artifact 名称，处理斜杠、空格、大小写和超长分支。"
          },
          {
            "key": "semver-bump",
            "title": "11.7 语义化版本",
            "description": "校验 X.Y.Z 版本并递增 patch，拒绝两位以上前导零和预发布后缀。"
          },
          {
            "key": "changelog-group",
            "title": "11.8 变更日志分组",
            "description": "按 Conventional Commits 前缀把提交分成 features、fixes、docs 三组。"
          },
          {
            "key": "deploy-gate",
            "title": "11.9 发布门禁",
            "description": "只有测试通过、覆盖率达标且没有高危漏洞时才允许部署。"
          },
          {
            "key": "pipeline-summary",
            "title": "11.10 流水线摘要",
            "description": "把各阶段状态渲染成 Markdown 摘要，成功用 ✅、失败用 ❌、跳过用 ⏭️。"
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
    "runtime": "junit",
    "chapters": [
      {
        "key": "java-basics",
        "title": "Java 基础",
        "description": "从类、方法、条件、循环到数组与异常，先运行示例看输出，再用 JUnit 5 验证每一步。",
        "category": null,
        "lessons": [
          {
            "key": "hello",
            "title": "第一个 Java 类",
            "description": "实现 greet 方法，理解 public class、static 方法与字符串拼接。"
          },
          {
            "key": "variables",
            "title": "变量与分支",
            "description": "用 int 参数和 if/else 实现分数等级，覆盖 90、60 两个边界。"
          },
          {
            "key": "conditionals",
            "title": "条件判断与最大值",
            "description": "实现 maxOfThree，练习布尔表达式和方法返回值。"
          },
          {
            "key": "loops",
            "title": "循环与累加",
            "description": "用 for 循环实现 sumTo，理解循环边界和非正数输入。"
          },
          {
            "key": "arrays",
            "title": "数组与空值",
            "description": "计算 int 数组平均值；空数组和 null 都返回 0。"
          },
          {
            "key": "methods",
            "title": "方法拆分与素数",
            "description": "把判断逻辑封装成 isPrime，练习提前返回。"
          },
          {
            "key": "classes",
            "title": "类、字段与构造器",
            "description": "补全 User 类并实现 describeUser，理解对象字段与 getter。"
          },
          {
            "key": "exceptions",
            "title": "异常处理",
            "description": "把字符串转成整数，解析失败或 null 时安全返回 0。"
          }
        ]
      },
      {
        "key": "java-junit",
        "title": "JUnit 5 测试",
        "description": "先运行示例理解断言 API，再用真实 JUnit 5 写断言、参数化测试和异常测试。",
        "category": null,
        "lessons": [
          {
            "key": "first-test",
            "title": "第一个 JUnit 测试",
            "description": "实现 Calculator.add，让可见 JUnit 测试从红变绿。"
          },
          {
            "key": "assertions",
            "title": "断言与边界",
            "description": "实现 classify，用 assertEquals 覆盖 null、零、正数和负数。"
          },
          {
            "key": "parameterized",
            "title": "参数化测试",
            "description": "实现 isEven，用 @ParameterizedTest 一次覆盖多组输入。"
          },
          {
            "key": "exception-test",
            "title": "异常测试",
            "description": "实现 requirePositive，用 assertThrows 验证非法参数会抛异常。"
          }
        ]
      },
      {
        "key": "java-collections",
        "title": "集合与泛型",
        "description": "用 List、Map、Set 与泛型处理一组数据，先运行示例看结果，再用测试验证边界。",
        "category": null,
        "lessons": [
          {
            "key": "list",
            "title": "List 与过滤",
            "description": "从整数列表中筛出偶数，练习 List、ArrayList 与 null 边界。"
          },
          {
            "key": "map",
            "title": "Map 与计数",
            "description": "统计单词出现次数，练习 HashMap、getOrDefault 与大小写归一化。"
          },
          {
            "key": "set",
            "title": "Set 与去重排序",
            "description": "用 TreeSet 去重并排序，理解集合与 List 的区别。"
          },
          {
            "key": "generics",
            "title": "泛型方法",
            "description": "实现泛型 firstOrNull，理解类型参数与空列表返回值。"
          },
          {
            "key": "group-by-length",
            "title": "Map 分组",
            "description": "按单词长度分组，练习 computeIfAbsent 与 TreeMap 的稳定顺序。"
          }
        ]
      },
      {
        "key": "java-oop",
        "title": "面向对象进阶",
        "description": "用继承、接口、多态、record 与 enum 组织可扩展的对象模型，先运行示例观察行为，再用测试验证扩展点。",
        "category": null,
        "lessons": [
          {
            "key": "inheritance",
            "title": "继承与抽象类",
            "description": "让 Circle、Rectangle 继承 Shape，并通过抽象方法计算面积。"
          },
          {
            "key": "interface",
            "title": "接口与折扣",
            "description": "用 Discount 接口统一折扣策略，并让 lambda 与实现类都能接入。"
          },
          {
            "key": "polymorphism",
            "title": "多态与接口列表",
            "description": "用 Animal 接口统一 Dog、Cat，体会同一调用在不同对象上的不同行为。"
          },
          {
            "key": "records-enums",
            "title": "Record 与 Enum",
            "description": "用 record 表达不可变区间，用 enum 表达有限方向与转向规则。"
          }
        ]
      },
      {
        "key": "java-functional",
        "title": "函数式与常用类",
        "description": "用 lambda、Stream、Optional 与 java.time 写出更简洁的 Java 21 代码，先运行示例看输出，再用测试覆盖边界。",
        "category": null,
        "lessons": [
          {
            "key": "lambda",
            "title": "Lambda 与函数式接口",
            "description": "定义 StringRule，让 lambda、方法引用都成为可替换的字符串规则。"
          },
          {
            "key": "stream-filter",
            "title": "Stream 过滤与排序",
            "description": "用 Stream 的 filter、map、distinct、sorted 处理名字列表。"
          },
          {
            "key": "stream-map",
            "title": "Stream 映射与解析",
            "description": "把字符串流映射为整数，跳过空白和非法数字。"
          },
          {
            "key": "optional",
            "title": "Optional 与查找",
            "description": "用 Optional 表达“可能找不到”，避免把 null 当成正常返回值。"
          },
          {
            "key": "date-time",
            "title": "java.time 日期计算",
            "description": "用 LocalDate 与 ChronoUnit 计算天数差，并格式化 ISO 日期。"
          }
        ]
      },
      {
        "key": "java-junit-advanced",
        "title": "JUnit 5 进阶",
        "description": "用生命周期、嵌套测试、Mockito 与 assertAll 组织更接近真实项目的测试，先运行示例观察行为，再写测试。",
        "category": null,
        "lessons": [
          {
            "key": "lifecycle",
            "title": "生命周期与测试隔离",
            "description": "实现 Counter，用 @BeforeEach / @AfterEach 保证每个测试都从干净状态开始。"
          },
          {
            "key": "nested",
            "title": "嵌套测试与栈",
            "description": "实现 SimpleStack，用 @Nested 按“空栈 / 有元素”组织测试场景。"
          },
          {
            "key": "mockito",
            "title": "Mockito 替身",
            "description": "用 Mockito 替换 UserRepository，验证 UserService 的返回值和依赖调用。"
          },
          {
            "key": "assert-all",
            "title": "AssertAll 聚合断言",
            "description": "实现资料校验，用 assertAll 一次报告多个字段的错误，而不是在第一个失败处停下。"
          }
        ]
      },
      {
        "key": "java-spring",
        "title": "Spring Boot 与 JPA 实战",
        "description": "从启动类、REST Controller、依赖注入到 JPA、事务、异常处理与 CORS，先运行真实 Spring Boot 应用看接口与 Bean 输出，再用测试验证每一层。",
        "category": null,
        "lessons": [
          {
            "key": "spring-boot-start",
            "title": "Spring Boot 启动类",
            "description": "写一个 @SpringBootApplication 启动类，并让 Spring 上下文真正加载。"
          },
          {
            "key": "spring-rest-controller",
            "title": "REST Controller 与 MockMvc",
            "description": "用 @RestController / @GetMapping 暴露 /hello，并用 MockMvc 验证状态码与响应体。"
          },
          {
            "key": "spring-service-di",
            "title": "Service 与构造器注入",
            "description": "把业务逻辑放进 @Service，通过构造器注入 Repository，并用 Spring 上下文验证装配。"
          },
          {
            "key": "spring-validation",
            "title": "Bean Validation 参数校验",
            "description": "用 @NotBlank / @Min / @Max 声明约束，并用 Validator 验证合法与非法输入。"
          },
          {
            "key": "spring-jpa-entity",
            "title": "JPA 实体与 @DataJpaTest",
            "description": "把 Lesson 声明为 @Entity，用 TestEntityManager 验证持久化与主键生成。"
          },
          {
            "key": "spring-jpa-repository",
            "title": "Repository 派生查询",
            "description": "写一个 JpaRepository 接口与 findByTitle 派生查询，用 MySQL 验证真实 SQL 行为。"
          },
          {
            "key": "spring-transaction",
            "title": "事务边界与回滚",
            "description": "在 @Transactional 方法里先写入再抛异常，验证整个事务回滚。"
          },
          {
            "key": "spring-exception-handler",
            "title": "全局异常处理",
            "description": "用 @RestControllerAdvice 把 IllegalArgumentException 映射为 400 错误信封。"
          },
          {
            "key": "spring-config-properties",
            "title": "类型安全配置",
            "description": "用 @ConfigurationProperties 绑定 app.name / app.retries，并通过 ApplicationContextRunner 验证。"
          },
          {
            "key": "spring-cors",
            "title": "CORS 跨域配置",
            "description": "用 WebMvcConfigurer 为 /api/** 放行指定来源，并用预检请求验证响应头。"
          }
        ]
      }
    ]
  }
];

export const catalogChapters: CatalogChapter[] = catalogTracks.find((track) => track.key === 'vitest')?.chapters ?? [];

/**
 * 章节导读：给每条轨道、每个章节一份可复用的知识地图。
 *
 * 课时编辑器适合练手，但只靠一句 description 和两条 tips 不足以解释
 * “这一章在解决什么问题”。这里把每章的目标、核心概念和常见坑集中起来，
 * 在课时页以折叠卡呈现；内容只讲公开知识，不包含答案或隐藏测试。
 */
export interface ChapterGuideConcept {
  name: string;
  detail: string;
}

export interface ChapterGuide {
  goal: string;
  concepts: ChapterGuideConcept[];
  pitfalls: string[];
}

const guide = (
  goal: string,
  concepts: [string, string][],
  pitfalls: string[],
): ChapterGuide => ({
  goal,
  concepts: concepts.map(([name, detail]) => ({ name, detail })),
  pitfalls,
});

export const CHAPTER_GUIDES: Record<string, ChapterGuide> = {
  // ── 前端基础 12 章 ──────────────────────────────────────────────
  'html-foundations': guide(
    '写出结构清晰、可被搜索引擎和辅助技术理解的 HTML，而不是一堆 div。',
    [
      ['语义化骨架', 'header/nav/main/aside/footer 表达页面区域，标题层级表达内容从属关系。'],
      ['可访问性', 'label 绑定表单控件，图片有 alt，交互元素优先用原生 button/a。'],
      ['表单与表格', 'fieldset/legend 分组，table 用 caption 和 th 说明行列含义。'],
    ],
    ['用 div 加 onClick 冒充按钮，键盘和读屏都无法操作。', '标题从 h1 直接跳到 h3，破坏文档大纲。'],
  ),
  'css-layout': guide(
    '用盒模型、Flex、Grid 和设计变量搭出可复用、可响应式的页面布局。',
    [
      ['盒模型', 'content-box 的 width 只含内容；border-box 把 padding 和 border 算进去，布局更可控。'],
      ['Flex 与 Grid', 'Flex 适合一维排列和空间分配；Grid 适合二维行列与重复轨道。'],
      ['设计变量', '用 CSS 自定义属性集中管理颜色、间距、圆角，主题切换只改变量。'],
    ],
    ['忘记 box-sizing: border-box，导致加 padding 后卡片溢出。', 'Grid 用固定 px 写死列宽，窄屏直接横向滚动。'],
  ),
  'javascript-core': guide(
    '掌握数组、字符串、闭包与不可变数据，写出可预测的业务函数。',
    [
      ['数组高阶函数', 'map/filter/reduce 表达“转换—筛选—聚合”，比手写循环更贴近意图。'],
      ['闭包', '函数记住定义时的词法环境；循环里创建函数时要关注每次迭代的绑定。'],
      ['不可变更新', '不要原地 sort/push 共享数据；先复制再修改，避免调用方被意外影响。'],
    ],
    ['误以为 sort() 返回新数组，实际它原地修改。', '用 == 比较对象或数组，永远得不到结构相等。'],
  ),
  'javascript-advanced': guide(
    '处理事件、并发、迭代器与错误，让 JavaScript 在真实业务复杂度下仍然可控。',
    [
      ['事件订阅', 'on/off 成对出现；退订时要使用同一个函数引用，否则监听器会泄漏。'],
      ['并发控制', 'Promise.all 快速失败，allSettled 收集全部结果；并发数要有限制。'],
      ['错误边界', '异步错误必须 catch 或交给统一错误处理，不能静默吞掉。'],
    ],
    ['在循环里给同一个元素重复 addEventListener，回调执行多次。', '把 Promise 放进 forEach 却不 await，测试在请求完成前就结束。'],
  ),
  'typescript-foundations': guide(
    '用联合类型、泛型、工具类型和可辨识联合，把运行时错误提前到编辑器。',
    [
      ['类型收窄', 'typeof、in、instanceof 和判别字段可以把宽类型缩窄到具体分支。'],
      ['泛型', '用类型参数表达“输入与输出之间的关系”，而不是把所有东西写成 any。'],
      ['工具类型', 'Partial/Pick/Omit/Record 从已有类型派生新类型，避免重复声明。'],
    ],
    ['用 as 强行断言绕过错误，运行时仍然会炸。', '把可选属性当成一定存在，忘记处理 undefined。'],
  ),
  'browser-network': guide(
    '理解 URL、fetch、浏览器存储和事件委托，打通前端与真实浏览器、后端接口。',
    [
      ['URL 与查询参数', '路径、查询串、hash 各有语义；拼接参数必须 encodeURIComponent。'],
      ['fetch', '要检查 response.ok，区分网络错误与 HTTP 错误；跨域请求受 CORS 约束。'],
      ['存储与事件', 'localStorage 同步且只存字符串；事件委托利用冒泡减少监听器。'],
    ],
    ['只判断 fetch 是否 reject，忽略 4xx/5xx 仍然是“成功响应”。', '把 token 或隐私数据直接塞进 URL 查询串。'],
  ),
  'react-foundations': guide(
    '建立组件、状态、受控表单和列表渲染的 React 心智模型。',
    [
      ['组件与 props', '组件是输入 props 返回 UI 的函数；props 只读，不要直接修改。'],
      ['状态', 'state 触发重新渲染；能从 props 算出的值不要重复存进 state。'],
      ['受控表单', 'value 由 state 驱动，onChange 更新 state，表单成为可预测的数据流。'],
    ],
    ['用数组下标当 key，列表重排后组件状态错位。', '在 effect 里读取旧 state，形成 stale closure。'],
  ),
  'frontend-engineering': guide(
    '让前端项目可配置、可缓存、可上线，而不是只能在本机跑。',
    [
      ['环境变量', '只有公开前缀的变量会进入前端 bundle；密钥必须留在服务端。'],
      ['防抖与节流', '防抖等停止输入，节流按固定频率执行；清理定时器同样重要。'],
      ['请求缓存', '缓存 key 要包含影响结果的参数；失效策略比“永不更新”更难。'],
    ],
    ['把 API key 写进 VITE_ 变量，构建后人人可见。', '组件卸载后定时器仍触发 setState。'],
  ),
  'react-advanced': guide(
    '用自定义 Hook、Effect 清理、Context + Reducer 和错误边界处理真实 React 应用的状态与失败。',
    [
      ['自定义 Hook', '把可复用的状态逻辑抽成 useXxx，返回值和依赖要稳定、可测试。'],
      ['Effect 清理', '订阅、定时器、请求都要在 cleanup 中释放，避免重复执行和内存泄漏。'],
      ['错误边界', '渲染期错误用 ErrorBoundary 兜底；事件和异步错误仍需 try/catch。'],
    ],
    ['依赖数组写空却读取外部变量，闭包永远拿到第一次的值。', 'Context value 每次渲染新建对象，所有消费者都重渲染。'],
  ),
  'nextjs-architecture': guide(
    '理解 App Router 的 Server/Client Component 边界、Route Handler 与缓存失效。',
    [
      ['Server Component', '默认在服务端渲染，可直接读数据；不能使用浏览器 API 和事件处理。'],
      ['Client Component', '文件顶部写 use client 才进入客户端；只把真正需要交互的部分下放。'],
      ['Route Handler 与缓存', 'app/api/**/route.ts 提供 HTTP 接口；revalidate 控制缓存何时失效。'],
    ],
    ['在 Server Component 里使用 useState 或 onClick。', '把整个页面标成 client，失去服务端渲染与数据读取优势。'],
  ),
  'state-management': guide(
    '从可订阅 Store、选择器、乐观更新到撤销历史，理解状态管理库背后的最小机制。',
    [
      ['可订阅 Store', 'getState/subscribe/setState 三件套；更新后通知订阅者。'],
      ['选择器', '只订阅自己需要的切片，避免任何字段变化都触发重渲染。'],
      ['乐观更新与回滚', '先更新 UI 提升体感，失败时按快照恢复，并给出错误反馈。'],
    ],
    ['直接修改 store 内部对象，订阅者收不到通知。', '选择器每次返回新对象，浅比较永远判定“变了”。'],
  ),
  'web-performance': guide(
    '把性能预算、可视区间、并发队列和错误上报写成可测试的纯逻辑。',
    [
      ['性能预算', '给 LCP/CLS/包体积设阈值，超限时在 CI 或运行时明确失败。'],
      ['可视区间', '只渲染视口附近的列表项，减少 DOM 数量与首屏成本。'],
      ['可观测性', '错误上报要采样、脱敏、带上下文；没有度量就无法优化。'],
    ],
    ['只在开发机测性能，忽略低端机和弱网。', '错误上报把用户输入或 token 一起发出去。'],
  ),

  // ── Vitest / 测试专项 20 章 ─────────────────────────────────────
  basics: guide(
    '从第一个测试开始，理解 describe/it/expect 与测试运行的基本反馈循环。',
    [
      ['测试结构', 'describe 分组、it 描述行为、expect 断言结果。'],
      ['运行反馈', '先让测试失败，确认它真的在验证目标行为，再改实现。'],
      ['测试隔离', '每个测试独立准备数据，不依赖执行顺序。'],
    ],
    ['一个 it 里塞进多个不相关断言，失败时难以定位。', '测试只断言“没有抛错”，没有验证具体结果。'],
  ),
  structure: guide(
    '用 beforeEach/afterEach、嵌套 describe 和辅助函数组织可维护的测试。',
    [
      ['生命周期', 'beforeEach 准备、afterEach 清理，保证测试间不污染。'],
      ['嵌套分组', '按行为或场景分组，让测试文件本身成为规格说明。'],
      ['测试数据工厂', '用工厂函数生成最小数据，避免复制大段 fixture。'],
    ],
    ['在 beforeEach 里创建共享可变对象，测试互相影响。', '过度嵌套 describe，读测试像读迷宫。'],
  ),
  mock: guide(
    '用 vi.fn/vi.mock/vi.spyOn 隔离外部依赖，同时不把测试变成“验证 mock 调用”。',
    [
      ['mock 类型', 'fn 替换函数，spyOn 监听真实对象方法，mock 替换模块。'],
      ['模块提升', 'vi.mock 会被提升到 import 之前，适合替换依赖模块。'],
      ['断言边界', '优先断言业务结果，必要时才断言依赖被如何调用。'],
    ],
    ['mock 了被测模块本身，测试没有验证真实实现。', '忘记 mockRestore，污染后续测试。'],
  ),
  async: guide(
    '正确等待 Promise、断言 reject，并处理并发与超时。',
    [
      ['await', '异步断言必须 await，否则测试可能在断言前结束。'],
      ['rejects/resolves', '用 await expect(promise).rejects.toThrow() 断言拒绝。'],
      ['并发', 'Promise.all 适合全部成功；allSettled 适合收集部分失败。'],
    ],
    ['测试函数忘记写 async/await，出现“通过但没执行”。', '用真实 setTimeout 等太久，应该用 fake timers 或可控 Promise。'],
  ),
  'array-object': guide(
    '用 toEqual/toContain/toMatchObject 等匹配器精确表达数组与对象断言。',
    [
      ['结构相等', 'toEqual 递归比较，toStrictEqual 还会比较 undefined 与原型。'],
      ['部分匹配', 'toMatchObject 只检查列出的字段，适合大对象中的关键契约。'],
      ['数组断言', 'toContain 检查元素，toHaveLength 检查长度，避免快照式大断言。'],
    ],
    ['用 toBe 比较对象，永远比较引用。', 'toEqual 比较包含随机时间戳的整个对象，测试不稳定。'],
  ),
  timers: guide(
    '用 fake timers 控制 setTimeout/setInterval，测试时间相关逻辑而不真的等待。',
    [
      ['启用与推进', 'vi.useFakeTimers() 后，用 advanceTimersByTime 推进时间。'],
      ['异步组合', '定时器回调里如果有 Promise，需要配合 await 让微任务执行。'],
      ['恢复', '测试结束 useRealTimers，避免影响其它测试。'],
    ],
    ['推进时间后没有 await，断言早于回调执行。', '在 fake timers 下用真实 sleep，测试直接卡住。'],
  ),
  snapshot: guide(
    '用快照锁定稳定结构，但避免把大而脆弱的输出变成“无脑更新”。',
    [
      ['适用场景', '稳定的序列化结构、错误信息、组件树片段适合快照。'],
      ['可读性', '快照应聚焦语义明确的部分，过大快照很难 review。'],
      ['更新策略', '快照变化必须人工确认，不能习惯性 -u。'],
    ],
    ['把包含时间、随机数、绝对路径的对象直接快照。', '用快照替代明确断言，失败时不知道到底哪里错了。'],
  ),
  advanced: guide(
    '掌握并发测试、自定义匹配器、测试扩展与更复杂的失败定位。',
    [
      ['并发', '并发测试要避免共享状态；每个用例使用独立数据。'],
      ['自定义匹配器', '把重复的领域断言封装成 expect.extend，提升可读性。'],
      ['失败定位', '善用 test.each、软断言和清晰的用例名。'],
    ],
    ['并发测试里共用同一个数据库事务，结果互相干扰。', '自定义匹配器吞掉错误信息，失败时无法定位。'],
  ),
  'coverage-advanced': guide(
    '理解行/分支/函数覆盖率，并用覆盖率发现遗漏而不是追求数字。',
    [
      ['覆盖率类型', '行覆盖看是否执行，分支覆盖看条件组合是否走到。'],
      ['未覆盖分析', '未覆盖行往往对应异常分支、边界条件或死代码。'],
      ['阈值', '覆盖率阈值应作为质量门禁的一部分，但不能替代行为断言。'],
    ],
    ['为了 100% 覆盖率写没有断言的测试。', '只看总覆盖率，忽略关键模块的分支覆盖。'],
  ),
  'test-doubles': guide(
    '区分 stub、spy、mock、fake，按测试目标选择最轻的替身。',
    [
      ['Stub', '提供可控返回值，隔离外部依赖。'],
      ['Spy', '保留真实实现并记录调用，适合观察副作用。'],
      ['Fake', '用简化实现替代真实组件，如内存仓库。'],
    ],
    ['所有依赖都用 mock，测试变成验证实现细节。', '用 spy 却不恢复，影响后续测试。'],
  ),
  fixture: guide(
    '用 fixture/工厂构建最小、可读、可复用的测试数据。',
    [
      ['最小数据', '只包含当前用例需要的字段，降低理解成本。'],
      ['工厂函数', '用 makeUser(overrides) 统一默认值，按需覆盖。'],
      ['清理', 'fixture 创建的临时资源要在 afterEach 释放。'],
    ],
    ['复制一份巨大 JSON 作为 fixture，没人知道哪些字段重要。', '多个测试共享同一个可变 fixture，互相污染。'],
  ),
  'vitest-vs-jest': guide(
    '理解 Vitest 与 Jest 的 API 相似性与差异，迁移时不踩配置坑。',
    [
      ['API 兼容', 'describe/it/expect 基本一致，mock 与配置方式有差异。'],
      ['ESM 与 Vite', 'Vitest 直接复用 Vite 转换链，对 ESM/TS 更友好。'],
      ['迁移检查', '重点检查 mock hoisting、环境配置、快照格式和覆盖率提供器。'],
    ],
    ['以为 Jest 配置可以原样复制，忽略 transform 与 alias。', '迁移后不重跑快照，误把格式差异当成回归。'],
  ),
  'test-strategy': guide(
    '用测试金字塔和风险优先级决定“测什么、测多深”。',
    [
      ['分层', '单元测试快而多，集成测试验证协作，E2E 只覆盖关键路径。'],
      ['风险优先', '先测金额、权限、数据一致性等高风险逻辑。'],
      ['成本', '测试维护成本也是成本；重复覆盖不增加信心。'],
    ],
    ['所有场景都写 E2E，反馈慢且不稳定。', '只追求单元测试数量，忽略模块之间的契约。'],
  ),
  'tdd-practice': guide(
    '用 Red-Green-Refactor 循环把需求拆成可验证的小步。',
    [
      ['Red', '先写一个会失败的测试，明确期望行为。'],
      ['Green', '写最小实现让测试通过，不提前设计。'],
      ['Refactor', '在测试保护下消除重复、改善命名与结构。'],
    ],
    ['一次写很多测试再一起实现，失去小步反馈。', '重构阶段改变行为却没有新增测试。'],
  ),
  'react-testing': guide(
    '用 Testing Library 从用户视角测试 React 组件的渲染、交互与异步。',
    [
      ['查询优先级', '优先 getByRole/getByLabelText，少用 test id。'],
      ['用户交互', '用 userEvent 模拟真实点击、输入和键盘操作。'],
      ['异步', '用 findBy/waitFor 等待 UI 更新，不用固定 sleep。'],
    ],
    ['断言组件内部 state 或实现细节，重构就碎。', '用 fireEvent 绕过真实事件序列，漏掉用户行为差异。'],
  ),
  'tdd-advanced': guide(
    '在更复杂的功能里实践 TDD：拆解验收条件、处理边界和回归。',
    [
      ['验收条件', '先把需求翻译成可观察的行为列表，再逐条写测试。'],
      ['三角测量', '用多个输入迫使实现从特例走向通用。'],
      ['回归', '修 bug 先写失败测试，确保修复后不会再次回归。'],
    ],
    ['测试写得太具体，实现稍变就失败。', '只测正常路径，边界和错误分支没有覆盖。'],
  ),
  'quality-lab': guide(
    '用变异测试、代码审查和测试质量指标发现“看起来绿但没用”的测试。',
    [
      ['变异测试', '人为注入缺陷，测试能杀死变异体才说明有检测能力。'],
      ['断言质量', '断言要验证行为结果，而不是只验证调用次数。'],
      ['审查', '关注测试的可读性、独立性、稳定性和失败信息。'],
    ],
    ['覆盖率很高但断言很弱，变异分数很低。', '测试依赖真实网络/时间，CI 上随机失败。'],
  ),
  projects: guide(
    '把多文件项目拆成可测试模块，并用测试保护重构与交付。',
    [
      ['模块边界', '按职责拆分，测试通过公开接口验证行为。'],
      ['测试组织', '单元测试贴近模块，集成测试覆盖关键协作。'],
      ['交付', '测试命令、覆盖率和 CI 配置要能被别人复现。'],
    ],
    ['所有逻辑塞进一个文件，测试只能端到端跑。', '测试依赖本地路径或私有数据，换机器就失败。'],
  ),
  'quality-gates': guide(
    '把测试、覆盖率、静态检查和构建串成合并前的质量门禁。',
    [
      ['门禁顺序', '安装依赖 → 类型检查 → 测试 → 构建，失败即停止。'],
      ['阈值', '覆盖率、变异分数、包体积阈值要写进配置并由 CI 执行。'],
      ['可复现', '锁文件、Node 版本和缓存 key 必须固定。'],
    ],
    ['门禁只在本地手动跑，合并时没有约束。', '缓存 key 不含锁文件哈希，依赖更新后仍用旧缓存。'],
  ),
  'playwright-e2e': guide(
    '用 Playwright 驱动真实浏览器，覆盖用户关键路径和跨页协作。',
    [
      ['定位器', '优先 getByRole/getByLabel，避免脆弱 CSS 选择器。'],
      ['等待', '用 expect(locator).toBeVisible() 自动等待，不用固定 sleep。'],
      ['隔离', '每个测试独立上下文，网络请求用 route 控制。'],
    ],
    ['用 page.waitForTimeout 代替条件等待，慢且不稳定。', '测试之间共享登录态或数据库，顺序一变就失败。'],
  ),

  // ── Python 11 章 ────────────────────────────────────────────────
  'python-basics': guide(
    '从函数、字符串、容器到模块，建立可测试的 Python 基本功。',
    [
      ['不可变与可变', 'tuple/str 不可变，list/dict/set 可变；默认参数不要用可变对象。'],
      ['容器操作', 'get/setdefault、切片、解包和推导式是日常高频工具。'],
      ['模块', '用 import 组织代码，入口逻辑放在 if __name__ == "__main__"。'],
    ],
    ['把可变 list 当默认参数，多次调用共享同一份数据。', '用 == 比较浮点数或复杂对象，忽略精度与结构。'],
  ),
  'python-pytest': guide(
    '用 pytest 的断言、fixture、参数化和异常断言写出可维护的测试。',
    [
      ['断言', '直接 assert 表达式，pytest 会给出详细失败信息。'],
      ['fixture', '用依赖注入准备数据与资源，scope 控制生命周期。'],
      ['参数化', 'parametrize 用多组输入覆盖边界，避免复制测试函数。'],
    ],
    ['fixture 里创建的资源没有 yield 清理。', '用 except 吞掉异常，测试永远通过。'],
  ),
  'python-fastapi': guide(
    '用 FastAPI 的类型声明构建可校验、可测试的 HTTP API。',
    [
      ['路径与查询参数', '类型注解驱动校验和文档，路径参数与查询参数语义不同。'],
      ['Pydantic 模型', '请求体/响应模型定义契约，错误默认返回 422。'],
      ['TestClient', '用 TestClient 直接测路由，不必真的启动外部服务器。'],
    ],
    ['把数据库连接或密钥硬编码在路由里。', '只测 200 正常路径，忽略校验失败和 404。'],
  ),
  'python-engineering': guide(
    '让 Python 项目可配置、可测试、可部署。',
    [
      ['配置', '环境变量管理连接串和密钥，代码里只读配置对象。'],
      ['日志', '结构化日志比 print 更适合排查生产问题。'],
      ['CI', '安装依赖、静态检查、测试、构建镜像按顺序执行。'],
    ],
    ['把密码提交进仓库。', 'CI 只跑测试不锁依赖版本，构建结果不可复现。'],
  ),
  'python-advanced': guide(
    '用 dataclass、生成器、装饰器、上下文管理器和异步处理更复杂的 Python 逻辑。',
    [
      ['dataclass', '自动生成 init/repr/eq，适合承载结构化数据。'],
      ['生成器', '用 yield 惰性产出，处理大文件或分页时降低内存。'],
      ['上下文管理器', 'with 保证资源成对获取/释放，异常时也能清理。'],
    ],
    ['生成器被多次消费，第二次遍历为空。', '装饰器忘记 functools.wraps，丢失函数元信息。'],
  ),
  'python-fastapi-advanced': guide(
    '用 APIRouter、依赖注入、分页和统一错误结构组织可扩展的 FastAPI 应用。',
    [
      ['Router', '按领域拆分路由，prefix/tags 统一管理。'],
      ['依赖注入', 'Depends 复用数据库会话、鉴权和公共参数。'],
      ['错误契约', '统一错误码/错误信封，让前端和测试有稳定预期。'],
    ],
    ['在路由函数里直接创建数据库连接，无法复用和测试。', '分页参数没有上限，恶意请求拖垮数据库。'],
  ),
  'python-pytest-advanced': guide(
    '掌握参数化、fixture 工厂、monkeypatch、capsys 和临时目录等进阶测试工具。',
    [
      ['fixture 工厂', '返回创建函数的 fixture，让每个用例拿到独立数据。'],
      ['monkeypatch', '临时替换环境变量、属性或函数，测试结束自动恢复。'],
      ['capsys/tmp_path', '捕获输出、使用临时目录，避免测试污染真实文件系统。'],
    ],
    ['fixture 作用域过大，测试之间共享可变状态。', 'monkeypatch 后手动恢复不完整，影响后续用例。'],
  ),
  'python-database-advanced': guide(
    '用 SQL 聚合、连接、事务、窗口函数和 SQLAlchemy 处理真实数据问题。',
    [
      ['GROUP BY', '先分组再聚合；HAVING 过滤聚合后的结果。'],
      ['JOIN', '明确一对多/多对多关系，避免笛卡尔积。'],
      ['事务', '一组写操作要么全部成功，要么全部回滚。'],
    ],
    ['在 WHERE 里过滤聚合结果，应该用 HAVING。', 'ORM 查询在循环里触发 N+1。'],
  ),
  'python-stdlib': guide(
    '用 pathlib、json、csv、datetime、re、collections、itertools 等标准库解决日常问题。',
    [
      ['pathlib', '用 Path 处理跨平台路径，比字符串拼接安全。'],
      ['datetime', '带时区的时间用 timezone-aware datetime，避免 naive 时间。'],
      ['collections/itertools', 'Counter、defaultdict、batched 等工具减少手写循环。'],
    ],
    ['用字符串拼接路径，Windows/Linux 分隔符不同。', '把本地时间当 UTC 存储，跨时区后顺序错乱。'],
  ),
  'python-docker': guide(
    '把 Python 应用打成可复现、可部署、可回滚的容器。',
    [
      ['Dockerfile', '基础镜像、依赖层、应用层分离，利用缓存加速构建。'],
      ['多阶段构建', '构建依赖留在 builder，运行镜像只带产物。'],
      ['Compose', '用服务名组网，环境变量注入连接串。'],
    ],
    ['把 .env、密钥和本地缓存 COPY 进镜像。', '容器以 root 运行，且没有健康检查。'],
  ),
  'python-ci': guide(
    '用 CI 流水线把测试、覆盖率、构建和部署门禁固定下来。',
    [
      ['矩阵', '多 Python/OS 版本矩阵验证兼容性。'],
      ['缓存', '缓存 key 包含锁文件哈希，依赖变更时自动失效。'],
      ['门禁', '测试/覆盖率/构建失败时阻止合并或部署。'],
    ],
    ['CI 只在主分支跑，PR 阶段没有反馈。', '部署前不跑迁移或健康检查，出问题才发现。'],
  ),

  // ── Java 7 章 ───────────────────────────────────────────────────
  'java-basics': guide(
    '从类、方法、条件、循环、数组到异常，建立 Java 21 的基本语法与类型意识。',
    [
      ['类与静态方法', 'public class 文件名要与类名一致，static 方法可直接用类名调用。'],
      ['值类型与引用', '基本类型存值，对象存引用；字符串比较用 equals。'],
      ['异常', '受检异常必须处理或声明，运行时异常通常代表编程错误。'],
    ],
    ['用 == 比较字符串内容。', '数组越界或空引用没有提前判断。'],
  ),
  'java-junit': guide(
    '用 JUnit 5 的断言、生命周期和参数化测试验证 Java 行为。',
    [
      ['断言', 'assertEquals/assertTrue/assertThrows 表达期望结果。'],
      ['生命周期', '@BeforeEach/@AfterEach 准备和清理测试数据。'],
      ['参数化', '@ParameterizedTest + @ValueSource/CsvSource 覆盖多组输入。'],
    ],
    ['一个测试方法里断言太多不相关行为。', '测试依赖执行顺序或共享可变静态字段。'],
  ),
  'java-collections': guide(
    '用 List/Set/Map 和泛型表达数据关系，理解可变性与复杂度。',
    [
      ['集合选择', 'List 有序可重复，Set 去重，Map 键值映射。'],
      ['泛型', '用 <T> 表达类型参数，避免运行时强转和 ClassCastException。'],
      ['不可变视图', 'List.of/Map.of 创建不可变集合，防止调用方修改。'],
    ],
    ['用 ArrayList 做频繁头部插入，复杂度退化。', '把可变对象作为 HashMap 的 key 后修改它。'],
  ),
  'java-oop': guide(
    '用封装、继承、接口和多态组织可扩展的 Java 代码。',
    [
      ['封装', '字段私有，通过方法暴露受控行为。'],
      ['接口', '面向接口编程，依赖抽象而不是具体实现。'],
      ['多态', '父类型引用指向子类型对象，运行时调用实际实现。'],
    ],
    ['为了复用强行继承，导致脆弱基类。', '接口过大，实现类被迫写空方法。'],
  ),
  'java-functional': guide(
    '用 lambda、Stream、Optional 和常用类写出更声明式的 Java。',
    [
      ['Lambda', '函数式接口的简写，捕获变量必须 effectively final。'],
      ['Stream', 'map/filter/collect 表达转换与聚合，注意惰性求值。'],
      ['Optional', '表达“可能没有值”，不要用 null 表示缺席。'],
    ],
    ['在 Stream 的 lambda 里修改外部可变集合。', 'Optional.get() 前不判断，等同于空指针。'],
  ),
  'java-junit-advanced': guide(
    '用 Mockito、参数化、嵌套测试和超时/并发测试处理更复杂的 Java 测试。',
    [
      ['Mockito', 'mock 隔离依赖，verify 验证交互，when/thenReturn 控制返回值。'],
      ['嵌套测试', '@Nested 组织场景，共享外层生命周期。'],
      ['并发', '并发测试要控制线程数与超时，避免偶发失败。'],
    ],
    ['mock 了所有依赖，测试没有覆盖真实集成。', 'verify 断言了实现细节，重构后测试大量失败。'],
  ),
  'java-spring': guide(
    '从启动类到 Controller、Service、JPA、事务、异常和 CORS，先启动真实 Spring Boot 应用看接口/Bean 输出，再用测试跑通后端分层。',
    [
      ['Web 层', '@RestController 暴露 HTTP，MockMvc 验证状态码、JSON 与参数校验。'],
      ['数据层', '@Entity + JpaRepository 映射表与查询；@DataJpaTest 显式使用 MySQL 验证持久化。'],
      ['横切能力', '构造器注入、@Transactional、@RestControllerAdvice 与 CORS 配置决定边界与失败行为。'],
    ],
    ['把业务逻辑全塞进 Controller，Service 和事务边界消失。', '只在浏览器手测，没有 MockMvc/DataJpaTest 回归。'],
  ),
  'responsive-ui': guide(
    '用断点、流式字号、响应式网格和容器查询，让同一套界面在手机到桌面都可用。',
    [
      ['移动优先', '先写小屏布局，再用 min-width 逐级增强。'],
      ['流式单位', 'clamp() 把最小/首选/最大值组合起来，避免字号在大屏失控。'],
      ['容器查询', '组件按父容器宽度响应，比只看视口更适合设计系统。'],
    ],
    ['只在一个宽度手测，边界像素没有覆盖。', '用固定 px 写死布局，窄屏出现横向滚动。'],
  ),
  'dom-rendering': guide(
    '直接操作 DOM 查询、列表、事件委托与文本写入，理解浏览器渲染和安全更新的底层动作。',
    [
      ['查询', 'querySelector 可能返回 null，读取前要处理空值。'],
      ['更新', 'replaceChildren 批量替换，textContent 安全写入文本。'],
      ['事件', '事件委托减少监听器数量，卸载时必须解绑。'],
    ],
    ['用 innerHTML 拼接用户输入，制造 XSS。', '列表更新后旧监听器仍指向已移除节点。'],
  ),
  'forms-auth': guide(
    '从表单校验、FormData 取值到 token 过期与路由守卫，搭起应用输入和访问控制。',
    [
      ['校验', '返回字段级错误对象，UI 才能定位到具体输入框。'],
      ['取值', 'FormData 只收集有 name 的控件，文件和多选要单独处理。'],
      ['鉴权', '前端守卫只做体验，服务端必须重新校验签名与权限。'],
    ],
    ['只做前端校验就信任请求。', '把 JWT 过期判断当成签名校验。'],
  ),
  'web-security': guide(
    '覆盖 XSS 转义、危险 URL、CSRF 请求头和 CORS 白名单，建立前端安全边界。',
    [
      ['XSS', '优先 textContent；必须拼 HTML 时先转义 & < > " \'。'],
      ['URL', '只允许 http/https，拦截 javascript: 与 data:。'],
      ['跨域', 'CORS 精确匹配 origin，带 credentials 时不能用 *。'],
    ],
    ['用 startsWith 判断 URL 协议或 origin。', '把 CORS 当成服务端鉴权。'],
  ),
  'frontend-delivery': guide(
    '把环境变量、CI 缓存、健康检查和语义化版本串成可验证的前端交付链路。',
    [
      ['环境', '只暴露 VITE_ 前缀变量，构建时缺变量应尽早失败。'],
      ['缓存', '缓存键包含运行时版本和 lockfile 哈希。'],
      ['发布', '健康检查看状态码和延迟，版本号按语义化规则递增。'],
    ],
    ['把服务端密钥写进前端环境变量。', '部署后不做 smoke test 直接切流量。'],
  ),
};

export function getChapterGuide(chapterKey?: string): ChapterGuide | undefined {
  return chapterKey ? CHAPTER_GUIDES[chapterKey] : undefined;
}

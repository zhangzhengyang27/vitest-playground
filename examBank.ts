/**
 * 服务端考试题库。只在 Node 端使用，不进入浏览器 bundle。
 * frontend 覆盖 HTML/CSS/JS/TS/React/Next 基础；vitest 只覆盖测试专项；
 * Python/Java 题库覆盖各自核心课与项目知识。
 */

export interface ExamQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}

export const EXAM_BANK: ExamQuestion[] = [
  {
    id: 'q-basic-matcher',
    prompt: '哪个断言最适合检查数组 `[1, 2, 3]` 是否包含元素 `2`？',
    options: ['expect(arr).toBe(2)', 'expect(arr).toContain(2)', 'expect(arr).toEqual(2)', 'expect(arr).toHaveProperty(2)'],
    answer: 1,
    explanation: 'toContain 用于数组/字符串包含判断；toBe 是 Object.is 严格相等，toEqual 比较整个结构。',
  },
  {
    id: 'q-isolation',
    prompt: '多个测试共享同一个可变对象时，最稳妥的隔离方式是什么？',
    options: [
      '在文件顶层创建一次，所有测试复用',
      '每个测试前用 beforeEach 重建，或使用 vi.resetModules',
      '把测试改成串行执行',
      '只保留一个测试',
    ],
    answer: 1,
    explanation: '测试应彼此独立。beforeEach 重建状态或重置模块，避免执行顺序影响结果。',
  },
  {
    id: 'q-async-reject',
    prompt: '如何断言一个 async 函数会抛出错误？',
    options: [
      'expect(fn()).toThrow()',
      'await expect(fn()).rejects.toThrow()',
      'expect(await fn()).rejects()',
      'try { await fn() } catch {}',
    ],
    answer: 1,
    explanation: 'rejects 用于 Promise 拒绝；toThrow 用于同步函数。必须 await，否则断言可能来不及执行。',
  },
  {
    id: 'q-fake-timers',
    prompt: '使用 `vi.useFakeTimers()` 后，推进 1000ms 应调用哪个方法？',
    options: ['vi.runAllTicks()', 'vi.advanceTimersByTime(1000)', 'await new Promise(r => setTimeout(r, 1000))', 'vi.setSystemTime(1000)'],
    answer: 1,
    explanation: 'advanceTimersByTime 推进假定时器并触发到期回调；真实等待会绕过假定时器。',
  },
  {
    id: 'q-mock-return',
    prompt: '`const fn = vi.fn().mockReturnValue(42)` 后，`fn()` 返回什么？',
    options: ['undefined', '42', 'Promise<42>', '抛出错误'],
    answer: 1,
    explanation: 'mockReturnValue 为每次调用设置固定返回值；异步场景应使用 mockResolvedValue。',
  },
  {
    id: 'q-coverage-branch',
    prompt: '覆盖率报告中的 branch 指标主要衡量什么？',
    options: ['文件行数', 'if/else、三元、逻辑运算等分支是否都被执行', '函数数量', '测试文件数量'],
    answer: 1,
    explanation: 'branch 覆盖率关注条件分支的命中情况；100% 行覆盖不代表分支都覆盖。',
  },
  {
    id: 'q-tdd-cycle',
    prompt: 'TDD 的经典循环顺序是？',
    options: ['Green → Red → Refactor', 'Red → Green → Refactor', 'Refactor → Red → Green', 'Write → Run → Ship'],
    answer: 1,
    explanation: '先写失败测试（Red），再写最小实现通过（Green），最后重构（Refactor）。',
  },
  {
    id: 'q-test-pollution',
    prompt: '一个测试修改了全局 `process.env.NODE_ENV`，最应该怎么处理？',
    options: [
      '不用处理，Node 会自动恢复',
      '在 afterEach 恢复原值，或使用 vi.stubEnv + vi.unstubAllEnvs',
      '把该测试放到最后',
      '改成只在本地运行',
    ],
    answer: 1,
    explanation: '环境变量是全局状态，测试后必须恢复，否则会污染后续测试。',
  },
  {
    id: 'q-snapshot-risk',
    prompt: '关于过大范围的 snapshot 测试，哪种说法更准确？',
    options: [
      '快照越大越好，能覆盖更多细节',
      '快照应聚焦稳定、语义明确的结构；过大快照容易“无脑更新”而失去校验意义',
      '快照测试不需要 review',
      '快照只能用于 React',
    ],
    answer: 1,
    explanation: '过宽快照会把无关变化都变成失败，团队容易直接 -u 更新，从而掩盖真实回归。',
  },
  {
    id: 'q-vi-mock-hoist',
    prompt: "`vi.mock('./api')` 在模块中被提升（hoist）意味着什么？",
    options: [
      '它会在所有 import 之后执行',
      '它会在被测模块 import 之前生效，因此能替换其依赖',
      '它只能 mock 默认导出',
      '它需要手动调用 vi.runMocks()',
    ],
    answer: 1,
    explanation: 'vi.mock 会被提升到文件顶部，确保被测模块加载时拿到的是 mock 版本。',
  },
  {
    id: 'q-browser-mode',
    prompt: 'Vitest Browser Mode 与 jsdom/happy-dom 的核心区别是？',
    options: [
      'Browser Mode 只能跑 Node 测试',
      'Browser Mode 在真实浏览器中运行，能验证真实布局、事件与浏览器 API',
      'jsdom 比 Browser Mode 更接近真实浏览器',
      '两者完全等价',
    ],
    answer: 1,
    explanation: 'jsdom 是模拟 DOM；Browser Mode 使用 Playwright 等驱动真实浏览器，适合视觉/交互/浏览器 API 测试。',
  },
  {
    id: 'q-mutation-score',
    prompt: '变异测试的 mutation score 高，说明什么？',
    options: [
      '测试代码行数多',
      '测试能杀死大部分人为注入的缺陷，检测能力较强',
      '覆盖率一定是 100%',
      '生产代码没有 bug',
    ],
    answer: 1,
    explanation: 'mutation score = killed / total mutants。它衡量测试发现缺陷的能力，不等同于覆盖率或零 bug。',
  },
  {
    id: 'q-to-strict',
    prompt: '`toEqual` 与 `toStrictEqual` 的关键差异是？',
    options: [
      '没有差异',
      'toStrictEqual 还会检查 undefined 属性、原型与类实例等更严格的细节',
      'toStrictEqual 只支持原始值',
      'toEqual 只能比较数组',
    ],
    answer: 1,
    explanation: 'toStrictEqual 更严格，会区分 undefined 属性、稀疏数组和对象原型，适合需要精确结构的断言。',
  },
  {
    id: 'q-test-double',
    prompt: '对一个只读依赖使用 stub 的主要目的是？',
    options: [
      '让测试变慢',
      '用可控的返回值替代真实依赖，隔离外部网络/时间/随机性',
      '提高生产代码覆盖率数字',
      '替代所有集成测试',
    ],
    answer: 1,
    explanation: 'stub 提供预设响应，让测试稳定、快速、可重复；它不验证调用行为，那是 spy/mock 的职责。',
  },
  {
    id: 'q-html-nav',
    prompt: '页面主导航应优先使用哪个语义元素？',
    options: ['<nav>', '<main>', '<section>', '<div>'],
    answer: 0,
    explanation: '<nav> 表示页面内的主要导航链接区域，屏幕阅读器可以据此快速定位导航。',
  },
  {
    id: 'q-css-border-box',
    prompt: '设置 `box-sizing: border-box` 后，元素的 width 包含什么？',
    options: [
      '只包含内容区',
      '包含内容、padding 和 border',
      '只包含 margin',
      '包含 margin、border、padding 和内容',
    ],
    answer: 1,
    explanation: 'border-box 让 width 包含 content、padding 与 border，布局时不用再把内边距和边框额外加回去。',
  },
  {
    id: 'q-css-grid-repeat',
    prompt: '`grid-template-columns: repeat(3, 1fr)` 会创建几列？',
    options: ['1 列', '2 列', '3 列', '自动列数'],
    answer: 2,
    explanation: 'repeat(3, 1fr) 表示重复 3 次 1fr，创建 3 个等宽弹性列。',
  },
  {
    id: 'q-js-closure',
    prompt: '`const make = () => { let n = 0; return () => ++n; }; const next = make(); next(); next();` 的结果是？',
    options: ['0', '1', '2', '3'],
    answer: 2,
    explanation: '闭包保留了 make 作用域里的 n；两次调用分别把它加到 1 和 2。',
  },
  {
    id: 'q-js-microtask',
    prompt: '`Promise.resolve().then(fn); console.log("sync");` 的输出顺序是？',
    options: ['sync 先输出，fn 后执行', 'fn 先输出，sync 后执行', '两者同时输出', 'fn 永远不会执行'],
    answer: 0,
    explanation: '同步代码先执行；Promise.then 的回调进入微任务队列，当前调用栈清空后才执行。',
  },
  {
    id: 'q-ts-typeof-narrow',
    prompt: '在 `if (typeof value === "string")` 分支内，TypeScript 会把 value 收窄为？',
    options: ['string', 'number', 'any', 'unknown'],
    answer: 0,
    explanation: 'typeof 类型守卫会在分支内把联合类型收窄为 string，其他分支则排除 string。',
  },
  {
    id: 'q-react-controlled-input',
    prompt: 'React 受控输入框通常必须同时提供哪两个属性？',
    options: ['defaultValue 和 ref', 'value 和 onChange', 'name 和 id', 'key 和 placeholder'],
    answer: 1,
    explanation: '受控组件的 value 来自 state，用户输入通过 onChange 更新 state，形成单向数据流。',
  },
  {
    id: 'q-react-effect-empty-deps',
    prompt: '`useEffect(fn, [])` 在组件生命周期中的执行时机是？',
    options: ['每次渲染后都执行', '首次挂载后执行一次', '只在卸载时执行', '从不执行'],
    answer: 1,
    explanation: '空依赖数组表示 effect 不依赖任何响应式值，通常在首次挂载后执行一次；严格模式下开发环境可能额外执行一次用于检查。',
  },
  {
    id: 'q-next-app-page',
    prompt: 'Next.js App Router 中，`app/page.tsx` 对应哪个路由？',
    options: ['/', '/page', '/app', '/index'],
    answer: 0,
    explanation: 'app 目录本身对应根路由，page.tsx 是该路由的页面文件，所以 app/page.tsx 对应 /。',
  },
  {
    id: 'q-next-server-component',
    prompt: 'Next.js App Router 中，Server Component 默认不能直接使用哪个能力？',
    options: ['async/await 读取数据', 'useState 和事件处理', 'fetch 请求', '返回 JSX'],
    answer: 1,
    explanation: 'Server Component 在服务端渲染，不能使用 useState、useEffect 或浏览器事件；需要交互时使用 Client Component。',
  },
  {
    id: 'q-css-flex',
    prompt: '让 Flex 子项在主轴方向上均分剩余空间，应设置什么？',
    options: ['flex: 1', 'position: absolute', 'display: block', 'float: left'],
    answer: 0,
    explanation: 'flex: 1 等价于 flex-grow:1、flex-shrink:1、flex-basis:0，子项会均分主轴剩余空间。',
  },
  {
    id: 'q-js-promise',
    prompt: '`Promise.all([p1, p2])` 中只要有一个 Promise 拒绝，默认结果是什么？',
    options: ['等待全部完成并返回所有结果', '立即以第一个拒绝原因失败', '忽略失败项', '返回 undefined'],
    answer: 1,
    explanation: 'Promise.all 是快速失败；需要收集全部结果（含失败）时应使用 Promise.allSettled。',
  },
  {
    id: 'q-ts-generics',
    prompt: 'TypeScript 泛型 `<T>` 的主要价值是什么？',
    options: ['表达输入与输出之间的类型关系', '让代码在运行时更快', '自动生成单元测试', '替代 JavaScript'],
    answer: 0,
    explanation: '泛型让函数/类型在保持类型安全的同时复用；它不是运行时特性。',
  },
  {
    id: 'q-react-state',
    prompt: 'React 中哪类值最适合放进 state？',
    options: ['会随交互变化、需要触发重新渲染的值', '所有常量', 'CSS 文件内容', '从 props 能直接算出的值'],
    answer: 0,
    explanation: 'state 用于驱动 UI 变化；能从 props/现有 state 计算出的值不应重复存储，避免不同步。',
  },
  {
    id: 'q-next-route-handler',
    prompt: 'Next.js App Router 中，`app/api/health/route.ts` 主要用来做什么？',
    options: ['定义 HTTP Route Handler', '定义页面布局', '定义 CSS 变量', '定义数据库迁移'],
    answer: 0,
    explanation: 'route.ts 在 App Router 中导出 GET/POST 等函数，对应一个 HTTP 接口。',
  },
];

const FRONTEND_QUESTION_IDS = new Set([
  'q-html-nav',
  'q-css-border-box',
  'q-css-grid-repeat',
  'q-js-closure',
  'q-js-microtask',
  'q-ts-typeof-narrow',
  'q-react-controlled-input',
  'q-react-effect-empty-deps',
  'q-next-app-page',
  'q-next-server-component',
  'q-css-flex',
  'q-js-promise',
  'q-ts-generics',
  'q-react-state',
  'q-next-route-handler',
]);

export type ExamBankKey = 'frontend' | 'vitest' | 'python' | 'java';

/** 前端基础题库：HTML/CSS/JS/TS/React/Next，不含测试专项题。 */
export const FRONTEND_EXAM_BANK = EXAM_BANK.filter((question) => FRONTEND_QUESTION_IDS.has(question.id));
/** 测试专项题库：Vitest/Playwright/测试策略，不含前端基础题。 */
export const TESTING_EXAM_BANK = EXAM_BANK.filter((question) => !FRONTEND_QUESTION_IDS.has(question.id));

/** 按考试口径组织题库；vitest 这个 key 仅保留测试专项语义。 */
export const EXAM_BANKS: Record<ExamBankKey, ExamQuestion[]> = {
  frontend: FRONTEND_EXAM_BANK,
  vitest: TESTING_EXAM_BANK,
  python: [
    {
      id: 'py-list-mutability',
      prompt: '下列哪种 Python 内置类型是不可变的？',
      options: ['list', 'dict', 'set', 'tuple'],
      answer: 3,
      explanation: 'tuple 创建后不能增删元素或重新赋值下标；list、dict、set 都是可变对象。',
    },
    {
      id: 'py-dict-get',
      prompt: '执行 `{"a": 1}.get("b", 0)` 的结果是什么？',
      options: ['抛出 KeyError', 'None', '0', '1'],
      answer: 2,
      explanation: 'dict.get(key, default) 在键不存在时返回 default，不会抛 KeyError；这里 default 是 0。',
    },
    {
      id: 'py-finally-return',
      prompt: '函数中 `try: return 1`，随后 `finally: return 2`，调用结果是什么？',
      options: ['1', '2', 'None', '抛出异常'],
      answer: 1,
      explanation: 'finally 总会执行；如果 finally 里也 return，会覆盖 try 中的返回值，因此结果是 2。',
    },
    {
      id: 'py-fixture-scope',
      prompt: 'pytest 中默认 scope 的 fixture 在一次测试函数中会怎样？',
      options: [
        '整个测试会话只创建一次',
        '每个测试函数都会重新创建',
        '只在第一个测试函数中创建',
        '由 pytest 随机决定',
      ],
      answer: 1,
      explanation: 'fixture 默认 scope="function"，每个测试函数拿到独立实例，避免测试间共享可变状态。',
    },
    {
      id: 'py-pytest-raises',
      prompt: '要断言 `parse("")` 抛出 ValueError，正确的 pytest 写法是？',
      options: [
        'assert parse("") == ValueError',
        'with pytest.raises(ValueError): parse("")',
        'pytest.raises(ValueError, parse(""))',
        'assert not parse("")',
      ],
      answer: 1,
      explanation: 'pytest.raises 是上下文管理器；把调用放进 with 块，异常类型匹配才算通过。',
    },
    {
      id: 'py-monkeypatch-env',
      prompt: '在 pytest 中临时把环境变量 `APP_ENV` 设为 `test`，推荐使用？',
      options: ['os.environ 永久修改', 'monkeypatch.setenv("APP_ENV", "test")', 'global APP_ENV', 'subprocess.run'],
      answer: 1,
      explanation: 'monkeypatch.setenv 会在测试结束后自动恢复环境变量，避免污染其他测试。',
    },
    {
      id: 'py-parametrize',
      prompt: 'pytest 中给同一个测试函数传入多组参数，使用哪个标记？',
      options: ['@pytest.mark.parametrize', '@pytest.fixture(params=...)', '@pytest.mark.skip', '@pytest.mark.timeout'],
      answer: 0,
      explanation: 'parametrize 会按参数组合生成多个独立测试用例；fixture(params=...) 也可参数化，但题目问的是直接标记测试函数。',
    },
    {
      id: 'py-fastapi-path-type',
      prompt: 'FastAPI 路由 `/items/{item_id}` 声明 `item_id: int`，客户端传 `abc` 时默认返回？',
      options: ['200 和字符串 abc', '404', '422 参数校验失败', '500'],
      answer: 2,
      explanation: 'FastAPI 会按类型注解做路径参数校验，无法转换为 int 时返回 422，而不是进入处理函数。',
    },
    {
      id: 'py-pydantic-422',
      prompt: 'Pydantic 请求体缺少必填字段时，FastAPI 默认响应状态码是？',
      options: ['200', '201', '400', '422'],
      answer: 3,
      explanation: '请求体校验由 Pydantic 完成，失败时 FastAPI 返回 422 Unprocessable Entity 和字段错误详情。',
    },
    {
      id: 'py-fastapi-depends',
      prompt: 'FastAPI 中复用鉴权、数据库会话等依赖，核心机制是？',
      options: ['Depends', 'Middleware 只能做依赖', 'global 变量', '手动在每个路由复制代码'],
      answer: 0,
      explanation: 'Depends 声明依赖，FastAPI 负责解析、缓存和注入；鉴权、会话、分页参数都适合做成依赖。',
    },
    {
      id: 'py-sqlalchemy-commit',
      prompt: 'SQLAlchemy ORM 中新增对象后，什么操作真正把事务写入数据库？',
      options: ['db.add(obj)', 'db.flush() 一定提交', 'db.commit()', '定义模型类'],
      answer: 2,
      explanation: 'add 只把对象放入 session；commit 提交事务。flush 会发送 SQL 但不提交，常用于拿自增 ID。',
    },
    {
      id: 'py-psycopg-url',
      prompt: 'SQLAlchemy 连接 PostgreSQL 并使用 psycopg 3 驱动，URL 前缀应为？',
      options: ['postgresql+psycopg://', 'postgresql+psycopg2://', 'mysql+pymysql://', 'sqlite://'],
      answer: 0,
      explanation: 'SQLAlchemy 2.x 中 psycopg 3 的方言名是 postgresql+psycopg；psycopg2 则使用 postgresql+psycopg2。',
    },
    {
      id: 'py-docker-security',
      prompt: '运行不可信 Python 代码的容器，哪种做法更符合最小权限？',
      options: [
        '使用 root 用户并挂载宿主机根目录',
        '非 root 用户、限制 CPU/内存/进程数并按需断网',
        '关闭所有日志即可',
        '把 Docker socket 挂进容器方便管理',
      ],
      answer: 1,
      explanation: '最小权限应使用非 root、资源限制、最小挂载和必要网络；挂 Docker socket 等于把宿主机控制权交给容器。',
    },
    {
      id: 'py-ci-order',
      prompt: '一条合理的 Python CI 流水线顺序是？',
      options: [
        '构建镜像 → 安装依赖 → 运行测试',
        '安装依赖 → 静态检查 → 运行测试 → 构建镜像',
        '运行测试 → 写代码 → 安装依赖',
        '只构建镜像，测试放到生产',
      ],
      answer: 1,
      explanation: '先安装依赖，再做静态检查和测试，最后构建可部署镜像；测试失败应尽早阻断流水线。',
    },
    {
      id: 'py-capstone-hidden',
      prompt: 'Capstone 的隐藏验收测试最应该关注什么？',
      options: [
        '实现中是否用了某个变量名',
        'API 对合法/非法输入的行为与状态码',
        '代码行数是否足够多',
        '是否复制了参考答案',
      ],
      answer: 1,
      explanation: '验收应面向外部行为：状态码、响应结构、过滤分页和错误处理；不应绑定内部变量名或实现细节。',
    },
  ],
  java: [
    {
      id: 'java-string-equals',
      prompt: '执行 `"a" == new String("a")` 与 `"a".equals(new String("a"))`，结果分别是？',
      options: ['true / true', 'false / true', 'true / false', 'false / false'],
      answer: 1,
      explanation: '== 比较引用地址，new String 创建了新对象；equals 比较字符串内容，因此第二个为 true。',
    },
    {
      id: 'java-arraylist-grow',
      prompt: '需要长度可动态增长的整数列表，优先选择哪个类型？',
      options: ['int[]', 'ArrayList<Integer>', 'String', 'HashMap'],
      answer: 1,
      explanation: '数组长度固定；ArrayList 基于动态数组，可自动扩容，适合频繁追加。',
    },
    {
      id: 'java-hashmap-key',
      prompt: '自定义对象作为 HashMap 的 key 时，最关键的实现要求是？',
      options: [
        '必须实现 Comparable',
        '正确重写 equals 与 hashCode，并保持两者一致',
        '字段必须是 public',
        '必须使用 record',
      ],
      answer: 1,
      explanation: 'HashMap 先用 hashCode 定位桶，再用 equals 比较 key；只重写一个会导致查找或去重异常。',
    },
    {
      id: 'java-final-field',
      prompt: 'Java 中 `final` 实例字段的要求是？',
      options: [
        '可以在任意方法中重新赋值',
        '必须在声明时或构造器中赋值一次',
        '只能用于 static 字段',
        '会自动变为可变字段',
      ],
      answer: 1,
      explanation: 'final 字段只能赋值一次；实例字段通常在声明处或构造器中初始化，之后不能再次赋值。',
    },
    {
      id: 'java-interface-default',
      prompt: '接口中的 `default` 方法主要用于什么场景？',
      options: [
        '让接口变成抽象类',
        '在不破坏已有实现类的前提下提供默认实现',
        '强制所有实现类重写',
        '声明静态常量',
      ],
      answer: 1,
      explanation: 'default 方法让接口可以新增能力而保持二进制兼容；实现类仍可按需覆盖。',
    },
    {
      id: 'java-record',
      prompt: '关于 Java record，哪项描述正确？',
      options: [
        'record 的字段默认可变',
        'record 自动生成访问器、equals、hashCode 与 toString',
        'record 不能定义方法',
        'record 只能有一个字段',
      ],
      answer: 1,
      explanation: 'record 是不可变数据载体，编译器生成规范构造器、访问器、equals/hashCode/toString，也可以自定义方法。',
    },
    {
      id: 'java-enum-switch',
      prompt: '对 enum 的所有常量写 switch 时，哪个说法正确？',
      options: [
        '必须写 default，否则编译失败',
        '覆盖全部常量时可以省略 default',
        'enum 不能用于 switch',
        'switch 只能返回 int',
      ],
      answer: 1,
      explanation: 'Java 的 enum switch 覆盖全部常量时是穷尽的，可以省略 default；新增常量时编译器会提示补分支。',
    },
    {
      id: 'java-lambda-fi',
      prompt: '一个接口要能被 lambda 表达式实现，必须满足什么条件？',
      options: [
        '接口只能有静态方法',
        '接口有且仅有一个抽象方法（函数式接口）',
        '接口必须继承 Runnable',
        '接口方法必须返回 void',
      ],
      answer: 1,
      explanation: 'lambda 的目标类型是函数式接口：有且仅有一个抽象方法；default/static 方法不影响。',
    },
    {
      id: 'java-stream-lazy',
      prompt: 'Stream 的 `filter`、`map` 等中间操作什么时候真正执行？',
      options: [
        '调用 filter 时立即执行',
        '遇到 collect、toList、forEach 等终止操作时',
        '创建 Stream 时',
        '编译时',
      ],
      answer: 1,
      explanation: 'Stream 中间操作是惰性的，只有终止操作触发后才会沿流水线执行。',
    },
    {
      id: 'java-optional-get',
      prompt: '使用 `Optional` 时，哪种做法更安全？',
      options: [
        '不判断直接 get()',
        '用 orElse、orElseThrow 或 ifPresent 处理空值',
        '把 Optional 作为字段长期保存',
        '用 Optional 替代所有 null 判断',
      ],
      answer: 1,
      explanation: 'Optional 适合表达方法返回值可能缺失；直接 get 空值会抛 NoSuchElementException。',
    },
    {
      id: 'java-checked-exception',
      prompt: '方法中可能抛出 `IOException`，Java 编译器要求？',
      options: [
        '无需处理，运行时自动忽略',
        '捕获处理，或在方法签名上 throws 声明',
        '必须转成 Error',
        '只能使用 try-with-resources',
      ],
      answer: 1,
      explanation: 'IOException 是受检异常，必须捕获或用 throws 声明，否则编译失败。',
    },
    {
      id: 'java-junit-beforeeach',
      prompt: 'JUnit 5 的 `@BeforeEach` 什么时候执行？',
      options: ['整个测试类只执行一次', '每个测试方法前执行一次', '每个断言前执行', '只在失败后执行'],
      answer: 1,
      explanation: '@BeforeEach 在每个测试方法前运行，适合创建独立测试数据；整个类一次用 @BeforeAll。',
    },
    {
      id: 'java-mockito-verify',
      prompt: 'Mockito 中 `verify(repository).findName("u1")` 的作用是？',
      options: [
        '设置返回值',
        '断言 findName("u1") 被调用过一次',
        '创建真实数据库连接',
        '跳过该测试',
      ],
      answer: 1,
      explanation: 'verify 用于行为验证，默认检查指定调用恰好发生一次；返回值用 when(...).thenReturn(...) 设置。',
    },
    {
      id: 'java-maven-test-scope',
      prompt: 'Maven 依赖使用 `<scope>test</scope>` 意味着什么？',
      options: [
        '只在测试编译和测试运行时可用，不会打进运行产物',
        '只能在生产环境使用',
        '会被自动安装到系统路径',
        '只下载源码',
      ],
      answer: 0,
      explanation: 'test scope 的依赖仅参与测试编译/执行，不进入最终运行 classpath，适合 JUnit、Mockito。',
    },
    {
      id: 'java-assertall',
      prompt: 'JUnit 5 的 `assertAll` 相比多个独立 assertEquals 的主要优势是？',
      options: [
        '执行更快',
        '一次执行全部断言并汇总所有失败项',
        '自动修复失败值',
        '只能用于字符串',
      ],
      answer: 1,
      explanation: 'assertAll 会运行所有断言，最后统一报告失败，适合一次校验多个字段。',
    },
  ],
};

/** 随机抽题，默认从前端基础题库抽 10 题；不修改原题库顺序。 */
export function pickExamQuestions(count = 10, bankKey: ExamBankKey = 'frontend'): ExamQuestion[] {
  const shuffled = [...(EXAM_BANKS[bankKey] ?? [])];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

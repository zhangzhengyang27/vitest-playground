import type { Quiz } from './types';

/**
 * Python / Java 章节检查点。
 *
 * 现有 QuizCard 按课时渲染；这两条轨道暂不把题库散落到每一节，
 * 先在每章首节给一组 2 题的章节检查，避免同一套题在每节重复出现。
 */
const CHAPTER_QUIZZES: Record<string, Quiz[]> = {
  'python-basics': [
    {
      question: '下列哪种 Python 内置类型是不可变的？',
      options: ['list', 'dict', 'tuple', 'set'],
      answer: 2,
    },
    {
      question: '`{"a": 1}.get("b", 0)` 的结果是什么？',
      options: ['None', '0', 'KeyError', '1'],
      answer: 1,
    },
  ],
  'python-pytest': [
    {
      question: 'pytest fixture 默认的作用域是？',
      options: ['session', 'module', 'function', 'class'],
      answer: 2,
    },
    {
      question: '断言 `parse("")` 抛出 ValueError，正确的 pytest 写法是？',
      options: [
        'with pytest.raises(ValueError): parse("")',
        'assert parse("") == ValueError',
        'pytest.raises(parse, "")',
        'with pytest.error(ValueError): parse("")',
      ],
      answer: 0,
    },
  ],
  'python-fastapi': [
    {
      question: '路由声明 `item_id: int` 后，客户端传入 `abc`，FastAPI 默认返回？',
      options: ['200 和 None', '400', '422 校验错误', '500'],
      answer: 2,
    },
    {
      question: 'Pydantic 请求体缺少必填字段时，FastAPI 默认响应状态码是？',
      options: ['200', '400', '422', '500'],
      answer: 2,
    },
  ],
  'python-engineering': [
    {
      question: '把数据库连接串放在环境变量里，最重要的原因是？',
      options: [
        '让代码更短',
        '避免把密码等秘密提交到仓库',
        '提高 Python 运行速度',
        '让测试不需要数据库',
      ],
      answer: 1,
    },
    {
      question: '一条合理的 Python CI 流水线顺序是？',
      options: [
        '部署 → 安装依赖 → 测试',
        '安装依赖 → 静态检查 → 测试 → 构建镜像',
        '测试 → 安装依赖 → 静态检查',
        '构建镜像 → 测试 → 安装依赖',
      ],
      answer: 1,
    },
  ],
  'python-advanced': [
    {
      question: '`@dataclass` 主要帮你生成什么？',
      options: [
        '__init__、__repr__ 等样板方法',
        '自动连接数据库',
        '自动启动 FastAPI',
        '自动生成 pytest 用例',
      ],
      answer: 0,
    },
    {
      question: '上下文管理器（with 语句）最适合管理什么？',
      options: [
        '需要成对获取/释放的资源',
        '所有字符串常量',
        'Python 的缩进层级',
        'Git 分支',
      ],
      answer: 0,
    },
  ],
  'python-fastapi-advanced': [
    {
      question: '`APIRouter(prefix="/items")` 的主要作用是？',
      options: [
        '给一组路由统一加路径前缀',
        '自动生成数据库表',
        '替代 Pydantic 模型',
        '开启多线程',
      ],
      answer: 0,
    },
    {
      question: 'FastAPI 的依赖注入最适合复用哪类逻辑？',
      options: [
        '数据库会话、鉴权、公共查询参数',
        'HTML 样式',
        'Python 解释器启动参数',
        'Docker 镜像层',
      ],
      answer: 0,
    },
  ],
  'python-pytest-advanced': [
    {
      question: '给同一个测试函数传入多组参数，应使用哪个标记？',
      options: ['@pytest.mark.parametrize', '@pytest.mark.skip', '@pytest.fixture', '@pytest.mark.usefixtures'],
      answer: 0,
    },
    {
      question: '把 fixture 设为 `scope="session"` 意味着什么？',
      options: [
        '每个测试函数重建一次',
        '整个测试会话只创建一次',
        '只在 CI 中创建',
        '测试结束后才创建',
      ],
      answer: 1,
    },
  ],
  'python-database-advanced': [
    {
      question: 'SQL 的 `GROUP BY` 主要用来做什么？',
      options: [
        '按列分组后聚合',
        '给表加索引',
        '删除重复数据库',
        '开启事务',
      ],
      answer: 0,
    },
    {
      question: 'SQLAlchemy ORM 中，新增对象后通常要做什么才会真正写入数据库？',
      options: ['调用 commit()', '调用 close()', '重新 import 模型', '调用 print()'],
      answer: 0,
    },
  ],
  'python-stdlib': [
    {
      question: '`pathlib.Path` 相比手写字符串拼接路径，主要优势是？',
      options: [
        '跨平台处理路径分隔符',
        '自动压缩文件',
        '自动启动 HTTP 服务',
        '替代所有正则表达式',
      ],
      answer: 0,
    },
    {
      question: '处理带时区的时间时，优先使用哪个标准库模块？',
      options: ['datetime（配合 timezone）', 'math', 'random', 'csv'],
      answer: 0,
    },
  ],
  'python-docker': [
    {
      question: 'Dockerfile 中 `CMD` 与 `ENTRYPOINT` 的主要区别是？',
      options: [
        'CMD 提供默认命令，ENTRYPOINT 定义固定入口',
        '两者完全一样',
        'CMD 只能用于 Python',
        'ENTRYPOINT 只能写一条 RUN',
      ],
      answer: 0,
    },
    {
      question: '多阶段构建（multi-stage build）的主要好处是？',
      options: [
        '把构建依赖留在构建阶段，减小运行镜像',
        '让容器必须联网',
        '自动生成单元测试',
        '替代 Docker Compose',
      ],
      answer: 0,
    },
  ],
  'python-ci': [
    {
      question: 'CI 中缓存依赖的主要目的是？',
      options: [
        '缩短重复安装依赖的时间',
        '让测试不再需要断言',
        '自动修复代码',
        '替代版本控制',
      ],
      answer: 0,
    },
    {
      question: '质量门禁最适合放在流水线的哪个位置？',
      options: [
        '部署之后',
        '合并前，基于测试、覆盖率和静态检查结果',
        '只在本地手动执行',
        '删除测试之后',
      ],
      answer: 1,
    },
  ],
  'java-basics': [
    {
      question: '`"a" == new String("a")` 与 `"a".equals(new String("a"))` 的结果分别是？',
      options: ['true / true', 'false / true', 'true / false', 'false / false'],
      answer: 1,
    },
    {
      question: '需要长度可动态增长的整数列表，优先选择哪个类型？',
      options: ['int[]', 'ArrayList<Integer>', 'HashMap<Integer, Integer>', 'String'],
      answer: 1,
    },
  ],
  'java-junit': [
    {
      question: 'JUnit 5 的 `@BeforeEach` 什么时候执行？',
      options: ['每个测试方法前', '所有测试方法后', '只在类加载时', '只在测试失败时'],
      answer: 0,
    },
    {
      question: 'JUnit 5 中比较两个值是否相等，常用哪个断言？',
      options: ['assertEquals', 'assertSame', 'assertTrue', 'assertNull'],
      answer: 0,
    },
  ],
  'java-collections': [
    {
      question: '自定义对象作为 HashMap 的 key 时，最关键的实现要求是？',
      options: [
        '正确实现 equals 和 hashCode',
        '实现 Comparable 即可',
        '字段必须是 public',
        '必须是 record',
      ],
      answer: 0,
    },
    {
      question: '需要保存不重复元素时，优先选择哪个集合？',
      options: ['List', 'Set', 'Map', '数组'],
      answer: 1,
    },
  ],
  'java-oop': [
    {
      question: '父类引用指向子类对象时，运行时调用子类重写的方法，这体现了？',
      options: ['多态', '封装', '反射', '序列化'],
      answer: 0,
    },
    {
      question: '接口中的 `default` 方法主要用于什么场景？',
      options: [
        '给接口提供默认实现，避免破坏已有实现类',
        '声明抽象字段',
        '替代构造函数',
        '让接口只能被一个类实现',
      ],
      answer: 0,
    },
  ],
  'java-functional': [
    {
      question: '一个接口要能被 lambda 表达式实现，必须满足什么条件？',
      options: [
        '只有一个抽象方法（函数式接口）',
        '必须有两个 default 方法',
        '必须继承 Runnable',
        '必须是 final class',
      ],
      answer: 0,
    },
    {
      question: 'Stream 的 `filter`、`map` 等中间操作什么时候真正执行？',
      options: ['调用时立即执行', '遇到终端操作时', '编译时', '只在并行流中执行'],
      answer: 1,
    },
  ],
  'java-junit-advanced': [
    {
      question: 'JUnit 5 中给同一个测试方法传多组参数，使用哪个注解？',
      options: ['@ParameterizedTest', '@BeforeEach', '@Disabled', '@TestFactory'],
      answer: 0,
    },
    {
      question: 'Mockito 中 `verify(repository).findName("u1")` 的作用是？',
      options: [
        '确认 findName("u1") 被调用过',
        '让 findName 返回 u1',
        '删除 repository',
        '启动 Spring 容器',
      ],
      answer: 0,
    },
  ],

  // ── 前端测试专项 20 章：每章 2 道检查题 ─────────────────────────
  basics: [
    {
      question: 'Vitest 中 `it` / `test` 的主要作用是什么？',
      options: ['定义一个测试用例', '启动开发服务器', '安装依赖', '生成覆盖率报告'],
      answer: 0,
    },
    {
      question: '`expect(1 + 1).toBe(2)` 中的 `toBe` 使用什么比较方式？',
      options: ['Object.is 严格相等', '递归结构比较', '字符串包含', '只看类型'],
      answer: 0,
    },
  ],
  structure: [
    {
      question: '`beforeEach` 在什么时机执行？',
      options: ['每个测试用例前', '所有测试结束后', '只在第一个用例前', '只在测试失败时'],
      answer: 0,
    },
    {
      question: '测试里创建了临时文件或订阅，最应该在什么时候清理？',
      options: ['afterEach / afterAll', '测试开始前', '永远不清理', '只在 CI 中清理'],
      answer: 0,
    },
  ],
  mock: [
    {
      question: '`vi.fn()` 创建的是什么？',
      options: ['一个可记录调用的 mock 函数', '一个真实网络请求', '一个 Vue 组件', '一个 CSS 变量'],
      answer: 0,
    },
    {
      question: '`vi.mock` 对 `./api` 模块的提升（hoist）意味着什么？',
      options: [
        '它会在被测模块 import 之前生效',
        '它只能 mock 默认导出',
        '它必须手动调用 runMocks',
        '它会在所有测试之后执行',
      ],
      answer: 0,
    },
  ],
  async: [
    {
      question: '断言一个 async 函数会抛出错误，正确写法是？',
      options: [
        'await expect(fn()).rejects.toThrow()',
        'expect(fn()).toThrow()',
        'expect(await fn()).rejects()',
        'try { await fn() } catch {}',
      ],
      answer: 0,
    },
    {
      question: '异步测试忘记 `await` 最典型的后果是？',
      options: ['测试可能在断言执行前就结束', '测试一定编译失败', '覆盖率自动变成 100%', 'Vitest 会自动重试'],
      answer: 0,
    },
  ],
  'array-object': [
    {
      question: '比较两个嵌套对象的结构是否相等，优先使用哪个匹配器？',
      options: ['toEqual', 'toBe', 'toContain', 'toBeTruthy'],
      answer: 0,
    },
    {
      question: '只想检查大对象中的部分字段，使用哪个匹配器更合适？',
      options: ['toMatchObject', 'toBe', 'toHaveLength', 'toThrow'],
      answer: 0,
    },
  ],
  timers: [
    {
      question: '使用 `vi.useFakeTimers()` 后，推进 1000ms 应调用？',
      options: ['vi.advanceTimersByTime(1000)', 'await sleep(1000)', 'vi.runAllTicks()', 'vi.setSystemTime(1000)'],
      answer: 0,
    },
    {
      question: 'fake timers 测试结束后，通常要做什么？',
      options: ['vi.useRealTimers() 恢复真实定时器', '删除测试文件', '重启 Node', '清空 node_modules'],
      answer: 0,
    },
  ],
  snapshot: [
    {
      question: 'Vitest 中生成/比较快照常用哪个匹配器？',
      options: ['toMatchSnapshot', 'toBeCloseTo', 'toHaveProperty', 'toContain'],
      answer: 0,
    },
    {
      question: '快照发生变化时，最稳妥的处理方式是？',
      options: ['人工确认变化是否符合预期，再更新', '永远直接 -u', '删除快照测试', '忽略 CI 失败'],
      answer: 0,
    },
  ],
  advanced: [
    {
      question: '用同一套逻辑跑多组输入，优先使用？',
      options: ['test.each / it.each', 'beforeEach', 'afterAll', 'vi.mock'],
      answer: 0,
    },
    {
      question: '把重复的领域断言封装成自定义匹配器，使用哪个 API？',
      options: ['expect.extend', 'vi.mock', 'describe.each', 'test.skip'],
      answer: 0,
    },
  ],
  'coverage-advanced': [
    {
      question: 'branch 覆盖率主要衡量什么？',
      options: ['if/else、三元、逻辑运算等分支是否被执行', '文件行数', '测试文件数量', '函数参数个数'],
      answer: 0,
    },
    {
      question: '行覆盖率达到 100%，最准确的结论是？',
      options: ['每行都执行过，但不代表每个分支和断言都有效', '所有 bug 都已消除', '分支覆盖一定 100%', '不需要再写测试'],
      answer: 0,
    },
  ],
  'test-doubles': [
    {
      question: 'Stub 的主要作用是什么？',
      options: ['提供可控返回值，隔离外部依赖', '记录真实数据库事务', '启动浏览器', '替代 TypeScript 类型'],
      answer: 0,
    },
    {
      question: 'Fake 与 Mock 的主要区别是？',
      options: ['Fake 提供简化但可工作的实现，Mock 侧重记录/验证交互', '两者完全一样', 'Fake 只能用于 Java', 'Mock 不能返回数据'],
      answer: 0,
    },
  ],
  fixture: [
    {
      question: '测试数据工厂（factory）最适合解决什么问题？',
      options: ['用默认值 + 局部覆盖生成最小测试数据', '自动修复生产 bug', '替代所有断言', '生成覆盖率报告'],
      answer: 0,
    },
    {
      question: 'fixture 创建了数据库连接，应该怎么处理？',
      options: ['在 afterEach/afterAll 中释放', '交给下一个测试复用', '永远不关闭', '写进生产配置'],
      answer: 0,
    },
  ],
  'vitest-vs-jest': [
    {
      question: 'Vitest 相比 Jest 的一个关键差异是？',
      options: ['直接复用 Vite 的转换链，对 ESM/TS 更友好', '完全不支持 mock', '只能测试 Vue', '不需要断言'],
      answer: 0,
    },
    {
      question: '从 Jest 迁移到 Vitest 时，最需要重点检查什么？',
      options: ['mock 提升、环境配置、快照格式与覆盖率提供器', 'CSS 颜色', 'Git 分支名', '数据库索引'],
      answer: 0,
    },
  ],
  'test-strategy': [
    {
      question: '测试金字塔更推荐的比例是？',
      options: ['较多单元测试，适量集成测试，少量 E2E', '全部 E2E', '全部快照', '只测 UI'],
      answer: 0,
    },
    {
      question: '资源有限时，应该优先测试什么？',
      options: ['金额、权限、数据一致性等高风险逻辑', '所有 getter', 'CSS 变量名', '注释格式'],
      answer: 0,
    },
  ],
  'tdd-practice': [
    {
      question: 'TDD 的经典循环是？',
      options: ['Red → Green → Refactor', 'Green → Red → Refactor', 'Refactor → Red → Green', 'Write → Ship → Test'],
      answer: 0,
    },
    {
      question: 'TDD 第一步应该做什么？',
      options: ['写一个会失败、描述期望行为的测试', '先写完整实现', '先部署', '先改 CI'],
      answer: 0,
    },
  ],
  'react-testing': [
    {
      question: 'Testing Library 推荐优先使用哪类查询？',
      options: ['getByRole / getByLabelText 等用户可感知的查询', 'querySelector 深层类名', '组件内部 state', '快照文件路径'],
      answer: 0,
    },
    {
      question: '模拟真实用户点击、输入，优先使用？',
      options: ['userEvent', 'fireEvent 的单个事件', '直接改 state', 'page.waitForTimeout'],
      answer: 0,
    },
  ],
  'tdd-advanced': [
    {
      question: '三角测量（triangulation）在 TDD 中的作用是？',
      options: ['用多个例子迫使实现从特例走向通用', '一次写完全部测试', '删除失败测试', '只看覆盖率'],
      answer: 0,
    },
    {
      question: '修复一个 bug 前，最推荐的 TDD 做法是？',
      options: ['先写一个能复现 bug 的失败测试', '直接改实现', '删除相关测试', '重启编辑器'],
      answer: 0,
    },
  ],
  'quality-lab': [
    {
      question: '变异测试（mutation testing）主要衡量什么？',
      options: ['测试能否杀死人为注入的缺陷', '代码行数', '构建速度', 'CSS 体积'],
      answer: 0,
    },
    {
      question: '覆盖率高但变异分数低，通常说明？',
      options: ['测试执行了代码，但断言很弱，检测能力不足', '测试写得完美', '生产代码没有 bug', '覆盖率统计错误'],
      answer: 0,
    },
  ],
  projects: [
    {
      question: '多文件项目测试，优先通过什么验证模块行为？',
      options: ['公开接口/公开函数', '私有变量名', '文件修改时间', '编辑器主题'],
      answer: 0,
    },
    {
      question: '让 CI 构建可复现，最关键的是？',
      options: ['锁定依赖版本并使用锁文件', '关闭所有测试', '删除 Node 版本声明', '只在本地构建'],
      answer: 0,
    },
  ],
  'quality-gates': [
    {
      question: '一条合理的质量门禁顺序是？',
      options: [
        '安装依赖 → 类型检查 → 测试 → 构建',
        '构建 → 部署 → 安装依赖 → 测试',
        '测试 → 删除测试 → 构建',
        '部署 → 类型检查 → 安装依赖',
      ],
      answer: 0,
    },
    {
      question: '依赖缓存的 key 最应该包含什么？',
      options: ['锁文件哈希', '当前时间', '开发者姓名', '随机数'],
      answer: 0,
    },
  ],
  'playwright-e2e': [
    {
      question: 'Playwright 中定位按钮，优先使用？',
      options: ['getByRole("button", { name: "保存" })', 'page.locator("div:nth-child(3) > span")', 'page.$(".btn")', 'document.querySelector'],
      answer: 0,
    },
    {
      question: '等待元素出现，推荐的做法是？',
      options: ['expect(locator).toBeVisible() 自动等待', 'page.waitForTimeout(5000)', 'while 循环轮询', 'sleep 10 秒'],
      answer: 0,
    },
  ],

  // ── 前端基础 12 章 ─────────────────────────────────────────────
  'html-foundations': [
    {
      question: '页面主导航最适合使用哪个语义元素？',
      options: ['<nav>', '<div>', '<span>', '<section>'],
      answer: 0,
    },
    {
      question: '图片的 `alt` 属性主要服务于什么？',
      options: ['给辅助技术和图片加载失败时提供替代文本', '控制图片尺寸', '设置图片圆角', '提高 JavaScript 执行速度'],
      answer: 0,
    },
  ],
  'css-layout': [
    {
      question: '设置 `box-sizing: border-box` 后，元素的 width 包含什么？',
      options: ['内容 + padding + border', '只包含内容', '只包含 margin', '包含 margin、border、padding 和内容'],
      answer: 0,
    },
    {
      question: '`grid-template-columns: repeat(3, 1fr)` 会创建几列？',
      options: ['3 列', '1 列', '2 列', '自动列数'],
      answer: 0,
    },
  ],
  'javascript-core': [
    {
      question: '闭包的本质是什么？',
      options: ['函数记住并访问定义时的词法作用域', '函数自动执行', '对象自动冻结', '数组自动排序'],
      answer: 0,
    },
    {
      question: '`[3, 1, 2].sort()` 的一个关键特点是？',
      options: ['原地修改数组并返回同一个数组', '返回新数组且不修改原数组', '只能排序字符串', '自动去重'],
      answer: 0,
    },
  ],
  'javascript-advanced': [
    {
      question: '移除事件监听器时，`removeEventListener` 需要什么？',
      options: ['与 addEventListener 相同的函数引用', '任意新函数', '只传事件名', '只能通过 reload'],
      answer: 0,
    },
    {
      question: '需要等待所有 Promise 完成并收集成功/失败结果，应使用？',
      options: ['Promise.allSettled', 'Promise.all', 'Promise.race', 'Promise.reject'],
      answer: 0,
    },
  ],
  'typescript-foundations': [
    {
      question: '`typeof value === "string"` 在 TypeScript 中主要用于？',
      options: ['类型收窄', '运行时创建类', '自动生成测试', '替代接口'],
      answer: 0,
    },
    {
      question: '泛型 `<T>` 的主要作用是？',
      options: ['表达输入与输出之间的类型关系', '让代码运行更快', '自动连接数据库', '替代所有接口'],
      answer: 0,
    },
  ],
  'browser-network': [
    {
      question: '把用户输入拼进 URL 查询参数前，应该做什么？',
      options: ['encodeURIComponent', 'toUpperCase', 'JSON.parse', '直接拼接'],
      answer: 0,
    },
    {
      question: '`fetch` 返回 404 时，默认的 Promise 状态是？',
      options: ['resolve，需要检查 response.ok', 'reject，直接进 catch', '永远 pending', '自动重试'],
      answer: 0,
    },
  ],
  'react-foundations': [
    {
      question: '受控输入框的 value 应该由什么驱动？',
      options: ['React state', 'DOM 内部缓存', 'CSS 变量', 'localStorage 自动同步'],
      answer: 0,
    },
    {
      question: '渲染列表时，key 最不应该使用什么？',
      options: ['数组下标（列表会重排时）', '稳定的业务 id', '唯一字符串', '数据库主键'],
      answer: 0,
    },
  ],
  'frontend-engineering': [
    {
      question: '为什么不能把 API 密钥写进 `VITE_` 前缀变量？',
      options: ['这类变量会进入前端 bundle，人人可见', 'Vite 不允许下划线', '它会让构建变慢', '它只能存数字'],
      answer: 0,
    },
    {
      question: '防抖（debounce）的典型行为是？',
      options: ['停止输入一段时间后才执行一次', '按固定频率持续执行', '立即执行且不再执行', '只在页面卸载时执行'],
      answer: 0,
    },
  ],
  'react-advanced': [
    {
      question: 'Effect 中创建的订阅，应该在哪里释放？',
      options: ['Effect 返回的 cleanup 函数', '组件 render 中', 'module 顶层', '永远不释放'],
      answer: 0,
    },
    {
      question: 'Context value 每次渲染都新建对象，最直接的后果是？',
      options: ['所有消费者都会重新渲染', 'Context 自动失效', 'React 无法编译', 'state 被清空'],
      answer: 0,
    },
  ],
  'nextjs-architecture': [
    {
      question: 'Next.js App Router 的 Server Component 默认不能使用？',
      options: ['useState 和事件处理', 'async/await', 'fetch', '返回 JSX'],
      answer: 0,
    },
    {
      question: '`app/api/health/route.ts` 主要定义什么？',
      options: ['HTTP Route Handler', '页面布局', 'CSS 主题', '数据库迁移'],
      answer: 0,
    },
  ],
  'state-management': [
    {
      question: '一个最小可订阅 Store 通常需要哪三件套？',
      options: ['getState / subscribe / setState', 'render / commit / push', 'connect / query / close', 'init / build / deploy'],
      answer: 0,
    },
    {
      question: '选择器（selector）的主要目的是？',
      options: ['只订阅需要的状态切片，减少无关重渲染', '自动生成 action', '替代所有 reducer', '加密 store 数据'],
      answer: 0,
    },
  ],
  'web-performance': [
    {
      question: '性能预算（performance budget）的作用是？',
      options: ['给关键指标设阈值，超限时明确失败', '自动压缩所有图片', '替代单元测试', '提高 CPU 频率'],
      answer: 0,
    },
    {
      question: '长列表只渲染视口附近的项目，这种技术叫？',
      options: ['虚拟列表/可视区间渲染', '快照测试', 'SSR', '代码混淆'],
      answer: 0,
    },
  ],
  'responsive-ui': [
    {
      question: '移动优先的媒体查询通常用哪个条件逐级增强？',
      options: ['min-width', 'max-height', 'orientation: portrait', 'prefers-color-scheme'],
      answer: 0,
    },
    {
      question: 'clamp(16px, 4vw, 24px) 中三个值依次表示？',
      options: ['最小值、首选值、最大值', '最大值、最小值、首选值', '字号、行高、字重', '桌面、平板、手机'],
      answer: 0,
    },
  ],
  'dom-rendering': [
    {
      question: '把用户输入写入 DOM 时，默认最安全的选择是？',
      options: ['textContent', 'innerHTML', 'outerHTML', 'document.write'],
      answer: 0,
    },
    {
      question: '事件委托通常把监听器绑在哪里？',
      options: ['共同的父节点', '每个子节点', 'window 对象', 'document 的 head'],
      answer: 0,
    },
  ],
  'forms-auth': [
    {
      question: '`new FormData(form)` 默认会收集哪些控件？',
      options: ['带有 name 的表单控件', '所有 div', '只有 input', '只有提交按钮'],
      answer: 0,
    },
    {
      question: '前端根据 JWT 的 exp 判断过期，能替代服务端签名校验吗？',
      options: ['不能，签名与权限必须服务端校验', '能，前端判断足够', '只要 HTTPS 就能替代', '只有管理员能替代'],
      answer: 0,
    },
  ],
  'web-security': [
    {
      question: '下面哪种跳转协议最应该被拦截？',
      options: ['javascript:', 'https:', 'http:', '相对路径'],
      answer: 0,
    },
    {
      question: '带 credentials 的 CORS 响应可以返回哪个 ACAO？',
      options: ['具体白名单 origin', '*', 'null', '任意前缀匹配'],
      answer: 0,
    },
  ],
  'frontend-delivery': [
    {
      question: '前端构建环境变量为什么通常要求 `VITE_` 前缀？',
      options: ['Vite 只把这些变量暴露给浏览器', '让变量更短', '自动加密变量', '只有前缀变量能写进 `.env`'],
      answer: 0,
    },
    {
      question: 'CI 缓存键里加入 lockfile 哈希的目的是？',
      options: ['依赖变化时自动失效缓存', '让缓存键更长', '替代测试', '压缩 node_modules'],
      answer: 0,
    },
  ],
  'java-spring': [
    {
      question: 'Spring Boot 中，`@RestController` 的作用是？',
      options: ['声明 HTTP 控制器并把返回值写入响应体', '声明数据库表', '启动 Maven', '替代 JUnit'],
      answer: 0,
    },
    {
      question: '本课程为什么给 `@DataJpaTest` 加 `@AutoConfigureTestDatabase(replace = NONE)`？',
      options: ['使用真实 MySQL', '禁用事务', '启用缓存', '切换到 Redis'],
      answer: 0,
    },
  ],
};

export function getChapterQuiz(chapterKey: string): Quiz[] {
  return CHAPTER_QUIZZES[chapterKey] ?? [];
}

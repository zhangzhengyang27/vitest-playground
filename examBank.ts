/**
 * 服务端考试题库。只在 Node 端使用，不进入浏览器 bundle。
 * 题目覆盖 Vitest 基础、异步、mock、覆盖率、TDD、隔离与测试质量。
 */
import type { TrackKey } from './src/pages/vitest-learn/types';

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
];

/** 按轨道组织题库；Python 已接入 30 节 MVP 与 Capstone，Java 待课程落地后追加。 */
export const EXAM_BANKS: Record<TrackKey, ExamQuestion[]> = {
  vitest: EXAM_BANK,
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
  java: [],
};

/** 随机抽题，默认 10 题；不修改原题库顺序。 */
export function pickExamQuestions(count = 10, trackKey: TrackKey = 'vitest'): ExamQuestion[] {
  const shuffled = [...(EXAM_BANKS[trackKey] ?? [])];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

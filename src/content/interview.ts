/**
 * 模拟面试题库：按轨道整理常见问题、答题要点与追问。
 * 自评只保存在浏览器 localStorage，不上传服务端。
 */
export type InterviewTrackKey = 'frontend' | 'testing' | 'python' | 'java';
export type InterviewLevel = '基础' | '进阶';

export interface InterviewTrack {
  key: InterviewTrackKey;
  label: string;
  shortLabel: string;
  color: string;
  description: string;
}

export interface InterviewQuestion {
  id: string;
  track: InterviewTrackKey;
  level: InterviewLevel;
  title: string;
  prompt: string;
  points: string[];
  followUps?: string[];
}

export const interviewTracks: InterviewTrack[] = [
  {
    key: 'frontend',
    label: '前端开发',
    shortLabel: '前端',
    color: 'blue',
    description: 'JavaScript、React、TypeScript 与性能。',
  },
  {
    key: 'testing',
    label: '测试工程',
    shortLabel: '测试',
    color: 'purple',
    description: '测试策略、Mock、覆盖率与 CI 门禁。',
  },
  {
    key: 'python',
    label: 'Python 后端',
    shortLabel: 'Python',
    color: 'green',
    description: 'FastAPI、SQLAlchemy、pytest 与部署。',
  },
  {
    key: 'java',
    label: 'Java 后端',
    shortLabel: 'Java',
    color: 'orange',
    description: 'Spring Boot、JPA、JUnit 与并发。',
  },
];

export const interviewQuestions: InterviewQuestion[] = [
  {
    id: 'fe-event-loop',
    track: 'frontend',
    level: '基础',
    title: '事件循环与宏微任务',
    prompt: '浏览器里 setTimeout、Promise.then 和 requestAnimationFrame 的执行顺序如何判断？',
    points: [
      '同步代码先执行；每轮宏任务结束后清空微任务队列。',
      'Promise.then、queueMicrotask 属于微任务；setTimeout 属于宏任务。',
      'requestAnimationFrame 在渲染前执行，不等同于微任务；不要用它保证业务时序。',
      '用事件循环解释页面卡顿、批量更新，而不是只背执行顺序。',
    ],
    followUps: ['React 的自动批处理会影响微任务时序吗？'],
  },
  {
    id: 'fe-react-state',
    track: 'frontend',
    level: '基础',
    title: 'React 状态更新与闭包',
    prompt: 'React 的 setState 为什么有时读不到最新值？如何避免闭包旧值？',
    points: [
      '状态更新基于上一次渲染的快照，事件回调可能捕获旧值。',
      '连续更新用函数式写法 setCount(c => c + 1)。',
      '多个更新会批处理；派生数据在渲染中计算，不要另存一份。',
      '副作用读取最新状态时，把它放进依赖数组或使用 ref。',
    ],
    followUps: ['useReducer 比多个 useState 更适合什么场景？'],
  },
  {
    id: 'fe-useeffect',
    track: 'frontend',
    level: '基础',
    title: 'useEffect 依赖与清理',
    prompt: 'useEffect 的依赖数组怎么写？清理函数解决什么问题？',
    points: [
      '依赖包含 effect 读取的响应式值；空数组表示只在挂载时执行。',
      '清理函数取消请求、定时器与订阅，避免竞态和内存泄漏。',
      '请求竞态用 AbortController 或忽略过期响应。',
      '对象/函数依赖先稳定引用或拆分 effect，不要用注释绕过 lint。',
    ],
  },
  {
    id: 'fe-typescript',
    track: 'frontend',
    level: '进阶',
    title: 'unknown、any 与泛型约束',
    prompt: 'TypeScript 里 unknown、any 和泛型约束分别解决什么问题？',
    points: [
      'any 放弃类型检查；unknown 表示未知，必须先收窄再使用。',
      '泛型约束 <T extends { id: string }> 在保留调用方类型的同时限制能力。',
      'API 响应先按 unknown 处理，再用类型守卫或 schema 校验。',
      '不要用 as 掩盖运行时不确定性；边界处校验，内部保持类型清晰。',
    ],
  },
  {
    id: 'fe-performance',
    track: 'frontend',
    level: '进阶',
    title: '首屏性能排查',
    prompt: '首屏变慢，你会看哪些指标、按什么顺序排查？',
    points: [
      '先量 LCP、INP、CLS 与资源瀑布，再定位瓶颈。',
      '拆分首屏 bundle，懒加载非关键路由、图片和第三方脚本。',
      '检查缓存、CDN、压缩、字体与图片尺寸。',
      '真实用户监控与实验室数据交叉验证，不只看 Lighthouse 分数。',
    ],
    followUps: ['如果 LCP 正常但 INP 很差，你会先查什么？'],
  },
  {
    id: 'fe-react-test',
    track: 'frontend',
    level: '进阶',
    title: 'React 表单测试',
    prompt: '给一个带异步提交的 React 表单写测试，你会怎么设计？',
    points: [
      '用 Testing Library 按角色、标签查询，贴近用户行为。',
      '在网络层用 MSW，而不是 mock 组件内部 Hook。',
      '覆盖成功、校验失败、网络失败与重复提交。',
      '用 findBy/waitFor 做异步断言，避免 act 警告和固定 sleep。',
    ],
    followUps: ['为什么不应该断言组件内部 state？'],
  },
  {
    id: 'qa-pyramid',
    track: 'testing',
    level: '基础',
    title: '测试金字塔落地',
    prompt: '测试金字塔在真实项目里怎么落地？单元、集成和 E2E 的边界怎么划？',
    points: [
      '大量快速单元测试，少量集成测试，关键路径 E2E。',
      '按风险分配，不追求固定比例；核心链路提高覆盖层级。',
      '单元验证逻辑，集成验证契约，E2E 验证用户路径。',
      '记录运行时间与 flaky 率，持续调整分层。',
    ],
  },
  {
    id: 'qa-flaky',
    track: 'testing',
    level: '基础',
    title: 'Flaky 测试治理',
    prompt: '一条测试偶发失败，你怎么定位和治理？',
    points: [
      '先复现并收集失败日志、截图、网络与时间信息。',
      '常见原因：共享状态、时间/时区、随机数、异步等待、端口或数据竞争。',
      '用固定时钟、独立数据、显式等待与隔离端口治理。',
      '修复根因；重试只能用于观测，不能掩盖问题。',
    ],
  },
  {
    id: 'qa-mock',
    track: 'testing',
    level: '基础',
    title: 'Mock 的边界',
    prompt: '什么时候该 mock，什么时候该用真实依赖？',
    points: [
      '外部不稳定、慢或收费的依赖用 mock；核心业务逻辑尽量真实。',
      '契约边界用 MSW 或契约测试，避免 mock 与真实实现漂移。',
      '不要 mock 被测对象本身；mock 行为而不是实现细节。',
      '集成测试保留真实数据库/HTTP 层时，要准备隔离数据与清理。',
    ],
  },
  {
    id: 'qa-coverage',
    track: 'testing',
    level: '进阶',
    title: '覆盖率与测试质量',
    prompt: '覆盖率 90% 是否说明测试质量好？',
    points: [
      '覆盖率说明代码被执行，不说明断言有效。',
      '关注分支、关键路径与 mutation testing，而不只是行覆盖。',
      '高覆盖但无断言、断言过弱仍是坏测试。',
      '质量门禁结合失败用例、flaky 与耗时，不只看百分比。',
    ],
  },
  {
    id: 'qa-ci',
    track: 'testing',
    level: '进阶',
    title: 'CI 质量门禁',
    prompt: 'CI 质量门禁应该包含哪些条件？失败时如何阻断合并？',
    points: [
      'lint、typecheck、unit、integration、E2E 分层执行。',
      '覆盖率阈值、失败用例、flaky 与耗时预算。',
      '阻断前给出明确原因与可复现命令。',
      '紧急豁免要留痕并定期回看误报。',
    ],
  },
  {
    id: 'qa-api-contract',
    track: 'testing',
    level: '进阶',
    title: 'API 客户端契约测试',
    prompt: '如何测试一个前端 API 客户端的契约？',
    points: [
      '验证 URL、查询参数、method、headers 与 body。',
      '验证 2xx 解析、4xx/5xx 错误结构与网络失败。',
      '用 MSW 固定响应，测试超时与取消。',
      '契约测试与后端 schema 同步，避免只测 happy path。',
    ],
    followUps: ['404 和网络错误在 UI 上应该怎么区分？'],
  },
  {
    id: 'py-fastapi-validation',
    track: 'python',
    level: '基础',
    title: 'FastAPI 请求校验',
    prompt: 'FastAPI 中 Pydantic 模型如何做请求校验？422 应该怎么处理？',
    points: [
      '请求体与查询参数用 Pydantic 模型声明，自动校验和转换。',
      '校验失败默认返回 422，包含字段级错误。',
      '跨字段规则用 validator；错误信息不要泄露内部细节。',
      '响应模型用 response_model 限制输出字段。',
    ],
  },
  {
    id: 'py-sqlalchemy',
    track: 'python',
    level: '基础',
    title: 'SQLAlchemy Session 生命周期',
    prompt: 'SQLAlchemy 的 Session 生命周期应该怎么管？',
    points: [
      '每个请求一个 Session，请求结束关闭或回滚。',
      '不要全局共享 Session，也不跨线程复用。',
      '事务边界放在 service/unit of work，异常时回滚。',
      '连接池参数与数据库连接数匹配，监控泄漏。',
    ],
  },
  {
    id: 'py-pytest-fixture',
    track: 'python',
    level: '基础',
    title: 'pytest fixture 与数据库隔离',
    prompt: 'pytest fixture 的 scope 和依赖注入如何用于数据库测试？',
    points: [
      'function scope 保证隔离；session/module 只用于只读或昂贵资源。',
      'fixture 可以依赖 fixture，yield 之后做清理。',
      '测试数据库用独立 schema 或事务回滚，不要碰生产库。',
      '用 factory/fixture 造数据，避免测试间顺序依赖。',
    ],
  },
  {
    id: 'py-async',
    track: 'python',
    level: '进阶',
    title: '异步路由中的阻塞调用',
    prompt: 'async def 路由里调用同步阻塞函数会发生什么？如何避免？',
    points: [
      '阻塞事件循环，所有并发请求都会被拖慢。',
      '用 run_in_threadpool/异步驱动，或改成同步 def 交给线程池。',
      '数据库和 HTTP 客户端优先选择异步版本。',
      '用压测和事件循环延迟监控发现阻塞。',
    ],
  },
  {
    id: 'py-error',
    track: 'python',
    level: '进阶',
    title: 'FastAPI 统一异常与日志',
    prompt: 'FastAPI 如何做统一异常处理和日志？',
    points: [
      '自定义异常加 exception handler，统一映射状态码和错误体。',
      '区分 4xx 业务错误与 5xx 系统错误。',
      '日志带 request id，不把堆栈或 SQL 返回给客户端。',
      '监控 5xx 与慢请求，配置告警而不是只写文件。',
    ],
  },
  {
    id: 'py-deploy',
    track: 'python',
    level: '进阶',
    title: 'FastAPI 容器化部署',
    prompt: '把 FastAPI 放进 Docker 部署，需要检查哪些点？',
    points: [
      '非 root 用户、固定依赖、健康检查。',
      '配置通过环境变量注入，密钥不打进镜像。',
      '迁移在启动前独立执行；多副本避免重复迁移。',
      '日志到 stdout，处理优雅停机和连接池回收。',
    ],
  },
  {
    id: 'java-jpa-n-plus-one',
    track: 'java',
    level: '基础',
    title: 'JPA N+1 查询',
    prompt: 'JPA 的 N+1 查询怎么发现和解决？',
    points: [
      '打开 SQL 日志或统计，观察一次查询后跟出多次查询。',
      '用 join fetch、EntityGraph 或批量抓取。',
      'DTO 投影只取需要的列。',
      '分页与集合抓取要避免内存膨胀。',
    ],
  },
  {
    id: 'java-transaction',
    track: 'java',
    level: '基础',
    title: '@Transactional 失效场景',
    prompt: '@Transactional 什么情况下会失效？',
    points: [
      '同类内部自调用绕过代理。',
      '方法不是 public、异常被吞或 rollbackFor 配置不当。',
      '事务传播行为与只读事务要明确。',
      '事务里不要做远程调用或长耗时操作。',
    ],
  },
  {
    id: 'java-exception',
    track: 'java',
    level: '基础',
    title: 'Spring Boot 全局异常',
    prompt: 'Spring Boot 如何做全局异常处理与 HTTP 状态码映射？',
    points: [
      '@RestControllerAdvice 配合 @ExceptionHandler。',
      '业务异常映射 4xx，未知异常映射 5xx。',
      '统一错误体包含 code、message、requestId，不返回堆栈。',
      '参数校验异常转换为字段级错误。',
    ],
  },
  {
    id: 'java-junit-mockito',
    track: 'java',
    level: '进阶',
    title: 'JUnit 5 + Mockito 测 Service',
    prompt: '如何用 JUnit 5 + Mockito 测试 Service 层，避免过度 mock？',
    points: [
      '构造器注入依赖，mock repository 或外部客户端。',
      '验证业务结果与关键交互，不验证所有内部调用。',
      '覆盖成功、边界和异常分支。',
      '不要 mock 被测 Service；集成测试补真实 JPA。',
    ],
  },
  {
    id: 'java-concurrency',
    track: 'java',
    level: '进阶',
    title: '线程池参数与拒绝策略',
    prompt: '线程池参数怎么定？拒绝策略如何选？',
    points: [
      '核心/最大线程数、队列容量、keepAlive 按任务类型与下游容量决定。',
      'CPU 密集与 IO 密集不同；避免无界队列。',
      '拒绝策略要可观测，关键任务不能静默丢弃。',
      '监控队列长度、活跃线程数和拒绝次数。',
    ],
  },
  {
    id: 'java-docker',
    track: 'java',
    level: '进阶',
    title: 'Spring Boot 容器化',
    prompt: 'Spring Boot 应用容器化要注意什么？',
    points: [
      '分层构建或多阶段构建，使用非 root 用户。',
      '配置外部化，密钥不进镜像。',
      '健康检查、JVM 内存参数与容器限制匹配。',
      '处理优雅停机、时区/编码与日志输出。',
    ],
  },
  {
    id: 'fe-project-performance',
    track: 'frontend',
    level: '进阶',
    title: '项目追问：一次真实性能优化',
    prompt: '讲一个你做过的前端性能优化：怎么定位、改了什么、结果如何？',
    points: [
      '用 STAR 讲清背景、指标（LCP/INP/包体积）和约束。',
      '先测量再优化：Performance 面板、Lighthouse、真实用户监控。',
      '说明取舍：拆包、图片、缓存、渲染次数，哪些有效哪些无效。',
      '给出前后对比与回归手段，而不是只说“感觉快了”。',
    ],
    followUps: ['如果优化后 INP 反而变差，你怎么排查？'],
  },
  {
    id: 'fe-system-design-board',
    track: 'frontend',
    level: '进阶',
    title: '系统设计：任务看板前端',
    prompt: '设计一个多人任务看板的前端：路由、状态、请求和错误态怎么划分？',
    points: [
      '路由按列表/详情/设置分层，URL 可分享、可回退。',
      '服务端状态与本地 UI 状态分开管理，避免重复缓存。',
      '请求层统一鉴权、错误码和取消；表单做乐观更新要有回滚。',
      '考虑空态、加载态、权限态与移动端布局。',
    ],
    followUps: ['两个人同时改同一个任务，前端怎么处理冲突？'],
  },
  {
    id: 'testing-project-regression',
    track: 'testing',
    level: '进阶',
    title: '项目追问：线上漏测复盘',
    prompt: '线上出现一个测试没覆盖的 bug，你怎么复盘和补测试？',
    points: [
      '先止损与定位，再区分是需求遗漏、用例遗漏还是环境差异。',
      '用最小复现补回归测试，优先放在最接近故障的层级。',
      '检查同类风险，补契约/集成测试，而不是只加一个断言。',
      '复盘要能回答“下次哪一步会拦住它”。',
    ],
    followUps: ['如果这个 bug 依赖真实第三方，测试环境怎么模拟？'],
  },
  {
    id: 'testing-system-design-report',
    track: 'testing',
    level: '进阶',
    title: '系统设计：测试报告平台',
    prompt: '设计一个测试报告平台：上传、聚合、查询和权限怎么考虑？',
    points: [
      '报告按项目/分支/提交维度建模，保留原始结果与聚合指标。',
      '上传接口要幂等、限流、校验大小与格式。',
      '查询按时间与项目分区，失败用例可下钻到日志。',
      '权限区分访客、开发者和管理员，敏感日志脱敏。',
    ],
    followUps: ['报告量很大时，列表页怎么避免慢查询？'],
  },
  {
    id: 'python-project-incident',
    track: 'python',
    level: '进阶',
    title: '项目追问：接口超时事故',
    prompt: 'FastAPI 接口突然大量超时，你如何定位和恢复？',
    points: [
      '先看监控与日志：错误率、P95、数据库连接池、外部依赖。',
      '区分流量突增、慢查询、连接泄漏和部署回归。',
      '止血优先：限流、降级、回滚；再做根因修复。',
      '补超时、重试预算与压测，避免同类问题再次放大。',
    ],
    followUps: ['重试为什么可能让故障更严重？'],
  },
  {
    id: 'python-system-design-shortlink',
    track: 'python',
    level: '进阶',
    title: '系统设计：短链服务',
    prompt: '设计一个短链服务：生成、跳转、过期和统计怎么做？',
    points: [
      '短码生成要唯一，可用自增 ID + base62 或哈希冲突检测。',
      '跳转读多写少，缓存短码到长链映射，设置合理 TTL。',
      '过期与删除用软删除/延迟清理，避免缓存穿透。',
      '统计异步化，别让点击写库拖慢跳转。',
    ],
    followUps: ['如何防止短码被枚举爬取？'],
  },
  {
    id: 'java-project-transaction',
    track: 'java',
    level: '进阶',
    title: '项目追问：事务边界与自调用',
    prompt: 'Spring 项目里 @Transactional 为什么有时不生效？你怎么排查？',
    points: [
      '同类自调用绕过代理，事务注解不生效。',
      '检查方法是否 public、异常是否被吞、是否 rollbackFor 配置错误。',
      '事务内不要做远程调用和长耗时操作，避免连接占用。',
      '用集成测试验证回滚，而不是只看注解。',
    ],
    followUps: ['事务提交后要发消息，怎么保证最终一致？'],
  },
  {
    id: 'java-system-design-library',
    track: 'java',
    level: '进阶',
    title: '系统设计：图书借阅 API',
    prompt: '设计图书借阅 API：借书、还书、库存和并发怎么处理？',
    points: [
      '借阅记录与库存分离，借书用事务同时写记录和扣库存。',
      '并发扣减用条件更新或乐观锁，避免超借。',
      '还书幂等，重复请求不能重复加库存。',
      '列表查询分页，逾期计算用统一时钟。',
    ],
    followUps: ['热门书被大量抢借时，数据库压力怎么降？'],
  },
];

/**
 * 测试工程师路径的阶段定义。只负责分组，不复制课程数据。
 * 新增/调整 Vitest 测试章节时，应同步这里的章节 key 并更新测试。
 */
export interface TestingPathStage {
  key: string;
  title: string;
  description: string;
  outcomes: string[];
  chapters: string[];
  accent: string;
  /** 可选：这一阶段对应的下一步动作（项目、作品集等）。 */
  action?: { label: string; to: string };
}

export const TESTING_PATH_STAGES: TestingPathStage[] = [
  {
    key: 'basics',
    title: '测试基础与 TDD',
    description: '从第一个断言到测试结构、测试策略与 TDD 实战，建立可运行的测试习惯。',
    outcomes: ['独立写出 describe/it 与边界断言', '用 TDD 先写失败测试，再补实现'],
    chapters: ['basics', 'structure', 'array-object', 'test-strategy', 'tdd-practice'],
    accent: '#2563eb',
  },
  {
    key: 'mock-async',
    title: 'Mock、异步与测试数据',
    description: '掌握 Mock/Stub、异步与假时钟、快照、测试替身与数据工厂，处理真实依赖。',
    outcomes: ['隔离网络、时间与随机性', '用测试替身和工厂构造稳定数据'],
    chapters: ['mock', 'async', 'timers', 'snapshot', 'test-doubles', 'fixture'],
    accent: '#7c3aed',
  },
  {
    key: 'components',
    title: '组件测试与高级技巧',
    description: '用 happy-dom 验证 React 组件语义，并补齐参数化、自定义匹配器等进阶能力。',
    outcomes: ['按角色和可访问名称查询组件', '判断测试是否过度依赖实现细节'],
    chapters: ['react-testing', 'advanced'],
    accent: '#0891b2',
  },
  {
    key: 'e2e',
    title: 'Playwright E2E',
    description: '在真实 Chromium 中打开页面、操作表单、定位筛选，并用 page.route 拦截网络。',
    outcomes: ['用真实浏览器验证完整用户流程', '拦截并断言页面网络请求'],
    chapters: ['playwright-e2e'],
    accent: '#059669',
  },
  {
    key: 'api-quality',
    title: 'API 契约与质量门禁',
    description: '用 MSW 固定请求与错误，验证可访问性查询，并判断什么时候应该阻断合并。',
    outcomes: ['断言 URL、请求体、鉴权头与错误码', '为 CI 设计可执行的质量门禁'],
    chapters: ['quality-gates'],
    accent: '#d97706',
    action: { label: '去做 API 契约项目', to: '/testing/project/vitest-api-contract' },
  },
  {
    key: 'ci-projects',
    title: '覆盖率、项目与 CI',
    description: '看覆盖率、消除 flaky、做变异测试与测试审阅，最后用三个出口项目完成作品集。',
    outcomes: ['读懂覆盖率、变异测试与 flaky 信号', '完成 3 个可提交的测试出口项目'],
    chapters: ['coverage-advanced', 'quality-lab', 'projects', 'tdd-advanced', 'vitest-vs-jest'],
    accent: '#dc2626',
    action: { label: '打开测试出口作品集', to: '/testing/portfolio' },
  },
];

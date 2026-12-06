/**
 * 测试工程师路径的阶段定义。只负责分组，不复制课程数据。
 * 新增/调整 Vitest 测试章节时，应同步这里的章节 key 并更新测试。
 */
export interface TestingPathStage {
  key: string;
  title: string;
  description: string;
  chapters: string[];
  accent: string;
}

export const TESTING_PATH_STAGES: TestingPathStage[] = [
  {
    key: 'basics',
    title: '测试基础与 TDD',
    description: '从第一个断言到测试结构、测试策略与 TDD 实战，建立可运行的测试习惯。',
    chapters: ['basics', 'structure', 'array-object', 'test-strategy', 'tdd-practice'],
    accent: '#2563eb',
  },
  {
    key: 'mock-async',
    title: 'Mock、异步与测试数据',
    description: '掌握 Mock/Stub、异步与假时钟、快照、测试替身与数据工厂，处理真实依赖。',
    chapters: ['mock', 'async', 'timers', 'snapshot', 'test-doubles', 'fixture'],
    accent: '#7c3aed',
  },
  {
    key: 'components',
    title: '组件测试与高级技巧',
    description: '用 happy-dom 验证 React 组件语义，并补齐参数化、自定义匹配器等进阶能力。',
    chapters: ['react-testing', 'advanced'],
    accent: '#0891b2',
  },
  {
    key: 'e2e',
    title: 'Playwright E2E',
    description: '在真实 Chromium 中打开页面、操作表单、定位筛选，并用 page.route 拦截网络。',
    chapters: ['playwright-e2e'],
    accent: '#059669',
  },
  {
    key: 'api-quality',
    title: 'API 契约与质量门禁',
    description: '用 MSW 固定请求与错误，验证可访问性查询，并判断什么时候应该阻断合并。',
    chapters: ['quality-gates'],
    accent: '#d97706',
  },
  {
    key: 'ci-projects',
    title: '覆盖率、项目与 CI',
    description: '看覆盖率、消除 flaky、做变异测试与测试审阅，最后用三个出口项目完成作品集。',
    chapters: ['coverage-advanced', 'quality-lab', 'projects', 'tdd-advanced', 'vitest-vs-jest'],
    accent: '#dc2626',
  },
];

export interface TestResult {
  status: 'idle' | 'running' | 'success' | 'error';
  output: string;
  /** 独立“运行代码”结果；测试运行不设置 */
  kind?: 'run';
  duration?: string;
  passed?: number;
  failed?: number;
  pending?: number;
  error?: string;
  /** 逐用例结果（含耗时与失败定位） */
  tests?: TestCaseSummary[];
  /** 失败用例在编辑器中的定位标记（普通模式，用户编辑测试文件时有效） */
  markers?: ErrorMarker[];
  /** 覆盖率摘要（开启 coverage 时返回） */
  coverage?: CoverageSummary;
  /** Capstone 项目验收摘要 */
  report?: ProjectAcceptanceReport;
}

export interface RunResult {
  success: boolean;
  output: string;
  passed: number;
  failed: number;
  /** 独立“运行代码”结果；测试运行不设置 */
  kind?: 'run';
  pending?: number;
  error?: string;
  tests?: TestCaseSummary[];
  markers?: ErrorMarker[];
  coverage?: CoverageSummary;
  /** Capstone 项目验收摘要（普通课时不返回） */
  report?: ProjectAcceptanceReport;
}

export interface ProjectAcceptanceCriterion {
  name: string;
  label: string;
  status: 'passed' | 'failed';
  duration?: number;
}

export interface ProjectCodeReviewIssue {
  severity: 'high' | 'medium' | 'low';
  file: string;
  message: string;
}

export interface ProjectCodeReview {
  score: number;
  issues: ProjectCodeReviewIssue[];
}

export interface ProjectAcceptanceReport {
  projectKey: string;
  title: string;
  status: 'passed' | 'failed';
  passed: number;
  failed: number;
  total: number;
  generatedAt: number;
  durationMs?: number;
  database: boolean;
  environment: string[];
  criteria: ProjectAcceptanceCriterion[];
  review?: ProjectCodeReview;
}

/** 知识小测 */
export interface Quiz {
  question: string;
  options: string[];
  /** 正确选项下标 */
  answer: number;
}

/** 变异测试配置（服务端使用；source 会随公开数据下发，便于学习者阅读被测代码） */
export interface MutationConfig {
  /** 被测源文件名，如 calculator.ts */
  sourceFile: string;
  /** 被测源码 */
  source: string;
  /** 通过阈值（mutation score，0-100） */
  threshold: number;
  /** 最多生成多少个变异体，默认 6 */
  maxMutants?: number;
  description?: string;
}

export interface MutationMutant {
  id: string;
  description: string;
  line: number;
  status: 'killed' | 'survived';
}

export interface MutationResult {
  success: boolean;
  /** mutation score，0-100 */
  score: number;
  total: number;
  killed: number;
  survived: number;
  baselinePassed: boolean;
  mutants: MutationMutant[];
  output?: string;
}

/** AI 生成测试审阅：correct / explanation 只在服务端保留 */
export interface ReviewIssue {
  id: string;
  label: string;
}

export interface ReviewConfig {
  /** 待审阅的 AI 生成测试 */
  aiCode: string;
  /** 可选的问题清单 */
  issues: ReviewIssue[];
  /** 正确问题 id（服务端判分，不下发） */
  correct?: string[];
  /** 解析（服务端判分后下发） */
  explanation?: string;
}

export interface ReviewResult {
  success: boolean;
  score: number;
  selected: string[];
  correct: string[];
  total: number;
  explanation: string;
}

export interface Lesson {
  key: string;
  title: string;
  description: string;
  code: string;
  solution?: string;
  tips?: string[];
  /** TDD 模式下的可见测试文件（同时作为主校验） */
  grader?: string;
  /** 额外隐藏校验（只在服务端保留，不下发客户端） */
  hiddenGrader?: string;
  /**
   * 示例课公开标记（由 scripts/gen-public-data.ts 在剥离 hiddenGrader 前计算）：
   * 该课时没有 grader / hiddenGrader，初始 code 只是可运行示例，需动手修改后才算完成。
   */
  exampleGuard?: boolean;
  quiz?: Quiz[];
  environment?: 'jsdom';
  extraFiles?: Record<string, string>;
  benchmark?: boolean;
  /** 单课时覆盖轨道默认运行时（如 Python 课里的 pytest） */
  runtime?: TrackRuntime;
  /** 用户代码文件名，默认按运行时决定（Vitest 为 lesson.ts，Python 为 lesson.py） */
  entry?: string;
  /** 是否为本课收集覆盖率；默认由运行时决定 */
  coverage?: boolean;
  /** 独立运行示例：Java 为带 main 的 Preview 类源码；前端为 Node/jsdom 追加片段 */
  preview?: string;
  /** 测试专项课时的演示脚本：不执行用户测试，只运行服务端准备的示例以展示被测行为 */
  demo?: string;
  /** 前端 preview 的执行方式：node 为纯 TS/JS；jsdom 为 React/DOM 组件预览 */
  previewKind?: 'node' | 'jsdom';
  /** Spring Boot 课时：可启动真实应用并预览接口或运行示例 */
  springPreview?: boolean;
  /** Next 课时的运行地址：启动真实 next dev 后访问该路径并返回页面/接口响应 */
  previewUrl?: string;
  /** 进阶选修课：可运行、可记录进度，但不计入当前就业证书的核心课时 */
  optional?: boolean;
  /** Playwright 课时的夹具页面 key（服务端 fixture，不下发 HTML） */
  e2eFixture?: string;
  /** 变异测试课型：用户编辑测试，源文件由服务端提供 */
  mutation?: MutationConfig;
  /** AI 生成测试审阅课型 */
  review?: ReviewConfig;
}

export interface Chapter {
  key: string;
  title: string;
  description: string;
  lessons: Lesson[];
  /** 章节归属：前端基础 / 测试专项；默认视为测试专项，兼容旧数据 */
  category?: 'foundation' | 'testing';
}

export type TrackKey = 'vitest' | 'python' | 'java';
export type TrackRuntime = 'vitest' | 'pytest' | 'junit' | 'java-spring' | 'playwright' | 'next';
export type TrackStatus = 'live' | 'coming-soon';

/** 产品入口的公开元信息；不包含课时答案，可安全进入客户端 bundle。 */
export interface TrackMeta {
  key: TrackKey;
  title: string;
  shortTitle: string;
  description: string;
  route: string;
  language: 'typescript' | 'python' | 'java';
  runtime: TrackRuntime;
  status: TrackStatus;
  plannedLessons: number;
  accent: string;
  icon: 'experiment' | 'python' | 'java';
  highlights: string[];
  modules: string[];
  certificateTitle: string;
  examKey: string;
}

/** 服务端完整轨道：只有服务端模块可以引用 chapters。 */
export interface Track extends TrackMeta {
  chapters: Chapter[];
}

/** 测试出口作品集：服务端验收通过后保存的项目记录。 */
export interface TestingPortfolioSubmission {
  projectKey: string;
  title: string;
  submittedAt: number;
  filesHash: string;
  fileNames: string[];
  report: ProjectAcceptanceReport;
}

export interface TestingPortfolioResponse {
  submissions: TestingPortfolioSubmission[];
  required: Array<{
    key: string;
    title: string;
    description: string;
    minReviewScore: number;
  }>;
  optional: Array<{
    key: string;
    title: string;
    description: string;
    minReviewScore: number;
  }>;
  updatedAt: number;
}

export interface TestingCertificateProject {
  key: string;
  title: string;
  description: string;
  minReviewScore: number;
  accepted: boolean;
  reviewScore: number | null;
  submittedAt: number | null;
  status: 'accepted' | 'missing' | 'review-low';
}

export interface TestingEmploymentCertificate {
  trackKey: 'vitest';
  eligible: boolean;
  total: number;
  passed: number;
  percent: number;
  examScore: number;
  examPassed: boolean;
  projects: TestingCertificateProject[];
  projectsAccepted: number;
  projectsRequired: number;
  reviewMinimum: number;
  certificateId: string | null;
  issuedAt: number | null;
  learnerName?: string;
}

/** Java Capstone 提交记录（服务端重新验收通过才写入）。 */
export interface JavaProjectRecord {
  projectKey: string;
  title: string;
  submittedAt: number;
  filesHash: string;
  fileNames: string[];
  report: ProjectAcceptanceReport;
}

/** Python Capstone 提交记录（服务端重新验收通过才写入）。 */
export interface PythonProjectRecord {
  projectKey: string;
  title: string;
  submittedAt: number;
  filesHash: string;
  fileNames: string[];
  report: ProjectAcceptanceReport;
}

/** Python 后端项目证书核验结果。 */
export interface PythonProjectCertificate {
  trackKey: 'python';
  eligible: boolean;
  total: number;
  passed: number;
  percent: number;
  examScore: number;
  examPassed: boolean;
  project: {
    key: string;
    title: string;
    accepted: boolean;
    reviewScore: number | null;
    submittedAt: number | null;
    passedCriteria: number;
    totalCriteria: number;
    status: 'accepted' | 'missing' | 'review-low';
  };
  reviewMinimum: number;
  certificateId: string | null;
  issuedAt: number | null;
  learnerName?: string;
}

/** Java 后端项目证书核验结果。 */
export interface JavaProjectCertificate {
  trackKey: 'java';
  eligible: boolean;
  total: number;
  passed: number;
  percent: number;
  examScore: number;
  examPassed: boolean;
  project: {
    key: string;
    title: string;
    accepted: boolean;
    reviewScore: number | null;
    submittedAt: number | null;
    passedCriteria: number;
    totalCriteria: number;
    status: 'accepted' | 'missing' | 'review-low';
  };
  reviewMinimum: number;
  certificateId: string | null;
  issuedAt: number | null;
  learnerName?: string;
}

/** 项目人工审查：管理员对已通过自动验收的项目做二次确认。 */
export type ProjectReviewTrackKey = 'python' | 'java' | 'testing';
export type ProjectReviewStatus = 'pending' | 'approved' | 'changes_requested';

export interface ProjectReviewState {
  trackKey: ProjectReviewTrackKey;
  projectKey: string;
  status: ProjectReviewStatus;
  note: string;
  reviewedAt: number | null;
}

export interface AdminProjectReviewItem {
  userId: string;
  learnerName: string;
  trackKey: ProjectReviewTrackKey;
  projectKey: string;
  projectTitle: string;
  submittedAt: number;
  autoPassed: number;
  autoTotal: number;
  autoReviewScore: number | null;
  review: ProjectReviewState;
  reviewedBy: string | null;
}

export interface AdminProjectReviewsResponse {
  items: AdminProjectReviewItem[];
  summary: {
    total: number;
    pending: number;
    approved: number;
    changesRequested: number;
  };
  generatedAt: number;
}

export interface MyProjectReviewsResponse {
  reviews: ProjectReviewState[];
}

/** 单个文件的覆盖率（百分比 0-100；Unknown 时为 null） */
export interface CoverageFile {
  file?: string;
  lines: number | null;
  statements: number | null;
  branches: number | null;
  functions: number | null;
}

/** 内测运营指标（只聚合，不包含邮箱或代码）。 */
export interface BetaMetrics {
  generatedAt: number;
  windowDays: number;
  users: {
    total: number;
    active: number;
    learners: number;
  };
  funnel: {
    firstLesson: { opened: number; passed: number; rate: number };
    lessonRun: {
      runs: number;
      passed: number;
      failed: number;
      rate: number;
      p95Ms: number;
      avgMs: number;
      suspiciousPasses: number;
    };
    project: { learners: number; submitters: number; rate: number };
    retention7d: { eligible: number; retained: number; rate: number };
    certificate: { learners: number; earners: number; rate: number };
  };
  tracks: Array<{
    trackKey: string;
    label: string;
    opened: number;
    runs: number;
    passed: number;
    rate: number;
  }>;
  runtimes: Array<{
    runtime: string;
    label: string;
    containerized: boolean;
    runs: number;
    passed: number;
    failed: number;
    rate: number;
    p95Ms: number;
    totalMinutes: number;
  }>;
  outcomes: {
    lessonsPassed: number;
    lessonLearners: number;
    projectsSubmitted: number;
    examPassers: number;
    certificateEarners: number;
    tracks: Array<{
      trackKey: string;
      label: string;
      lessonsPassed: number;
      lessonLearners: number;
      projectsSubmitted: number;
      examPassers: number;
      certificateEarners: number;
    }>;
  };
  lessons: Array<{
    trackKey: string;
    trackLabel: string;
    chapterKey: string;
    lessonKey: string;
    runs: number;
    passed: number;
    failed: number;
    rate: number;
    p95Ms: number;
  }>;
  daily: Array<{
    date: string;
    activeUsers: number;
    runs: number;
    passes: number;
  }>;
}

/** 覆盖率摘要 */
export interface CoverageSummary {
  total: CoverageFile;
  files: CoverageFile[];
}

/** 逐用例结果 */
export interface TestCaseSummary {
  name: string;
  status: 'passed' | 'failed' | 'pending' | 'skipped';
  duration?: number;
  file?: string;
  line?: number;
}

/** 编辑器内错误定位 */
export interface ErrorMarker {
  line: number;
  message: string;
  /** 失败所在文件名（用于 TDD 模式过滤到用户实现文件） */
  file?: string;
}

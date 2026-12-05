import type { TrackKey, TrackMeta } from './types';

/**
 * 产品入口目录：只放可公开的安全元信息。
 * 这里不引用 data.ts，避免课时答案被打进客户端 bundle。
 */
export const TRACK_CATALOG: TrackMeta[] = [
  {
    key: 'vitest',
    title: '前端测试实验室',
    shortTitle: '前端测试',
    description: '用真实 Vitest 与 Playwright 练前端测试：断言、Mock、异步、TDD、覆盖率、变异测试与质量门禁。',
    route: '/testing',
    language: 'typescript',
    runtime: 'vitest',
    status: 'live',
    plannedLessons: 76,
    accent: '#2563eb',
    icon: 'experiment',
    highlights: ['20 章 / 76 课', '真实 Vitest 与 Playwright', 'TDD、覆盖率、变异测试', 'MSW 与质量门禁'],
    modules: ['测试基础', '组件与异步', 'Mock 与测试替身', 'TDD 与质量实验室', '测试出口与质量门禁', 'Playwright E2E'],
    certificateTitle: '前端测试与质量工程证书',
    examKey: 'vitest',
  },
  {
    key: 'python',
    title: 'Python 全栈实验室',
    shortTitle: 'Python 全栈',
    description: '从 Python 基础、pytest 到 FastAPI、PostgreSQL 和 Docker，完成一个可部署的后端项目。',
    route: '/python',
    language: 'python',
    runtime: 'pytest',
    status: 'coming-soon',
    plannedLessons: 30,
    accent: '#059669',
    icon: 'python',
    highlights: ['首发 30 节 MVP', 'pytest + FastAPI', 'PostgreSQL + Docker'],
    modules: ['Python 基础', 'pytest 测试', 'FastAPI 与 PostgreSQL', '工程化与 Capstone'],
    certificateTitle: 'Python 后端 / 全栈证书',
    examKey: 'python',
  },
  {
    key: 'java',
    title: 'Java 全栈实验室',
    shortTitle: 'Java 全栈',
    description: '从 Java 基础、JUnit 5 到 Spring Boot、MySQL 和 Docker，走通后端开发与测试。',
    route: '/java',
    language: 'java',
    runtime: 'junit',
    status: 'coming-soon',
    plannedLessons: 30,
    accent: '#d97706',
    icon: 'java',
    highlights: ['30 节 MVP', 'Java 21 + JUnit 5 + Mockito', 'Spring Boot + JPA + MySQL', 'Maven 真实测试'],
    modules: ['Java 基础', 'JUnit 5 测试', '集合与泛型', '面向对象进阶', '函数式与常用类', 'JUnit 5 进阶'],
    certificateTitle: 'Java 后端证书',
    examKey: 'java',
  },
];

const TRACK_KEYS = new Set<TrackKey>(TRACK_CATALOG.map((track) => track.key));

export function isTrackKey(value: unknown): value is TrackKey {
  return typeof value === 'string' && TRACK_KEYS.has(value as TrackKey);
}

export function getTrackMeta(key: TrackKey): TrackMeta {
  const track = TRACK_CATALOG.find((item) => item.key === key);
  if (!track) throw new Error(`Unknown track: ${key}`);
  return track;
}

import type { TrackKey, TrackMeta } from './types';

/**
 * 产品入口目录：只放可公开的安全元信息。
 * 这里不引用 data.ts，避免课时答案被打进客户端 bundle。
 */
export const TRACK_CATALOG: TrackMeta[] = [
  {
    key: 'vitest',
    title: '前端开发实验室',
    shortTitle: '前端开发',
    description:
      '从 HTML、CSS、JavaScript、TypeScript、浏览器与 React，到 React 进阶、真实 Next.js、状态管理、Web 性能和 Vitest / Playwright 测试，一条完整的前端开发路线。',
    route: '/testing',
    language: 'typescript',
    runtime: 'vitest',
    status: 'live',
    plannedLessons: 150,
    accent: '#7170ff',
    icon: 'experiment',
    highlights: ['37 章 / 150 课', '74 节前端基础', '5 个应用章节', 'Vitest + Playwright + 真实 Next.js'],
    modules: [
      'HTML 与可访问性',
      'CSS 与设计系统',
      'JavaScript 核心',
      'JavaScript 进阶',
      'TypeScript',
      '浏览器与网络',
      'React 开发',
      '工程化与构建',
      'React 进阶',
      'Next.js 应用与真实运行时',
      '状态管理与数据流',
      'Web 性能与可观测性',
      '响应式与浏览器渲染',
      '表单鉴权与 Web 安全',
      '部署与持续交付',
      '测试工程',
    ],
    certificateTitle: '前端开发与测试工程证书',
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
    status: 'live',
    plannedLessons: 100,
    accent: '#5f9df7',
    icon: 'python',
    highlights: ['30 核心 + 70 进阶已开放', 'pytest + FastAPI', 'SQLAlchemy + Docker', '完整轨道已开放 100 课'],
    modules: [
      'Python 基础',
      'pytest 测试',
      'FastAPI 与 PostgreSQL',
      '工程化与 Capstone',
      'Python 工程进阶',
      'FastAPI 进阶',
      'pytest 进阶',
      '数据库进阶',
      'Python 标准库',
      'Docker 与部署',
      'CI 与质量',
    ],
    certificateTitle: 'Python 后端 / 全栈证书',
    examKey: 'python',
  },
  {
    key: 'java',
    title: 'Java 全栈实验室',
    shortTitle: 'Java 全栈',
    description: '从 Java 基础、JUnit 5 到 Spring Boot + JPA + MySQL 项目实战，走通后端开发与测试。',
    route: '/java',
    language: 'java',
    runtime: 'junit',
    status: 'live',
    plannedLessons: 40,
    accent: '#b08cff',
    icon: 'java',
    highlights: ['40 节核心课', 'Java 21 + JUnit 5 + Mockito', 'Spring Boot + JPA 实战 10 节', 'MySQL Capstone 项目'],
    modules: ['Java 基础', 'JUnit 5 测试', '集合与泛型', '面向对象进阶', '函数式与常用类', 'JUnit 5 进阶', 'Spring Boot 与 JPA 实战'],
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

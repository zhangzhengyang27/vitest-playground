import { describe, expect, it } from 'vitest';
import {
  buildJavaProjectFiles,
  buildJavaProjectReview,
  javaLibraryProjectServer,
  isJavaProject,
  runJavaProject,
} from '../server/projects/javaProject';
import { evaluateJavaProjectCertificate } from '../server/javaProjectCertificate';
import { getTrackChapters } from '../src/pages/vitest-learn/tracks.server';
import { JAVA_PROJECT_POM } from '../server/runner/javaRunner';

const CHECK = process.env.JAVA_PROJECT_CHECK === '1';

describe('Java Capstone 结构', () => {
  it('starter 包含 10 个文件，验收测试在服务端', () => {
    const project = javaLibraryProjectServer;
    expect(Object.keys(project.files)).toHaveLength(10);
    expect(project.files[project.entry]).toContain('BookService');
    expect(project.files[project.acceptancePath]).toBeUndefined();
    expect(project.acceptance).toContain('class AcceptanceTest');
    expect(project.acceptanceCriteria).toHaveLength(8);
  });

  it('运行文件覆盖固定 POM 与服务端验收测试，用户测试不参与运行', () => {
    const { runtimeFiles } = buildJavaProjectFiles(
      javaLibraryProjectServer.key,
      javaLibraryProjectServer.referenceFiles,
    );
    expect(runtimeFiles['pom.xml']).toBe(JAVA_PROJECT_POM);
    expect(runtimeFiles[javaLibraryProjectServer.acceptancePath]).toContain('AcceptanceTest');
    expect(runtimeFiles['src/test/java/com/example/library/book/BookApiTest.java']).toBeUndefined();
  });

  it('拒绝路径穿越、未知文件与覆盖验收测试', () => {
    const key = javaLibraryProjectServer.key;
    expect(() => buildJavaProjectFiles(key, { '../pom.xml': 'x' })).toThrow();
    expect(() => buildJavaProjectFiles(key, { 'pom.xml': 'x' })).toThrow();
    expect(() =>
      buildJavaProjectFiles(key, {
        [javaLibraryProjectServer.acceptancePath]: 'x',
      }),
    ).toThrow();
  });

  it('项目运行入口能识别 Java 项目', () => {
    expect(isJavaProject(javaLibraryProjectServer.key)).toBe(true);
    expect(isJavaProject('python-task-api')).toBe(false);
  });

  it('参考实现代码审查达到 80 分', () => {
    const review = buildJavaProjectReview(javaLibraryProjectServer.referenceFiles);
    expect(review.score, JSON.stringify(review.issues)).toBeGreaterThanOrEqual(80);
  });
});

describe('Java 后端项目证书', () => {
  const ids = getTrackChapters('java').flatMap((chapter) =>
    chapter.lessons.map((lesson) => `java:${chapter.key}:${lesson.key}`),
  );
  const progress = Object.fromEntries(ids.map((id) => [id, { status: 'passed' }]));
  const record = {
    projectKey: javaLibraryProjectServer.key,
    title: javaLibraryProjectServer.title,
    submittedAt: Date.now(),
    filesHash: 'abc',
    fileNames: ['BookService.java'],
    report: {
      projectKey: javaLibraryProjectServer.key,
      title: javaLibraryProjectServer.title,
      status: 'passed' as const,
      passed: 8,
      failed: 0,
      total: 8,
      generatedAt: Date.now(),
      database: true,
      environment: ['Java 21', 'MySQL 8.4 隔离库'],
      criteria: [],
      review: { score: 85, issues: [] },
    },
  };

  it('30 节 + 考试 80 + 项目审查 80 才可签发', () => {
    const cert = evaluateJavaProjectCertificate('u_test', progress, { score: 90, at: Date.now() }, record);
    expect(cert.eligible).toBe(true);
    expect(cert.certificateId).toMatch(/^VP-JAVA-\d{4}-[A-F0-9]{10}$/);
    expect(cert.project.status).toBe('accepted');
  });

  it('代码审查低于 80 时标记 review-low 且不签发', () => {
    const low = {
      ...record,
      report: { ...record.report, review: { score: 70, issues: [] } },
    };
    const cert = evaluateJavaProjectCertificate('u_test', progress, { score: 90, at: Date.now() }, low);
    expect(cert.eligible).toBe(false);
    expect(cert.project.status).toBe('review-low');
    expect(cert.certificateId).toBeNull();
  });
});

describe.runIf(CHECK)('Java Capstone 真实 MySQL + Docker 验收', () => {
  it('参考实现 8/8 通过，输出包含 MySQL 与 Docker', async () => {
    const result = await runJavaProject(
      javaLibraryProjectServer.key,
      javaLibraryProjectServer.referenceFiles,
    );
    expect(result.success, result.output).toBe(true);
    expect(result.report?.status).toBe('passed');
    expect(result.report?.passed).toBe(8);
    expect(result.report?.review?.score).toBeGreaterThanOrEqual(80);
    expect(result.output).toContain('Docker 隔离容器');
  }, 240_000);

  it('starter 不通过，但 health 可通过', async () => {
    const result = await runJavaProject(javaLibraryProjectServer.key, javaLibraryProjectServer.files);
    expect(result.success).toBe(false);
    expect(result.report?.status).toBe('failed');
    expect(result.report?.criteria.find((item) => item.name === 'healthCheck')?.status).toBe('passed');
  }, 240_000);
});

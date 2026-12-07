import { describe, expect, it } from 'vitest';
import { evaluateTestingCertificate } from '../server/testingCertificate';
import { OPTIONAL_TESTING_PROJECTS, REQUIRED_TESTING_PROJECTS } from '../server/testingPortfolio';
import { getTrackChapters } from '../src/pages/vitest-learn/tracks.server';
import type { ProjectAcceptanceReport, TestingPortfolioSubmission } from '../src/pages/vitest-learn/types';

const vitestChapters = getTrackChapters('vitest');
const progress = Object.fromEntries(
  vitestChapters.flatMap((chapter) =>
    chapter.lessons.map((lesson) => [`vitest:${chapter.key}:${lesson.key}`, { status: 'passed' }]),
  ),
);

function report(projectKey: string, score: number): ProjectAcceptanceReport {
  return {
    projectKey,
    title: projectKey,
    status: 'passed',
    passed: 4,
    failed: 0,
    total: 4,
    generatedAt: 1000,
    database: false,
    environment: ['Node 22', 'Vitest 4.1'],
    criteria: [],
    review: { score, issues: [] },
  };
}

function submissions(score = 90): TestingPortfolioSubmission[] {
  return REQUIRED_TESTING_PROJECTS.map((project, index) => ({
    projectKey: project.key,
    title: project.title,
    submittedAt: 1000 + index,
    filesHash: `hash-${index}`,
    fileNames: ['README.md'],
    report: report(project.key, score),
  }));
}

describe('测试工程师就业证书', () => {
  it('76 课 + 考试 80 + 三个项目审查 80 才发证', () => {
    const cert = evaluateTestingCertificate('u_test', progress, { score: 80, at: 2000 }, submissions(80));
    expect(cert.eligible).toBe(true);
    expect(cert.total).toBe(76);
    expect(cert.passed).toBe(76);
    expect(cert.projectsAccepted).toBe(3);
    expect(cert.certificateId).toMatch(/^VP-TE-\d{4}-[A-F0-9]{10}$/);
    expect(evaluateTestingCertificate('u_test', progress, { score: 80, at: 2000 }, submissions(80)).certificateId)
      .toBe(cert.certificateId);
  });

  it('缺少项目或审查低于 80 不发证', () => {
    const missing = submissions().slice(0, 2);
    expect(evaluateTestingCertificate('u_test', progress, { score: 90, at: 2000 }, missing).eligible).toBe(false);
    const low = evaluateTestingCertificate('u_test', progress, { score: 90, at: 2000 }, submissions(79));
    expect(low.eligible).toBe(false);
    expect(low.projects.every((project) => project.status === 'review-low')).toBe(true);
    expect(low.projects[0].reviewScore).toBe(79);
  });

  it('课时缺失或考试不足 80 不发证', () => {
    const missingLesson = { ...progress };
    const testingChapter = vitestChapters.find((chapter) => chapter.category === 'testing');
    delete missingLesson[`vitest:${testingChapter?.key}:${testingChapter?.lessons[0]?.key}`];
    expect(evaluateTestingCertificate('u_test', missingLesson, { score: 90, at: 1 }, submissions()).eligible).toBe(false);
    expect(evaluateTestingCertificate('u_test', progress, { score: 79, at: 1 }, submissions()).eligible).toBe(false);
    expect(evaluateTestingCertificate('u_test', progress, null, submissions()).eligible).toBe(false);
  });

  it('前端应用 Capstone 只作附加项目，不改变测试证书要求', () => {
    const frontend = OPTIONAL_TESTING_PROJECTS.find((project) => project.key === 'frontend-app-capstone');
    expect(frontend).toBeTruthy();
    const withFrontend = [
      ...submissions(80),
      {
        projectKey: frontend!.key,
        title: frontend!.title,
        submittedAt: 3000,
        filesHash: 'hash-frontend',
        fileNames: ['App.tsx'],
        report: report(frontend!.key, 95),
      },
    ];
    const cert = evaluateTestingCertificate('u_test', progress, { score: 80, at: 2000 }, withFrontend);
    expect(cert.eligible).toBe(true);
    expect(cert.projects.map((project) => project.key)).toEqual(
      REQUIRED_TESTING_PROJECTS.map((project) => project.key),
    );
  });
});

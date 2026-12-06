/**
 * 测试工程师就业证书：在「Vitest 76 课 + 结业考试 80 分」之上，
 * 要求三个测试出口项目都通过隐藏验收，且每个项目代码审查 ≥ 80 分。
 *
 * 与原有「前端测试工程结业证书」分开：结业证书证明学完课程，就业证书
 * 证明能在真实项目中产出可验收的测试交付物。
 */
import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getSessionUser } from '../auth';
import { readUserProgress } from '../progressStore';
import { readExamResult } from '../exam';
import { getTrackChapters } from '../src/pages/vitest-learn/tracks.server';
import { readTestingPortfolio, REQUIRED_TESTING_PROJECTS } from './testingPortfolio';
import { recordAnalyticsEvent } from './analytics';

interface LessonRecord {
  status?: string;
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

export function evaluateTestingCertificate(
  userId: string,
  progress: Record<string, unknown>,
  exam: { score: number; at?: number } | null,
  submissions: Awaited<ReturnType<typeof readTestingPortfolio>>['submissions'],
): TestingEmploymentCertificate {
  const chapters = getTrackChapters('vitest').filter((chapter) => chapter.category !== 'foundation');
  const ids = chapters.flatMap((chapter) =>
    chapter.lessons.map((lesson) => `vitest:${chapter.key}:${lesson.key}`),
  );
  const records = progress as Record<string, LessonRecord | undefined>;
  const passed = ids.filter((id) => {
    if (records[id]?.status === 'passed') return true;
    // 兼容旧版 Vitest 进度 key（chapter:lesson）。
    return records[id.slice('vitest:'.length)]?.status === 'passed';
  }).length;
  const examScore = exam?.score ?? 0;
  const examPassed = examScore >= 80;

  const projects = REQUIRED_TESTING_PROJECTS.map((required) => {
    const submission = submissions.find((item) => item.projectKey === required.key);
    const reviewScore = submission?.report.review?.score ?? null;
    const accepted = Boolean(
      submission &&
        submission.report.status === 'passed' &&
        reviewScore !== null &&
        reviewScore >= required.minReviewScore,
    );
    return {
      key: required.key,
      title: required.title,
      description: required.description,
      minReviewScore: required.minReviewScore,
      accepted,
      reviewScore,
      submittedAt: submission?.submittedAt ?? null,
      status: accepted ? ('accepted' as const) : submission ? ('review-low' as const) : ('missing' as const),
    };
  });
  const projectsAccepted = projects.filter((project) => project.accepted).length;
  const lessonsOk = ids.length > 0 && passed === ids.length;
  const projectsOk = projectsAccepted === projects.length;
  const eligible = lessonsOk && examPassed && projectsOk;

  const year = new Date(exam?.at ?? Date.now()).getFullYear();
  const fingerprint = projects
    .map((project) => `${project.key}:${project.reviewScore ?? 0}:${project.submittedAt ?? 0}`)
    .join('|');
  const certificateId = eligible
    ? `VP-TE-${year}-${crypto
        .createHash('sha256')
        .update(`${userId}:${exam?.at}:${passed}:${examScore}:${fingerprint}`)
        .digest('hex')
        .slice(0, 10)
        .toUpperCase()}`
    : null;

  return {
    trackKey: 'vitest',
    eligible,
    total: ids.length,
    passed,
    percent: ids.length ? Math.round((passed / ids.length) * 100) : 0,
    examScore,
    examPassed,
    projects,
    projectsAccepted,
    projectsRequired: projects.length,
    reviewMinimum: 80,
    certificateId,
    issuedAt: eligible ? (exam?.at ?? null) : null,
  };
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

/** GET /api/me/testing-certificate */
export async function handleTestingCertificate(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }
  const user = await getSessionUser(req);
  if (!user) {
    sendJson(res, 401, { error: '请先登录' });
    return;
  }
  const [stored, exam, portfolio] = await Promise.all([
    readUserProgress(user.id),
    readExamResult(user.id, 'vitest', 'vitest'),
    readTestingPortfolio(user.id),
  ]);
  const cert = evaluateTestingCertificate(user.id, stored.progress, exam, portfolio.submissions);
  if (cert.eligible) {
    void recordAnalyticsEvent(user.id, 'certificate_issued', { trackKey: 'vitest' });
  }
  sendJson(res, 200, {
    ...cert,
    learnerName: user.name,
  });
}

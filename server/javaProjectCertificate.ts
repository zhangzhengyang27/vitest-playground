/**
 * Java 后端项目证书：40 节 Java 课时 + Java 结业考试 80 分 +
 * Spring Boot 项目通过服务端隐藏验收且代码审查 ≥ 80。
 */
import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getSessionUser } from '../auth';
import { readUserProgress } from '../progressStore';
import { readExamResult } from '../exam';
import { getTrackChapters } from '../src/pages/vitest-learn/tracks.server';
import { readJavaProjectRecord, type JavaProjectRecord } from './projects/javaProjectStore';
import { recordAnalyticsEvent } from './analytics';

interface LessonRecord {
  status?: string;
}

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

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

export function evaluateJavaProjectCertificate(
  userId: string,
  progress: Record<string, unknown>,
  exam: { score: number; at?: number } | null,
  record: JavaProjectRecord | null,
): JavaProjectCertificate {
  const ids = getTrackChapters('java').flatMap((chapter) =>
    chapter.lessons.map((lesson) => `java:${chapter.key}:${lesson.key}`),
  );
  const records = progress as Record<string, LessonRecord | undefined>;
  const passed = ids.filter((id) => records[id]?.status === 'passed').length;
  const examScore = exam?.score ?? 0;
  const examPassed = examScore >= 80;

  const reviewScore = record?.report.review?.score ?? null;
  const reportPassed = record?.report.status === 'passed';
  const accepted = Boolean(reportPassed && reviewScore !== null && reviewScore >= 80);
  const project = {
    key: record?.projectKey ?? 'java-library-api',
    title: record?.title ?? 'Capstone：图书管理 API',
    accepted,
    reviewScore,
    submittedAt: record?.submittedAt ?? null,
    passedCriteria: record?.report.passed ?? 0,
    totalCriteria: record?.report.total ?? 0,
    status: accepted
      ? ('accepted' as const)
      : record
        ? ('review-low' as const)
        : ('missing' as const),
  };

  const lessonsOk = ids.length > 0 && passed === ids.length;
  const eligible = lessonsOk && examPassed && accepted;
  const year = new Date(record?.submittedAt ?? exam?.at ?? Date.now()).getFullYear();
  const certificateId = eligible
    ? `VP-JAVA-${year}-${crypto
        .createHash('sha256')
        .update(
          `${userId}:${exam?.at}:${passed}:${examScore}:${record?.filesHash}:${record?.submittedAt}:${reviewScore}`,
        )
        .digest('hex')
        .slice(0, 10)
        .toUpperCase()}`
    : null;

  return {
    trackKey: 'java',
    eligible,
    total: ids.length,
    passed,
    percent: ids.length ? Math.round((passed / ids.length) * 100) : 0,
    examScore,
    examPassed,
    project,
    reviewMinimum: 80,
    certificateId,
    issuedAt: eligible ? (record?.submittedAt ?? null) : null,
  };
}

/** GET /api/me/java-capstone-certificate */
export async function handleJavaProjectCertificate(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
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
  const [stored, exam, record] = await Promise.all([
    readUserProgress(user.id),
    readExamResult(user.id, 'java'),
    readJavaProjectRecord(user.id),
  ]);
  const cert = evaluateJavaProjectCertificate(user.id, stored.progress, exam, record);
  if (cert.eligible) {
    void recordAnalyticsEvent(user.id, 'certificate_issued', {
      trackKey: 'java',
      projectKey: record?.projectKey,
    });
  }
  sendJson(res, 200, {
    ...cert,
    learnerName: user.name,
  });
}

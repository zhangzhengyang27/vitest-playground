/**
 * Python 后端项目证书：30 节 Python 核心课时 + Python 结业考试 80 分 +
 * FastAPI + PostgreSQL Capstone 通过服务端隐藏验收且代码审查 ≥ 80。
 */
import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getSessionUser } from '../auth';
import { readUserProgress } from '../progressStore';
import { readExamResult } from '../exam';
import { getTrackChapters } from '../src/pages/vitest-learn/tracks.server';
import { pythonTaskApiProject } from '../src/content/projects/python-task-api';
import type { PythonProjectCertificate, PythonProjectRecord } from '../src/pages/vitest-learn/types';
import { recordAnalyticsEvent } from './analytics';
import { readPythonProjectRecord } from './projects/pythonProjectStore';

interface LessonRecord {
  status?: string;
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

export function evaluatePythonProjectCertificate(
  userId: string,
  progress: Record<string, unknown>,
  exam: { score: number; at?: number } | null,
  record: PythonProjectRecord | null,
): PythonProjectCertificate {
  const ids = getTrackChapters('python').flatMap((chapter) =>
    chapter.lessons
      .filter((lesson) => lesson.optional !== true)
      .map((lesson) => `python:${chapter.key}:${lesson.key}`),
  );
  const records = progress as Record<string, LessonRecord | undefined>;
  const passed = ids.filter((id) => records[id]?.status === 'passed').length;
  const examScore = exam?.score ?? 0;
  const examPassed = examScore >= 80;

  const reviewScore = record?.report.review?.score ?? null;
  const reportPassed = record?.report.status === 'passed';
  const accepted = Boolean(reportPassed && reviewScore !== null && reviewScore >= 80);
  const project = {
    key: record?.projectKey ?? pythonTaskApiProject.key,
    title: record?.title ?? pythonTaskApiProject.title,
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
    ? `VP-PY-${year}-${crypto
        .createHash('sha256')
        .update(
          `${userId}:${exam?.at}:${passed}:${examScore}:${record?.filesHash}:${record?.submittedAt}:${reviewScore}`,
        )
        .digest('hex')
        .slice(0, 10)
        .toUpperCase()}`
    : null;

  return {
    trackKey: 'python',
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

/** GET /api/me/python-capstone-certificate */
export async function handlePythonProjectCertificate(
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
    readExamResult(user.id, 'python'),
    readPythonProjectRecord(user.id),
  ]);
  const cert = evaluatePythonProjectCertificate(user.id, stored.progress, exam, record);
  if (cert.eligible) {
    void recordAnalyticsEvent(user.id, 'certificate_issued', {
      trackKey: 'python',
      projectKey: pythonTaskApiProject.key,
    });
  }
  sendJson(res, 200, {
    ...cert,
    learnerName: user.name,
  });
}

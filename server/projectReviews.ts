/**
 * 项目人工审查队列：管理员对「已通过自动验收」的 Python / Java / 测试出口项目
 * 做二次确认或退回修改。只保存审查状态、短备注和时间，不复制用户源码。
 */
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { appendAudit } from '../audit';
import { getSessionUser, listUserSummaries } from '../auth';
import type {
  AdminProjectReviewItem,
  AdminProjectReviewsResponse,
  ProjectReviewState,
  ProjectReviewStatus,
  ProjectReviewTrackKey,
} from '../src/pages/vitest-learn/types';
import { readJavaProjectRecord } from './projects/javaProjectStore';
import { readPythonProjectRecord } from './projects/pythonProjectStore';
import { readTestingPortfolio } from './testingPortfolio';

const REVIEW_DIR = path.join(process.cwd(), '.data', 'reviews');
const REVIEW_FILE = path.join(REVIEW_DIR, 'project-reviews.json');
const MAX_BODY_BYTES = 32 * 1024;
const MAX_NOTE_LENGTH = 500;
const TRACKS: ProjectReviewTrackKey[] = ['python', 'java', 'testing'];
const STATUSES: ProjectReviewStatus[] = ['pending', 'approved', 'changes_requested'];

interface StoredReview extends ProjectReviewState {
  userId: string;
  reviewedBy: string;
  /** 审查针对的那次提交时间；重新提交后旧结论不再展示。 */
  submittedAt: number;
}

interface StoredReviewFile {
  reviews: StoredReview[];
  updatedAt: number;
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function isTrack(value: unknown): value is ProjectReviewTrackKey {
  return typeof value === 'string' && TRACKS.includes(value as ProjectReviewTrackKey);
}

function isStatus(value: unknown): value is ProjectReviewStatus {
  return typeof value === 'string' && STATUSES.includes(value as ProjectReviewStatus);
}

function keyOf(userId: string, trackKey: ProjectReviewTrackKey, projectKey: string): string {
  return `${userId}\u0000${trackKey}\u0000${projectKey}`;
}

function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let data = '';
    let size = 0;
    let settled = false;
    req.on('data', (chunk) => {
      if (settled) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        settled = true;
        req.destroy();
        reject(new Error('请求内容过大'));
        return;
      }
      data += chunk;
    });
    req.on('end', () => {
      if (settled) return;
      try {
        const parsed = JSON.parse(data || '{}');
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('请求体必须是对象');
        }
        resolve(parsed as Record<string, unknown>);
      } catch (error) {
        reject(error instanceof Error ? error : new Error('请求体不是合法 JSON'));
      }
    });
    req.on('error', (error) => {
      if (!settled) {
        settled = true;
        reject(error);
      }
    });
  });
}

async function readStore(): Promise<StoredReviewFile> {
  try {
    const raw = JSON.parse(await fs.promises.readFile(REVIEW_FILE, 'utf-8')) as Partial<StoredReviewFile>;
    const reviews = Array.isArray(raw.reviews)
      ? raw.reviews.filter((item): item is StoredReview => {
          if (!item || typeof item !== 'object') return false;
          const value = item as Partial<StoredReview>;
          return (
            typeof value.userId === 'string'
            && isTrack(value.trackKey)
            && typeof value.projectKey === 'string'
            && isStatus(value.status)
            && typeof value.note === 'string'
            && typeof value.reviewedBy === 'string'
            && typeof value.reviewedAt === 'number'
            && typeof value.submittedAt === 'number'
          );
        })
      : [];
    return { reviews, updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : 0 };
  } catch {
    return { reviews: [], updatedAt: 0 };
  }
}

async function writeStore(store: StoredReviewFile): Promise<void> {
  await fs.promises.mkdir(REVIEW_DIR, { recursive: true });
  const tmp = `${REVIEW_FILE}.${process.pid}.tmp`;
  await fs.promises.writeFile(tmp, JSON.stringify(store, null, 2), 'utf-8');
  await fs.promises.rename(tmp, REVIEW_FILE);
}

function defaultState(trackKey: ProjectReviewTrackKey, projectKey: string): ProjectReviewState {
  return {
    trackKey,
    projectKey,
    status: 'pending',
    note: '',
    reviewedAt: null,
  };
}

function toState(review: StoredReview): ProjectReviewState {
  return {
    trackKey: review.trackKey,
    projectKey: review.projectKey,
    status: review.status,
    note: review.note,
    reviewedAt: review.reviewedAt,
  };
}

async function readCurrentSubmissionTimes(userId: string): Promise<Map<string, number>> {
  const [python, java, testing] = await Promise.all([
    readPythonProjectRecord(userId),
    readJavaProjectRecord(userId),
    readTestingPortfolio(userId),
  ]);
  const result = new Map<string, number>();
  if (python) result.set(keyOf(userId, 'python', python.projectKey), python.submittedAt);
  if (java) result.set(keyOf(userId, 'java', java.projectKey), java.submittedAt);
  for (const submission of testing.submissions) {
    result.set(keyOf(userId, 'testing', submission.projectKey), submission.submittedAt);
  }
  return result;
}

function statusRank(status: ProjectReviewStatus): number {
  if (status === 'pending') return 0;
  if (status === 'changes_requested') return 1;
  return 2;
}

async function buildQueue(): Promise<AdminProjectReviewsResponse> {
  const users = listUserSummaries();
  const store = await readStore();
  const reviewMap = new Map(
    store.reviews.map((review) => [keyOf(review.userId, review.trackKey, review.projectKey), review]),
  );
  const items: AdminProjectReviewItem[] = [];

  for (const learner of users) {
    const [python, java, testing] = await Promise.all([
      readPythonProjectRecord(learner.id),
      readJavaProjectRecord(learner.id),
      readTestingPortfolio(learner.id),
    ]);
    const push = (
      trackKey: ProjectReviewTrackKey,
      projectKey: string,
      projectTitle: string,
      submittedAt: number,
      autoPassed: number,
      autoTotal: number,
      autoReviewScore: number | null,
    ) => {
      const stored = reviewMap.get(keyOf(learner.id, trackKey, projectKey));
      const currentReview = stored && stored.submittedAt === submittedAt ? stored : null;
      items.push({
        userId: learner.id,
        learnerName: learner.name || '未命名学员',
        trackKey,
        projectKey,
        projectTitle,
        submittedAt,
        autoPassed,
        autoTotal,
        autoReviewScore,
        review: currentReview ? toState(currentReview) : defaultState(trackKey, projectKey),
        reviewedBy: currentReview?.reviewedBy ?? null,
      });
    };

    if (python) {
      push(
        'python',
        python.projectKey,
        python.title,
        python.submittedAt,
        python.report.passed,
        python.report.total,
        python.report.review?.score ?? null,
      );
    }
    if (java) {
      push(
        'java',
        java.projectKey,
        java.title,
        java.submittedAt,
        java.report.passed,
        java.report.total,
        java.report.review?.score ?? null,
      );
    }
    for (const submission of testing.submissions) {
      push(
        'testing',
        submission.projectKey,
        submission.title,
        submission.submittedAt,
        submission.report.passed,
        submission.report.total,
        submission.report.review?.score ?? null,
      );
    }
  }

  items.sort((a, b) => (
    statusRank(a.review.status) - statusRank(b.review.status)
    || b.submittedAt - a.submittedAt
    || a.learnerName.localeCompare(b.learnerName, 'zh-CN')
  ));

  return {
    items,
    summary: {
      total: items.length,
      pending: items.filter((item) => item.review.status === 'pending').length,
      approved: items.filter((item) => item.review.status === 'approved').length,
      changesRequested: items.filter((item) => item.review.status === 'changes_requested').length,
    },
    generatedAt: Date.now(),
  };
}

/** GET/POST /api/admin/project-reviews */
export async function handleAdminProjectReviews(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const admin = await getSessionUser(req);
  if (!admin) {
    sendJson(res, 401, { error: '请先登录' });
    return;
  }
  if (!admin.isAdmin) {
    sendJson(res, 403, { error: '当前账号没有项目审查权限' });
    return;
  }

  if (req.method === 'GET') {
    sendJson(res, 200, await buildQueue());
    return;
  }
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readBody(req);
  } catch (error) {
    sendJson(res, 400, { error: error instanceof Error ? error.message : '请求无效' });
    return;
  }

  const { userId, trackKey, projectKey, status } = body;
  if (typeof userId !== 'string' || !isTrack(trackKey) || typeof projectKey !== 'string' || !isStatus(status)) {
    sendJson(res, 400, { error: 'userId、trackKey、projectKey、status 不合法' });
    return;
  }
  if (!projectKey.trim() || projectKey.length > 100) {
    sendJson(res, 400, { error: 'projectKey 不合法' });
    return;
  }
  if (body.note !== undefined && typeof body.note !== 'string') {
    sendJson(res, 400, { error: 'note 必须是字符串' });
    return;
  }
  const note = typeof body.note === 'string' ? body.note.trim() : '';
  if (note.length > MAX_NOTE_LENGTH) {
    sendJson(res, 400, { error: `备注不能超过 ${MAX_NOTE_LENGTH} 个字符` });
    return;
  }

  const queue = await buildQueue();
  const target = queue.items.find((item) => (
    item.userId === userId
    && item.trackKey === trackKey
    && item.projectKey === projectKey
  ));
  if (!target) {
    sendJson(res, 404, { error: '没有找到对应的项目提交记录' });
    return;
  }

  const store = await readStore();
  const key = keyOf(userId, trackKey, projectKey);
  store.reviews = store.reviews.filter((review) => keyOf(review.userId, review.trackKey, review.projectKey) !== key);
  if (status !== 'pending') {
    store.reviews.push({
      userId,
      trackKey,
      projectKey,
      status,
      note,
      reviewedBy: admin.id,
      reviewedAt: Date.now(),
      submittedAt: target.submittedAt,
    });
  }
  store.updatedAt = Date.now();
  await writeStore(store);
  appendAudit(admin.id, 'project.review', `${trackKey}:${projectKey} ${status}`);

  sendJson(res, 200, { ok: true });
}

/** GET /api/me/project-reviews：当前用户的项目人工审查状态。 */
export async function handleMyProjectReviews(req: IncomingMessage, res: ServerResponse): Promise<void> {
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
  const store = await readStore();
  const currentSubmissions = await readCurrentSubmissionTimes(user.id);
  sendJson(res, 200, {
    reviews: store.reviews
      .filter((review) => (
        review.userId === user.id
        && currentSubmissions.get(keyOf(review.userId, review.trackKey, review.projectKey)) === review.submittedAt
      ))
      .map(toState),
  });
}

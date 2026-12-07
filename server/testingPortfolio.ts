/**
 * 测试出口作品集：服务端保存「已通过隐藏验收」的项目记录。
 *
 * 客户端提交项目文件后，服务端重新装配并运行 Vitest 验收测试；只有验收通过
 * 才写入用户作品集，避免仅凭 localStorage 伪造通过状态。作品集记录同时是
 * 测试工程师就业证书的项目要求来源。
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getSessionUser } from '../auth';
import { appendAudit } from '../audit';
import { recordAnalyticsEvent } from './analytics';
import { runWithSlot } from '../vitestServerRunner';
import { isVitestProject, runVitestProject } from './projects/qualityGateProject';
import { vitestFrontendAppProject } from '../src/content/projects/vitest-frontend-app';
import type { ProjectAcceptanceReport } from '../src/pages/vitest-learn/types';

const USER_DIR = path.join(process.cwd(), '.data', 'users');
const MAX_BODY_BYTES = 2 * 1024 * 1024;
const MAX_FILES = 12;

export interface RequiredTestingProject {
  key: string;
  title: string;
  description: string;
  minReviewScore: number;
}

export const REQUIRED_TESTING_PROJECTS: RequiredTestingProject[] = [
  {
    key: 'vitest-quality-gate',
    title: 'CI 质量门禁',
    description: '综合失败用例、覆盖率、flaky 与耗时，决定流水线是否允许合并。',
    minReviewScore: 80,
  },
  {
    key: 'vitest-component-library',
    title: '组件库测试',
    description: '用用户语义验证 Button 的变体、禁用、点击与默认 type。',
    minReviewScore: 80,
  },
  {
    key: 'vitest-api-contract',
    title: 'API 契约',
    description: '用 MSW 固定查询参数、POST JSON、404/500 与网络错误。',
    minReviewScore: 80,
  },
];

/**
 * 前端应用 Capstone 也走同一套服务端复验与作品集记录，但只作为前端应用
 * 项目展示，不计入测试工程师证书的必做项目。
 */
export const OPTIONAL_TESTING_PROJECTS: RequiredTestingProject[] = [
  {
    key: vitestFrontendAppProject.key,
    title: vitestFrontendAppProject.title,
    description: vitestFrontendAppProject.description,
    minReviewScore: 80,
  },
];

export interface TestingPortfolioSubmission {
  projectKey: string;
  title: string;
  submittedAt: number;
  filesHash: string;
  fileNames: string[];
  report: ProjectAcceptanceReport;
}

interface TestingPortfolioFile {
  submissions: TestingPortfolioSubmission[];
  updatedAt: number;
}

export interface TestingPortfolioResponse {
  submissions: TestingPortfolioSubmission[];
  required: RequiredTestingProject[];
  optional: RequiredTestingProject[];
  updatedAt: number;
}

function portfolioFile(uid: string): string {
  return path.join(USER_DIR, uid, 'testing-portfolio.json');
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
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
        reject(new Error('提交内容过大'));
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

function isSubmission(value: unknown): value is TestingPortfolioSubmission {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const item = value as Partial<TestingPortfolioSubmission>;
  return (
    typeof item.projectKey === 'string' &&
    typeof item.title === 'string' &&
    typeof item.submittedAt === 'number' &&
    typeof item.filesHash === 'string' &&
    Array.isArray(item.fileNames) &&
    !!item.report &&
    typeof item.report === 'object'
  );
}

export async function readTestingPortfolio(uid: string): Promise<TestingPortfolioResponse> {
  try {
    const raw = JSON.parse(await fs.promises.readFile(portfolioFile(uid), 'utf-8')) as Partial<TestingPortfolioFile>;
    const submissions = Array.isArray(raw.submissions) ? raw.submissions.filter(isSubmission) : [];
    return {
      submissions,
      required: REQUIRED_TESTING_PROJECTS,
      optional: OPTIONAL_TESTING_PROJECTS,
      updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : 0,
    };
  } catch {
    return {
      submissions: [],
      required: REQUIRED_TESTING_PROJECTS,
      optional: OPTIONAL_TESTING_PROJECTS,
      updatedAt: 0,
    };
  }
}

export async function saveTestingSubmission(
  uid: string,
  submission: TestingPortfolioSubmission,
): Promise<TestingPortfolioResponse> {
  const current = await readTestingPortfolio(uid);
  const submissions = current.submissions.filter((item) => item.projectKey !== submission.projectKey);
  submissions.push(submission);
  const payload: TestingPortfolioFile = { submissions, updatedAt: Date.now() };
  const file = portfolioFile(uid);
  await fs.promises.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.promises.writeFile(tmp, JSON.stringify(payload, null, 2), 'utf-8');
  await fs.promises.rename(tmp, file);
  return {
    submissions,
    required: REQUIRED_TESTING_PROJECTS,
    optional: OPTIONAL_TESTING_PROJECTS,
    updatedAt: payload.updatedAt,
  };
}

function filesHash(files: Record<string, string>): string {
  const hash = crypto.createHash('sha256');
  for (const name of Object.keys(files).sort()) {
    hash.update(name);
    hash.update('\0');
    hash.update(files[name]);
    hash.update('\0');
  }
  return hash.digest('hex');
}

/** GET /api/testing/portfolio：读取当前登录用户的作品集。 */
export async function handleTestingPortfolio(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const user = await getSessionUser(req);
  if (!user) {
    sendJson(res, 401, { error: '请先登录' });
    return;
  }

  if (req.method === 'GET') {
    sendJson(res, 200, await readTestingPortfolio(user.id));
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

  const projectKey = typeof body.projectKey === 'string' ? body.projectKey : '';
  if (!isVitestProject(projectKey)) {
    sendJson(res, 400, { error: '未知的测试出口项目' });
    return;
  }
  if (!body.files || typeof body.files !== 'object' || Array.isArray(body.files)) {
    sendJson(res, 400, { error: 'files 必须是对象' });
    return;
  }
  const entries = Object.entries(body.files as Record<string, unknown>);
  if (entries.length > MAX_FILES) {
    sendJson(res, 400, { error: `文件数量超过上限（${MAX_FILES}）` });
    return;
  }
  if (entries.some(([, value]) => typeof value !== 'string')) {
    sendJson(res, 400, { error: 'files 的值必须是字符串' });
    return;
  }
  const incoming = body.files as Record<string, string>;

  const controller = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) controller.abort();
  });

  try {
    const result = await runWithSlot(() => runVitestProject(projectKey, incoming, controller.signal));
    const report = result.report;
    if (!report) {
      sendJson(res, 500, { error: '验收报告生成失败' });
      return;
    }
    if (report.status !== 'passed') {
      sendJson(res, 200, { ok: false, result, error: '项目验收未通过，尚未写入作品集' });
      return;
    }

    const project = REQUIRED_TESTING_PROJECTS.find((item) => item.key === projectKey);
    const submission: TestingPortfolioSubmission = {
      projectKey,
      title: project?.title ?? report.title,
      submittedAt: Date.now(),
      filesHash: filesHash(incoming),
      fileNames: Object.keys(incoming).sort(),
      report,
    };
    const portfolio = await saveTestingSubmission(user.id, submission);
    appendAudit(user.id, 'testing.portfolio.submit', `${projectKey} · ${report.passed}/${report.total}`);
    void recordAnalyticsEvent(user.id, 'project_submit', {
      trackKey: 'vitest',
      projectKey,
    });
    sendJson(res, 200, { ok: true, submission, portfolio, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message === 'RUNNER_BUSY') {
      sendJson(res, 429, { error: '运行排队已满，请稍后再试' });
      return;
    }
    sendJson(res, 400, { error: `项目验收失败: ${message}` });
  }
}

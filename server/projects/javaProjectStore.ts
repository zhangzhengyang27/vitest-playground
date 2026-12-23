/**
 * Java Capstone 提交记录：只有服务端重新跑过隐藏验收并通过的项目才写入。
 * 记录用于 /java/project 页面恢复状态和 Java 项目证书核验。
 */
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getSessionUser } from '../../auth';
import { appendAudit } from '../../audit';
import { writeJsonAtomic } from '../atomicJson';
import { HttpError, readJsonBody } from '../http';
import { recordAnalyticsEvent } from '../analytics';
import { runWithSlot } from '../../vitestServerRunner';
import type { ProjectAcceptanceReport } from '../../src/pages/vitest-learn/types';
import { javaLibraryProject } from '../../src/content/projects/java-library-api';
import { javaProjectFilesHash, runJavaProject } from './javaProject';

const USER_DIR = path.join(process.cwd(), '.data', 'users');
const MAX_BODY_BYTES = 2 * 1024 * 1024;
const MAX_FILES = 12;
const PROJECT_KEY = javaLibraryProject.key;

export interface JavaProjectRecord {
  projectKey: string;
  title: string;
  submittedAt: number;
  filesHash: string;
  fileNames: string[];
  report: ProjectAcceptanceReport;
}

function recordFile(uid: string): string {
  return path.join(USER_DIR, uid, 'java-project.json');
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function isRecord(value: unknown): value is JavaProjectRecord {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const item = value as Partial<JavaProjectRecord>;
  return (
    item.projectKey === PROJECT_KEY &&
    typeof item.title === 'string' &&
    typeof item.submittedAt === 'number' &&
    typeof item.filesHash === 'string' &&
    Array.isArray(item.fileNames) &&
    !!item.report &&
    typeof item.report === 'object'
  );
}

export async function readJavaProjectRecord(uid: string): Promise<JavaProjectRecord | null> {
  try {
    const raw = JSON.parse(await fs.promises.readFile(recordFile(uid), 'utf-8')) as unknown;
    return isRecord(raw) ? raw : null;
  } catch {
    return null;
  }
}

async function saveJavaProjectRecord(uid: string, record: JavaProjectRecord): Promise<void> {
  await writeJsonAtomic(recordFile(uid), record, 2);
}

/** GET/POST /api/java-capstone */
export async function handleJavaProject(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method === 'GET') {
    const user = await getSessionUser(req);
    if (!user) {
      sendJson(res, 401, { error: '请先登录' });
      return;
    }
    sendJson(res, 200, { record: await readJavaProjectRecord(user.id) });
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }

  const user = await getSessionUser(req);
  if (!user) {
    sendJson(res, 401, { error: '登录后才能提交 Java 项目' });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req, MAX_BODY_BYTES, '提交内容过大');
  } catch (error) {
    const status = error instanceof HttpError ? error.status : 400;
    sendJson(res, status, { error: error instanceof Error ? error.message : '请求无效' });
    return;
  }

  if (body.projectKey !== PROJECT_KEY) {
    sendJson(res, 400, { error: '未知的 Java 项目' });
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
    const result = await runWithSlot(() => runJavaProject(PROJECT_KEY, incoming, controller.signal));
    const report = result.report;
    if (!report) {
      sendJson(res, 500, { error: '验收报告生成失败' });
      return;
    }
    if (report.status !== 'passed') {
      sendJson(res, 200, {
        ok: false,
        result,
        error: '项目验收未通过，尚未写入提交记录',
      });
      return;
    }
    const record: JavaProjectRecord = {
      projectKey: PROJECT_KEY,
      title: javaLibraryProject.title,
      submittedAt: Date.now(),
      filesHash: javaProjectFilesHash(incoming),
      fileNames: Object.keys(incoming).sort(),
      report,
    };
    await saveJavaProjectRecord(user.id, record);
    appendAudit(user.id, 'java.project.submit', `${PROJECT_KEY} · ${report.passed}/${report.total}`);
    void recordAnalyticsEvent(user.id, 'project_submit', {
      trackKey: 'java',
      projectKey: PROJECT_KEY,
    });
    sendJson(res, 200, { ok: true, record, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message === 'RUNNER_BUSY') {
      sendJson(res, 429, { error: '运行排队已满，请稍后再试' });
      return;
    }
    sendJson(res, 400, { error: `Java 项目验收失败: ${message}` });
  }
}

/**
 * Capstone 项目运行入口：POST /api/project-run
 *
 * 客户端提交项目 key 与 allowlist 文件；验收测试由服务端注入，
 * 运行仍复用 pytest 的一次性 Docker 沙箱与 2 并发/8 排队限制。
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { runWithSlot } from '../../vitestServerRunner';
import { getSessionUser } from '../../auth';
import { failResult } from '../runner/core';
import { HttpError, readJsonBody } from '../http';
import { runProject } from './taskApiProject';
import { isVitestProject, runVitestProject } from './qualityGateProject';
import { isJavaProject, runJavaProject } from './javaProject';

const MAX_BODY_BYTES = 2 * 1024 * 1024;
const MAX_FILES = 12;

interface ProjectRunBody {
  projectKey: unknown;
  files: unknown;
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

export async function handleRunProject(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }

  // 项目验收会真实编译/跑测试，必须登录后再执行（提交本来也要求登录）。
  const user = await getSessionUser(req).catch(() => null);
  if (!user) {
    sendJson(res, 401, failResult('请先登录后再运行项目验收'));
    return;
  }

  let body: ProjectRunBody;
  try {
    body = await readJsonBody<ProjectRunBody>(req, MAX_BODY_BYTES, '提交内容过大');
  } catch (error) {
    const status = error instanceof HttpError ? error.status : 400;
    const message = error instanceof Error ? error.message : String(error);
    sendJson(res, status, failResult(`请求无效: ${message}`));
    return;
  }

  if (
    typeof body.projectKey !== 'string' ||
    !body.files ||
    typeof body.files !== 'object' ||
    Array.isArray(body.files)
  ) {
    sendJson(res, 400, failResult('请求无效: 需要 projectKey 和 files'));
    return;
  }
  const entries = Object.entries(body.files as Record<string, unknown>);
  if (entries.length > MAX_FILES) {
    sendJson(res, 400, failResult(`文件数量超过上限（${MAX_FILES}）`));
    return;
  }
  if (entries.some(([, value]) => typeof value !== 'string')) {
    sendJson(res, 400, failResult('请求无效: files 的值必须是字符串'));
    return;
  }

  const controller = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) controller.abort();
  });

  try {
    const projectKey = body.projectKey as string;
    const result = await runWithSlot(() =>
      isVitestProject(projectKey)
        ? runVitestProject(projectKey, body.files as Record<string, string>, controller.signal)
        : isJavaProject(projectKey)
          ? runJavaProject(projectKey, body.files as Record<string, string>, controller.signal)
          : runProject(projectKey, body.files as Record<string, string>, controller.signal),
    );
    sendJson(res, 200, result);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message === 'RUNNER_BUSY') {
      sendJson(res, 429, failResult('运行排队已满，请稍后再试'));
      return;
    }
    sendJson(res, 400, failResult(`项目运行失败: ${message}`));
  }
}

/**
 * 通用运行入口：POST /api/run
 *
 * 客户端只提交 track / chapter / lesson / code，服务端按轨道与课时数据查找
 * 运行时适配器；答案、隐藏测试、文件名与执行命令都不由客户端决定。
 * 旧的 POST /api/run-vitest 继续保留，避免现有 Vitest 页面回归。
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getServerTrack } from '../../src/pages/vitest-learn/tracks.server';
import { isTrackKey } from '../../src/pages/vitest-learn/trackCatalog';
import type { Chapter, Lesson, TrackKey } from '../../src/pages/vitest-learn/types';
import { runWithSlot } from '../../vitestServerRunner';
import { getSessionUser } from '../../auth';
import { recordAnalyticsEvent } from '../analytics';
import { failResult, type RunnerAdapter } from './core';
import { pytestAdapter } from './pytestRunner';
import { vitestAdapter } from './vitestAdapter';
import { playwrightAdapter } from './playwrightRunner';
import { nextAdapter } from './nextRunner';
import { junitAdapter } from './javaRunner';

export interface RunLessonBody {
  trackKey: unknown;
  chapterKey: unknown;
  lessonKey: unknown;
  code: unknown;
  testName?: unknown;
}

export function findTrackLesson(
  trackKey: TrackKey,
  chapterKey: string,
  lessonKey: string,
): { chapter: Chapter; lesson: Lesson } | undefined {
  const track = getServerTrack(trackKey);
  const chapter = track?.chapters.find((item) => item.key === chapterKey);
  const lesson = chapter?.lessons.find((item) => item.key === lessonKey);
  return chapter && lesson ? { chapter, lesson } : undefined;
}

const ADAPTERS: Partial<Record<string, RunnerAdapter>> = {
  vitest: vitestAdapter,
  pytest: pytestAdapter,
  playwright: playwrightAdapter,
  next: nextAdapter,
  junit: junitAdapter,
};

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function readBody(req: IncomingMessage): Promise<RunLessonBody> {
  return new Promise((resolve, reject) => {
    let data = '';
    let settled = false;
    req.on('data', (chunk) => {
      if (settled) return;
      data += chunk;
      if (data.length > 5 * 1024 * 1024) {
        settled = true;
        req.destroy();
        reject(new Error('提交内容过大'));
      }
    });
    req.on('end', () => {
      if (settled) return;
      try {
        const parsed = JSON.parse(data || '{}');
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('请求体必须是对象');
        resolve(parsed as RunLessonBody);
      } catch {
        reject(new Error('请求体不是合法 JSON'));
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

export async function handleRunLesson(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }

  let body: RunLessonBody;
  try {
    body = await readBody(req);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    sendJson(res, 400, failResult(`请求无效: ${message}`));
    return;
  }

  if (
    typeof body.trackKey !== 'string' ||
    !isTrackKey(body.trackKey) ||
    typeof body.chapterKey !== 'string' ||
    typeof body.lessonKey !== 'string' ||
    typeof body.code !== 'string'
  ) {
    sendJson(res, 400, failResult('请求无效: 需要合法的 trackKey / chapterKey / lessonKey / code'));
    return;
  }
  if (body.code.length > 1_000_000) {
    sendJson(res, 400, failResult('请求无效: 代码超过 1MB'));
    return;
  }
  if (
    body.testName !== undefined &&
    (typeof body.testName !== 'string' || body.testName.length === 0 || body.testName.length > 200)
  ) {
    sendJson(res, 400, failResult('请求无效: testName 必须是 1-200 字符的字符串'));
    return;
  }

  const track = getServerTrack(body.trackKey);
  const found = track ? findTrackLesson(track.key, body.chapterKey, body.lessonKey) : undefined;
  if (!track || !found) {
    sendJson(res, 400, failResult(`未知课时: ${String(body.trackKey)}/${body.chapterKey}/${body.lessonKey}`));
    return;
  }

  const runtime = found.lesson.runtime ?? track.runtime;
  const adapter = ADAPTERS[runtime];
  if (!adapter) {
    sendJson(res, 501, failResult(`${runtime} 运行时尚未开放`));
    return;
  }

  const controller = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) controller.abort();
  });
  const user = await getSessionUser(req).catch(() => null);

  try {
    const startedAt = Date.now();
    const result = await runWithSlot(() =>
      adapter.run({
        lesson: found.lesson,
        userCode: body.code as string,
        testName: typeof body.testName === 'string' ? body.testName : undefined,
        signal: controller.signal,
      }),
    );
    if (user) {
      void recordAnalyticsEvent(user.id, 'lesson_run', {
        trackKey: body.trackKey as string,
        chapterKey: body.chapterKey as string,
        lessonKey: body.lessonKey as string,
        passed: result.success,
        durationMs: Date.now() - startedAt,
      });
    }
    sendJson(res, 200, result);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message === 'RUNNER_BUSY') {
      sendJson(res, 429, failResult('运行排队已满，请稍后再试'));
      return;
    }
    sendJson(res, 500, failResult(`服务端错误: ${message}`));
  }
}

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
import type { Chapter, Lesson, RunResult, TrackKey } from '../../src/pages/vitest-learn/types';
import { runWithSlot } from '../../vitestServerRunner';
import { getSessionUser } from '../../auth';
import { recordAnalyticsEvent } from '../analytics';
import { failResult, createKeyedLimiter, detectRunAnomaly, type RunnerAdapter } from './core';
import { pytestAdapter } from './pytestRunner';
import { vitestAdapter } from './vitestAdapter';
import { playwrightAdapter } from './playwrightRunner';
import { nextAdapter, canPreviewNextLesson, runNextCodePreview } from './nextRunner';
import { junitAdapter, canPreviewJavaLesson, runJavaCodePreview } from './javaRunner';
import { runJavaSpringPreview } from './javaSpringPreview';
import { canPreviewJavaSpringLesson } from './javaSpringPreviews';
import { canPreviewLesson, runCodePreview } from './codePreview';
import { canPreviewTestDemo, runTestDemo } from './testDemo';
import { canPreviewJsdomLesson, runJsdomCodePreview } from './jsdomPreview';
import {
  canPreviewPythonLesson,
  canPreviewPythonTestDemo,
  runPythonCodePreview,
  runPythonTestDemo,
} from './pytestRunner';

export interface RunLessonBody {
  trackKey: unknown;
  chapterKey: unknown;
  lessonKey: unknown;
  code: unknown;
  mode?: unknown;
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
  'java-spring': junitAdapter,
};

const MAX_RUNS_PER_USER = Math.max(1, Number(process.env.MAX_RUNS_PER_USER) || 1);
const MAX_RUN_QUEUE_PER_USER = Math.max(0, Number(process.env.MAX_RUN_QUEUE_PER_USER ?? 1) || 0);

// 登录账号默认 1 个运行 + 1 个排队；匿名请求只受全局 2 并发 / 8 排队约束。
const userRunLimiter = createKeyedLimiter(MAX_RUNS_PER_USER, MAX_RUN_QUEUE_PER_USER);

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
  if (body.mode !== undefined && body.mode !== 'test' && body.mode !== 'run') {
    sendJson(res, 400, failResult('请求无效: mode 只能是 test 或 run'));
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
  const mode = body.mode === 'run' ? 'run' : 'test';
  const canRunCode =
    runtime === 'vitest'
      ? canPreviewLesson(found.lesson) ||
        canPreviewJsdomLesson(found.lesson) ||
        canPreviewTestDemo(found.lesson)
      : runtime === 'playwright'
        ? canPreviewTestDemo(found.lesson)
        : runtime === 'pytest'
          ? canPreviewPythonLesson(found.lesson) || canPreviewPythonTestDemo(found.lesson)
          : runtime === 'junit'
            ? canPreviewJavaLesson(found.lesson)
            : runtime === 'java-spring'
              ? canPreviewJavaSpringLesson(found.lesson)
              : runtime === 'next'
                ? canPreviewNextLesson(found.lesson)
                : false;
  const adapter = ADAPTERS[runtime];
  if (mode === 'run') {
    if (!canRunCode) {
      sendJson(res, 400, failResult('本课暂不支持独立运行代码；可以先使用「运行测试」验证。'));
      return;
    }
  } else if (!adapter) {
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
    const releaseUserSlot = user
      ? await userRunLimiter.acquire(user.id, controller.signal)
      : () => undefined;
    let result: RunResult;
    try {
      result =
        mode === 'run'
          ? await runWithSlot(() =>
              runtime === 'pytest'
                ? canPreviewPythonTestDemo(found.lesson)
                  ? runPythonTestDemo(found.lesson, controller.signal)
                  : runPythonCodePreview(found.lesson, body.code as string, controller.signal)
                : runtime === 'junit'
                  ? runJavaCodePreview(found.lesson, body.code as string, controller.signal)
                  : runtime === 'java-spring'
                    ? runJavaSpringPreview(found.lesson, body.code as string, controller.signal)
                    : runtime === 'next'
                      ? runNextCodePreview(found.lesson, body.code as string, controller.signal)
                      : runtime === 'playwright'
                        ? runTestDemo(found.lesson, controller.signal)
                        : canPreviewTestDemo(found.lesson)
                          ? runTestDemo(found.lesson, controller.signal)
                          : canPreviewJsdomLesson(found.lesson)
                            ? runJsdomCodePreview(found.lesson, body.code as string, controller.signal)
                            : runCodePreview(found.lesson, body.code as string, controller.signal),
            )
          : await runWithSlot(() =>
              adapter!.run({
                lesson: found.lesson,
                userCode: body.code as string,
                testName: typeof body.testName === 'string' ? body.testName : undefined,
                signal: controller.signal,
              }),
            );
    } finally {
      releaseUserSlot();
    }
    if (user && mode === 'test') {
      const durationMs = Date.now() - startedAt;
      const anomaly = detectRunAnomaly(result, durationMs);
      void recordAnalyticsEvent(user.id, 'lesson_run', {
        trackKey: body.trackKey as string,
        chapterKey: body.chapterKey as string,
        lessonKey: body.lessonKey as string,
        passed: result.success,
        durationMs,
        ...(anomaly ? { anomaly } : {}),
      });
    }
    sendJson(res, 200, result);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message === 'USER_RUNNER_BUSY') {
      sendJson(res, 429, failResult('同一账号运行过多：已有运行在进行或排队，请等待当前运行结束后再试'));
      return;
    }
    if (message === 'RUNNER_BUSY') {
      sendJson(res, 429, failResult('运行排队已满，请稍后再试'));
      return;
    }
    if (message === 'RUN_ABORTED') {
      // 浏览器已断开，不再写入响应。
      return;
    }
    sendJson(res, 500, failResult(`服务端错误: ${message}`));
  }
}

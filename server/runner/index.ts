/**
 * 通用运行入口：POST /api/run
 *
 * 客户端只提交 track / chapter / lesson / code，服务端按轨道与课时数据查找
 * 运行时适配器；答案、隐藏测试、文件名与执行命令都不由客户端决定。
 * 旧的 POST /api/run-vitest 已下线，所有页面统一走本入口。
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getServerTrack } from '../../src/pages/vitest-learn/tracks.server';
import { isTrackKey } from '../../src/pages/vitest-learn/trackCatalog';
import type { Chapter, Lesson, RunResult, TrackKey } from '../../src/pages/vitest-learn/types';
import { runWithSlot } from '../../vitestServerRunner';
import { getSessionUser } from '../../auth';
import { markLessonPassed } from '../../progressStore';
import { recordAnalyticsEvent } from '../analytics';
import { HttpError, clientIp, readJsonBody } from '../http';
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

/** /api/run 允许的请求字段；其余字段一律 400。 */
const ALLOWED_RUN_FIELDS = new Set(['trackKey', 'chapterKey', 'lessonKey', 'code', 'mode', 'testName']);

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

export async function handleRunLesson(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }

  let body: RunLessonBody;
  try {
    body = await readJsonBody<RunLessonBody>(req, 5 * 1024 * 1024, '提交内容过大');
  } catch (error) {
    const status = error instanceof HttpError ? error.status : 400;
    const message = error instanceof Error ? error.message : String(error);
    sendJson(res, status, failResult(`请求无效: ${message}`));
    return;
  }

  // 只接受这六个字段：测试、隐藏测试、文件名与命令全部由服务端按课时数据装配。
  // 之前多余字段（如旧前端的 files）被静默忽略，看起来像“注入成功但没生效”，
  // 现在直接 400，避免以后误把 body 透传给运行器。
  const extraFields = Object.keys(body).filter((key) => !ALLOWED_RUN_FIELDS.has(key));
  if (extraFields.length > 0) {
    sendJson(res, 400, failResult(`请求无效: 不支持字段 ${extraFields.join('、')}（测试与答案由服务端装配）`));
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
    // 登录账号按 uid 限流；匿名按 IP 限流（否则游客可以占满全局 2 个槽位）。
    const limiterKey = user ? user.id : `anon:${clientIp(req)}`;
    const releaseUserSlot = await userRunLimiter.acquire(limiterKey, controller.signal);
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
      // 通关状态由服务端写入：证书只认这条记录，客户端 PUT 进度无法伪造。
      if (result.success && (result.passed ?? 0) > 0) {
        await markLessonPassed(user.id, body.trackKey as string, body.chapterKey as string, body.lessonKey as string).catch(
          () => undefined,
        );
      }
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

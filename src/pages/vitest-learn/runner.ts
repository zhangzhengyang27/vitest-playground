/**
 * 测试运行引擎
 *
 * 通过同源接口 POST 到 Vite 服务端，由服务端按课时数据装配沙箱文件后
 * 用真实 Vitest 运行并返回结构化结果。grader / hiddenGrader / extraFiles /
 * 运行环境 / coverage / benchmark 均由服务端决定，客户端只提交课时 key
 * 与当前编辑的代码（防篡改）。
 */
import { useState, useCallback } from 'react';
import type {
  AdminProjectReviewsResponse,
  BetaMetrics,
  JavaProjectCertificate,
  JavaProjectRecord,
  MutationResult,
  MyProjectReviewsResponse,
  ProjectReviewStatus,
  ProjectReviewTrackKey,
  PythonProjectCertificate,
  PythonProjectRecord,
  ReviewResult,
  RunResult,
  TestingEmploymentCertificate,
  TestingPortfolioResponse,
  TestingPortfolioSubmission,
} from './types';

export interface RunOptions {
  /** 章节 key */
  chapterKey: string;
  /** 课时 key（章节内唯一） */
  lessonKey: string;
  /** 用户当前编辑的代码（普通模式=测试文件，TDD=实现文件） */
  code: string;
  /** 运行模式：test=完整测试；run=只执行用户代码 */
  mode?: 'test' | 'run';
  /** 只跑匹配的用例（Vitest --testNamePattern / pytest -k） */
  testName?: string;
  /** 取消请求（客户端中断；服务端会尝试终止子进程） */
  signal?: AbortSignal;
}

export interface LessonRunOptions extends RunOptions {
  trackKey: 'vitest' | 'python' | 'java';
}

/** 通用运行入口：按轨道分派到 Vitest / pytest / 未来 JUnit。 */
export async function runLesson(opts: LessonRunOptions): Promise<RunResult> {
  try {
    const resp = await fetch('/api/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trackKey: opts.trackKey,
        chapterKey: opts.chapterKey,
        lessonKey: opts.lessonKey,
        code: opts.code,
        mode: opts.mode ?? 'test',
        testName: opts.testName,
      }),
      signal: opts.signal,
    });
    if (!resp.ok) {
      return {
        success: false,
        output: `服务端返回 ${resp.status}`,
        passed: 0,
        failed: 1,
      };
    }
    return (await resp.json()) as RunResult;
  } catch (e: unknown) {
    if (e instanceof DOMException && e.name === 'AbortError') {
      return { success: false, output: '已取消本次运行', passed: 0, failed: 0 };
    }
    const msg = e instanceof Error ? e.message : String(e);
    return {
      success: false,
      output: `无法连接运行服务: ${msg}（请确认开发服务器已启动）`,
      passed: 0,
      failed: 1,
    };
  }
}

export interface ProjectRunOptions {
  projectKey: string;
  files: Record<string, string>;
  signal?: AbortSignal;
}

/** Capstone 项目运行：提交多文件，验收测试由服务端注入。 */
export async function runProject(opts: ProjectRunOptions): Promise<RunResult> {
  try {
    const resp = await fetch('/api/project-run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectKey: opts.projectKey, files: opts.files }),
      signal: opts.signal,
    });
    if (!resp.ok) {
      return { success: false, output: `服务端返回 ${resp.status}`, passed: 0, failed: 1 };
    }
    return (await resp.json()) as RunResult;
  } catch (e: unknown) {
    if (e instanceof DOMException && e.name === 'AbortError') {
      return { success: false, output: '已取消本次运行', passed: 0, failed: 0 };
    }
    const msg = e instanceof Error ? e.message : String(e);
    return { success: false, output: `无法连接运行服务: ${msg}（请确认开发服务器已启动）`, passed: 0, failed: 1 };
  }
}

/** 管理员内测指标。 */
export async function fetchBetaMetrics(): Promise<BetaMetrics> {
  const resp = await fetch('/api/admin/metrics');
  const data = (await resp.json().catch(() => ({}))) as BetaMetrics & { error?: string };
  if (!resp.ok) throw new Error(data.error ?? `请求失败（${resp.status}）`);
  return data;
}

/** 管理员项目人工审查队列。 */
export async function fetchAdminProjectReviews(): Promise<AdminProjectReviewsResponse> {
  const resp = await fetch('/api/admin/project-reviews');
  const data = (await resp.json().catch(() => ({}))) as AdminProjectReviewsResponse & { error?: string };
  if (!resp.ok) throw new Error(data.error ?? `请求失败（${resp.status}）`);
  return data;
}

/** 管理员保存一条项目人工审查结果。 */
export async function updateAdminProjectReview(input: {
  userId: string;
  trackKey: ProjectReviewTrackKey;
  projectKey: string;
  status: ProjectReviewStatus;
  note: string;
}): Promise<void> {
  const resp = await fetch('/api/admin/project-reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = (await resp.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!resp.ok) throw new Error(data.error ?? `保存失败（${resp.status}）`);
}

/** 当前用户的项目人工审查状态（用于作品集展示）。 */
export async function fetchMyProjectReviews(): Promise<MyProjectReviewsResponse> {
  const resp = await fetch('/api/me/project-reviews');
  const data = (await resp.json().catch(() => ({}))) as MyProjectReviewsResponse & { error?: string };
  if (!resp.ok) throw new Error(data.error ?? `请求失败（${resp.status}）`);
  return data;
}

/** 测试出口作品集。 */
export async function fetchTestingPortfolio(): Promise<TestingPortfolioResponse> {
  const resp = await fetch('/api/testing/portfolio');
  const data = (await resp.json().catch(() => ({}))) as TestingPortfolioResponse & { error?: string };
  if (!resp.ok) throw new Error(data.error ?? `请求失败（${resp.status}）`);
  return data;
}

/** 提交测试出口项目：服务端会重新运行隐藏验收，通过后才写入作品集。 */
export async function submitTestingProject(
  projectKey: string,
  files: Record<string, string>,
): Promise<{
  ok: boolean;
  submission?: TestingPortfolioSubmission;
  portfolio?: TestingPortfolioResponse;
  result?: RunResult;
  error?: string;
}> {
  const resp = await fetch('/api/testing/portfolio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectKey, files }),
  });
  const data = (await resp.json().catch(() => ({}))) as {
    ok?: boolean;
    submission?: TestingPortfolioSubmission;
    portfolio?: TestingPortfolioResponse;
    result?: RunResult;
    error?: string;
  };
  if (!resp.ok) throw new Error(data.error ?? `提交失败（${resp.status}）`);
  return { ...data, ok: Boolean(data.ok) };
}

/** 读取测试工程师就业证书核验结果。 */
export async function fetchTestingCertificate(): Promise<TestingEmploymentCertificate> {
  const resp = await fetch('/api/me/testing-certificate');
  const data = (await resp.json().catch(() => ({}))) as TestingEmploymentCertificate & { error?: string };
  if (!resp.ok) throw new Error(data.error ?? `请求失败（${resp.status}）`);
  return data;
}

export interface ProjectPreviewStartOptions {
  projectKey: string;
  files: Record<string, string>;
}

export interface ProjectPreviewResult {
  success: boolean;
  url?: string;
  apiUrl?: string;
  healthUrl?: string;
  error?: string;
}

/** 启动/重启项目预览；服务端按登录用户隔离容器。 */
export async function startProjectPreview(opts: ProjectPreviewStartOptions): Promise<ProjectPreviewResult> {
  try {
    const resp = await fetch('/api/project-preview/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectKey: opts.projectKey, files: opts.files }),
    });
    const data = (await resp.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!resp.ok) return { success: false, error: data.error ?? `服务端返回 ${resp.status}` };
    if (!data.url) return { success: false, error: '服务端没有返回预览地址' };
    return { success: true, url: data.url };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { success: false, error: `无法连接预览服务: ${message}` };
  }
}

/** 停止当前用户的预览容器；失败不阻塞页面。 */
export async function stopProjectPreview(projectKey: string): Promise<void> {
  await fetch('/api/project-preview/stop', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectKey }),
  }).catch(() => undefined);
}

/** 读取 Python Capstone 的服务端提交记录。 */
export async function fetchPythonProjectRecord(): Promise<PythonProjectRecord | null> {
  const resp = await fetch('/api/python-capstone');
  const data = (await resp.json().catch(() => ({}))) as { record?: PythonProjectRecord | null; error?: string };
  if (!resp.ok) throw new Error(data.error ?? `请求失败（${resp.status}）`);
  return data.record ?? null;
}

/** 提交 Python 项目：服务端重新跑隐藏验收，通过后才保存记录。 */
export async function submitPythonProject(files: Record<string, string>): Promise<{
  ok: boolean;
  record?: PythonProjectRecord;
  result?: RunResult;
  error?: string;
}> {
  const resp = await fetch('/api/python-capstone', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectKey: 'python-task-api', files }),
  });
  const data = (await resp.json().catch(() => ({}))) as {
    ok?: boolean;
    record?: PythonProjectRecord;
    result?: RunResult;
    error?: string;
  };
  if (!resp.ok) throw new Error(data.error ?? `提交失败（${resp.status}）`);
  return { ...data, ok: Boolean(data.ok) };
}

/** 读取 Python 后端项目证书核验结果。 */
export async function fetchPythonProjectCertificate(): Promise<PythonProjectCertificate> {
  const resp = await fetch('/api/me/python-capstone-certificate');
  const data = (await resp.json().catch(() => ({}))) as PythonProjectCertificate & { error?: string };
  if (!resp.ok) throw new Error(data.error ?? `请求失败（${resp.status}）`);
  return data;
}

/** 读取 Java Capstone 的服务端提交记录。 */
export async function fetchJavaProjectRecord(): Promise<JavaProjectRecord | null> {
  const resp = await fetch('/api/java-capstone');
  const data = (await resp.json().catch(() => ({}))) as { record?: JavaProjectRecord | null; error?: string };
  if (!resp.ok) throw new Error(data.error ?? `请求失败（${resp.status}）`);
  return data.record ?? null;
}

/** 提交 Java 项目：服务端重新跑隐藏验收，通过后才保存记录。 */
export async function submitJavaProject(files: Record<string, string>): Promise<{
  ok: boolean;
  record?: JavaProjectRecord;
  result?: RunResult;
  error?: string;
}> {
  const resp = await fetch('/api/java-capstone', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectKey: 'java-library-api', files }),
  });
  const data = (await resp.json().catch(() => ({}))) as {
    ok?: boolean;
    record?: JavaProjectRecord;
    result?: RunResult;
    error?: string;
  };
  if (!resp.ok) throw new Error(data.error ?? `提交失败（${resp.status}）`);
  return { ...data, ok: Boolean(data.ok) };
}

/** 读取 Java 后端项目证书核验结果。 */
export async function fetchJavaProjectCertificate(): Promise<JavaProjectCertificate> {
  const resp = await fetch('/api/me/java-capstone-certificate');
  const data = (await resp.json().catch(() => ({}))) as JavaProjectCertificate & { error?: string };
  if (!resp.ok) throw new Error(data.error ?? `请求失败（${resp.status}）`);
  return data;
}

/** 启动 Java Spring Boot 项目预览。 */
export async function startJavaProjectPreview(opts: ProjectPreviewStartOptions): Promise<ProjectPreviewResult> {
  try {
    const resp = await fetch('/api/java-project-preview/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectKey: opts.projectKey, files: opts.files }),
    });
    const data = (await resp.json().catch(() => ({}))) as {
      url?: string;
      apiUrl?: string;
      healthUrl?: string;
      error?: string;
    };
    if (!resp.ok) return { success: false, error: data.error ?? `服务端返回 ${resp.status}` };
    if (!data.url) return { success: false, error: '服务端没有返回预览地址' };
    return { success: true, url: data.url, apiUrl: data.apiUrl, healthUrl: data.healthUrl };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { success: false, error: `无法连接预览服务: ${message}` };
  }
}

/** 停止 Java 项目预览。 */
export async function stopJavaProjectPreview(projectKey: string): Promise<void> {
  await fetch('/api/java-project-preview/stop', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectKey }),
  }).catch(() => undefined);
}

export async function runVitest(opts: RunOptions): Promise<RunResult> {
  try {
    const resp = await fetch('/api/run-vitest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chapterKey: opts.chapterKey,
        lessonKey: opts.lessonKey,
        code: opts.code,
        testName: opts.testName,
      }),
      signal: opts.signal,
    });
    if (!resp.ok) {
      return {
        success: false,
        output: `服务端返回 ${resp.status}`,
        passed: 0,
        failed: 1,
      };
    }
    return (await resp.json()) as RunResult;
  } catch (e: unknown) {
    if (e instanceof DOMException && e.name === 'AbortError') {
      return { success: false, output: '已取消本次运行', passed: 0, failed: 0 };
    }
    const msg = e instanceof Error ? e.message : String(e);
    return {
      success: false,
      output: `无法连接运行服务: ${msg}（请确认开发服务器已启动）`,
      passed: 0,
      failed: 1,
    };
  }
}

/** 参考答案按需获取：solution 不再进入前端 bundle */
export async function fetchSolution(
  chapterKey: string,
  lessonKey: string,
  trackKey: 'vitest' | 'python' | 'java' = 'vitest',
): Promise<string | undefined> {
  try {
    const qs = new URLSearchParams({ chapterKey, lessonKey, track: trackKey });
    const resp = await fetch(`/api/lesson-solution?${qs.toString()}`);
    if (!resp.ok) return undefined;
    const data = (await resp.json()) as { solution?: string };
    return data.solution;
  } catch {
    return undefined;
  }
}

export interface AiHintRequest {
  trackKey?: 'vitest' | 'python' | 'java';
  chapterKey: string;
  lessonKey: string;
  code: string;
  output: string;
  level: 1 | 2 | 3;
}

export interface AiHintResponse {
  hint: string;
  level: number;
  fallback: boolean;
}

/** 服务端 AI 苏格拉底提示（无 key 时返回本地回退提示） */
export async function fetchAiHint(req: AiHintRequest): Promise<AiHintResponse> {
  const resp = await fetch('/api/ai-hint', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  if (!resp.ok) {
    return {
      hint: '提示服务暂时不可用，先看看「学习提示」里的概念，再把失败断言拆成最小验证。',
      level: req.level,
      fallback: true,
    };
  }
  return (await resp.json()) as AiHintResponse;
}

/** 变异测试：对被测源码逐个施加小改动，统计用户测试杀死了多少 */
export async function runMutation(
  chapterKey: string,
  lessonKey: string,
  code: string,
): Promise<MutationResult> {
  const resp = await fetch('/api/run-mutation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chapterKey, lessonKey, code }),
  });
  if (!resp.ok) {
    return {
      success: false,
      score: 0,
      total: 0,
      killed: 0,
      survived: 0,
      baselinePassed: false,
      mutants: [],
      output: `变异测试服务返回 ${resp.status}`,
    };
  }
  return (await resp.json()) as MutationResult;
}

/** AI 测试审阅判分 */
export async function submitReview(
  chapterKey: string,
  lessonKey: string,
  selected: string[],
): Promise<ReviewResult> {
  const resp = await fetch('/api/review', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chapterKey, lessonKey, selected }),
  });
  if (!resp.ok) {
    return {
      success: false,
      score: 0,
      selected,
      correct: [],
      total: 0,
      explanation: '审阅服务暂时不可用，请稍后重试。',
    };
  }
  return (await resp.json()) as ReviewResult;
}

/**
 * React Hook：供课时页面调用。
 * 统一走通用 /api/run，服务端按“轨道 / 课时覆盖 runtime”选择 Vitest、pytest
 * 或 Playwright，课时页不需要感知具体运行器。
 */
export function useRealVitest() {
  const [isReady] = useState(true);

  const runCode = useCallback(
    (opts: RunOptions): Promise<RunResult> => runLesson({ ...opts, trackKey: 'vitest' }),
    [],
  );

  return { runCode, isReady };
}

/**
 * Spring Boot 课时独立运行：启动真实应用，等端口就绪后请求接口或等待
 * ApplicationRunner 输出，最后停止容器并清理独立 MySQL 库。
 */
import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { promisify } from 'node:util';
import type { RunResult } from '../../src/pages/vitest-learn/types';
import {
  createJavaLessonDatabase,
  JAVA_PROJECT_DB_NETWORK,
  javaProjectDatabaseError,
} from '../projects/javaDatabase';
import type { Lesson } from '../../src/pages/vitest-learn/types';
import {
  buildJavaSpringPreviewFiles,
  canPreviewJavaSpringLesson,
  JAVA_SPRING_PREVIEWS,
} from './javaSpringPreviews';

const ROOT = process.cwd();
const RUNS_ROOT = path.join(ROOT, '.vitest-runs');
const DOCKER_BIN = process.env.DOCKER_BIN || 'docker';
const JAVA_DOCKER_IMAGE = process.env.JAVA_DOCKER_IMAGE || 'vitest-playground-java-runner:latest';
const PREVIEW_NETWORK = process.env.PROJECT_PREVIEW_NETWORK || 'vitest-playground-preview-net';
const READY_TIMEOUT = Number(process.env.JAVA_SPRING_READY_TIMEOUT || 90_000);
const HTTP_TIMEOUT = Number(process.env.JAVA_SPRING_HTTP_TIMEOUT || 20_000);
const MAX_FILE_BYTES = 200_000;
const MAX_OUTPUT = 80_000;
const execFileAsync = promisify(execFile);

function dockerUserArgs(): string[] {
  if (process.platform === 'win32') return [];
  const uid = typeof process.getuid === 'function' ? process.getuid() : 1000;
  const gid = typeof process.getgid === 'function' ? process.getgid() : 1000;
  return ['--user', `${uid}:${gid}`];
}

function fail(output: string): RunResult {
  return { success: false, output, passed: 0, failed: 1, kind: 'run' };
}

async function dockerRun(args: string[], cwd: string): Promise<string> {
  const { stdout } = await execFileAsync(DOCKER_BIN, args, {
    cwd,
    timeout: 45_000,
    windowsHide: true,
    maxBuffer: 2 * 1024 * 1024,
  });
  return stdout.trim();
}

async function dockerLogs(name: string): Promise<string> {
  try {
    const { stdout, stderr } = await execFileAsync(DOCKER_BIN, ['logs', '--tail', '160', name], {
      timeout: 10_000,
      windowsHide: true,
      maxBuffer: 2 * 1024 * 1024,
    });
    return `${stdout}\n${stderr}`.trim();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

function killContainer(name: string) {
  try {
    spawn(DOCKER_BIN, ['rm', '-f', name], { stdio: 'ignore', windowsHide: true });
  } catch {
    // 容器可能已经退出。
  }
}

async function containerRunning(name: string): Promise<boolean> {
  try {
    const { stdout } = await execFileAsync(
      DOCKER_BIN,
      ['inspect', '-f', '{{.State.Running}}', name],
      { timeout: 5_000, windowsHide: true },
    );
    return stdout.trim() === 'true';
  } catch {
    return false;
  }
}

type PreviewHttpResponse = {
  status: number;
  body: string;
  headers: Record<string, string>;
};

function httpRequest(
  port: number,
  pathName: string,
  method: string,
  headers: Record<string, string>,
  body: string | undefined,
  timeoutMs: number,
  signal?: AbortSignal,
): Promise<PreviewHttpResponse> {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        host: '127.0.0.1',
        port,
        path: pathName,
        method,
        headers,
        timeout: timeoutMs,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () => {
          const responseHeaders: Record<string, string> = {};
          for (const [key, value] of Object.entries(res.headers)) {
            if (Array.isArray(value)) responseHeaders[key.toLowerCase()] = value.join(', ');
            else if (value !== undefined) responseHeaders[key.toLowerCase()] = value;
          }
          resolve({
            status: res.statusCode ?? 0,
            body: Buffer.concat(chunks).toString('utf-8'),
            headers: responseHeaders,
          });
        });
      },
    );
    req.on('timeout', () => req.destroy(new Error('请求超时')));
    req.on('error', reject);
    const onAbort = () => req.destroy(new Error('已取消本次运行'));
    if (signal) {
      if (signal.aborted) onAbort();
      else signal.addEventListener('abort', onAbort, { once: true });
    }
    if (body) req.write(body);
    req.end();
  });
}

async function waitForReady(port: number, name: string, signal?: AbortSignal): Promise<string> {
  const deadline = Date.now() + READY_TIMEOUT;
  let lastError = '';
  while (Date.now() < deadline) {
    if (signal?.aborted) return 'ABORTED';
    try {
      await httpRequest(port, '/', 'GET', {}, undefined, 1_500, signal);
      return '';
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    if (!(await containerRunning(name))) {
      return `CONTAINER_EXITED\n${await dockerLogs(name)}`;
    }
    await new Promise((resolve) => setTimeout(resolve, 900));
  }
  return `TIMEOUT\n${lastError}\n${await dockerLogs(name)}`;
}

async function waitForOutput(name: string, marker: string, signal?: AbortSignal): Promise<string> {
  const deadline = Date.now() + 20_000;
  let logs = '';
  while (Date.now() < deadline) {
    if (signal?.aborted) return 'ABORTED';
    logs = await dockerLogs(name);
    if (logs.includes(marker)) return logs;
    if (!(await containerRunning(name))) return logs;
    await new Promise((resolve) => setTimeout(resolve, 350));
  }
  return logs;
}

async function requestEndpoint(
  port: number,
  config: (typeof JAVA_SPRING_PREVIEWS)[string],
  signal?: AbortSignal,
): Promise<{ status: number; body: string; headers: Record<string, string> }> {
  const method = config.method ?? 'GET';
  const response = await httpRequest(
    port,
    config.path || '/',
    method,
    config.headers ?? {},
    method === 'GET' ? undefined : config.body,
    HTTP_TIMEOUT,
    signal,
  );
  const headers: Record<string, string> = {};
  for (const [key, value] of Object.entries(response.headers)) {
    if (key.startsWith('access-control-') || key === 'content-type') {
      headers[key] = value;
    }
  }
  return { status: response.status, body: response.body, headers };
}

async function hasDockerImage(): Promise<boolean> {
  try {
    await execFileAsync(DOCKER_BIN, ['image', 'inspect', JAVA_DOCKER_IMAGE], {
      timeout: 8_000,
      windowsHide: true,
    });
    return true;
  } catch {
    return false;
  }
}

export async function runJavaSpringPreview(
  lesson: Lesson,
  userCode: string,
  signal?: AbortSignal,
): Promise<RunResult> {
  if (!canPreviewJavaSpringLesson(lesson)) {
    return fail('本课暂不支持独立运行代码；可以先使用「运行测试」验证。');
  }
  if ((process.env.JAVA_RUNNER_MODE || '').toLowerCase() === 'local') {
    return fail('Spring Boot 课时需要 Docker + MySQL；请设置 JAVA_RUNNER_MODE=docker。');
  }
  if (!(await hasDockerImage())) {
    return fail(
      `Docker 镜像 ${JAVA_DOCKER_IMAGE} 不存在。请先构建：docker build -f docker/Dockerfile.java-runner -t ${JAVA_DOCKER_IMAGE} docker/java-runner`,
    );
  }

  const files = buildJavaSpringPreviewFiles(lesson, userCode);
  for (const [name, content] of Object.entries(files)) {
    if (Buffer.byteLength(content, 'utf-8') > MAX_FILE_BYTES) {
      return fail(`文件过大: ${name}`);
    }
  }

  await fs.promises.mkdir(RUNS_ROOT, { recursive: true });
  const runDir = await fs.promises.mkdtemp(path.join(RUNS_ROOT, 'java-spring-preview-'));
  const containerName = `vp-java-spring-preview-${process.pid}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  let database: Awaited<ReturnType<typeof createJavaLessonDatabase>> | undefined;
  let containerStarted = false;

  try {
    for (const [name, content] of Object.entries(files)) {
      const target = path.join(runDir, name);
      await fs.promises.mkdir(path.dirname(target), { recursive: true });
      await fs.promises.writeFile(target, content, 'utf-8');
    }

    try {
      database = await createJavaLessonDatabase(path.basename(runDir));
    } catch (error) {
      return fail(javaProjectDatabaseError(error));
    }

    try {
      await dockerRun(['network', 'inspect', PREVIEW_NETWORK], runDir);
    } catch {
      await dockerRun(['network', 'create', PREVIEW_NETWORK], runDir);
    }
    try {
      await dockerRun(['network', 'inspect', JAVA_PROJECT_DB_NETWORK], runDir);
    } catch {
      return fail(
        `MySQL 项目网络 ${JAVA_PROJECT_DB_NETWORK} 不存在，请先启动 docker/docker-compose.java-project-db.yml`,
      );
    }

    let port = 0;
    try {
      await dockerRun(
        [
          'create',
          '--name',
          containerName,
          '--network',
          PREVIEW_NETWORK,
          '--memory',
          process.env.JAVA_DOCKER_MEMORY || '512m',
          '--memory-swap',
          process.env.JAVA_DOCKER_MEMORY || '512m',
          '--cpus',
          process.env.JAVA_DOCKER_CPUS || '1',
          '--pids-limit',
          process.env.JAVA_DOCKER_PIDS || '256',
          '--security-opt',
          'no-new-privileges',
          '--cap-drop',
          'ALL',
          '--tmpfs',
          '/tmp:rw,exec,size=128m',
          ...dockerUserArgs(),
          '-e',
          'HOME=/tmp',
          '-e',
          'MAVEN_CONFIG=/tmp/.m2',
          '-e',
          'MAVEN_OPTS=-Xmx192m -XX:+UseSerialGC',
          '-e',
          `DB_URL=${database.runnerUrl}`,
          '-e',
          `DB_USERNAME=${database.user}`,
          '-e',
          `DB_PASSWORD=${database.password}`,
          '-p',
          '127.0.0.1::8080',
          '-v',
          `${path.resolve(runDir).replace(/\\/g, '/')}:/workspace`,
          '-w',
          '/workspace',
          JAVA_DOCKER_IMAGE,
          'sh',
          '-c',
          'mvn -B -q -o -Dmaven.repo.local=/opt/m2 -DskipTests package && java -jar target/spring-lesson-1.0.jar --server.port=8080 --spring.main.banner-mode=off',
        ],
        runDir,
      );
      try {
        await dockerRun(['network', 'connect', JAVA_PROJECT_DB_NETWORK, containerName], runDir);
      } catch (error) {
        killContainer(containerName);
        return fail(
          `Spring Boot 容器无法加入项目数据库网络：${error instanceof Error ? error.message : String(error)}`,
        );
      }
      await dockerRun(['start', containerName], runDir);
      containerStarted = true;
      const portResult = await dockerRun(['port', containerName, '8080/tcp'], runDir);
      const firstPortLine = portResult.trim().split(/\r?\n/)[0] ?? '';
      port = Number(firstPortLine.split(':').pop());
      if (!Number.isInteger(port) || port <= 0) {
        throw new Error(`无法获取 Spring Boot 预览端口：${portResult}`);
      }
    } catch (error) {
      if (!containerStarted) killContainer(containerName);
      return fail(
        `无法启动 Spring Boot Docker 容器：${error instanceof Error ? error.message : String(error)}`,
      );
    }

    const ready = await waitForReady(port, containerName, signal);
    if (ready === 'ABORTED' || signal?.aborted) {
      return { success: false, output: '已取消本次运行', passed: 0, failed: 0, kind: 'run' };
    }
    if (ready) {
      const reason = ready.startsWith('TIMEOUT')
        ? `Spring Boot 应用在 ${READY_TIMEOUT / 1000} 秒内没有就绪`
        : 'Spring Boot 应用启动失败';
      return fail(`${reason}\n${ready.replace(/^(TIMEOUT|CONTAINER_EXITED)\n?/, '').slice(-6000)}`);
    }

    const config = JAVA_SPRING_PREVIEWS[lesson.key];
    if (!config.path && config.outputMarker) {
      const runnerLogs = await waitForOutput(containerName, config.outputMarker, signal);
      if (runnerLogs === 'ABORTED' || signal?.aborted) {
        return { success: false, output: '已取消本次运行', passed: 0, failed: 0, kind: 'run' };
      }
      if (!runnerLogs.includes(config.outputMarker)) {
        return fail(
          `Spring Boot 应用已启动，但预览示例没有在 20 秒内输出结果。\n${runnerLogs.slice(-6000)}`,
        );
      }
    }
    const logs = await dockerLogs(containerName);
    let output = ['Spring Boot 应用已启动', `运行环境: Docker + MySQL（${JAVA_DOCKER_IMAGE}）`];

    if (config.path) {
      let response: Awaited<ReturnType<typeof requestEndpoint>>;
      try {
        response = await requestEndpoint(port, config, signal);
      } catch (error) {
        return fail(
          `Spring Boot 应用已启动，但请求 ${config.path} 失败：${error instanceof Error ? error.message : String(error)}\n${logs.slice(-5000)}`,
        );
      }
      output.push(
        '',
        `接口: ${config.method ?? 'GET'} ${config.path}`,
        `状态: ${response.status}`,
        `响应: ${response.body || '（空响应体）'}`,
      );
      const headerLines = Object.entries(response.headers).map(([key, value]) => `${key}: ${value}`);
      if (headerLines.length) output.push('响应头:', ...headerLines);
    }

    output.push('', '--- 应用日志 ---', logs.slice(-5000) || '（无日志）');
    return {
      success: true,
      output: output.join('\n').slice(0, MAX_OUTPUT),
      passed: 0,
      failed: 0,
      kind: 'run',
    };
  } finally {
    if (containerStarted) killContainer(containerName);
    await database?.drop().catch(() => undefined);
    await fs.promises.rm(runDir, { recursive: true, force: true }).catch(() => undefined);
  }
}

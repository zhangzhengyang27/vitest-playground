/**
 * Java Capstone 预览：每用户每项目一个 Spring Boot 容器。
 *
 * 容器加入可发布本机随机端口的预览网络，并额外连接 Java 项目 MySQL 内部网络；
 * 浏览器只访问 Node 反向代理，不直接接触容器端口或数据库。空闲 15 分钟自动停止。
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getSessionUser, type PublicUser } from '../../auth';
import { buildJavaProjectFiles, JAVA_PROJECTS } from './javaProject';
import { ensureJavaProjectDatabase, javaProjectDatabaseError, JAVA_PROJECT_DB_NETWORK } from './javaDatabase';
import { JAVA_PROJECT_POM } from '../runner/javaRunner';

const RUNS_ROOT = path.join(process.cwd(), '.vitest-runs');
const PREVIEW_PORT = 8080;
const MAX_PREVIEWS = 4;
const IDLE_MS = 15 * 60 * 1000;
const MAX_BODY_BYTES = 2 * 1024 * 1024;
const PREFIX = '/api/java-project-preview/';
const IMAGE = process.env.JAVA_DOCKER_IMAGE || 'vitest-playground-java-runner:latest';

interface PreviewState {
  user: PublicUser;
  projectKey: string;
  container: string;
  hostPort: number;
  runDir: string;
  url: string;
  lastAccess: number;
}

const previews = new Map<string, PreviewState>();

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function userKey(user: PublicUser, projectKey: string) {
  return `${user.id}:${projectKey}`;
}

function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let data = '';
    let size = 0;
    let failed = false;
    req.on('data', (chunk) => {
      if (failed) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        failed = true;
        req.resume();
        reject(new Error('请求体过大'));
        return;
      }
      data += chunk;
    });
    req.on('end', () => {
      if (failed) return;
      try {
        const parsed = JSON.parse(data || '{}');
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('请求体必须是对象');
        }
        resolve(parsed as Record<string, unknown>);
      } catch {
        reject(new Error('请求体不是合法 JSON'));
      }
    });
    req.on('error', reject);
  });
}

function dockerEnv() {
  return {
    PATH: process.env.PATH ?? '',
    HOME: process.env.HOME ?? process.env.USERPROFILE ?? '',
    DOCKER_HOST: process.env.DOCKER_HOST ?? '',
    DOCKER_CONFIG: process.env.DOCKER_CONFIG ?? '',
  };
}

function runDocker(args: string[], timeoutMs = 15_000): Promise<{ code: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn('docker', args, { env: dockerEnv(), stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      child.kill();
      resolve({ code: null, stdout, stderr: `${stderr}\nDocker 命令超时` });
    }, timeoutMs);
    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    child.on('error', (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ code: null, stdout, stderr: error.message });
    });
    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ code, stdout, stderr });
    });
  });
}

async function stopPreview(state: PreviewState) {
  const mapKey = userKey(state.user, state.projectKey);
  if (previews.get(mapKey) !== state) return;
  previews.delete(mapKey);
  await runDocker(['rm', '-f', state.container], 10_000);
  await fs.promises.rm(state.runDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }).catch(() => undefined);
}

function safeContainerName(user: PublicUser, projectKey: string) {
  const raw = `vp-java-preview-${user.id}-${projectKey}-${Date.now().toString(36)}`;
  return raw.replace(/[^a-zA-Z0-9_.-]/g, '-').slice(0, 120);
}

async function waitForReady(host: string, port: number, container: string): Promise<void> {
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://${host}:${port}/health`, {
        signal: AbortSignal.timeout(1000),
      });
      if (response.status > 0) return;
    } catch {
      /* 继续等待 */
    }
    const status = await runDocker(['inspect', '--format', '{{.State.Status}} {{.State.ExitCode}}', container], 5_000);
    if (status.code === 0 && /^exited|^dead/.test(status.stdout.trim())) {
      const logs = await runDocker(['logs', '--tail', '80', container], 5_000);
      throw new Error(`预览容器启动后退出：\n${logs.stdout}${logs.stderr}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 600));
  }
  const logs = await runDocker(['logs', '--tail', '80', container], 5_000);
  throw new Error(`预览启动超时：\n${logs.stdout}${logs.stderr}`);
}

async function startPreview(
  user: PublicUser,
  projectKey: string,
  incoming: Record<string, string>,
): Promise<PreviewState> {
  const project = JAVA_PROJECTS[projectKey];
  if (!project) throw new Error('未知项目');
  const { files } = buildJavaProjectFiles(projectKey, incoming);
  const previewNetwork = process.env.PROJECT_PREVIEW_NETWORK || 'vitest-playground-preview-net';

  const existing = previews.get(userKey(user, projectKey));
  if (existing) await stopPreview(existing);
  if (previews.size >= MAX_PREVIEWS) throw new Error(`同时预览数量已达上限（${MAX_PREVIEWS}），请先停止其他预览`);

  const database = await ensureJavaProjectDatabase(project.key).catch((error) => {
    throw new Error(javaProjectDatabaseError(error));
  });
  const runDir = await fs.promises.mkdtemp(path.join(RUNS_ROOT, 'java-preview-'));
  const container = safeContainerName(user, projectKey);
  try {
    const previewFiles: Record<string, string> = { ...files, 'pom.xml': JAVA_PROJECT_POM };
    for (const name of Object.keys(previewFiles)) {
      if (name.startsWith('src/test/java/')) {
        delete previewFiles[name];
        continue;
      }
      const target = path.join(runDir, name);
      await fs.promises.mkdir(path.dirname(target), { recursive: true });
      await fs.promises.writeFile(target, previewFiles[name], 'utf-8');
    }

    const network = await runDocker(['network', 'inspect', previewNetwork], 5_000);
    if (network.code !== 0) {
      const created = await runDocker(['network', 'create', previewNetwork], 10_000);
      if (created.code !== 0) throw new Error(`创建预览网络失败：\n${created.stderr || created.stdout}`);
    }
    const dbNetwork = await runDocker(['network', 'inspect', JAVA_PROJECT_DB_NETWORK], 5_000);
    if (dbNetwork.code !== 0) {
      throw new Error(`MySQL 项目网络 ${JAVA_PROJECT_DB_NETWORK} 不存在，请先启动 docker/docker-compose.java-project-db.yml`);
    }

    const dockerArgs = [
      'create',
      '--rm',
      '--name',
      container,
      '--network',
      previewNetwork,
      '-p',
      `127.0.0.1::${PREVIEW_PORT}`,
      '--memory',
      '768m',
      '--memory-swap',
      '768m',
      '--cpus',
      '1',
      '--pids-limit',
      '256',
      '--cap-drop',
      'ALL',
      '--security-opt',
      'no-new-privileges',
      '--read-only',
      '--tmpfs',
      '/tmp:rw,exec,size=128m',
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
      '-e',
      'SERVER_PORT=8080',
      '-v',
      `${path.resolve(runDir).replace(/\\/g, '/')}:/workspace`,
      '-w',
      '/workspace',
      IMAGE,
      'mvn',
      '-B',
      '-q',
      '-o',
      '-Dmaven.repo.local=/opt/m2',
      '-Duser.home=/tmp',
      '-Dmaven.test.skip=true',
      '-Dspring-boot.run.jvmArguments=-Xmx256m -XX:ActiveProcessorCount=2',
      'spring-boot:run',
    ];
    const created = await runDocker(dockerArgs, 20_000);
    if (created.code !== 0) throw new Error(`创建预览容器失败：\n${created.stderr || created.stdout}`);
    const connected = await runDocker(['network', 'connect', JAVA_PROJECT_DB_NETWORK, container], 10_000);
    if (connected.code !== 0) throw new Error(`连接 MySQL 项目网络失败：\n${connected.stderr || connected.stdout}`);
    const started = await runDocker(['start', container], 10_000);
    if (started.code !== 0) throw new Error(`启动预览容器失败：\n${started.stderr || started.stdout}`);
    const portResult = await runDocker(['port', container, `${PREVIEW_PORT}/tcp`], 10_000);
    if (portResult.code !== 0) throw new Error(`无法获取预览端口：\n${portResult.stderr || portResult.stdout}`);
    const hostPort = Number(portResult.stdout.trim().split(':').pop());
    if (!Number.isInteger(hostPort) || hostPort <= 0) throw new Error('预览端口无效');
    await waitForReady('127.0.0.1', hostPort, container);
    return {
      user,
      projectKey,
      container,
      hostPort,
      runDir,
      url: `${PREFIX}${project.key}/`,
      lastAccess: Date.now(),
    };
  } catch (error) {
    await runDocker(['rm', '-f', container], 10_000);
    await fs.promises.rm(runDir, { recursive: true, force: true }).catch(() => undefined);
    throw error;
  }
}

function proxyToPreview(req: IncomingMessage, res: ServerResponse, state: PreviewState, targetPath: string, search: string) {
  state.lastAccess = Date.now();
  const headers: http.OutgoingHttpHeaders = { ...req.headers, host: `127.0.0.1:${state.hostPort}` };
  delete headers.connection;
  delete headers['proxy-connection'];
  // 预览运行的是用户代码，不能把平台的登录 Cookie/Authorization 透传给容器。
  delete headers.cookie;
  delete headers.authorization;
  const upstream = http.request(
    {
      host: '127.0.0.1',
      port: state.hostPort,
      method: req.method,
      path: `${targetPath}${search}`,
      headers,
    },
    (response) => {
      res.writeHead(response.statusCode ?? 502, {
        ...response.headers,
        'Cross-Origin-Resource-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'require-corp',
      });
      response.pipe(res);
    },
  );
  upstream.on('error', () => {
    if (!res.headersSent) sendJson(res, 502, { error: '预览容器连接失败' });
    else res.end();
  });
  req.pipe(upstream);
}

async function requireUser(req: IncomingMessage, res: ServerResponse): Promise<PublicUser | null> {
  const user = await getSessionUser(req);
  if (!user) {
    sendJson(res, 401, { error: '请先登录后再预览项目' });
    return null;
  }
  return user;
}

export async function handleJavaProjectPreview(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? '/', 'http://localhost');
  let pathname: string;
  try {
    const rawPath = decodeURIComponent(url.pathname);
    pathname = rawPath.startsWith(PREFIX) ? rawPath : `${PREFIX}${rawPath.replace(/^\/+/, '')}`;
  } catch {
    sendJson(res, 400, { error: '非法路径' });
    return;
  }

  if (pathname === `${PREFIX}start` && req.method === 'POST') {
    const user = await requireUser(req, res);
    if (!user) return;
    let body: Record<string, unknown>;
    try {
      body = await readJson(req);
    } catch (error) {
      sendJson(res, 400, { error: error instanceof Error ? error.message : String(error) });
      return;
    }
    if (
      typeof body.projectKey !== 'string' ||
      !body.files ||
      typeof body.files !== 'object' ||
      Array.isArray(body.files)
    ) {
      sendJson(res, 400, { error: '需要 projectKey 和 files' });
      return;
    }
    const entries = Object.entries(body.files as Record<string, unknown>);
    if (entries.length > 12 || entries.some(([, value]) => typeof value !== 'string')) {
      sendJson(res, 400, { error: '项目文件无效或过多' });
      return;
    }
    try {
      const state = await startPreview(user, body.projectKey, body.files as Record<string, string>);
      previews.set(userKey(user, state.projectKey), state);
      sendJson(res, 200, {
        success: true,
        url: state.url,
        apiUrl: `${state.url}api/books`,
        healthUrl: `${state.url}health`,
        expiresIn: IDLE_MS,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      sendJson(res, 400, { error: message.includes('MySQL') ? message : `预览启动失败：${message}` });
    }
    return;
  }

  if (pathname === `${PREFIX}stop` && req.method === 'POST') {
    const user = await requireUser(req, res);
    if (!user) return;
    let body: Record<string, unknown>;
    try {
      body = await readJson(req);
    } catch (error) {
      sendJson(res, 400, { error: error instanceof Error ? error.message : String(error) });
      return;
    }
    const projectKey = typeof body.projectKey === 'string' ? body.projectKey : '';
    const state = previews.get(userKey(user, projectKey));
    if (state) await stopPreview(state);
    sendJson(res, 200, { success: true });
    return;
  }

  if (!pathname.startsWith(PREFIX)) {
    sendJson(res, 404, { error: 'Not Found' });
    return;
  }

  const user = await requireUser(req, res);
  if (!user) return;
  const relative = pathname.slice(PREFIX.length);
  const [projectKey, ...rest] = relative.split('/');
  if (!projectKey || !JAVA_PROJECTS[projectKey]) {
    sendJson(res, 404, { error: '未知项目' });
    return;
  }
  const state = previews.get(userKey(user, projectKey));
  if (!state) {
    sendJson(res, 404, { error: '预览未启动或已过期，请回到项目页重新启动' });
    return;
  }
  const targetPath = rest.length ? `/${rest.join('/')}` : '/';
  proxyToPreview(req, res, state, targetPath, url.search);
}

/** 服务重启后清理遗留容器和临时目录，避免孤儿资源。 */
async function cleanupOrphanPreviews() {
  const ids = await runDocker(['ps', '-aq', '--filter', 'name=vp-java-preview-'], 10_000);
  for (const id of ids.stdout.split(/\s+/).filter(Boolean)) {
    await runDocker(['rm', '-f', id], 10_000);
  }
  const entries = await fs.promises.readdir(RUNS_ROOT).catch(() => [] as string[]);
  await Promise.all(
    entries
      .filter((name) => name.startsWith('java-preview-'))
      .map((name) =>
        fs.promises.rm(path.join(RUNS_ROOT, name), { recursive: true, force: true }).catch(() => undefined),
      ),
  );
}

void cleanupOrphanPreviews();

const reaper = setInterval(() => {
  const now = Date.now();
  for (const state of [...previews.values()]) {
    if (now - state.lastAccess > IDLE_MS) void stopPreview(state);
  }
}, 60_000);
reaper.unref();

export async function stopAllJavaPreviews() {
  await Promise.all([...previews.values()].map((state) => stopPreview(state)));
}

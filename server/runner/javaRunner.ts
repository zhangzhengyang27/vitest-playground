/**
 * Java / JUnit 5 运行器：把课时装配成 Maven 工程，在独立临时目录中执行
 * `mvn test`，再解析 Surefire XML。
 *
 * 与 Vitest / pytest 一样，客户端只能提交实现代码；可见测试、隐藏测试、
 * pom.xml 和文件名都由服务端课时数据决定。
 */
import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type { ErrorMarker, Lesson, RunResult, TestCaseSummary } from '../../src/pages/vitest-learn/types';
import { failResult, type RunContext, type RunnerAdapter } from './core';
import { createJavaLessonDatabase, JAVA_PROJECT_DB_NETWORK, javaProjectDatabaseError } from '../projects/javaDatabase';

const ROOT = process.cwd();
const RUNS_ROOT = path.join(ROOT, '.vitest-runs');
const MAVEN_BIN = process.env.MAVEN_BIN || (process.platform === 'win32' ? 'mvn.cmd' : 'mvn');
const MAVEN_REPO = process.env.MAVEN_REPO_LOCAL || path.join(os.homedir(), '.m2', 'repository');
const JAVA_TIMEOUT = Number(process.env.JAVA_RUN_TIMEOUT || 120_000);
const MAX_FILE_BYTES = 200_000;
const DOCKER_BIN = process.env.DOCKER_BIN || 'docker';
const JAVA_DOCKER_IMAGE = process.env.JAVA_DOCKER_IMAGE || 'vitest-playground-java-runner:latest';
const JAVA_RUNNER_MODE = (process.env.JAVA_RUNNER_MODE || 'auto').toLowerCase();
const JAVA_DOCKER_MEMORY = process.env.JAVA_DOCKER_MEMORY || '512m';
const JAVA_DOCKER_CPUS = process.env.JAVA_DOCKER_CPUS || '1';
const JAVA_DOCKER_PIDS = process.env.JAVA_DOCKER_PIDS || '256';
const execFileAsync = promisify(execFile);

type JavaRunnerMode = 'local' | 'docker' | 'docker-missing';

let dockerImageReady = false;
async function hasDockerImage(): Promise<boolean> {
  if (dockerImageReady) return true;
  try {
    await execFileAsync(DOCKER_BIN, ['image', 'inspect', JAVA_DOCKER_IMAGE], {
      timeout: 8_000,
      windowsHide: true,
    });
    dockerImageReady = true;
    return true;
  } catch {
    return false;
  }
}

async function resolveRunnerMode(): Promise<JavaRunnerMode> {
  if (JAVA_RUNNER_MODE === 'local') return 'local';
  const ready = await hasDockerImage();
  if (ready) return 'docker';
  return JAVA_RUNNER_MODE === 'docker' ? 'docker-missing' : 'local';
}


export const JAVA_POM = `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>
  <groupId>playground</groupId>
  <artifactId>lesson</artifactId>
  <version>1.0</version>
  <properties>
    <maven.compiler.release>21</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>5.11.4</version>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>org.mockito</groupId>
      <artifactId>mockito-core</artifactId>
      <version>5.25.0</version>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>org.mockito</groupId>
      <artifactId>mockito-junit-jupiter</artifactId>
      <version>5.25.0</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
  <build>
    <plugins>
      <plugin>
        <groupId>org.apache.maven.plugins</groupId>
        <artifactId>maven-surefire-plugin</artifactId>
        <version>3.5.2</version>
      </plugin>
    </plugins>
  </build>
</project>
`;

/** Java Capstone 项目固定 POM：Spring Boot 3.4 + JPA + MySQL。 */
export const JAVA_PROJECT_POM = `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.4.1</version>
    <relativePath/>
  </parent>
  <groupId>com.example</groupId>
  <artifactId>library-api</artifactId>
  <version>1.0</version>
  <properties>
    <java.version>21</java.version>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    <dependency>
      <groupId>com.mysql</groupId>
      <artifactId>mysql-connector-j</artifactId>
      <scope>runtime</scope>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-test</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>
  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
      <plugin>
        <groupId>org.apache.maven.plugins</groupId>
        <artifactId>maven-surefire-plugin</artifactId>
        <version>3.5.2</version>
      </plugin>
    </plugins>
  </build>
</project>
`;

/** Spring Boot 课时固定 POM：真实 Spring Boot + Web + Validation + JPA + MySQL。 */
export const JAVA_SPRING_POM = `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.4.1</version>
    <relativePath/>
  </parent>
  <groupId>com.stackgym</groupId>
  <artifactId>spring-lesson</artifactId>
  <version>1.0</version>
  <properties>
    <java.version>21</java.version>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    <dependency>
      <groupId>com.mysql</groupId>
      <artifactId>mysql-connector-j</artifactId>
      <scope>runtime</scope>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-test</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>
  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
      <plugin>
        <groupId>org.apache.maven.plugins</groupId>
        <artifactId>maven-surefire-plugin</artifactId>
        <version>3.5.2</version>
      </plugin>
    </plugins>
  </build>
</project>
`;

/** 只允许默认包中的单个 public 类文件，避免用户提交路径穿越。 */
export function sanitizeJavaFileName(name: unknown): string {
  if (typeof name !== 'string' || !name || name.length > 120) {
    throw new Error('非法 Java 文件名');
  }
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*\.java$/.test(name)) {
    throw new Error(`非法 Java 文件名: ${name}`);
  }
  return name;
}

/** Java 课时统一走 TDD：用户编辑入口类，grader 是可见 JUnit 测试。 */
export function buildJavaLessonFiles(lesson: Lesson, userCode: string): Record<string, string> {
  const entry = sanitizeJavaFileName(lesson.entry?.trim() || 'Lesson.java');
  if (!lesson.grader?.trim()) {
    throw new Error('Java 课时缺少可见 JUnit 测试');
  }
  const files: Record<string, string> = {
    'pom.xml': JAVA_POM,
    [`src/main/java/${entry}`]: userCode,
    'src/test/java/LessonTest.java': lesson.grader,
  };
  if (lesson.hiddenGrader?.trim()) {
    files['src/test/java/LessonHiddenTest.java'] = lesson.hiddenGrader;
  }
  for (const [name, content] of Object.entries(lesson.extraFiles ?? {})) {
    const safe = sanitizeJavaFileName(name);
    if (safe === entry) throw new Error('额外文件不能覆盖入口类');
    files[`src/test/java/${safe}`] = content;
  }
  return files;
}

/** Spring Boot 课时：入口类、测试类与额外类都放进统一包，固定 POM 与 MySQL 配置。 */
export function buildJavaSpringLessonFiles(lesson: Lesson, userCode: string): Record<string, string> {
  const entry = sanitizeJavaFileName(lesson.entry?.trim() || 'Lesson.java');
  if (!lesson.grader?.trim()) {
    throw new Error('Spring Boot 课时缺少可见 JUnit 测试');
  }
  const pkg = 'com/stackgym/lesson';
  const files: Record<string, string> = {
    'pom.xml': JAVA_SPRING_POM,
    [`src/main/java/${pkg}/${entry}`]: userCode,
    [`src/test/java/${pkg}/LessonTest.java`]: lesson.grader,
    [`src/test/java/${pkg}/TestApplication.java`]: `package com.stackgym.lesson;

import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class TestApplication {
}
`,
    'src/test/resources/application.properties': `spring.main.banner-mode=off
spring.datasource.url=\${DB_URL}
spring.datasource.username=\${DB_USERNAME}
spring.datasource.password=\${DB_PASSWORD}
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.open-in-view=false
spring.datasource.hikari.maximum-pool-size=2
`,
  };
  if (lesson.hiddenGrader?.trim()) {
    files[`src/test/java/${pkg}/LessonHiddenTest.java`] = lesson.hiddenGrader;
  }
  for (const [name, content] of Object.entries(lesson.extraFiles ?? {})) {
    const isTest = name.startsWith('test:');
    const safe = sanitizeJavaFileName(isTest ? name.slice('test:'.length) : name);
    if (!isTest && safe === entry) throw new Error('额外文件不能覆盖入口类');
    const dir = isTest ? 'src/test/java' : 'src/main/java';
    files[`${dir}/${pkg}/${safe}`] = content;
  }
  return files;
}

function buildLessonFiles(lesson: Lesson, userCode: string): Record<string, string> {
  return lesson.runtime === 'java-spring'
    ? buildJavaSpringLessonFiles(lesson, userCode)
    : buildJavaLessonFiles(lesson, userCode);
}

function xmlDecode(value: string): string {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function xmlAttr(attrs: string, name: string): string {
  const match = new RegExp(`${name}="([^"]*)"`).exec(attrs);
  return match ? xmlDecode(match[1]) : '';
}

export interface ParsedJavaTest {
  tests: TestCaseSummary[];
  markers: ErrorMarker[];
}

/** 解析 Surefire 的 TEST-*.xml；一个 testsuite 可能包含多个 testcase。 */
export function parseSurefireXml(xml: string, entry = 'Lesson.java'): ParsedJavaTest {
  const tests: TestCaseSummary[] = [];
  const markers: ErrorMarker[] = [];
  const caseRe = /<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g;
  let match: RegExpExecArray | null;
  while ((match = caseRe.exec(xml))) {
    const attrs = match[1] ?? '';
    const body = match[2] ?? '';
    const name = xmlAttr(attrs, 'name') || '未命名用例';
    const className = xmlAttr(attrs, 'classname') || 'LessonTest';
    const time = Number(xmlAttr(attrs, 'time') || '0');
    const failed = body.includes('<failure') || body.includes('<error');
    const skipped = body.includes('<skipped');
    const status: TestCaseSummary['status'] = failed ? 'failed' : skipped ? 'skipped' : 'passed';
    const file = `${className.split('.').pop() || className}.java`;
    const lineMatch = new RegExp(`${entry.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:(\\d+)`).exec(body);
    const testLineMatch = new RegExp(`${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:(\\d+)`).exec(body);
    tests.push({
      name,
      status,
      duration: Math.round(time * 1000),
      file,
      line: lineMatch ? Number(lineMatch[1]) : testLineMatch ? Number(testLineMatch[1]) : undefined,
    });
    if (failed) {
      const failureMatch = /<(?:failure|error)\b([^>]*)>([\s\S]*?)<\/(?:failure|error)>/.exec(body);
      const messageAttr = failureMatch ? xmlAttr(failureMatch[1], 'message') : '';
      const stack = failureMatch ? xmlDecode(failureMatch[2]).trim() : '';
      const message = (messageAttr || stack.split('\n').find((line) => line.trim()) || 'JUnit 用例失败')
        .trim()
        .slice(0, 240);
      markers.push({
        line: lineMatch ? Number(lineMatch[1]) : testLineMatch ? Number(testLineMatch[1]) : 1,
        file: lineMatch ? entry : file,
        message,
      });
    }
  }
  return { tests, markers };
}

function buildMavenEnv(runDir: string): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {
    PATH: process.env.PATH ?? '',
    HOME: process.env.USERPROFILE ?? process.env.HOME ?? runDir,
    USERPROFILE: process.env.USERPROFILE ?? '',
    MAVEN_OPTS: process.env.MAVEN_OPTS ?? '',
  };
  for (const key of [
    'SystemRoot',
    'COMSPEC',
    'PATHEXT',
    'TEMP',
    'TMP',
    'APPDATA',
    'LOCALAPPDATA',
    'JAVA_HOME',
    'MAVEN_HOME',
    'M2_HOME',
    'NUMBER_OF_PROCESSORS',
    'PROCESSOR_ARCHITECTURE',
    'OS',
  ] as const) {
    const value = process.env[key];
    if (value) env[key] = value;
  }
  return env;
}

export interface MavenRun {
  stdout: string;
  stderr: string;
  code: number | null;
  timedOut: boolean;
  aborted: boolean;
  mode: 'local' | 'docker';
  error?: string;
  /** 本次运行使用的超时时间，供项目报告说明。 */
  timeoutMs?: number;
}

function killProcessTree(pid: number) {
  try {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', String(pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      process.kill(-pid, 'SIGKILL');
    }
  } catch {
    // 进程可能已退出
  }
}

function runMavenLocal(runDir: string, signal?: AbortSignal): Promise<MavenRun> {
  return new Promise((resolve) => {
    const args = [
      '-B',
      '-q',
      `-Dmaven.repo.local=${MAVEN_REPO}`,
      '-Dmaven.test.failure.ignore=true',
      'test',
    ];
    let child: ReturnType<typeof spawn>;
    try {
      child = spawn(MAVEN_BIN, args, {
        cwd: runDir,
        env: buildMavenEnv(runDir),
        shell: process.platform === 'win32',
        detached: process.platform !== 'win32',
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
      });
    } catch (error) {
      resolve({
        stdout: '',
        stderr: '',
        code: null,
        timedOut: false,
        aborted: false,
        mode: 'local',
        error: error instanceof Error ? error.message : String(error),
      });
      return;
    }

    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let aborted = false;
    let settled = false;
    const finish = (result: MavenRun) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      resolve(result);
    };
    const onAbort = () => {
      if (settled) return;
      aborted = true;
      if (child.pid) killProcessTree(child.pid);
    };
    const timer = setTimeout(() => {
      timedOut = true;
      if (child.pid) killProcessTree(child.pid);
    }, JAVA_TIMEOUT);
    signal?.addEventListener('abort', onAbort, { once: true });

    child.stdout?.on('data', (chunk) => {
      stdout += String(chunk);
      if (stdout.length > 300_000) stdout = stdout.slice(-300_000);
    });
    child.stderr?.on('data', (chunk) => {
      stderr += String(chunk);
      if (stderr.length > 120_000) stderr = stderr.slice(-120_000);
    });
    child.on('error', (error) => {
      finish({
        stdout,
        stderr,
        code: null,
        timedOut,
        aborted,
        mode: 'local',
        error: error.message,
      });
    });
    child.on('close', (code) => {
      finish({ stdout, stderr, code, timedOut, aborted, mode: 'local' });
    });
  });
}

function dockerUserArgs(): string[] {
  if (process.platform === 'win32') return [];
  const uid = typeof process.getuid === 'function' ? process.getuid() : 1000;
  const gid = typeof process.getgid === 'function' ? process.getgid() : 1000;
  return ['--user', `${uid}:${gid}`];
}

function killDockerContainer(name: string) {
  try {
    spawn(DOCKER_BIN, ['kill', name], { stdio: 'ignore', windowsHide: true });
  } catch {
    // 容器可能已经退出
  }
}

export interface MavenDockerProjectOptions {
  signal?: AbortSignal;
  /** Docker 网络；课时固定 none，项目使用 MySQL 内部网络。 */
  network?: string;
  /** 额外的容器环境变量（项目数据库凭据等）。 */
  env?: Record<string, string>;
  timeoutMs?: number;
  memory?: string;
  cpus?: string;
  pids?: string;
  containerPrefix?: string;
  /** only run matching test class, e.g. AcceptanceTest */
  testSelector?: string;
  image?: string;
}

function runMavenDocker(
  runDir: string,
  signal?: AbortSignal,
  options: MavenDockerProjectOptions = {},
): Promise<MavenRun> {
  return new Promise((resolve) => {
    const timeoutMs = options.timeoutMs ?? JAVA_TIMEOUT;
    const containerPrefix = options.containerPrefix ?? 'vp-java';
    const containerName = `${containerPrefix}-${process.pid}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const args = [
      'run',
      '--rm',
      '--name',
      containerName,
      '--network',
      options.network ?? 'none',
      '--memory',
      options.memory ?? JAVA_DOCKER_MEMORY,
      '--memory-swap',
      options.memory ?? JAVA_DOCKER_MEMORY,
      '--cpus',
      options.cpus ?? JAVA_DOCKER_CPUS,
      '--pids-limit',
      options.pids ?? JAVA_DOCKER_PIDS,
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
      ...Object.entries(options.env ?? {}).flatMap(([key, value]) => ['-e', `${key}=${value}`]),
      '-v',
      `${runDir}:/workspace`,
      '-w',
      '/workspace',
      options.image ?? JAVA_DOCKER_IMAGE,
      'mvn',
      '-B',
      '-q',
      '-o',
      '-Dmaven.repo.local=/opt/m2',
      '-Duser.home=/tmp',
      '-Dmaven.test.failure.ignore=true',
      '-DargLine=-Xmx256m -XX:ActiveProcessorCount=2',
      ...(options.testSelector ? ['-Dtest=' + options.testSelector] : []),
      'test',
    ];
    let child: ReturnType<typeof spawn>;
    try {
      child = spawn(DOCKER_BIN, args, {
        cwd: runDir,
        env: buildMavenEnv(runDir),
        detached: process.platform !== 'win32',
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
      });
    } catch (error) {
      resolve({
        stdout: '',
        stderr: '',
        code: null,
        timedOut: false,
        aborted: false,
        mode: 'docker',
        error: error instanceof Error ? error.message : String(error),
        timeoutMs,
      });
      return;
    }

    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let aborted = false;
    let settled = false;
    const finish = (result: MavenRun) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      resolve(result);
    };
    const onAbort = () => {
      if (settled) return;
      aborted = true;
      killDockerContainer(containerName);
    };
    const timer = setTimeout(() => {
      timedOut = true;
      killDockerContainer(containerName);
    }, timeoutMs);
    signal?.addEventListener('abort', onAbort, { once: true });

    child.stdout?.on('data', (chunk) => {
      stdout += String(chunk);
      if (stdout.length > 300_000) stdout = stdout.slice(-300_000);
    });
    child.stderr?.on('data', (chunk) => {
      stderr += String(chunk);
      if (stderr.length > 120_000) stderr = stderr.slice(-120_000);
    });
    child.on('error', (error) => {
      finish({
        stdout,
        stderr,
        code: null,
        timedOut,
        aborted,
        mode: 'docker',
        error: error.message,
        timeoutMs,
      });
    });
    child.on('close', (code) => {
      finish({ stdout, stderr, code, timedOut, aborted, mode: 'docker', timeoutMs });
    });
  });
}

/** 供 Capstone 项目复用同一套 Docker 隔离与 Maven 参数。 */
export function runMavenDockerProject(
  runDir: string,
  options: MavenDockerProjectOptions = {},
): Promise<MavenRun> {
  return runMavenDocker(runDir, options.signal, options);
}

async function runMaven(runDir: string, signal?: AbortSignal): Promise<MavenRun> {
  const mode = await resolveRunnerMode();
  if (mode === 'docker-missing') {
    return {
      stdout: '',
      stderr: '',
      code: null,
      timedOut: false,
      aborted: false,
      mode: 'docker',
      error: `Docker 镜像 ${JAVA_DOCKER_IMAGE} 不存在。请先构建：docker build -f docker/Dockerfile.java-runner -t ${JAVA_DOCKER_IMAGE} docker/java-runner`,
    };
  }
  if (mode === 'docker') return runMavenDocker(runDir, signal);
  return runMavenLocal(runDir, signal);
}

/** 独立运行普通 Java 课时：编译入口类 + 课时自带的 Preview 示例，再执行 main。 */
export function canPreviewJavaLesson(lesson: Lesson): boolean {
  if (!lesson.grader?.trim() || !lesson.preview?.trim()) return false;
  if (lesson.runtime && lesson.runtime !== 'junit') return false;
  try {
    return sanitizeJavaFileName(lesson.entry?.trim() || 'Lesson.java') !== 'Preview.java';
  } catch {
    return false;
  }
}

export function buildJavaPreviewFiles(lesson: Lesson, userCode: string): Record<string, string> {
  const entry = sanitizeJavaFileName(lesson.entry?.trim() || 'Lesson.java');
  if (!lesson.preview?.trim()) throw new Error('Java 课时缺少可运行示例');
  return {
    [`src/main/java/${entry}`]: userCode,
    'src/main/java/Preview.java': lesson.preview,
  };
}

const JAVA_PREVIEW_TIMEOUT = Number(process.env.JAVA_PREVIEW_TIMEOUT || 20_000);
const MAX_PREVIEW_OUTPUT = 80_000;
const JAVAC_BIN = process.env.JAVAC_BIN || (process.platform === 'win32' ? 'javac.exe' : 'javac');
const JAVA_BIN = process.env.JAVA_BIN || (process.platform === 'win32' ? 'java.exe' : 'java');

function previewFailure(output: string): RunResult {
  return {
    success: false,
    output,
    passed: 0,
    failed: 1,
    kind: 'run',
  };
}

function runLocalCommand(
  command: string,
  args: string[],
  cwd: string,
  signal?: AbortSignal,
  timeoutMs = JAVA_PREVIEW_TIMEOUT,
): Promise<MavenRun> {
  return new Promise((resolve) => {
    let child: ReturnType<typeof spawn>;
    try {
      child = spawn(command, args, {
        cwd,
        env: buildMavenEnv(cwd),
        shell: false,
        detached: process.platform !== 'win32',
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
      });
    } catch (error) {
      resolve({
        stdout: '',
        stderr: '',
        code: null,
        timedOut: false,
        aborted: false,
        mode: 'local',
        error: error instanceof Error ? error.message : String(error),
      });
      return;
    }

    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let aborted = false;
    let settled = false;
    const finish = (result: MavenRun) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      resolve(result);
    };
    const onAbort = () => {
      if (settled) return;
      aborted = true;
      if (child.pid) killProcessTree(child.pid);
    };
    const timer = setTimeout(() => {
      timedOut = true;
      if (child.pid) killProcessTree(child.pid);
    }, timeoutMs);
    signal?.addEventListener('abort', onAbort, { once: true });

    child.stdout?.on('data', (chunk) => {
      stdout += String(chunk);
      if (stdout.length > 160_000) stdout = stdout.slice(-160_000);
    });
    child.stderr?.on('data', (chunk) => {
      stderr += String(chunk);
      if (stderr.length > 160_000) stderr = stderr.slice(-160_000);
    });
    child.on('error', (error) => {
      finish({
        stdout,
        stderr,
        code: null,
        timedOut,
        aborted,
        mode: 'local',
        error: error.message,
      });
    });
    child.on('close', (code) => {
      finish({ stdout, stderr, code, timedOut, aborted, mode: 'local' });
    });
  });
}

async function runJavaPreviewLocal(
  runDir: string,
  entry: string,
  signal?: AbortSignal,
): Promise<MavenRun> {
  await fs.promises.mkdir(path.join(runDir, 'classes'), { recursive: true });
  const compile = await runLocalCommand(
    JAVAC_BIN,
    ['-encoding', 'UTF-8', '-d', 'classes', `src/main/java/${entry}`, 'src/main/java/Preview.java'],
    runDir,
    signal,
  );
  if (compile.aborted) return compile;
  if (compile.error || compile.timedOut || compile.code !== 0) {
    return compile;
  }
  return runLocalCommand(JAVA_BIN, ['-cp', 'classes', 'Preview'], runDir, signal);
}

function runJavaPreviewDocker(
  runDir: string,
  entry: string,
  signal?: AbortSignal,
): Promise<MavenRun> {
  return new Promise((resolve) => {
    const containerName = `vp-java-preview-${process.pid}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const script = `javac -encoding UTF-8 -d classes src/main/java/${entry} src/main/java/Preview.java && java -cp classes Preview`;
    const args = [
      'run',
      '--rm',
      '--name',
      containerName,
      '--network',
      'none',
      '--memory',
      JAVA_DOCKER_MEMORY,
      '--memory-swap',
      JAVA_DOCKER_MEMORY,
      '--cpus',
      JAVA_DOCKER_CPUS,
      '--pids-limit',
      JAVA_DOCKER_PIDS,
      '--security-opt',
      'no-new-privileges',
      '--cap-drop',
      'ALL',
      '--tmpfs',
      '/tmp:rw,exec,size=64m',
      ...dockerUserArgs(),
      '-e',
      'HOME=/tmp',
      '-v',
      `${runDir}:/workspace`,
      '-w',
      '/workspace',
      JAVA_DOCKER_IMAGE,
      'sh',
      '-lc',
      script,
    ];
    let child: ReturnType<typeof spawn>;
    try {
      child = spawn(DOCKER_BIN, args, {
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
      });
    } catch (error) {
      resolve({
        stdout: '',
        stderr: '',
        code: null,
        timedOut: false,
        aborted: false,
        mode: 'docker',
        error: error instanceof Error ? error.message : String(error),
      });
      return;
    }

    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let aborted = false;
    let settled = false;
    const finish = (result: MavenRun) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      resolve(result);
    };
    const onAbort = () => {
      if (settled) return;
      aborted = true;
      killDockerContainer(containerName);
    };
    const timer = setTimeout(() => {
      timedOut = true;
      killDockerContainer(containerName);
    }, JAVA_PREVIEW_TIMEOUT);
    signal?.addEventListener('abort', onAbort, { once: true });

    child.stdout?.on('data', (chunk) => {
      stdout += String(chunk);
      if (stdout.length > 160_000) stdout = stdout.slice(-160_000);
    });
    child.stderr?.on('data', (chunk) => {
      stderr += String(chunk);
      if (stderr.length > 160_000) stderr = stderr.slice(-160_000);
    });
    child.on('error', (error) => {
      finish({
        stdout,
        stderr,
        code: null,
        timedOut,
        aborted,
        mode: 'docker',
        error: error.message,
      });
    });
    child.on('close', (code) => {
      finish({ stdout, stderr, code, timedOut, aborted, mode: 'docker' });
    });
  });
}

/** 在一次性 Java 环境里编译并执行 Preview.main；成功但没有输出时给出明确提示。 */
export async function runJavaCodePreview(
  lesson: Lesson,
  userCode: string,
  signal?: AbortSignal,
): Promise<RunResult> {
  if (!canPreviewJavaLesson(lesson)) {
    return previewFailure('本课暂不支持独立运行代码；可以先使用「运行测试」验证。');
  }
  const entry = sanitizeJavaFileName(lesson.entry?.trim() || 'Lesson.java');
  if (Buffer.byteLength(userCode, 'utf-8') > MAX_FILE_BYTES) {
    return previewFailure(`文件过大: ${entry}`);
  }
  const files = buildJavaPreviewFiles(lesson, userCode);
  await fs.promises.mkdir(RUNS_ROOT, { recursive: true });
  const runDir = await fs.promises.mkdtemp(path.join(RUNS_ROOT, 'java-preview-'));
  try {
    for (const [name, content] of Object.entries(files)) {
      const target = path.join(runDir, name);
      await fs.promises.mkdir(path.dirname(target), { recursive: true });
      await fs.promises.writeFile(target, content, 'utf-8');
    }

    const mode = await resolveRunnerMode();
    if (mode === 'docker-missing') {
      return previewFailure(
        `Java 沙箱镜像 ${JAVA_DOCKER_IMAGE} 不存在。请构建：docker build -f docker/Dockerfile.java-runner -t ${JAVA_DOCKER_IMAGE} docker/java-runner`,
      );
    }
    const raw = mode === 'docker'
      ? await runJavaPreviewDocker(runDir, entry, signal)
      : await runJavaPreviewLocal(runDir, entry, signal);

    if (raw.aborted) return previewFailure('已取消本次运行');
    if (raw.timedOut) {
      return previewFailure(`代码运行超过 ${JAVA_PREVIEW_TIMEOUT / 1000} 秒，已终止。\n${raw.stdout.slice(-3000)}`);
    }
    if (raw.error) {
      return previewFailure(
        `无法启动 Java 运行环境（${raw.mode === 'docker' ? 'Docker' : JAVAC_BIN}）：${raw.error}\n` +
          '请确认 Docker 镜像可用；也可安装 JDK 21+ 并设置 JAVA_RUNNER_MODE=local。',
      );
    }

    let body = `${raw.stdout}\n${raw.stderr}`.trim();
    if (body.length > MAX_PREVIEW_OUTPUT) {
      body = `${body.slice(0, MAX_PREVIEW_OUTPUT)}\n…（输出过长，已截断）`;
    }
    const success = raw.code === 0;
    if (!success && body.includes('Preview.java') && (
      body.includes('cannot find symbol')
      || body.includes('incompatible types')
      || body.includes('method does not override')
    )) {
      body += '\n\n提示：Preview.java 是本课只读运行示例，会调用课时约定的公开方法。若你改了方法名或参数，请恢复签名；也可以先运行测试。';
    }
    return {
      success,
      output: body || (
        success
          ? '代码已运行，但没有输出。可以在代码里写 System.out.println(...) 查看结果；Preview 示例只调用本课公开方法。'
          : '代码运行失败，没有输出。请检查编译错误或 main 是否抛出异常。'
      ),
      passed: 0,
      failed: success ? 0 : 1,
      kind: 'run',
    };
  } finally {
    await fs.promises.rm(runDir, { recursive: true, force: true }).catch(() => undefined);
  }
}

/**
 * Spring 课时与 Java Capstone 统一使用 MySQL：每次运行创建独立临时库，
 * 容器加入项目数据库内部网络，跑完立即删除库和账号。
 */
async function runSpringMaven(runDir: string, signal?: AbortSignal): Promise<MavenRun> {
  const mode = await resolveRunnerMode();
  if (mode !== 'docker') {
    return {
      stdout: '',
      stderr: '',
      code: null,
      timedOut: false,
      aborted: false,
      mode: 'docker',
      error: `Spring Boot 课时统一使用 MySQL，需要 Docker 运行环境。请构建 ${JAVA_DOCKER_IMAGE} 并设置 JAVA_RUNNER_MODE=docker。`,
    };
  }
  const database = await createJavaLessonDatabase(path.basename(runDir));
  try {
    return await runMavenDocker(runDir, signal, {
      network: JAVA_PROJECT_DB_NETWORK,
      env: {
        DB_URL: database.runnerUrl,
        DB_USERNAME: database.user,
        DB_PASSWORD: database.password,
      },
      containerPrefix: 'vp-java-spring',
    });
  } finally {
    await database.drop().catch(() => undefined);
  }
}

export function parseSurefireReports(runDir: string, entry: string): ParsedJavaTest {
  const reportDir = path.join(runDir, 'target', 'surefire-reports');
  if (!fs.existsSync(reportDir)) return { tests: [], markers: [] };
  const tests: TestCaseSummary[] = [];
  const markers: ErrorMarker[] = [];
  for (const name of fs.readdirSync(reportDir).filter((item) => item.endsWith('.xml'))) {
    try {
      const parsed = parseSurefireXml(fs.readFileSync(path.join(reportDir, name), 'utf-8'), entry);
      tests.push(...parsed.tests);
      markers.push(...parsed.markers);
    } catch {
      // 单个报告损坏不阻塞其它报告
    }
  }
  return { tests, markers };
}

function formatResult(parsed: ParsedJavaTest, raw: MavenRun, entry: string): RunResult {
  let passed = 0;
  let failed = 0;
  let pending = 0;
  const runtime = raw.mode === 'docker' ? 'Docker 隔离容器' : '本机 Maven';
  const lines = ['JUnit 5 Results', '================', '', `运行环境: ${runtime}`, ''];
  for (const test of parsed.tests) {
    if (test.status === 'passed') passed += 1;
    else if (test.status === 'failed') failed += 1;
    else pending += 1;
    const icon = test.status === 'passed' ? '✓' : test.status === 'failed' ? '✗' : '○';
    lines.push(`  ${icon} ${test.name}${test.duration !== undefined ? ` (${test.duration}ms)` : ''}`);
  }
  lines.push('', `通过: ${passed}  失败: ${failed}  跳过: ${pending}`);

  const tail = `${raw.stdout}\n${raw.stderr}`.trim();
  if (failed > 0 || parsed.tests.length === 0) {
    lines.push('', '--- Maven 输出 ---', tail.slice(-5000) || '（无输出）');
  }
  const success = parsed.tests.length > 0 && failed === 0 && !raw.timedOut && !raw.aborted;
  return {
    success,
    output: lines.join('\n'),
    passed,
    failed,
    pending,
    tests: parsed.tests,
    markers: parsed.markers,
  };
}

export const junitAdapter: RunnerAdapter = {
  runtime: 'junit',
  buildFiles: (ctx: RunContext) => buildLessonFiles(ctx.lesson, ctx.userCode),
  async run(ctx: RunContext): Promise<RunResult> {
    const entry = sanitizeJavaFileName(ctx.lesson.entry?.trim() || 'Lesson.java');
    const spring = ctx.lesson.runtime === 'java-spring';
    const files = buildLessonFiles(ctx.lesson, ctx.userCode);
    for (const [name, content] of Object.entries(files)) {
      if (Buffer.byteLength(content, 'utf-8') > MAX_FILE_BYTES) {
        return failResult(`文件过大: ${name}`);
      }
    }

    await fs.promises.mkdir(RUNS_ROOT, { recursive: true });
    const runDir = await fs.promises.mkdtemp(path.join(RUNS_ROOT, 'java-'));
    try {
      for (const [name, content] of Object.entries(files)) {
        const target = path.join(runDir, name);
        await fs.promises.mkdir(path.dirname(target), { recursive: true });
        await fs.promises.writeFile(target, content, 'utf-8');
      }

      let raw: MavenRun;
      try {
        raw = spring ? await runSpringMaven(runDir, ctx.signal) : await runMaven(runDir, ctx.signal);
      } catch (error) {
        return failResult(
          `${spring ? javaProjectDatabaseError(error) : error instanceof Error ? error.message : String(error)}`,
        );
      }
      if (raw.aborted) {
        return { success: false, output: '已取消本次运行', passed: 0, failed: 0 };
      }
      if (raw.timedOut) {
        return failResult(`Java 运行超过 ${Math.round(JAVA_TIMEOUT / 1000)} 秒，已终止。\n${raw.stdout.slice(-3000)}`);
      }
      if (raw.error) {
        const hint = spring
          ? 'Spring Boot 课时统一使用 MySQL。请先启动 docker/docker-compose.java-project-db.yml，并构建 Java Docker 镜像。'
          : raw.mode === 'docker'
            ? '请确认 Docker 可用、镜像已构建；也可设置 JAVA_RUNNER_MODE=local 使用本机 Maven。'
            : '请安装 JDK 21+ 与 Maven 3.9+，或设置 MAVEN_BIN / JAVA_HOME。';
        return failResult(`无法启动 Java 运行环境（${raw.mode === 'docker' ? 'Docker' : MAVEN_BIN}）：${raw.error}\n${hint}`);
      }

      const parsed = parseSurefireReports(runDir, entry);
      if (parsed.tests.length === 0) {
        const detail = `${raw.stdout}\n${raw.stderr}`.trim().slice(-5000);
        return {
          ...failResult(
            `JUnit 没有执行到用例（Maven 退出码 ${raw.code ?? 'null'}）。请检查类名、public 修饰符与测试文件。\n${detail}`,
          ),
          markers: [{ line: 1, file: entry, message: '编译或测试装配失败，请查看输出' }],
        };
      }
      return formatResult(parsed, raw, entry);
    } finally {
      await fs.promises.rm(runDir, { recursive: true, force: true }).catch(() => undefined);
    }
  },
};

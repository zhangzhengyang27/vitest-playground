/**
 * Java Capstone 项目数据库：内测共享 MySQL 8.4 实例上的“一项目一库一账号”。
 *
 * 默认使用 docker/docker-compose.java-project-db.yml 启动的 MySQL 容器，
 * 通过 docker exec + mysql 建库/建用户；项目容器只拿到自己的 JDBC 地址、
 * 账号和密码，且只加入项目专用内部网络。
 */
import { spawn } from 'node:child_process';
import { createHmac } from 'node:crypto';

const DB_CONTAINER = process.env.JAVA_PROJECT_DB_CONTAINER || 'vitest-playground-java-project-db';
const DB_ROOT_USER = process.env.JAVA_PROJECT_DB_ROOT_USER || 'root';
const DB_ROOT_PASSWORD = process.env.JAVA_PROJECT_DB_ROOT_PASSWORD || 'vp_java_root_local_password';
const RUNNER_HOST = process.env.JAVA_PROJECT_DB_HOST || 'vitest-playground-java-project-db';
const RUNNER_PORT = process.env.JAVA_PROJECT_DB_PORT || '3306';
const SECRET = process.env.JAVA_PROJECT_DB_SECRET || 'vp-local-java-project-db-secret';

export const JAVA_PROJECT_DB_NETWORK =
  process.env.JAVA_PROJECT_DB_NETWORK || 'vitest-playground-java-project-net';

export interface JavaProjectDatabase {
  database: string;
  user: string;
  password: string;
  /** 只用于服务端注入容器环境变量，不返回给客户端。 */
  runnerUrl: string;
}

const cache = new Map<string, Promise<JavaProjectDatabase>>();

function safeIdentifier(projectKey: string): string {
  const key = projectKey
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!key || key.length > 24) throw new Error('项目 key 无法生成数据库标识');
  return `vp_${key}`;
}

function databasePassword(projectKey: string): string {
  return createHmac('sha256', SECRET).update(`java-project-db:${projectKey}`).digest('hex').slice(0, 32);
}

function quoteIdentifier(value: string): string {
  return `\`${value.replace(/`/g, '``')}\``;
}

function quoteLiteral(value: string): string {
  return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "''")}'`;
}

function mysqlExec(sql: string, database = 'mysql'): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      'docker',
      [
        'exec',
        '-i',
        '-e',
        `MYSQL_PWD=${DB_ROOT_PASSWORD}`,
        DB_CONTAINER,
        'mysql',
        '-u',
        DB_ROOT_USER,
        '-N',
        '-B',
        '--default-character-set=utf8mb4',
        '-D',
        database,
      ],
      { stdio: ['pipe', 'pipe', 'pipe'] },
    );
    let stdout = '';
    let stderr = '';
    let settled = false;
    const timer = setTimeout(() => {
      child.kill();
      finish(new Error('mysql 执行超时'));
    }, 15_000);
    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error) reject(error);
      else resolve(stdout.trim());
    };
    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    child.on('error', (error) => finish(error));
    child.on('close', (code) => {
      if (code === 0) finish();
      else finish(new Error(stderr.trim() || `mysql 退出码 ${code ?? 'unknown'}`));
    });
    child.stdin.end(`${sql}\n`);
  });
}

async function waitForMysql(): Promise<void> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 15; attempt += 1) {
    try {
      await mysqlExec('SELECT 1;');
      return;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  throw lastError instanceof Error ? lastError : new Error('MySQL 未就绪');
}

async function createProjectDatabase(projectKey: string): Promise<JavaProjectDatabase> {
  const database = safeIdentifier(projectKey);
  const user = safeIdentifier(projectKey).slice(0, 32);
  const password = databasePassword(projectKey);

  await waitForMysql();
  await mysqlExec(
    [
      `CREATE DATABASE IF NOT EXISTS ${quoteIdentifier(database)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`,
      `CREATE USER IF NOT EXISTS ${quoteLiteral(user)}@'%' IDENTIFIED BY ${quoteLiteral(password)};`,
      `ALTER USER ${quoteLiteral(user)}@'%' IDENTIFIED BY ${quoteLiteral(password)};`,
      `GRANT ALL PRIVILEGES ON ${quoteIdentifier(database)}.* TO ${quoteLiteral(user)}@'%';`,
      'FLUSH PRIVILEGES;',
    ].join('\n'),
  );

  return {
    database,
    user,
    password,
    runnerUrl: `jdbc:mysql://${RUNNER_HOST}:${RUNNER_PORT}/${database}?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&characterEncoding=utf8&useUnicode=true`,
  };
}

/** 获取（并缓存）项目专属数据库；失败会清掉缓存，下一次可重试。 */
export function ensureJavaProjectDatabase(projectKey: string): Promise<JavaProjectDatabase> {
  const existing = cache.get(projectKey);
  if (existing) return existing;
  const pending = createProjectDatabase(projectKey);
  cache.set(projectKey, pending);
  pending.catch(() => {
    if (cache.get(projectKey) === pending) cache.delete(projectKey);
  });
  return pending;
}

export interface JavaLessonDatabase extends JavaProjectDatabase {
  /** 课时结束后删除临时库与账号；失败不影响课时结果。 */
  drop: () => Promise<void>;
}

/** Spring 课时与 Capstone 共用同一个 MySQL 实例，但每次运行使用独立临时库。 */
async function createLessonDatabase(runKey: string): Promise<JavaLessonDatabase> {
  const suffix = createHmac('sha256', SECRET).update(`java-lesson-db:${runKey}`).digest('hex').slice(0, 16);
  const database = `vp_lesson_${suffix}`;
  const user = `vp_lesson_${suffix}`.slice(0, 32);
  const password = createHmac('sha256', SECRET).update(`java-lesson-db-password:${runKey}`).digest('hex').slice(0, 32);

  await waitForMysql();
  await mysqlExec(
    [
      `CREATE DATABASE IF NOT EXISTS ${quoteIdentifier(database)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`,
      `CREATE USER IF NOT EXISTS ${quoteLiteral(user)}@'%' IDENTIFIED BY ${quoteLiteral(password)};`,
      `ALTER USER ${quoteLiteral(user)}@'%' IDENTIFIED BY ${quoteLiteral(password)};`,
      `GRANT ALL PRIVILEGES ON ${quoteIdentifier(database)}.* TO ${quoteLiteral(user)}@'%';`,
      'FLUSH PRIVILEGES;',
    ].join('\n'),
  );

  return {
    database,
    user,
    password,
    runnerUrl: `jdbc:mysql://${RUNNER_HOST}:${RUNNER_PORT}/${database}?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&characterEncoding=utf8&useUnicode=true`,
    drop: async () => {
      await mysqlExec(
        [
          `DROP DATABASE IF EXISTS ${quoteIdentifier(database)};`,
          `DROP USER IF EXISTS ${quoteLiteral(user)}@'%';`,
          'FLUSH PRIVILEGES;',
        ].join('\n'),
      );
    },
  };
}

export function createJavaLessonDatabase(runKey: string): Promise<JavaLessonDatabase> {
  return createLessonDatabase(runKey);
}

/** 可读错误：不把 root 连接串或密码带进前端。 */
export function javaProjectDatabaseError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (
    /No such container|Cannot connect to the Docker daemon|docker: not found|ECONNREFUSED|ENOTFOUND|Access denied|timeout|未就绪|连接/i.test(
      message,
    )
  ) {
    return 'Java MySQL 实例不可用，请先启动 docker/docker-compose.java-project-db.yml，并检查 JAVA_PROJECT_DB_CONTAINER / JAVA_PROJECT_DB_ROOT_PASSWORD。';
  }
  return `Java MySQL 初始化失败：${message}`;
}

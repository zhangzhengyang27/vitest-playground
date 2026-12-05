/**
 * Capstone 项目数据库：内测共享 PostgreSQL 实例上的“一项目一库一账号”。
 *
 * 默认使用本机 Docker 内的 project-db（内部网络，不发布端口），通过
 * docker exec + psql 建库/建角色；如果部署环境已提供 PROJECT_DB_ADMIN_URL，
 * 则改用 pg 管理员连接。项目容器只拿到自己的 DATABASE_URL，且只加入
 * 项目专用内部网络。
 */
import { spawn } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { Client } from 'pg';

const ADMIN_URL = process.env.PROJECT_DB_ADMIN_URL || '';
const DB_CONTAINER = process.env.PROJECT_DB_CONTAINER || 'vitest-playground-project-db';
const DB_ADMIN_USER = process.env.PROJECT_DB_ADMIN_USER || 'vp_admin';
const DB_ADMIN_DATABASE = process.env.PROJECT_DB_ADMIN_DATABASE || 'postgres';
const RUNNER_HOST = process.env.PROJECT_DB_RUNNER_HOST || 'vitest-playground-project-db';
const RUNNER_PORT = process.env.PROJECT_DB_RUNNER_PORT || '5432';
const SECRET = process.env.PROJECT_DB_SECRET || 'vp-local-project-db-secret';

export const PROJECT_DB_NETWORK = process.env.PROJECT_DB_NETWORK || 'vitest-playground-project-net';

export interface ProjectDatabase {
  database: string;
  user: string;
  /** 只用于服务端拼接容器环境变量，不返回给客户端。 */
  runnerUrl: string;
}

const cache = new Map<string, Promise<ProjectDatabase>>();

function safeIdentifier(projectKey: string): string {
  const key = projectKey.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  if (!key || key.length > 40) throw new Error('项目 key 无法生成数据库标识');
  return `vp_${key}`;
}

function databasePassword(projectKey: string): string {
  return createHmac('sha256', SECRET).update(`project-db:${projectKey}`).digest('hex').slice(0, 32);
}

function quoteIdentifier(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

function quoteLiteral(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function dockerPsql(sql: string, database = DB_ADMIN_DATABASE): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      'docker',
      ['exec', '-i', DB_CONTAINER, 'psql', '-U', DB_ADMIN_USER, '-d', database, '-v', 'ON_ERROR_STOP=1', '-tA'],
      { stdio: ['pipe', 'pipe', 'pipe'] },
    );
    let stdout = '';
    let stderr = '';
    let settled = false;
    const timer = setTimeout(() => {
      child.kill();
      finish(new Error('psql 执行超时'));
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
      else finish(new Error(stderr.trim() || `psql 退出码 ${code ?? 'unknown'}`));
    });
    child.stdin.end(`${sql}\n`);
  });
}

async function createViaDocker(database: string, user: string, password: string) {
  const roleExists = await dockerPsql(
    `SELECT 1 FROM pg_roles WHERE rolname = ${quoteLiteral(user)};`,
  );
  if (!roleExists) {
    await dockerPsql(`CREATE ROLE ${quoteIdentifier(user)} LOGIN PASSWORD ${quoteLiteral(password)};`);
  } else {
    await dockerPsql(`ALTER ROLE ${quoteIdentifier(user)} WITH LOGIN PASSWORD ${quoteLiteral(password)};`);
  }

  const databaseExists = await dockerPsql(
    `SELECT 1 FROM pg_database WHERE datname = ${quoteLiteral(database)};`,
  );
  if (!databaseExists) {
    await dockerPsql(
      `CREATE DATABASE ${quoteIdentifier(database)} OWNER ${quoteIdentifier(user)};`,
    );
  } else {
    await dockerPsql(
      `ALTER DATABASE ${quoteIdentifier(database)} OWNER TO ${quoteIdentifier(user)};`,
    );
  }
  await dockerPsql(
    `GRANT ALL PRIVILEGES ON DATABASE ${quoteIdentifier(database)} TO ${quoteIdentifier(user)};`,
  );
}

async function createViaAdminUrl(database: string, user: string, password: string) {
  const admin = new Client({
    connectionString: ADMIN_URL,
    connectionTimeoutMillis: 3000,
    query_timeout: 10_000,
  });
  try {
    await admin.connect();
    const role = await admin.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [user]);
    if (role.rowCount === 0) {
      await admin.query(`CREATE ROLE ${quoteIdentifier(user)} LOGIN PASSWORD ${quoteLiteral(password)}`);
    } else {
      await admin.query(`ALTER ROLE ${quoteIdentifier(user)} WITH LOGIN PASSWORD ${quoteLiteral(password)}`);
    }

    const databaseRow = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [database]);
    if (databaseRow.rowCount === 0) {
      await admin.query(`CREATE DATABASE ${quoteIdentifier(database)} OWNER ${quoteIdentifier(user)}`);
    } else {
      await admin.query(`ALTER DATABASE ${quoteIdentifier(database)} OWNER TO ${quoteIdentifier(user)}`);
    }
    await admin.query(`GRANT ALL PRIVILEGES ON DATABASE ${quoteIdentifier(database)} TO ${quoteIdentifier(user)}`);
  } finally {
    await admin.end().catch(() => undefined);
  }
}

async function createProjectDatabase(projectKey: string): Promise<ProjectDatabase> {
  const database = safeIdentifier(projectKey);
  const user = safeIdentifier(projectKey);
  const password = databasePassword(projectKey);

  if (ADMIN_URL) {
    await createViaAdminUrl(database, user, password);
  } else {
    await createViaDocker(database, user, password);
  }

  return {
    database,
    user,
    runnerUrl: `postgresql+psycopg://${encodeURIComponent(user)}:${password}@${RUNNER_HOST}:${RUNNER_PORT}/${encodeURIComponent(database)}`,
  };
}

/** 获取（并缓存）项目专属数据库；失败会清掉缓存，下一次可重试。 */
export function ensureProjectDatabase(projectKey: string): Promise<ProjectDatabase> {
  const existing = cache.get(projectKey);
  if (existing) return existing;
  const pending = createProjectDatabase(projectKey);
  cache.set(projectKey, pending);
  pending.catch(() => {
    if (cache.get(projectKey) === pending) cache.delete(projectKey);
  });
  return pending;
}

/** 可读错误：不把管理员连接串或密码带进前端。 */
export function projectDatabaseError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (/No such container|Cannot connect to the Docker daemon|docker: not found|ECONNREFUSED|ENOTFOUND|timeout|连接/i.test(message)) {
    return 'PostgreSQL 项目库不可用，请先启动 docker/docker-compose.project-db.yml，并检查 PROJECT_DB_CONTAINER / PROJECT_DB_ADMIN_URL。';
  }
  return `PostgreSQL 项目库初始化失败：${message}`;
}

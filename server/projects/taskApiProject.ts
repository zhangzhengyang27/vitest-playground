/**
 * Python Capstone 项目定义（服务端私有部分）。
 *
 * 公开 starter 在 src/content/projects；本文件额外保存验收测试与参考实现，
 * 客户端请求只能提交 allowlist 里的文件，验收测试服务端强制覆盖。
 */
import crypto from 'node:crypto';
import { pythonTaskApiProject, type PythonProjectTemplate } from '../../src/content/projects/python-task-api';
import { runPythonFiles, sanitizePythonPath } from '../runner/pytestRunner';
import type { ProjectAcceptanceReport, ProjectCodeReview, RunResult } from '../../src/pages/vitest-learn/types';
import { ensureProjectDatabase, projectDatabaseError, PROJECT_DB_NETWORK } from './database';
import { PYTHON_MINI_PROJECTS } from './pythonMiniProjects';

export interface PythonProjectDefinition extends PythonProjectTemplate {
  acceptance: string;
  referenceFiles: Record<string, string>;
  /** 面向学习者的验收项名称；隐藏测试代码不下发。 */
  acceptanceCriteria: Array<{ name: string; label: string }>;
  /** 有数据库的项目：运行前创建项目专属 database/role，并向容器注入 DATABASE_URL。 */
  database?: boolean;
}

const acceptance = `from fastapi.testclient import TestClient
from app import app, reset_store

client = TestClient(app)


def setup_function():
    reset_store()


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_create_task():
    response = client.post("/tasks", json={"title": "Write docs"})
    assert response.status_code == 201
    assert response.json() == {"id": 1, "title": "Write docs", "done": False}


def test_reject_empty_title():
    assert client.post("/tasks", json={"title": ""}).status_code == 422


def test_list_filter_and_pagination():
    client.post("/tasks", json={"title": "A"})
    client.post("/tasks", json={"title": "B"})
    client.post("/tasks", json={"title": "C"})
    response = client.get("/tasks?done=false&limit=1&offset=1")
    assert response.status_code == 200
    assert response.json()["total"] == 3
    assert [task["title"] for task in response.json()["items"]] == ["B"]


def test_get_task():
    task = client.post("/tasks", json={"title": "Read"}).json()
    response = client.get(f"/tasks/{task['id']}")
    assert response.status_code == 200
    assert response.json()["title"] == "Read"


def test_update_task():
    task = client.post("/tasks", json={"title": "Old"}).json()
    response = client.patch(f"/tasks/{task['id']}", json={"title": "New", "done": True})
    assert response.status_code == 200
    assert response.json()["title"] == "New"
    assert response.json()["done"] is True


def test_missing_tasks_are_404():
    assert client.get("/tasks/999").status_code == 404
    assert client.patch("/tasks/999", json={"done": True}).status_code == 404


def test_delete_task():
    task = client.post("/tasks", json={"title": "Delete me"}).json()
    assert client.delete(f"/tasks/{task['id']}").status_code == 204
    assert client.get(f"/tasks/{task['id']}").status_code == 404
`;

const acceptanceCriteria = [
  { name: 'test_health', label: '健康检查 GET /health 返回 {"status":"ok"}' },
  { name: 'test_create_task', label: '创建任务 POST /tasks 返回 201 与完整任务' },
  { name: 'test_reject_empty_title', label: '空标题被 Pydantic 校验拒绝（422）' },
  { name: 'test_list_filter_and_pagination', label: '列表支持 done 过滤与 limit/offset 分页' },
  { name: 'test_get_task', label: '按 id 查询任务详情' },
  { name: 'test_update_task', label: 'PATCH 更新标题与完成状态' },
  { name: 'test_missing_tasks_are_404', label: '不存在的任务返回 404' },
  { name: 'test_delete_task', label: '删除任务返回 204，随后查询 404' },
];

const referenceApp = `import os

from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import Boolean, Integer, String, create_engine, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

DATABASE_URL = os.environ.get("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL 未注入；请通过平台运行项目")

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(100))
    done: Mapped[bool] = mapped_column(Boolean, default=False)


def reset_store() -> None:
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)


Base.metadata.create_all(engine)
app = FastAPI()


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=100)


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=100)
    done: bool | None = None


def task_dict(task: Task) -> dict:
    return {"id": task.id, "title": task.title, "done": task.done}


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/tasks", status_code=201)
def create_task(payload: TaskCreate) -> dict:
    with SessionLocal.begin() as session:
        task = Task(title=payload.title, done=False)
        session.add(task)
        session.flush()
        return task_dict(task)


@app.get("/tasks")
def list_tasks(
    done: bool | None = None,
    limit: int = Query(10, ge=1, le=50),
    offset: int = Query(0, ge=0),
) -> dict:
    with SessionLocal() as session:
        statement = select(Task)
        count_statement = select(func.count()).select_from(Task)
        if done is not None:
            statement = statement.where(Task.done.is_(done))
            count_statement = count_statement.where(Task.done.is_(done))
        total = session.scalar(count_statement) or 0
        items = session.scalars(statement.order_by(Task.id).offset(offset).limit(limit)).all()
        return {"items": [task_dict(task) for task in items], "total": total}


@app.get("/tasks/{task_id}")
def get_task(task_id: int) -> dict:
    with SessionLocal() as session:
        task = session.get(Task, task_id)
        if task is None:
            raise HTTPException(status_code=404, detail="task not found")
        return task_dict(task)


@app.patch("/tasks/{task_id}")
def update_task(task_id: int, payload: TaskUpdate) -> dict:
    with SessionLocal.begin() as session:
        task = session.get(Task, task_id)
        if task is None:
            raise HTTPException(status_code=404, detail="task not found")
        changes = payload.model_dump(exclude_unset=True)
        if "title" in changes:
            task.title = changes["title"]
        if "done" in changes:
            task.done = changes["done"]
        return task_dict(task)


@app.delete("/tasks/{task_id}", status_code=204)
def delete_task(task_id: int) -> None:
    with SessionLocal.begin() as session:
        task = session.get(Task, task_id)
        if task is None:
            raise HTTPException(status_code=404, detail="task not found")
        session.delete(task)
`;

const referenceTests = `from fastapi.testclient import TestClient
from app import app, reset_store

client = TestClient(app)


def setup_function():
    reset_store()


def test_health():
    assert client.get("/health").json() == {"status": "ok"}


def test_create_and_read():
    created = client.post("/tasks", json={"title": "Read"}).json()
    assert client.get(f"/tasks/{created['id']}").json()["title"] == "Read"
`;

export const pythonTaskApiProjectServer: PythonProjectDefinition = {
  ...pythonTaskApiProject,
  acceptance,
  acceptanceCriteria,
  database: true,
  referenceFiles: {
    'app.py': referenceApp,
    'test_app.py': referenceTests,
    'README.md': pythonTaskApiProject.files['README.md'],
  },
};

export const PYTHON_PROJECTS: Record<string, PythonProjectDefinition> = {
  [pythonTaskApiProject.key]: pythonTaskApiProjectServer,
  ...PYTHON_MINI_PROJECTS,
};

const MAX_FILE_BYTES = 200_000;

/** 把公开 starter 与用户文件合并；只允许 allowlist，验收测试强制使用服务端版本。 */
export function buildProjectFiles(projectKey: string, incoming: Record<string, string>): {
  project: PythonProjectDefinition;
  files: Record<string, string>;
} {
  const project = PYTHON_PROJECTS[projectKey];
  if (!project) throw new Error('未知项目');
  const files: Record<string, string> = { ...project.files };
  for (const [name, content] of Object.entries(incoming)) {
    const safe = sanitizePythonPath(name);
    if (!project.allowedFiles.includes(safe)) throw new Error(`项目不允许文件: ${safe}`);
    if (safe === project.acceptancePath) throw new Error('验收测试由服务端提供');
    if (typeof content !== 'string') throw new Error(`文件内容必须是字符串: ${safe}`);
    if (Buffer.byteLength(content, 'utf-8') > MAX_FILE_BYTES) throw new Error(`文件过大: ${safe}`);
    files[safe] = content;
  }
  if (!files[project.entry]) throw new Error(`缺少入口文件: ${project.entry}`);
  files[project.acceptancePath] = project.acceptance;
  return { project, files };
}

export function buildProjectReview(
  files: Record<string, string>,
  project?: PythonProjectDefinition,
): ProjectCodeReview {
  const issues: ProjectCodeReview['issues'] = [];
  const entry = project?.entry ?? 'app.py';
  const code = files[entry] ?? '';
  const testFile = Object.keys(files)
    .filter((name) => /^test_.*\.py$/.test(name))
    .sort()[0] ?? 'test_app.py';
  const tests = files[testFile] ?? '';
  const readme = files['README.md'] ?? '';
  const add = (severity: ProjectCodeReview['issues'][number]['severity'], file: string, message: string) => {
    issues.push({ severity, file, message });
  };

  if (project?.key === 'python-cli-expense') {
    if (!/def main\s*\(/.test(code)) add('high', entry, '缺少 main() 命令行入口');
    if (!/argparse|sys\.argv/.test(code)) add('medium', entry, '未处理命令行参数');
  } else {
    if (!/FastAPI\s*\(/.test(code)) add('high', entry, '未创建 FastAPI 应用实例');
    if (!/HTTPException\s*\(/.test(code)) add('medium', entry, '缺少 HTTPException 错误处理（如 404/409）');
  }
  if (project?.database === true || (project === undefined && entry === 'app.py')) {
    if (/DATABASE_URL\s*=\s*["'][^"']*(?:postgresql|sqlite)/i.test(code)) {
      add('high', entry, '数据库连接串被硬编码，应该从环境变量读取');
    }
    if (!/os\.environ\.get\(\s*["']DATABASE_URL/.test(code)) {
      add('high', entry, '未通过 os.environ.get("DATABASE_URL") 读取连接串');
    }
  }
  if (/password\s*=\s*["'][^"']+["']/i.test(code)) add('high', entry, '疑似硬编码密码，不能提交到项目文件');
  const testCount = (tests.match(/^\s*def test_/gm) ?? []).length;
  if (testCount < 2) add('medium', testFile, `自有测试只有 ${testCount} 个，建议至少 2 个覆盖核心路径`);
  if (readme.trim().length < 80) add('low', 'README.md', '项目说明过短，建议补充运行方式与接口说明');

  const penalty = { high: 20, medium: 8, low: 3 } as const;
  const score = Math.max(0, 100 - issues.reduce((sum, issue) => sum + penalty[issue.severity], 0));
  return { score, issues };
}

export function pythonProjectFilesHash(files: Record<string, string>): string {
  const hash = crypto.createHash('sha256');
  for (const name of Object.keys(files).sort()) {
    hash.update(name);
    hash.update('\0');
    hash.update(files[name]);
    hash.update('\0');
  }
  return hash.digest('hex');
}

export function buildProjectReport(
  project: PythonProjectDefinition,
  result: RunResult,
  files?: Record<string, string>,
): ProjectAcceptanceReport {  // 只读取服务端注入的验收文件，避免用户 test_app.py 里的同名测试覆盖验收结果。
  const tests = new Map(
    (result.tests ?? [])
      .filter((test) => test.file === project.acceptancePath)
      .map((test) => [test.name, test]),
  );
  const criteria = project.acceptanceCriteria.map((criterion) => {
    const test = tests.get(criterion.name);
    return {
      ...criterion,
      status: test?.status === 'passed' ? ('passed' as const) : ('failed' as const),
      duration: test?.duration,
    };
  });
  const passed = criteria.filter((criterion) => criterion.status === 'passed').length;
  const failed = criteria.length - passed;
  const durationMs = criteria.reduce((sum, criterion) => sum + (criterion.duration ?? 0), 0);
  return {
    projectKey: project.key,
    title: project.title,
    status: result.success && failed === 0 ? 'passed' : 'failed',
    passed,
    failed,
    total: criteria.length,
    generatedAt: Date.now(),
    durationMs: durationMs || undefined,
    database: project.database === true,
    environment: [
      'Python 3.13',
      'pytest 8.4',
      ...(project.database ? ['PostgreSQL 16 隔离库'] : []),
    ],
    criteria,
    review: files ? buildProjectReview(files, project) : undefined,
  };
}

export async function runProject(
  projectKey: string,
  incoming: Record<string, string>,
  signal?: AbortSignal,
): Promise<RunResult> {
  const { project, files } = buildProjectFiles(projectKey, incoming);
  let result: RunResult;
  if (!project.database) {
    result = await runPythonFiles(files, { entry: project.entry, signal });
  } else {
    try {
      const database = await ensureProjectDatabase(project.key);
      result = await runPythonFiles(files, {
        entry: project.entry,
        signal,
        network: PROJECT_DB_NETWORK,
        env: { DATABASE_URL: database.runnerUrl },
      });
    } catch (error) {
      result = {
        success: false,
        output: projectDatabaseError(error),
        passed: 0,
        failed: 1,
        tests: [],
      };
    }
  }
  return { ...result, report: buildProjectReport(project, result, files) };
}

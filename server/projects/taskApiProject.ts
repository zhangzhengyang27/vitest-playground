/**
 * Python Capstone 项目定义（服务端私有部分）。
 *
 * 公开 starter 在 src/content/projects；本文件额外保存验收测试与参考实现，
 * 客户端请求只能提交 allowlist 里的文件，验收测试服务端强制覆盖。
 */
import { pythonTaskApiProject, type PythonProjectTemplate } from '../../src/content/projects/python-task-api';
import { runPythonFiles, sanitizePythonPath } from '../runner/pytestRunner';
import type { RunResult } from '../../src/pages/vitest-learn/types';
import { ensureProjectDatabase, projectDatabaseError, PROJECT_DB_NETWORK } from './database';

export interface PythonProjectDefinition extends PythonProjectTemplate {
  acceptance: string;
  referenceFiles: Record<string, string>;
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
  database: true,
  referenceFiles: {
    'app.py': referenceApp,
    'test_app.py': referenceTests,
    'README.md': pythonTaskApiProject.files['README.md'],
  },
};

export const PYTHON_PROJECTS: Record<string, PythonProjectDefinition> = {
  [pythonTaskApiProject.key]: pythonTaskApiProjectServer,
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

export async function runProject(
  projectKey: string,
  incoming: Record<string, string>,
  signal?: AbortSignal,
): Promise<RunResult> {
  const { project, files } = buildProjectFiles(projectKey, incoming);
  if (!project.database) {
    return runPythonFiles(files, { entry: project.entry, signal });
  }

  let database;
  try {
    database = await ensureProjectDatabase(project.key);
  } catch (error) {
    return {
      success: false,
      output: projectDatabaseError(error),
      passed: 0,
      failed: 1,
      tests: [],
    };
  }

  return runPythonFiles(files, {
    entry: project.entry,
    signal,
    network: PROJECT_DB_NETWORK,
    env: { DATABASE_URL: database.runnerUrl },
  });
}

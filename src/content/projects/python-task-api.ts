/**
 * Python Capstone 项目模板（公开部分）。
 *
 * 只包含 starter 文件与项目说明；验收测试和参考实现放在 server/projects，
 * 不会进入客户端 bundle。starter 使用 SQLAlchemy + PostgreSQL，数据库连接
 * 由平台在运行时注入。
 */
export interface PythonProjectTemplate {
  key: string;
  title: string;
  description: string;
  entry: string;
  acceptancePath: string;
  files: Record<string, string>;
  allowedFiles: string[];
}

const appStarter = `import os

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
    """验收测试用：重建任务表。"""
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)


Base.metadata.create_all(engine)
app = FastAPI()


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=100)


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=100)
    done: bool | None = None


# TODO: GET /health
# TODO: POST /tasks、GET /tasks、GET /tasks/{id}
# TODO: PATCH /tasks/{id}、DELETE /tasks/{id}
`;

const testStarter = `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_health():
    # TODO: 完成 /health 后把 404 改成 200
    assert client.get("/health").status_code == 404
`;

const readme = `# 任务管理 API（Capstone）

目标：完成一个连接 PostgreSQL 的任务管理 REST API，并通过服务端验收测试。

## 接口

- GET /health
- GET /tasks?done=true&limit=10&offset=0
- POST /tasks
- GET /tasks/{id}
- PATCH /tasks/{id}
- DELETE /tasks/{id}

## 验收要求

- 创建任务返回 201，非法标题返回 422
- 列表支持 done 过滤和 limit/offset 分页
- 不存在的任务返回 404
- PATCH 只更新请求中出现的字段
- DELETE 成功返回 204
- 至少 8 个 pytest 用例覆盖成功和失败路径

## 运行

平台会在运行前为该 Capstone 创建独立的 PostgreSQL database 与账号，
只通过容器环境变量注入 \`DATABASE_URL\`，不要把连接串写进代码。
\`reset_store()\` 会重建任务表，验收测试每个用例前自动调用。
`;

export const pythonTaskApiProject: PythonProjectTemplate = {
  key: 'python-task-api',
  title: 'Capstone：任务管理 API',
  description: '在文件树里编辑 app.py 和 test_app.py，运行服务端验收，完成一个带 CRUD、校验和错误处理的任务 API。',
  entry: 'app.py',
  acceptancePath: 'test_acceptance.py',
  files: {
    'app.py': appStarter,
    'test_app.py': testStarter,
    'README.md': readme,
  },
  allowedFiles: ['app.py', 'test_app.py', 'README.md'],
};

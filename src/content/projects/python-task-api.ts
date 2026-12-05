/**
 * Python Capstone 项目模板（公开部分）。
 *
 * 只包含 starter 文件与项目说明；验收测试和参考实现放在 server/projects，
 * 不会进入客户端 bundle。当前 MVP 使用内存仓库，真实 PostgreSQL 接入后
 * 会替换 app.py 中的仓库实现。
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

const appStarter = `from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, Field

app = FastAPI()


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=100)


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=100)
    done: bool | None = None


TASKS: dict[int, dict] = {}
NEXT_ID = 1


def reset_store() -> None:
    global NEXT_ID
    TASKS.clear()
    NEXT_ID = 1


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

目标：完成一个可验收的任务管理 REST API，并通过服务端验收测试。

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

当前工作区使用内存仓库，方便快速验收；生产版本应把 TASKS 替换为
SQLAlchemy/PostgreSQL 仓库，并使用独立测试 database。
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

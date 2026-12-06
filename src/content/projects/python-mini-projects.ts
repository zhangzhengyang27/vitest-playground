/**
 * Python 全栈轨道 - Phase 5 三个项目模板（公开 starter）。
 *
 * 验收测试与参考实现只在 server/projects/pythonMiniProjects.ts。
 * 这些项目不依赖外部数据库，直接复用 pytest 容器；Capstone 任务 API
 * 仍单独使用 PostgreSQL 隔离库。
 */
import type { PythonProjectTemplate } from './python-task-api';

const cliStarter = `from __future__ import annotations

import argparse
import csv
from pathlib import Path


def add_expense(
    expenses: list[dict],
    amount: int,
    category: str,
    note: str = "",
    date: str = "2026-12-06",
) -> dict:
    # TODO: amount <= 0 抛 ValueError；追加记录并返回
    pass


def monthly_total(expenses: list[dict], month: str) -> int:
    # TODO: 汇总 date 以 month 开头的金额
    pass


def category_summary(expenses: list[dict], month: str) -> dict[str, int]:
    # TODO: 按 category 汇总指定月份
    pass


def export_csv(expenses: list[dict], path: Path) -> None:
    # TODO: 写出 id,date,amount,category,note
    pass


def main(argv: list[str] | None = None) -> int:
    # TODO: add / summary 两个子命令
    return 0
`;

const cliTestStarter = `from expense import add_expense, category_summary, monthly_total


def test_add_expense():
    # TODO: 完成实现后把 assert False 改成真实断言
    assert False
`;

const cliReadme = `# CLI 记账工具

目标：完成一个可在终端运行的记账工具，并通过服务端验收测试。

## 功能

- \`add\`：新增一笔支出，金额必须为正数
- \`summary\`：按月份汇总总额与分类
- \`export_csv\`：导出 CSV

## 运行

\`\`\`bash
python expense.py add --amount 20 --category food
python expense.py summary --month 2026-12
\`\`\`

## 验收要求

- 金额 <= 0 抛 ValueError
- 月度总额与分类汇总正确
- CSV 包含表头和全部记录
- CLI 子命令可以运行
`;

const libraryStarter = `from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI()
books: dict[int, dict] = {}
next_id = 1


def reset_store() -> None:
    global next_id
    books.clear()
    next_id = 1


class BookCreate(BaseModel):
    title: str = Field(min_length=1)
    author: str = Field(min_length=1)


class BorrowRequest(BaseModel):
    reader: str = Field(min_length=1)


# TODO: GET /health
# TODO: POST /books、GET /books、GET /books/{id}
# TODO: POST /books/{id}/borrow、POST /books/{id}/return、DELETE /books/{id}
`;

const libraryTestStarter = `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_health():
    # TODO: 完成 /health 后把 404 改成 200
    assert client.get("/health").status_code == 404
`;

const libraryReadme = `# 图书借阅 REST API

目标：完成一个支持借书、还书和查询的 REST API，并通过服务端验收测试。

## 接口

- GET /health
- GET /books?available=true
- POST /books
- GET /books/{id}
- POST /books/{id}/borrow
- POST /books/{id}/return
- DELETE /books/{id}

## 验收要求

- 新书默认 available=true
- 已借出的书再次借阅返回 409
- 不存在的书返回 404
- 非法标题/作者返回 422
- 至少 2 个自有测试
`;

const boardStarter = `from pathlib import Path

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field

app = FastAPI()
tasks: dict[int, dict] = {}
next_id = 1


def reset_store() -> None:
    global next_id
    tasks.clear()
    next_id = 1


class TaskCreate(BaseModel):
    title: str = Field(min_length=1)


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1)
    done: bool | None = None


# TODO: GET / 返回 static/index.html
# TODO: GET /api/health、GET /api/tasks、POST /api/tasks
# TODO: PATCH /api/tasks/{id}、DELETE /api/tasks/{id}
`;

const boardHtml = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Task Board</title>
  </head>
  <body>
    <main>
      <h1>Task Board</h1>
      <form id="create">
        <input name="title" placeholder="New task" />
        <button>Add</button>
      </form>
      <ul id="tasks"></ul>
    </main>
    <script>
      async function refresh() {
        const response = await fetch('/api/tasks');
        const data = await response.json();
        document.querySelector('#tasks').innerHTML = data.items
          .map((task) => '<li>' + task.title + '</li>')
          .join('');
      }
      document.querySelector('#create').addEventListener('submit', async (event) => {
        event.preventDefault();
        const title = new FormData(event.target).get('title');
        await fetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title }),
        });
        event.target.reset();
        refresh();
      });
      refresh();
    </script>
  </body>
</html>
`;

const boardTestStarter = `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_home_page():
    # TODO: 完成页面后把 404 改成 200
    assert client.get("/").status_code == 404
`;

const boardReadme = `# 全栈任务板

目标：完成一个 FastAPI + 原生 HTML/JS 的全栈任务板，并通过服务端验收测试。

## 接口

- GET /：返回任务板页面
- GET /api/health
- GET /api/tasks?done=false
- POST /api/tasks
- PATCH /api/tasks/{id}
- DELETE /api/tasks/{id}

## 验收要求

- 首页包含 Task Board 标题
- 空标题返回 422
- 列表支持 done 过滤
- 更新、删除与 404 行为正确
- 至少 2 个自有测试
`;

export const pythonCliExpenseProject: PythonProjectTemplate = {
  key: 'python-cli-expense',
  title: 'CLI 记账工具',
  description: '用 argparse + CSV 做一个可在终端运行的记账工具，练习函数拆分、参数校验与文件导出。',
  entry: 'expense.py',
  acceptancePath: 'test_acceptance.py',
  files: {
    'expense.py': cliStarter,
    'test_expense.py': cliTestStarter,
    'README.md': cliReadme,
  },
  allowedFiles: ['expense.py', 'test_expense.py', 'README.md'],
};

export const pythonRestLibraryProject: PythonProjectTemplate = {
  key: 'python-rest-library',
  title: '图书借阅 REST API',
  description: '用 FastAPI 做一个支持图书创建、筛选、借阅、归还与删除的 REST API，重点练习资源状态与错误码。',
  entry: 'app.py',
  acceptancePath: 'test_acceptance.py',
  files: {
    'app.py': libraryStarter,
    'test_app.py': libraryTestStarter,
    'README.md': libraryReadme,
  },
  allowedFiles: ['app.py', 'test_app.py', 'README.md'],
};

export const pythonFullstackBoardProject: PythonProjectTemplate = {
  key: 'python-fullstack-board',
  title: '全栈任务板',
  description: '用 FastAPI + 原生 HTML/JS 做一个可创建、筛选、更新和删除任务的全栈任务板，打通前后端契约。',
  entry: 'app.py',
  acceptancePath: 'test_acceptance.py',
  files: {
    'app.py': boardStarter,
    'static/index.html': boardHtml,
    'test_app.py': boardTestStarter,
    'README.md': boardReadme,
  },
  allowedFiles: ['app.py', 'static/index.html', 'test_app.py', 'README.md'],
};

export const pythonMiniProjectTemplates = [
  pythonCliExpenseProject,
  pythonRestLibraryProject,
  pythonFullstackBoardProject,
];

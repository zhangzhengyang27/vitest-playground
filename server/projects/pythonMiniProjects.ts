/**
 * Phase 5 三个无外部数据库的 Python 项目：CLI 记账、图书借阅 API、全栈任务板。
 *
 * 公开 starter 在 src/content/projects/python-mini-projects.ts；本文件保存
 * 隐藏验收与参考实现。项目运行仍复用一次性 pytest 容器，不注入数据库网络。
 */
import type { PythonProjectDefinition } from './taskApiProject';
import {
  pythonCliExpenseProject,
  pythonFullstackBoardProject,
  pythonRestLibraryProject,
} from '../../src/content/projects/python-mini-projects';

const cliReferenceTests = `from expense import add_expense, monthly_total


def test_add_expense_reference():
    expenses: list[dict] = []
    add_expense(expenses, 20, "food")
    assert len(expenses) == 1


def test_monthly_total_reference():
    expenses: list[dict] = []
    add_expense(expenses, 20, "food", date="2026-12-01")
    assert monthly_total(expenses, "2026-12") == 20
`;

const libraryReferenceTests = `from fastapi.testclient import TestClient
from app import app, reset_store

client = TestClient(app)


def test_health_reference():
    reset_store()
    assert client.get("/health").status_code == 200


def test_create_reference():
    reset_store()
    assert client.post("/books", json={"title": "A", "author": "X"}).status_code == 201
`;

const boardReferenceTests = `from fastapi.testclient import TestClient
from app import app, reset_store

client = TestClient(app)


def test_home_reference():
    assert client.get("/").status_code == 200


def test_create_reference():
    reset_store()
    assert client.post("/api/tasks", json={"title": "A"}).status_code == 201
`;

const cliAcceptance = `import pytest
from expense import add_expense, category_summary, export_csv, main, monthly_total


def test_add_expense():
    expenses: list[dict] = []
    item = add_expense(expenses, 20, "food", "lunch", "2026-12-01")
    assert item == {"id": 1, "date": "2026-12-01", "amount": 20, "category": "food", "note": "lunch"}
    assert expenses == [item]


def test_reject_non_positive_amount():
    with pytest.raises(ValueError):
        add_expense([], 0, "food")


def test_monthly_total():
    expenses = [
        add_expense([], 20, "food", date="2026-12-01"),
        add_expense([], 30, "book", date="2026-12-02"),
        add_expense([], 99, "food", date="2027-01-01"),
    ]
    assert monthly_total(expenses, "2026-12") == 50


def test_category_summary():
    expenses = [
        add_expense([], 20, "food", date="2026-12-01"),
        add_expense([], 5, "food", date="2026-12-02"),
        add_expense([], 30, "book", date="2026-12-03"),
    ]
    assert category_summary(expenses, "2026-12") == {"food": 25, "book": 30}


def test_export_csv(tmp_path):
    expenses = [add_expense([], 20, "food", "lunch", "2026-12-01")]
    target = tmp_path / "expenses.csv"
    export_csv(expenses, target)
    lines = target.read_text(encoding="utf-8").splitlines()
    assert lines[0] == "id,date,amount,category,note"
    assert lines[1] == "1,2026-12-01,20,food,lunch"


def test_empty_month():
    assert monthly_total([], "2026-12") == 0


def test_cli_add(capsys):
    assert main(["add", "--amount", "20", "--category", "food"]) == 0
    assert "Added 20 to food" in capsys.readouterr().out


def test_cli_summary(capsys):
    assert main(["summary", "--month", "2026-12"]) == 0
    assert "Total: 0" in capsys.readouterr().out
`;

const cliReference = `from __future__ import annotations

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
    if amount <= 0:
        raise ValueError("amount must be positive")
    item = {
        "id": len(expenses) + 1,
        "date": date,
        "amount": amount,
        "category": category,
        "note": note,
    }
    expenses.append(item)
    return item


def monthly_total(expenses: list[dict], month: str) -> int:
    return sum(item["amount"] for item in expenses if item["date"].startswith(month))


def category_summary(expenses: list[dict], month: str) -> dict[str, int]:
    summary: dict[str, int] = {}
    for item in expenses:
        if item["date"].startswith(month):
            summary[item["category"]] = summary.get(item["category"], 0) + item["amount"]
    return summary


def export_csv(expenses: list[dict], path: Path) -> None:
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=["id", "date", "amount", "category", "note"])
        writer.writeheader()
        writer.writerows(expenses)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser()
    subparsers = parser.add_subparsers(dest="command", required=True)

    add = subparsers.add_parser("add")
    add.add_argument("--amount", type=int, required=True)
    add.add_argument("--category", required=True)
    add.add_argument("--note", default="")
    add.add_argument("--date", default="2026-12-06")

    summary = subparsers.add_parser("summary")
    summary.add_argument("--month", required=True)

    args = parser.parse_args(argv)
    if args.command == "add":
        item = add_expense([], args.amount, args.category, args.note, args.date)
        print(f"Added {item['amount']} to {item['category']}")
    else:
        print(f"Total: {monthly_total([], args.month)}")
    return 0
`;

const libraryAcceptance = `from fastapi.testclient import TestClient
from app import app, reset_store

client = TestClient(app)


def setup_function():
    reset_store()


def test_health():
    assert client.get("/health").status_code == 200
    assert client.get("/health").json() == {"status": "ok"}


def test_create_book():
    response = client.post("/books", json={"title": "Clean Code", "author": "Robert Martin"})
    assert response.status_code == 201
    assert response.json() == {
        "id": 1,
        "title": "Clean Code",
        "author": "Robert Martin",
        "available": True,
        "reader": None,
    }


def test_list_filters_available():
    first = client.post("/books", json={"title": "A", "author": "X"}).json()
    client.post("/books", json={"title": "B", "author": "Y"})
    client.post(f"/books/{first['id']}/borrow", json={"reader": "Ada"})
    response = client.get("/books?available=true")
    assert response.status_code == 200
    assert [book["title"] for book in response.json()["items"]] == ["B"]


def test_missing_book_is_404():
    assert client.get("/books/999").status_code == 404


def test_borrow_book():
    book = client.post("/books", json={"title": "A", "author": "X"}).json()
    response = client.post(f"/books/{book['id']}/borrow", json={"reader": "Ada"})
    assert response.status_code == 200
    assert response.json()["available"] is False
    assert response.json()["reader"] == "Ada"


def test_borrow_conflict_is_409():
    book = client.post("/books", json={"title": "A", "author": "X"}).json()
    client.post(f"/books/{book['id']}/borrow", json={"reader": "Ada"})
    assert client.post(f"/books/{book['id']}/borrow", json={"reader": "Lin"}).status_code == 409


def test_return_book():
    book = client.post("/books", json={"title": "A", "author": "X"}).json()
    client.post(f"/books/{book['id']}/borrow", json={"reader": "Ada"})
    response = client.post(f"/books/{book['id']}/return")
    assert response.status_code == 200
    assert response.json()["available"] is True
    assert response.json()["reader"] is None


def test_delete_book():
    book = client.post("/books", json={"title": "A", "author": "X"}).json()
    assert client.delete(f"/books/{book['id']}").status_code == 204
    assert client.get(f"/books/{book['id']}").status_code == 404
`;

const libraryReference = `from fastapi import FastAPI, HTTPException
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


def get_book(book_id: int) -> dict:
    book = books.get(book_id)
    if book is None:
        raise HTTPException(status_code=404, detail="book not found")
    return book


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/books")
def list_books(available: bool | None = None) -> dict:
    items = list(books.values())
    if available is not None:
        items = [book for book in items if book["available"] is available]
    return {"items": items, "total": len(items)}


@app.post("/books", status_code=201)
def create_book(payload: BookCreate) -> dict:
    global next_id
    book = {
        "id": next_id,
        "title": payload.title,
        "author": payload.author,
        "available": True,
        "reader": None,
    }
    next_id += 1
    books[book["id"]] = book
    return book


@app.get("/books/{book_id}")
def read_book(book_id: int) -> dict:
    return get_book(book_id)


@app.post("/books/{book_id}/borrow")
def borrow_book(book_id: int, payload: BorrowRequest) -> dict:
    book = get_book(book_id)
    if not book["available"]:
        raise HTTPException(status_code=409, detail="book already borrowed")
    book["available"] = False
    book["reader"] = payload.reader
    return book


@app.post("/books/{book_id}/return")
def return_book(book_id: int) -> dict:
    book = get_book(book_id)
    book["available"] = True
    book["reader"] = None
    return book


@app.delete("/books/{book_id}", status_code=204)
def delete_book(book_id: int) -> None:
    get_book(book_id)
    del books[book_id]
`;

const boardAcceptance = `from fastapi.testclient import TestClient
from app import app, reset_store

client = TestClient(app)


def setup_function():
    reset_store()


def test_home_page():
    response = client.get("/")
    assert response.status_code == 200
    assert "Task Board" in response.text


def test_health():
    assert client.get("/api/health").json() == {"status": "ok"}


def test_create_task():
    response = client.post("/api/tasks", json={"title": "Write docs"})
    assert response.status_code == 201
    assert response.json()["title"] == "Write docs"
    assert response.json()["done"] is False


def test_empty_title_is_422():
    assert client.post("/api/tasks", json={"title": ""}).status_code == 422


def test_filter_done():
    first = client.post("/api/tasks", json={"title": "A"}).json()
    client.post("/api/tasks", json={"title": "B"})
    client.patch(f"/api/tasks/{first['id']}", json={"done": True})
    response = client.get("/api/tasks?done=true")
    assert [task["title"] for task in response.json()["items"]] == ["A"]


def test_update_task():
    task = client.post("/api/tasks", json={"title": "Old"}).json()
    response = client.patch(f"/api/tasks/{task['id']}", json={"title": "New", "done": True})
    assert response.status_code == 200
    assert response.json()["title"] == "New"
    assert response.json()["done"] is True


def test_delete_task():
    task = client.post("/api/tasks", json={"title": "Delete"}).json()
    assert client.delete(f"/api/tasks/{task['id']}").status_code == 204
    assert client.get(f"/api/tasks/{task['id']}").status_code == 404


def test_missing_task_is_404():
    assert client.get("/api/tasks/999").status_code == 404
`;

const boardReference = `from pathlib import Path

from fastapi import FastAPI, HTTPException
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


def get_task(task_id: int) -> dict:
    task = tasks.get(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="task not found")
    return task


@app.get("/", response_class=HTMLResponse)
def home() -> str:
    return (Path(__file__).parent / "static/index.html").read_text(encoding="utf-8")


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/api/tasks")
def list_tasks(done: bool | None = None) -> dict:
    items = list(tasks.values())
    if done is not None:
        items = [task for task in items if task["done"] is done]
    return {"items": items, "total": len(items)}


@app.post("/api/tasks", status_code=201)
def create_task(payload: TaskCreate) -> dict:
    global next_id
    task = {"id": next_id, "title": payload.title, "done": False}
    next_id += 1
    tasks[task["id"]] = task
    return task


@app.get("/api/tasks/{task_id}")
def read_task(task_id: int) -> dict:
    return get_task(task_id)


@app.patch("/api/tasks/{task_id}")
def update_task(task_id: int, payload: TaskUpdate) -> dict:
    task = get_task(task_id)
    changes = payload.model_dump(exclude_unset=True)
    task.update(changes)
    return task


@app.delete("/api/tasks/{task_id}", status_code=204)
def delete_task(task_id: int) -> None:
    get_task(task_id)
    del tasks[task_id]
`;

export const PYTHON_MINI_PROJECTS: Record<string, PythonProjectDefinition> = {
  [pythonCliExpenseProject.key]: {
    ...pythonCliExpenseProject,
    acceptance: cliAcceptance,
    referenceFiles: {
      'expense.py': cliReference,
      'test_expense.py': cliReferenceTests,
      'README.md': pythonCliExpenseProject.files['README.md'],
    },
    acceptanceCriteria: [
      { name: 'test_add_expense', label: '新增支出返回完整记录并写入列表' },
      { name: 'test_reject_non_positive_amount', label: '金额 <= 0 抛 ValueError' },
      { name: 'test_monthly_total', label: '按月份汇总金额' },
      { name: 'test_category_summary', label: '按分类汇总指定月份' },
      { name: 'test_export_csv', label: 'CSV 表头与记录正确' },
      { name: 'test_empty_month', label: '空月份总额为 0' },
      { name: 'test_cli_add', label: 'add 子命令可运行' },
      { name: 'test_cli_summary', label: 'summary 子命令可运行' },
    ],
  },
  [pythonRestLibraryProject.key]: {
    ...pythonRestLibraryProject,
    acceptance: libraryAcceptance,
    referenceFiles: {
      'app.py': libraryReference,
      'test_app.py': libraryReferenceTests,
      'README.md': pythonRestLibraryProject.files['README.md'],
    },
    acceptanceCriteria: [
      { name: 'test_health', label: 'GET /health 返回 ok' },
      { name: 'test_create_book', label: '创建图书返回 201 与默认 available' },
      { name: 'test_list_filters_available', label: '列表支持 available 过滤' },
      { name: 'test_missing_book_is_404', label: '不存在的图书返回 404' },
      { name: 'test_borrow_book', label: '借书后 available=false 并记录读者' },
      { name: 'test_borrow_conflict_is_409', label: '重复借阅返回 409' },
      { name: 'test_return_book', label: '还书后恢复 available' },
      { name: 'test_delete_book', label: '删除返回 204 且随后查询 404' },
    ],
  },
  [pythonFullstackBoardProject.key]: {
    ...pythonFullstackBoardProject,
    acceptance: boardAcceptance,
    referenceFiles: {
      'app.py': boardReference,
      'static/index.html': pythonFullstackBoardProject.files['static/index.html'],
      'test_app.py': boardReferenceTests,
      'README.md': pythonFullstackBoardProject.files['README.md'],
    },
    acceptanceCriteria: [
      { name: 'test_home_page', label: 'GET / 返回 Task Board 页面' },
      { name: 'test_health', label: 'GET /api/health 返回 ok' },
      { name: 'test_create_task', label: '创建任务返回 201' },
      { name: 'test_empty_title_is_422', label: '空标题返回 422' },
      { name: 'test_filter_done', label: '列表支持 done 过滤' },
      { name: 'test_update_task', label: 'PATCH 更新标题与完成状态' },
      { name: 'test_delete_task', label: '删除返回 204，随后查询 404' },
      { name: 'test_missing_task_is_404', label: '不存在的任务返回 404' },
    ],
  },
};

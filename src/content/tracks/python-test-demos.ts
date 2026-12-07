/**
 * Python 测试专项「运行示例」。
 *
 * 这些脚本在一次性 Python 容器里执行，可以 import 课时 extraFiles 里的
 * 被测模块；它们不写断言，只把真实行为打印出来，让学习者在写 pytest
 * 之前先看见输入与输出。
 */
export const pythonTestDemos: Record<string, string> = {
  'pytest-first-test': `
from calculator import add, subtract

print("add(2, 3) =", add(2, 3))
print("subtract(7, 4) =", subtract(7, 4))
print("add(-2, 2) =", add(-2, 2))
`,
  'pytest-exceptions': `
from validators import parse_age

print("parse_age('18') =", parse_age("18"))
for raw in ("-1", "abc"):
    try:
        parse_age(raw)
    except ValueError as error:
        print("parse_age(" + repr(raw) + ") 抛出 ValueError:", error)
`,
  'pytest-fixtures': `
from orders import total

cart = [
    {"price": 10.0, "qty": 2},
    {"price": 5.0, "qty": 2},
]
print("购物车总价 =", total(cart))
print("空购物车总价 =", total([]))
`,
  'pytest-parametrize': `
from text import slugify

for raw in ("Hello World", "  Python 3.13  ", "already-slug", "!!!"):
    print(repr(raw), "->", repr(slugify(raw)))
`,
  'pytest-mock': `
import pricing
from pricing import quote

pricing.fetch_rate = lambda: 2.0
print("替换 fetch_rate 后 quote(10) =", quote(10))
pricing.fetch_rate = lambda: 1.5
print("替换 fetch_rate 后 quote(20) =", quote(20))
`,
  'api-testclient': `
from fastapi.testclient import TestClient
from app import app

client = TestClient(app)
health = client.get("/health")
print("GET /health ->", health.status_code, health.json())
created = client.post("/tasks", json={"title": "写测试"})
print("POST /tasks ->", created.status_code, created.json())
print("GET /tasks/9999 ->", client.get("/tasks/9999").status_code)
`,

  'parametrize-slug': `
from slugify import slugify

for text in ("Hello World", "A  B", " Python! ", "Python 3.13"):
    print(repr(text), "->", repr(slugify(text)))
`,
  'fixture-factory': `
from build_user import build_user

print("默认角色：", build_user("Ada"))
print("管理员：", build_user("Lin", "admin"))
`,
  'fixture-yield-cleanup': `
from store import add_item

items = []
print("初始列表：", items)
print("add_item 返回：", add_item(items, "book"))
print("调用后的列表：", items)
items.clear()
print("清理后：", items)
`,
  'monkeypatch-env': `
import os
from settings import current_mode

os.environ.pop("APP_MODE", None)
print("未设置 APP_MODE：", current_mode())
os.environ["APP_MODE"] = "prod"
print("设置 APP_MODE=prod：", current_mode())
`,
  'capsys-output': `
from report import print_summary

print_summary("Tests", 3)
print_summary("Bugs", 0)
`,
  'raises-match': `
from validation import parse_positive

print("parse_positive('2') =", parse_positive("2"))
for raw in ("0", "-3"):
    try:
        parse_positive(raw)
    except ValueError as error:
        print("parse_positive(" + repr(raw) + ") 抛出:", error)
`,
  'approx-average': `
from stats import average

print("average([0.1, 0.2, 0.3]) =", average([0.1, 0.2, 0.3]))
print("0.1 + 0.2 =", 0.1 + 0.2)
print("直接比较 0.1 + 0.2 == 0.3：", 0.1 + 0.2 == 0.3)
`,
  'tmp-path-note': `
import tempfile
from pathlib import Path
from notes import read_note, save_note

with tempfile.TemporaryDirectory() as directory:
    target = Path(directory) / "note.txt"
    save_note(target, "hello")
    print("保存后读取：", read_note(target))
    save_note(target, "你好")
    print("UTF-8 中文读取：", read_note(target))
`,
  'parametrize-ids': `
from scores import classify

for score in (59, 60, 0, 100):
    print("classify(" + str(score) + ") =", classify(score))
`,
  'test-class-cart': `
from cart import Cart

cart = Cart()
print("新购物车总数：", cart.total())
cart.add("book").add("pen")
print("添加两件后：", cart.total())
print("add 返回自身：", cart.add("note") is cart)
`,
};

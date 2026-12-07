/**
 * Python 全栈轨道 - 课程数据。
 *
 * 30 节就业核心按四个模块组织：Python 基础 8 节、pytest 6 节、
 * FastAPI 与数据 8 节、工程化与 Capstone 8 节；Phase 5 另加 20 节
 * 进阶选修（Python 工程进阶 10 + FastAPI 进阶 10）。
 * 每节课都包含 starter、可见测试、隐藏测试与参考答案；答案只在服务端保留。
 */
import type { Chapter, Lesson } from '../../pages/vitest-learn/types';
import { pythonAdvanced, pythonFastapiAdvanced } from './python-advanced.ts';
import { pythonPytestAdvanced } from './python-pytest-advanced.ts';
import { pythonTestDemos } from './python-test-demos.ts';
import { pythonDatabaseAdvanced } from './python-database-advanced.ts';
import { pythonStdlib } from './python-stdlib.ts';
import { pythonDocker } from './python-docker.ts';
import { pythonCi } from './python-ci.ts';

/** Python 课默认使用 pytest 运行时；个别课可以覆盖 entry 或额外文件。 */
const lesson = (value: Lesson): Lesson => ({ runtime: 'pytest', ...value });

export const pythonBasics: Chapter = {
  key: 'python-basics',
  title: 'Python 基础',
  description: '从函数、类型和容器开始，逐步掌握控制流、模块、异常与类。实战课时可先运行代码看输出，再用 pytest 验证结果；测试编写课直接运行 pytest。',
  lessons: [
    lesson({
      key: 'hello-function',
      title: '1.1 第一个 Python 函数',
      description: '编写 greet(name)，返回 Hello, name!。先熟悉 Python 函数、返回值和 pytest 断言。',
      code: `def greet(name: str) -> str:
    # TODO: 返回 "Hello, <name>!"
    pass
`,
      solution: `def greet(name: str) -> str:
    return f"Hello, {name}!"
`,
      grader: `from lesson import greet


def test_greet_returns_message():
    assert greet("Ada") == "Hello, Ada!"


def test_greet_handles_empty_name():
    assert greet("") == "Hello, !"
`,
      hiddenGrader: `from lesson import greet


def test_greet_uses_given_name():
    assert greet("Lin") == "Hello, Lin!"
`,
      tips: [
        'f-string 用 f"..." 开头，变量放进 {} 里。',
        '函数没有显式 return 时会返回 None，断言会失败。',
        '先让第一个断言通过，再处理空字符串这种边界输入。',
      ],
    }),
    lesson({
      key: 'format-price',
      title: '1.2 数字、字符串与格式化',
      description: '把以分为单位的整数格式化为美元价格，练习整数运算与 f-string 精度。',
      code: `def format_price(cents: int) -> str:
    # TODO: 1999 -> "$19.99"，0 -> "$0.00"
    pass
`,
      solution: `def format_price(cents: int) -> str:
    return "$" + f"{cents / 100:.2f}"
`,
      grader: `from lesson import format_price


def test_formats_dollars_and_cents():
    assert format_price(1999) == "$19.99"


def test_formats_zero():
    assert format_price(0) == "$0.00"
`,
      hiddenGrader: `from lesson import format_price


def test_formats_small_amount():
    assert format_price(5) == "$0.05"


def test_formats_large_amount():
    assert format_price(123456) == "$1234.56"
`,
      tips: [
        '除以 100 得到元；`:.2f` 表示保留两位小数。',
        '美元符号可以直接拼在字符串前面，避免和 f-string 的占位符混淆。',
        '整数除法会丢掉小数，这里要先做浮点除法。',
      ],
    }),
    lesson({
      key: 'unique-words',
      title: '1.3 list、set 与排序',
      description: '把一句话拆成小写单词并去重，返回按字母排序的列表，练习 split、set 与 sorted。',
      code: `def unique_words(text: str) -> list[str]:
    # TODO: 返回去重并排序的小写单词列表
    pass
`,
      solution: `def unique_words(text: str) -> list[str]:
    return sorted(set(text.lower().split()))
`,
      grader: `from lesson import unique_words


def test_unique_words_sorts_and_dedupes():
    assert unique_words("Python pytest python") == ["pytest", "python"]


def test_unique_words_empty_text():
    assert unique_words("") == []
`,
      hiddenGrader: `from lesson import unique_words


def test_unique_words_ignores_case():
    assert unique_words("A a b") == ["a", "b"]


def test_unique_words_handles_punctuation():
    assert unique_words("hello, hello world") == ["hello", "hello,", "world"]
`,
      tips: [
        '`text.lower().split()` 先统一大小写再按空白拆分。',
        '`set(...)` 去重，`sorted(...)` 返回新的有序列表。',
        '本题不处理标点；先严格按空白拆分即可。',
      ],
    }),
    lesson({
      key: 'fizzbuzz',
      title: '1.4 if、for 与 while',
      description: '实现 FizzBuzz，练习条件分支、循环和提前处理边界。',
      code: `def fizzbuzz(limit: int) -> list[str]:
    # TODO: 返回 1..limit 的 FizzBuzz 列表
    # 3 的倍数 -> Fizz，5 的倍数 -> Buzz，15 的倍数 -> FizzBuzz
    pass
`,
      solution: `def fizzbuzz(limit: int) -> list[str]:
    result: list[str] = []
    for number in range(1, limit + 1):
        if number % 15 == 0:
            result.append("FizzBuzz")
        elif number % 3 == 0:
            result.append("Fizz")
        elif number % 5 == 0:
            result.append("Buzz")
        else:
            result.append(str(number))
    return result
`,
      grader: `from lesson import fizzbuzz


def test_returns_first_five():
    assert fizzbuzz(5) == ["1", "2", "Fizz", "4", "Buzz"]


def test_fizzbuzz_at_fifteen():
    assert fizzbuzz(15)[-1] == "FizzBuzz"


def test_empty_limit():
    assert fizzbuzz(0) == []
`,
      hiddenGrader: `from lesson import fizzbuzz


def test_three_is_fizz():
    assert fizzbuzz(3)[-1] == "Fizz"


def test_negative_limit_is_empty():
    assert fizzbuzz(-3) == []
`,
      tips: [
        '先判断 15 的倍数，再判断 3 和 5，否则 FizzBuzz 会被提前匹配成 Fizz。',
        '`range(1, limit + 1)` 才能包含 limit 本身。',
        '结果里的普通数字要转成字符串，保持列表元素类型一致。',
      ],
    }),
    lesson({
      key: 'apply-discount',
      title: '1.5 函数、参数与作用域',
      description: '实现带默认参数的折扣函数，并处理非法输入。理解默认参数、返回值和参数校验。',
      code: `def apply_discount(price: float, percent: float = 10) -> float:
    # TODO: 返回折后价，保留两位小数
    # price < 0 或 percent 不在 0..100 时抛 ValueError
    pass
`,
      solution: `def apply_discount(price: float, percent: float = 10) -> float:
    if price < 0:
        raise ValueError("price must be non-negative")
    if percent < 0 or percent > 100:
        raise ValueError("percent must be between 0 and 100")
    return round(price * (1 - percent / 100), 2)
`,
      grader: `import pytest
from lesson import apply_discount


def test_default_discount_is_ten_percent():
    assert apply_discount(100) == 90.0


def test_custom_discount():
    assert apply_discount(50, 20) == 40.0


def test_negative_price_is_rejected():
    with pytest.raises(ValueError):
        apply_discount(-1)
`,
      hiddenGrader: `import pytest
from lesson import apply_discount


def test_rounds_to_two_places():
    assert apply_discount(19.99, 15) == 16.99


def test_percent_out_of_range_is_rejected():
    with pytest.raises(ValueError):
        apply_discount(100, 101)
`,
      tips: [
        '默认参数只在调用方没有传值时生效，不会改变调用方传入的值。',
        '价格保留两位小数可以用 round(value, 2)。',
        '非法输入用 raise ValueError(...) 明确告诉调用方。',
      ],
    }),
    lesson({
      key: 'module-import',
      title: '1.6 模块、包与 import',
      description: '从服务端提供的 helpers 模块导入 clamp，把分数限制在 0 到 100。练习跨文件导入。',
      code: `from helpers import clamp


def normalize_score(score: int) -> int:
    # TODO: 用 clamp 把分数限制在 0..100
    pass
`,
      solution: `from helpers import clamp


def normalize_score(score: int) -> int:
    return clamp(score, 0, 100)
`,
      extraFiles: {
        'helpers.py': `def clamp(value: int, low: int, high: int) -> int:
    return max(low, min(value, high))
`,
      },
      grader: `from lesson import normalize_score


def test_normal_score_is_unchanged():
    assert normalize_score(85) == 85


def test_score_above_hundred_is_clamped():
    assert normalize_score(120) == 100


def test_negative_score_is_clamped():
    assert normalize_score(-5) == 0
`,
      hiddenGrader: `from lesson import normalize_score


def test_boundary_scores():
    assert normalize_score(0) == 0
    assert normalize_score(100) == 100
`,
      tips: [
        '`from helpers import clamp` 导入的是服务端已经放好的模块，不需要自己创建。',
        '先看 clamp 的参数顺序，再决定传哪三个值。',
        '导入失败通常意味着模块名或函数名拼错了。',
      ],
    }),
    lesson({
      key: 'read-config',
      title: '1.7 异常与文件读写',
      description: '读取 KEY=VALUE 配置文件中的 PORT，处理文件不存在、缺少键和非法数字三类情况。',
      code: `def read_port(path: str) -> int:
    # TODO: 读取 path 中第一个 PORT=...，返回整数端口
    # 文件不存在让 FileNotFoundError 自然抛出；缺少 PORT 或数字非法抛 ValueError
    pass
`,
      solution: `def read_port(path: str) -> int:
    with open(path, encoding="utf-8") as file:
        for line in file:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            if key.strip() == "PORT":
                try:
                    return int(value.strip())
                except ValueError as exc:
                    raise ValueError("PORT must be an integer") from exc
    raise ValueError("PORT is missing")
`,
      extraFiles: {
        'settings.env': `# local configuration
PORT=8000
DEBUG=1
`,
        'broken.env': `PORT=not-a-number
`,
        'commented.env': `# comment
PORT = 5432
`,
      },
      grader: `import pytest
from lesson import read_port


def test_reads_port_from_file():
    assert read_port("settings.env") == 8000


def test_invalid_port_raises_value_error():
    with pytest.raises(ValueError):
        read_port("broken.env")


def test_missing_file_raises_file_not_found():
    with pytest.raises(FileNotFoundError):
        read_port("missing.env")
`,
      hiddenGrader: `from lesson import read_port


def test_ignores_comments_and_spaces():
    assert read_port("commented.env") == 5432
`,
      tips: [
        '用 with open(...) as file 可以确保文件句柄自动关闭。',
        '转换失败时 int() 会抛 ValueError；不要把它吞掉后返回 None。',
        '缺少 PORT 和端口非法是两种不同错误，但都可以用 ValueError 表达。',
      ],
    }),
    lesson({
      key: 'task-dataclass',
      title: '1.8 类、dataclass 与组合',
      description: '用 dataclass 表示任务，实现 complete() 返回新对象，理解值对象与不可变更新。',
      code: `from dataclasses import dataclass


@dataclass
class Task:
    title: str
    done: bool = False

    def complete(self) -> "Task":
        # TODO: 返回一个 done=True 的新 Task，不修改原对象
        pass
`,
      solution: `from dataclasses import dataclass


@dataclass
class Task:
    title: str
    done: bool = False

    def complete(self) -> "Task":
        return Task(self.title, True)
`,
      grader: `from lesson import Task


def test_defaults_to_not_done():
    task = Task("Write docs")
    assert task.title == "Write docs"
    assert task.done is False


def test_complete_returns_new_task():
    task = Task("Write docs")
    completed = task.complete()
    assert completed.done is True
    assert completed.title == "Write docs"


def test_original_is_not_mutated():
    task = Task("Write docs")
    task.complete()
    assert task.done is False
`,
      hiddenGrader: `from lesson import Task


def test_completing_completed_task_stays_done():
    task = Task("Ship", True)
    assert task.complete().done is True
`,
      tips: [
        'dataclass 会根据字段自动生成 __init__，不需要自己写构造函数。',
        '返回 Task(self.title, True) 会创建新对象，原对象保持不变。',
        '如果要修改原对象，可以直接赋值 self.done = True，但本题要求不可变更新。',
      ],
    }),
  ],
};

export const pythonPytest: Chapter = {
  key: 'python-pytest',
  title: 'pytest 测试',
  description: '从第一个测试开始，掌握异常断言、fixture、参数化、mock 和覆盖率。测试课以你写的测试文件为运行入口。',
  lessons: [
    lesson({
      key: 'pytest-first-test',
      title: '2.1 第一个 pytest 测试',
      description: '为现成的 calculator 模块补全测试文件。理解测试文件命名、import 和 assert。',
      entry: 'test_lesson.py',
      code: `from calculator import add


def test_add():
    assert add(2, 3) == 5


def test_subtract():
    # TODO: 导入 subtract，测试 7 - 4 == 3
    assert False
`,
      solution: `from calculator import add, subtract


def test_add():
    assert add(2, 3) == 5


def test_subtract():
    assert subtract(7, 4) == 3


def test_add_negative():
    assert add(-2, 2) == 0
`,
      extraFiles: {
        'calculator.py': `def add(a: int, b: int) -> int:
    return a + b


def subtract(a: int, b: int) -> int:
    return a - b
`,
      },
      hiddenGrader: `from calculator import add, subtract


def test_hidden_add():
    assert add(10, 5) == 15


def test_hidden_subtract():
    assert subtract(0, 4) == -4
`,
      tips: [
        'pytest 默认发现 test_*.py 文件里的 test_* 函数。',
        '先把需要的函数 import 进来，再写断言；一个测试只验证一个行为。',
        '测试文件里不需要写 if __name__ == "__main__"。',
      ],
    }),
    lesson({
      key: 'pytest-exceptions',
      title: '2.2 assert 与异常断言',
      description: '为 parse_age 补齐正常路径和异常路径测试，学会使用 pytest.raises 与 match。',
      entry: 'test_lesson.py',
      code: `import pytest
from validators import parse_age


def test_parse_age():
    assert parse_age("18") == 18


def test_negative_age_is_rejected():
    # TODO: 用 pytest.raises 断言 ValueError
    assert False
`,
      solution: `import pytest
from validators import parse_age


def test_parse_age():
    assert parse_age("18") == 18


def test_negative_age_is_rejected():
    with pytest.raises(ValueError, match="non-negative"):
        parse_age("-1")


def test_non_numeric_is_rejected():
    with pytest.raises(ValueError):
        parse_age("abc")
`,
      extraFiles: {
        'validators.py': `def parse_age(text: str) -> int:
    age = int(text)
    if age < 0:
        raise ValueError("age must be non-negative")
    return age
`,
      },
      hiddenGrader: `import pytest
from validators import parse_age


def test_hidden_zero_is_valid():
    assert parse_age("0") == 0


def test_hidden_negative_raises():
    with pytest.raises(ValueError):
        parse_age("-5")
`,
      tips: [
        'pytest.raises(ValueError) 只有在代码真的抛出异常时才会通过。',
        'match 参数接收正则表达式，可以用来检查错误消息。',
        '异常测试也要覆盖正常路径，避免只测“会报错”。',
      ],
    }),
    lesson({
      key: 'pytest-fixtures',
      title: '2.3 fixture 生命周期',
      description: '用 fixture 复用购物车数据，理解 fixture 的返回值、参数注入和测试隔离。',
      entry: 'test_lesson.py',
      code: `import pytest
from orders import total


@pytest.fixture
def cart():
    # TODO: 返回两个商品，让总价等于 30.0
    return []


def test_cart_total(cart):
    assert total(cart) == 30.0
`,
      solution: `import pytest
from orders import total


@pytest.fixture
def cart():
    return [
        {"price": 10.0, "qty": 2},
        {"price": 5.0, "qty": 2},
    ]


def test_cart_total(cart):
    assert total(cart) == 30.0


def test_cart_is_a_list(cart):
    assert isinstance(cart, list)
`,
      extraFiles: {
        'orders.py': `def total(items: list[dict]) -> float:
    return round(sum(item["price"] * item["qty"] for item in items), 2)
`,
      },
      hiddenGrader: `from orders import total


def test_hidden_rounding():
    assert total([{"price": 0.1, "qty": 3}]) == 0.3


def test_hidden_empty_cart():
    assert total([]) == 0.0
`,
      tips: [
        'fixture 函数名就是测试参数名；pytest 会自动注入返回值。',
        '默认 fixture 每个测试都会重新执行，测试之间不会共享同一份数据。',
        '不要在 fixture 里写断言；把断言留给测试函数。',
      ],
    }),
    lesson({
      key: 'pytest-parametrize',
      title: '2.4 参数化测试',
      description: '用 parametrize 一次覆盖多组 slugify 输入，减少重复测试函数。',
      entry: 'test_lesson.py',
      code: `import pytest
from text import slugify


@pytest.mark.parametrize("raw, expected", [
    ("Hello World", "hello-world"),
])
def test_slugify(raw, expected):
    assert slugify(raw) == expected


def test_more_cases():
    # TODO: 用 parametrize 再覆盖至少两组输入
    assert False
`,
      solution: `import pytest
from text import slugify


@pytest.mark.parametrize("raw, expected", [
    ("Hello World", "hello-world"),
    ("  Python 3.13  ", "python-3-13"),
    ("already-slug", "already-slug"),
])
def test_slugify(raw, expected):
    assert slugify(raw) == expected
`,
      extraFiles: {
        'text.py': `import re


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
`,
      },
      hiddenGrader: `from text import slugify


def test_hidden_multiple_spaces():
    assert slugify("A   B") == "a-b"


def test_hidden_only_symbols():
    assert slugify("!!!") == ""
`,
      tips: [
        'parametrize 的第一个参数是参数名列表，第二个参数是元组列表。',
        '测试函数参数要与 parametrize 的参数名一一对应。',
        '先保留一组基础用例，再逐步加入空格、数字和符号边界。',
      ],
    }),
    lesson({
      key: 'pytest-mock',
      title: '2.5 mock 与 monkeypatch',
      description: '用 monkeypatch 替换真实网络请求，隔离外部依赖，测试 quote 的计算逻辑。',
      entry: 'test_lesson.py',
      code: `from pricing import quote


def test_quote_uses_rate():
    # TODO: 用 monkeypatch 替换 pricing.fetch_rate，返回 2.0
    assert quote(10) == 20.0
`,
      solution: `import pricing
from pricing import quote


def test_quote_uses_rate(monkeypatch):
    monkeypatch.setattr(pricing, "fetch_rate", lambda: 2.0)
    assert quote(10) == 20.0


def test_quote_uses_another_rate(monkeypatch):
    monkeypatch.setattr(pricing, "fetch_rate", lambda: 1.5)
    assert quote(20) == 30.0
`,
      extraFiles: {
        'pricing.py': `def fetch_rate() -> float:
    raise RuntimeError("network access is disabled in tests")


def quote(amount: float) -> float:
    return round(amount * fetch_rate(), 2)
`,
      },
      hiddenGrader: `import pricing


def test_hidden_quote_with_patch(monkeypatch):
    monkeypatch.setattr(pricing, "fetch_rate", lambda: 3.0)
    assert pricing.quote(2) == 6.0
`,
      tips: [
        'monkeypatch.setattr 会在测试结束后自动恢复原属性。',
        '要替换模块里的函数时，先 import 模块，再 setattr(模块, "函数名", 假函数)。',
        '不要在测试里真的发网络请求；用固定的假返回值让测试稳定。',
      ],
    }),
    lesson({
      key: 'coverage-branches',
      title: '2.6 coverage 与测试报告',
      description: '实现三路分支的 classify_number，并用测试覆盖负数和正数分支，观察覆盖率报告。',
      coverage: true,
      code: `def classify_number(value: int) -> str:
    # TODO: 负数 -> "negative"，0 -> "zero"，正数 -> "positive"
    pass
`,
      solution: `def classify_number(value: int) -> str:
    if value < 0:
        return "negative"
    if value == 0:
        return "zero"
    return "positive"
`,
      grader: `from lesson import classify_number


def test_negative():
    assert classify_number(-1) == "negative"


def test_zero():
    assert classify_number(0) == "zero"


def test_positive():
    assert classify_number(1) == "positive"
`,
      hiddenGrader: `from lesson import classify_number


def test_large_negative():
    assert classify_number(-100) == "negative"


def test_large_positive():
    assert classify_number(100) == "positive"
`,
      tips: [
        '三个分支都要被测试命中，覆盖率才会接近 100%。',
        '先写 if 处理负数，再用 if 处理零，最后 return 正数。',
        '覆盖率不是目的；它只是提醒你还有哪些分支没有被执行。',
      ],
    }),
  ],
};

export const pythonFastapi: Chapter = {
  key: 'python-fastapi',
  title: 'FastAPI 与数据',
  description: '从 HTTP 与 JSON 开始，写 GET/POST 接口、Pydantic 校验、错误处理，再用 SQL 与 SQLAlchemy 完成数据读写。',
  lessons: [
    lesson({
      key: 'http-health',
      title: '3.1 HTTP、JSON 与 REST',
      description: '创建第一个 FastAPI 健康检查接口，理解路由、JSON 响应和状态码。',
      entry: 'app.py',
      code: `from fastapi import FastAPI

app = FastAPI()

# TODO: 添加 GET /health，返回 {"status": "ok"}
`,
      solution: `from fastapi import FastAPI

app = FastAPI()


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
`,
      grader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_health_returns_ok():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_health_is_json():
    response = client.get("/health")
    assert response.headers["content-type"].startswith("application/json")
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_unknown_route_is_404():
    assert client.get("/missing").status_code == 404


def test_wrong_method_is_405():
    assert client.post("/health").status_code == 405
`,
      tips: [
        'FastAPI 用 @app.get("/health") 把函数挂到 GET 路由。',
        '返回 dict 时 FastAPI 会自动序列化为 JSON。',
        '200 表示成功，404 表示路由不存在，405 表示方法不允许。',
      ],
    }),
    lesson({
      key: 'http-path-param',
      title: '3.2 第一个 FastAPI 接口',
      description: '实现带路径参数的问候接口，理解 URL 参数如何进入函数。',
      entry: 'app.py',
      code: `from fastapi import FastAPI

app = FastAPI()

# TODO: 添加 GET /greet/{name}，返回 {"message": "Hello, <name>!"}
`,
      solution: `from fastapi import FastAPI

app = FastAPI()


@app.get("/greet/{name}")
def greet(name: str) -> dict[str, str]:
    return {"message": f"Hello, {name}!"}
`,
      grader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_greets_ada():
    response = client.get("/greet/Ada")
    assert response.status_code == 200
    assert response.json() == {"message": "Hello, Ada!"}


def test_greets_another_name():
    assert client.get("/greet/Lin").json()["message"] == "Hello, Lin!"
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_decodes_url_segment():
    response = client.get("/greet/%E4%BD%A0%E5%A5%BD")
    assert response.json()["message"] == "Hello, 你好!"


def test_empty_name_segment_is_404():
    assert client.get("/greet/").status_code == 404
`,
      tips: [
        '路径里的 {name} 会作为关键字参数传给函数。',
        'FastAPI 会做 URL 解码，中文名字也能正确收到。',
        '函数返回 dict 即可，不需要手动构造 JSONResponse。',
      ],
    }),
    lesson({
      key: 'pydantic-model',
      title: '3.3 Pydantic 请求/响应模型',
      description: '用 Pydantic 定义 UserIn / UserOut，让非法年龄自动返回 422，并控制响应字段。',
      entry: 'app.py',
      code: `from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()


class UserIn(BaseModel):
    name: str
    age: int = Field(ge=0)


class UserOut(UserIn):
    id: int


# TODO: POST /users，返回 UserOut(id=1, name=..., age=...)
`,
      solution: `from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()


class UserIn(BaseModel):
    name: str
    age: int = Field(ge=0)


class UserOut(UserIn):
    id: int


@app.post("/users", response_model=UserOut)
def create_user(payload: UserIn) -> UserOut:
    return UserOut(id=1, **payload.model_dump())
`,
      grader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_creates_user():
    response = client.post("/users", json={"name": "Ada", "age": 30})
    assert response.status_code == 200
    assert response.json() == {"id": 1, "name": "Ada", "age": 30}


def test_rejects_negative_age():
    assert client.post("/users", json={"name": "Ada", "age": -1}).status_code == 422


def test_requires_name():
    assert client.post("/users", json={"age": 30}).status_code == 422
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_zero_age_is_valid():
    response = client.post("/users", json={"name": "Baby", "age": 0})
    assert response.status_code == 200
    assert response.json()["age"] == 0


def test_wrong_age_type_is_rejected():
    assert client.post("/users", json={"name": "Ada", "age": "old"}).status_code == 422
`,
      tips: [
        'Pydantic 的 Field(ge=0) 会把负数请求阻止在路由之前。',
        'response_model 决定响应字段；UserOut 比 UserIn 多一个 id。',
        'payload.model_dump() 可以把模型转成 dict，再用 ** 展开。',
      ],
    }),
    lesson({
      key: 'http-query-status',
      title: '3.4 路径参数、查询参数与状态码',
      description: '实现列表与详情接口，用 Query 校验分页参数，用 HTTPException 返回 404。',
      entry: 'app.py',
      code: `from fastapi import FastAPI

app = FastAPI()

ITEMS = [
    {"id": 1, "name": "Keyboard"},
    {"id": 2, "name": "Mouse"},
    {"id": 3, "name": "Monitor"},
    {"id": 4, "name": "Cable"},
    {"id": 5, "name": "Stand"},
]

# TODO: GET /items?limit=2&offset=0 和 GET /items/{item_id}
`,
      solution: `from fastapi import FastAPI, HTTPException, Query

app = FastAPI()

ITEMS = [
    {"id": 1, "name": "Keyboard"},
    {"id": 2, "name": "Mouse"},
    {"id": 3, "name": "Monitor"},
    {"id": 4, "name": "Cable"},
    {"id": 5, "name": "Stand"},
]


@app.get("/items")
def list_items(
    limit: int = Query(2, ge=1, le=5),
    offset: int = Query(0, ge=0),
) -> dict:
    return {"items": ITEMS[offset:offset + limit], "total": len(ITEMS)}


@app.get("/items/{item_id}")
def get_item(item_id: int) -> dict:
    for item in ITEMS:
        if item["id"] == item_id:
            return item
    raise HTTPException(status_code=404, detail="item not found")
`,
      grader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_lists_first_page():
    response = client.get("/items?limit=2&offset=0")
    assert response.status_code == 200
    assert [item["name"] for item in response.json()["items"]] == ["Keyboard", "Mouse"]
    assert response.json()["total"] == 5


def test_supports_offset():
    response = client.get("/items?limit=2&offset=2")
    assert [item["id"] for item in response.json()["items"]] == [3, 4]


def test_missing_item_is_404():
    assert client.get("/items/99").status_code == 404
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_limit_must_be_positive():
    assert client.get("/items?limit=0").status_code == 422


def test_limit_has_upper_bound():
    assert client.get("/items?limit=6").status_code == 422


def test_gets_existing_item():
    assert client.get("/items/5").json()["name"] == "Stand"
`,
      tips: [
        'Query(2, ge=1, le=5) 同时设置默认值和范围校验。',
        '路径参数 item_id 需要声明为 int，FastAPI 会自动转换。',
        '找不到资源时抛 HTTPException(404)，不要返回 None。',
      ],
    }),
    lesson({
      key: 'http-errors-deps',
      title: '3.5 错误处理与依赖注入',
      description: '用 Depends 抽取 API Key 校验，未授权返回 401，授权后返回当前用户。',
      entry: 'app.py',
      code: `from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()


def require_key(x_api_key: str | None = Header(default=None)) -> str:
    # TODO: key == "secret" 返回 "admin"，否则抛 401
    return "anonymous"


@app.get("/admin")
def admin(user: str = Depends(require_key)) -> dict[str, str]:
    return {"user": user}
`,
      solution: `from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()


def require_key(x_api_key: str | None = Header(default=None)) -> str:
    if x_api_key != "secret":
        raise HTTPException(status_code=401, detail="unauthorized")
    return "admin"


@app.get("/admin")
def admin(user: str = Depends(require_key)) -> dict[str, str]:
    return {"user": user}
`,
      grader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_missing_key_is_401():
    assert client.get("/admin").status_code == 401


def test_wrong_key_is_401():
    assert client.get("/admin", headers={"x-api-key": "wrong"}).status_code == 401


def test_correct_key_returns_user():
    response = client.get("/admin", headers={"x-api-key": "secret"})
    assert response.status_code == 200
    assert response.json() == {"user": "admin"}
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_unauthorized_detail_is_json():
    response = client.get("/admin")
    assert response.json()["detail"] == "unauthorized"


def test_header_is_case_insensitive():
    assert client.get("/admin", headers={"X-API-Key": "secret"}).status_code == 200
`,
      tips: [
        'Depends(require_key) 让 FastAPI 在进入路由前执行校验。',
        'Header(default=None) 对应请求头 x-api-key，名字会自动转换。',
        '401 表示未认证；不要在错误响应里返回正确的 key。',
      ],
    }),
    lesson({
      key: 'sql-basics',
      title: '3.6 PostgreSQL 与 SQL 基础',
      description: '用 SQL 建任务表、插入和查询。课堂沙箱用 SQLite 兼容语法演练，生产连接 PostgreSQL。',
      code: `import sqlite3


def init_db(conn: sqlite3.Connection) -> None:
    # TODO: 创建 tasks(id, title, done)，title 不能为空
    pass


def add_task(conn: sqlite3.Connection, title: str) -> int:
    # TODO: 参数化插入并返回新 id
    pass


def list_titles(conn: sqlite3.Connection) -> list[str]:
    # TODO: 按 id 升序返回标题
    pass
`,
      solution: `import sqlite3


def init_db(conn: sqlite3.Connection) -> None:
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY,
            title TEXT NOT NULL CHECK (length(title) > 0),
            done INTEGER NOT NULL DEFAULT 0
        )
        """
    )
    conn.commit()


def add_task(conn: sqlite3.Connection, title: str) -> int:
    cursor = conn.execute("INSERT INTO tasks (title) VALUES (?)", (title,))
    conn.commit()
    return int(cursor.lastrowid)


def list_titles(conn: sqlite3.Connection) -> list[str]:
    rows = conn.execute("SELECT title FROM tasks ORDER BY id").fetchall()
    return [row[0] for row in rows]
`,
      grader: `import sqlite3
import pytest

from lesson import add_task, init_db, list_titles


def make_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(":memory:")
    init_db(conn)
    return conn


def test_creates_and_lists_tasks():
    conn = make_conn()
    try:
        add_task(conn, "Write")
        add_task(conn, "Ship")
        assert list_titles(conn) == ["Write", "Ship"]
    finally:
        conn.close()


def test_empty_title_is_rejected():
    conn = make_conn()
    try:
        with pytest.raises(sqlite3.IntegrityError):
            add_task(conn, "")
    finally:
        conn.close()
`,
      hiddenGrader: `import sqlite3

from lesson import add_task, init_db, list_titles


def test_parameterized_insert_keeps_table():
    conn = sqlite3.connect(":memory:")
    try:
        init_db(conn)
        add_task(conn, "A'; DROP TABLE tasks; --")
        assert list_titles(conn) == ["A'; DROP TABLE tasks; --"]
    finally:
        conn.close()


def test_empty_table():
    conn = sqlite3.connect(":memory:")
    try:
        init_db(conn)
        assert list_titles(conn) == []
    finally:
        conn.close()
`,
      tips: [
        'SQL 占位符用 ?，不要把用户输入直接拼进 SQL 字符串。',
        'CHECK (length(title) > 0) 让空标题在数据库层被拒绝。',
        'SQLite 与 PostgreSQL 的基础 SELECT/INSERT 语法相似；连接字符串和类型细节不同。',
      ],
    }),
    lesson({
      key: 'sqlalchemy-crud',
      title: '3.7 SQLAlchemy CRUD',
      description: '用 SQLAlchemy 2.0 定义 Task 模型，完成任务创建、列表和完成状态更新。沙箱用 SQLite 内存库。',
      entry: 'app.py',
      code: `from sqlalchemy import String, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
from sqlalchemy.pool import StaticPool


class Base(DeclarativeBase):
    pass


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(100), nullable=False)
    done: Mapped[bool] = mapped_column(default=False, nullable=False)


def make_engine(url: str = "sqlite+pysqlite:///:memory:"):
    # TODO: 返回 engine；内存 SQLite 要能跨 Session 复用
    pass


def add_task(session: Session, title: str) -> Task:
    # TODO: 新增、commit、refresh，返回 Task
    pass


def list_tasks(session: Session) -> list[Task]:
    # TODO: 按 id 升序返回全部任务
    pass


def complete_task(session: Session, task_id: int) -> Task | None:
    # TODO: 找不到返回 None；找到则 done=True 并返回
    pass
`,
      solution: `from sqlalchemy import String, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
from sqlalchemy.pool import StaticPool


class Base(DeclarativeBase):
    pass


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(100), nullable=False)
    done: Mapped[bool] = mapped_column(default=False, nullable=False)


def make_engine(url: str = "sqlite+pysqlite:///:memory:"):
    options = {}
    if ":memory:" in url:
        options["connect_args"] = {"check_same_thread": False}
        options["poolclass"] = StaticPool
    return create_engine(url, **options)


def add_task(session: Session, title: str) -> Task:
    task = Task(title=title)
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


def list_tasks(session: Session) -> list[Task]:
    return list(session.scalars(select(Task).order_by(Task.id)))


def complete_task(session: Session, task_id: int) -> Task | None:
    task = session.get(Task, task_id)
    if task is None:
        return None
    task.done = True
    session.commit()
    session.refresh(task)
    return task
`,
      grader: `from sqlalchemy.orm import Session

from app import Base, add_task, complete_task, list_tasks, make_engine


def test_crud_round_trip():
    engine = make_engine()
    Base.metadata.create_all(engine)
    with Session(engine) as session:
        task = add_task(session, "Write docs")
        assert task.id == 1
        assert [item.title for item in list_tasks(session)] == ["Write docs"]

        completed = complete_task(session, task.id)
        assert completed is not None
        assert completed.done is True
        assert complete_task(session, 999) is None


def test_empty_list():
    engine = make_engine()
    Base.metadata.create_all(engine)
    with Session(engine) as session:
        assert list_tasks(session) == []
`,
      hiddenGrader: `from sqlalchemy.orm import Session

from app import Base, add_task, list_tasks, make_engine


def test_order_is_by_id():
    engine = make_engine()
    Base.metadata.create_all(engine)
    with Session(engine) as session:
        add_task(session, "First")
        add_task(session, "Second")
        assert [item.title for item in list_tasks(session)] == ["First", "Second"]
`,
      tips: [
        'SQLAlchemy 2.0 用 Mapped[...] 和 mapped_column 声明字段。',
        '内存 SQLite 每个连接是独立数据库，测试里用 StaticPool 复用同一连接。',
        'commit 之后 refresh，才能拿到数据库生成的 id。',
      ],
    }),
    lesson({
      key: 'api-testclient',
      title: '3.8 API 测试与 TestClient',
      description: '为现成的任务 API 写测试，覆盖健康检查、创建、查询和 404 路径。',
      entry: 'test_lesson.py',
      code: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_health():
    # TODO: 健康检查应返回 200 和 {"status": "ok"}
    assert client.get("/health").status_code == 404
`,
      solution: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_create_task():
    response = client.post("/tasks", json={"title": "Write tests"})
    assert response.status_code == 201
    assert response.json()["title"] == "Write tests"
    assert response.json()["done"] is False


def test_get_task():
    created = client.post("/tasks", json={"title": "Read"}).json()
    response = client.get(f"/tasks/{created['id']}")
    assert response.status_code == 200
    assert response.json()["title"] == "Read"


def test_missing_task():
    assert client.get("/tasks/9999").status_code == 404
`,
      extraFiles: {
        'app.py': `from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI()
TASKS: dict[int, dict] = {}


class TaskIn(BaseModel):
    title: str


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/tasks", status_code=201)
def create_task(payload: TaskIn) -> dict:
    task_id = len(TASKS) + 1
    task = {"id": task_id, "title": payload.title, "done": False}
    TASKS[task_id] = task
    return task


@app.get("/tasks/{task_id}")
def get_task(task_id: int) -> dict:
    if task_id not in TASKS:
        raise HTTPException(status_code=404, detail="task not found")
    return TASKS[task_id]
`,
      },
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_hidden_health():
    assert client.get("/health").status_code == 200


def test_hidden_create_and_read():
    created = client.post("/tasks", json={"title": "Hidden"}).json()
    assert client.get(f"/tasks/{created['id']}").json()["title"] == "Hidden"
`,
      tips: [
        'TestClient 会直接调用 ASGI 应用，不需要启动 uvicorn 或占用端口。',
        '创建任务通常返回 201；查询不存在资源返回 404。',
        '测试之间可能共享应用内存状态，尽量使用响应里的 id，不要假设固定 id。',
      ],
    }),
  ],
};

export const pythonEngineering: Chapter = {
  key: 'python-engineering',
  title: '工程化与 Capstone',
  description: '把代码组织成可配置、可观测、可测试、可部署的项目，最后独立完成一个任务管理 API。',
  lessons: [
    lesson({
      key: 'config-env',
      title: '4.1 项目结构、配置与环境变量',
      description: '把数据库地址和调试开关从代码中抽离到环境变量，理解 12-factor 配置。',
      code: `import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    database_url: str
    debug: bool


def load_settings(env: dict[str, str] | None = None) -> Settings:
    # TODO: DATABASE_URL 默认 sqlite:///app.db；DEBUG 为 1/true/yes 时开启
    pass
`,
      solution: `import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    database_url: str
    debug: bool


def load_settings(env: dict[str, str] | None = None) -> Settings:
    source = os.environ if env is None else env
    debug = source.get("DEBUG", "0").strip().lower() in {"1", "true", "yes"}
    return Settings(
        database_url=source.get("DATABASE_URL", "sqlite:///app.db"),
        debug=debug,
    )
`,
      grader: `from lesson import load_settings


def test_default_settings():
    settings = load_settings({})
    assert settings.database_url == "sqlite:///app.db"
    assert settings.debug is False


def test_reads_database_url():
    settings = load_settings({"DATABASE_URL": "postgresql://db/app"})
    assert settings.database_url == "postgresql://db/app"


def test_debug_true():
    assert load_settings({"DEBUG": "true"}).debug is True
`,
      hiddenGrader: `from lesson import load_settings


def test_debug_yes_and_one():
    assert load_settings({"DEBUG": "1"}).debug is True
    assert load_settings({"DEBUG": "yes"}).debug is True


def test_debug_zero():
    assert load_settings({"DEBUG": "0"}).debug is False
`,
      tips: [
        '配置从环境变量读取，代码里只保留安全的默认值。',
        'DEBUG 可能有 1/true/yes 多种写法，先统一小写再判断。',
        'Settings 用 frozen dataclass，避免运行中被随意改写。',
      ],
    }),
    lesson({
      key: 'logging-middleware',
      title: '4.2 日志与异常中间件',
      description: '给 FastAPI 加请求日志中间件，记录方法和路径，为后续排障打基础。',
      entry: 'app.py',
      code: `import logging

from fastapi import FastAPI, Request

app = FastAPI()
logger = logging.getLogger("app.requests")


# TODO: 添加 HTTP 中间件，记录 "METHOD PATH" 到 logger
@app.get("/ping")
def ping() -> dict[str, str]:
    return {"pong": "ok"}
`,
      solution: `import logging

from fastapi import FastAPI, Request

app = FastAPI()
logger = logging.getLogger("app.requests")


@app.middleware("http")
async def log_requests(request: Request, call_next):
    logger.info("%s %s", request.method, request.url.path)
    return await call_next(request)


@app.get("/ping")
def ping() -> dict[str, str]:
    return {"pong": "ok"}
`,
      grader: `import logging

from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_ping_still_works():
    assert client.get("/ping").json() == {"pong": "ok"}


def test_request_is_logged(caplog):
    with caplog.at_level(logging.INFO, logger="app.requests"):
        client.get("/ping")
    assert "GET /ping" in caplog.text
`,
      hiddenGrader: `import logging

from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_missing_route_is_logged(caplog):
    with caplog.at_level(logging.INFO, logger="app.requests"):
        client.get("/missing")
    assert "GET /missing" in caplog.text
`,
      tips: [
        'middleware 接收 request 和 call_next，必须 await call_next(request)。',
        '日志用参数化写法 logger.info("%s %s", method, path)，不要提前拼字符串。',
        '中间件应只做横切逻辑，不要把业务判断塞进去。',
      ],
    }),
    lesson({
      key: 'api-key-auth',
      title: '4.3 简单鉴权',
      description: '用 API Key 依赖保护 /me 接口，正确区分 401 未认证和 200 成功。',
      entry: 'app.py',
      code: `from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()

API_KEYS = {"dev-key": "developer", "ops-key": "operator"}


def current_user(x_api_key: str | None = Header(default=None)) -> str:
    # TODO: 查 API_KEYS，不存在则抛 401
    return "anonymous"


@app.get("/me")
def me(user: str = Depends(current_user)) -> dict[str, str]:
    return {"user": user}
`,
      solution: `from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()

API_KEYS = {"dev-key": "developer", "ops-key": "operator"}


def current_user(x_api_key: str | None = Header(default=None)) -> str:
    user = API_KEYS.get(x_api_key or "")
    if user is None:
        raise HTTPException(status_code=401, detail="invalid api key")
    return user


@app.get("/me")
def me(user: str = Depends(current_user)) -> dict[str, str]:
    return {"user": user}
`,
      grader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_missing_key_is_401():
    assert client.get("/me").status_code == 401


def test_wrong_key_is_401():
    assert client.get("/me", headers={"x-api-key": "nope"}).status_code == 401


def test_dev_key_is_developer():
    response = client.get("/me", headers={"x-api-key": "dev-key"})
    assert response.status_code == 200
    assert response.json() == {"user": "developer"}
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_ops_key_is_operator():
    assert client.get("/me", headers={"x-api-key": "ops-key"}).json() == {"user": "operator"}


def test_error_detail():
    assert client.get("/me", headers={"x-api-key": "bad"}).json()["detail"] == "invalid api key"
`,
      tips: [
        '不要在路由函数里重复读 Header；用 Depends 抽取成依赖。',
        'API Key 只是入门方案；生产应使用哈希存储、过期时间和 HTTPS。',
        '401 表示没有有效身份，403 表示身份有效但无权限。',
      ],
    }),
    lesson({
      key: 'pagination-filter',
      title: '4.4 分页、过滤与排序',
      description: '实现分页和排序的纯函数，处理页码、每页数量与非法参数。',
      code: `def paginate(items: list[dict], page: int = 1, size: int = 2) -> dict:
    # TODO: page >= 1，1 <= size <= 5；返回 items/total/page/size
    pass


def sort_tasks(tasks: list[dict], key: str = "title") -> list[dict]:
    # TODO: 返回排序后的新列表，支持 title 和 id
    pass
`,
      solution: `def paginate(items: list[dict], page: int = 1, size: int = 2) -> dict:
    if page < 1:
        raise ValueError("page must be at least 1")
    if size < 1 or size > 5:
        raise ValueError("size must be between 1 and 5")
    start = (page - 1) * size
    return {
        "items": items[start:start + size],
        "total": len(items),
        "page": page,
        "size": size,
    }


def sort_tasks(tasks: list[dict], key: str = "title") -> list[dict]:
    if key not in {"title", "id"}:
        raise ValueError("unsupported sort key")
    return sorted(tasks, key=lambda task: task[key])
`,
      grader: `import pytest

from lesson import paginate, sort_tasks


def test_first_page():
    result = paginate([{"id": 1}, {"id": 2}, {"id": 3}], page=1, size=2)
    assert result["items"] == [{"id": 1}, {"id": 2}]
    assert result["total"] == 3


def test_third_page_has_one_item():
    result = paginate([{"id": 1}, {"id": 2}, {"id": 3}], page=3, size=1)
    assert result["items"] == [{"id": 3}]


def test_invalid_page_is_rejected():
    with pytest.raises(ValueError):
        paginate([], page=0)


def test_sort_by_title():
    tasks = [{"title": "B", "id": 2}, {"title": "A", "id": 1}]
    assert [task["title"] for task in sort_tasks(tasks)] == ["A", "B"]
`,
      hiddenGrader: `import pytest

from lesson import paginate, sort_tasks


def test_size_bounds():
    with pytest.raises(ValueError):
        paginate([], size=0)
    with pytest.raises(ValueError):
        paginate([], size=6)


def test_sort_by_id_does_not_mutate():
    tasks = [{"title": "B", "id": 2}, {"title": "A", "id": 1}]
    ordered = sort_tasks(tasks, key="id")
    assert [task["id"] for task in ordered] == [1, 2]
    assert [task["id"] for task in tasks] == [2, 1]
`,
      tips: [
        '分页参数是 API 的公共契约，越界要在进入数据库前拒绝。',
        '切片 items[start:start + size] 不会修改原列表。',
        'sorted 返回新列表；只有 list.sort() 才会原地修改。',
      ],
    }),
    lesson({
      key: 'dockerfile-generator',
      title: '4.5 Dockerfile 与容器运行',
      description: '生成一个可构建的 Python Web Dockerfile：安装依赖、非 root 运行、暴露端口。',
      code: `def build_dockerfile() -> str:
    # TODO: 返回包含 FROM、COPY、pip install、USER app、CMD 的 Dockerfile
    pass
`,
      solution: `def build_dockerfile() -> str:
    return """FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd --create-home app
USER app
EXPOSE 8000
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
"""
`,
      grader: `from lesson import build_dockerfile


def test_has_base_image_and_install():
    text = build_dockerfile()
    assert "FROM python:3.13-slim" in text
    assert "COPY requirements.txt" in text
    assert "pip install" in text


def test_runs_as_non_root():
    assert "USER app" in build_dockerfile()


def test_has_uvicorn_command():
    text = build_dockerfile()
    assert "uvicorn" in text and "EXPOSE 8000" in text
`,
      hiddenGrader: `from lesson import build_dockerfile


def test_workdir_and_copy_source():
    text = build_dockerfile()
    assert "WORKDIR /app" in text
    assert "COPY . ." in text


def test_cmd_is_json_array():
    assert 'CMD ["uvicorn"' in build_dockerfile()
`,
      tips: [
        '先 COPY requirements.txt 再安装依赖，能更好利用 Docker 层缓存。',
        '生产容器不要用 root；useradd 后切换 USER app。',
        'CMD 的 JSON 数组形式不会经过 shell 解析，更适合启动服务。',
      ],
    }),
    lesson({
      key: 'github-actions-ci',
      title: '4.6 GitHub Actions CI',
      description: '生成一个最小 CI 配置：检出代码、安装 Python、安装依赖并运行 pytest。',
      code: `def build_ci() -> str:
    # TODO: 返回 GitHub Actions YAML
    pass
`,
      solution: `def build_ci() -> str:
    return """name: ci
on:
  push:
  pull_request:
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.13"
      - run: pip install -r requirements.txt
      - run: pytest
"""
`,
      grader: `from lesson import build_ci


def test_checks_out_and_sets_python():
    text = build_ci()
    assert "actions/checkout@v4" in text
    assert "actions/setup-python@v5" in text
    assert 'python-version: "3.13"' in text


def test_installs_and_runs_pytest():
    text = build_ci()
    assert "pip install -r requirements.txt" in text
    assert "pytest" in text
`,
      hiddenGrader: `from lesson import build_ci


def test_triggers_on_push_and_pr():
    text = build_ci()
    assert "push:" in text
    assert "pull_request:" in text


def test_uses_ubuntu_runner():
    assert "runs-on: ubuntu-latest" in build_ci()
`,
      tips: [
        'CI 的第一条命令通常是 actions/checkout，否则 runner 上没有代码。',
        'setup-python 的版本要与 Dockerfile 和本地开发保持一致。',
        '先跑测试，再部署；测试失败时不要继续发布。',
      ],
    }),
    lesson({
      key: 'quality-refactor',
      title: '4.7 代码质量与重构',
      description: '把标题清洗和状态统计拆成小函数，让聚合逻辑更清晰、更容易测试。',
      code: `def normalize_title(title: str) -> str:
    # TODO: 去首尾空格、合并中间空白；空标题抛 ValueError
    pass


def count_status(tasks: list[dict]) -> dict[str, int]:
    # TODO: 返回 {"open": 数量, "done": 数量}
    pass


def build_summary(tasks: list[dict]) -> dict:
    # TODO: 返回 {"total":..., "open":..., "done":...}
    pass
`,
      solution: `def normalize_title(title: str) -> str:
    normalized = " ".join(title.split())
    if not normalized:
        raise ValueError("title must not be empty")
    return normalized


def count_status(tasks: list[dict]) -> dict[str, int]:
    counts = {"open": 0, "done": 0}
    for task in tasks:
        counts["done" if task.get("done") else "open"] += 1
    return counts


def build_summary(tasks: list[dict]) -> dict:
    counts = count_status(tasks)
    return {"total": len(tasks), **counts}
`,
      grader: `import pytest

from lesson import build_summary, count_status, normalize_title


def test_normalizes_spaces():
    assert normalize_title("  Write   docs  ") == "Write docs"


def test_empty_title_is_rejected():
    with pytest.raises(ValueError):
        normalize_title("   ")


def test_counts_status():
    tasks = [{"done": True}, {"done": False}, {"done": False}]
    assert count_status(tasks) == {"open": 2, "done": 1}


def test_builds_summary():
    tasks = [{"done": True}, {"done": False}]
    assert build_summary(tasks) == {"total": 2, "open": 1, "done": 1}
`,
      hiddenGrader: `from lesson import build_summary, count_status, normalize_title


def test_empty_summary():
    assert build_summary([]) == {"total": 0, "open": 0, "done": 0}


def test_normalizes_tabs():
    assert normalize_title("A\\tB") == "A B"


def test_count_status_empty():
    assert count_status([]) == {"open": 0, "done": 0}
`,
      tips: [
        '先把一个复杂函数拆成可命名的小步骤，再组合。',
        '" ".join(text.split()) 是合并任意空白的简洁写法。',
        '统计函数不要修改输入列表；聚合函数只读数据。',
      ],
    }),
    lesson({
      key: 'capstone-tasks',
      title: '4.8 Capstone：任务管理 API',
      description: '独立完成带创建、列表、详情、更新、删除的任务 API。课堂用内存仓库，生产替换为 PostgreSQL。',
      entry: 'app.py',
      code: `from fastapi import FastAPI, HTTPException, Query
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


# TODO: POST /tasks、GET /tasks、GET /tasks/{id}
# TODO: PATCH /tasks/{id}、DELETE /tasks/{id}
`,
      solution: `from fastapi import FastAPI, HTTPException, Query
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


@app.post("/tasks", status_code=201)
def create_task(payload: TaskCreate) -> dict:
    global NEXT_ID
    task = {"id": NEXT_ID, "title": payload.title, "done": False}
    TASKS[NEXT_ID] = task
    NEXT_ID += 1
    return task


@app.get("/tasks")
def list_tasks(
    done: bool | None = None,
    limit: int = Query(10, ge=1, le=50),
    offset: int = Query(0, ge=0),
) -> dict:
    items = list(TASKS.values())
    if done is not None:
        items = [task for task in items if task["done"] is done]
    total = len(items)
    return {"items": items[offset:offset + limit], "total": total}


@app.get("/tasks/{task_id}")
def get_task(task_id: int) -> dict:
    task = TASKS.get(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="task not found")
    return task


@app.patch("/tasks/{task_id}")
def update_task(task_id: int, payload: TaskUpdate) -> dict:
    task = TASKS.get(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="task not found")
    task.update(payload.model_dump(exclude_unset=True))
    return task


@app.delete("/tasks/{task_id}", status_code=204)
def delete_task(task_id: int) -> None:
    if task_id not in TASKS:
        raise HTTPException(status_code=404, detail="task not found")
    del TASKS[task_id]
`,
      grader: `from fastapi.testclient import TestClient
from app import app, reset_store

client = TestClient(app)


def setup_function():
    reset_store()


def test_create_task():
    response = client.post("/tasks", json={"title": "Write docs"})
    assert response.status_code == 201
    assert response.json() == {"id": 1, "title": "Write docs", "done": False}


def test_reject_empty_title():
    assert client.post("/tasks", json={"title": ""}).status_code == 422


def test_list_and_filter():
    client.post("/tasks", json={"title": "A"})
    client.post("/tasks", json={"title": "B"})
    assert client.get("/tasks?done=false").json()["total"] == 2


def test_pagination():
    for title in ["A", "B", "C"]:
        client.post("/tasks", json={"title": title})
    response = client.get("/tasks?limit=1&offset=1")
    assert [task["title"] for task in response.json()["items"]] == ["B"]


def test_get_task():
    task = client.post("/tasks", json={"title": "Read"}).json()
    assert client.get(f"/tasks/{task['id']}").json()["title"] == "Read"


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
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app, reset_store

client = TestClient(app)


def setup_function():
    reset_store()


def test_filter_done():
    created = client.post("/tasks", json={"title": "Done"}).json()
    client.patch(f"/tasks/{created['id']}", json={"done": True})
    assert client.get("/tasks?done=true").json()["total"] == 1


def test_reject_empty_patch_title():
    task = client.post("/tasks", json={"title": "Keep"}).json()
    assert client.patch(f"/tasks/{task['id']}", json={"title": ""}).status_code == 422


def test_delete_missing_is_404():
    assert client.delete("/tasks/999").status_code == 404


def test_total_is_before_pagination():
    for title in ["A", "B", "C"]:
        client.post("/tasks", json={"title": title})
    assert client.get("/tasks?limit=1&offset=2").json()["total"] == 3
`,
      tips: [
        '按资源拆分路由：集合用 /tasks，单个资源用 /tasks/{id}。',
        'PATCH 只更新请求中出现的字段，用 model_dump(exclude_unset=True)。',
        'DELETE 成功返回 204；删除不存在的资源返回 404。',
        '课堂用内存仓库方便验证；生产把 TASKS 换成 SQLAlchemy/PostgreSQL 仓库。',
      ],
    }),
  ],
};

const withPythonTestDemos = (chapter: Chapter): Chapter => ({
  ...chapter,
  lessons: chapter.lessons.map((lesson) => {
    const demo = pythonTestDemos[lesson.key];
    return demo && !lesson.demo ? { ...lesson, demo } : lesson;
  }),
});

export const pythonChapters: Chapter[] = [
  pythonBasics,
  pythonPytest,
  pythonFastapi,
  pythonEngineering,
  pythonAdvanced,
  pythonFastapiAdvanced,
  pythonPytestAdvanced,
  pythonDatabaseAdvanced,
  pythonStdlib,
  pythonDocker,
  pythonCi,
].map(withPythonTestDemos);

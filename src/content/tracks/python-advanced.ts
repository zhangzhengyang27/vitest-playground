/**
 * Python 全栈轨道 - Phase 5 进阶选修。
 *
 * 这些课时用于把 30 节就业核心扩展到完整轨道，当前标记为 optional：
 * 可以运行、记录进度，但不改变已签发证书的 30 节核心口径。
 */
import type { Chapter, Lesson } from '../../pages/vitest-learn/types';

const optionalLesson = (value: Lesson): Lesson => ({
  runtime: 'pytest',
  optional: true,
  ...value,
});

export const pythonAdvanced: Chapter = {
  key: 'python-advanced',
  title: 'Python 工程进阶',
  description:
    '在 30 节核心课后继续练习 dataclass、生成器、装饰器、上下文管理、并发、异步与命令行。每节课都有真实 pytest 校验，属于进阶选修，不计入当前就业证书的 30 节核心。',
  lessons: [
    optionalLesson({
      key: 'dataclass-aggregate',
      title: '5.1 dataclass 与订单聚合',
      description: '用 dataclass 表达订单，并聚合总件数与总金额，练习结构化数据与生成器表达式。',
      code: `from dataclasses import dataclass


@dataclass
class Order:
    item: str
    quantity: int
    unit_price: float


def summarize(orders: list[Order]) -> dict[str, float]:
    # TODO: 返回 {"items": 总件数, "total": 总金额}，金额保留两位小数
    pass
`,
      solution: `from dataclasses import dataclass


@dataclass
class Order:
    item: str
    quantity: int
    unit_price: float


def summarize(orders: list[Order]) -> dict[str, float]:
    return {
        "items": sum(order.quantity for order in orders),
        "total": round(sum(order.quantity * order.unit_price for order in orders), 2),
    }
`,
      grader: `from lesson import Order, summarize


def test_summarizes_two_orders():
    orders = [Order("Book", 2, 19.99), Order("Pen", 3, 2.5)]
    assert summarize(orders) == {"items": 5, "total": 47.48}


def test_empty_orders():
    assert summarize([]) == {"items": 0, "total": 0}
`,
      hiddenGrader: `from lesson import Order, summarize


def test_rounds_total_to_two_places():
    assert summarize([Order("Cable", 3, 0.333)])["total"] == 1.0


def test_counts_quantity_not_lines():
    assert summarize([Order("A", 10, 1), Order("B", 1, 2)])["items"] == 11
`,
      tips: [
        '`@dataclass` 会自动生成 `__init__` 与 `__repr__`，适合表达订单这类数据。',
        '总件数用 `sum(order.quantity ...)`，不要数订单行数。',
        '金额最后再 `round(..., 2)`，避免每一步都四舍五入造成误差。',
      ],
    }),
    optionalLesson({
      key: 'generator-chunks',
      title: '5.2 生成器与分批处理',
      description: '实现按固定大小切分的生成器，理解 yield、惰性求值与非法批次大小。',
      code: `from collections.abc import Iterator


def chunked(values: list[int], size: int) -> Iterator[list[int]]:
    # TODO: 按 size 分批返回；size <= 0 时抛 ValueError
    pass
`,
      solution: `from collections.abc import Iterator


def chunked(values: list[int], size: int) -> Iterator[list[int]]:
    if size <= 0:
        raise ValueError("size must be positive")
    for start in range(0, len(values), size):
        yield values[start:start + size]
`,
      grader: `import pytest
from lesson import chunked


def test_chunks_evenly():
    assert list(chunked([1, 2, 3, 4], 2)) == [[1, 2], [3, 4]]


def test_keeps_last_partial_chunk():
    assert list(chunked([1, 2, 3, 4, 5], 2)) == [[1, 2], [3, 4], [5]]


def test_empty_values():
    assert list(chunked([], 3)) == []


def test_rejects_non_positive_size():
    with pytest.raises(ValueError):
        list(chunked([1], 0))
`,
      hiddenGrader: `import pytest
from lesson import chunked


def test_size_larger_than_values():
    assert list(chunked([1, 2], 10)) == [[1, 2]]


def test_negative_size_is_rejected():
    with pytest.raises(ValueError):
        list(chunked([1], -1))
`,
      tips: [
        '生成器函数里出现 `yield` 后，调用函数不会立刻执行，而是返回迭代器。',
        '`range(0, len(values), size)` 可以直接得到每一批的起点。',
        '切片 `values[start:start + size]` 会自动处理最后一批不足 size 的情况。',
      ],
    }),
    optionalLesson({
      key: 'decorator-retry',
      title: '5.3 装饰器与重试',
      description: '实现一个不带 sleep 的重试装饰器，练习闭包、可变参数和异常重新抛出。',
      code: `from collections.abc import Callable
from typing import TypeVar

T = TypeVar("T")


def retry(times: int) -> Callable[[Callable[..., T]], Callable[..., T]]:
    # TODO: 最多调用 times 次；捕获 ValueError，全部失败时抛最后一次
    # times < 1 时在装饰时立即抛 ValueError
    pass
`,
      solution: `from collections.abc import Callable
from typing import TypeVar

T = TypeVar("T")


def retry(times: int) -> Callable[[Callable[..., T]], Callable[..., T]]:
    if times < 1:
        raise ValueError("times must be positive")

    def decorator(func: Callable[..., T]) -> Callable[..., T]:
        def wrapper(*args: object, **kwargs: object) -> T:
            last_error: ValueError | None = None
            for _ in range(times):
                try:
                    return func(*args, **kwargs)
                except ValueError as error:
                    last_error = error
            assert last_error is not None
            raise last_error

        return wrapper

    return decorator
`,
      grader: `import pytest
from lesson import retry


def test_retries_until_success():
    calls = {"count": 0}

    @retry(3)
    def flaky() -> str:
        calls["count"] += 1
        if calls["count"] < 3:
            raise ValueError("not yet")
        return "ok"

    assert flaky() == "ok"
    assert calls["count"] == 3


def test_reraises_last_error_after_all_attempts():
    calls = {"count": 0}

    @retry(2)
    def always_fails() -> None:
        calls["count"] += 1
        raise ValueError(f"failure {calls['count']}")

    with pytest.raises(ValueError, match="failure 2"):
        always_fails()
    assert calls["count"] == 2


def test_rejects_invalid_times():
    with pytest.raises(ValueError):
        retry(0)
`,
      hiddenGrader: `from lesson import retry


def test_forwards_arguments():
    @retry(2)
    def add(a: int, b: int) -> int:
        return a + b

    assert add(2, b=3) == 5


def test_success_is_not_retried():
    calls = {"count": 0}

    @retry(3)
    def once() -> int:
        calls["count"] += 1
        return 7

    assert once() == 7
    assert calls["count"] == 1
`,
      tips: [
        '装饰器是“接收函数、返回新函数”的函数；带参数时多一层闭包。',
        '`*args, **kwargs` 原样转发参数，才能装饰任意签名的函数。',
        '不要用 `raise` 丢最后一次异常；循环结束后抛 `last_error` 才能保留报错信息。',
      ],
    }),
    optionalLesson({
      key: 'context-manager-order',
      title: '5.4 上下文管理器',
      description: '用 @contextmanager 记录进入与退出顺序，并验证异常路径也会执行清理。',
      code: `from collections.abc import Iterator
from contextlib import contextmanager


@contextmanager
def tracked(events: list[str]) -> Iterator[list[str]]:
    # TODO: 进入时追加 "enter"，退出时追加 "exit"
    # yield events，异常也要执行退出逻辑
    pass
`,
      solution: `from collections.abc import Iterator
from contextlib import contextmanager


@contextmanager
def tracked(events: list[str]) -> Iterator[list[str]]:
    events.append("enter")
    try:
        yield events
    finally:
        events.append("exit")
`,
      grader: `import pytest
from lesson import tracked


def test_records_enter_and_exit():
    events: list[str] = []
    with tracked(events) as current:
        assert current is events
        events.append("body")
    assert events == ["enter", "body", "exit"]


def test_exit_runs_on_exception():
    events: list[str] = []
    with pytest.raises(RuntimeError):
        with tracked(events):
            raise RuntimeError("boom")
    assert events == ["enter", "exit"]
`,
      hiddenGrader: `from lesson import tracked


def test_nested_contexts():
    events: list[str] = []
    with tracked(events):
        with tracked(events):
            events.append("inner")
    assert events == ["enter", "enter", "inner", "exit", "exit"]


def test_yields_the_same_list():
    events: list[str] = []
    with tracked(events) as current:
        current.append("x")
    assert events == ["enter", "x", "exit"]
`,
      tips: [
        '`@contextmanager` 的函数在 `yield` 之前是进入逻辑，之后是退出逻辑。',
        '把 `yield` 放进 `try/finally`，异常发生时也会执行清理。',
        '`yield events` 而不是 `yield`，调用方才能拿到 with 的 as 值。',
      ],
    }),
    optionalLesson({
      key: 'protocol-greeter',
      title: '5.5 Protocol 与结构化类型',
      description: '用 Protocol 描述“有 name 属性”的对象，并写不依赖具体类的 greet_all。',
      code: `from typing import Protocol


class Named(Protocol):
    name: str


def greet_all(users: list[Named]) -> list[str]:
    # TODO: 返回 ["Hello, <name>!", ...]
    pass
`,
      solution: `from typing import Protocol


class Named(Protocol):
    name: str


def greet_all(users: list[Named]) -> list[str]:
    return [f"Hello, {user.name}!" for user in users]
`,
      grader: `from dataclasses import dataclass
from lesson import greet_all


@dataclass
class User:
    name: str


def test_greets_dataclass_users():
    assert greet_all([User("Ada"), User("Lin")]) == ["Hello, Ada!", "Hello, Lin!"]


def test_empty_users():
    assert greet_all([]) == []
`,
      hiddenGrader: `from types import SimpleNamespace
from lesson import greet_all


def test_accepts_any_object_with_name():
    assert greet_all([SimpleNamespace(name="Grace")]) == ["Hello, Grace!"]


def test_preserves_order():
    assert greet_all([SimpleNamespace(name="B"), SimpleNamespace(name="A")]) == ["Hello, B!", "Hello, A!"]
`,
      tips: [
        'Protocol 是结构化类型：只要对象有 `name: str`，不需要继承这个 Protocol。',
        '类型提示只用于静态检查，运行时仍然直接访问 `user.name`。',
        '列表推导式可以让“输入顺序即输出顺序”。',
      ],
    }),
    optionalLesson({
      key: 'exception-chain',
      title: '5.6 自定义异常与异常链',
      description: '把底层 ValueError 包装成业务异常，并用 raise ... from ... 保留原始原因。',
      code: `class AgeError(ValueError):
    pass


def parse_age(raw: str) -> int:
    # TODO: 转成整数；非整数时抛 AgeError 并保留 ValueError 作为 __cause__
    # 范围必须是 0..150，越界抛 AgeError
    pass
`,
      solution: `class AgeError(ValueError):
    pass


def parse_age(raw: str) -> int:
    try:
        age = int(raw)
    except ValueError as error:
        raise AgeError("age must be an integer") from error
    if age < 0 or age > 150:
        raise AgeError("age must be between 0 and 150")
    return age
`,
      grader: `import pytest
from lesson import AgeError, parse_age


def test_parses_valid_age():
    assert parse_age("42") == 42


def test_wraps_non_numeric_value():
    with pytest.raises(AgeError) as info:
        parse_age("abc")
    assert isinstance(info.value.__cause__, ValueError)


def test_rejects_out_of_range():
    with pytest.raises(AgeError):
        parse_age("151")
`,
      hiddenGrader: `import pytest
from lesson import AgeError, parse_age


def test_accepts_boundaries():
    assert parse_age("0") == 0
    assert parse_age("150") == 150


def test_rejects_negative():
    with pytest.raises(AgeError):
        parse_age("-1")
`,
      tips: [
        '`raise NewError(...) from error` 会把原始异常保存到 `__cause__`，便于排查。',
        '业务异常继承 `ValueError` 后，调用方仍可按通用值错误捕获。',
        '先转换再判断范围，两个失败路径都要给出明确错误。',
      ],
    }),
    optionalLesson({
      key: 'json-store',
      title: '5.7 JSON 文件持久化',
      description: '用 pathlib 与 json 保存和读取 UTF-8 文件，练习目录创建、中文与嵌套数据。',
      code: `import json
from pathlib import Path


def save_json(path: Path, data: dict[str, object]) -> None:
    # TODO: 自动创建父目录，写 UTF-8 JSON，ensure_ascii=False
    pass


def load_json(path: Path) -> dict[str, object]:
    # TODO: 读取并返回 JSON 对象
    pass
`,
      solution: `import json
from pathlib import Path


def save_json(path: Path, data: dict[str, object]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def load_json(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))
`,
      grader: `from lesson import load_json, save_json


def test_round_trips_nested_data(tmp_path):
    target = tmp_path / "nested" / "data.json"
    data = {"name": "测试", "items": [1, 2], "meta": {"ok": True}}
    save_json(target, data)
    assert load_json(target) == data


def test_creates_parent_directories(tmp_path):
    target = tmp_path / "a" / "b" / "data.json"
    save_json(target, {"ok": True})
    assert target.exists()
`,
      hiddenGrader: `import json
from lesson import load_json, save_json


def test_writes_readable_utf8(tmp_path):
    target = tmp_path / "data.json"
    save_json(target, {"city": "扬州"})
    raw = target.read_text(encoding="utf-8")
    assert "扬州" in raw
    assert json.loads(raw)["city"] == "扬州"


def test_missing_file_raises(tmp_path):
    import pytest

    with pytest.raises(FileNotFoundError):
        load_json(tmp_path / "missing.json")
`,
      tips: [
        '`Path.parent.mkdir(parents=True, exist_ok=True)` 可以一次创建多级目录。',
        '`ensure_ascii=False` 才能把中文按原字符写入，而不是 `\\uXXXX`。',
        '读写都显式指定 `encoding="utf-8"`，避免平台默认编码差异。',
      ],
    }),
    optionalLesson({
      key: 'thread-pool-map',
      title: '5.8 线程池并行计算',
      description: '用 ThreadPoolExecutor.map 并行计算平方，并保持结果与输入顺序一致。',
      code: `from concurrent.futures import ThreadPoolExecutor


def parallel_square(values: list[int]) -> list[int]:
    # TODO: 使用线程池并行计算平方，返回顺序与输入一致
    pass
`,
      solution: `from concurrent.futures import ThreadPoolExecutor


def parallel_square(values: list[int]) -> list[int]:
    with ThreadPoolExecutor(max_workers=4) as pool:
        return list(pool.map(lambda value: value * value, values))
`,
      grader: `from lesson import parallel_square


def test_squares_values_in_order():
    assert parallel_square([1, 2, 3, 4]) == [1, 4, 9, 16]


def test_empty_values():
    assert parallel_square([]) == []


def test_handles_negative_values():
    assert parallel_square([-2, 0, 3]) == [4, 0, 9]
`,
      hiddenGrader: `from lesson import parallel_square


def test_large_input_keeps_order():
    values = list(range(100))
    assert parallel_square(values) == [value * value for value in values]


def test_single_value():
    assert parallel_square([7]) == [49]
`,
      tips: [
        '`pool.map` 返回迭代器，`list(...)` 才会拿到全部结果。',
        'map 的结果顺序与输入顺序一致，不受线程完成先后影响。',
        '用 `with` 管理线程池，退出时会等待任务并释放线程。',
      ],
    }),
    optionalLesson({
      key: 'async-gather',
      title: '5.9 asyncio.gather 并发',
      description: '用 async/await 与 asyncio.gather 并发处理一组值，练习协程和结果收集。',
      code: `import asyncio


async def fetch_all(values: list[int]) -> list[int]:
    # TODO: 每个值异步等待后返回 value * 2，用 gather 并发执行
    pass
`,
      solution: `import asyncio


async def double(value: int) -> int:
    await asyncio.sleep(0)
    return value * 2


async def fetch_all(values: list[int]) -> list[int]:
    return list(await asyncio.gather(*(double(value) for value in values)))
`,
      grader: `import asyncio
from lesson import fetch_all


def test_doubles_all_values():
    assert asyncio.run(fetch_all([1, 2, 3])) == [2, 4, 6]


def test_empty_values():
    assert asyncio.run(fetch_all([])) == []
`,
      hiddenGrader: `import asyncio
from lesson import fetch_all


def test_keeps_input_order():
    assert asyncio.run(fetch_all([3, 1, 2])) == [6, 2, 4]


def test_handles_negative_values():
    assert asyncio.run(fetch_all([-1, 0])) == [-2, 0]
`,
      tips: [
        '`asyncio.gather` 接收多个 awaitable，返回结果列表，顺序与传入顺序一致。',
        '`*(...)` 把生成器展开成多个位置参数，空列表会得到空结果。',
        '协程函数要 `await` 才会执行；测试里用 `asyncio.run` 启动事件循环。',
      ],
    }),
    optionalLesson({
      key: 'cli-args',
      title: '5.10 argparse 命令行参数',
      description: '用 argparse 解析必填参数、整数默认值和布尔开关，返回可断言的字典。',
      code: `import argparse


def parse_args(argv: list[str]) -> dict[str, object]:
    # TODO: 解析 --name（必填）、--count（int，默认 1）、--verbose（开关）
    # 返回 vars(namespace)
    pass
`,
      solution: `import argparse


def parse_args(argv: list[str]) -> dict[str, object]:
    parser = argparse.ArgumentParser()
    parser.add_argument("--name", required=True)
    parser.add_argument("--count", type=int, default=1)
    parser.add_argument("--verbose", action="store_true")
    return vars(parser.parse_args(argv))
`,
      grader: `import pytest
from lesson import parse_args


def test_parses_required_name():
    assert parse_args(["--name", "Ada"]) == {"name": "Ada", "count": 1, "verbose": False}


def test_parses_count_and_verbose():
    args = parse_args(["--name", "Ada", "--count", "3", "--verbose"])
    assert args["count"] == 3
    assert args["verbose"] is True


def test_rejects_missing_name():
    with pytest.raises(SystemExit):
        parse_args([])
`,
      hiddenGrader: `from lesson import parse_args


def test_accepts_long_name():
    assert parse_args(["--name", "Grace Hopper"])["name"] == "Grace Hopper"


def test_rejects_non_integer_count():
    import pytest

    with pytest.raises(SystemExit):
        parse_args(["--name", "Ada", "--count", "many"])
`,
      tips: [
        '`required=True` 让 argparse 在缺少参数时直接退出并打印用法。',
        '`type=int` 会在解析阶段转换，非法整数自动报错。',
        '`action="store_true"` 让开关默认为 False，出现时变为 True。',
      ],
    }),
  ],
};

export const pythonFastapiAdvanced: Chapter = {
  key: 'python-fastapi-advanced',
  title: 'FastAPI 进阶',
  description:
    '从单文件路由走向可维护 API：路由分组、依赖注入、分页、过滤、统一错误、请求 ID、后台任务、API Key、生命周期与请求体校验。属于进阶选修，不计入当前 30 节就业核心。',
  lessons: [
    optionalLesson({
      key: 'router-prefix',
      title: '6.1 APIRouter 与路由前缀',
      description: '把资源路由放进 APIRouter，再用 include_router 挂到 /api 前缀下，练习模块化路由。',
      entry: 'app.py',
      code: `from fastapi import APIRouter, FastAPI

app = FastAPI()
router = APIRouter()


# TODO: 给 router 注册 GET /items，返回 [{"id": 1}]
# TODO: 用 app.include_router(router, prefix="/api") 挂载
`,
      solution: `from fastapi import APIRouter, FastAPI

app = FastAPI()
router = APIRouter()


@router.get("/items")
def list_items() -> list[dict[str, int]]:
    return [{"id": 1}]


app.include_router(router, prefix="/api")
`,
      grader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_router_is_mounted_under_api():
    response = client.get("/api/items")
    assert response.status_code == 200
    assert response.json() == [{"id": 1}]


def test_router_path_is_not_public_without_prefix():
    assert client.get("/items").status_code == 404
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app


def test_response_is_json_list():
    response = TestClient(app).get("/api/items")
    assert isinstance(response.json(), list)
    assert len(response.json()) == 1
`,
      tips: [
        'APIRouter 把一组路由收在一起，include_router 时才决定最终前缀。',
        '先注册 router 上的路径，再挂载到 app；顺序反了会少路由。',
        '前缀只在 include_router 加一次，路由里不要再重复写 /api。',
      ],
    }),
    optionalLesson({
      key: 'dependency-settings',
      title: '6.2 依赖注入复用配置',
      description: '用 Depends 把配置读取抽成依赖，并用 dependency_overrides 在测试中替换。',
      entry: 'app.py',
      code: `from fastapi import Depends, FastAPI

app = FastAPI()


def get_settings() -> dict[str, str]:
    return {"env": "test"}


# TODO: GET /config 使用 Depends(get_settings) 并返回配置
`,
      solution: `from fastapi import Depends, FastAPI

app = FastAPI()


def get_settings() -> dict[str, str]:
    return {"env": "test"}


@app.get("/config")
def read_config(settings: dict[str, str] = Depends(get_settings)) -> dict[str, str]:
    return settings
`,
      grader: `from fastapi.testclient import TestClient
from app import app, get_settings

client = TestClient(app)


def test_returns_default_settings():
    assert client.get("/config").json() == {"env": "test"}


def test_dependency_can_be_overridden():
    app.dependency_overrides[get_settings] = lambda: {"env": "production"}
    try:
        assert client.get("/config").json() == {"env": "production"}
    finally:
        app.dependency_overrides.clear()
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app


def test_config_is_public_and_json():
    response = TestClient(app).get("/config")
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("application/json")
`,
      tips: [
        '`Depends(get_settings)` 让 FastAPI 在每次请求时调用依赖函数。',
        '测试里用 `app.dependency_overrides[get_settings]` 替换依赖，避免改全局变量。',
        '覆盖后要在 finally 里清空，否则会影响后续测试。',
      ],
    }),
    optionalLesson({
      key: 'pagination-model',
      title: '6.3 分页响应模型',
      description: '用 Pydantic 响应模型描述分页结果，并实现 limit/offset 查询参数。',
      entry: 'app.py',
      code: `from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()
ITEMS = [{"id": index, "title": f"Item {index}"} for index in range(1, 6)]


class Page(BaseModel):
    items: list[dict[str, object]]
    total: int
    limit: int
    offset: int


# TODO: GET /items，limit 默认 2，offset 默认 0，返回 Page
`,
      solution: `from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()
ITEMS = [{"id": index, "title": f"Item {index}"} for index in range(1, 6)]


class Page(BaseModel):
    items: list[dict[str, object]]
    total: int
    limit: int
    offset: int


@app.get("/items", response_model=Page)
def list_items(limit: int = 2, offset: int = 0) -> Page:
    return Page(items=ITEMS[offset:offset + limit], total=len(ITEMS), limit=limit, offset=offset)
`,
      grader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)
ITEMS = [{"id": index, "title": f"Item {index}"} for index in range(1, 6)]


def test_default_page():
    data = client.get("/items").json()
    assert data == {"items": ITEMS[:2], "total": 5, "limit": 2, "offset": 0}


def test_custom_offset_and_limit():
    data = client.get("/items?limit=1&offset=2").json()
    assert data["items"] == [{"id": 3, "title": "Item 3"}]
    assert data["total"] == 5
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app


def test_offset_beyond_total_returns_empty_items():
    data = TestClient(app).get("/items?offset=99").json()
    assert data["items"] == []
    assert data["total"] == 5


def test_limit_larger_than_total_returns_all():
    data = TestClient(app).get("/items?limit=99").json()
    assert len(data["items"]) == 5
`,
      tips: [
        '响应模型会校验并裁剪返回字段，避免把内部字段暴露出去。',
        '切片 `ITEMS[offset:offset + limit]` 在 offset 超出时会自然返回空列表。',
        'total 应该表示过滤后的总数，而不是当前页条数。',
      ],
    }),
    optionalLesson({
      key: 'search-filter',
      title: '6.4 搜索、过滤与组合查询',
      description: '实现 q 与 done 两个可选查询参数，并处理组合过滤和无结果场景。',
      entry: 'app.py',
      code: `from fastapi import FastAPI

app = FastAPI()
ITEMS = [
    {"id": 1, "title": "Read docs", "done": True},
    {"id": 2, "title": "Write tests", "done": False},
    {"id": 3, "title": "Read code", "done": False},
]


# TODO: GET /items，q 默认空字符串，done 为可选布尔值，组合过滤
`,
      solution: `from fastapi import FastAPI

app = FastAPI()
ITEMS = [
    {"id": 1, "title": "Read docs", "done": True},
    {"id": 2, "title": "Write tests", "done": False},
    {"id": 3, "title": "Read code", "done": False},
]


@app.get("/items")
def list_items(q: str = "", done: bool | None = None) -> list[dict[str, object]]:
    result = [item for item in ITEMS if q.lower() in str(item["title"]).lower()]
    if done is not None:
        result = [item for item in result if item["done"] is done]
    return result
`,
      grader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_filters_by_text():
    assert [item["id"] for item in client.get("/items?q=read").json()] == [1, 3]


def test_filters_by_done():
    assert [item["id"] for item in client.get("/items?done=false").json()] == [2, 3]


def test_combines_filters():
    assert [item["id"] for item in client.get("/items?q=read&done=false").json()] == [3]
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app


def test_empty_query_returns_all():
    assert len(TestClient(app).get("/items").json()) == 3


def test_no_match_returns_empty_list():
    assert TestClient(app).get("/items?q=missing").json() == []
`,
      tips: [
        '查询参数用函数默认值声明；`bool | None = None` 表示不传时不参与过滤。',
        '文本搜索先统一小写，才能忽略大小写差异。',
        '先做 q 过滤，再按 done 过滤，两个条件自然组合。',
      ],
    }),
    optionalLesson({
      key: 'error-envelope',
      title: '6.5 统一错误响应',
      description: '注册 HTTPException 处理器，把错误统一成 {error: {code, message}} 结构。',
      entry: 'app.py',
      code: `from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse

app = FastAPI()


@app.exception_handler(HTTPException)
async def http_error_handler(request: Request, exc: HTTPException):
    # TODO: 返回 {"error": {"code": exc.status_code, "message": exc.detail}}
    pass


# TODO: GET /items/{item_id}，item_id 不为 1 时抛 404 "Item not found"
`,
      solution: `from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse

app = FastAPI()


@app.exception_handler(HTTPException)
async def http_error_handler(request: Request, exc: HTTPException) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": {"code": exc.status_code, "message": exc.detail}},
    )


@app.get("/items/{item_id}")
def get_item(item_id: int) -> dict[str, int]:
    if item_id != 1:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"id": 1}
`,
      grader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_returns_item_one():
    assert client.get("/items/1").json() == {"id": 1}


def test_missing_item_uses_error_envelope():
    response = client.get("/items/2")
    assert response.status_code == 404
    assert response.json() == {"error": {"code": 404, "message": "Item not found"}}
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app


def test_error_message_keeps_detail():
    data = TestClient(app).get("/items/99").json()
    assert data["error"]["message"] == "Item not found"


def test_success_is_not_wrapped():
    assert "error" not in TestClient(app).get("/items/1").json()
`,
      tips: [
        '异常处理器返回 Response 对象，不要返回普通 dict。',
        '`JSONResponse` 要显式传 status_code，否则会变成 200。',
        '错误结构一旦确定，客户端就能统一按 `error.message` 展示。',
      ],
    }),
    optionalLesson({
      key: 'request-id',
      title: '6.6 中间件与请求 ID',
      description: '编写 HTTP 中间件，为每个响应补上 X-Request-ID，并复用客户端传入的 ID。',
      entry: 'app.py',
      code: `from fastapi import FastAPI, Request

app = FastAPI()


# TODO: 注册 HTTP 中间件，给响应加 X-Request-ID
# 如果请求头已有 x-request-id 就复用，否则用 "generated"
# TODO: GET /ping 返回 {"ok": True}
`,
      solution: `from fastapi import FastAPI, Request

app = FastAPI()


@app.middleware("http")
async def add_request_id(request: Request, call_next):
    request_id = request.headers.get("x-request-id", "generated")
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    return response


@app.get("/ping")
def ping() -> dict[str, bool]:
    return {"ok": True}
`,
      grader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_ping_works():
    assert client.get("/ping").json() == {"ok": True}


def test_generates_request_id():
    assert client.get("/ping").headers["x-request-id"] == "generated"


def test_reuses_incoming_request_id():
    response = client.get("/ping", headers={"X-Request-ID": "trace-123"})
    assert response.headers["x-request-id"] == "trace-123"
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app


def test_header_is_added_to_404():
    response = TestClient(app).get("/missing")
    assert response.status_code == 404
    assert response.headers["x-request-id"] == "generated"
`,
      tips: [
        '`@app.middleware("http")` 的函数必须 `await call_next(request)`。',
        '先拿到 response 再加响应头，顺序反了拿不到最终响应。',
        '请求头名称在 Starlette 里大小写不敏感，读取时用小写即可。',
      ],
    }),
    optionalLesson({
      key: 'background-task',
      title: '6.7 后台任务',
      description: '用 BackgroundTasks 在响应返回后记录任务，理解“先响应、后处理”的边界。',
      entry: 'app.py',
      code: `from fastapi import BackgroundTasks, FastAPI

app = FastAPI()
JOBS: list[str] = []


def record(job: str) -> None:
    JOBS.append(job)


# TODO: POST /jobs?name=，把 record 加入后台任务，返回 {"queued": name}
`,
      solution: `from fastapi import BackgroundTasks, FastAPI

app = FastAPI()
JOBS: list[str] = []


def record(job: str) -> None:
    JOBS.append(job)


@app.post("/jobs")
def create_job(name: str, background_tasks: BackgroundTasks) -> dict[str, str]:
    background_tasks.add_task(record, name)
    return {"queued": name}
`,
      grader: `from fastapi.testclient import TestClient
from app import JOBS, app

client = TestClient(app)


def setup_function():
    JOBS.clear()


def test_queues_background_job():
    response = client.post("/jobs?name=backup")
    assert response.json() == {"queued": "backup"}
    assert JOBS == ["backup"]


def test_queues_multiple_jobs():
    client.post("/jobs?name=one")
    client.post("/jobs?name=two")
    assert JOBS == ["one", "two"]
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import JOBS, app


def test_job_name_is_required():
    JOBS.clear()
    assert TestClient(app).post("/jobs").status_code == 422
`,
      tips: [
        'BackgroundTasks 由 FastAPI 注入，不要自己 new。',
        '`add_task(函数, 参数...)` 会记录参数，等响应发送后再调用。',
        '后台任务适合日志、通知等非关键工作；失败不会改变已经返回的响应。',
      ],
    }),
    optionalLesson({
      key: 'api-key',
      title: '6.8 API Key 鉴权依赖',
      description: '用 Header 读取 X-API-Key，写一个可复用的鉴权依赖并返回 401。',
      entry: 'app.py',
      code: `from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()
API_KEY = "secret"


def require_key(x_api_key: str | None = Header(default=None)) -> None:
    # TODO: key 不等于 API_KEY 时抛 401 "invalid api key"
    pass


# TODO: GET /private 依赖 require_key，返回 {"ok": True}
`,
      solution: `from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()
API_KEY = "secret"


def require_key(x_api_key: str | None = Header(default=None)) -> None:
    if x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="invalid api key")


@app.get("/private", dependencies=[Depends(require_key)])
def private() -> dict[str, bool]:
    return {"ok": True}
`,
      grader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_accepts_valid_key():
    response = client.get("/private", headers={"X-API-Key": "secret"})
    assert response.status_code == 200
    assert response.json() == {"ok": True}


def test_rejects_missing_key():
    assert client.get("/private").status_code == 401


def test_rejects_wrong_key():
    assert client.get("/private", headers={"X-API-Key": "wrong"}).status_code == 401
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app


def test_error_detail_is_clear():
    data = TestClient(app).get("/private").json()
    assert data["detail"] == "invalid api key"


def test_header_name_is_case_insensitive():
    response = TestClient(app).get("/private", headers={"x-api-key": "secret"})
    assert response.status_code == 200
`,
      tips: [
        '函数参数名 `x_api_key` 会自动映射到 `X-API-Key` 请求头。',
        '`dependencies=[Depends(...)]` 只做校验，不把返回值注入路由函数。',
        '401 表示身份未通过，403 才表示身份已知但无权限，不要混用。',
      ],
    }),
    optionalLesson({
      key: 'lifespan-health',
      title: '6.9 lifespan 与健康检查',
      description: '用 lifespan 管理启动/关闭状态，并让健康检查读取 app.state。',
      entry: 'app.py',
      code: `from contextlib import asynccontextmanager

from fastapi import FastAPI


@asynccontextmanager
async def lifespan(app: FastAPI):
    # TODO: 启动时 app.state.ready = True，关闭时 False
    yield


app = FastAPI(lifespan=lifespan)


# TODO: GET /health 返回 {"ready": app.state.ready}
`,
      solution: `from contextlib import asynccontextmanager

from fastapi import FastAPI


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.ready = True
    try:
        yield
    finally:
        app.state.ready = False


app = FastAPI(lifespan=lifespan)


@app.get("/health")
def health() -> dict[str, bool]:
    return {"ready": app.state.ready}
`,
      grader: `from fastapi.testclient import TestClient
from app import app


def test_health_is_ready_inside_lifespan():
    with TestClient(app) as client:
        assert client.get("/health").json() == {"ready": True}


def test_health_is_not_ready_after_shutdown():
    with TestClient(app):
        pass
    assert app.state.ready is False
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app


def test_health_returns_json():
    with TestClient(app) as client:
        response = client.get("/health")
        assert response.status_code == 200
        assert response.headers["content-type"].startswith("application/json")
`,
      tips: [
        'lifespan 在应用启动时执行 yield 之前，关闭时执行 yield 之后。',
        '`TestClient` 要用 `with` 才会真正触发 lifespan；直接构造不会启动。',
        '`app.state` 适合放连接池、配置等进程级资源。',
      ],
    }),
    optionalLesson({
      key: 'body-validation',
      title: '6.10 请求体校验与默认值',
      description: '用 Pydantic Field 限制标题长度和优先级范围，验证 422 错误路径。',
      entry: 'app.py',
      code: `from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=50)
    priority: int = Field(default=3, ge=1, le=5)


# TODO: POST /tasks 接收 TaskCreate，返回 model_dump()
`,
      solution: `from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=50)
    priority: int = Field(default=3, ge=1, le=5)


@app.post("/tasks")
def create_task(task: TaskCreate) -> dict[str, object]:
    return task.model_dump()
`,
      grader: `from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_accepts_valid_body():
    response = client.post("/tasks", json={"title": "Read", "priority": 5})
    assert response.status_code == 200
    assert response.json() == {"title": "Read", "priority": 5}


def test_applies_default_priority():
    assert client.post("/tasks", json={"title": "Read"}).json()["priority"] == 3


def test_rejects_empty_title():
    assert client.post("/tasks", json={"title": ""}).status_code == 422


def test_rejects_priority_out_of_range():
    assert client.post("/tasks", json={"title": "Read", "priority": 6}).status_code == 422
`,
      hiddenGrader: `from fastapi.testclient import TestClient
from app import app


def test_rejects_too_long_title():
    response = TestClient(app).post("/tasks", json={"title": "x" * 51})
    assert response.status_code == 422


def test_accepts_boundary_priority():
    assert TestClient(app).post("/tasks", json={"title": "Read", "priority": 1}).status_code == 200
`,
      tips: [
        '`Field(min_length=1, max_length=50)` 同时约束字符串长度。',
        '`ge`/`le` 是闭区间，1 和 5 都合法。',
        '校验失败由 FastAPI 自动返回 422，不需要手写 if。',
      ],
    }),
  ],
};

/**
 * Python 全栈轨道 - Phase 5 pytest 进阶选修。
 *
 * 这些课时由学习者直接编写测试文件，练习参数化、fixture、monkeypatch、
 * capsys、tmp_path、异常消息、approx 与测试类组织；属于 optional，不计入
 * 当前 30 节就业证书。
 */
import type { Chapter, Lesson } from '../../pages/vitest-learn/types';

const testLesson = (value: Lesson): Lesson => ({
  runtime: 'pytest',
  optional: true,
  entry: 'test_lesson.py',
  ...value,
});

export const pythonPytestAdvanced: Chapter = {
  key: 'python-pytest-advanced',
  title: 'pytest 进阶',
  description:
    '从“会写断言”进阶到“会组织测试”：参数化、fixture 工厂与清理、monkeypatch、capsys、tmp_path、异常消息、approx 和测试类。你编写测试文件，服务端用隐藏测试校验被测模块。',
  lessons: [
    testLesson({
      key: 'parametrize-slug',
      title: '7.1 多参数 parametrize',
      description: '为 slugify 编写多组输入输出测试，练习 parametrize 的元组参数与用例命名。',
      code: `import pytest
from slugify import slugify


def test_slugify():
    # TODO: 用 parametrize 覆盖 "Hello World"、"A  B" 和 " Python! "
    assert False
`,
      solution: `import pytest
from slugify import slugify


@pytest.mark.parametrize(
    "text, expected",
    [
        ("Hello World", "hello-world"),
        ("A  B", "a-b"),
        (" Python! ", "python"),
    ],
)
def test_slugify(text, expected):
    assert slugify(text) == expected
`,
      extraFiles: {
        'slugify.py': `import re


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
`,
      },
      hiddenGrader: `from slugify import slugify


def test_hidden_slugify_keeps_digits():
    assert slugify("Python 3.13") == "python-3-13"


def test_hidden_slugify_collapses_spaces():
    assert slugify("  Hello   World  ") == "hello-world"
`,
      tips: [
        '`@pytest.mark.parametrize("a, b", [...])` 的每个元组会生成一个独立用例。',
        '参数名顺序要和元组顺序一致，否则测试会拿到错位的值。',
        '先写一个正常输入，再补空格、大小写和标点边界。',
      ],
    }),
    testLesson({
      key: 'fixture-factory',
      title: '7.2 fixture 工厂',
      description: '写一个返回工厂函数的 fixture，让每个测试按需创建不同角色的用户。',
      code: `import pytest
from build_user import build_user


# TODO: 写一个 make_user fixture，返回可调用对象
# 然后用它测试默认角色和 admin 角色
def test_build_user():
    assert False
`,
      solution: `import pytest
from build_user import build_user


@pytest.fixture
def make_user():
    def _make(name, role="student"):
        return build_user(name, role)

    return _make


def test_default_role(make_user):
    user = make_user("Ada")
    assert user == {"name": "Ada", "role": "student", "active": True}


def test_admin_role(make_user):
    assert make_user("Lin", "admin")["role"] == "admin"
`,
      extraFiles: {
        'build_user.py': `def build_user(name: str, role: str = "student") -> dict[str, object]:
    return {"name": name, "role": role, "active": True}
`,
      },
      hiddenGrader: `from build_user import build_user


def test_hidden_default_role():
    assert build_user("Ada")["role"] == "student"


def test_hidden_custom_role():
    assert build_user("Lin", "admin")["role"] == "admin"
`,
      tips: [
        'fixture 不一定返回数据，也可以返回一个“创建数据”的函数。',
        '工厂 fixture 让每个测试传入不同参数，避免为每个角色写一个 fixture。',
        'fixture 里的内部函数可以叫 `_make`，表示只在这个 fixture 内使用。',
      ],
    }),
    testLesson({
      key: 'fixture-yield-cleanup',
      title: '7.3 yield fixture 与清理',
      description: '用 yield fixture 为每个测试提供空列表，并在测试结束后清空，隔离测试状态。',
      code: `import pytest
from store import add_item


# TODO: 写 items fixture：yield 一个空列表，测试结束后 clear
def test_add_item():
    assert False
`,
      solution: `import pytest
from store import add_item


@pytest.fixture
def items():
    data = []
    yield data
    data.clear()


def test_add_item(items):
    assert add_item(items, "book") == ["book"]


def test_fixture_starts_empty(items):
    assert items == []
`,
      extraFiles: {
        'store.py': `def add_item(items: list[str], name: str) -> list[str]:
    items.append(name)
    return items
`,
      },
      hiddenGrader: `from store import add_item


def test_hidden_add_item():
    items: list[str] = []
    assert add_item(items, "pen") == ["pen"]


def test_hidden_returns_same_list():
    items: list[str] = []
    assert add_item(items, "book") is items
`,
      tips: [
        'yield 之前的代码是 setup，yield 之后的代码是 teardown。',
        'fixture 默认是 function 作用域，每个测试都会拿到新的列表。',
        '清理逻辑放在 yield 之后，测试失败时 pytest 仍会执行它。',
      ],
    }),
    testLesson({
      key: 'monkeypatch-env',
      title: '7.4 monkeypatch 环境变量',
      description: '用 monkeypatch.setenv 和 delenv 测试配置读取的默认值与覆盖值。',
      code: `from settings import current_mode


# TODO: 用 monkeypatch 测试默认 dev 和显式 prod
def test_current_mode():
    assert False
`,
      solution: `from settings import current_mode


def test_default_mode(monkeypatch):
    monkeypatch.delenv("APP_MODE", raising=False)
    assert current_mode() == "dev"


def test_override_mode(monkeypatch):
    monkeypatch.setenv("APP_MODE", "prod")
    assert current_mode() == "prod"
`,
      extraFiles: {
        'settings.py': `import os


def current_mode() -> str:
    return os.environ.get("APP_MODE", "dev")
`,
      },
      hiddenGrader: `from settings import current_mode


def test_hidden_default_is_dev(monkeypatch):
    monkeypatch.delenv("APP_MODE", raising=False)
    assert current_mode() == "dev"


def test_hidden_empty_string_is_kept(monkeypatch):
    monkeypatch.setenv("APP_MODE", "")
    assert current_mode() == ""
`,
      tips: [
        '`monkeypatch.setenv` 会在测试结束后自动恢复原环境变量。',
        '`delenv(..., raising=False)` 在变量不存在时也不会报错。',
        '不要直接修改 `os.environ`，否则测试之间会互相污染。',
      ],
    }),
    testLesson({
      key: 'capsys-output',
      title: '7.5 capsys 捕获输出',
      description: '用 capsys 读取 print 到 stdout 的内容，并精确断言换行与格式。',
      code: `from report import print_summary


# TODO: 用 capsys 断言 "Tests: 3\\n"
def test_print_summary():
    assert False
`,
      solution: `from report import print_summary


def test_print_summary(capsys):
    print_summary("Tests", 3)
    captured = capsys.readouterr()
    assert captured.out == "Tests: 3\\n"
`,
      extraFiles: {
        'report.py': `def print_summary(name: str, count: int) -> None:
    print(f"{name}: {count}")
`,
      },
      hiddenGrader: `from report import print_summary


def test_hidden_zero_count(capsys):
    print_summary("Bugs", 0)
    assert capsys.readouterr().out == "Bugs: 0\\n"


def test_hidden_two_words(capsys):
    print_summary("Open tasks", 12)
    assert capsys.readouterr().out == "Open tasks: 12\\n"
`,
      tips: [
        '`capsys.readouterr()` 返回 `out` 和 `err`，读取后缓冲区会清空。',
        '`print` 会自动加换行，所以精确断言时不要漏掉 `\\n`。',
        '如果函数用 logging 而不是 print，应使用 `caplog`。',
      ],
    }),
    testLesson({
      key: 'raises-match',
      title: '7.6 pytest.raises 消息匹配',
      description: '用 `pytest.raises(..., match=...)` 同时验证异常类型和错误消息。',
      code: `import pytest
from validation import parse_positive


# TODO: 测试正常值，以及 0 抛出的 "positive" 错误
def test_parse_positive():
    assert False
`,
      solution: `import pytest
from validation import parse_positive


def test_valid_positive():
    assert parse_positive("2") == 2


def test_rejects_zero():
    with pytest.raises(ValueError, match="positive"):
        parse_positive("0")
`,
      extraFiles: {
        'validation.py': `def parse_positive(raw: str) -> int:
    value = int(raw)
    if value <= 0:
        raise ValueError("value must be positive")
    return value
`,
      },
      hiddenGrader: `import pytest
from validation import parse_positive


def test_hidden_negative_is_rejected():
    with pytest.raises(ValueError, match="positive"):
        parse_positive("-3")


def test_hidden_one_is_valid():
    assert parse_positive("1") == 1
`,
      tips: [
        '`match` 是正则表达式，写普通单词即可匹配错误消息的一部分。',
        '只断言异常类型不够，消息匹配能防止“抛对了类型但原因不对”。',
        '正常路径和异常路径都要覆盖，避免只会抛错的实现蒙混过关。',
      ],
    }),
    testLesson({
      key: 'approx-average',
      title: '7.7 pytest.approx 浮点比较',
      description: '用 pytest.approx 比较浮点平均值，避免二进制浮点误差导致误报。',
      code: `import pytest
from stats import average


# TODO: 用 pytest.approx 测试 [0.1, 0.2, 0.3] 的平均值
def test_average():
    assert False
`,
      solution: `import pytest
from stats import average


def test_average_uses_approx():
    assert average([0.1, 0.2, 0.3]) == pytest.approx(0.2)


def test_average_integer_values():
    assert average([2, 4, 6]) == pytest.approx(4.0)
`,
      extraFiles: {
        'stats.py': `def average(values: list[float]) -> float:
    return sum(values) / len(values)
`,
      },
      hiddenGrader: `import pytest
from stats import average


def test_hidden_single_value():
    assert average([0.1]) == pytest.approx(0.1)


def test_hidden_negative_values():
    assert average([-1.0, 1.0]) == pytest.approx(0.0)
`,
      tips: [
        '浮点数 `0.1 + 0.2` 不一定精确等于 `0.3`，直接 `==` 容易误报。',
        '`pytest.approx(0.2)` 默认允许很小的相对误差。',
        '对金额等需要精确小数的场景，应使用 `Decimal`，而不是只靠 approx。',
      ],
    }),
    testLesson({
      key: 'tmp-path-note',
      title: '7.8 tmp_path 文件测试',
      description: '用 tmp_path 创建临时文件，测试保存与读取，避免污染项目目录。',
      code: `from notes import read_note, save_note


# TODO: 用 tmp_path 测试 save_note / read_note 往返
def test_note_round_trip():
    assert False
`,
      solution: `from notes import read_note, save_note


def test_note_round_trip(tmp_path):
    target = tmp_path / "note.txt"
    save_note(target, "hello")
    assert read_note(target) == "hello"


def test_note_is_utf8(tmp_path):
    target = tmp_path / "中文.txt"
    save_note(target, "你好")
    assert target.read_text(encoding="utf-8") == "你好"
`,
      extraFiles: {
        'notes.py': `from pathlib import Path


def save_note(path: Path, text: str) -> None:
    path.write_text(text, encoding="utf-8")


def read_note(path: Path) -> str:
    return path.read_text(encoding="utf-8")
`,
      },
      hiddenGrader: `from notes import read_note, save_note


def test_hidden_empty_note(tmp_path):
    target = tmp_path / "empty.txt"
    save_note(target, "")
    assert read_note(target) == ""


def test_hidden_overwrite(tmp_path):
    target = tmp_path / "note.txt"
    save_note(target, "old")
    save_note(target, "new")
    assert read_note(target) == "new"
`,
      tips: [
        '`tmp_path` 是 pytest 为每个测试创建的独立临时目录。',
        '用 `tmp_path / "name.txt"` 拼路径，跨平台且不需要手动清理。',
        '文件读写显式指定 UTF-8，避免中文在 Windows 默认编码下出错。',
      ],
    }),
    testLesson({
      key: 'parametrize-ids',
      title: '7.9 pytest.param 与用例 ID',
      description: '用 pytest.param 给边界用例命名，让报告直接显示 pass/fail 边界。',
      code: `import pytest
from scores import classify


# TODO: 用 pytest.param 覆盖 60 和 59，并设置 id
def test_classify():
    assert False
`,
      solution: `import pytest
from scores import classify


@pytest.mark.parametrize(
    "score, expected",
    [
        pytest.param(60, "pass", id="boundary-pass"),
        pytest.param(59, "fail", id="boundary-fail"),
    ],
)
def test_classify(score, expected):
    assert classify(score) == expected
`,
      extraFiles: {
        'scores.py': `def classify(score: int) -> str:
    return "pass" if score >= 60 else "fail"
`,
      },
      hiddenGrader: `from scores import classify


def test_hidden_zero_is_fail():
    assert classify(0) == "fail"


def test_hidden_hundred_is_pass():
    assert classify(100) == "pass"
`,
      tips: [
        '`pytest.param(value, id="...")` 可以给单个参数组合起可读的名字。',
        '边界值测试至少覆盖 59 和 60，才能证明比较符号没有写反。',
        '用例 ID 会出现在 `pytest -q` 和报告里，方便定位失败。',
      ],
    }),
    testLesson({
      key: 'test-class-cart',
      title: '7.10 测试类与 setup_method',
      description: '用测试类和 setup_method 组织购物车测试，让每个测试拿到新的 Cart。',
      code: `from cart import Cart


# TODO: 写 TestCart，用 setup_method 创建 self.cart
# 覆盖空购物车和添加商品
def test_cart():
    assert False
`,
      solution: `from cart import Cart


class TestCart:
    def setup_method(self):
        self.cart = Cart()

    def test_starts_empty(self):
        assert self.cart.total() == 0

    def test_add_increases_total(self):
        self.cart.add("book")
        assert self.cart.total() == 1
`,
      extraFiles: {
        'cart.py': `class Cart:
    def __init__(self) -> None:
        self.items: list[str] = []

    def add(self, name: str) -> "Cart":
        self.items.append(name)
        return self

    def total(self) -> int:
        return len(self.items)
`,
      },
      hiddenGrader: `from cart import Cart


def test_hidden_cart_total():
    cart = Cart()
    cart.add("book").add("pen")
    assert cart.total() == 2


def test_hidden_cart_returns_self():
    cart = Cart()
    assert cart.add("book") is cart
`,
      tips: [
        '测试类名以 `Test` 开头，pytest 才会收集。',
        '`setup_method` 在每个测试方法前运行，适合创建独立对象。',
        '测试之间不要共享同一个 Cart，否则前一个测试的商品会污染后一个。',
      ],
    }),
  ],
};

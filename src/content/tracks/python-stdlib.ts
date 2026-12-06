/**
 * Python 全栈轨道 - Phase 5 标准库实战选修。
 *
 * 10 节覆盖 pathlib、json、csv、datetime、re、collections、itertools、
 * subprocess、argparse 与 functools。全部 optional，不计入 30 节就业证书。
 */
import type { Chapter, Lesson } from '../../pages/vitest-learn/types';

const optionalLesson = (value: Lesson): Lesson => ({
  runtime: 'pytest',
  optional: true,
  ...value,
});

export const pythonStdlib: Chapter = {
  key: 'python-stdlib',
  title: 'Python 标准库实战',
  description:
    '不装第三方包也能解决大部分工程问题：路径扫描、配置合并、CSV 汇总、日期计算、正则提取、计数、分批、子进程、命令行参数与缓存。属于进阶选修，不计入当前 30 节就业证书。',
  lessons: [
    optionalLesson({
      key: 'pathlib-scan',
      title: '9.1 pathlib 递归扫描',
      description: '用 Path.rglob 找出目录下所有 Markdown 文件，返回排序后的相对路径。',
      code: `from pathlib import Path


def find_markdown(root: Path) -> list[str]:
    # TODO: 递归查找 *.md，返回相对路径并排序
    pass
`,
      solution: `from pathlib import Path


def find_markdown(root: Path) -> list[str]:
    return sorted(str(path.relative_to(root)) for path in root.rglob("*.md") if path.is_file())
`,
      grader: `from pathlib import Path
from lesson import find_markdown


def test_finds_nested_markdown(tmp_path):
    (tmp_path / "README.md").write_text("root", encoding="utf-8")
    nested = tmp_path / "docs"
    nested.mkdir()
    (nested / "guide.md").write_text("guide", encoding="utf-8")
    (nested / "note.txt").write_text("ignore", encoding="utf-8")
    assert find_markdown(tmp_path) == ["README.md", "docs/guide.md"]
`,
      hiddenGrader: `from pathlib import Path
from lesson import find_markdown


def test_hidden_empty_directory(tmp_path):
    assert find_markdown(tmp_path) == []


def test_hidden_ignores_directories_named_md(tmp_path):
    (tmp_path / "fake.md").mkdir()
    assert find_markdown(tmp_path) == []
`,
      tips: [
        '`Path.rglob("*.md")` 会递归匹配，不需要自己写 os.walk。',
        '`relative_to(root)` 只用于展示，不要拿它做安全校验。',
        '目录也可能叫 `fake.md`，`is_file()` 能排除它。',
      ],
    }),
    optionalLesson({
      key: 'json-config',
      title: '9.2 JSON 配置合并',
      description: '读取 JSON 配置文件并覆盖默认值；文件不存在时直接返回默认配置。',
      code: `import json
from pathlib import Path


def load_config(path: Path, defaults: dict) -> dict:
    # TODO: 文件存在时读取 JSON 并 update 到默认值副本
    pass
`,
      solution: `import json
from pathlib import Path


def load_config(path: Path, defaults: dict) -> dict:
    config = defaults.copy()
    if path.exists():
        config.update(json.loads(path.read_text(encoding="utf-8")))
    return config
`,
      grader: `import json
from lesson import load_config


def test_uses_defaults_when_missing(tmp_path):
    assert load_config(tmp_path / "missing.json", {"debug": False, "port": 8000}) == {"debug": False, "port": 8000}


def test_overrides_file_values(tmp_path):
    target = tmp_path / "config.json"
    target.write_text(json.dumps({"port": 9000}), encoding="utf-8")
    assert load_config(target, {"debug": False, "port": 8000}) == {"debug": False, "port": 9000}
`,
      hiddenGrader: `import json
from lesson import load_config


def test_hidden_does_not_mutate_defaults(tmp_path):
    defaults = {"debug": False}
    target = tmp_path / "config.json"
    target.write_text(json.dumps({"debug": True}), encoding="utf-8")
    load_config(target, defaults)
    assert defaults == {"debug": False}
`,
      tips: [
        '先 `defaults.copy()`，避免修改调用方传入的字典。',
        '`dict.update` 是浅合并；嵌套配置需要递归合并。',
        'JSON 解析失败时让异常抛出，比静默使用默认值更容易排查。',
      ],
    }),
    optionalLesson({
      key: 'csv-summary',
      title: '9.3 CSV 汇总',
      description: '用 csv.DictReader 读取 name,amount，返回条数与总额。',
      code: `import csv
from pathlib import Path


def summarize_csv(path: Path) -> dict[str, int]:
    # TODO: 返回 {"count": 行数, "total": amount 总和}
    pass
`,
      solution: `import csv
from pathlib import Path


def summarize_csv(path: Path) -> dict[str, int]:
    with path.open(encoding="utf-8", newline="") as handle:
        rows = list(csv.DictReader(handle))
    return {"count": len(rows), "total": sum(int(row["amount"]) for row in rows)}
`,
      grader: `from lesson import summarize_csv


def test_sums_amounts(tmp_path):
    target = tmp_path / "expenses.csv"
    target.write_text("name,amount\\nbook,20\\npen,5\\n", encoding="utf-8")
    assert summarize_csv(target) == {"count": 2, "total": 25}
`,
      hiddenGrader: `from lesson import summarize_csv


def test_hidden_empty_file_has_header(tmp_path):
    target = tmp_path / "empty.csv"
    target.write_text("name,amount\\n", encoding="utf-8")
    assert summarize_csv(target) == {"count": 0, "total": 0}
`,
      tips: [
        '`newline=""` 是 csv 模块的推荐写法，避免 Windows 换行重复。',
        '`DictReader` 用表头做 key，比按列下标更抗字段调整。',
        '金额在生产环境通常用 Decimal 或整数分，不要用 float。',
      ],
    }),
    optionalLesson({
      key: 'datetime-window',
      title: '9.4 日期区间计算',
      description: '解析 ISO 日期并计算包含首尾的天数，覆盖闰年与跨月。',
      code: `from datetime import date


def parse_date(raw: str) -> date:
    # TODO: 用 date.fromisoformat
    pass


def days_inclusive(start: str, end: str) -> int:
    # TODO: 包含首尾的天数
    pass
`,
      solution: `from datetime import date


def parse_date(raw: str) -> date:
    return date.fromisoformat(raw)


def days_inclusive(start: str, end: str) -> int:
    return (parse_date(end) - parse_date(start)).days + 1
`,
      grader: `from lesson import days_inclusive, parse_date


def test_parses_iso_date():
    assert parse_date("2026-12-06").isoformat() == "2026-12-06"


def test_counts_both_ends():
    assert days_inclusive("2026-12-01", "2026-12-06") == 6
`,
      hiddenGrader: `from lesson import days_inclusive


def test_hidden_leap_year_february():
    assert days_inclusive("2024-02-01", "2024-03-01") == 30


def test_hidden_single_day():
    assert days_inclusive("2026-12-06", "2026-12-06") == 1
`,
      tips: [
        '两个 `date` 相减得到 `timedelta`，`.days` 不包含结束日。',
        '包含首尾通常要 `+1`，先明确业务口径再写代码。',
        '`date.fromisoformat` 只接受 `YYYY-MM-DD`，解析失败会抛 ValueError。',
      ],
    }),
    optionalLesson({
      key: 'regex-extract',
      title: '9.5 正则提取邮箱',
      description: '从一段文本中提取邮箱，去重后排序，练习 re.findall 与集合。',
      code: `import re


def extract_emails(text: str) -> list[str]:
    # TODO: 提取邮箱，去重并排序
    pass
`,
      solution: `import re


def extract_emails(text: str) -> list[str]:
    pattern = r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}"
    return sorted(set(re.findall(pattern, text)))
`,
      grader: `from lesson import extract_emails


def test_extracts_and_deduplicates():
    text = "联系 a@example.com 或 b@test.cn，再次 a@example.com"
    assert extract_emails(text) == ["a@example.com", "b@test.cn"]
`,
      hiddenGrader: `from lesson import extract_emails


def test_hidden_ignores_non_email():
    assert extract_emails("没有邮箱，只有 @ 符号") == []


def test_hidden_handles_plus_and_dots():
    assert extract_emails("dev+qa@sub.example.com") == ["dev+qa@sub.example.com"]
`,
      tips: [
        '正则里的 `.` 要转义成 `\\.`，否则会匹配任意字符。',
        '`set` 去重后再 `sorted`，输出顺序才稳定。',
        '邮箱正则不可能覆盖所有 RFC 边界，工程上要按业务放宽或收紧。',
      ],
    }),
    optionalLesson({
      key: 'collections-count',
      title: '9.6 Counter 词频统计',
      description: '用正则切词并用 Counter 返回出现次数最多的 N 个词。',
      code: `from collections import Counter
import re


def top_words(text: str, limit: int) -> list[tuple[str, int]]:
    # TODO: 转小写、只保留字母、统计 top N
    pass
`,
      solution: `from collections import Counter
import re


def top_words(text: str, limit: int) -> list[tuple[str, int]]:
    words = re.findall(r"[a-z]+", text.lower())
    return Counter(words).most_common(limit)
`,
      grader: `from lesson import top_words


def test_counts_words():
    assert top_words("Python python test", 2) == [("python", 2), ("test", 1)]
`,
      hiddenGrader: `from lesson import top_words


def test_hidden_empty_text():
    assert top_words("", 3) == []


def test_hidden_limit_zero():
    assert top_words("a b c", 0) == []
`,
      tips: [
        '`Counter.most_common(n)` 已按次数降序返回列表。',
        '并列次数时保持首次出现顺序；需要严格字典序要再排序。',
        '`[a-z]+` 会忽略数字和标点，按需求决定是否保留。',
      ],
    }),
    optionalLesson({
      key: 'itertools-batches',
      title: '9.7 itertools 分批',
      description: '用 islice 把任意可迭代对象切成固定大小的批次，处理不能切片的数据流。',
      code: `from itertools import islice


def chunked(items, size: int) -> list[list]:
    # TODO: size <= 0 抛 ValueError；按 size 分批
    pass
`,
      solution: `from itertools import islice


def chunked(items, size: int) -> list[list]:
    if size <= 0:
        raise ValueError("size must be positive")
    iterator = iter(items)
    batches: list[list] = []
    while True:
        batch = list(islice(iterator, size))
        if not batch:
            return batches
        batches.append(batch)
`,
      grader: `from lesson import chunked


def test_splits_into_batches():
    assert chunked([1, 2, 3, 4, 5], 2) == [[1, 2], [3, 4], [5]]


def test_rejects_non_positive_size():
    import pytest

    with pytest.raises(ValueError):
        chunked([1], 0)
`,
      hiddenGrader: `from lesson import chunked


def test_hidden_size_larger_than_items():
    assert chunked([1, 2], 10) == [[1, 2]]


def test_hidden_accepts_generator():
    assert chunked((n for n in range(3)), 2) == [[0, 1], [2]]
`,
      tips: [
        '`islice` 消费迭代器，适合生成器、文件行、数据库游标。',
        '不能用 `len()` 或切片处理迭代器，会直接报错。',
        '`size` 必须校验，否则 `islice(..., 0)` 会死循环。',
      ],
    }),
    optionalLesson({
      key: 'subprocess-python',
      title: '9.8 subprocess 子进程',
      description: '用 sys.executable 启动一个隔离的 Python 进程，捕获标准输出并检查退出码。',
      code: `import subprocess
import sys


def run_python(code: str) -> str:
    # TODO: 用 sys.executable -c 执行，返回去掉首尾空白的 stdout
    pass
`,
      solution: `import subprocess
import sys


def run_python(code: str) -> str:
    result = subprocess.run(
        [sys.executable, "-c", code],
        capture_output=True,
        text=True,
        check=True,
        timeout=5,
    )
    return result.stdout.strip()
`,
      grader: `from lesson import run_python


def test_runs_python_code():
    assert run_python("print(2 + 3)") == "5"


def test_returns_multiline_output():
    assert run_python("print('a')\\nprint('b')") == "a\\nb"
`,
      hiddenGrader: `import pytest
from lesson import run_python


def test_hidden_non_zero_exit_raises():
    with pytest.raises(Exception):
        run_python("raise SystemExit(2)")
`,
      tips: [
        '用 `sys.executable` 而不是硬编码 `python`，保证和当前解释器一致。',
        '`check=True` 会在非零退出码时抛 CalledProcessError。',
        '必须设置 timeout，避免子进程卡死拖垮服务。',
      ],
    }),
    optionalLesson({
      key: 'argparse-parse',
      title: '9.9 argparse 命令行参数',
      description: '构建带必填参数、类型转换和默认值的命令行解析器，并返回字典。',
      code: `import argparse


def build_parser() -> argparse.ArgumentParser:
    # TODO: --name 必填，--count 为 int 默认 1
    pass


def parse_args(argv: list[str]) -> dict:
    # TODO: 返回 vars(...)
    pass
`,
      solution: `import argparse


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser()
    parser.add_argument("--name", required=True)
    parser.add_argument("--count", type=int, default=1)
    return parser


def parse_args(argv: list[str]) -> dict:
    return vars(build_parser().parse_args(argv))
`,
      grader: `import pytest
from lesson import parse_args


def test_parses_name_and_count():
    assert parse_args(["--name", "Ada", "--count", "3"]) == {"name": "Ada", "count": 3}


def test_default_count():
    assert parse_args(["--name", "Ada"])["count"] == 1


def test_requires_name():
    with pytest.raises(SystemExit):
        parse_args([])
`,
      hiddenGrader: `from lesson import parse_args


def test_hidden_count_is_int():
    assert parse_args(["--name", "Lin", "--count", "5"])["count"] == 5
`,
      tips: [
        '`required=True` 只对可选参数生效，位置参数默认就是必填。',
        '`type=int` 会自动转换，并在非法输入时让 argparse 退出。',
        '库函数不要直接读 `sys.argv`，传入 argv 才方便测试。',
      ],
    }),
    optionalLesson({
      key: 'functools-cache',
      title: '9.10 functools 缓存',
      description: '用 lru_cache 缓存递归斐波那契，观察 cache_info 的命中次数。',
      code: `from functools import lru_cache


@lru_cache(maxsize=None)
def fib(n: int) -> int:
    # TODO: 递归实现，n < 2 返回 n
    pass
`,
      solution: `from functools import lru_cache


@lru_cache(maxsize=None)
def fib(n: int) -> int:
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
`,
      grader: `from lesson import fib


def test_fib_values():
    assert fib(0) == 0
    assert fib(10) == 55


def test_cache_is_used():
    fib.cache_clear()
    fib(20)
    assert fib.cache_info().hits > 0
`,
      hiddenGrader: `from lesson import fib


def test_hidden_large_value():
    assert fib(30) == 832040
`,
      tips: [
        '`lru_cache(maxsize=None)` 等价于无上限缓存，适合纯函数。',
        '缓存参数必须可哈希；列表、字典不能直接作为参数。',
        '测试前用 `cache_clear()`，避免不同测试互相影响命中统计。',
      ],
    }),
  ],
};

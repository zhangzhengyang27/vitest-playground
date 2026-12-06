/**
 * Python 全栈轨道 - Phase 5 CI 与质量选修。
 *
 * 10 节覆盖 GitHub Actions、矩阵构建、缓存键、质量门禁、覆盖率门禁、
 * 产物命名、语义化版本、变更日志、发布门禁与流水线摘要。
 * 全部 optional，不计入 30 节就业证书。
 */
import type { Chapter, Lesson } from '../../pages/vitest-learn/types';

const optionalLesson = (value: Lesson): Lesson => ({
  runtime: 'pytest',
  optional: true,
  ...value,
});

export const pythonCi: Chapter = {
  key: 'python-ci',
  title: 'CI 与质量',
  description:
    '让每次提交都自动跑测试、lint、类型检查和覆盖率门禁，并生成可追溯的构建产物与发布摘要。属于进阶选修，不计入当前 30 节就业证书。',
  lessons: [
    optionalLesson({
      key: 'ci-workflow',
      title: '11.1 第一个 GitHub Actions',
      description: '生成 push / pull_request 触发的测试工作流：检出代码、安装 Python、缓存 pip、运行 pytest。',
      code: `def render_workflow() -> str:
    # TODO: actions/checkout@v4、setup-python@v5、pip cache、pytest
    return ""
`,
      solution: `def render_workflow() -> str:
    return """name: test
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
          cache: pip
      - run: pip install -r requirements.txt
      - run: pytest -q
"""
`,
      grader: `from lesson import render_workflow


def test_triggers_on_push_and_pr():
    text = render_workflow()
    assert "push:" in text
    assert "pull_request:" in text


def test_installs_python_and_runs_pytest():
    text = render_workflow()
    assert "actions/checkout@v4" in text
    assert "actions/setup-python@v5" in text
    assert "pytest -q" in text
`,
      hiddenGrader: `from lesson import render_workflow


def test_hidden_uses_pip_cache():
    assert "cache: pip" in render_workflow()
`,
      tips: [
        'CI 至少覆盖 push 和 pull_request，合并前才能看到结果。',
        '`setup-python` 的 `cache: pip` 能复用依赖下载缓存。',
        '先跑最快的测试，再跑构建和部署，反馈越早越便宜。',
      ],
    }),
    optionalLesson({
      key: 'ci-matrix',
      title: '11.2 测试矩阵',
      description: '用 matrix 同时测试 Python 3.11、3.12、3.13，避免只兼容当前解释器。',
      code: `def render_matrix() -> str:
    # TODO: strategy.matrix.python-version 三个版本
    return ""
`,
      solution: `def render_matrix() -> str:
    return """jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        python-version: ["3.11", "3.12", "3.13"]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: \${{ matrix.python-version }}
      - run: pip install -r requirements.txt
      - run: pytest -q
"""
`,
      grader: `from lesson import render_matrix


def test_lists_three_python_versions():
    text = render_matrix()
    assert '"3.11"' in text
    assert '"3.12"' in text
    assert '"3.13"' in text


def test_uses_matrix_variable():
    assert "matrix.python-version" in render_matrix()
`,
      hiddenGrader: `from lesson import render_matrix


def test_hidden_has_matrix_block():
    assert "strategy:" in render_matrix()
    assert "matrix:" in render_matrix()
`,
      tips: [
        '矩阵会为每个版本创建独立 job，失败时能看出具体版本。',
        '依赖有最低版本要求时，矩阵下限要覆盖你承诺支持的版本。',
        '矩阵数量越多越慢，按项目实际支持范围选择。',
      ],
    }),
    optionalLesson({
      key: 'cache-key',
      title: '11.3 依赖缓存键',
      description: '用锁文件内容生成稳定缓存键：同一锁文件命中同一键，内容变化自动失效。',
      code: `import hashlib


def cache_key(lock_text: str) -> str:
    # TODO: sha256 前 12 位，加 py- 前缀
    pass
`,
      solution: `import hashlib


def cache_key(lock_text: str) -> str:
    digest = hashlib.sha256(lock_text.encode("utf-8")).hexdigest()[:12]
    return f"py-{digest}"
`,
      grader: `from lesson import cache_key


def test_is_stable_for_same_lockfile():
    assert cache_key("fastapi==0.115") == cache_key("fastapi==0.115")


def test_changes_when_lockfile_changes():
    assert cache_key("fastapi==0.115") != cache_key("fastapi==0.116")


def test_has_prefix():
    assert cache_key("x").startswith("py-")
`,
      hiddenGrader: `from lesson import cache_key


def test_hidden_length():
    assert len(cache_key("x")) == 15
`,
      tips: [
        '缓存键应基于锁文件，而不是手写版本号，才能自动失效。',
        'SHA-256 前 12 位足够区分依赖组合，也方便阅读。',
        '缓存键不要包含分支名，否则每个分支都重新下载依赖。',
      ],
    }),
    optionalLesson({
      key: 'quality-gate',
      title: '11.4 质量门禁',
      description: '把测试失败、lint 错误和类型错误汇总成门禁结果，任一失败就阻止合并。',
      code: `def failed_stages(results: dict[str, int]) -> list[str]:
    # TODO: 按 tests、lint、types 顺序返回值为正数的阶段
    pass


def quality_gate(results: dict[str, int]) -> bool:
    # TODO: 没有任何失败阶段才通过
    pass
`,
      solution: `STAGES = ("tests", "lint", "types")


def failed_stages(results: dict[str, int]) -> list[str]:
    return [stage for stage in STAGES if results.get(stage, 0) > 0]


def quality_gate(results: dict[str, int]) -> bool:
    return not failed_stages(results)
`,
      grader: `from lesson import failed_stages, quality_gate


def test_lists_failed_stages_in_order():
    assert failed_stages({"tests": 0, "lint": 2, "types": 1}) == ["lint", "types"]


def test_gate_passes_when_clean():
    assert quality_gate({"tests": 0, "lint": 0, "types": 0}) is True


def test_gate_fails_on_any_problem():
    assert quality_gate({"tests": 1, "lint": 0, "types": 0}) is False
`,
      hiddenGrader: `from lesson import quality_gate


def test_hidden_missing_stage_is_zero():
    assert quality_gate({}) is True
`,
      tips: [
        '门禁顺序固定，报告和 UI 才能稳定展示。',
        '缺失字段按 0 处理，但生产上应要求显式上报每个阶段。',
        '质量门禁应和本地命令一致，避免“本地过、CI 不过”。',
      ],
    }),
    optionalLesson({
      key: 'coverage-gate',
      title: '11.5 覆盖率门禁',
      description: '校验覆盖率在 0–100 之间，并按阈值返回通过状态与提示。',
      code: `def coverage_ok(percent: float, threshold: float) -> bool:
    # TODO: 校验范围，percent >= threshold 才通过
    pass


def coverage_message(percent: float, threshold: float) -> str:
    # TODO: 返回 "coverage 82.0% >= 80.0%" 或失败提示
    pass
`,
      solution: `def coverage_ok(percent: float, threshold: float) -> bool:
    if not 0 <= percent <= 100 or not 0 <= threshold <= 100:
        raise ValueError("coverage out of range")
    return percent >= threshold


def coverage_message(percent: float, threshold: float) -> str:
    status = "passed" if coverage_ok(percent, threshold) else "failed"
    return f"coverage {percent:.1f}% {status} (threshold {threshold:.1f}%)"
`,
      grader: `import pytest
from lesson import coverage_message, coverage_ok


def test_passes_at_threshold():
    assert coverage_ok(80, 80) is True


def test_fails_below_threshold():
    assert coverage_ok(79.9, 80) is False


def test_rejects_out_of_range():
    with pytest.raises(ValueError):
        coverage_ok(101, 80)


def test_message_is_readable():
    assert coverage_message(82, 80) == "coverage 82.0% passed (threshold 80.0%)"
`,
      hiddenGrader: `from lesson import coverage_message


def test_hidden_failure_message():
    assert "failed" in coverage_message(50, 80)
`,
      tips: [
        '覆盖率阈值是团队契约，不是越高越好；先覆盖关键路径。',
        '行覆盖率会漏掉分支，重要模块应同时看分支覆盖率。',
        '门禁失败时输出实际值和阈值，方便定位。',
      ],
    }),
    optionalLesson({
      key: 'artifact-name',
      title: '11.6 构建产物命名',
      description: '把分支名清洗成安全的 artifact 名称，处理斜杠、空格、大小写和超长分支。',
      code: `import re


def artifact_name(branch: str) -> str:
    # TODO: 转小写，非字母数字替换为 -，合并连续 -，去首尾 -
    # 空结果返回 unknown，最长 40
    pass
`,
      solution: `import re


def artifact_name(branch: str) -> str:
    name = re.sub(r"[^a-z0-9]+", "-", branch.lower()).strip("-")
    name = re.sub(r"-+", "-", name)
    return (name or "unknown")[:40]
`,
      grader: `from lesson import artifact_name


def test_cleans_feature_branch():
    assert artifact_name("feature/Login Page") == "feature-login-page"


def test_handles_empty_branch():
    assert artifact_name("///") == "unknown"


def test_truncates_long_branch():
    assert len(artifact_name("a" * 100)) == 40
`,
      hiddenGrader: `from lesson import artifact_name


def test_hidden_collapses_repeated_separators():
    assert artifact_name("feat//a__b") == "feat-a-b"
`,
      tips: [
        'artifact 名称通常只能包含字母、数字、短横线和下划线。',
        '先替换再合并连续分隔符，顺序反了会留下双横线。',
        '截断前保留可读前缀，避免所有长分支都变成同一串。',
      ],
    }),
    optionalLesson({
      key: 'semver-bump',
      title: '11.7 语义化版本',
      description: '校验 X.Y.Z 版本并递增 patch，拒绝两位以上前导零和预发布后缀。',
      code: `import re


def is_semver(version: str) -> bool:
    # TODO: 只接受 1.2.3 形式，每段非负整数且无前导零
    pass


def bump_patch(version: str) -> str:
    # TODO: 校验后 patch + 1
    pass
`,
      solution: `import re


def is_semver(version: str) -> bool:
    return re.fullmatch(r"(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)", version) is not None


def bump_patch(version: str) -> str:
    if not is_semver(version):
        raise ValueError("invalid semver")
    major, minor, patch = (int(part) for part in version.split("."))
    return f"{major}.{minor}.{patch + 1}"
`,
      grader: `import pytest
from lesson import bump_patch, is_semver


def test_accepts_semver():
    assert is_semver("1.2.3") is True
    assert is_semver("0.0.0") is True


def test_rejects_invalid_semver():
    assert is_semver("1.2") is False
    assert is_semver("01.2.3") is False


def test_bumps_patch():
    assert bump_patch("1.2.9") == "1.2.10"


def test_bump_rejects_invalid():
    with pytest.raises(ValueError):
        bump_patch("1.2")
`,
      hiddenGrader: `from lesson import bump_patch


def test_hidden_preserves_major_minor():
    assert bump_patch("3.4.0") == "3.4.1"
`,
      tips: [
        '语义化版本的核心是 major/minor/patch 各自表达兼容性。',
        '前导零在 semver 中非法，正则要显式排除。',
        '真实项目还要处理预发布版本 `1.2.3-rc.1`，本课先聚焦稳定版。',
      ],
    }),
    optionalLesson({
      key: 'changelog-group',
      title: '11.8 变更日志分组',
      description: '按 Conventional Commits 前缀把提交分成 features、fixes、docs 三组。',
      code: `def group_commits(messages: list[str]) -> dict[str, list[str]]:
    # TODO: feat / fix / docs 分组，保留原始消息，未知前缀忽略
    pass
`,
      solution: `def group_commits(messages: list[str]) -> dict[str, list[str]]:
    groups: dict[str, list[str]] = {"features": [], "fixes": [], "docs": []}
    prefixes = {"feat": "features", "fix": "fixes", "docs": "docs"}
    for message in messages:
        prefix = message.split(":", 1)[0].strip().lower()
        group = prefixes.get(prefix)
        if group:
            groups[group].append(message)
    return groups
`,
      grader: `from lesson import group_commits


def test_groups_conventional_commits():
    groups = group_commits(["feat: add api", "fix: handle 404", "docs: update readme"])
    assert groups == {
        "features": ["feat: add api"],
        "fixes": ["fix: handle 404"],
        "docs": ["docs: update readme"],
    }


def test_ignores_unknown_prefixes():
    assert group_commits(["chore: bump", "random"])["features"] == []
`,
      hiddenGrader: `from lesson import group_commits


def test_hidden_handles_uppercase_prefix():
    assert group_commits(["FEAT: upper"])["features"] == ["FEAT: upper"]
`,
      tips: [
        '按第一个冒号切分，提交正文里的冒号不会影响分组。',
        '未知前缀先忽略，避免把 merge commit 当成功能。',
        '变更日志应面向用户，不是简单罗列所有 commit。',
      ],
    }),
    optionalLesson({
      key: 'deploy-gate',
      title: '11.9 发布门禁',
      description: '只有测试通过、覆盖率达标且没有高危漏洞时才允许部署。',
      code: `def can_deploy(report: dict) -> bool:
    # TODO: tests == "passed"，coverage >= 80，high_vulnerabilities == 0
    pass
`,
      solution: `def can_deploy(report: dict) -> bool:
    return (
        report.get("tests") == "passed"
        and float(report.get("coverage", 0)) >= 80
        and int(report.get("high_vulnerabilities", 0)) == 0
    )
`,
      grader: `from lesson import can_deploy


def test_allows_clean_report():
    assert can_deploy({"tests": "passed", "coverage": 85, "high_vulnerabilities": 0}) is True


def test_blocks_failed_tests():
    assert can_deploy({"tests": "failed", "coverage": 90, "high_vulnerabilities": 0}) is False


def test_blocks_low_coverage():
    assert can_deploy({"tests": "passed", "coverage": 79, "high_vulnerabilities": 0}) is False


def test_blocks_high_vulnerabilities():
    assert can_deploy({"tests": "passed", "coverage": 90, "high_vulnerabilities": 1}) is False
`,
      hiddenGrader: `from lesson import can_deploy


def test_hidden_defaults_block_missing_report():
    assert can_deploy({}) is False
`,
      tips: [
        '发布门禁要同时看测试、覆盖率和安全，不能只看一项。',
        '缺失字段按最保守的值处理，避免报告不完整时误放行。',
        '高危漏洞应阻断发布，中低危可以记录后分批修复。',
      ],
    }),
    optionalLesson({
      key: 'pipeline-summary',
      title: '11.10 流水线摘要',
      description: '把各阶段状态渲染成 Markdown 摘要，成功用 ✅、失败用 ❌、跳过用 ⏭️。',
      code: `def render_summary(stages: list[dict]) -> str:
    # TODO: 每行 "- ✅ name"；未知状态用 ⏭️
    pass
`,
      solution: `def render_summary(stages: list[dict]) -> str:
    icons = {"passed": "✅", "failed": "❌", "skipped": "⏭️"}
    lines = []
    for stage in stages:
        icon = icons.get(str(stage.get("status")), "⏭️")
        lines.append(f"- {icon} {stage.get('name', 'unknown')}")
    return "\\n".join(lines)
`,
      grader: `from lesson import render_summary


def test_renders_statuses():
    summary = render_summary(
        [
            {"name": "tests", "status": "passed"},
            {"name": "deploy", "status": "failed"},
            {"name": "e2e", "status": "skipped"},
        ]
    )
    assert summary == "- ✅ tests\\n- ❌ deploy\\n- ⏭️ e2e"
`,
      hiddenGrader: `from lesson import render_summary


def test_hidden_unknown_status():
    assert render_summary([{"name": "lint", "status": "weird"}]) == "- ⏭️ lint"
`,
      tips: [
        '摘要要适合直接贴到 PR 评论，Markdown 列表最通用。',
        '未知状态按跳过处理，避免因为拼写错误显示成功。',
        '生产上还应附带耗时、失败日志链接和重跑入口。',
      ],
    }),
  ],
};

/**
 * Python 全栈轨道 - Phase 5 Docker 与部署选修。
 *
 * 容器类课时不依赖 Docker daemon，而是生成并校验 Dockerfile、Compose、
 * 运行参数与发布清单，保证在无特权的 pytest 沙箱里可重复运行。
 * 全部 optional，不计入 30 节就业证书。
 */
import type { Chapter, Lesson } from '../../pages/vitest-learn/types';

const optionalLesson = (value: Lesson): Lesson => ({
  runtime: 'pytest',
  optional: true,
  ...value,
});

export const pythonDocker: Chapter = {
  key: 'python-docker',
  title: 'Docker 与部署',
  description:
    '把 FastAPI 项目装进可复现的容器：Dockerfile、多阶段构建、.dockerignore、Compose、环境变量、健康检查、备份、资源限制、上线清单与回滚。属于进阶选修，不计入当前 30 节就业证书。',
  lessons: [
    optionalLesson({
      key: 'dockerfile-basic',
      title: '10.1 第一个 Dockerfile',
      description: '生成一个可复现的 Python 3.13 Slim 镜像：安装依赖、复制代码、暴露端口并启动 uvicorn。',
      code: `def render_dockerfile() -> str:
    # TODO: FROM python:3.13-slim，安装 requirements，CMD 启动 uvicorn
    return ""
`,
      solution: `def render_dockerfile() -> str:
    return """FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
"""
`,
      grader: `from lesson import render_dockerfile


def test_uses_pinned_python_image():
    text = render_dockerfile()
    assert "FROM python:3.13-slim" in text
    assert "python:latest" not in text


def test_installs_requirements_without_cache():
    assert "--no-cache-dir" in render_dockerfile()
    assert "requirements.txt" in render_dockerfile()


def test_starts_uvicorn():
    text = render_dockerfile()
    assert "uvicorn" in text
    assert "0.0.0.0" in text
`,
      hiddenGrader: `from lesson import render_dockerfile


def test_hidden_has_workdir_and_expose():
    text = render_dockerfile()
    assert "WORKDIR /app" in text
    assert "EXPOSE 8000" in text
`,
      tips: [
        '先 COPY requirements.txt 再安装依赖，能利用 Docker 层缓存。',
        '固定 `python:3.13-slim`，不要用 `latest`，否则构建不可复现。',
        '容器内必须监听 `0.0.0.0`，只监听 127.0.0.1 时宿主机访问不到。',
      ],
    }),
    optionalLesson({
      key: 'dockerfile-multistage',
      title: '10.2 多阶段构建',
      description: '在 builder 阶段构建 wheel，在 runtime 阶段只安装 wheel，减少镜像体积。',
      code: `def render_multistage() -> str:
    # TODO: 两个 FROM，builder 构建 wheel，runtime 从 builder 复制
    return ""
`,
      solution: `def render_multistage() -> str:
    return """FROM python:3.13-slim AS builder
WORKDIR /app
COPY requirements.txt .
RUN pip wheel --no-cache-dir -w /wheels -r requirements.txt

FROM python:3.13-slim
WORKDIR /app
COPY --from=builder /wheels /wheels
RUN pip install --no-cache-dir --no-index --find-links=/wheels /wheels/*.whl
COPY . .
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
"""
`,
      grader: `from lesson import render_multistage


def test_has_builder_stage():
    text = render_multistage()
    assert "AS builder" in text
    assert text.count("FROM ") >= 2


def test_copies_wheels_from_builder():
    text = render_multistage()
    assert "COPY --from=builder" in text
    assert "--no-index" in text
`,
      hiddenGrader: `from lesson import render_multistage


def test_hidden_installs_from_local_wheels():
    assert "--find-links=/wheels" in render_multistage()
`,
      tips: [
        'builder 阶段可以有编译工具，runtime 阶段只保留运行所需文件。',
        '`--no-index` 强制离线安装，避免 runtime 又去 PyPI 下载。',
        '多阶段构建的收益是体积和攻击面，不是启动速度。',
      ],
    }),
    optionalLesson({
      key: 'dockerignore',
      title: '10.3 .dockerignore',
      description: '排除 Git、虚拟环境、缓存、密钥和测试产物，避免把无关文件打进构建上下文。',
      code: `def render_dockerignore() -> str:
    # TODO: 至少排除 .git、.venv、__pycache__、.env、*.pyc
    return ""
`,
      solution: `def render_dockerignore() -> str:
    return """.git
.venv
__pycache__
*.pyc
.env
.pytest_cache
htmlcov
tests/
"""
`,
      grader: `from lesson import render_dockerignore


def test_excludes_secrets_and_git():
    text = render_dockerignore()
    assert ".git" in text
    assert ".env" in text


def test_excludes_python_cache():
    text = render_dockerignore()
    assert "__pycache__" in text
    assert "*.pyc" in text
`,
      hiddenGrader: `from lesson import render_dockerignore


def test_hidden_excludes_test_outputs():
    text = render_dockerignore()
    assert ".pytest_cache" in text
    assert "htmlcov" in text
`,
      tips: [
        '`.dockerignore` 在构建上下文发送前生效，能显著减少传输量。',
        '不要把 `.env` 打进镜像；生产配置应由运行环境注入。',
        '测试目录是否排除取决于镜像用途，运行镜像通常不需要 tests。',
      ],
    }),
    optionalLesson({
      key: 'compose-api-db',
      title: '10.4 Compose 编排 API 与数据库',
      description: '生成 docker compose 配置：API 依赖数据库健康检查，数据库使用卷持久化。',
      code: `def render_compose() -> str:
    # TODO: services.api / services.db，db 有 healthcheck 和 volume
    return ""
`,
      solution: `def render_compose() -> str:
    return """services:
  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql://app:secret@db:5432/app
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: app
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      retries: 5
    volumes:
      - pgdata:/var/lib/postgresql/data
volumes:
  pgdata:
"""
`,
      grader: `from lesson import render_compose


def test_defines_api_and_db():
    text = render_compose()
    assert "api:" in text
    assert "db:" in text
    assert "postgres:16-alpine" in text


def test_waits_for_healthy_database():
    text = render_compose()
    assert "healthcheck:" in text
    assert "condition: service_healthy" in text
`,
      hiddenGrader: `from lesson import render_compose


def test_hidden_persists_database_volume():
    text = render_compose()
    assert "pgdata:" in text
    assert "/var/lib/postgresql/data" in text
`,
      tips: [
        '`depends_on` 只保证启动顺序，`condition: service_healthy` 才等健康检查。',
        '数据库数据必须挂卷，否则容器删除后数据一起消失。',
        '示例密码只用于本地；生产应使用密钥管理或环境变量。',
      ],
    }),
    optionalLesson({
      key: 'env-settings',
      title: '10.5 环境变量与配置校验',
      description: '从环境变量读取端口、数据库地址和调试开关，非法端口或缺失必填项直接报错。',
      code: `REQUIRED = ("DATABASE_URL",)


def load_settings(env: dict[str, str]) -> dict:
    # TODO: PORT 默认 8000，校验 1-65535；DATABASE_URL 必填
    # DEBUG=1 转 bool
    pass
`,
      solution: `REQUIRED = ("DATABASE_URL",)


def load_settings(env: dict[str, str]) -> dict:
    port = int(env.get("PORT", "8000"))
    if not 1 <= port <= 65535:
        raise ValueError("PORT out of range")
    missing = [key for key in REQUIRED if not env.get(key)]
    if missing:
        raise ValueError(f"missing: {', '.join(missing)}")
    return {
        "port": port,
        "database_url": env["DATABASE_URL"],
        "debug": env.get("DEBUG", "0") == "1",
    }
`,
      grader: `import pytest
from lesson import load_settings


def test_reads_required_settings():
    settings = load_settings({"DATABASE_URL": "postgresql://db/app", "PORT": "9000", "DEBUG": "1"})
    assert settings == {"port": 9000, "database_url": "postgresql://db/app", "debug": True}


def test_rejects_missing_database():
    with pytest.raises(ValueError, match="missing"):
        load_settings({})


def test_rejects_invalid_port():
    with pytest.raises(ValueError):
        load_settings({"DATABASE_URL": "x", "PORT": "70000"})
`,
      hiddenGrader: `from lesson import load_settings


def test_hidden_default_port():
    assert load_settings({"DATABASE_URL": "x"})["port"] == 8000
`,
      tips: [
        '环境变量永远是字符串，端口和布尔值要显式转换。',
        '启动时快速失败，比运行到第一个请求才发现配置缺失更好。',
        '不要把数据库密码写进代码或镜像，交给部署环境注入。',
      ],
    }),
    optionalLesson({
      key: 'healthcheck-contract',
      title: '10.6 健康检查契约',
      description: '实现统一健康检查判断：HTTP 200 且 JSON 中 status 为 ok 才算健康。',
      code: `def is_healthy(status_code: int, payload: object) -> bool:
    # TODO: 200 且 payload 是 dict 且 status == "ok"
    pass
`,
      solution: `def is_healthy(status_code: int, payload: object) -> bool:
    return status_code == 200 and isinstance(payload, dict) and payload.get("status") == "ok"
`,
      grader: `from lesson import is_healthy


def test_healthy_response():
    assert is_healthy(200, {"status": "ok"}) is True


def test_rejects_non_200():
    assert is_healthy(503, {"status": "ok"}) is False
`,
      hiddenGrader: `from lesson import is_healthy


def test_hidden_rejects_wrong_body():
    assert is_healthy(200, {"status": "degraded"}) is False
    assert is_healthy(200, ["ok"]) is False
`,
      tips: [
        '健康检查要同时看状态码和业务字段，避免 200 但实际不可用。',
        '不要把数据库密码、版本号等敏感信息放进健康检查响应。',
        '容器编排的 healthcheck 应使用同一个 `/health` 契约。',
      ],
    }),
    optionalLesson({
      key: 'backup-command',
      title: '10.7 数据库备份命令',
      description: '生成 docker exec + pg_dump 备份命令，处理容器名、数据库名和输出路径。',
      code: `def backup_command(container: str, database: str) -> list[str]:
    # TODO: docker exec <container> pg_dump -U postgres -d <database> -f /tmp/backup.sql
    pass
`,
      solution: `def backup_command(container: str, database: str) -> list[str]:
    return ["docker", "exec", container, "pg_dump", "-U", "postgres", "-d", database, "-f", "/tmp/backup.sql"]
`,
      grader: `from lesson import backup_command


def test_builds_pg_dump_command():
    assert backup_command("db", "app") == [
        "docker",
        "exec",
        "db",
        "pg_dump",
        "-U",
        "postgres",
        "-d",
        "app",
        "-f",
        "/tmp/backup.sql",
    ]
`,
      hiddenGrader: `from lesson import backup_command


def test_hidden_uses_given_names():
    command = backup_command("pg-prod", "orders")
    assert "pg-prod" in command
    assert "orders" in command
`,
      tips: [
        '用参数列表而不是拼 shell 字符串，避免空格和注入问题。',
        '备份文件先写容器内 `/tmp`，再用 `docker cp` 拷出或挂载卷。',
        '生产备份要加密、校验恢复，并设置保留周期。',
      ],
    }),
    optionalLesson({
      key: 'container-limits',
      title: '10.8 容器资源限制',
      description: '生成 docker run 的资源限制参数：内存、CPU、PID 上限与权限收敛。',
      code: `def run_args(memory_mb: int, cpus: float) -> list[str]:
    # TODO: 校验正数；--memory、--cpus、--pids-limit、--cap-drop=ALL
    pass
`,
      solution: `def run_args(memory_mb: int, cpus: float) -> list[str]:
    if memory_mb <= 0 or cpus <= 0:
        raise ValueError("resources must be positive")
    return [
        "--memory",
        f"{memory_mb}m",
        "--cpus",
        str(cpus),
        "--pids-limit",
        "256",
        "--cap-drop=ALL",
        "--security-opt=no-new-privileges",
    ]
`,
      grader: `from lesson import run_args


def test_sets_memory_and_cpu():
    args = run_args(512, 1.0)
    assert args[args.index("--memory") + 1] == "512m"
    assert args[args.index("--cpus") + 1] == "1.0"


def test_drops_capabilities():
    assert "--cap-drop=ALL" in run_args(256, 0.5)


def test_rejects_zero_resources():
    import pytest

    with pytest.raises(ValueError):
        run_args(0, 1)
`,
      hiddenGrader: `from lesson import run_args


def test_hidden_pid_limit():
    args = run_args(128, 0.25)
    assert args[args.index("--pids-limit") + 1] == "256"
`,
      tips: [
        '内存单位写 `512m`，不要只写数字；Docker 默认单位是字节。',
        '`--pids-limit` 能限制 fork 炸弹和进程泄漏。',
        '普通 Web 服务不需要额外 Linux capabilities，直接 `--cap-drop=ALL`。',
      ],
    }),
    optionalLesson({
      key: 'deploy-checklist',
      title: '10.9 上线前配置检查',
      description: '检查生产环境是否缺少数据库、密钥和监控配置，并返回可读的缺失清单。',
      code: `REQUIRED = ("DATABASE_URL", "SECRET_KEY", "SENTRY_DSN")


def missing_env(env: dict[str, str]) -> list[str]:
    # TODO: 返回缺失或空值的 key，保持 REQUIRED 顺序
    pass


def deployment_ready(env: dict[str, str]) -> bool:
    # TODO: 没有缺失项才就绪
    pass
`,
      solution: `REQUIRED = ("DATABASE_URL", "SECRET_KEY", "SENTRY_DSN")


def missing_env(env: dict[str, str]) -> list[str]:
    return [key for key in REQUIRED if not env.get(key)]


def deployment_ready(env: dict[str, str]) -> bool:
    return not missing_env(env)
`,
      grader: `from lesson import deployment_ready, missing_env


def test_lists_missing_keys_in_order():
    assert missing_env({"DATABASE_URL": "x"}) == ["SECRET_KEY", "SENTRY_DSN"]


def test_ready_when_all_present():
    env = {"DATABASE_URL": "x", "SECRET_KEY": "y", "SENTRY_DSN": "z"}
    assert deployment_ready(env) is True
`,
      hiddenGrader: `from lesson import deployment_ready, missing_env


def test_hidden_empty_value_is_missing():
    assert missing_env({"DATABASE_URL": "", "SECRET_KEY": "y", "SENTRY_DSN": "z"}) == ["DATABASE_URL"]
`,
      tips: [
        '必填项列表放在模块常量里，部署脚本和测试共用同一口径。',
        '空字符串和未设置应视为同类问题，避免把空密钥带上线。',
        '真实上线还应检查数据库迁移、备份和回滚开关。',
      ],
    }),
    optionalLesson({
      key: 'blue-green-rollback',
      title: '10.10 蓝绿发布与回滚',
      description: '实现蓝绿槽位切换与历史回滚，保证发布失败时能回到上一个稳定版本。',
      code: `def next_slot(active: str) -> str:
    # TODO: blue -> green，green -> blue，其它抛 ValueError
    pass


def rollback(history: list[str]) -> str | None:
    # TODO: 至少两个版本才返回倒数第二个，否则 None
    pass
`,
      solution: `def next_slot(active: str) -> str:
    if active == "blue":
        return "green"
    if active == "green":
        return "blue"
    raise ValueError("unknown slot")


def rollback(history: list[str]) -> str | None:
    return history[-2] if len(history) >= 2 else None
`,
      grader: `import pytest
from lesson import next_slot, rollback


def test_switches_slots():
    assert next_slot("blue") == "green"
    assert next_slot("green") == "blue"


def test_unknown_slot_rejected():
    with pytest.raises(ValueError):
        next_slot("red")


def test_rolls_back_to_previous():
    assert rollback(["v1", "v2"]) == "v1"
`,
      hiddenGrader: `from lesson import rollback


def test_hidden_no_history_returns_none():
    assert rollback([]) is None
    assert rollback(["v1"]) is None
`,
      tips: [
        '蓝绿发布同时保留两个环境，切换流量比原地替换更容易回滚。',
        '回滚目标应来自已验证的历史版本，不要回滚到任意字符串。',
        '真实发布还要做数据库迁移兼容，避免回滚后 schema 不匹配。',
      ],
    }),
  ],
};

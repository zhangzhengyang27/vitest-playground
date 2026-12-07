# 部署 Runbook（vitest-playground）

## 架构与部署形态

- 生产形态：服务器上 `pnpm build && pnpm preview`（Vite preview :8000，内置 `/api/run-vitest` 中间件），nginx 反代 443 → 127.0.0.1:8000。
- 运行器当前为「受限执行」：文件名白名单、最小 env、每请求独立临时目录、全局 2 并发 / 8 排队（满则 429）、60s 超时进程组 kill。
- 通用 `/api/run` 额外按账号限流：登录账号默认 1 个运行 + 1 个排队（`MAX_RUNS_PER_USER` / `MAX_RUN_QUEUE_PER_USER`），超出返回明确 429；匿名请求只受全局约束，生产仍应保留 nginx 按 IP 限流。
- Python 项目预览默认每个账号只保留 1 个容器（`MAX_PREVIEWS_PER_USER`），全局最多 4 个（`MAX_PREVIEWS`），空闲 15 分钟回收；超限返回 429。
- Java 运行器默认 `JAVA_RUNNER_MODE=auto`：服务器有 `vitest-playground-java-runner:latest` 时用一次性 Docker 容器，否则回退本机 Maven。生产建议显式设置 `JAVA_RUNNER_MODE=docker`，并在部署时构建镜像；容器使用 `--network none`、`--cap-drop ALL`、内存/CPU/PID 限制。
- 更新发布：`git pull && pnpm install --frozen-lockfile && pnpm build`，然后重启 preview 进程（建议用 systemd 或 pm2 托管，避免裸 nohup）。

## 内测数据看板

- 生产 `.env` 配置管理员白名单后重启 preview：`COMMUNITY_ADMIN_EMAILS=admin@example.com,ops@example.com`。
- 登录管理员账号访问 `/admin/metrics`；非白名单账号看到无权限提示，API 返回 403。页面带 `noindex,nofollow`，不进入 sitemap。
- 项目人工审查在 `/admin/reviews`，使用同一管理员白名单；结果存 `.data/reviews/project-reviews.json`，备份/迁移时把 `.data/reviews/` 一并纳入。
- 事件写在 `.data/analytics/events.jsonl`，保留 90 天；`lesson_open` 由客户端上报，运行、项目提交、考试与证书事件只由服务端在真实结果发生后写入。
- 备份/迁移时把 `.data/analytics/` 一并纳入；多实例部署需把事件存储换成共享数据库或事件服务，当前进程内去重不跨实例。

## 数据备份与恢复演练

`.data/` 保存账号进度、项目提交、作品集、人工审查、社区与埋点事件；`.vitest-runs/` 只是每次运行的临时目录，不需要单独备份。项目数据库（Python PostgreSQL / Java MySQL）使用独立 Docker 卷，若需要完整灾备，应同时按数据库工具做 `pg_dump` / `mysqldump`，本脚本只覆盖文件型数据。

```bash
# 备份到 backups/testlab-data-<时间戳>/，并生成逐文件 SHA-256 manifest.json
pnpm backup:data

# 恢复到默认 .data；覆盖前会生成 .data.pre-restore-<时间戳> 副本
pnpm restore:data --backup backups/testlab-data-20261206-143000 --yes

# 不碰生产数据，恢复到临时目录做演练
pnpm restore:data --backup backups/testlab-data-20261206-143000 --target .data-restore-drill --yes
```

恢复脚本会先校验清单版本、文件大小与 SHA-256，发现清单外文件或哈希不符时拒绝覆盖。`backups/` 已在 `.gitignore` 中，不要提交到仓库；生产建议把 `backups/` 放到独立磁盘或对象存储，并定期做一次 `--target` 演练。

## 依赖安全审计

发布前用 npm 官方源审计生产依赖（国内镜像通常没有 audit endpoint）：

```bash
pnpm audit --prod --registry=https://registry.npmjs.org
```

当前已通过（0 个已知漏洞）。若出现 high/critical，先用 `pnpm up <pkg>` 或 `pnpm.overrides` 升级到公告中的 patched 版本，再跑 `pnpm tsc && pnpm test && pnpm build`，不要直接在 `node_modules` 里改。

## Java Docker 运行器

首次部署或修改 `docker/java-runner/pom.xml`、`server/runner/javaRunner.ts` 的 POM 后重建：

```bash
docker build -f docker/Dockerfile.java-runner -t vitest-playground-java-runner:latest docker/java-runner
docker image inspect vitest-playground-java-runner:latest >/dev/null
```

以 preview 用户验证容器可写临时目录：

```bash
cd /path/to/vitest-playground
JAVA_RUNNER_MODE=docker pnpm vitest run tests/java-runner.test.ts
```

说明：

- 镜像内置 Maven 离线仓库；容器内使用 `mvn -o`，不会在课时运行时访问外网。
- 运行容器需要 preview 用户有 Docker 权限；建议只给该用户 Docker 组权限，并用独立主机/受限 Docker socket，避免把 Docker 控制面暴露给课程代码。
- `JAVA_RUNNER_MODE=docker` 且镜像不存在时，Java 课时会返回构建提示而不是静默回退本机；不要在未构建镜像的生产环境使用该值。
- 卡死容器排查：`docker ps --filter name=vp-java-`；正常请求结束应无残留。超时由 `JAVA_RUN_TIMEOUT`（默认 120s）触发 `docker kill`。

## Java Spring Boot 项目库与预览

项目验收和预览需要 MySQL 项目库与 Spring Boot 预热镜像：

```bash
docker compose -f docker/docker-compose.java-project-db.yml up -d
docker ps --filter name=vitest-playground-java-project-db
```

- MySQL 只在 Docker 内部网络 `vitest-playground-java-project-net` 暴露 3306，不映射宿主端口；每项目独立 database/user，密码由服务端派生，JDBC URL 只注入运行/预览容器。
- 默认 root 密码只用于本机初始化，生产应通过 `JAVA_PROJECT_DB_ROOT_PASSWORD` 覆盖；不要让该密码进入前端或 preview 进程环境变量。
- 项目验收容器前缀 `vp-java-project-`，预览容器前缀 `vp-java-preview-`；预览只绑定 `127.0.0.1` 随机端口，由 Node 反向代理，空闲 15 分钟回收，最多 4 个。
- nginx 对 `/api/project-run`、`/api/java-capstone`、`/api/java-project-preview/start` 需要较长读超时（验收/首次预览可能 60-120s）；建议 `proxy_read_timeout 300s`，并按 IP 限流，避免项目验收绕过课时限流。
- 预览代理前缀 `/api/java-project-preview/<projectKey>/` 只透传请求路径，不透传 Cookie/Authorization；不要把它和 Python 的 `/api/project-preview/` 混用。

## Java Spring 课时「运行代码」

Spring 10 节的 `mode: 'run'` 会启动真实 Spring Boot 应用，依赖 Java 运行器镜像、MySQL 项目库和可发布端口的预览网络：

```bash
docker build -f docker/Dockerfile.java-runner -t vitest-playground-java-runner:latest docker/java-runner
docker compose -f docker/docker-compose.java-project-db.yml up -d
```

- 每次运行创建独立 `vp_lesson_*` 临时库，并创建一次性容器 `vp-java-spring-preview-*`；容器同时加入 `vitest-playground-java-project-net`（访问 MySQL）和 `vitest-playground-preview-net`（发布随机端口）。
- 预览网络默认 `vitest-playground-preview-net`，可用 `PROJECT_PREVIEW_NETWORK` 覆盖；服务端在不存在时会自动 `docker network create`。MySQL 项目网络不存在时直接返回启动提示，不会静默失败。
- 容器只在宿主 `127.0.0.1` 上发布随机端口（`-p 127.0.0.1::8080`）；服务端通过 `docker port` 取真实端口后发请求，不对外暴露应用端口。
- 默认 `JAVA_SPRING_READY_TIMEOUT=90000`（首次 Maven 打包 + Spring Boot 启动），`JAVA_SPRING_HTTP_TIMEOUT=20000`；可用 `JAVA_DOCKER_IMAGE`、`JAVA_DOCKER_MEMORY`、`JAVA_DOCKER_CPUS`、`JAVA_DOCKER_PIDS` 调整镜像与资源限制。`JAVA_RUNNER_MODE=local` 不适用于 Spring 课时。
- 运行结束会 `docker rm -f` 容器并删除临时库；排查残留：

```bash
docker ps -a --filter name=vp-java-spring-preview --format '{{.Names}} {{.Status}}'
docker exec vitest-playground-java-project-db mysql -uroot -p"$JAVA_PROJECT_DB_ROOT_PASSWORD" -N -e "SHOW DATABASES LIKE 'vp_lesson_%';"
```

- nginx 的 `/api/run` 建议 `proxy_read_timeout 300s`，覆盖 Maven 打包、应用启动和接口请求；`/api/run` 也应按 IP 限流，不能只给 `/api/run-vitest` 配置。
- 真实启动验证：

```powershell
$env:JAVA_SPRING_PREVIEW_CHECK='1'; pnpm vitest run tests/java-spring-preview.test.ts
```

## nginx 限流（必须配置）

`/etc/nginx/conf.d/vitest-playground.conf`：

```nginx
# 每个 IP 每分钟最多 10 次运行请求，突发最多 3 个
limit_req_zone $binary_remote_addr zone=vitest_run:10m rate=10r/m;

server {
    listen 443 ssl;
    server_name vitest-playground.zhangzhengyang.com;
    # ... 证书等既有配置 ...

    location /api/run-vitest {
        limit_req zone=vitest_run burst=3 nodelay;
        limit_req_status 429;
        proxy_pass http://127.0.0.1:8000;
        proxy_read_timeout 600s;  # 运行器 60s 超时；2 并发消化 8 深排队最坏约 300s（4 轮等待 + 自身），600s 留缓冲避免 504
    }

    location / {
        proxy_pass http://127.0.0.1:8000;
        # COEP/COOP 由 vite preview 响应头携带，透传即可，勿在此重复 add_header
    }
}
```

生效：`nginx -t && nginx -s reload`。验证：`for i in $(seq 1 6); do curl -s -o /dev/null -w '%{http_code}\n' -X POST https://vitest-playground.zhangzhengyang.com/api/run-vitest; done` —— 若 6 次 curl 在 6 秒内连发，约第 4~5 个起应出现 429（精确序号随 nginx 版本的桶算法细节略有差异）；若全部返回 200，说明限流未生效。

## 环境变量泄露面检查（一次性，务必执行）

运行器已不再把 `process.env` 传给测试进程，但仍需确认历史暴露期内无密钥被读取过。在生产服务器上、以运行 preview 的同一用户执行：

```bash
# 1. 找到 preview 进程
pgrep -af 'vite'

# 2. 打印该进程的完整环境变量（把 <PID> 换成上一步结果）
tr '\0' '\n' < /proc/<PID>/environ | sort

# 3. 只看疑似敏感条目
tr '\0' '\n' < /proc/<PID>/environ | grep -iE 'key|token|secret|pass|cred|apikey|private'
```

判定与处置：
- 输出只有域名/端口/PATH 等公开配置 → 无泄露面，记录检查日期即可。
- 出现任何密钥/token/凭据 → 视为已泄露：立即轮换该凭据，并把新凭据改为配置文件（`chmod 600`）或 systemd `EnvironmentFile=` 注入到「不运行 preview 的」其它服务，而不是留在 preview 进程 env 里。
- 同时检查 shell 历史 / systemd unit / crontab 里是否有导出密钥的行：
  `grep -riE 'export .*(KEY|TOKEN|SECRET)' ~/.bashrc ~/.zshrc /etc/systemd/system 2>/dev/null`
  `grep -iE '(KEY|TOKEN|SECRET|PASSWORD)=' ~/.bash_history ~/.zsh_history 2>/dev/null | tail -20`
  `crontab -l 2>/dev/null | grep -iE 'key|token|secret|password'`

## 故障处理

- 跑测试一直 429：先 `pgrep -af 'vite.js preview'` 确认 preview 进程存在（正常 1-2 个：主进程 + 可能的 worker），再 `pgrep -af 'vitest.mjs' | wc -l` 看是否有卡死的 vitest 运行进程（正常应为 0）；有则确认运行器日志后重启 preview。
- 磁盘增长：`du -sh .vitest-runs` 应接近 0；若残留大量目录说明有运行被强杀后 finally 未执行，手动 `rm -rf .vitest-runs/run-*` 并提 issue 排查。
- 站点能开但测试报「无法连接运行服务」：preview 进程未启动或 nginx 上游端口不符。

# 功能落地说明（2026-12-05）

> 本文是 2026-12-05 的功能快照。后续已继续扩充：前端 37 章 / 150 课、Java 7 章 / 40 课（含 Spring Boot 10 节）、面试 40 题；当前课时统计请以项目根目录 `README.md` 与 `AGENTS.md` 为准。

对应《Vitest 实验室：产品体检与竞品分析（2026-12-05）》的 14 项借鉴清单。本文只写“怎么用、边界在哪、怎么验证”，不重复竞品分析。

## 1. 快速启动

```bash
pnpm install
pnpm dev                 # http://localhost:8000
pnpm tsc
pnpm test
pnpm test:browser
pnpm check:lessons
pnpm build && pnpm preview
```

新增脚本：

- `pnpm gen:data`：从 `src/content/tracks/*` 生成公开数据 `publicData.ts`（剥离 `solution` / `hiddenGrader` / review 答案）。
- `pnpm gen:sitemap`：生成含章节、课时、`/exam`、`/community`、`/certificate`、`/visual-lab` 的 sitemap。
- `predev` / `prebuild` / `pretsc` 会自动跑 `gen:data`。

### Python pytest 试点（新增）

```bash
docker build -f docker/Dockerfile.python-runner -t vitest-playground-python-runner:latest .
```

- 入口：`/python`，已开放 11 章 100 节（30 节就业核心 + 70 节进阶选修）；课时页 `/python/:chapterKey/:lessonKey`，项目中心 `/python/projects`。
- 通用运行接口：`POST /api/run`，body `{ trackKey, chapterKey, lessonKey, code, testName? }`。
- 运行时：`server/runner/pytestRunner.ts`，在一次性 Docker 容器中运行 Python 3.13 + pytest；镜像同时包含 FastAPI、Pydantic、HTTPX、SQLAlchemy、psycopg，非 root、限内存/CPU/进程数。普通课时无网络；Capstone 只加入项目数据库内部网络。
- 装配：`python.ts`、`python-advanced.ts`、`python-pytest-advanced.ts`、`python-database-advanced.ts`、`python-stdlib.ts`、`python-docker.ts`、`python-ci.ts` 中 `grader` 为可见测试、`hiddenGrader` 为隐藏测试；答案与隐藏测试不下发客户端；`coverage: true` 的课时会解析 pytest-cov JSON。进阶选修标记 `optional: true`，就业/结业证书只统计核心课时，完课证书统计全部 100 节。
- 验证：100 节课的 starter 必须失败、solution 必须通过（含隐藏测试）；本轮新增 30 节已逐章真实运行验证（stdlib / docker / ci 各 10 节）。
- 项目：`/python/projects` 汇总 4 个项目。Capstone 任务 API 走 `/python/project`；CLI 记账、图书借阅 REST API、FastAPI 全栈任务板在 `/python/project/:projectKey`，starter 与隐藏验收分离，`POST /api/project-run` 按 projectKey 分派，每个项目 8 项验收，结果保存在当前浏览器、不计入 30 节就业证书。
- Capstone 工作区：`/python/project`，支持 `app.py` / `test_app.py` / `README.md` 文件树、本地保存/重置、服务端隐藏验收与登录后服务端提交记录；接口 `POST /api/project-run` 负责验收，`GET/POST /api/python-capstone` 恢复/写入提交记录，项目使用独立 PostgreSQL database/role（`docker/docker-compose.project-db.yml`），`DATABASE_URL` 只在服务端注入容器。登录用户可启动 `POST /api/project-preview/start`，按用户隔离 uvicorn 容器并代理 `/api/project-preview/<project>/`，空闲 15 分钟自动停止；预览端口不直接暴露给浏览器。验收响应附带面向学习者的 `report`（8 个验收项、环境与耗时），页面可下载 Markdown。报告还包含静态代码审查：FastAPI 入口、环境变量连接串、硬编码密码、404 错误处理、自有测试数量与 README 完整度。
- Python 后端项目证书：`/python/project/certificate`，`GET /api/me/python-capstone-certificate` 核验 Python 30 节核心 + 考试 80 分 + Capstone 8/8 + 代码审查 ≥80，签发 `VP-PY-<year>-<10 位大写 hex>`；进阶选修 70 节不计入。项目记录写入 `.data/users/<id>/python-project.json`，前端不能伪造。
- 完课证书：`/completion-certificate`，`GET /api/me/completion-certificate?track=python` 统计全部 100 节（含 70 节进阶），完成即签发 `VC-` 前缀证书，不要求考试；就业/结业证书仍走 `/certificate`。
- Python 结业考试：`examBank.ts` 已加入 15 道 Python 基础、pytest、FastAPI、SQLAlchemy 与工程化题目，`/api/exam?track=python` 随机抽 10 题、80 分通过；`/certificate?track=python` 由服务端核验 30 节核心进度与考试成绩，证书页支持 Vitest/Python/Java 轨道切换。

### 前端共同基础与移动端（新增）

- `/foundation` 提供 24 节前端共同基础：从 `frontendFoundationChapters` 的 HTML、CSS、JavaScript 核心、JavaScript 进阶、TypeScript、浏览器网络 6 章各取 4 节，直接复用现有课时与 `isLessonPassed`，不复制内容。
- `AppLayout` 在 900px 以下切换为抽屉导航与移动端状态条；新增“跳到主要内容”跳转链接、`aria-current`、键盘焦点样式；面包屑从无 `href` 的 `<a onClick>` 改为真实 `<Link>`。
- `/completion-certificate` 与 `/certificate` 拆分：前者统计全部课时、无需考试；后者仍按核心课时 + 考试 80 分核验，编号前缀分别为 `VC-` 与 `VP-`。
- sitemap 增加 `/foundation`、`/python/projects`、3 个 Python 项目深链、`/completion-certificate` 与 `/testing/project/vitest-quality-gate`，当前 335 URLs。

### Playwright E2E 运行链路（新增）

- 课程：`src/content/tracks/vitest.ts` 第三十二章 `playwright-e2e`，4 节（首个 E2E、表单交互、筛选定位、`page.route` 网络拦截），课时 `runtime: 'playwright'`。
- 运行时：`server/runner/playwrightRunner.ts`，`POST /api/run` 按课时 runtime 分派。每次运行创建 `.vitest-runs/e2e-*` 独立目录和一个一次性本地夹具 HTTP 服务，再用 `@playwright/test` + 本机 Chromium 执行 `lesson.spec.ts`。
- 夹具：`server/fixtures/e2e/todo-board.html`，含任务列表、添加表单、全部/未完成/已完成筛选与 `/api/todos` 默认数据；HTML 只在服务端读取，客户端只拿到 `e2eFixture` key。
- 结果：解析 Playwright JSON reporter，返回逐用例状态、耗时、失败文件与行号；超时 60s 强制结束进程组，运行结束删除目录。
- 验证：`pnpm test` 中 `tests/playwright-runner.test.ts` 会真实启动 Chromium 跑 4 节参考答案；`pnpm check:lessons` 对 Playwright 课时只做语法门禁。
- 环境：部署机需安装 Chromium：`pnpm exec playwright install chromium`。`pnpm test:browser` 是 Vitest 浏览器模式，不是这条课程 E2E 链路。

### 真实 Next.js 运行时（新增）

- 课程：`src/content/tracks/frontend/nextjs.ts` 的 10.5–10.10，6 节（真实 App Router 页面、动态路由、Server Component 异步数据、Route Handler API、Server Actions 表单、缓存失效），课时 `runtime: 'next'`。
- 运行时：`server/runner/nextRunner.ts`。每次运行创建 `.vitest-runs/next-*` 独立目录，装配 `package.json`、`next.config.mjs`、`tsconfig.json`、`app/layout.tsx`、用户 `entry`（`app/**/page.tsx` 或 `app/**/route.ts`）与测试文件，启动真实 `next dev`；就绪后用 `@playwright/test` + 本机 Chromium 访问页面或 HTTP 接口。
- 数据变更：10.9 用 Server Action + `revalidatePath` 完成表单写入；10.10 用 `unstable_cache` + `revalidateTag` 验证普通刷新命中缓存、Server Action 后精确失效。
- 防篡改：`entry` 只允许 `app/` 下的 `.tsx/.ts`，测试固定 `lesson.spec.ts`、隐藏测试固定 `lesson.hidden.spec.ts`，全部由服务端装配；用户代码不接触 `next` 配置。
- 结果：解析 Playwright JSON reporter，返回逐用例状态、耗时、失败文件与行号；Next/Playwright 超时或退出会杀掉进程树并清理目录。
- 验证：`$env:NEXT_RUNNER_CHECK='1'; pnpm vitest run tests/next-runner.test.ts` 会真实跑 6 节参考答案与 6 节 starter（starter 必须失败）；`pnpm check:lessons` 对 Next 课时只做语法门禁。
- 环境：`pnpm install` 已包含 Next 16；仍需 Playwright Chromium。`next` 只被服务端运行器引用，不进入前端 bundle。

### Java JUnit 5 课程（新增）

- 入口：`/java`，已开放 6 章 30 节 MVP（Java 基础 8 + JUnit 5 测试 4 + 集合与泛型 5 + 面向对象进阶 4 + 函数式与常用类 5 + JUnit 5 进阶 4），课时页 `/java/:chapterKey/:lessonKey`。
- 运行时：`server/runner/javaRunner.ts`，`POST /api/run` 按 `runtime: 'junit'` 分派。每节课在 `.vitest-runs/java-*` 独立目录装配 Maven 工程。默认 `JAVA_RUNNER_MODE=auto`：检测到 `vitest-playground-java-runner:latest` 时用一次性 Docker 容器（`--network none`、内存/CPU/PID 限制、`/opt/m2` 离线缓存、`--cap-drop ALL`）运行，否则回退本机 JDK/Maven；`JAVA_RUNNER_MODE=docker` 强制容器，`local` 强制本机。
- 镜像：`docker build -f docker/Dockerfile.java-runner -t vitest-playground-java-runner:latest docker/java-runner`。Dockerfile 会先真实跑一次 SeedTest，把 JUnit 5、Mockito、Surefire 与编译插件预装进镜像；容器内 Maven 使用 `-o` 离线运行。
- 装配：`pom.xml`（JUnit 5.11.4 + Mockito 5.25.0）、可见测试 `LessonTest.java`、隐藏测试 `LessonHiddenTest.java` 均由服务端生成；用户只提交默认包中的单个 public 类，文件名走白名单。
- 课程模式：全部为 TDD，用户编辑实现，`grader` 是可见 JUnit 测试，`hiddenGrader` 覆盖边界；参考答案只存服务端。
- 考试与证书：`GET /api/exam?track=java` 从 15 道 Java 题库随机抽 10 题；Java 30 节 + 80 分可生成独立结业证书。
- 环境变量：`JAVA_RUNNER_MODE`（`auto` / `docker` / `local`，默认 `auto`）、`JAVA_DOCKER_IMAGE`、`JAVA_DOCKER_MEMORY`（默认 512m）、`JAVA_DOCKER_CPUS`（默认 1）、`JAVA_DOCKER_PIDS`（默认 256）、`DOCKER_BIN`；本机回退时使用 `MAVEN_BIN`（Windows 默认 `mvn.cmd`）、`MAVEN_REPO_LOCAL`（默认 `~/.m2/repository`）、`JAVA_RUN_TIMEOUT`（默认 120 秒）。
- 验证：`pnpm test` 默认抽 5 节真实运行；`$env:JAVA_CURRICULUM_CHECK='1'; pnpm vitest run tests/java-runner.test.ts` 会跑完 30 节参考答案。

### Java Spring Boot + JPA + MySQL 项目（新增）

- 入口：`/java/project`，项目 key `java-library-api`，标题「Capstone：图书管理 API」。
- Starter：`src/content/projects/java-library-api.ts`，10 个文件，含 `LibraryApplication`、`Book` 实体、`BookRepository`、`BookDtos`、`BookService`（TODO）、`BookController`、`ApiExceptionHandler`、`application.yml`、`BookApiTest`、`README`。
- 服务端验收：`server/projects/javaProject.ts` 隐藏注入 8 个 JUnit 5 用例（健康检查、创建、校验、ISBN 去重、搜索分页、详情/404、更新/404、删除/404）；固定 `JAVA_PROJECT_POM`（Spring Boot 3.4.1），强制覆盖 POM 与 `AcceptanceTest.java`，用户测试不参与验收运行。参考实现只存服务端。
- 数据库：`server/projects/javaDatabase.ts` + `docker/docker-compose.java-project-db.yml`，MySQL 8.4 独立实例；每个项目独立 database/user，连接串由容器环境变量注入，不进入浏览器。启动：`docker compose -f docker/docker-compose.java-project-db.yml up -d`。
- 运行：`POST /api/project-run` 的 `isJavaProject` 分支调用 `runJavaProject`；Docker 内执行 `mvn -Dtest=AcceptanceTest test`，网络仅接入 `vitest-playground-java-project-net`。
- 提交与证书：`GET/POST /api/java-capstone` 保存通过验收的记录；`GET /api/me/java-capstone-certificate` 核验 Java 30 节 + 考试 80 分 + 项目 8/8 + 代码审查 ≥80，签发 `VP-JAVA-<year>-<10 位大写 hex>`。页面 `/java/project/certificate`。
- 预览：`POST /api/java-project-preview/start|stop`，容器内 `mvn spring-boot:run`，按用户/项目隔离，空闲 15 分钟回收；代理前缀 `/api/java-project-preview/<projectKey>/`，只暴露 `/health` 与 `/api/books`。
- 验证：`$env:JAVA_PROJECT_CHECK='1'; pnpm vitest run tests/java-project.test.ts`（参考实现 8/8、starter 不通过；需 MySQL 项目库与 Docker 镜像）。

### 测试出口作品集与就业证书（新增）

- 作品集页 `/testing/portfolio`：三个必做项目（CI 质量门禁、组件库测试、API 契约）的收录状态、验收项、代码审查分、提交时间与文件哈希。
- 提交接口 `POST /api/testing/portfolio`：服务端重新装配并运行隐藏验收，只有 `report.status === 'passed'` 才写入 `.data/users/<uid>/testing-portfolio.json`；客户端 localStorage 不能代替。
- 就业证书 `/testing/certificate`：要求 Vitest 76/76 课时、结业考试 ≥ 80 分、三个项目均通过且每个项目代码审查 ≥ 80 分；`GET /api/me/testing-certificate` 服务端核验。
- 证书编号 `VP-TE-<year>-<10 位大写 hex>` 由用户、考试时间、课时数、分数与项目提交记录哈希生成。
- 边界：作品集只保存报告摘要、审查分、文件哈希与文件名，不保存完整源码；重新提交失败不会覆盖已有成功记录。

### 统一就业作品集（新增）

- 入口：`/portfolio`，登录后可见；页面 `noindex,nofollow`，不进入 sitemap。
- 汇总来源：`GET /api/python-capstone`、`GET /api/java-capstone`、`GET /api/testing/portfolio`，以及三条轨道的证书核验接口；不新增项目存储，不重新验收。
- 展示：已收录项目数（Python 1 + Java 1 + 测试出口 3）、平均代码审查分、已达证书条件数、最近提交时间；每条轨道显示验收通过数、审查分、提交时间和证书入口。
- 求职材料：登录后可生成 Markdown 并预览、复制或下载；只输出服务端已收录项目与已签发证书，未完成项目不会写入，避免在简历里夸大。
- 空状态：未提交任何项目时给出 Python Capstone / 测试出口项目入口；匿名访问显示登录提示。
- 隐私：只展示当前账号自己的服务端记录；页面不返回邮箱、代码或 IP。

### 项目人工审查（新增）

- 入口：`/admin/reviews`，只对 `COMMUNITY_ADMIN_EMAILS` 管理员开放；页面 `noindex,nofollow`，不进入 sitemap。
- 队列：从 Python/Java Capstone 记录和测试出口作品集生成，只列已通过自动验收的项目；显示学员、轨道、自动验收、自动审查分、提交时间与人工状态。
- 操作：管理员可标记“待审核 / 已通过 / 需修改”，并写 500 字以内备注；备注会展示在学员的 `/portfolio` 作品集项目卡里。
- 存储：`.data/reviews/project-reviews.json`，只保存用户 id、轨道/项目 key、状态、备注、审核人 id 与时间，不复制用户源码。人工结论绑定提交时间，重新提交后旧结论自动回到“待审核”。
- API：`GET/POST /api/admin/project-reviews`（管理员）、`GET /api/me/project-reviews`（当前用户）；中间件已同时挂到 dev 与 preview。
- 边界：人工审查是额外反馈，不改变自动验收、自动代码审查和证书判定；没有单独“审查员”角色，暂时复用管理员邮箱白名单。

### 模拟面试与自评（新增）

- 入口：`/interview`，前端、测试、Python、Java 四条轨道共 24 道题；每道题含答题要点与可能追问。
- 自评：0–3 分记录准备度（0 未准备、1 能说概念、2 能结合项目、3 能应对追问），可写项目例子/补充笔记。
- 存储：自评与笔记只写入浏览器 `localStorage`（`testlab-interview-assessment-v1`），不上传服务端，也不跨设备同步。
- 报告：按已自评题目生成 Markdown，包含分轨准备度、自评明细、待补清单；支持复制和下载。
- 隐私：页面公开可访问，不收集邮箱、代码或自由文本到服务端；导出文件由用户主动下载。

### 内测埋点与管理员看板（新增）

- 看板：`/admin/metrics`，只对 `COMMUNITY_ADMIN_EMAILS` 中的邮箱开放；非管理员只能看到无权限提示，页面带 `noindex,nofollow`，不进入 sitemap。
- 五个内测指标：第一课完成率（`vitest/html-foundations/html-page-shell` 打开→通过）、课时运行通过率、项目提交率、7 日留存、证书转化率；另展示注册/活跃/学习者数、近 14 天活跃与分轨道表现。
- 运行质量：`lesson_run` 额外记录服务端真实耗时 `durationMs`，看板展示 P95/平均耗时和按失败次数排序的课时表，便于定位慢课时与内容/运行器问题。
- 学习成果：按用户去重统计已通过课时、项目提交、考试通过和证书签发，并按前端/Python/Java 三条轨道拆分；课时只算 `passed=true` 的真实运行，项目只算服务端验收通过后写入的记录。
- 事件：`lesson_open`、`lesson_run`、`project_submit`、`exam_pass`、`certificate_issued`。`lesson_open` 由客户端上报，其余事件只由服务端在真实运行、提交、考试或证书核验后写入；客户端伪造 `lesson_run` 会返回 400。
- 隐私边界：只存账号 id、轨道/章节/课时/项目 key、`passed` 与时间戳，不存代码、邮箱、IP 或自由文本；管理员接口只返回聚合值，不返回用户明细。
- 存储：`.data/analytics/events.jsonl`，读取时保留最近 90 天；`lesson_open` 与 `certificate_issued` 在进程内按用户/对象/日期去重。单机 5–10 人内测足够；多实例部署需替换为数据库或事件服务。
- API：`POST /api/analytics`（登录后、仅 `lesson_open`）、`GET /api/admin/metrics`（管理员）。中间件已同时挂到 dev 与 preview。
- 配置：在 `.env` 中设置 `COMMUNITY_ADMIN_EMAILS=admin@example.com,ops@example.com` 后重启服务；`getSessionUser()` 返回 `isAdmin`，侧边栏出现“内测数据”。
- 验证：`pnpm vitest run tests/analytics.test.ts` 覆盖聚合口径；`pnpm test` 会跑完整回归。

## 2. 14 项清单状态

| # | 能力 | 状态 | 入口/文件 |
|---|---|---|---|
| 1 | 客户端/服务端数据拆分 | 已落地 | `scripts/gen-public-data.ts`、`publicData.ts` |
| 2 | 覆盖率/TDD marker/结果面板修复 | 已落地 | `CodeEditor.tsx`、`vitestServerRunner.ts` |
| 3 | AI 苏格拉底助教 | 已落地，无 key 本地回退 | `aiTutor.ts`、`AiHint.tsx`、`/api/ai-hint` |
| 4 | 变异测试实验室 | 已落地 | `mutationEngine.ts`、`MutationPanel.tsx`、`/api/run-mutation` |
| 5 | AI 生成测试审阅 | 已落地 | `reviewEngine.ts`、`ReviewPanel.tsx`、`/api/review` |
| 6 | 课时级 SEO | 已落地 | `usePageMeta.ts`、JSON-LD、sitemap、canonical/OG |
| 7 | 多文件项目/毕设 | 已落地 3 个多文件项目课 | `projects` 章节 |
| 8 | 账号 + 云端进度 + 分享链接 | 账号注册/登录 + 用户进度；匿名分享码保留 | `auth.ts`、`/account`、`/api/auth/*`、`/api/me/progress` |
| 9 | 证书/章节考试 | 服务端题库 + 一次性会话 + 服务端判分；Vitest/Python/Java 三轨道；Python 与 Java 后端项目证书 | `/exam`、`examBank.ts`、`exam.ts`、`certificate.ts`、`server/pythonProjectCertificate.ts`、`server/javaProjectCertificate.ts`、`/api/exam` |
| 10 | 游戏化 streak/XP/每周目标 | 已落地；每周 3/5/7 课目标，按不同课时计数，达标 +50 XP；登录后云同步 | `progress.ts`、`useCloudProgress.ts`、顶栏、进度页 |
| 11 | 浏览器模式/视觉回归 | Canvas 像素 diff + Playwright 真实浏览器测试 | `/visual-lab`、`vitest.browser.config.ts`、`tests/browser` |
| 12 | 隔离沙箱/并发扩容 | Docker 隔离运行镜像 + 原有 2 并发/8 排队 | `docker/Dockerfile.runner`、`VITEST_RUNNER_MODE` |
| 13 | 移动端/PWA | 已落地 | `manifest.webmanifest`、`sw.js`、响应式 CSS |
| 14 | 社区/导师（轻量） | 服务端社区：游标分页、举报、管理员审核队列 | `/community`、`communityStore.ts`、`/api/community` |

## 3. AI 助教

配置（可选）：

```bash
cp .env.example .env
# AI_API_URL=https://api.openai.com/v1/chat/completions
# AI_API_KEY=...
# AI_MODEL=gpt-4o-mini
```

- 只读取 `title/description/tips/grader`，**不读取** `hiddenGrader` / `solution`。
- 三层提示：概念 → 定位 → 最小改法；无 key 或调用失败时走本地回退。
- 每 IP 每分钟 20 次；相同代码+输出命中缓存。
- API：`POST /api/ai-hint`，body `{chapterKey, lessonKey, code, output, level}`。

## 4. 变异测试

- 对被测源码逐行施加一个确定性变异（比较符、逻辑符、布尔、算术），每个变异体跑一次用户测试。
- `killed` = 测试失败；`survived` = 测试仍通过；得分 = killed / total。
- **hiddenGrader 不参与**，避免隐藏测试帮忙杀变异体导致虚高。
- 基线未通过时直接返回 `baselinePassed:false`，不计算得分。
- API：`POST /api/run-mutation`，body `{chapterKey, lessonKey, code}`。
- 课程：`quality-lab/mutation-basics`、`mutation-boundaries`、`mutation-branches`。

## 5. AI 测试审阅

- 客户端只拿到 `aiCode + issues`；`correct` / `explanation` 只在提交后由服务端返回。
- 评分：命中 +，选错 -，最低 0；`score >= 80` 视为通过。
- API：`POST /api/review`，body `{chapterKey, lessonKey, selected: string[]}`。
- 课程：`quality-lab/review-happy-path`、`review-overmock`、`review-snapshot`。

## 6. Docker 隔离运行器

构建：

```bash
docker build -f docker/Dockerfile.runner -t vitest-playground-runner:latest .
```

启用：

```powershell
$env:VITEST_RUNNER_MODE="docker"
pnpm dev
# 或 pnpm preview
```

容器约束：普通课时 `--network none`，Capstone 使用 `vitest-playground-project-net` 专用网络；`--memory 512m`、`--cpus 1`、`--pids-limit 128`、`--cap-drop ALL`、`no-new-privileges`；每次运行挂载独立临时目录到 `/app/run`。

已验证：

```text
docker run --rm --network none vitest-playground-runner:latest \
  node /app/node_modules/vitest/vitest.mjs --version
→ vitest/4.1.8 linux-x64 node-v22.23.5

VITEST_RUNNER_MODE=docker + /api/run-vitest
→ success=true passed=1
```

注意：镜像内 `pnpm install` 会装全部 devDependencies（约 1GB+）；生产建议用多阶段构建或只装测试所需依赖。Docker 模式仍受 `MAX_CONCURRENT_RUNS=2 / MAX_QUEUE=8` 限制。

## 7. 账号、云端进度与分享链接

**账号（新增）**

- 入口：`/account`，顶栏右侧显示“登录”或用户名。
- 注册：昵称 + 邮箱 + 8-72 位密码；密码用 `scrypt` + 随机 salt 哈希，服务端不存明文。
- 会话：HMAC-SHA256 签名的 HttpOnly Cookie，7 天过期；`AUTH_SECRET` 未配置时自动生成 `.data/auth-secret`。
- 修改密码：校验当前密码后递增 `sessionVersion` 并换发当前会话，其它旧会话立即失效。
- 存储：`.data/users.json`（用户）与 `.data/users/<id>/progress.json`（进度/考试结果）、`.data/users/<id>/gamification.json`（XP/连学/每周目标），均已 gitignore。
- 自动同步：登录时拉取服务端进度与游戏化快照；课时、已发 XP 的课时、活跃日、本周课时取并集，每周目标按最后修改时间合并；之后课时通关/XP/周目标变化延迟 1.2 秒自动 PUT。登录当下不会用旧本机数据覆盖服务端。
- 审计：`.data/audit.log`（JSON Lines），账号页展示最近 20 条登录、改密、同步、考试、社区操作。
- API：
  - `POST /api/auth/register` `{name,email,password}`
  - `POST /api/auth/login` `{email,password}`
  - `POST /api/auth/change-password` `{currentPassword,newPassword}`
  - `POST /api/auth/logout`
  - `GET /api/auth/me`
  - `GET/PUT /api/me/progress`（必须登录）
  - `GET/PUT /api/me/gamification`（必须登录，XP/连续学习/每周目标快照）
  - `GET /api/me/audit`（必须登录）
- 社区管理员：`COMMUNITY_ADMIN_EMAILS` 指定邮箱白名单，`/api/auth/me` 的 `isAdmin` 由服务端按邮箱计算，前端只用于显示审核入口。
- 匿名同步码仍保留：`.data/progress/<CODE>.json`，`GET/PUT /api/progress?code=ABC234`，分享链接 `/progress?code=ABC234`。知道码即可读写，只适合临时分享。
- **边界**：这是单实例账号，没有邮箱验证、找回密码、OAuth、完整角色权限（只有社区管理员邮箱白名单）；审计日志是本地 JSONL，没有保留期/集中检索；生产多实例应换 Postgres + 成熟身份服务。

## 8. 考试与证书

- `/exam`：`GET /api/exam` 由服务端随机抽 10 题并创建一次性会话；`POST /api/exam` 提交答案后服务端判分，80 分通过。答案和解析不进入前端 bundle。
- 考试会话 30 分钟过期，提交一次后立即失效；重放返回 410。
- 登录用户成绩写入 `.data/users/<id>/exam.json`；`/certificate` 对登录用户只认服务端课时进度 + 服务端考试成绩，`GET /api/me/certificate` 返回是否合格、证书编号与签发时间；游客仍可用本机记录预览。
- 证书编号来自服务端哈希（用户 + 考试时间 + 课时数 + 分数），不是前端拼出来的编号。
- **边界**：单实例内存会话，服务重启会丢失未提交试卷；没有监考、防代考、题目难度等价性校准，不适合高利害认证。

## 9. 视觉回归与 Playwright 浏览器模式

- `/visual-lab`：两版 Canvas UI 逐像素 diff，可调阈值，红色标出差异。
- 已默认安装并接入真实浏览器测试：
  - 依赖：`@vitest/browser`、`@vitest/browser-playwright`、`playwright`
  - 浏览器：`pnpm exec playwright install chromium`（本机已下载 Chromium 1255 / Chrome for Testing 159）
  - 配置：`vitest.browser.config.ts`，`provider: playwright()`，实例 Chromium 1280×800
  - 用例：`tests/browser/quiz.browser.test.tsx`，验证真实布局、`requestAnimationFrame` 与 Canvas 2D
  - 命令：`pnpm test:browser`（2 tests passed）
- 日常 `pnpm test` 会排除 `tests/browser/**`，避免 happy-dom 误跑浏览器用例。

## 10. PWA 与移动端

- `public/manifest.webmanifest`、`public/sw.js`；仅生产环境注册 SW。
- 缓存策略：导航 network-first；静态资源 stale-while-revalidate；`/api/*` 永不缓存。
- 顶栏在 ≤767px 隐藏导航/进度标签，保留主题切换与进度条；课时页面包屑横向滚动。

## 11. 共享社区

- `/community`：每周挑战 + 服务端帖子墙；公开列表每页 20 条，底部“加载更多”按游标继续，不一次性拉全量。
- 浏览公开；发帖、举报、删除需要登录，删除仅限作者。
- 举报：登录用户可选垃圾广告 / 攻击辱骂 / 跑题 / 其他并补充说明；同一用户对同一帖子同时只能有一条待处理举报。
- 自动隐藏：3 个不同用户的待处理举报会让帖子自动隐藏，等待管理员审核；公开列表立即不可见。
- 作者通知：帖子被自动隐藏、被管理员隐藏/恢复/删除、有人评论，以及申诉通过/驳回时，作者会在 `/community` 的“社区通知”卡片收到站内通知，可一键全部标为已读。**不发送邮件**，也没有邮件订阅。
- 点赞：登录用户可点赞/取消，每人每帖最多一条记录；公开列表和分页结果都带 `likeCount` / `likedByMe`。
- 评论：登录用户可评论（300 字内，单用户 3 秒间隔）；评论区按帖子展开，返回最近 50 条；评论作者、帖子作者和管理员可以删除评论。评论会写站内 `post-comment` 通知给帖子作者，不发邮件。
- 申诉：作者看到隐藏通知后可提交一次申诉（待处理期间不能重复提交）；管理员在“申诉审核”卡片中通过并恢复，或驳回并维持隐藏。通过申诉会同时把该帖待处理举报标记为已解决。
- 管理员：在 `.env` 配置 `COMMUNITY_ADMIN_EMAILS=admin@example.com,teacher@example.com`，对应账号登录后 `/community` 会出现“举报审核”和“申诉审核”卡片。
- API：
  - `GET /api/community?limit=20&cursor=<createdAt:id>` → `{posts,nextCursor,total,limit}`，帖子含点赞/评论计数
  - `POST /api/community` `{text}`、`DELETE /api/community?id=...`
  - `POST /api/community/like` `{postId,liked}`
  - `GET /api/community/comments?postId=...`、`POST /api/community/comment` `{postId,text}`、`DELETE /api/community/comment?id=...`
  - `POST /api/community/report` `{postId,reason,detail?}`
  - `GET /api/community/reports`（管理员）
  - `POST /api/community/moderate` `{postId,action}`，`action` 为 `hide|restore|delete|dismiss`
  - `GET /api/community/notifications`、`POST /api/community/notifications/read` `{id?}`
  - `POST /api/community/appeal` `{postId,text}`
  - `GET /api/community/appeals`（管理员）、`POST /api/community/appeal/moderate` `{appealId,action}`，`action` 为 `accept|reject`
- 存储：`.data/community/posts.json`（最多 200 条）、`.data/community/reports.json`（最多 1000 条）、`.data/community/notifications.json`、`.data/community/appeals.json`（各最多 500 条）、`.data/community/comments.json`（最多 2000 条）、`.data/community/likes.json`（最多 5000 条）；单用户 6 秒发帖间隔。
- 审计：举报写 `community.report`，自动隐藏写 `community.auto_hide`，管理员操作写 `community.moderate`，申诉与申诉审核写 `community.appeal` / `community.appeal_moderate`，评论写 `community.comment` / `community.comment_delete`。
- **边界**：通知只有站内列表，没有邮件/推送；评论没有单独的举报入口，管理员只能在评论区删除；管理员靠环境变量邮箱而不是数据库角色；单实例 JSON 存储，公开运营前应换数据库与独立审核服务。


## 12. 验收命令

```bash
pnpm tsc
pnpm test                 # 单元与集成测试
pnpm test:browser         # 2 tests（真实 Chromium）
pnpm check:lessons        # 前端开发 150 课，0 failed
pnpm build                # 含 gen:data 与 gen:sitemap
```

Java 40 节全量真实运行：

```powershell
$env:JAVA_CURRICULUM_CHECK='1'; pnpm vitest run tests/java-runner.test.ts
```

真实 Next.js 运行验证（6 节参考答案 + 6 节 starter）：

```powershell
$env:NEXT_RUNNER_CHECK='1'; pnpm vitest run tests/next-runner.test.ts
```

生产预览 API 冒烟：

```bash
curl "http://localhost:8000/api/lesson-solution?chapterKey=basics&lessonKey=first-test"
curl -X POST http://localhost:8000/api/ai-hint -H "Content-Type: application/json" \
  -d '{"chapterKey":"basics","lessonKey":"first-test","code":"","output":"","level":1}'
curl -X POST http://localhost:8000/api/review -H "Content-Type: application/json" \
  -d '{"chapterKey":"quality-lab","lessonKey":"review-happy-path","selected":["weak-assert","no-throw"]}'

# 账号 → 进度 → 考试 → 社区（cookie 保存在 /tmp/vp-cookies.txt）
curl -c /tmp/vp-cookies.txt -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"本地测试","email":"local@example.com","password":"Passw0rd!demo"}'
curl -b /tmp/vp-cookies.txt http://localhost:8000/api/auth/me
curl -b /tmp/vp-cookies.txt -X PUT http://localhost:8000/api/me/progress \
  -H "Content-Type: application/json" \
  -d '{"progress":{"basics:first-test":{"status":"passed"}}}'
curl -b /tmp/vp-cookies.txt http://localhost:8000/api/me/progress
curl -b /tmp/vp-cookies.txt -X PUT http://localhost:8000/api/me/gamification \
  -H "Content-Type: application/json" \
  -d '{"gamification":{"xp":20,"streak":1,"lastActiveDate":"2026-12-05","activeDays":["2026-12-05"],"awarded":["vitest:basics:first-test"],"weeklyGoal":3,"weeklyGoalUpdatedAt":0,"weekKey":"2026-11-30","weekLessons":["vitest:basics:first-test"],"weeklyGoalAwarded":false}}'
curl -b /tmp/vp-cookies.txt http://localhost:8000/api/me/gamification
curl -b /tmp/vp-cookies.txt http://localhost:8000/api/me/certificate
curl -b /tmp/vp-cookies.txt http://localhost:8000/api/me/audit
curl -b /tmp/vp-cookies.txt -X POST http://localhost:8000/api/auth/change-password \
  -H "Content-Type: application/json" \
  -d '{"currentPassword":"Passw0rd!demo","newPassword":"NewPassw0rd!demo"}'
curl -b /tmp/vp-cookies.txt http://localhost:8000/api/exam
curl -b /tmp/vp-cookies.txt -X POST http://localhost:8000/api/community \
  -H "Content-Type: application/json" -d '{"text":"服务端社区冒烟"}'
curl "http://localhost:8000/api/community?limit=20"
# 点赞与评论（使用上面的 cookie，<postId> 换成公开列表里的 id）
curl -b /tmp/vp-cookies.txt -X POST http://localhost:8000/api/community/like \
  -H "Content-Type: application/json" -d '{"postId":"<postId>","liked":true}'
curl -b /tmp/vp-cookies.txt -X POST http://localhost:8000/api/community/comment \
  -H "Content-Type: application/json" -d '{"postId":"<postId>","text":"这条帖子很有帮助"}'
curl "http://localhost:8000/api/community/comments?postId=<postId>"
# 用另一个账号举报（把 <postId> 换成公开列表里的 id）
curl -b /tmp/vp-other-cookies.txt -X POST http://localhost:8000/api/community/report \
  -H "Content-Type: application/json" -d '{"postId":"<postId>","reason":"spam"}'
# 管理员邮箱账号查看队列、隐藏/恢复
curl -b /tmp/vp-admin-cookies.txt http://localhost:8000/api/community/reports
curl -b /tmp/vp-admin-cookies.txt -X POST http://localhost:8000/api/community/moderate \
  -H "Content-Type: application/json" -d '{"postId":"<postId>","action":"hide"}'
# 作者通知、申诉与管理员申诉队列
curl -b /tmp/vp-cookies.txt http://localhost:8000/api/community/notifications
curl -b /tmp/vp-cookies.txt -X POST http://localhost:8000/api/community/appeal \
  -H "Content-Type: application/json" -d '{"postId":"<postId>","text":"这是正常讨论，请复核"}'
curl -b /tmp/vp-admin-cookies.txt http://localhost:8000/api/community/appeals
```

## 2026-12-06 生产化补强

- `/testing/path`：测试工程师 6 阶段路径，覆盖全部 20 个测试章节 / 76 节；阶段进度复用本机课时进度，不复制课程内容。
- `/api/run` 按账号限流：默认 1 个运行 + 1 个排队，超出返回 429；全局仍为 2 并发 / 8 排队。
- Python 项目预览按账号限额：默认每账号 1 个、全局 4 个，空闲 15 分钟回收；超限返回 429。
- `pnpm backup:data` 生成 `.data` 备份与逐文件 SHA-256 清单；`pnpm restore:data` 校验后恢复，支持 `--target` 做恢复演练。
- 生产依赖审计：`pnpm audit --prod --registry=https://registry.npmjs.org`；已升级 `react-router-dom` 7.18.7 并覆盖 `source-map-js` 1.2.2，0 个已知漏洞。
- 反作弊：`detectRunAnomaly` 在服务端标记“有用例通过但总耗时 <250ms”的异常运行，管理员看板新增“异常通过”指标与各运行时累计时长。

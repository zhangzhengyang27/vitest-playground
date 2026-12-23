# AGENTS.md

面向 AI 编程助手（CodeBuddy / Claude Code / Cursor 等）的本项目工作指南。改动前请先读完“核心架构”与“铁律”两节。

## 项目简介

**StackGym 全栈训练场**（仓库仍名 `vitest-playground`）：基于 Vite + React + 真实 Vitest / pytest / JUnit 5 的交互式全栈开发与测试学习网站。前端轨道先学 HTML/CSS/JavaScript/TypeScript/React/工程化，再进入 Vitest/Playwright 测试专项。用户在浏览器内编写/运行代码，页面用**本机真实安装的测试运行器**实时跑测试并返回结构化结果。前端为桌面工作台布局，固定侧边栏；Python 100 节 + 4 个项目，Java 40 节（含 Spring Boot 10 节）+ 1 个项目，前端 37 章 / 150 课。

站点域名：`https://vitest-playground.zhangzhengyang.com`

当前交付范围以**桌面端**为准，移动端兼容不在验收范围内；项目不提供移动端布局或移动端验收。

## 核心架构（必读）

本项目的差异化能力是“**浏览器内运行真实 Vitest**”，实现方式**不是** WebContainer / StackBlitz CDN，而是：

1. 浏览器把用户代码 `POST /api/run`（同源 JSON）。
2. `vite.config.ts` 里的 `vitestRunnerMiddleware()` 插件把这个接口挂到 **dev 服务器与 preview 服务器** 上。
3. `vitestServerRunner.ts` 的 `handleRunVitest` 在 `.vitest-runs/run-<rand>/` 每请求独立临时目录里用 `node_modules/vitest/vitest.mjs` **真正起进程跑测试**（带 60s 超时并强制 kill，跑完即删），把 `RunResult` 返回前端。
4. 前端 `runner.ts` 的 `runVitest()` 负责请求与解析，`chapter.tsx` 的 `useRealVitest` 钩子驱动 UI。

**推论（非常重要）**：测试能力依赖 Vite 的 dev/preview 服务器及其自定义中间件。纯静态托管（Vercel 静态、GitHub Pages 等）**跑不了测试**——必须用一个包含该中间件的 Node 服务来托管，或本地 `pnpm dev` / `pnpm preview`。

### Python / 多轨运行链路

`POST /api/run` 是通用入口，body：`{ trackKey, chapterKey, lessonKey, code, mode?: 'test' | 'run', testName? }`。登录账号默认 1 个运行 + 1 个排队（`MAX_RUNS_PER_USER` / `MAX_RUN_QUEUE_PER_USER`），超出 429；匿名请求按 `anon:<IP>` 限流（每 IP 每 10 分钟 20 次），全局并发默认 2（`MAX_CONCURRENT_RUNS`）、排队默认 8（`MAX_QUEUE`），都可通过 `.env` 调整。

- `server/runner/index.ts` 按 `track.runtime` 选择适配器。`POST /api/run` 额外支持 `mode: 'run'`：前端纯 TS/JS TDD 课时与带 `preview` 的 HTML 课时由 `server/runner/codePreview.ts` 直接执行当前文件（HTML 课时追加 `lesson.preview` 示例调用），19 节 React/DOM 组件课时由 `server/runner/jsdomPreview.ts` 用 esbuild 打包当前 `.tsx` 与 `lesson.preview`，在 happy-dom + `react-dom/server` 中渲染并回传结果，Python 实战课时由 `server/runner/pytestRunner.ts` 的 `runPythonCodePreview` 在一次性容器里执行入口文件，30 节普通 Java 课时由 `server/runner/javaRunner.ts` 的 `runJavaCodePreview` 编译入口类与 `lesson.preview` 的 `Preview` 后执行 `main`，10 节 Spring Boot 课时由 `server/runner/javaSpringPreview.ts` 启动真实 Spring Boot 应用并请求接口或执行 Bean，6 节 Next 课时由 `server/runner/nextRunner.ts` 的 `runNextCodePreview` 启动真实 `next dev` 并访问 `lesson.previewUrl`；它们只回传 stdout/stderr、渲染结果或页面/接口响应，不注入测试、不记通关。`mode: 'test'`（默认）才走 Vitest/pytest/JUnit/Next 测试适配器。
- 测试专项 79 节（前端 63、Python 16）没有可见 `grader`，通过 `demo` 字段提供自包含演示脚本：前端由 `server/runner/testDemo.ts` 调用 `nodeScript.ts` 执行 `demo`，Python 由 `pytestRunner.ts` 的 `runPythonTestDemo` 在一次性容器里执行 `test_demo.py`，可 import 课时 `extraFiles`。示例只打印被测行为，不执行编辑器里的测试文件；UI 按钮文案为「运行示例」，测试仍走 `mode: 'test'`。课程数据在 `vitest-test-demos.ts` / `python-test-demos.ts`，覆盖基线由 `tests/code-preview-coverage.test.ts` 锁定为 211 节运行代码 + 79 节运行示例 = 290。
- `server/runner/vitestAdapter.ts` 包装现有 `vitestServerRunner`；`server/runner/pytestRunner.ts` 负责 Python 文件装配、pytest 容器执行与 JSON 报告解析。
- Python 运行在 `docker/Dockerfile.python-runner` 构建的镜像里：Python 3.13 + pytest + pytest-json-report + FastAPI + Pydantic + HTTPX + SQLAlchemy + psycopg，非 root、限内存/CPU/进程数，每请求独立 `.vitest-runs/pytest-*` 目录。普通课时无网络；Capstone 仅加入项目数据库专用网络。
- Python 30 节就业核心 + 70 节进阶选修在 `src/content/tracks/python.ts`、`python-advanced.ts`（工程/FastAPI 进阶）、`python-pytest-advanced.ts`（测试编写进阶）、`python-database-advanced.ts`（SQL/SQLAlchemy 进阶）、`python-stdlib.ts`（标准库）、`python-docker.ts`（Docker/部署）与 `python-ci.ts`（CI/质量）；进阶课 `optional: true`，就业/结业证书只统计核心课时，完课证书统计全部课时。`grader` 是可见 pytest 文件，`hiddenGrader` 是隐藏测试，`entry` 默认 `lesson.py`。`coverage: true` 会从 pytest-cov JSON 读取覆盖率。
- Java 40 节在 `src/content/tracks/java.ts`（7 章：Java 基础、JUnit 5、集合与泛型、面向对象、函数式与常用类、JUnit 5 进阶、Spring Boot 与 JPA 实战）。Spring 10 节在同目录 `java-spring.ts`，`runtime: 'java-spring'`，使用真实 Spring Boot 3.4.1 + Web/Validation/JPA/MySQL；`server/runner/javaRunner.ts` 的 `JAVA_SPRING_POM` 与 `buildJavaSpringLessonFiles()` 装配固定包 `com.stackgym.lesson`，自动生成 `TestApplication` 与 MySQL 配置。Spring 课时与 Java Capstone 共用 `docker/docker-compose.java-project-db.yml` 的 MySQL 实例，每次课时运行由 `server/projects/javaDatabase.ts` 创建独立临时库，跑完即删除；`@DataJpaTest` 显式关闭内存库替换，真实走 MySQL。普通 Java 课时装配成 Maven 工程，在 `.vitest-runs/java-*` 运行 `mvn test` 并解析 Surefire XML；`grader` 是可见 JUnit 测试，`hiddenGrader` 只在服务端注入，`entry` 默认 `Lesson.java`。30 节普通 Java 课时还在 `java-previews.ts` 提供 `Preview` 示例（调用课时公开 API 并打印结果），`mode: 'run'` 会编译入口类与 `Preview.java` 后执行 `main`，走 `.vitest-runs/java-preview-*`，不装配 JUnit；Spring 10 节用 `springPreview: true` 标记，`mode: 'run'` 由 `server/runner/javaSpringPreview.ts` 在一次性 Docker 容器中 `mvn package` 后启动真实 Spring Boot 应用，Controller/异常/CORS 课时发真实 HTTP 请求，Service/JPA/事务/配置课时通过 `PreviewRunner` 执行真实 Bean，结束后停止容器并删除临时 MySQL 库。普通 Java 课时默认 `JAVA_RUNNER_MODE=auto`：检测到 `vitest-playground-java-runner:latest` 时在一次性 Docker 容器中离线运行（`--network none`、内存/CPU/PID 限制、`/opt/m2` 预热），否则回退本机 JDK 21+ / Maven 3.9+；Spring 课时固定要求 Docker 与 MySQL，`JAVA_RUNNER_MODE=local` 只适用于普通 Java 课时。镜像在 `docker/Dockerfile.java-runner`，`pom.xml` 必须与 `JAVA_POM`、`spring-pom.xml` 必须与 `JAVA_PROJECT_POM` 保持一致（测试会校验）。
- 测试出口作品集在 `/testing/portfolio`：`POST /api/testing/portfolio` 由服务端重跑隐藏验收，只有通过才写入 `.data/users/<uid>/testing-portfolio.json`；记录验收明细、代码审查、文件哈希。`GET /api/testing/portfolio` 读取记录，返回 `required`（三个测试出口项目）与 `optional`（前端应用 Capstone，仅展示，不计入测试证书）。
- 测试工程师路径在 `/testing/path`：`testingPath.ts` 把 Vitest 全部 20 个测试章节（76 节）重组为 6 个阶段，只做导航与进度聚合，不复制课时内容；顶部按本机进度显示“继续下一节”并直达下一课时，阶段卡片标记当前/未开始/进行中/已完成；`tests/testing-path.test.ts` 锁定章节全覆盖、无重复、总课时 76 与阶段产出文案。
- 测试工程师就业证书在 `/testing/certificate`：`GET /api/me/testing-certificate` 在 Vitest 76 课测试专项（`chapter.category === 'testing'`）+ 考试 80 分基础上，要求三个测试出口项目均收录且代码审查 ≥80；前端应用 Capstone 只在作品集附加展示，不计入该证书。与原有 `certificate.ts` 的结业证书分开，避免改变旧证书语义。前端基础章节 `category: 'foundation'` 不计入测试工程师证书。
- Capstone 项目工作区在 `/python/project`：starter 在 `src/content/projects/python-task-api.ts`，服务端验收与参考实现只在 `server/projects/taskApiProject.ts`；运行入口为 `POST /api/project-run`，文件走 allowlist 校验，验收测试强制服务端覆盖。登录后走 `POST /api/python-capstone` 提交，服务端重新验收通过才写入 `.data/users/<uid>/python-project.json`；`GET /api/python-capstone` 恢复记录。项目数据库由 `server/projects/database.ts` 管理，使用 `docker/docker-compose.project-db.yml` 的独立 PostgreSQL 实例，每项目独立 database/role，`DATABASE_URL` 只注入容器。`buildProjectReport` 只读取 `test_acceptance.py` 的结果，避免用户同名测试覆盖验收项；`buildProjectReview` 提供静态代码审查规则（连接串、错误处理、自有测试、README）。Python 项目证书在 `/python/project/certificate`，由 `server/pythonProjectCertificate.ts` 核验 30 节 + Python 考试 80 + 项目验收 8/8 + 代码审查 ≥80，签发 `VP-PY-` 证书。
- Java Spring Boot 项目在 `/java/project`（key `java-library-api`）：starter 在 `src/content/projects/java-library-api.ts`，服务端隐藏验收/参考实现/代码审查只在 `server/projects/javaProject.ts`，固定 POM 为 `JAVA_PROJECT_POM`。`POST /api/project-run` 先按 `isVitestProject`、`isJavaProject` 分派；验收在 Docker 内运行 `-Dtest=AcceptanceTest`，强制覆盖 `pom.xml` 与验收测试并删除用户测试。MySQL 隔离库由 `server/projects/javaDatabase.ts` 管理，使用 `docker/docker-compose.java-project-db.yml` 的独立实例，一项目一 database/user，JDBC 只注入容器。项目记录走 `POST/GET /api/java-capstone`，证书走 `GET /api/me/java-capstone-certificate`，预览走 `/api/java-project-preview/start|stop`（与 Python 的 `/api/project-preview` 分开）。
- Python 项目中心在 `/python/projects`，通用工作区 `/python/project/:projectKey`：3 个无外部数据库项目 starter 在 `src/content/projects/python-mini-projects.ts`，隐藏验收与参考实现只在 `server/projects/pythonMiniProjects.ts`；`PYTHON_MINI_PROJECTS` 合并进 `PYTHON_PROJECTS`，`POST /api/project-run` 按 projectKey 分派。验收在一次性 Python 容器中运行 8 项隐藏用例，结果只保存在浏览器，不计入 30 节就业证书；Capstone 任务 API 仍走 `/python/project` 的服务端提交与项目证书。
- 前端共同基础页在 `/foundation`（`FoundationPage.tsx`）：从 `frontendFoundationChapters` 选 6 章 × 4 节共 24 节，使用现有课时与 `isLessonPassed`，不复制课程内容。
- 前端应用篇在 `src/content/tracks/frontend/application.ts`：5 章 × 4 节（响应式界面、DOM 与浏览器渲染、表单与鉴权、Web 安全、部署与持续交付），合并进 `frontendFoundationChapters`；章节导读、章节检查题库分别同步到 `chapterGuides.ts` 与 `chapterQuiz.ts`。
- 前端应用 Capstone 在 `/frontend/project/frontend-app-capstone`：公开 starter 在 `src/content/projects/vitest-frontend-app.ts`，隐藏 6 项验收与参考实现只在 `server/projects/frontendAppProject.ts`；`POST /api/project-run` 经 `VITEST_PROJECTS` 分派，React + happy-dom + Testing Library 验收路由、API、表单与错误态。
- 社区种子帖在 `communityStore.ts`：首次读取空 `posts.json` 时写入 4 条官方帖并写 `.data/community/.seeded` 标记，之后不再覆盖用户内容。
- 证书拆分：`/completion-certificate` 由 `evaluateCompletionCertificate`（`certificate.ts`）统计全部课时（含 optional），API 为 `GET /api/me/completion-certificate`，编号前缀 `VC-`；`/certificate` 的就业/结业证书仍走 `evaluateCertificate`，只统计核心课时并要求考试 80 分，编号前缀 `VP-`。
- 应用壳层：`AppLayout` 为固定侧边栏 + 顶部状态条；含“跳到主要内容”链接、`aria-current`、键盘焦点样式。新增页面时同步 `PAGE_LABELS` 与 sitemap。
- 布局范围：仅提供桌面端布局，不包含移动端抽屉、移动端状态条或窄屏媒体查询；不把移动端适配列入验收项。
- 前端加载（2026-12 优化）：`app.tsx` 全部路由改为 `React.lazy` + `Suspense`，首屏只加载 `Welcome`；首页与轨道总览读 `catalogData.ts`（章节/课时标题 + 数量），只有进入课时页才加载 `publicData.ts` 与课程正文。Monaco 仍只在编辑器挂载时加载。本地进度 `progress.ts` 改为模块级缓存 + 250ms 防抖写 localStorage，并提供 `flushProgress()` 供 `pagehide` / `beforeunload` 调用；云同步失败只提示一次（配额类错误额外说明 1MB 上限），不再每次运行刷控制台。`public/sw.js` 的导航请求只缓存根路径 `/`，不再为每个课时 URL 存一份 index.html（缓存无限膨胀），离线统一回退到 `/`。
- 测试出口项目在 `/testing/project` 与 `/testing/project/:projectKey`：质量门禁 starter 在 `src/content/projects/vitest-quality-gate.ts`，组件库 starter 在 `src/content/projects/vitest-component-library.ts`，API 契约 starter 在 `src/content/projects/vitest-api-contract.ts`；服务端隐藏验收与参考实现只在 `server/projects/qualityGateProject.ts`；`POST /api/project-run` 按 projectKey 分派到 Vitest 沙箱，验收报告只统计各项目 `acceptancePath` 的结果，代码审查按项目分别检查门禁规则、Button 语义或 API 客户端契约。
- MSW 2.x 放在 `dependencies` 供课程用户代码在服务端沙箱 `import 'msw/node'`；它不会进入前端 bundle。修改 MSW 主版本前先确认与 `@vitest/mocker` 的 peer 范围兼容。
- Playwright E2E 课时在 `src/content/tracks/vitest.ts` 的第三十二章，`runtime: 'playwright'`、`e2eFixture` 指向 `server/fixtures/e2e/*.html`。`server/runner/playwrightRunner.ts` 为每次运行启动一次性夹具 HTTP 服务，在 `.vitest-runs/e2e-*` 里用 `@playwright/test` 驱动本机 Chromium，解析 JSON reporter；浏览器路径由 `chromium.executablePath()` 显式传入，部署机需先 `pnpm exec playwright install chromium`。课时页统一走 `/api/run`，不要再假设只有 Vitest。
- 真实 Next.js 课时在 `src/content/tracks/frontend/nextjs.ts` 的 10.5–10.10，`runtime: 'next'`、`entry` 指向 `app/**/page.tsx` 或 `app/**/route.ts`。`server/runner/nextRunner.ts` 在 `.vitest-runs/next-*` 装配最小 Next 工程，启动真实 `next dev`，再用 Playwright Chromium 验证页面、Route Handler、Server Actions 与缓存失效；`grader` 是可见 Playwright 测试，`hiddenGrader` 只在服务端注入。`chapter.tsx` 对 Next 课时使用 `entry` 作为编辑器文件名。部署机需安装 Next 16（`pnpm install` 已包含）与 Playwright Chromium。
- 项目预览在 `server/projects/preview.ts`：`POST /api/project-preview/start|stop`，按登录用户 + 项目 key 启动 uvicorn 容器，Node 反向代理隐藏容器端口；预览仅当前登录账号可访问，默认每账号 1 个（`MAX_PREVIEWS_PER_USER`）、全局 4 个（`MAX_PREVIEWS`），空闲 15 分钟回收。
- 考试题库在 `examBank.ts`（Vitest 与 Python），服务端 `exam.ts` 按 `?track=` 随机组卷、判分；证书在 `certificate.ts`，按 `track:chapter:lesson` 核验服务端进度与考试成绩。
- 内测埋点在 `server/analytics.ts`：事件写 `.data/analytics/events.jsonl`，保留 90 天；客户端只允许 `POST /api/analytics` 上报 `lesson_open`，`lesson_run` / `project_submit` / `exam_pass` / `certificate_issued` 只在服务端真实结果发生后写入。`GET /api/admin/metrics` 仅 `COMMUNITY_ADMIN_EMAILS` 白名单账号可读，页面 `/admin/metrics` 不进入 sitemap。除漏斗、运行质量与留存外，`outcomes` 按用户去重统计已通过课时、项目提交、考试通过、证书签发并分轨道展示。事件只记录账号 id 与课时/项目 key、通过状态、耗时，不记录代码、邮箱或 IP；`lesson_run` 的 `durationMs` 由服务端测量，用于 P95、运行时累计时长、异常通过检测与失败课时排行。`detectRunAnomaly` 在 `server/runner/core.ts` 标记“有用例通过但总耗时 <250ms”的异常运行，管理员看板展示为“异常通过”，仅作人工复核线索，不自动判作弊。
- 项目人工审查在 `server/projectReviews.ts`：`GET/POST /api/admin/project-reviews` 仅管理员可用，队列从 Python/Java 项目记录和测试出口作品集生成；状态存 `.data/reviews/project-reviews.json`，只记录 `approved` / `changes_requested` / `pending`、500 字以内备注、审核人、时间和对应提交时间，不复制源码；重新提交后旧结论自动失效。`GET /api/me/project-reviews` 供 `/portfolio` 展示当前账号的人工状态；页面 `/admin/reviews` 不进入 sitemap，人工审查不改变自动验收、代码审查和证书判定。

### 运行契约

`POST /api/run` 是唯一运行入口（旧的 `/api/run-vitest` 已下线，前端无调用方）：

```json
{ "trackKey": "vitest", "chapterKey": "basics", "lessonKey": "first-test", "code": "...", "mode": "test" }
```

返回 `RunResult`（`src/pages/vitest-learn/types.ts`）：`{ success, passed, failed, output, tests[], markers[], coverage? }`。

**判分守卫（2026-12 加固）**：Vitest 的 `success` 必须是 `exitCode === 0 && failed === 0 && numFailedTestSuites === 0 && passed > 0`。此前只判断 `failed === 0`，导致「模块 import 失败」「全部 it.skip」「空 spec」都返回 `success: true`，前端会直接记通关。pytest / Playwright / JUnit 一直有 `passed > 0` 守卫，Vitest 之前是唯一缺口。

**测试装配在服务端完成（防篡改）**：`grader` / `hiddenGrader` / `extraFiles` / 运行环境 / coverage / benchmark 均由服务端按课时数据（`vitest.ts`）装配，客户端只能提交课时 key 与当前代码；`code` 之外任何注入尝试会被 400 拒绝。

**示例课守卫（2026-12 加固）**：没有 `grader` / `hiddenGrader` 的 Vitest / Playwright 课时（共 63 节，判定统一收口在 `src/pages/vitest-learn/exampleLesson.ts` 的 `isExampleLesson`），初始 `code` 本身就是可运行示例，原样点「运行测试」也会 `passed > 0`。守卫分三层，口径一致（必须相对初始示例有非空白改动，断言型课时还要求至少一条 `expect(`）：① 普通 Vitest 与变异测试课时由 `buildLessonFiles` 额外写入 `lesson.initial.txt` 和隐藏守卫 spec `lesson.hidden.spec.*`（变异引擎会删掉隐藏 spec，不影响变异得分）；② benchmark 课时走 bench 表格解析，由 `vitestAdapter.run` 入口预检（只要求代码改动，不要求 `expect`）；③ Playwright 课时由 `playwrightAdapter.run` 入口预检。未通过时不算通过、不记通关，输出含「本课是示例课」。`gen-public-data.ts` 在剥离 `hiddenGrader` 之前计算并写出公开字段 `exampleGuard: true`，课时页据此显示「示例课」标签与练习说明。新增示例课时不需要额外字段，自动生效。

### 进度与证书可信化（2026-12 加固）

- **通关是服务端事实**：`/api/me/progress` 的 PUT 只同步代码草稿（`code` / `lastRunAt`），客户端提交的 `status: 'passed'` 会被丢弃，也无法撤销服务端已记录的通关。真正的写入点是 `/api/run` 在 `mode: 'test'` 且 `success && passed > 0` 后调用 `progressStore.markLessonPassed()`。证书仍读同一份 progress，但内容只能由真实运行产生。
- **游戏化数据**：`awarded` / `weekLessons` 只保留服务端已通关的课时，`xp` 上限为 `awarded.length * 20 + 50`（每周目标奖励）；连续天数等展示字段不做校验，也不参与证书。
- **答案鉴权**：`GET /api/lesson-solution` 需要登录；`/api/run-mutation`、`/api/project-run` 同样要求登录，避免匿名占用执行资源。
- **原子写与串行化**：所有 JSON 落盘走 `server/atomicJson.ts`（唯一临时名），同一用户的读-改-写用 `progressStore.withUserLock()` 串行化。此前固定 `${file}.${pid}.tmp` 在并发下会 rename ENOENT（实测 12 个并发 PUT 有 5 个 500）。
- **可信客户端 IP**：`server/http.ts` 的 `clientIp()` 默认只认 `socket.remoteAddress`，只有 `TRUST_PROXY=true` 时才信任 `X-Forwarded-For`。反代部署必须在 `.env` 里设置 `TRUST_PROXY=true`，否则所有用户共享同一个限流桶。
- **.env 加载顺序**：`server/envBootstrap.ts` 在 `vite.config.ts` 第一行被 import，先解析 `.env` / `.env.local` 注入 `process.env`，之后才加载各 handler 模块。否则 `MAX_RUNS_PER_USER`、`MAX_PREVIEWS`、`PYTEST_RUNNER_IMAGE` 这类**模块顶层**常量读不到文件值（只能靠 shell 环境变量，重启也不生效）。新增服务端模块时不要在 import 阶段依赖 env 的“已经注入”，也不要删掉这行 import。

两种课时模式（装配规则见 `vitestServerRunner.ts` 的 `buildLessonFiles`）：
- **普通模式**：`code` 即用户编写的测试文件（`lesson.spec.ts`）。
- **TDD 模式**（数据里存在 `grader`）：`code` 为用户实现（`lesson.ts`），`grader` 为可见测试（`lesson.spec.ts`，主校验），`hiddenGrader` 为隐藏测试（`lesson.hidden.spec.ts`，不展示、防作弊）。
- **Next 课时**（`runtime: 'next'`）：`code` 写入 `entry`（如 `app/page.tsx` / `app/api/health/route.ts`），`grader` / `hiddenGrader` 是 Playwright 测试，由 `nextRunner` 启动真实 Next 后执行；文件白名单在服务端校验。
- jsdom 课时（`environment: 'jsdom'`）：装配时向 spec/hidden 注入 `// @vitest-environment happy-dom` 并使用 `.tsx`（React 组件测试）；带 `previewKind: 'jsdom'` 的 19 节组件/DOM 课时还可由 `jsdomPreview.ts` 独立渲染一次。编辑器显示 `lesson.ts` 而产物是 `lesson.tsx`，失败标记按「去目录去扩展名的基名」匹配（`src/pages/vitest-learn/markers.ts`），否则标记会被全部过滤。

## 技术栈

- 构建：Vite 6、TypeScript 6、@vitejs/plugin-react
- 前端：React 19、react-router-dom 7、antd 6 + @ant-design/icons、@monaco-editor/react + monaco-editor
- 测试：vitest 4 + happy-dom（组件/环境）、@playwright/test + Chromium（课程 E2E / Next 页面验证）、Next.js 16（真实 App Router 运行时）、@vitest/coverage-v8、@vitest/ui
- 包管理器：**pnpm**（Node ≥ 22）。**不要提交 `package-lock.json`**，只用 `pnpm-lock.yaml`。

## 常用命令

```bash
pnpm install          # 安装依赖（含 vitest，测试运行所必需）
pnpm exec playwright install chromium  # Playwright E2E 课程所需浏览器
pnpm dev              # 开发服务器 :8000（已注入 COEP/COOP 头）
pnpm build            # 生产构建到 dist/
pnpm preview          # 预览构建产物 :8000（同样挂载 /api/run 等接口）
pnpm tsc              # 仅类型检查（无 emit）
pnpm test             # 跑本仓库自身测试（vitest run）
pnpm vitest run tests/analytics.test.ts # 只跑内测指标聚合
pnpm test:watch       # vitest watch
pnpm test:ui          # vitest UI
pnpm test:coverage    # 覆盖率
pnpm backup:data      # 备份 .data 并生成 SHA-256 清单
pnpm restore:data --backup <备份目录> --target .data-restore-drill --yes  # 恢复演练
pnpm audit --prod --registry=https://registry.npmjs.org  # 生产依赖漏洞审计
```

真实 Next.js 运行验证（会启动 12 次 next dev，约 2–3 分钟）：

```bash
NEXT_RUNNER_CHECK=1 pnpm vitest run tests/next-runner.test.ts
```

Windows PowerShell：

```powershell
$env:NEXT_RUNNER_CHECK='1'; pnpm vitest run tests/next-runner.test.ts
```

Next.js 6 节「运行代码」验证（真实启动 6 次 next dev）：

```powershell
$env:NEXT_PREVIEW_CHECK='1'; pnpm vitest run tests/next-code-preview.test.ts
```

React/DOM 19 节「运行代码」验证（esbuild + happy-dom + react-dom/server）：

```powershell
$env:JSDOM_PREVIEW_CHECK='1'; pnpm vitest run tests/jsdom-code-preview.test.ts
```

测试专项 79 节「运行示例」验证（前端 63 节全部执行 + Python 16 节真实容器）：

```powershell
$env:TEST_DEMO_CHECK='1'; $env:PYTHON_DEMO_CHECK='1'; pnpm vitest run tests/test-demo.test.ts
```

Python pytest 试点需要先构建镜像（只需一次，改 Dockerfile 后重建）：

```bash
docker build -f docker/Dockerfile.python-runner -t vitest-playground-python-runner:latest .
```

Java Docker 运行器镜像（推荐；改名或改 POM 后重建）：

```bash
docker build -f docker/Dockerfile.java-runner -t vitest-playground-java-runner:latest docker/java-runner
```

普通 Java 课时默认 `JAVA_RUNNER_MODE=auto`：镜像存在则容器运行，否则本机 Maven。生产建议 `JAVA_RUNNER_MODE=docker`；已有镜像时可加 `JAVA_RUNNER_MODE=local` 跳过容器调试普通 Java 课时（Spring 课时不适用）。

Python 全量课程校验（会真实启动 100 个容器，默认不在 `pnpm test` 中运行）：

```powershell
$env:PYTHON_CURRICULUM_CHECK='1'; pnpm vitest run tests/python-curriculum.test.ts
```

Python 课时独立运行验证（真实容器，默认跳过）：

```powershell
$env:PYTHON_PREVIEW_CHECK='1'; pnpm vitest run tests/python-code-preview.test.ts
```

Java 课时独立运行验证（真实编译并执行 Preview，默认跳过）：

```powershell
$env:JAVA_PREVIEW_CHECK='1'; pnpm vitest run tests/java-code-preview.test.ts
```

Capstone 项目真实验收（starter 失败、参考实现通过；需先启动项目 PostgreSQL）：

```powershell
docker compose -f docker/docker-compose.project-db.yml up -d
$env:PYTHON_PROJECT_CHECK='1'; pnpm vitest run tests/python-project.test.ts
```

Python 三个无数据库项目真实验收（CLI 记账、图书 REST API、全栈任务板）：

```powershell
$env:PYTHON_PROJECT_CHECK='1'; pnpm vitest run tests/python-mini-projects.test.ts
```

Java Spring Boot 项目真实验收（参考实现 8/8、starter 不通过；需先启动 MySQL 项目库）：

```powershell
docker compose -f docker/docker-compose.java-project-db.yml up -d
$env:JAVA_PROJECT_CHECK='1'; pnpm vitest run tests/java-project.test.ts
```

Java 全量课程校验（真实 Maven + JUnit 5 + Mockito，40 节约 2 分钟，默认不在 `pnpm test` 中运行）：

```powershell
$env:JAVA_CURRICULUM_CHECK='1'; pnpm vitest run tests/java-runner.test.ts
```

强制 Docker 模式校验（需先构建镜像）：

```powershell
$env:JAVA_CURRICULUM_CHECK='1'; $env:JAVA_RUNNER_MODE='docker'; pnpm vitest run tests/java-runner.test.ts
```

Spring Boot 10 节真实运行（固定 Docker + MySQL 项目库，需先启动 `docker compose -f docker/docker-compose.java-project-db.yml up -d`）：

```powershell
$env:JAVA_SPRING_CHECK='1'; $env:JAVA_RUNNER_MODE='docker'; pnpm vitest run tests/java-spring.test.ts
```

Spring Boot 10 节「运行代码」真实启动验证（逐个启动应用；可加 `JAVA_SPRING_PREVIEW_KEY` 只跑一节）：

```powershell
$env:JAVA_SPRING_PREVIEW_CHECK='1'; pnpm vitest run tests/java-spring-preview.test.ts
```

前端应用 Capstone 参考实现验收：

```powershell
pnpm vitest run tests/frontend-app-project.test.ts
```

## 目录结构

```
index.html                 # 入口；含 SEO/OG/JSON-LD 元信息
vite.config.ts             # 插件（API 路由只注册一次，dev/preview 共用）、manualChunks、COEP/COOP 头、allowedHosts、.env 注入
server/envBootstrap.ts     # 必须在所有服务端模块之前 import：解析 .env / .env.local 注入 process.env
server/http.ts             # readJsonBody / clientIp（TRUST_PROXY）/ 滑动窗口限流器
server/atomicJson.ts       # 原子写 JSON（唯一临时名，失败清理）
progressStore.ts           # 登录用户进度与游戏化快照（.data/users/<id>/*.json）及 API
vitestServerRunner.ts      # 服务端 Vitest 运行器（替代 WebContainer）
server/runner/             # 通用运行入口、Vitest/Python/Playwright/Next/Java 适配器、nodeScript.ts、testDemo.ts、jsdomPreview.ts、javaSpringPreview(s).ts
server/testingPortfolio.ts # 测试出口作品集服务端记录与提交复验
server/testingCertificate.ts # 测试工程师就业证书核验
server/analytics.ts        # 内测事件存储、指标聚合与管理员 API
server/projectReviews.ts   # 项目人工审查队列、管理员 API 与学习者状态 API
server/javaProjectCertificate.ts # Java 后端项目证书核验
server/projects/           # Capstone 运行、Python/Java 数据库、Java 预览与提交记录
server/pythonProjectCertificate.ts # Python 项目证书核验
server/fixtures/e2e/       # Playwright 课时夹具站点（只由服务端读取）
docker/Dockerfile.python-runner # Python 3.13 + pytest 沙箱镜像
docker/Dockerfile.java-runner   # JDK 21 + Maven + JUnit/Mockito + Spring Boot 离线镜像
docker/docker-compose.java-project-db.yml # Java 项目 MySQL 8.4 隔离库
docker/java-runner/             # Java 镜像预热 POM 与 SeedTest
src/content/tracks/        # 按轨道拆分的课程数据（vitest/python/java；java-spring.ts 为 Spring 10 节，frontend/application.ts 为前端应用 5 章）
src/content/projects/      # 项目 starter（Python Capstone/3 个 mini、Java、3 个测试出口与前端应用 Capstone）
server/projects/frontendAppProject.ts # 前端应用 Capstone 隐藏验收与参考实现
src/content/interview.ts   # 模拟面试题库（40 题，四轨道）
.vitest-runs/              # 运行临时目录根（每次运行独立 run-<rand> 子目录，跑完即删，已 gitignore）
src/
  main.tsx, app.tsx        # 入口与路由（全部页面 React.lazy + Suspense，仅 Welcome 同步加载）
  usePageMeta.ts           # 逐路由动态 title/description（零依赖）
  theme/                    # 主题 Provider
  components/AppLayout.tsx  # 应用壳层（桌面固定侧边栏 + 顶部状态条）
  pages/vitest-learn/
    index.tsx              # 首页（课程中心；只读 catalogData 的轻量目录，不 import 课程正文）
    catalogData.ts         # 自动生成：章节标题/课时标题/数量（85KB），首页与轨道总览专用
    publicData.ts          # 自动生成：剥离 solution/hiddenGrader 的公开课程数据
    chapter.tsx            # 课时页（LessonPage），useRealVitest 在此驱动运行
    PythonLessonPage.tsx   # Python 课时页
    JavaLessonPage.tsx     # Java 课时页
    JavaProjectPage.tsx    # Java Spring Boot Capstone 工作区 / 预览
    JavaProjectCertificatePage.tsx # Java 后端项目证书
    PythonProjectsPage.tsx # Python 4 个项目中心
    PythonMiniProjectPage.tsx # CLI / REST / 全栈任务板通用工作区
    FoundationPage.tsx     # 前端共同基础 24 节
    CompletionCertificatePage.tsx # 完课证书（全部课时，不要求考试）
    CertificatePage.tsx    # 就业/结业证书（核心课时 + 考试 80）
    TestingPortfolioPage.tsx # 测试出口作品集
    PortfolioPage.tsx      # 三轨道统一就业作品集
    portfolioResume.ts     # 作品集转 Markdown 求职材料（纯函数）
    InterviewPage.tsx      # 模拟面试题库与 0–3 分自评
    interviewReport.ts     # 面试自评聚合与 Markdown 报告（纯函数）
    TestingCertificatePage.tsx # 测试工程师就业证书
    TestingPathPage.tsx    # 测试工程师 6 阶段路径（/testing/path）
    testingPath.ts         # 路径阶段分组（测试校验覆盖 76 节）
    AdminMetricsPage.tsx   # 管理员内测数据看板
    AdminReviewsPage.tsx   # 管理员项目人工审查队列
    analytics.ts           # 客户端课时打开埋点
    progressPage.tsx       # 学习进度总览
    data.ts                # 兼容入口：重导出 vitest 课程（新代码用 content/tracks）
    types.ts               # Lesson / Chapter / RunResult / Quiz 等类型
    runner.ts              # 前端请求 /api/run、/api/project-run 的客户端（含服务端错误文案解析）
    monacoSetup.ts         # Monaco 仅加载 TS/JS 语言（体积优化）
    progress.ts            # 进度与游戏化数据（localStorage）
    useCloudProgress.ts    # 登录后进度/XP/周目标拉取、合并与自动上传
    Quiz.tsx               # 知识小测组件
public/
  favicon.png              # 512×422，暗色 V 勾 logo（无水印）
  og-cover.png             # 社交分享图，必须为 1200×630
  robots.txt, sitemap.xml, llms.txt   # SEO/GEO，域名统一 zhangzhengyang.com
```

## 扩展课程内容（最常见改动）

课程数据按轨道放在 `src/content/tracks/`：Vitest 在 `vitest.ts`，Python/Java 在各自文件。`src/pages/vitest-learn/data.ts` 只是兼容入口，新代码不要继续往 `data.ts` 堆内容。

```ts
interface Lesson {
  key: string;            // 路由用，全局唯一
  title: string;
  description: string;
  code: string;           // 初始展示代码
  solution?: string;      // 参考答案
  tips?: string[];
  grader?: string;        // 存在即进入 TDD 模式（可见测试文件）
  hiddenGrader?: string;  // 隐藏测试（防作弊）
  quiz?: Quiz[];          // 知识小测
  environment?: 'jsdom';  // React 组件测试（注入 @vitest-environment jsdom + .tsx）
  extraFiles?: Record<string, string>; // 额外写入沙箱的文件（如 vi.mock 的真实模块）
  benchmark?: boolean;    // 以 vitest bench 运行
  runtime?: TrackRuntime; // 单课时覆盖轨道运行时（pytest / junit / playwright / next）
  entry?: string;         // 用户代码文件名（Python 默认 lesson.py）
  coverage?: boolean;     // 是否为本课收集覆盖率
  preview?: string;       // 独立运行示例：Java 为 Preview 类源码；前端为 Node/jsdom 追加片段
  demo?: string;          // 测试专项演示脚本；不执行用户测试文件，只展示被测行为
  previewKind?: 'node' | 'jsdom'; // 前端 preview 执行方式；jsdom 走 esbuild + happy-dom
}
interface Chapter { key: string; title: string; description: string; lessons: Lesson[] }
```

新增课时：在对应 `Chapter` 的 `lessons` 里追加一个 `Lesson`；新增章：在 `chapters` 末尾追加 `Chapter`。注意：
- 测试代码里引用用户代码用相对路径 `./lesson` 或 `./lesson.ts`，服务端会按 `lesson.ts/lesson.tsx/lesson.spec.ts/lesson.spec.tsx` 候选写入沙箱。
- 普通模式用户编辑 `lesson.spec.ts`；TDD 模式用户编辑 `lesson.ts`，`grader` 作为主校验。
- Java 普通课时若要有「运行代码」，在 `src/content/tracks/java-previews.ts` 按 `lesson.key` 提供默认包 `Preview` 类（`main` 只调用课时公开 API 并打印结果），`java.ts` 会把它挂到 `lesson.preview`；Spring 课时不提供普通 `preview`，改用 `springPreview: true` + `server/runner/javaSpringPreviews.ts` 的配置启动真实应用。

## 铁律（改动前务必遵守）

1. **不要删除或绕过** `vitestRunnerMiddleware`（`vite.config.ts`）与 `vitestServerRunner.ts`——这是产品的核心能力。本地预览/测试都依赖它。
2. **安全敏感**：运行器在本机执行用户代码，仅用于本地/受信学习环境。不要把它暴露到公网或不可信网络；已加超时与 kill 兜底，改动时不要削弱。运行器已按「受限执行」加固：文件名白名单、最小 env、独立临时目录、全局 2 并发/8 排队、每账号 1 运行 + 1 排队（满则 429）。修改时不要放宽这些限制；如需更强隔离应迁移到一次性容器，而不是回退共享目录模式。
3. **包管理器用 pnpm**，不要生成 `package-lock.json`；若误生成请删除（保留 `pnpm-lock.yaml`）。
4. **Monaco 体积**：构建已用 `manualChunks` 把 monaco/antd/react 拆分，且 `chunkSizeWarningLimit: 2500`。不要引入其它重型依赖或改坏该拆分。
5. **COEP/COOP 头**（`server` 与 `preview` 均已设 `Cross-Origin-Embedder-Policy: require-corp` 与 `Cross-Origin-Opener-Policy: same-origin`）——Monaco worker 跨域隔离所需，**不要删除**。部署到生产宿主时也要配置同样的响应头。
6. **部署约束**：纯静态托管无法运行测试（无中间件）。要运行测试必须托管包含该中间件的 Node 服务；若只部署静态站点，需明确告知用户测试功能不可用。生产 `preview.allowedHosts` 含本站域名。
7. **SEO 资源保持同步**：`public/og-cover.png` 保持 1200×630；改路由/域名时同步更新 `public/sitemap.xml`、`public/llms.txt`、`public/robots.txt` 与 `index.html` 中的 `zhangzhengyang.com` 相关链接与 `usePageMeta` 标题。
8. **不要提交** `dist/`（构建产物，已 gitignore）与 `.vitest-runs/`（运行临时目录）。
9. **埋点隐私边界**：`server/analytics.ts` 只允许记录账号 id、课时/项目 key、通过状态与时间戳，不要加入代码、邮箱、IP 或自由文本；`lesson_run` / `project_submit` / `exam_pass` / `certificate_issued` 必须保持服务端写入，不能开放给客户端伪造。

## 发布核对清单（简短）

- [ ] `pnpm install` 成功且含 vitest
- [ ] `pnpm tsc` 无类型错误
- [ ] `pnpm build` 成功，无 chunk 体积告警
- [ ] `pnpm check:generated` 通过（确认 `publicData.ts` / `catalogData.ts` 与课程数据一致，别用 `node_modules/.bin` 绕过 `pre*` 钩子）
- [ ] 本地 `pnpm preview` 能正常跑测试（验证中间件）
- [ ] 远程 `origin` 指向**自己的仓库**（默认仍是 ant-design-pro 的占位地址，需改）
- [ ] 生产托管配置了 COEP/COOP 响应头（若需测试功能）
- [ ] 生产 `.env` 已配置 `COMMUNITY_ADMIN_EMAILS`，`/admin/metrics` 可登录访问且不出现在 sitemap
- [ ] 生产 `.env` 已配置 `TRUST_PROXY=true`（nginx 反代场景），服务器 nginx 已配置 /api/run 按 IP 限流（见 docs/deploy/runbook.md）

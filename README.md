# StackGym 全栈训练场

一个面向桌面与移动端的全栈开发与测试学习工作台：固定侧边栏（窄屏抽屉导航）+ 代码编辑器 + 真实 Vitest / pytest / JUnit 5 运行器，三条学习轨道共用项目验收、考试与证书体系，让你边学边练。

## 2026-12 新增能力

- **AI 苏格拉底助教**：三层提示，不给答案；无 API key 时本地回退。
- **本周学习目标**：进度页可选每周 3/5/7 课目标，按不同课时计数，达成额外 +50 XP，并展示最近 7 天活跃日历；XP/连续学习/每周目标登录后随账号云同步。
- **变异测试实验室**：测试全绿之后，检查测试能不能发现代码被改坏。
- **AI 测试审阅**：识别“AI 写的、能跑绿但没验证行为”的坏测试。
- **多文件项目课**：购物车、异步 API 客户端、React 待办列表。
- **账号 + 云端进度**：注册/登录、HttpOnly 会话、课时进度与游戏化数据（XP/连续学习/每周目标）自动同步、修改密码使旧会话失效、账号活动审计。
- **服务端判分考试 + 证书**：随机组卷、一次性考试会话、答案不进前端；登录用户证书同时核验服务端课时进度与考试成绩，已支持 Vitest、Python、Java 三条轨道（10 题 / 80 分通过）。
- **服务端共享社区**：游标分页帖子墙、登录发帖/点赞/评论/举报、3 人举报自动隐藏、管理员审核队列、站内通知与作者申诉（不接邮件）。
- **多轨道学习入口**：`/testing`、`/python`、`/java` 分别承载前端开发、Python 全栈、Java 全栈；前端轨道已扩展为 74 节基础 + 76 节测试专项，Python 已开放 100 节（30 核心 + 70 进阶选修）与 4 个项目，Java 40 节已落地。`/foundation` 另提供 24 节前端共同基础，便于跨轨道补课。
- **前端共同基础**：`/foundation` 从 HTML、CSS、JavaScript、TypeScript、浏览器网络 6 章中各取 4 节，共 24 节；直接复用现有课时与进度，不复制课程内容。
- **Java 21 + JUnit 5**：`/java` 开放 7 章 40 课（Java 基础、JUnit 5、集合与泛型、面向对象、函数式与常用类、JUnit 5 进阶、Spring Boot 与 JPA 实战）。30 节普通 Java 课时可先「运行代码」编译 `Preview` 示例并执行 `main`，再用 JUnit 5 验证；Spring 10 节同样提供「运行代码」：启动真实 Spring Boot 3.4 应用，Controller/异常/CORS 课时请求真实接口，Service/JPA/事务/配置课时执行真实 Bean 与数据库操作，运行结束自动停止并清理独立 MySQL 库，再用 JUnit 5 验证。课时全部为 TDD，隐藏测试只在服务端注入，JUnit 进阶含 Mockito；每次 Spring 课时运行创建独立临时库，结束后删除。普通 Java 课时默认 `JAVA_RUNNER_MODE=auto`：存在镜像时用一次性 Docker 容器（无网络、限内存/CPU/PID、离线 Maven 缓存），否则回退本机 JDK/Maven；Spring 课时固定需要 Docker 与 MySQL。构建：`docker build -f docker/Dockerfile.java-runner -t vitest-playground-java-runner:latest docker/java-runner`。
- **测试出口作品集**：`/testing/portfolio` 把三个测试出口项目提交到服务端复验后收录，记录验收明细、代码审查分、提交时间与文件哈希；前端应用 Capstone 作为附加项目展示，不计入测试工程师证书。
- **代码优先运行**：前端纯 TS/JS 的 TDD 课时、4 节纯函数型 HTML 课时、19 节 React/DOM 组件课时、6 节 Next.js 真实运行时课时、Python 实战课时、30 节普通 Java 课时与 10 节 Spring Boot 课时在编辑器上方提供「运行代码」：前端由 `server/runner/codePreview.ts` 直接执行当前文件（HTML 课时追加 `lesson.preview` 示例调用）并回传 console 输出，React/DOM 课时由 `server/runner/jsdomPreview.ts` 用 esbuild 打包当前 `.tsx` 与 `lesson.preview`，在 happy-dom + `react-dom/server` 中渲染一次并回传 HTML/调用结果，Next 课时由 `nextRunner.ts` 启动真实 `next dev` 后访问 `lesson.previewUrl`，Python 在一次性容器里执行入口文件并回传 stdout/stderr，普通 Java 编译入口类与课时自带的 `Preview` 示例后执行 `main`，Spring 课时由 `javaSpringPreview.ts` 启动真实 Spring Boot 应用并请求接口或执行 Bean；都不跑断言、不记通关，「运行测试」保留为第二步验证。当前 **290/290 节**都有独立运行能力：211 节「运行代码」（前端 87/150、Python 84/100、Java 40/40），剩余 79 节测试专项（前端 63、Python 16）提供「运行示例」——`server/runner/testDemo.ts` 执行服务端准备的 JS/TS 演示脚本，`pytestRunner.ts` 在一次性容器里执行 Python 演示脚本；示例只展示被测行为，不执行用户正在编写的测试文件，测试仍由「运行测试」完成。
- **测试工程师路径**：`/testing/path` 把 Vitest 全部 20 个测试章节、76 节课重组为 6 个阶段——测试基础与 TDD、Mock/异步与测试数据、组件测试、Playwright E2E、API 契约与质量门禁、覆盖率/项目/CI；按阶段聚合本机进度，顶部根据进度显示“继续下一节”，阶段卡片标记当前/未开始/进行中/已完成，并直达三个测试出口项目与就业证书。
- **测试工程师就业证书**：`/testing/certificate` 在 Vitest 测试专项 76 课 + 考试 80 分基础上，要求三个项目通过服务端隐藏验收且代码审查 ≥80，生成 `VP-TE-` 前缀证书；前端基础 74 节不计入该证书。
- **内测埋点与运营看板**：`/admin/metrics` 只对 `COMMUNITY_ADMIN_EMAILS` 中的账号开放，汇总第一课完成率、课时运行通过率、项目提交率、7 日留存与证书转化率，并展示近 14 天活跃、P95 运行耗时、分轨道表现、各运行时累计时长与容器占用、异常快速通过、失败课时排行，以及按用户去重的已通过课时、项目提交、考试通过、证书签发学习成果。事件只写账号 id、课时/项目 key、通过状态、耗时与时间戳，不记录代码、邮箱或 IP；`lesson_open` 允许客户端上报，运行、项目提交、考试与证书事件只由服务端在真实结果发生后写入。数据落在 `.data/analytics/events.jsonl`，保留 90 天，单机内测足够，多实例需换数据库或事件服务。
- **Python 全栈 100 节（30 核心 + 70 进阶）**：`/python` 已开放 11 章 100 课（Python 基础、pytest、FastAPI/数据、工程化与 Capstone，以及 Python 工程进阶、FastAPI 进阶、pytest 进阶、数据库进阶、标准库、Docker 与 CI）。服务端在一次性 Docker 容器中运行 Python 3.13 + pytest，支持可见测试、隐藏测试、覆盖率与失败定位；构建镜像：`docker build -f docker/Dockerfile.python-runner -t vitest-playground-python-runner:latest .` 完成后可参加 Python 结业考试并生成按轨道核验的证书。进阶 70 节标记为选修，不改变 30 节就业证书口径；完课证书则统计全部 100 节。
- **Capstone 项目工作区**：`/python/project` 提供 `app.py`、`test_app.py`、`README.md` 文件树、本地保存/重置、服务端 8 项隐藏验收和登录后服务端提交记录；项目使用独立 PostgreSQL database 与账号，连接串只在服务端注入，启动：`docker compose -f docker/docker-compose.project-db.yml up -d`。登录用户可启动独立 API 预览，空闲 15 分钟自动停止；验收后生成可下载的 Markdown 报告与项目代码审查结果。
- **Python 后端项目证书**：`/python/project/certificate` 在 Python 30 节核心课时 + 考试 80 分基础上，要求 FastAPI + PostgreSQL Capstone 通过服务端隐藏验收且代码审查 ≥80，签发 `VP-PY-` 前缀证书；进阶选修 70 节不计入该证书。项目记录写入 `.data/users/<id>/python-project.json`，前端不能伪造。
- **Python 项目中心**：`/python/projects` 汇总 4 个项目：任务 API Capstone（服务端记录与项目证书）、CLI 记账、图书借阅 REST API、FastAPI 全栈任务板。后三者不依赖外部数据库，在真实 Docker 容器中按 8 项隐藏验收运行，结果保存在当前浏览器，不计入 30 节就业证书。
- **统一就业作品集**：`/portfolio` 把 Python Capstone、Java Capstone、前端应用 Capstone 与 3 个测试出口项目的服务端提交记录、验收结果、代码审查分和证书状态汇总到一页；登录后可见，页面 `noindex`，不进入 sitemap。面试前可直接用这一页说明“做过什么、验收多少、审查多少分”，并一键生成、复制或下载 Markdown 求职材料；材料只包含已收录项目与已签发证书。
- **项目人工审查**：`/admin/reviews` 只对 `COMMUNITY_ADMIN_EMAILS` 管理员开放，把三条轨道已通过自动验收的项目排成队列，可标记“已通过 / 需修改”并写 500 字以内备注；学习者会在 `/portfolio` 看到人工状态和备注。审查结果存 `.data/reviews/project-reviews.json`，不复制源码，结论绑定当次提交，也不改变自动验收、自动代码审查和证书判定。
- **模拟面试与自评**：`/interview` 按前端、测试、Python、Java 四条轨道提供 40 道常见面试题，含答题要点、追问、0–3 分自评与补充笔记；自评保存在本机浏览器，可导出 Markdown 复盘报告。
- **Java Spring Boot 项目**：`/java/project` 提供 Spring Boot 3.4 + Spring Data JPA + MySQL 8.4 图书管理 API 的 10 文件 starter，隐藏注入 8 个 JUnit 5 验收用例，使用一项目一 MySQL database/账号与 Docker 隔离运行；登录用户可启动独立 Spring Boot 预览，验收通过后可提交 `/api/java-capstone` 并生成 `/java/project/certificate` 项目证书（`VP-JAVA-` 前缀）。MySQL 启动：`docker compose -f docker/docker-compose.java-project-db.yml up -d`。
- **测试出口项目**：`/testing/project` 提供 CI 质量门禁项目，服务端隐藏注入 6 个 Vitest 验收用例，覆盖失败用例、覆盖率、flaky、耗时与多原因聚合；`/testing/project/vitest-component-library` 提供组件库 Button 项目，隐藏注入 4 个 happy-dom 验收用例；`/testing/project/vitest-api-contract` 提供 API 契约客户端，隐藏注入 4 个 MSW 验收用例。三个项目都输出验收报告与代码审查。
- **前端开发基础课程**：前端课程扩为 17 章 74 节：在原 12 章 54 节 HTML/CSS/JavaScript/TypeScript/浏览器/React/工程化/React 进阶/Next.js/状态管理/性能之上，新增响应式界面、DOM 与渲染、表单与鉴权、Web 安全、部署与持续交付 5 个应用章节 20 节；与原有 76 节 Vitest / Playwright 测试专项合并为 37 章 / 150 课；测试工程师就业证书仍只按 76 节测试专项核验。
- **Vitest 测试出口课程**：第三十一章 7 节（API 契约测试、假时钟消除 flaky、可访问性角色查询、MSW 拦截/错误/请求断言、CI 质量门禁），第三十二章 4 节 Playwright E2E（首个浏览器测试、表单交互、筛选定位、page.route 网络拦截），当前 37 章 / 150 课。
- **Playwright E2E 运行链路**：`POST /api/run` 按课时 `runtime: 'playwright'` 分派；服务端为每次运行启动一次性夹具站点，用 `@playwright/test` 驱动真实 Chromium，解析 JSON reporter 返回逐用例结果与失败行号。需要本机已安装 Chromium（`pnpm exec playwright install chromium`）。
- **真实 Next.js 运行时**：Next.js 章节的 10.5–10.10 使用 `runtime: 'next'`。`server/runner/nextRunner.ts` 在 `.vitest-runs/next-*` 装配最小 App Router 工程，启动真实 `next dev`，再用 Playwright Chromium 验证页面、动态路由、Server Component、Route Handler、Server Actions 与缓存失效；这 6 节也支持先「运行代码」访问 `lesson.previewUrl`，直接查看页面文本或 Route Handler JSON。`next` 不进入前端 bundle。验证：`$env:NEXT_RUNNER_CHECK='1'; pnpm vitest run tests/next-runner.test.ts` 与 `$env:NEXT_PREVIEW_CHECK='1'; pnpm vitest run tests/next-code-preview.test.ts`。
- **Vitest 浏览器模式**：真实 Chromium 组件测试（`pnpm test:browser`，与课程 E2E 运行链路相互独立）。
- **证书拆分**：`/completion-certificate` 是完课证书，完成该轨道全部课时（含进阶选修）即可签发，不要求考试；`/certificate` 保留就业/结业证书，仍只统计核心课时并要求考试 80 分，Python/Java/前端三条轨道分开核验。完课证书编号前缀 `VC-`，就业证书沿用 `VP-`。
- **桌面与移动端工作台**：桌面端保留固定侧边栏 + 顶部状态条；900px 以下切换为抽屉导航与移动端状态条，新增“跳到主要内容”跳转链接、键盘焦点样式、面包屑真实链接与 `aria-current` 导航状态。
- **视觉回归实验室**、**PWA/响应式工作台**、**Docker 隔离运行器**、**课时级 SEO**。

完整说明与验收命令见 [`docs/guides/2026-12-05-new-features.md`](docs/guides/2026-12-05-new-features.md)。

## 学习章节

前端轨道共 **37 章 / 150 课**：17 章 74 节前端基础 + 20 章 76 节测试专项。完整目录与可运行课时以 `/testing` 页面为准。

### 前端开发基础（17 章 / 74 节）

1. HTML 语义与可访问性
2. CSS 布局与设计系统
3. JavaScript 核心
4. JavaScript 进阶
5. TypeScript 类型系统
6. 浏览器与网络
7. React 开发基础
8. 前端工程化与性能
9. React 进阶模式
10. Next.js 应用与真实运行时
11. 状态管理与数据流
12. Web 性能与可观测性
13. 响应式界面
14. DOM 与浏览器渲染
15. 表单与鉴权
16. Web 安全
17. 部署与持续交付

### 测试专项（20 章 / 76 节）

18. Vitest 基础入门
19. 测试结构
20. Mock 与 Stub
21. 异步测试
22. 数组和对象测试
23. Timer 和 Fake Timers
24. Snapshot 测试
25. 高级测试技巧
26. 覆盖率与高级技巧
27. 测试替身
28. 测试数据构建
29. Vitest 与 Jest 对比
30. 测试策略
31. TDD 实战演练
32. React 组件测试（jsdom）
33. TDD 进阶实战
34. 测试质量实验室
35. 项目实战：多文件与作品集
36. 测试出口与质量门禁
37. Playwright E2E 测试

## 运行项目

```bash
cd vitest-playground
pnpm install
pnpm dev
```

Java 课时的 Docker 运行器（推荐先构建一次）：

```bash
docker build -f docker/Dockerfile.java-runner -t vitest-playground-java-runner:latest docker/java-runner
```

Java 40 节全量校验（Docker 模式）：

```powershell
$env:JAVA_CURRICULUM_CHECK='1'; $env:JAVA_RUNNER_MODE='docker'; pnpm vitest run tests/java-runner.test.ts
```

Java 独立运行代码验证（真实编译并执行 Preview；默认跳过真实运行）：

```powershell
$env:JAVA_PREVIEW_CHECK='1'; pnpm vitest run tests/java-code-preview.test.ts
```

Next.js 6 节「运行代码」验证（真实启动 6 次 next dev，约 30 秒）：

```powershell
$env:NEXT_PREVIEW_CHECK='1'; pnpm vitest run tests/next-code-preview.test.ts
```

React/DOM 19 节「运行代码」验证（esbuild + happy-dom + react-dom/server，约 10 秒）：

```powershell
$env:JSDOM_PREVIEW_CHECK='1'; pnpm vitest run tests/jsdom-code-preview.test.ts
```

Java Spring Boot 10 节真实运行（固定 Docker + MySQL 项目库，先启动 `docker compose -f docker/docker-compose.java-project-db.yml up -d`）：

```powershell
$env:JAVA_SPRING_CHECK='1'; $env:JAVA_RUNNER_MODE='docker'; pnpm vitest run tests/java-spring.test.ts
```

Java Spring Boot 10 节「运行代码」真实启动验证（逐个启动应用，约 3–4 分钟；可加 `JAVA_SPRING_PREVIEW_KEY` 只跑一节）：

```powershell
$env:JAVA_SPRING_PREVIEW_CHECK='1'; pnpm vitest run tests/java-spring-preview.test.ts
```

测试专项 79 节「运行示例」验证（前端 63 节全部执行 + Python 16 节真实容器，约 15 秒）：

```powershell
$env:TEST_DEMO_CHECK='1'; $env:PYTHON_DEMO_CHECK='1'; pnpm vitest run tests/test-demo.test.ts
```

前端应用 Capstone 参考实现验收：

```powershell
pnpm vitest run tests/frontend-app-project.test.ts
```

Java Spring Boot 项目验收（需要 MySQL 项目库与 Docker 运行器镜像）：

```powershell
docker compose -f docker/docker-compose.java-project-db.yml up -d
$env:JAVA_PROJECT_CHECK='1'; pnpm vitest run tests/java-project.test.ts
```

项目验收使用参考实现验证 8/8 通过，并确认 starter 不会误通过；开发服务器需重启以加载新的预览/提交中间件。

## 技术栈

- Vite 6（构建/开发服务器）
- React 19
- antd v6（仅作为 UI 组件库，已移除 Ant Design Pro 框架层）
- react-router-dom v7（路由）
- Monaco Editor（代码编辑器，本地打包，含行号/补全/暗色主题）
- Vitest 4 + @testing-library/react（测试）
- @playwright/test + Chromium（课程 E2E / Next 页面验证）
- Next.js 16（真实 App Router 运行时，仅服务端运行器引用，不进入前端 bundle）
- MSW 2（课程中的 API 请求模拟，仅在服务端沙箱运行）
- `@vitest/coverage-v8`（覆盖率）
- Java 21 + Maven + JUnit 5 + Mockito（Java 课时；优先 Docker 镜像，未构建时回退本机 JDK 21+ / Maven 3.9+）
- 服务端运行器（见 `vitestServerRunner.ts`）：在本机沙箱目录用「项目已安装的 vitest」真实运行用户代码

> 说明：早期版本曾用 `@webcontainer/api` 在浏览器内启动 Node 运行测试，现已改为由本地 Vite 服务器中间件 `/api/run-vitest` 调用本机真实 Vitest，离线即可运行（前提 `node_modules` 已安装）。

## 核心能力

- **真实 Vitest 运行**：浏览器把代码 POST 到本地 Vite 中间件的 `/api/run-vitest`，由服务端在沙箱目录用真实 Vitest 运行（多文件、`vi.mock`、快照、覆盖率等行为与本地一致），结果结构化返回。
- **真实 Playwright E2E**：第三十二章课时通过通用 `/api/run` 分派，服务端启动一次性夹具站点并用 `@playwright/test` 驱动本机 Chromium，结果包含逐用例耗时与失败行号。
- **真实 Next.js App Router**：10.5–10.10 课时通过 `nextRunner.ts` 在独立目录启动 `next dev`，用 Chromium 验证页面、动态路由、Server Component、Route Handler、Server Actions 与缓存失效；运行目录被 Vite watcher 忽略，避免整页刷新。
- **真代码编辑器**：Monaco 替代原 textarea，支持行号、语法高亮、自动补全、括号匹配、`Ctrl/Cmd+Enter` 运行，并支持**明暗主题切换**。
- **覆盖率可视化**：开启 `--coverage` 后，结果面板展示整体与分文件的行/分支/函数覆盖率。
- **失败行内定位**：测试失败时，编辑器会在对应行显示红色波浪线（Monaco markers）并附错误信息。
- **逐用例耗时**：结果列表展示每个用例的运行耗时（ms）。
- **进度持久化**：学习进度（代码、是否已通过）存入 `localStorage`，刷新不丢，课时列表与进度标签显示 ✓。
- **知识小测**：章节可穿插选择题卡片（`Lesson.quiz`），动手前巩固概念。
- **TDD 自动批改**：课时可设 `Lesson.grader`（可见测试用例，只读展示给用户并作为主校验）与 `Lesson.hiddenGrader`（额外隐藏校验，防作弊/强化验证）。设置 `grader` 后该课时进入 TDD 模式：用户只写实现，编辑器上方展示给定测试。
- **多文件预览**：`vi.mock` 等依赖的源文件（`Lesson.extraFiles`）以只读 tab 展示，便于查看被测模块。
- **自动重跑**：课时页可开启「自动运行」开关，停止输入 1.2s 后自动重跑（watch 体验的轻量替代）。
- **性能基准**：`Lesson.benchmark` 课时以 `vitest bench` 模式运行并报告均值与吞吐量。
- **课程搜索与标签筛选**：首页支持关键词搜索与按主题（React/异步/Mock/快照/覆盖率/TDD…）筛选章节。
- **全局进度总览**：`/progress` 页面展示整体/分章进度、成就徽章，并支持重置与导出进度。
- **代码导出**：课时页可将当前代码导出为文件。

## 运行注意

- 页面仍设置了跨域隔离头（`Cross-Origin-Embedder-Policy: require-corp` 与 `Cross-Origin-Opener-Policy: same-origin`），主要用于 Monaco Worker 同源加载与一致性，并非运行 Vitest 所必需。
- 首次运行测试时，若本机 `node_modules` 未安装 `vitest` 等依赖，请先执行 `pnpm install`；Playwright E2E 课时还需要 `pnpm exec playwright install chromium`。Next.js 课时依赖已包含在 `pnpm install` 中。依赖就绪后即可离线运行。
- 普通 Java 课时支持两种运行方式：默认 `JAVA_RUNNER_MODE=auto`，检测到 `vitest-playground-java-runner:latest` 镜像时在一次性 Docker 容器中离线运行，否则回退本机 JDK 21+ / Maven 3.9+；设置 `JAVA_RUNNER_MODE=docker` 可强制要求镜像。Spring 10 节「运行代码」固定通过 Docker + MySQL 启动真实 Spring Boot 应用，先请求接口或执行 Bean 预览，再用 JUnit 5 验证；`JAVA_RUNNER_MODE=local` 只适用于普通 Java 课时。镜像构建：`docker build -f docker/Dockerfile.java-runner -t vitest-playground-java-runner:latest docker/java-runner`。
- 普通 Java 课时回退到本机模式时，运行器会在本机执行用户代码，仅适用于本地学习工具；生产环境应强制 `JAVA_RUNNER_MODE=docker` 并只开放受信网络。

> 说明：本项目已从 Ant Design Pro（Umi Max）模板剥离，仅保留 antd 组件库。
> 测试执行引擎为本地服务端内的真实 Vitest、Playwright 与 Next.js（见 `src/pages/vitest-learn/runner.ts`、`vitestServerRunner.ts`、`server/runner/playwrightRunner.ts`、`server/runner/nextRunner.ts`）。

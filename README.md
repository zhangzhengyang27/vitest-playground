# TestLab 测试实验室

一个面向桌面端的全栈开发与测试学习工作台：固定侧边栏 + 代码编辑器 + 真实 Vitest / pytest / JUnit 5 运行器，三条学习轨道共用项目验收、考试与证书体系，让你边学边练。

## 2026-12 新增能力

- **AI 苏格拉底助教**：三层提示，不给答案；无 API key 时本地回退。
- **本周学习目标**：进度页可选每周 3/5/7 课目标，按不同课时计数，达成额外 +50 XP，并展示最近 7 天活跃日历；XP/连续学习/每周目标登录后随账号云同步。
- **变异测试实验室**：测试全绿之后，检查测试能不能发现代码被改坏。
- **AI 测试审阅**：识别“AI 写的、能跑绿但没验证行为”的坏测试。
- **多文件项目课**：购物车、异步 API 客户端、React 待办列表。
- **账号 + 云端进度**：注册/登录、HttpOnly 会话、课时进度与游戏化数据（XP/连续学习/每周目标）自动同步、修改密码使旧会话失效、账号活动审计。
- **服务端判分考试 + 证书**：随机组卷、一次性考试会话、答案不进前端；登录用户证书同时核验服务端课时进度与考试成绩，已支持 Vitest、Python、Java 三条轨道（10 题 / 80 分通过）。
- **服务端共享社区**：游标分页帖子墙、登录发帖/点赞/评论/举报、3 人举报自动隐藏、管理员审核队列、站内通知与作者申诉（不接邮件）。
- **多轨道学习入口**：`/testing`、`/python`、`/java` 分别承载前端开发、Python 全栈、Java 全栈；前端轨道已扩展为 32 节基础 + 76 节测试专项，Python 30 节 MVP 与 Java 30 节 MVP 已落地。
- **Java 21 + JUnit 5**：`/java` 开放 6 章 30 课（Java 基础、JUnit 5、集合与泛型、面向对象、函数式与常用类、JUnit 5 进阶）。课时全部为 TDD，隐藏测试只在服务端注入，JUnit 进阶含 Mockito。默认 `JAVA_RUNNER_MODE=auto`：存在镜像时用一次性 Docker 容器（无网络、限内存/CPU/PID、离线 Maven 缓存），否则回退本机 JDK/Maven；构建：`docker build -f docker/Dockerfile.java-runner -t vitest-playground-java-runner:latest docker/java-runner`。
- **测试出口作品集**：`/testing/portfolio` 把三个测试出口项目提交到服务端复验后收录，记录验收明细、代码审查分、提交时间与文件哈希。
- **测试工程师就业证书**：`/testing/certificate` 在 Vitest 测试专项 76 课 + 考试 80 分基础上，要求三个项目通过服务端隐藏验收且代码审查 ≥80，生成 `VP-TE-` 前缀证书；前端基础 32 节不计入该证书。
- **Python 全栈 30 节 MVP**：`/python` 已开放 4 章 30 课（Python 基础、pytest、FastAPI/数据、工程化与 Capstone）。服务端在一次性 Docker 容器中运行 Python 3.13 + pytest，支持可见测试、隐藏测试、覆盖率与失败定位；构建镜像：`docker build -f docker/Dockerfile.python-runner -t vitest-playground-python-runner:latest .` 完成后可参加 Python 结业考试并生成按轨道核验的证书。
- **Capstone 项目工作区**：`/python/project` 提供 `app.py`、`test_app.py`、`README.md` 文件树、本地保存/重置、服务端 8 项隐藏验收和本地提交记录；项目使用独立 PostgreSQL database 与账号，连接串只在服务端注入，启动：`docker compose -f docker/docker-compose.project-db.yml up -d`。登录用户可启动独立 API 预览，空闲 15 分钟自动停止；验收后生成可下载的 Markdown 报告与项目代码审查结果。
- **Java Spring Boot 项目**：`/java/project` 提供 Spring Boot 3.4 + Spring Data JPA + MySQL 8.4 图书管理 API 的 10 文件 starter，隐藏注入 8 个 JUnit 5 验收用例，使用一项目一 MySQL database/账号与 Docker 隔离运行；登录用户可启动独立 Spring Boot 预览，验收通过后可提交 `/api/java-capstone` 并生成 `/java/project/certificate` 项目证书（`VP-JAVA-` 前缀）。MySQL 启动：`docker compose -f docker/docker-compose.java-project-db.yml up -d`。
- **测试出口项目**：`/testing/project` 提供 CI 质量门禁项目，服务端隐藏注入 6 个 Vitest 验收用例，覆盖失败用例、覆盖率、flaky、耗时与多原因聚合；`/testing/project/vitest-component-library` 提供组件库 Button 项目，隐藏注入 4 个 happy-dom 验收用例；`/testing/project/vitest-api-contract` 提供 API 契约客户端，隐藏注入 4 个 MSW 验收用例。三个项目都输出验收报告与代码审查。
- **前端开发基础课程**：新增 8 章 32 节 HTML/CSS/JavaScript/TypeScript/浏览器/React/工程化课程，与原有 76 节 Vitest / Playwright 测试专项合并为 28 章 / 108 课；测试工程师就业证书仍只按 76 节测试专项核验。
- **Vitest 测试出口课程**：第二十七章 7 节（API 契约测试、假时钟消除 flaky、可访问性角色查询、MSW 拦截/错误/请求断言、CI 质量门禁），第二十八章 4 节 Playwright E2E（首个浏览器测试、表单交互、筛选定位、page.route 网络拦截），当前 28 章 / 108 课。
- **Playwright E2E 运行链路**：`POST /api/run` 按课时 `runtime: 'playwright'` 分派；服务端为每次运行启动一次性夹具站点，用 `@playwright/test` 驱动真实 Chromium，解析 JSON reporter 返回逐用例结果与失败行号。需要本机已安装 Chromium（`pnpm exec playwright install chromium`）。
- **Vitest 浏览器模式**：真实 Chromium 组件测试（`pnpm test:browser`，与课程 E2E 运行链路相互独立）。
- **桌面工作台改版**：固定侧边栏 + 顶部状态条，移除移动端响应式分支；站点品牌从 Vitest 单轨升级为 TestLab 测试实验室，前端轨道更名为“前端开发实验室”。
- **视觉回归实验室**、**PWA/桌面工作台**、**Docker 隔离运行器**、**课时级 SEO**。

完整说明与验收命令见 [`docs/guides/2026-12-05-new-features.md`](docs/guides/2026-12-05-new-features.md)。

## 学习章节

> 课程数据已扩展为前端开发 28 章 / 108 课（32 节基础 + 76 节测试专项）；以下为历史 Vitest 大纲，完整目录以 `/testing` 页面为准。

### 第一章：Vitest 基础入门
- [1.1 第一个测试用例](./src/pages/vitest-learn/basics)
- [1.2 常用匹配器](./src/pages/vitest-learn/basics)
- [1.3 测试运行模式](./src/pages/vitest-learn/basics)

### 第二章：测试结构
- [2.1 describe 和 it](./src/pages/vitest-learn/structure)
- [2.2 生命周期钩子](./src/pages/vitest-learn/structure)
- [2.3 跳过和专注测试](./src/pages/vitest-learn/structure)

### 第三章：Mock 与 Stub
- [3.1 vi.fn() 模拟函数](./src/pages/vitest-learn/mock)
- [3.2 vi.mock() 模块模拟](./src/pages/vitest-learn/mock)
- [3.3 vi.spyOn() 方法监控](./src/pages/vitest-learn/mock)
- [3.4 清除和重置 Mock](./src/pages/vitest-learn/mock)

### 第四章：异步测试
- [4.1 async/await 测试](./src/pages/vitest-learn/async)
- [4.2 Promise 链式测试](./src/pages/vitest-learn/async)
- [4.3 错误处理测试](./src/pages/vitest-learn/async)

### 第五章：数组和对象测试
- [5.1 toEqual vs toBe](./src/pages/vitest-learn/array-object)
- [5.2 数组匹配器](./src/pages/vitest-learn/array-object)
- [5.3 对象匹配器](./src/pages/vitest-learn/array-object)
- [5.4 组合匹配器](./src/pages/vitest-learn/array-object)

### 第六章：Timer 和 Fake Timers
- [6.1 假时钟](./src/pages/vitest-learn/timers)
- [6.2 setInterval 测试](./src/pages/vitest-learn/timers)
- [6.3 Date 对象假时钟](./src/pages/vitest-learn/timers)

### 第七章：Snapshot 测试
- [7.1 基础快照](./src/pages/vitest-learn/snapshot)
- [7.2 更新快照](./src/pages/vitest-learn/snapshot)

### 第八章：高级测试技巧
- [8.1 参数化测试](./src/pages/vitest-learn/advanced)
- [8.2 自定义匹配器](./src/pages/vitest-learn/advanced)
- [8.3 测试配置和隔离](./src/pages/vitest-learn/advanced)

### 第九章：覆盖率与高级技巧
- [9.1 测试覆盖率](./src/pages/vitest-learn/coverage-advanced)
- [9.2 测试标签与筛选](./src/pages/vitest-learn/coverage-advanced)
- [9.3 并发测试](./src/pages/vitest-learn/coverage-advanced)
- [9.4 重试不稳定测试](./src/pages/vitest-learn/coverage-advanced)
- [9.5 测试组织与钩子](./src/pages/vitest-learn/coverage-advanced)
- [9.6 mock 进阶：依次返回与时间控制](./src/pages/vitest-learn/coverage-advanced)
- [9.7 性能基准测试](./src/pages/vitest-learn/coverage-advanced)

### 第十章：测试替身
- [10.1 Dummy（虚设对象）](./src/pages/vitest-learn/test-doubles)
- [10.2 Stub（存根）](./src/pages/vitest-learn/test-doubles)
- [10.3 Spy（监视器）](./src/pages/vitest-learn/test-doubles)
- [10.4 Fake（伪对象）](./src/pages/vitest-learn/test-doubles)
- [10.5 测试替身对比](./src/pages/vitest-learn/test-doubles)

### 第十一章：测试数据构建
- [11.1 隐式 vs 内联 Fixture](./src/pages/vitest-learn/fixture)
- [11.2 工厂函数](./src/pages/vitest-learn/fixture)
- [11.3 序列工厂函数](./src/pages/vitest-learn/fixture)

### 第十二章：Vitest 与 Jest 对比
- [12.1 语法对比](./src/pages/vitest-learn/vitest-vs-jest)
- [12.2 Jest 迁移到 Vitest](./src/pages/vitest-learn/vitest-vs-jest)
- [12.3 为什么选择 Vitest](./src/pages/vitest-learn/vitest-vs-jest)

### 第十三章：测试策略
- [13.1 状态验证 vs 行为验证](./src/pages/vitest-learn/test-strategy)
- [13.2 独居测试 vs 群居测试](./src/pages/vitest-learn/test-strategy)
- [13.3 不需要测试的代码](./src/pages/vitest-learn/test-strategy)

### 第十四章：TDD 实战演练
- [14.1 TDD：实现 FizzBuzz](./src/pages/vitest-learn/tdd-practice)
- [14.2 TDD：判断变位词](./src/pages/vitest-learn/tdd-practice)
- [14.3 TDD：判断闰年](./src/pages/vitest-learn/tdd-practice)
- [14.4 TDD：判断回文](./src/pages/vitest-learn/tdd-practice)
- [14.5 TDD：凯撒密码](./src/pages/vitest-learn/tdd-practice)

### 第十五章：React 组件测试（jsdom）
- [15.1 渲染组件](./src/pages/vitest-learn/react-testing)
- [15.2 状态与事件](./src/pages/vitest-learn/react-testing)
- [15.3 受控输入](./src/pages/vitest-learn/react-testing)

### 第十六章：TDD 进阶实战
- [16.1 TDD：罗马数字](./src/pages/vitest-learn/tdd-advanced)
- [16.2 TDD：有效括号](./src/pages/vitest-learn/tdd-advanced)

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

Java 30 节全量校验（Docker 模式）：

```powershell
$env:JAVA_CURRICULUM_CHECK='1'; $env:JAVA_RUNNER_MODE='docker'; pnpm vitest run tests/java-runner.test.ts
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
- @playwright/test + Chromium（课程 E2E 运行链路）
- MSW 2（课程中的 API 请求模拟，仅在服务端沙箱运行）
- `@vitest/coverage-v8`（覆盖率）
- Java 21 + Maven + JUnit 5 + Mockito（Java 课时；优先 Docker 镜像，未构建时回退本机 JDK 21+ / Maven 3.9+）
- 服务端运行器（见 `vitestServerRunner.ts`）：在本机沙箱目录用「项目已安装的 vitest」真实运行用户代码

> 说明：早期版本曾用 `@webcontainer/api` 在浏览器内启动 Node 运行测试，现已改为由本地 Vite 服务器中间件 `/api/run-vitest` 调用本机真实 Vitest，离线即可运行（前提 `node_modules` 已安装）。

## 核心能力

- **真实 Vitest 运行**：浏览器把代码 POST 到本地 Vite 中间件的 `/api/run-vitest`，由服务端在沙箱目录用真实 Vitest 运行（多文件、`vi.mock`、快照、覆盖率等行为与本地一致），结果结构化返回。
- **真实 Playwright E2E**：第二十章课时通过通用 `/api/run` 分派，服务端启动一次性夹具站点并用 `@playwright/test` 驱动本机 Chromium，结果包含逐用例耗时与失败行号。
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
- 首次运行测试时，若本机 `node_modules` 未安装 `vitest` 等依赖，请先执行 `pnpm install`；Playwright E2E 课时还需要 `pnpm exec playwright install chromium`。依赖就绪后即可离线运行。
- Java 课时支持两种运行方式：默认 `JAVA_RUNNER_MODE=auto`，检测到 `vitest-playground-java-runner:latest` 镜像时在一次性 Docker 容器中离线运行，否则回退本机 JDK 21+ / Maven 3.9+；设置 `JAVA_RUNNER_MODE=docker` 可强制要求镜像。镜像构建：`docker build -f docker/Dockerfile.java-runner -t vitest-playground-java-runner:latest docker/java-runner`。
- 回退到本机模式时，运行器会在本机执行用户代码，仅适用于本地学习工具；生产环境应强制 `JAVA_RUNNER_MODE=docker` 并只开放受信网络。

> 说明：本项目已从 Ant Design Pro（Umi Max）模板剥离，仅保留 antd 组件库。
> 测试执行引擎为本地服务端内的真实 Vitest 与 Playwright（见 `src/pages/vitest-learn/runner.ts`、`vitestServerRunner.ts`、`server/runner/playwrightRunner.ts`）。

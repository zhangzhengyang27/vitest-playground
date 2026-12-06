# 零基础到就业全栈教学平台实施方案

> 状态：执行中。Phase 0–7 的核心闭环已落地，Phase 5 的 Python 100 课、4 个项目、前端共同基础与证书拆分已完成；Phase 8 的生产化仍待推进。
>
> 当前基线（2026-12-06）：Vitest 32 章 / 130 课、Python 11 章 / 100 课（30 核心 + 70 进阶选修）、Java 6 章 / 30 课；Python 4 个项目（Capstone + CLI 记账 + 图书 REST API + 全栈任务板），前端共同基础 24 节，完课证书与就业证书拆分；真实 Vitest / pytest / JUnit 5 / Playwright / Next.js runner、账号、云进度、考试、证书、社区、AI 助教、统一作品集、人工审查与管理员学习成果看板均已存在。
>
> 本计划把现有产品扩展为「一个底座 + 多条全栈/测试轨道」，首发 Python，随后把 Vitest 测试出口产品化，Java 后置；不接邮件、不做视频课、不做支付。

## 1. 目标与边界

### 1.1 已确认的产品方向

- 选择 **A：零基础到就业**，不是只做测试专题课。
- 产品形态：**独立产品入口，共用技术底座**。
  - 产品层：Vitest 实验室、Python 全栈实验室、Java 全栈实验室，各自有首页、课程体系、证书和 SEO。
  - 技术层：共用账号、课程引擎、代码编辑器、Runner、进度、证书、AI 反馈、社区。
- 首发 **Python 全栈**；Java 全栈在 Python 的容器、课程、项目验收跑通后再启动。
- **就业出口全都要**：Python 后端/全栈、Java 后端、测试/质量工程三条都保留，但不同时上线。首发 Python，现有 Vitest 升级为测试/质量工程出口，Java 最后复制。
- 首发 **30 节 MVP 只做 Python**；测试出口和 Java 只做数据模型与路由预留，不进入首发内容排期。
- 第一阶段先做 **5～10 人小范围内测**，不直接公开招生。
- 产品入口先做 `/python`、`/java`、`/testing` 路由，验证后再绑定独立域名。
- 第一版项目课直接使用 **PostgreSQL + 受控项目预览**，不用 SQLite 替代真实数据库；预览仅登录用户可访问。
- 内测阶段 PostgreSQL 使用**共享实例 + 每项目独立 database**，不共用业务表。
- 不使用 SMTP、邮件验证、邮件通知或营销邮件；账号与通知继续走现有站内方案。

### 1.2 目标用户

- 有基本电脑操作能力，但没有编程基础或只有零散前端经验。
- 就业出口：
  - 初级 Python 后端 / 全栈
  - 初级 Java 后端
  - 测试 / 质量工程
- 学习时间假设：每周 10～15 小时，完整轨道 6～9 个月；全职学习可压缩到 3～5 个月。

### 1.3 毕业标准（就业证书）

不是“看完课程”就发证书。每条主修轨道需要满足：

1. 完成该轨道 90% 以上课时，并且服务端记录为通过。
2. 完成 3～4 个项目，其中至少 1 个是全栈项目并可本地/容器运行。
3. 项目通过自动测试 + 人工/规则代码审查。
4. 轨道考试 ≥ 80 分。
5. 提交作品集页面和项目说明。

“就业”指具备投递初级岗位的项目与测试能力，不承诺包就业。

### 1.4 明确不做

- 不做视频课程平台。
- 不做支付、分销、营销邮件。
- 不做多租户 SaaS 计费。
- 不在第一阶段做完整云端 IDE。
- 不同时开发 Python 和 Java 两条完整轨道。
- 不把“零基础”做成“一门课教完三个语言”；先 Python，再把 Vitest 测试出口产品化，最后 Java。

## 2. 产品结构

### 2.1 产品入口

建议保留一个代码库，先通过路由区分产品，后续再绑定独立域名：

```text
/                        现有 Vitest 实验室首页
/testing                 Vitest 测试/质量工程就业入口
/python                  Python 全栈实验室首页
/python/:chapter/:lesson Python 课时页
/java                    Java 全栈实验室首页
/java/:chapter/:lesson   Java 课时页
/vitest-learn/...        现有路由，保持兼容
```

独立域名作为部署层实现，例如 `python.example.com` 反向代理到 `/python`；不复制一套账号和课程服务。

### 2.2 轨道划分

| 轨道 | 目标 | 上线顺序 |
|---|---|---|
| Vitest 实验室 | 前端测试与质量工程就业出口 | 已存在，补就业项目与证书 |
| Python 全栈 | Python + FastAPI + PostgreSQL + pytest + Docker | 第一 |
| Java 全栈 | Java + Spring Boot + MySQL + JUnit 5 + Docker | 第三 |
| 前端共同基础 | HTML/CSS/JS/React 基础，供两条全栈轨道共用 | Python 轨道中后段 |

三条就业出口共用同一个账号、社区和课程引擎；不是三个互不相干的平台。Vitest 轨道已补到 76 课，Playwright E2E 与三个测试项目已落地，继续补测试工程师证书与作品集。

### 2.3 三条就业出口的能力矩阵

| 能力 | Python 后端/全栈 | Java 后端 | 测试/质量工程 |
|---|---|---|---|
| 主语言 | Python | Java | TypeScript/JavaScript |
| Web 框架 | FastAPI | Spring Boot | React 组件测试 |
| 数据库 | PostgreSQL | MySQL | SQL 查询与测试数据 |
| 测试 | pytest | JUnit 5 + Mockito | Vitest + Playwright |
| 工程化 | Docker + GitHub Actions | Maven + Docker + CI | CI、覆盖率、质量门禁 |
| 代表项目 | FastAPI 任务 API | Spring Boot 任务 API | 组件库/契约/E2E 项目 |
| 首发节奏 | 第一 | 第三 | 第二 |

### 2.4 每条主修轨道的课程阶段

| 阶段 | 内容 | 建议节数 |
|---|---|---|
| 0. 计算机基础 | 命令行、Git、HTTP、JSON、开发环境 | 8～10 |
| 1. 语言基础 | 语法、数据结构、函数、OOP、异常、文件、异步 | 25～30 |
| 2. Web 前端基础 | HTML/CSS/JS、DOM、fetch、React 入门 | 20～25 |
| 3. 后端与数据库 | Web 框架、REST、SQL、ORM、鉴权 | 30～35 |
| 4. 测试与工程化 | 单元/接口测试、Docker、CI、日志、配置、安全 | 15～20 |
| 5. 项目与求职 | 4 个项目、代码审查、作品集、模拟面试 | 4 个项目 |

完整轨道控制在 **100～130 节 + 4 个项目**。第一版只做 30 节 MVP，不直接铺满 100 节。

### 2.5 项目阶梯

每个项目都必须有：需求说明、验收测试、隐藏测试、参考实现、代码审查清单、部署说明。

1. **CLI 工具**：文件处理或任务管理，练语法、异常、测试。
2. **REST API**：FastAPI/Spring Boot CRUD，练路由、校验、数据库。
3. **全栈应用**：前端调用后端，练联调、鉴权、分页、错误处理。
4. **可部署项目**：Docker + CI + 环境配置 + 项目文档，作为作品集主项目。

## 3. 课程体系

### 3.1 Python 全栈完整轨道

- Python 基础：类型、容器、控制流、函数、模块、异常、文件、类、dataclass、异步入门。
- pytest：fixture、参数化、异常断言、mock/monkeypatch、覆盖率、测试组织。
- FastAPI：路由、Pydantic、依赖注入、错误处理、中间件、分页、鉴权。
- 数据库：SQL 基础、PostgreSQL、SQLAlchemy、迁移。
- 前端：HTML/CSS/JS、DOM、fetch、React 基础、表单与错误状态。
- 工程化：项目结构、配置、日志、Docker、GitHub Actions、代码质量。
- 项目：CLI、任务 API、全栈任务板、可部署作品集项目。

### 3.2 Python MVP：30 节

MVP 只验证“零基础能开始、能写测试、能做出一个 API”，不等于完整就业轨道。

| 模块 | 节数 | 内容 |
|---|---:|---|
| A. Python 基础 | 8 | 环境与变量、字符串/数字、list/dict/set、控制流、函数、模块、异常与文件、类与 dataclass |
| B. pytest | 6 | 第一个测试、assert/异常、fixture、参数化、mock/monkeypatch、覆盖率 |
| C. FastAPI | 8 | HTTP/JSON、第一个接口、Pydantic、路径与查询参数、错误处理/依赖注入、PostgreSQL/SQL、CRUD、API 测试 |
| D. 工程化与项目 | 8 | 项目结构、配置与环境变量、日志、简单鉴权、分页过滤、Dockerfile、GitHub Actions、Capstone 任务 API |

Capstone 验收：

- `GET /tasks`、`POST /tasks`、`PATCH /tasks/:id`、`DELETE /tasks/:id`
- PostgreSQL 持久化
- 参数校验与错误码
- 至少 8 个 pytest 用例
- Dockerfile 可构建
- README 含运行、测试、接口说明

### 3.3 Java 全栈轨道（第三阶段）

- Java 基础：语法、集合、OOP、异常、泛型、Stream、JVM 基础。
- JUnit 5：断言、生命周期、参数化、Mockito、测试组织。
- Spring Boot：REST、Validation、JPA、MySQL、事务、鉴权。
- 工程化：Maven、JaCoCo、Docker、CI。
- 项目：CLI、REST API、全栈任务板、可部署项目。

Java 课时运行先用 `javac + JUnit Console Launcher`，不要一开始就用 Maven 跑每一节课；Maven 只用于项目课，避免每节课都等依赖解析。

### 3.4 前端共同基础

不重新做一套前端课程，直接作为两条全栈轨道的共用模块：

- HTML/CSS/JS 基础
- DOM 与事件
- fetch 与错误处理
- React 组件、状态、表单
- 前后端联调、CORS、鉴权状态
- 基础可访问性与移动端

现有 Vitest 实验室继续承担“前端测试进阶”，不重复讲基础语法。

## 4. 技术架构

### 4.1 现状与不足

现有能力：

- Vite 中间件挂载 `/api/run-vitest` 等接口，dev/preview 共用。
- `vitestServerRunner.ts` 在临时目录启动真实 Vitest，支持 TDD、覆盖率、benchmark、Docker 隔离。
- 账号、云进度、考试、证书、社区、AI 助教已可用。
- 课程数据在 `data.ts`，`publicData.ts` 自动剥离答案。

不足：

- Runner 只认 Vitest，`RunResult` 与课程查找都绑定单一运行时。
- 进度 key 是扁平的 `chapter:lesson`，证书按 72/72 全量计算。
- 课时页和编辑器围绕 Vitest 设计，无法承载 Python/Java。
- 没有持久化工作区、数据库、项目预览和项目级验收。
- 课程集中在一个 `data.ts`，扩到 100 节后不可维护。

### 4.2 目标架构

```text
浏览器
  -> 产品入口（vitest / python / java）
  -> 通用课时页 + Monaco
  -> POST /api/run
  -> 服务端按 track 查找课时
  -> Runner 适配器（vitest / pytest / junit）
  -> 临时目录或每用户容器
  -> 统一 RunResult
```

目录建议：

```text
src/content/tracks/vitest.ts
src/content/tracks/python-foundation.ts
src/content/tracks/python-fastapi.ts
src/content/tracks/java-foundation.ts
src/pages/vitest-learn/         现有页面，逐步通用化
server/runner/core.ts            统一契约、限流、结果归一化
server/runner/vitest.ts          从 vitestServerRunner.ts 抽离
server/runner/pytest.ts
server/runner/junit.ts
docker/python-runner/
docker/java-runner/
```

第一阶段不强制拆成 monorepo；先在现有仓库内抽目录，避免大迁移。

### 4.3 课程数据模型

保留现有 `Chapter` / `Lesson` 字段，新增轨道层：

```ts
export type Runtime = 'vitest' | 'pytest' | 'junit';

export interface Track {
  key: string;                 // vitest | python | java
  title: string;
  description: string;
  language: 'typescript' | 'python' | 'java';
  runtime: Runtime;
  chapters: Chapter[];
  certificateTitle: string;
  examKey: string;
}

export interface Lesson {
  // 现有字段保持不变
  key: string;
  title: string;
  description: string;
  code: string;
  solution?: string;
  tips?: string[];
  grader?: string;
  hiddenGrader?: string;
  quiz?: Quiz[];
  extraFiles?: Record<string, string>;

  // 新增
  mode?: 'test' | 'implementation'; // 默认 test；有 grader 时按 implementation
  entry?: string;                   // main.py / Main.java / lesson.spec.ts
  runtime?: Runtime;                // 默认继承 track
  project?: boolean;                // 项目课，允许持久化工作区
}
```

兼容策略：

- `data.ts` 继续导出 `chapters`，指向 Vitest 轨道，现有页面不改也能跑。
- 新增 `tracks` 导出，首页和路由逐步切换。
- `publicData.ts` 导出 `tracks` 与 `chapters` 别名；生成脚本按 track 剥离 `solution`、`hiddenGrader`、`review.correct`。

### 4.4 Runner 契约

```ts
export interface RunContext {
  track: Track;
  lesson: Lesson;
  userCode: string;
  files: Record<string, string>;
  timeoutMs: number;
}

export interface RunnerAdapter {
  runtime: Runtime;
  buildFiles(ctx: RunContext): Record<string, string>;
  command(ctx: RunContext, workDir: string): {
    file: string;
    args: string[];
    env?: NodeJS.ProcessEnv;
  };
  parseResult(workDir: string, stdout: string, stderr: string): Promise<RunResult>;
}
```

约束：

- 客户端只提交 `trackKey / chapterKey / lessonKey / code`，不能指定 runtime、grader 或文件路径。
- 服务端按课时数据选择 adapter，客户端无法越权。
- 所有 adapter 输出同一个 `RunResult`，前端结果面板不感知语言。
- 超时、并发、队列、400/429 语义保持一致。
- 现有 `/api/run-vitest` 保留，内部映射到 Vitest 轨道；新增 `/api/run` 作为通用入口。

### 4.5 Python Runner

- 基础镜像：固定 Python 3.13；本机 3.14 只做本地验证，不直接作为生产版本。
- 依赖：`pytest`、`pytest-json-report`、`coverage`、`fastapi`、`httpx`、`sqlalchemy`（项目课再按需增加）。
- 执行：`pytest --json-report --json-report-file=result.json`，读取 JSON 归一化为 `RunResult`。
- 覆盖率：`coverage json`，只在该课开启时执行。
- 文件：`main.py`、`test_main.py`、`hidden_test.py`、`extraFiles`；文件名白名单，拒绝路径穿越。
- 错误定位：第一版返回失败用例和 traceback；行号 marker 第二阶段再做。

### 4.6 Java Runner

- 课时运行：固定 JDK 21 镜像，`javac` 编译 + JUnit Platform Console Launcher 执行，输出 XML/JSON 后归一化。
- 项目课：Maven + 预烘焙依赖缓存，避免每次联网下载。
- 不在课时级使用 Spring Boot 启动完整应用；Spring Boot 测试用 `@SpringBootTest`/MockMvc 的切片课，项目课再跑完整应用。
- Java 镜像体积大，必须单独构建、单独并发配额和磁盘清理。

### 4.7 容器与工作区

公开环境不直接在宿主执行用户代码：

- 每用户/每项目独立容器或临时容器。
- `--network none`（需要数据库时使用内部专用网络，只连数据库 sidecar）。
- CPU、内存、pids、超时、磁盘配额。
- 只读根文件系统 + 非 root + `no-new-privileges`。
- 临时目录跑完即删；项目工作区持久化并设 TTL。
- 空闲容器回收；队列满返回 429。

MVP 的单文件练习可以只使用临时目录；**项目课直接使用 PostgreSQL + 受控预览**。内测阶段共享一个 PostgreSQL 实例，但每个项目使用独立 database 和独立账号，不能共用业务表；预览路由必须校验登录会话，只允许项目所有者访问，空闲回收。

### 4.8 进度、证书与考试

- 进度 key 改为 `trackKey:chapterKey:lessonKey`。
- 读取旧进度时自动迁移：旧 key 前面补 `vitest:`，不丢现有用户数据。
- 证书按 track 计算，不再使用全局 72/72；`GET /api/me/certificate?track=python`，不传默认 Vitest。
- 考试题库按 track 拆分；考试结果记录 `trackKey`。
- 新增“就业证书”等级：完成课时 + 考试 + 项目审查；普通“完课证书”只要求课时与考试。
- 现有 Vitest 证书行为保持不变，避免老用户失效。

### 4.9 内容生产管线

- 按 track 拆文件，禁止继续把所有课时堆进 `data.ts`。
- `pnpm check:lessons --track python`：
  - 初始代码必须失败；
  - `solution` 必须通过；
  - `hiddenGrader` 必须通过；
  - 公开数据不得包含答案；
  - key 在 track 内唯一。
- 内容模板固定：目标、前置知识、讲解、示例、练习、测试、提示、参考答案、常见错误。
- 先写 TS 模块；如果后续 100 节维护困难，再迁移 Markdown/MDX，不在 MVP 前重构。

### 4.10 前端与零基础体验

- 新增 Track 首页、课程导航、课时页；现有 Vitest 页面保持兼容。
- Monaco 按语言懒加载 Python/Java 语法高亮，避免主包膨胀。
- 零基础模式：
  - 每课先显示“本课目标”和“完成标准”；
  - 默认只显示当前文件，项目课再显示文件树；
  - 错误信息翻译成人话；
  - 提示分三层，不直接给答案；
  - 运行按钮和结果面板保持现有交互。
- 移动端继续遵守 390px 无横向溢出。
- 项目课增加提交、运行、测试、预览、重置工作区。

### 4.11 SEO 与产品化

- `/python`、`/java` 独立落地页；课时页独立 title/description/canonical。
- `gen-sitemap.ts` 按 track 生成，不手写 URL。
- 社区仍只有一个；帖子带 track 标签，不拆三个社区。
- 通知只做站内；不接邮件。
- 独立域名通过反向代理映射，不复制服务。

## 5. 分阶段实施

### Phase 0：产品定稿（约 1 周）

**目标**：把“零基础到就业”变成可验收的课程产品，而不是先写代码。

- [x] 写 `docs/product/python-fullstack-mvp.md`：目标岗位、毕业标准、30 节目录、项目验收。
- [x] 写三条就业出口的能力矩阵：Python 后端/全栈、Java 后端、测试/质量工程；首发只交付 Python。
- [x] 确认首发为 Python；Java 只做技术预研，不进入开发排期。
- [x] 确认课程语言为中文，代码注释中文优先。
- [x] 定义 5～10 人内测 cohort 的招募标准、反馈节奏和退出条件（`docs/product/beta-cohort-playbook.md`）。
- [x] 定 5 个指标：第一课完成率、课时通过率、项目提交率、7 日留存、证书转化率（`/admin/metrics`）。

**退出标准**：课程目录、毕业标准、MVP 范围签字确认。

### Phase 1：多轨道底座（约 2 周）

**目标**：现有 Vitest 72 课不回归，同时能挂载 Python/Java 空轨道。

- [x] 新增 `Track` 类型与 `tracks` 导出，`chapters` 保持兼容。
- [x] 把 `data.ts` 拆成 `src/content/tracks/vitest.ts` 与聚合入口。
- [x] `gen-public-data.ts` 支持多 track，继续剥离答案。
- [x] 路由新增 `/python`、`/java`、`/testing`，旧 `/vitest-learn/...` 保持。
- [x] 进度 key 加 track 前缀，完成旧数据迁移。
- [x] 证书与考试接口支持 `track` 参数，默认 Vitest。
- [x] 首页新增轨道卡片；AppLayout 暂用首页入口切换轨道。
- [x] 回归：`pnpm tsc`、`pnpm test`、`pnpm build`、`pnpm test:browser`。

**退出标准**：Vitest 72 课、证书、考试、社区全部原样通过；新增空轨道可访问。

### Phase 2：通用 Runner + Python 执行（约 2～3 周）

**目标**：一节课能选择 Vitest 或 pytest，客户端契约不变。

- [x] 抽 `server/runner/core.ts`：`RunContext`、`RunnerAdapter`、限流、结果归一化。
- [x] 把 `vitestServerRunner.ts` 包成 Vitest adapter，旧 API 继续工作。
- [x] 新增 `POST /api/run`，服务端按 track 查找课时并分派。
- [x] 新增 `docker/Dockerfile.python-runner` 镜像：Python 3.13 + pytest + JSON report + coverage。
- [x] 实现 pytest adapter：文件装配、命令、结果解析、超时 kill。
- [x] 文件白名单、最小环境变量、每请求独立目录。
- [x] 安全基线：路径穿越单测；容器非 root、无网络、限资源；跑完清理。
- [x] 用 3 节试点课验证：初始代码失败、参考答案通过、隐藏测试通过。

**退出标准**：Python 试点课可运行；Vitest 既有测试全绿；容器无残留。

### Phase 3：Python 30 节 MVP 内容（约 4～6 周）

**目标**：零基础用户能完成第一个可验收 API 项目。

- [x] 按 3.2 的 30 节目录写课程数据（4 章 30 课）。
- [x] 每课包含目标、示例、练习、可见测试、隐藏测试、提示、参考答案。
- [x] 完成 Capstone 任务 API 的项目模板、验收测试、README。
- [x] 课程检查脚本覆盖 Python 轨道（`tests/python-curriculum.test.ts`，默认跳过，手动开启）。
- [ ] 5～10 名真实用户内测，记录第一课放弃点、报错率、项目完成率（当前暂停，先做功能收尾）。
- [ ] 根据内测修正讲解和错误文案，不先扩课。

**退出标准**：30 节全部可通过；至少 3 名用户完成 Capstone；无答案泄漏。

### Phase 4：FastAPI 项目环境、PostgreSQL 与预览（约 4～5 周）

**目标**：从“单文件练习”升级到“可运行、可预览、可验收的项目”。

- [x] 项目工作区：文件树、保存、重置、提交（本地 MVP，文件存 localStorage）。
- [x] PostgreSQL：内测共享实例，每项目独立 database 和账号；连接信息只在服务端注入。
- [x] 数据库初始化/迁移：项目启动时自动建库/建表，失败时给出可读错误（MVP：自动建库/建表；正式迁移工具后续）。
- [x] 项目级验收：运行测试、检查接口、生成验收报告（MVP：服务端验收摘要 + 可下载 Markdown）。
- [x] 项目预览：只代理平台登记端口，使用临时子域名/路径；必须校验登录会话，只允许项目所有者访问，空闲自动停止（MVP：登录用户隔离 + 路径代理 + 15 分钟回收）。
- [x] Python 结业考试与证书：15 道 Python 题库随机抽 10 题、80 分通过；证书按 track 核验 30 节服务端进度与考试成绩。
- [x] 项目代码审查规则：结构、错误处理、测试覆盖、配置安全（MVP：静态规则 + 报告内展示）。
- [ ] 容器配额、数据库连接数、磁盘和成本监控。

**退出标准**：Capstone 可在平台内运行、测试、预览、提交；删除项目时数据库和容器一起清理。

### Phase 5：Python 完整轨道 + 前端共同基础（约 6～8 周）

**目标**：从 30 节扩展到 100～130 节。

> 2026-12-06 第一批：Python 从 4 章 30 课扩到 6 章 50 课，新增“Python 工程进阶”10 节与“FastAPI 进阶”10 节；20 节均标记 `optional: true`，已完成真实 pytest 校验（starter 失败、solution 通过），可记录进度，但暂不计入 30 节就业证书。下一步继续补 Python 基础、pytest 进阶、数据库、Docker/CI，并规划 CLI、REST API、全栈任务板三个项目。
>
> 2026-12-06 第二批：Python 从 6 章 50 课扩到 8 章 70 课，新增“pytest 进阶”10 节（参数化、fixture 工厂/清理、monkeypatch、capsys、tmp_path、异常消息、approx、测试类）与“数据库进阶”10 节（GROUP BY、JOIN、事务、窗口函数、UPSERT、SQLAlchemy select/关系/事务/分页/聚合）。20 节仍为 `optional: true`，已完成真实 Docker pytest 校验；证书继续只认 30 节核心。
>
> 2026-12-06 第三批：Python 从 8 章 70 课扩到 11 章 100 课，新增“标准库实战”10 节（pathlib、JSON 配置、CSV、日期区间、正则、Counter、itertools、subprocess、argparse、lru_cache）、“Docker 与部署”10 节（基础/多阶段 Dockerfile、.dockerignore、Compose API+DB、环境配置、健康检查、pg_dump、资源限制、上线清单、蓝绿回滚）与“CI 与质量门禁”10 节（GitHub Actions、矩阵、缓存键、质量门禁、覆盖率门禁、artifact、semver、changelog、发布门禁、流水线摘要）。30 节均为 `optional: true`，已逐章真实 Docker 校验；同时新增 3 个无数据库项目、前端共同基础 24 节、完课证书与移动端导航。

- [x] pytest 进阶、FastAPI 进阶、数据库进阶（共 30 节选修，真实 pytest 校验通过）。
- [x] 补 Python 基础缺口、标准库、Docker 与 CI 课程（100 课收口）。
- [x] 补前端共同基础 24 节（`/foundation`，复用现有课时）。
- [x] 增加 3 个项目：CLI 记账、图书 REST API、FastAPI 全栈任务板（每个 8 项隐藏验收）。
- [x] 项目审查与作品集页面（`/portfolio` 统一作品集 + `/admin/reviews` 人工审查队列）。
- [x] 课程 SEO、移动端、可访问性验收（sitemap 335 URLs、抽屉导航、跳转链接与真实面包屑）。
- [x] 证书拆分：完课证书 `/completion-certificate`（全部课时，`VC-`）/ 就业证书 `/certificate`（核心课时 + 考试，`VP-`）。

**退出标准**：完整 Python 轨道可报名；4 个项目可验收；证书逻辑按 track。

### Phase 5B：Vitest 测试/质量工程出口（约 3～4 周）

**目标**：把已有 72 课的 Vitest 实验室升级为第三条就业出口，而不是只做测试知识库。

> 2026-12-05 进展：第十九章已扩到 7 节（API 契约测试、假时钟、可访问性、MSW 拦截/错误/请求断言、CI 质量门禁）；第二十章新增 4 节 Playwright E2E，`POST /api/run` 已可按课时 `runtime: 'playwright'` 在真实 Chromium 中执行；`/testing/project` 已有 CI 质量门禁、组件库 Button、API 契约三个项目（分别 6/4/4 项隐藏验收、报告与代码审查）。
> 2026-12-05 第二批：`/testing/portfolio` 服务端作品集（提交时重新跑隐藏验收）、`/testing/certificate` 测试工程师就业证书（76 课 + 考试 80 + 三项目审查 80）与 `GET /api/testing/portfolio` / `GET /api/me/testing-certificate` 已落地。

- [x] 重组为“测试工程师路径”：测试基础、组件测试、E2E、API 测试、CI、质量门禁（`/testing/path`，6 阶段覆盖 20 章 / 76 节）。
- [x] 补 Playwright E2E（4 节课程 + 真实 Chromium 运行链路）；MSW、可访问性和 flaky test 专题已落地。
- [x] 增加 3 个测试项目：组件库测试、API 契约测试、CI 质量门禁。
- [x] 增加测试工程师就业证书：课时 + 考试 + 项目审查（首批已落地）。
- [x] 与 Python/Java 轨道共享项目作品集和社区标签（`/portfolio` 已统一三轨项目与证书）。
- [ ] 独立落地页、SEO、移动端验收（`/testing/path` 已上线，sitemap/llms 已收录，390px 无横向溢出；独立域名待定）。

**退出标准**：测试出口有完整项目与证书，不再只是“Vitest 语法课”；现有 76 课全部保留。

### Phase 6：Java 全栈轨道（约 8～12 周）

**目标**：复制 Python 已验证的底座，不重新设计产品。

> 2026-12-05 第三批：`docker/Dockerfile.java-runner` 已落地，镜像内置 JDK 21 + Maven + JUnit/Mockito 离线缓存；`JAVA_RUNNER_MODE=auto/docker/local` 可切换，Docker 模式使用 `--network none`、内存/CPU/PID 限制、`--cap-drop ALL`，默认超时 120s 并自动 kill。
> 2026-12-05 第二批：`runtime: 'junit'` + Maven/Surefire 运行器已落地；Java 30 节 MVP（6 章：基础、JUnit 5、集合、OOP、函数式、JUnit 5 进阶）与 `/java` 课时页已开放，30 节参考答案已全量真实运行通过；Java 15 道题库、结业考试与按轨道证书已接入。
> 2026-12-05 第一批：`runtime: 'junit'` + Maven/Surefire 运行器已落地；首批 12 节与 `/java` 课时页已开放。

- [x] Java 基础 25～30 节（30 节 MVP 已落地）。
- [x] JUnit 5 + Mockito 课时 runner（JUnit 5 生命周期、嵌套测试、Mockito 已落地）。
- [x] Spring Boot + JPA + MySQL 项目课（`/java/project`，8 项隐藏验收 + 代码审查）。
- [x] Maven 离线缓存、镜像构建、JVM 资源配额（`Dockerfile.java-runner`，镜像约 860MB，容器内离线 Maven + 512m/1 CPU/256 PIDs）。
- [x] Java 项目课验收与预览（服务端提交记录 + 独立 Spring Boot 预览容器）。
- [x] Java 证书、考试、SEO（15 道题库、80 分通过、证书按 30 节核验，课时深链已进 sitemap）。

**退出标准**：Java 30 节 MVP + 1 个项目可运行；Python 轨道不受影响。

### Phase 7：就业闭环（约 3～4 周）

- [x] 作品集页面：项目、技术栈、测试报告、部署地址（首批：测试出口 3 项目、报告摘要、代码审查分、文件哈希；部署地址字段待补）。
- [x] 项目代码审查清单与人工审查队列（`/admin/reviews` 管理员队列 + `/portfolio` 状态备注；人工结论不改变自动验收与证书口径）。
- [x] 模拟面试题库与自评表（`/interview`：24 题、0–3 分自评、Markdown 报告；自评仅存本机）。
- [x] 简历/项目描述模板（`/portfolio` 生成 Markdown，只输出已收录项目与已签发证书）。
- [x] 就业证书审核流程（首批：服务端自动核验课时、考试、项目与审查分）。
- [x] 学习数据看板：完课、项目、考试、证书（`/admin/metrics` 学习成果卡 + 分轨道表）。

### Phase 8：生产化（持续）

- [x] 每用户容器配额、空闲回收、队列和 429 文案（登录账号 1 运行 + 1 排队；Python 预览每账号 1 个 / 全局 4 个，空闲 15 分钟回收）。
- [x] 监控：运行失败率、P95 时长、容器成本、内容通过率（管理员看板增加各运行时累计时长与容器占用代理；实际云账单需接云监控）。
- [x] 备份 `.data` 与项目工作区；恢复演练（`.data` 文件型数据 + 逐文件 SHA-256；`.vitest-runs` 为临时运行目录不纳入；已用 `.data-restore-drill` 演练 16 个文件全部一致）。
- [x] 安全审计：文件白名单、网络、密钥、依赖漏洞（生产依赖审计 0 已知漏洞；运行器白名单/最小 env/容器网络隔离沿用）。
- [x] 反作弊：隐藏测试、服务端判分、异常通过检测（`detectRunAnomaly` 标记有用例但总耗时 <250ms 的通过，管理员看板展示“异常通过”次数；仍需人工复核）。
- [ ] 运营：站内通知、社区标签、内容更新。

## 6. 验收矩阵

| 维度 | 必须通过 |
|---|---|
| 兼容 | 现有 72 课、旧路由、旧 API、旧证书、社区不回归 |
| 类型/构建 | `pnpm tsc`、`pnpm build` 全绿 |
| 自动测试 | `pnpm test`、`pnpm test:browser` 全绿 |
| 课程 | 初始代码失败；参考答案通过；隐藏测试通过；公开包无答案 |
| 安全 | 无路径穿越；无宿主环境变量泄漏；超时 kill；容器无残留 |
| 体验 | 390px 无横向溢出；首课 3 分钟内能运行第一次测试 |
| 产品 | 至少 3 名真实用户完成 MVP Capstone |
| 通知 | 只有站内通知，不出现 SMTP/邮件路径 |

## 7. 主要风险

1. **课程内容被低估**：100 节 × 讲义/练习/测试/答案，成本远高于 runner。对策：先 30 节 MVP，用完成率决定是否扩课。
2. **容器与数据库成本失控**：项目课需要 PostgreSQL 和预览。对策：内测共享实例但每项目独立 database、TTL 回收、连接数上限、每用户配额、队列。
3. **Java 环境过重**：Maven/JVM 启动慢。对策：课时用 `javac + JUnit Console`，项目课才用 Maven 缓存。
4. **零基础体验不足**：现有编辑器偏专业。对策：目标卡、单文件模式、错误翻译、三层提示。
5. **证书注水**：按课时发证会失去可信度。对策：分完课证书/就业证书，就业证书必须项目审查。
6. **独立品牌分流**：三个入口互相抢流量。对策：共用账号、社区、SEO 内链，独立域名只做展示层。
7. **安全边界**：Python/Java 比 Vitest 更容易读文件/起服务。对策：公开环境只跑容器，不跑宿主。

## 8. 已确认决策

1. 首发 **Python 全栈**；首发 30 节 MVP 只做 Python。
2. 就业出口 **三条全要**：Python 后端/全栈、Java 后端、测试/质量工程；按 Python → Vitest 测试出口 → Java 的顺序上线。
3. 第一阶段 **5～10 人小范围内测**，不公开招生。
4. 第一版项目课使用 **PostgreSQL + 项目预览**，不用 SQLite 替代。
5. 产品入口先做 `/python`、`/java`、`/testing` 路由，独立域名后置。
6. 项目预览仅登录用户可访问，且只允许项目所有者。
7. 内测 PostgreSQL 使用共享实例，但每项目独立 database 和账号。
8. 通知只做站内，不接邮件。
9. 课程默认中文，代码注释中文优先；如需调整，在 Phase 0 修改。

以上决策已足够进入 Phase 0 / Phase 1，无阻塞项。

## 9. 建议的下一步

先只做 Phase 0 + Phase 1，不写 Python 课程：

1. 产出 `docs/product/python-fullstack-mvp.md`（30 节目录 + 毕业标准）。
2. 产出多轨道数据模型和迁移清单。
3. 用现有 Vitest 72 课做完整回归，证明底座改造不破坏当前产品。
4. 再进入 Python runner 和内容生产。

在以上 1～3 完成前，不建议开始写 Java 轨道，也不建议同时铺 100 节课程。

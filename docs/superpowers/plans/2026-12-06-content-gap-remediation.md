# StackGym 内容缺口修复计划（2026-12-06）

## 目标

把 2026-12-06 内容审计发现的缺口，按“先修可信度，再补内容，最后补出口与运营”的顺序落地。每一批都必须通过 `pnpm tsc`、相关 `pnpm test` 与 `pnpm build`，不削弱运行器隔离、权限、埋点隐私和 COEP/COOP。

## 审计基线

- 总量：260 课；前端 130（54 基础 + 76 测试）、Python 100（30 核心 + 70 选修）、Java 30。
- 项目：Python 4、Java 1、前端 3 个测试出口项目。
- 小测：前端 74/130 有 quiz；Python 0/100；Java 0/30；`QuizCard` 只在 `chapter.tsx` 渲染。
- 考试：前端 14 题、Python 15 题、Java 15 题；前端题库全部是 Vitest/测试题。
- 课程形态：260 课全部有 tips；课时页只有描述、提示、编辑器和结果，没有长文正文。
- 跨轨能力：AI 助教只在 `chapter.tsx`；`aiTutor.ts` 只查 Vitest 课时。
- 文案/结构：Python/Java 仍标记 `coming-soon`，页面显示“MVP 已开放”；证书页残留 `Vitest Playground`；多个核心页无 `h1`；无隐私政策/用户协议。

## 执行策略

1. **先修“说的和做的不一致”**：状态、旧品牌、考试覆盖、页面层级。这些都是低成本、高感知、可回归的修复。
2. **再修“内容没有被完整呈现”**：Python/Java 小测 UI、章节检查点、AI 助教跨轨、课时 brief 展示。
3. **最后做“内容本身要扩写”**：Java Spring Boot 模块、前端响应式/安全/部署章节、前端应用 Capstone、社区种子内容。这部分是内容生产，单独分批验收，不与结构性修复混在一个提交里。
4. 每个批次独立提交；每批结束更新本计划勾选状态。

---

## 阶段 1：可信度与跨轨一致性（本次执行）

### Task 1：轨道状态、旧品牌与页面层级

**Files**
- Modify: `src/pages/vitest-learn/trackCatalog.ts`
- Modify: `src/pages/vitest-learn/CertificatePage.tsx`
- Modify: `src/pages/vitest-learn/FoundationPage.tsx`
- Modify: `src/pages/vitest-learn/progressPage.tsx`
- Modify: `src/pages/vitest-learn/CommunityPage.tsx`
- Modify: `src/pages/vitest-learn/ExamPage.tsx`
- Modify: `src/pages/vitest-learn/VisualLabPage.tsx`
- Modify: `src/pages/vitest-learn/AccountPage.tsx`
- Modify: `src/pages/vitest-learn/PythonProjectsPage.tsx`

**Steps**
- [x] Python/Java 的 `status` 改为 `live`；文案统一为“30 节 Java 核心课 / 100 节 Python 全栈”，不再让状态、课时量与“MVP 已开放”互相矛盾。
- [x] 把证书页 `Vitest Playground` 改为 `StackGym 全栈训练场`。
- [x] 上述页面主标题统一使用 `h1`（Ant Design `Title level={1}` 或语义 `h1`），保留原有视觉字号。
- [x] 运行 `pnpm tsc` 和相关页面构建。

**Acceptance**
- 轨道页不再显示“coming-soon/MVP 已开放”的矛盾状态。
- 全站搜索不到 `Vitest Playground` 用户可见文案。
- 审计中列出的 8 个页面都有唯一 `h1`。

### Task 2：前端基础题库与考试口径

**Files**
- Modify: `examBank.ts`
- Modify: `src/pages/vitest-learn/ExamPage.tsx`
- Modify: `tests/new-features.test.ts`（如题库断言需要调整）

**Steps**
- [x] 在 `EXAM_BANK` 增加 10 道前端基础题：HTML 语义、CSS 盒模型/Flex/Grid、JavaScript 闭包/异步、TypeScript 类型收窄、React 状态/受控表单、Next.js App Router 各至少 1 题。
- [x] 题干、选项、答案、解析全部中文，答案索引必须人工核对。
- [x] 更新考试页说明：前端考试覆盖“前端基础 + 测试专项”，不再只写 Vitest。
- [x] 保留抽 10 题、80 分通过的规则；不改变服务端判分和证书接口。

**Acceptance**
- `EXAM_BANK` 至少 24 题，ID 唯一，答案索引合法。
- `pickExamQuestions(10)` 仍返回 10 题；前端考试能抽到前端基础题。
- `pnpm test -- tests/new-features.test.ts` 通过。

### Task 3：Python/Java 小测 UI 与章节检查点

**Files**
- Modify: `src/pages/vitest-learn/PythonLessonPage.tsx`
- Modify: `src/pages/vitest-learn/JavaLessonPage.tsx`
- Modify: `src/pages/vitest-learn/python.ts`、`src/pages/vitest-learn/java.ts` 或对应 track 数据（按实际导入）
- Modify: `src/pages/vitest-learn/types.ts`（仅在需要章节级 quiz 时）

**Steps**
- [x] 两个课时页引入 `QuizCard`，放在代码练习之后、上下节导航之前。
- [x] 先为 Python/Java 每个核心章节的首节补 2 道章节检查题；题目必须能从该章描述和示例中得到答案，不考未讲内容。
- [x] 如果采用章节级 quiz，给 `Chapter` 增加可选 `quiz` 字段，并只在章节首节渲染；避免同一套题在每节重复出现。
- [x] 补测试：至少断言 Python/Java 页面源码包含 `QuizCard`，并校验新增 quiz 的选项/答案结构。

**Acceptance**
- Python/Java 课时页实际显示小测；不依赖后端接口。
- 新增 quiz 答案索引合法、题干不重复。
- `pnpm tsc` 与 `pnpm test -- tests/lessons.test.ts` 通过。

### Task 4：AI 助教跨轨

**Files**
- Modify: `aiTutor.ts`
- Modify: `src/pages/vitest-learn/runner.ts`
- Modify: `src/pages/vitest-learn/AiHint.tsx`
- Modify: `src/pages/vitest-learn/PythonLessonPage.tsx`
- Modify: `src/pages/vitest-learn/JavaLessonPage.tsx`

**Steps**
- [x] `AiHintRequest` 增加可选 `trackKey`，默认 `vitest`；服务端用 `isTrackKey` 校验。
- [x] `aiTutor.ts` 改用 `getServerTrack(trackKey)` 查找课时，不再只依赖 `findLesson`。
- [x] 系统提示从“中文前端测试导师”改为“中文全栈开发与测试导师”，按课时所在轨道解释概念；仍然不读取 `hiddenGrader`/`solution`。
- [x] Python/Java 页面在 `CodeEditor` 下方渲染 `AiHint`，传入真实 trackKey。
- [x] 补测试：未知 track 返回 400；Python/Java 课时能通过 `getServerTrack` 找到。

**Acceptance**
- 三个轨道都能打开 AI 助教；未知 track 不会 500。
- AI 提示仍然只发送公开字段、用户代码和失败输出。
- `pnpm test -- tests/new-features.test.ts` 通过。

### Task 5：隐私政策、用户协议与页脚入口

**Files**
- Create: `src/pages/vitest-learn/PrivacyPage.tsx`
- Create: `src/pages/vitest-learn/TermsPage.tsx`
- Modify: `src/app.tsx`
- Modify: `src/components/AppLayout.tsx`
- Modify: `src/components/appLayout.module.css`（如需要页脚样式）

**Steps**
- [x] 新增 `/privacy` 与 `/terms` 两个静态内容页，说明账号数据、进度/社区数据、埋点边界、数据保留与联系方式；不写法律意见，只写产品事实。
- [x] 页脚加入“隐私政策 / 用户协议 / 关于 StackGym”链接；登录/注册页加入同意条款的说明。
- [x] 两个页面使用 `AppLayout`、`usePageMeta`，主标题为 `h1`。
- [x] 不记录邮箱、IP 或代码到分析事件；与 `server/analytics.ts` 的隐私边界保持一致。

**Acceptance**
- 未登录可直接访问 `/privacy`、`/terms`，无控制台错误。
- 页脚链接可达，移动端不溢出。
- `pnpm tsc` 与 `pnpm build` 通过。

---

## 阶段 2：内容呈现补齐（下一批）

### Task 6：课时 brief 字段与讲解卡片

- [x] 以章节导读落地：`chapterGuides.ts` 为 55 个章节各写目标、3 个核心概念和 2 个常见错误；`ChapterGuide.tsx` 在三个课时页的章节总览下方渲染。
- [x] 没有引入 `Lesson.brief` 长文字段，避免把 260 节课时一次性灌成不可维护的正文；导读先解决“这一章在讲什么、会踩什么坑”。
- [x] 覆盖前端 17 章、测试专项 20 章、Python 11 章、Java 7 章。<br>

### Task 7：完整小测覆盖

- [x] `chapterQuiz.ts` 覆盖上述 55 章，每章 2 题；Python/Java 页面改为每节都显示“本章检查”，前端课时在没有自身 quiz 时用章节检查兜底。
- [x] `tests/chapter-quiz.test.ts` 遍历三轨全部章节，校验题干、选项、答案索引和选项去重。<br>

### Task 8：考试题库分层

- [x] 前端基础 15 题与测试专项 14 题拆成 `frontend` / `vitest` 两个口径；Python、Java 各自独立题库。
- [x] `/exam?track=vitest&bank=frontend|vitest` 可切换；测试工程师证书显式读取 `vitest` 口径，普通前端证书读取 `frontend`。<br>

### Task 9：AI 助教内容质量

- [x] `aiTutor.ts` 增加 Vitest / Python / Java 轨道定位策略，本地回退按 `.ts` / `.py` / `.java` 识别行号并给最小下一步。
- [x] `tests/ai-tutor-tracks.test.ts` 覆盖三轨三层提示，不读取 `hiddenGrader` / `solution`。<br>

---

## 阶段 3：课程内容扩建

### Task 10：Java Spring Boot 模块

- [x] 新增 `src/content/tracks/java-spring.ts` 10 节：启动类、REST Controller、Service 构造器注入、Bean Validation、JPA 实体、JPA Repository、事务回滚、统一异常、类型安全配置、CORS。
- [x] 新增 `java-spring` runtime：`JAVA_SPRING_POM`、固定包 `com.stackgym.lesson`、自动生成 `TestApplication` 与 MySQL `application.properties`（2026-12-07 由 H2 统一改为 MySQL）。
- [x] `docker/java-runner/spring-pom.xml` 增加 MySQL 驱动并重建镜像；10 节参考实现本机 10/10、Docker 抽样通过；4 节曾误通过的 starter 已改为真正缺失关键注解/逻辑，重新验证失败。
- [x] Java 课程从 6 章 30 节扩到 7 章 40 节；证书、轨道目录、sitemap、公开数据与文案同步。<br>

### Task 11：前端基础补章

- [x] 新增 `frontend/application.ts` 5 章 × 4 节：响应式界面、DOM 与浏览器渲染、表单与鉴权、Web 安全、部署与持续交付；全部有可运行 Vitest 测试。
- [x] 前端从 12 章 54 节扩到 17 章 74 节，整轨 37 章 / 150 课；章节导读、章节检查、考试题库同步。
- [x] 新增前端应用 Capstone `/frontend/project/frontend-app-capstone`：React 任务看板，覆盖路由、API、表单、错误态与 Testing Library 验收；参考实现 6/6，starter 失败。<br>

### Task 12：社区与面试内容

- [x] `communityStore.ts` 首次读取空社区时写入 4 条官方种子帖（欢迎、周挑战、路线选择、作品集表达），并用 `.seeded` 标记避免覆盖用户内容。
- [x] 面试题库从 24 题扩到 40 题，每轨 10 题，新增项目追问、行为面试、系统设计基础、可访问性、发布回滚、变异测试与 Spring Security；`tests/interview-report.test.ts` 同步。

---

## 验收与回滚

- 每批：`pnpm tsc`、`pnpm test`、`pnpm build`；涉及浏览器页面时用 1440/390 两个宽度验收。
- 不修改 `vitestRunnerMiddleware`、`vitestServerRunner` 的隔离与配额；不删除 COEP/COOP。
- 每批独立提交，便于回滚；内容扩建与结构修复不混提交。
- 如果某项需要重建 Docker 镜像（Java Spring 课），先更新 `docs/deploy/runbook.md` 并验证镜像，再改课程数据。

---

## 执行记录

### 2026-12-06：阶段 1 已执行

- 轨道状态：Python/Java 改为 `live`，Java 文案改为 30 节核心课 + Spring Boot 项目，不再混用“完整开放 / MVP 已开放”。
- 可信度修复：证书页旧品牌清理，审计涉及的页面统一 `h1`；新增 `/privacy`、`/terms` 与全站页脚入口。
- 评估覆盖：前端题库 14 → 24 题，新增 HTML/CSS/JS/TS/React/Next.js 基础题；Python/Java 17 个章节各补 2 道章节检查题，并在每章首节渲染。
- AI 助教：支持 `trackKey`，三轨共用同一入口，服务端按轨道查找课时；未知轨道返回 400。
- 埋点：访客 `POST /api/analytics` 返回 204，消除课时页 401 噪声；登录用户仍正常入库。
- 验证：`pnpm tsc` 通过；`pnpm test` 176 passed / 118 skipped；`pnpm build` 通过；Playwright 验收 `/java`、`/privacy`、`/terms`、`/exam?track=vitest`、`/certificate?track=vitest` 与 390px 宽度，无横向溢出、无旧品牌、无 401。
- 阶段 2/3 未执行：属于内容生产，按本计划单独排期；当前不把“补几段导读”冒充成 Spring Boot 或前端应用课。

### 2026-12-06：阶段 2 / 3 已执行

- 呈现层：新增 55 章导读；章节检查覆盖 55 章 × 2 题；Python/Java 每节显示章节检查，前端课时无自带 quiz 时回退到章节检查。
- 评估层：前端基础 15 题 / 测试专项 14 题拆库；测试工程师证书固定 `vitest` 口径；AI 助教支持三轨。
- Java：新增 Spring Boot 10 节（真实 Spring Boot 3.4.1 + Web/Validation/JPA/MySQL），Java 40 节 / 7 章；Docker 镜像重建后 MySQL 可用。
- 前端：新增 5 个应用章节 20 节，前端 150 课 / 37 章；新增 React 应用 Capstone，隐藏验收 6 项。
- 社区/面试：4 条官方种子帖；面试题 40 题（每轨 10 题）。
- 验证：`pnpm tsc`、`pnpm build`（当时 375 个 sitemap URL；新增 About 后为 376）、`pnpm test`（191 passed / 128 skipped）；Spring 10 节本机 10/10，Docker 模式 10/10；前端应用 20 节参考答案 20/20、起始代码 20/20 未通过；Capstone 参考实现 6/6、starter 失败；1440px / 390px 浏览 10 个页面（首页、Java、响应式课时、前端 Capstone、社区、面试、两类考试、隐私、协议）均 h1=1、无横向溢出、无控制台错误。

### 2026-12-07：收尾补齐

- 新增 `/about` 关于页并接入页脚、`PAGE_LABELS` 与 sitemap，补齐 Task 5 中“关于 StackGym”入口。
- 面试题库从 32 题扩到 40 题、每轨 10 题，新增可访问性、发布回滚、变异测试、E2E 路径、Python 并发、FastAPI 鉴权、Spring Security 与配置；报告计数同步为 `/40`。
- 清理过期文案：README 前端基础 54→74、章节列表补 5 个应用章节；`index.html` 结构化数据 54→74；AGENTS 面试 24→40；历史功能说明增加“以当前 README 为准”的提示。
- 前端 Capstone 统一进作品集：`GET /api/testing/portfolio` 返回 `required` 三个测试项目与 `optional` 前端应用 Capstone；`/testing/portfolio` 与 `/portfolio` 均展示前端项目，测试工程师证书仍只统计三个必做测试项目。
- Java 数据库统一为 MySQL：Spring 10 节改用 `JAVA_SPRING_POM` 的 MySQL 驱动与 `DB_URL/DB_USERNAME/DB_PASSWORD`，每次运行创建 `vp_lesson_*` 临时库、跑完删除；`@DataJpaTest` 关闭内存库替换。10 节 Docker 真实运行 10/10，临时库无残留。

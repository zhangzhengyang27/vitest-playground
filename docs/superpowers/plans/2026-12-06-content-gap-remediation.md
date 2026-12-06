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

- `Lesson` 增加可选 `brief?: { goal: string; prerequisites?: string[]; body: string[]; mistakes?: string[] }`。
- `chapter.tsx`、`PythonLessonPage.tsx`、`JavaLessonPage.tsx` 在描述下方渲染“本节目标 / 前置 / 讲解 / 常见错误”。
- 先覆盖 54 节前端基础和 Python/Java 30 节核心课；不一次性写满 260 节。

### Task 7：完整小测覆盖

- 前端 56 节缺 quiz 的课时按章补检查点；Python/Java 每章至少 2 题。
- 增加 `tests/quiz-coverage.test.ts`：每个核心章节至少 1 个 quiz，选项/答案合法。
- 不把未讲内容写进题。

### Task 8：考试题库分层

- 如果前端基础题与测试题混抽影响测试证书语义，拆成 `frontend` 与 `vitest` 两个考试口径；前端证书用 `frontend`，测试工程师证书用 `vitest`。
- 每轨题库至少覆盖各章；抽题规则保持不变。

### Task 9：AI 助教内容质量

- 为 Python/Java 增加轨道专属提示词与本地回退提示。
- 增加“三层提示”回归用例，确保不泄露 `hiddenGrader`/`solution`。

---

## 阶段 3：课程内容扩建（单独排期）

### Task 10：Java Spring Boot 模块

- 在 Capstone 前增加 10–15 节：Spring Boot 启动与分层、Controller/Service/Repository、JPA 实体与事务、MySQL 连接与迁移、校验与错误处理、Docker 运行。
- 需要扩展 Java 课时运行器的 POM/镜像，或新增 `java-spring` runtime；不得用“纯 Java 模拟”冒充 Spring 课。
- 验收：至少 3 节真实 Spring Boot 测试可在一次性容器中运行；Capstone starter 仍失败，参考实现通过。

### Task 11：前端基础补章

- 新增响应式布局与媒体查询、DOM/浏览器渲染、表单校验与鉴权、XSS/CSRF/CORS、前端部署与 CI。
- 每章 4 节，配可运行测试；不以“读文档”代替练习。
- 新增前端应用 Capstone：React/Next.js + 路由 + 表单 + API + 测试 + 部署。

### Task 12：社区与面试内容

- 增加 3–5 条官方欢迎/周挑战种子帖，明确标识官方内容；增加社区规则与举报说明。
- 面试题库从 24 题扩到每轨 10 题以上，补行为面试、项目追问、系统设计基础。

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

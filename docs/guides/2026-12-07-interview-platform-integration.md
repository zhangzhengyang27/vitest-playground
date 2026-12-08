# interview-platform 集成可行性评估

> 评估对象：`F:\publish\interview-platform` → `F:\publish\vitest-playground`（StackGym）
> 评估日期：2026-12-07
> 评估方式：静态阅读源码、依赖、Prisma schema、路由与 Docker 配置；未在目标项目执行安装、构建或数据库迁移。

## 0. 结论

**可以集成，但不建议把 interview-platform 整体搬进当前 Vite 单体。**

当前两个项目的形态差异不是“页面多一点”，而是运行时、鉴权、数据库和 UI 体系都不同：

- 当前 StackGym 是 **Vite 6 + React 19 + antd 6** 的桌面端 SPA，服务端能力挂在 Vite dev/preview 的自定义 middleware 上，进度和账号主要存 `.data/*.json`。
- interview-platform 是 **Next.js 16 App Router + Tailwind 4 + Prisma 7 + PostgreSQL + NextAuth v4** 的全栈单体，有 43 个页面路由、101 个 API、43 个 Prisma 模型。

推荐路线：

1. **先做独立子站**：`interview.zhangzhengyang.com` 继续跑目标项目，StackGym 只增加入口和 SSO。约 **1–3 个工作日**可用，风险最低。
2. **再选择性迁移**：只把求职指南、AI 模拟面试（纯文本）、精选题库迁进 StackGym。约 **4–6 周**可形成统一 UI 的高价值闭环。
3. **不要全量合并**：43 页 + 101 API + 43 模型逐页改写，约 **10–16 周**，且会同时引入两套账号、两套社区、两套进度和两套运行器，回归风险很高。

一句话：**子站解决“用得上”，选择性迁移解决“看起来是一个产品”，全量合并不值得。**

## 1. 两个项目的真实形态

| 维度 | StackGym（当前） | interview-platform（目标） |
| --- | --- | --- |
| 框架 | Vite 6 + React 19 + antd 6 | Next.js 16 App Router + React 19 + Tailwind 4 |
| 路由 | React Router，桌面端固定侧边栏 | 43 个 `page.tsx`，Next 文件路由 |
| 后端 | Vite middleware + Node `http` handler | 101 个 `route.ts`，Next Route Handlers |
| 数据 | `.data/*.json`，单实例文件存储 | PostgreSQL + Prisma 7，43 个模型 |
| 鉴权 | 自签 HMAC Cookie，scrypt 密码，JSON 用户表 | NextAuth v4 + JWT，bcrypt 密码，邮箱验证与 RBAC |
| UI | antd + CSS Modules，桌面端专用 | Tailwind + CSS 变量，含移动端抽屉与响应式布局 |
| 代码执行 | 真实 Vitest / pytest / JUnit 5 / Playwright / Next 运行器 | Piston 在线 API，15s 超时 |
| 内容规模 | 290 节课（211 运行代码 + 79 运行示例），面试自评 40 题 | 题库约 790 条源数据（按标题去重约 770 条），求职指南 86 篇 |
| 部署 | `pnpm preview` :8000，nginx 反代 | Dockerfile :4300，`prisma migrate deploy` + 健康检查 |

目标项目不是早期文档里说的“单用户 Mock 版”。它有完整的多用户认证、PostgreSQL、社区社交、竞赛、学习路径、试卷、间隔复习和后台管理，代码量约：

- `src/app`：178 个文件 / 约 2.96 万行
- `src/components`：62 个文件 / 约 0.9 万行
- `src/lib`：48 个文件 / 约 0.35 万行
- `src/data`：9 个文件 / 约 6 万行
- 题库 TS 原始体积约 2.53 MB，求职指南 Markdown 约 1.22 MB

## 2. 功能重叠与缺口

| 模块 | interview-platform | StackGym 现状 | 判断 |
| --- | --- | --- | --- |
| 面试题库 | 约 770 道唯一题，分类、难度、标签、题解、评论、收藏、练习记录 | 40 道面试自评题，localStorage 评分 | **明显缺口，优先级高** |
| AI 模拟面试 | DeepSeek 多轮 SSE、评分、总结、历史；另有语音/视频 | 只有自评表，无 AI 对话 | **明显缺口，优先级最高** |
| 求职指南 | 86 篇 Markdown，6 个分类 | 有作品集和简历导出，无系统求职内容 | **高价值、低技术耦合** |
| 社区 | 关注、通知、举报、分享、收藏夹、题解、评论 | 已有发帖、评论、点赞、举报、申诉、通知 | 重复，**保留当前社区** |
| 学习路径/计划 | 以题目为中心的路线和私有计划 | 以课程为中心的学习进度 | 语义不同，暂不合并 |
| 试卷/竞赛 | 组卷、答题、竞赛提交与排行 | 已有考试与证书 | 部分重叠，优先度低 |
| 进度看板 | 热力图、能力雷达、薄弱点、艾宾浩斯复习 | XP、连学、周目标、课程进度 | 可借鉴，但不必整套迁移 |
| 代码判题 | Piston 在线执行，支持多语言 | 真实 Vitest/pytest/JUnit 运行器 | **当前运行器更强，不要替换** |
| 作品集/证书 | 无等价能力 | 三轨道作品集、项目证书、就业证书 | **当前更强，保留** |
| 账号/RBAC | NextAuth、邮箱验证、角色权限、封禁 | 自签 Cookie、JSON 用户表、管理员白名单 | 目标更成熟，但迁移成本高 |

### 最值得先接的三块

1. **求职指南 86 篇**：静态内容为主，不依赖数据库和登录，能直接补足“学完课程之后怎么求职”的闭环。
2. **AI 模拟面试（纯文本）**：当前只有自评，目标已有成熟的 5 轮提问、评分、总结和 SSE 流式逻辑，差异化最明显。
3. **精选题库（先 100–200 题）**：不必一次接 770 题，先按前端、测试、Python、Java 四个现有轨道筛选，避免算法题把产品焦点拉散。

### 不建议优先接的模块

- **社区/关注/通知**：当前社区已经能发帖、评论、举报、申诉，且目标社区依赖 43 个模型中的多张关系表；合并会产生两套内容源和两套审核队列。
- **竞赛/试卷/排行榜**：需要足够的用户量才有价值，当前产品还没有到需要竞赛体系的阶段。
- **语音/视频面试**：依赖火山引擎 RTC、ASR、TTS、OSS 等外部服务，成本和合规要求都高；先用文本面试验证需求。
- **Piston 判题**：当前项目已经有真实、可隔离的 Vitest/pytest/JUnit 运行器，Piston 反而更弱、更不可控。
- **NextAuth/Prisma 全量迁移**：目标账号体系更成熟，但当前用户密码是 scrypt，目标是 bcrypt，用户 ID 也不兼容；直接迁会迫使所有用户重置密码。

## 3. 为什么不能直接复制页面和 API

这不是“把 `src/app` 拷过来改 import”能解决的事。按当前代码统计：

- **101 个 API 中，88 个直接 import Prisma，100 个使用 `NextRequest`/`next/server`，39 个依赖 `requireAuth`/`getCurrentUser`。** 这些 handler 不能直接在 Vite middleware 里运行，必须重写请求/响应、鉴权和数据访问。
- **120 个文件带 `"use client"`，28 个文件使用 `next/navigation`，37 个使用 `next/link`，5 个使用 `useSearchParams`。** 页面不是普通 React 组件，迁移到 React Router 需要改路由、参数、Link 和 Suspense 边界。
- **源码里有约 201 处绝对 `/api` 引用、62 处根路径 `href="/"`。** 如果把目标项目挂到当前域名的 `/interview` 子路径，必须改 `basePath` 并处理所有绝对路径；否则 API 和静态资源都会 404。
- **目标项目有 62 个组件文件、Tailwind 4 样式和移动端抽屉；当前项目是 antd 6 + CSS Modules，且已明确桌面端专用。** 目标项目有 14 个文件包含移动端逻辑，直接搬进来会破坏“仅桌面端”的交付范围。
- **题库原始数据 2.53 MB、求职指南 1.22 MB。** 当前 `publicData.ts` 已经约 478 KB；如果把全部题库和答案塞进客户端 bundle，首屏体积会明显变差。必须按轨道拆分、懒加载，或走服务端 API。
- **当前项目的运行器挂在 `vite.config.ts` 的 dev/preview middleware 上，不是独立服务。** 目标项目是 Next.js 长驻服务；要把当前运行器复用到目标项目，需要先把运行器抽成独立 Node 服务，成本和风险都不小。
- **目标项目的 `next.config.ts` 设置了 `X-Frame-Options: SAMEORIGIN` 和 CSP `frame-ancestors 'self'`。** 想用 iframe 把目标项目嵌进 StackGym 子域名会被浏览器拦截；改 header 也不是零成本，且会削弱目标项目的安全边界。

## 4. 三种集成路线

| 路线 | 做法 | 工作量（1 名熟悉两边的 senior） | 风险 | 适合场景 |
| --- | --- | --- | --- | --- |
| **A. 独立子站 + 导航入口（推荐）** | 目标项目继续独立部署到 `interview.zhangzhengyang.com`；StackGym 侧边栏和 `/interview` 页加入口 | 1–3 个工作日 | 低 | 先让用户用上全部功能，验证需求 |
| **A+. 子站 + SSO** | 在 A 基础上做一次性签名 token 换取目标站会话；目标站按邮箱 upsert 用户 | 再加 3–7 个工作日 | 中 | 需要“一个账号”体验，但暂不统一数据库 |
| **B. 选择性迁移** | 把求职指南、文本 AI 面试、精选题库迁进当前 Vite/antd；复用当前账号和 `.data` | 4–6 周 | 中 | 必须一个 UI、一个导航、一个账号 |
| **B+. 全量题库与练习状态** | 在 B 基础上接 770 题、收藏、掌握度、复习调度、评论/题解 | 再加 4–6 周 | 高 | 要把题库做成核心产品，且接受引入 PostgreSQL |
| **C. 全量合并** | 把 43 页、101 API、43 模型全部改写进当前项目，或把当前项目迁到 Next.js | 10–16 周 | 很高 | 不推荐；两套社区/进度/运行器会长期并存 |

### 为什么推荐 A 而不是 C

- 目标项目已经有可用的 Dockerfile、`prisma migrate deploy`、`/api/health` 和 4300 端口，独立部署是它已经验证过的形态。
- 当前项目已经有 nginx、Node 服务和 Docker 运行器；再加一个子站只是多一个 upstream，不需要动现有课程和运行器。
- 子站部署可以回滚：删掉 nginx server block 即可，不影响 StackGym。
- 先验证“用户会不会用 AI 面试/题库/求职指南”，再决定是否值得为统一 UI 付 4–6 周。
- 全量合并会把目标项目的 43 个模型和当前项目的 JSON 进度强行揉在一起，最后很可能得到两套都不完整的系统。

## 5. 推荐落地顺序

### Phase 0：先做产品与版权判断（1–2 天）

- 确认必须接的能力：AI 面试、题库、求职指南、社区、竞赛，最多选 3 个。
- 确认是否接受独立子域和独立登录。
- 确认 86 篇求职指南和约 770 道题的来源与再发布权利。目标仓库没有 `LICENSE` 文件；题目和文章可能来自第三方，公开部署前必须确认版权或只做内部/链接使用。

### Phase 1：子站上线（1–3 天）

- DNS：`interview.zhangzhengyang.com`。
- nginx：反代到 `127.0.0.1:4300`，配置 TLS、`proxy_read_timeout`、SSE 的 `proxy_buffering off`。
- PostgreSQL：独立库/卷，配置 `DATABASE_URL`、`AUTH_SECRET`、`AUTH_URL`/`NEXTAUTH_URL`、`DEEPSEEK_API_KEY`；语音/视频和 OSS 先不配。
- 启动：`docker compose up -d`，确认 `/api/health` 返回 200，`prisma migrate deploy` 成功。
- StackGym：侧边栏增加“AI 面试中心”外链；`/interview` 页改成两个入口——“本机自评”和“AI 模拟面试”。
- 埋点：在 StackGym 记录 `interview_center_open`，目标站继续用现有 Umami；跨域归因先靠 UTM，不急着统一。
- SEO：两个站点互相链接；如果内容重复，给目标站或当前站设置 canonical，避免同一篇内容被两个域名竞争。

验收：未登录可看题库/指南；登录后可完成 1 场 5 轮文本面试；求职指南可正常渲染；无 CORS/Cookie 报错；StackGym 原测试、构建不受影响。

### Phase 2：SSO（3–7 天，可选）

- StackGym 发一次性 HMAC token（`uid/email/name/exp`，60 秒有效）。
- 目标站新增 `/api/auth/sso`：验签、按邮箱 upsert `User`、签发 NextAuth 会话。
- 注意：目标站 NextAuth 默认是 host-only cookie；跨子域共享必须显式配置 cookie domain，或走 token 交换，不能假设浏览器会自动共享 `vp_session`。
- 当前密码是 scrypt，目标是 bcrypt，不能直接复制密码哈希。要么让目标站同时支持两种哈希，要么让用户首次 SSO 时重置密码。
- 目标站的 `User.id` 是 UUID，当前是 `u_...`；如果要同步进度，需要一张 `external_id` 映射，不能直接拿旧 ID 当外键。

### Phase 3：选择性迁移（4–6 周，仅在必须统一 UI 时做）

按优先级：

1. **求职指南**（3–5 天）：把 86 篇 Markdown 放到 `public/knowledge/career`，用 `react-markdown` + `remark-gfm` + `rehype-sanitize` 渲染；新增 `/career` 列表和详情；补 sitemap 与页面 meta。不要一次性塞进主 bundle。
2. **AI 模拟面试文本版**（1–2 周）：复用目标项目的提示词、SSE 解析和 5 轮评分逻辑；后端挂到当前 Node middleware，复用 `getSessionUser`；会话记录存 `.data/users/<uid>/mock-interviews.json`；加每日上限、每分钟限流、AbortController 和错误回退。先不做语音/视频。
3. **精选题库 100–200 题**（1–2 周）：从目标题库按当前四轨道筛选，生成独立的 JSON 分片；列表/详情/答案揭示用 antd + Monaco；答案和判题用例不要全部下发客户端。代码题先不做在线判题，链接到相关课程运行器；Q&A 题先上线。
4. **完整题库/练习状态**（再加 4–6 周）：如果要接 770 题、收藏、掌握度、复习调度，建议引入 PostgreSQL，定义最小模型集（User 映射、Question、Category、Tag、PracticeHistory、UserQuestionState、Bookmark、MockInterview、MockInterviewTurn、Review），不要照搬 43 个模型。艾宾浩斯调度器可以复用目标项目的纯函数。

## 6. 关键风险

| 风险 | 说明 | 处置 |
| --- | --- | --- |
| 内容版权 | 目标仓库无 `LICENSE`；86 篇求职指南和题库可能来自第三方 | 公开前做来源审计；不确定的只做内部或链接 |
| 账号迁移 | scrypt vs bcrypt、`u_...` vs UUID、进度 JSON vs 43 模型 | 先 SSO，不迁密码；需要统一进度时再做映射表 |
| 双套数据 | 子站和主站各自有用户、进度、社区 | 明确“哪边是主数据”；不要双向写 |
| SEO 重复 | 两个域名出现同一题库/指南 | canonical、301 或只让一边被索引 |
| 桌面端范围 | 目标项目有移动端抽屉和响应式布局 | 子站可暂时保留；若纳入 StackGym，必须移除或明确例外 |
| AI 隐私与成本 | 用户回答会发给 DeepSeek；目标已有每日 20 场限制 | 更新隐私政策；保留限流、每日上限、删除入口 |
| 包体积 | 题库 2.53 MB + 指南 1.22 MB | 按轨道分片、懒加载、服务端读取；不要塞进 `publicData.ts` |
| 运行器复用 | 当前运行器绑定 Vite middleware，不是库 | 子站阶段不复用；要复用先抽独立服务 |
| 运维复杂度 | 两个 Node 服务、两套环境变量、两套备份 | 用 Docker Compose/独立 systemd；数据库纳入备份演练 |

## 7. 需要确认的决策

1. **是否能接受独立子域和独立登录？** 能，选 A，1–3 天即可上线；不能，才进入 B 的 4–6 周。
2. **必须接的功能是哪三个？** 建议 AI 面试、题库、求职指南；社区/竞赛/试卷先不接。
3. **是否允许生产引入 PostgreSQL？** 不允许，就只能做静态内容 + JSON 会话，题库的收藏/复习/评论会受限。
4. **内容版权是否已确认？** 没有确认前，不要公开重新发布 86 篇指南和 770 道题。
5. **是否必须统一密码？** 必须的话，先做 SSO + 密码重置，不要直接迁 scrypt 哈希。

## 8. 最终建议

**先做 A（子站 + 入口），用 2–4 周观察真实使用，再决定是否做 B。**

如果最后只允许一个产品界面，优先做 B 的第 1–3 项（求职指南、文本 AI 面试、精选题库），不要碰社区、竞赛、试卷、语音视频和 43 个模型的完整迁移。这样既保留 StackGym 的真实运行器、课程、证书和作品集，也能把 interview-platform 最有价值的内容和 AI 能力接进来。

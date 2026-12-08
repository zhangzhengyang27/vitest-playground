# StackGym 工作台视觉重构：Linear 设计系统

> 日期：2026-12-07  
> 参考：<https://design.hagicode.com/zh-CN/> 的 Linear 设计系统  
> 范围：桌面端壳层、课程中心、课时页、轨道页、进度页、命令面板与共享组件

## 为什么选 Linear

StackGym 是开发者学习与测试工作台，不是营销站。页面长期承载课程正文、Monaco 编辑器、运行结果、章节导航与项目验收，信息密度高，核心诉求是“像工程工具一样可信、安静、可长时间阅读”。

对比过画廊里的 Linear、Supabase、Vercel、Raycast、Stripe、Notion、Cursor、Warp。最终选择 **Linear**：

- 近黑画布、细边框、低透明度表面，适合承载高密度工具界面。
- 单一靛蓝强调色 + 中性灰阶，不和学习状态色抢注意力。
- 字重集中在 510–590，标题紧凑、正文克制，和“训练场”而非“SaaS 首页”的气质一致。
- Supabase 的 emerald 绿色更偏文档/营销站，且同样为 dark-native，改造成本没有明显优势；Vercel 更偏展示型，Raycast 更偏启动器，不如 Linear 适合常驻工作台。

## 核心策略：深色工程壳层 + 浅色阅读画布

没有把全站切到 `darkAlgorithm`。课程正文、表格、antd 表单、项目工作区仍然使用浅色表面；侧栏、顶栏、首页 Hero、终端面板使用近黑壳层。

这样做的原因：

1. 长文课程和代码解释在浅色画布上更易读。
2. 现有 30+ 个 antd 页面大量使用浅色硬编码，整体转暗会引入不可控的对比度和边框问题。
3. 深色壳层已经足够建立“工程工具”的第一印象，同时保留内容区的可读性。

## Tokens

定义在 `src/designTokens.css`，由 `src/main.tsx` 在 `index.css` 之前引入。

| 语义 | Token | 值 |
| --- | --- | --- |
| 最深壳层 | `--shell-bg` | `#08090a` |
| 侧栏 / Hero | `--shell-panel` | `#0f1011` |
| 壳层表面 | `--shell-surface` | `#191a1b` |
| 壳层悬浮 | `--shell-surface-strong` | `#28282c` |
| 壳层主文字 | `--shell-text` | `#f7f8f8` |
| 壳层次文字 | `--shell-text-secondary` | `#d0d6e0` |
| 壳层弱文字 | `--shell-text-tertiary` | `#8a8f98` |
| 阅读画布 | `--canvas` | `#f7f8f8` |
| 白色表面 | `--surface` | `#ffffff` |
| 浅灰表面 | `--surface-subtle` | `#f3f4f5` |
| 主文字 | `--ink` | `#17181a` |
| 次文字 | `--ink-secondary` | `#4b5058` |
| 弱文字 | `--ink-muted` | `#6b7280` |
| 极弱文字 | `--ink-faint` | `#8a8f98` |
| 边框 | `--line` | `#e4e7ec` |
| 强边框 | `--line-strong` | `#d0d6e0` |
| 极淡边框 | `--line-faint` | `#eef0f2` |
| 品牌 | `--brand` | `#5e6ad2` |
| 品牌高亮 | `--brand-bright` | `#7170ff` |
| 品牌 hover | `--brand-hover` | `#828fff` |
| 品牌软底 | `--brand-soft` | `rgba(94,106,210,0.09)` |
| 成功 | `--success` | `#10b981` |
| 警告 | `--warning` | `#d97706` |
| 危险 | `--danger` | `#e5484d` |

字体：

- UI：`Inter` + `Segoe UI Variable` + 中文回退。
- 等宽：`Berkeley Mono` / `Cascadia Code` / `SFMono-Regular` / `JetBrains Mono` / Menlo / Consolas。
- 全局启用 `cv01`、`ss03` 字体特性；Inter Latin 子集在 `public/fonts/InterVariable-latin.woff2`。

圆角：2 / 4 / 6 / 8 / 12 / 22 / 9999，实际界面以 6–12 为主，卡片不再使用 16–22 的大圆角。

## antd 映射

`src/main.tsx` 的 `ConfigProvider` 已把上述 token 映射到 antd：

- `colorPrimary/colorInfo`：`#5e6ad2`
- `colorSuccess`：`#10b981`
- `colorWarning`：`#d97706`
- `colorError`：`#e5484d`
- `colorBgLayout`：`#f7f8f8`
- `colorBgContainer`：`#ffffff`
- `colorBorder`：`#e4e7ec`
- `borderRadius`：8，`borderRadiusLG`：12，`borderRadiusSM`：6
- `controlHeight`：36，`controlHeightLG`：44
- Button：6px 圆角、500 字重、无阴影
- Card：12px 圆角、无阴影
- Input：focus ring `rgba(94,106,210,.14)`
- Tabs：选中文字 `#17181a`，ink bar `#5e6ad2`
- Tag：默认中性灰底、胶囊圆角
- Alert：信息提示统一为中性表面 + 靛蓝图标

## 布局改造

- 侧栏 248 → **236px**，背景 `#0f1011`，去掉绿色径向光晕，改为细边框和低透明度表面。
- 顶栏 64 → **56px**，背景 `rgba(247,248,248,.88)` + `backdrop-filter`。
- 内容最大宽度 1440 → **1360px**，padding `28px 32px 48px`。
- 品牌 mark 从绿色渐变圆角块改为靛蓝圆角块 + `CodeOutlined`。
- 导航分组：工作台 / 学习轨道 / 资源 / 管理；导航项 34px 高、6px 圆角、active 使用靛蓝软底 + 2px 左侧竖条。
- 顶栏增加全局搜索按钮，展示 `Ctrl K` / `⌘ K`。
- 1024–1180px 窄桌面隐藏 XP 胶囊并收窄搜索框，避免顶栏挤出横向滚动。

## 页面与交互

### 课程中心

`src/pages/vitest-learn/index.tsx` + `home.module.css`：

- Hero 改为近黑工程面板，叠加 48px 网格与右上角低透明靛蓝光。
- 标题 42px/590，行高 1.08，字距 -0.045em。
- 右侧终端面板展示三条轨道运行状态、`3 suites passed`、`290 lessons ready`。
- 三轨道卡改为紧凑三列，白色表面、29px 中性图标、3px 进度条。
- 章节从大卡改为两列高密度行：编号、标题、课时数、通关数、百分比、箭头。
- 筛选改为原生搜索框 + 小号 pill；active 为深墨底白字。
- 新增“继续下一课”逻辑：按当前进度找第一个未通关课时，无进度时落到测试专项。

### 命令面板

`src/components/CommandPalette.tsx` + `commandPalette.module.css`：

- `Ctrl+K` / `⌘K` 打开，`Esc` 关闭。
- 搜索页面、三条轨道、全部章节与约 290 节课时。
- 按标题精确/前缀/包含、meta、关键词打分排序，最多 10 条。
- ↑/↓ 选择、Enter 跳转、鼠标 hover 高亮。
- 深色浮层，修复 antd 6 的 `.ant-modal-container` 语义节点问题。

### 课时页

`chapter.tsx` + `chapter.module.css`：

- 章节总览、课时导航、练习卡、Quiz 卡统一为白色表面 + 细边框 + 12px 圆角。
- 侧边课时导航 238px，课时项 6px 圆角，active 为靛蓝软底 + 靛蓝标题。
- 课时序号从圆点改为 4px 圆角小方块；已通关为绿色软底。
- 学习提示 Alert 改为中性表面 + 靛蓝图标。
- 练习区、答案切换、Quiz、章节导读、404 统一。
- Monaco `testlab-dark` 改为 `#0f1011` 背景、`#f7f8f8` 前景、靛蓝光标与 Linear 风格语法色。

### 轨道页 / 进度页 / 社区 / 测试路径

- 轨道页去掉绿色渐变 Hero，改为白色工程目录 + 细边框；统计栏收紧到 242px。
- 进度页主进度改为 `#5e6ad2 → #828fff`，通关语义使用绿色。
- 社区提示改为中性 `info` 表面，卡片、列表、标签统一 token。
- 测试工程师路径去掉蓝色渐变与黄色横幅，阶段强调色统一为靛蓝，当前阶段使用 3px 靛蓝 focus ring。

## 文件清单

新增：

- `src/designTokens.css`
- `src/components/CommandPalette.tsx`
- `src/components/commandPalette.module.css`
- `src/pages/vitest-learn/home.module.css`
- `public/fonts/InterVariable-latin.woff2`
- `docs/design/2026-12-07-linear-workbench.md`

修改：

- `src/main.tsx`
- `src/index.css`
- `src/components/AppLayout.tsx`
- `src/components/appLayout.module.css`
- `src/pages/vitest-learn/index.tsx`
- `src/pages/vitest-learn/LearningTracks.tsx`
- `src/pages/vitest-learn/trackCatalog.ts`
- `src/pages/vitest-learn/monacoSetup.ts`
- `src/pages/vitest-learn/chapter.tsx`
- `src/pages/vitest-learn/chapter.module.css`
- `src/pages/vitest-learn/TrackLandingPage.tsx`
- `src/pages/vitest-learn/welcome.module.css`
- `src/pages/vitest-learn/progressPage.tsx`
- `src/pages/vitest-learn/TestingPathPage.tsx`
- `src/pages/vitest-learn/testingPath.ts`
- `src/pages/vitest-learn/CommunityPage.tsx`
- `src/pages/vitest-learn/PortfolioPage.tsx`
- `src/pages/vitest-learn/InterviewPage.tsx`
- `src/pages/vitest-learn/TestingProjectPage.tsx`
- `src/pages/vitest-learn/TestingPortfolioPage.tsx`
- `src/pages/vitest-learn/TestingCertificatePage.tsx`
- `src/pages/vitest-learn/CertificatePage.tsx`
- `src/pages/vitest-learn/PythonLessonPage.tsx`

## 验证状态

- `tsc --noEmit`：通过。
- `vitest run`：33 passed / 3 skipped（36 files），213 passed / 166 skipped（379 tests）。
- `vite build`：通过。
- 1440px 已复查：课程中心、命令面板、测试专项轨道页、课时页、学习进度页、社区、测试路径、前端 Capstone。
- 1280px：无横向溢出。
- 1024px：修复顶栏 XP 胶囊溢出后无横向溢出。
- 仅桌面端，未引入移动端抽屉或窄屏媒体查询。

## 收口补丁（第二轮）

第一轮只覆盖了 8 个页面，其余页面仍有旧调色板硬编码。第二轮按代码扫描补齐：

- 新增 `--brand-tint` / `--brand-tint-strong` / `--warning-tint` 三个浅色底 token。
- 16 个页面文件与 2 个 CSS module 里的旧色字面量统一映射为 token：`#059669` / `#047857` / `#065f46` → `var(--brand)`，`#ecfdf5` / `#f0fdf4` / `#eff6ff` → `var(--brand-tint)`，中性色 → `var(--ink*)` / `var(--line*)`；成功与警告仍保留语义色。
- SVG / canvas 颜色（`Progress strokeColor`、视觉回归实验室 `fillStyle`）不能用 CSS 变量，改成 token 对应的十六进制字面量。
- Python / Java 项目证书卡由绿色、琥珀色统一为品牌靛蓝；「服务端核验」标签统一 `geekblue`；轨道页的分类标签改为中性，不再出现绿/蓝/金色块。
- 删除 `src/theme.tsx`：没有主题切换入口，`useTheme` 只有 Monaco 一个消费者且恒为深色。编辑器固定 `testlab-dark`，移除 `ThemeProvider`。
- 全局 `Ctrl+K` 加守卫：输入框、文本域、`contenteditable` 与 Monaco 内不劫持，改为可开关；命令面板补 `role="combobox"` / `aria-activedescendant` / `aria-controls`。
- 验证：`tsc` 通过、`vitest` 33/3 与 213/166 不变、`vite build` 通过；扫描 `src`（排除课程正文与生成数据）旧色残留为 0 行。

## 后续建议

- 把 `welcome.module.css` 末尾的兼容覆盖逐步拆回各页面自己的 CSS module，避免长期依赖覆盖层。
- `index.css` 里 `.ant-alert-info` 的全局 `!important` 覆盖建议收敛到具体页面，减少新页面副作用。
- 为命令面板补最近访问与键盘快捷键提示；为首页章节列表补按轨道分组折叠。

/**
 * Vitest 学习平台 - 章节学习工作台
 * 布局：面包屑 + 章节总览 + 左侧课时导航（sticky）+ 右侧学习内容（信息分区）。
 */
import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { usePageMeta } from '../../usePageMeta';
import {
  Button,
  Space,
  message,
  Alert,
  Tag,
  Typography,
  Progress,
  Breadcrumb,
  Switch,
  Tabs,
  Tooltip,
} from 'antd';
import {
  LeftOutlined,
  RightOutlined,
  BulbOutlined,
  CheckCircleOutlined,
  ThunderboltOutlined,
  ReloadOutlined,
  ExperimentOutlined,
  TrophyOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import { chapters } from './publicData';
import { useRealVitest, fetchSolution, type RunOptions } from './runner';
import CodeEditor from './CodeEditor';
import QuizCard from './Quiz';
import ChapterGuideCard from './ChapterGuide';
import { getChapterQuiz } from './chapterQuiz';
import AiHint from './AiHint';
import MutationPanel from './MutationPanel';
import ReviewPanel from './ReviewPanel';
import {
  getLessonProgress,
  setLessonProgress,
  awardLessonXp,
  isLessonPassed,
} from './progress';
import { markerMatchesEditor } from './markers';
import type { TestResult } from './types';
import AppLayout from '../../components/AppLayout';
import { trackLessonOpen } from './analytics';
import styles from './chapter.module.css';

const { Text } = Typography;

const LessonPage: React.FC = () => {
  const params = useParams<{ chapterKey: string; lessonKey?: string }>();
  const { chapterKey, lessonKey } = params;
  const navigate = useNavigate();
  const { runCode, isReady } = useRealVitest();

  const chapter = chapters.find((c) => c.key === chapterKey);
  // 如果没有 lessonKey，使用第一个课时
  const effectiveLessonKey = lessonKey || chapter?.lessons[0]?.key;
  const currentLessonIndex = chapter?.lessons.findIndex((l) => l.key === effectiveLessonKey) ?? 0;
  const currentLesson = chapter?.lessons[currentLessonIndex];
  const chapterQuiz = useMemo(
    () => (chapter ? getChapterQuiz(chapter.key) : []),
    [chapter],
  );

  // 逐路由 SEO：动态设置页面标题（如「第三章：Mock 与 Stub | StackGym 全栈训练场」）
  const lessonJsonLd = useMemo(() => {
    if (!currentLesson || !chapter) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: currentLesson.title,
      description: currentLesson.description,
      url: `https://vitest-playground.zhangzhengyang.com/vitest-learn/${chapter.key}/${currentLesson.key}`,
      learningResourceType: 'Lesson',
      inLanguage: 'zh-CN',
      isPartOf: {
        '@type': 'Course',
        name: '前端开发实验室',
        description: chapter.description,
      },
    };
  }, [chapter, currentLesson]);

  usePageMeta(
    currentLesson?.title ? `${currentLesson.title} | StackGym 全栈训练场` : undefined,
    currentLesson?.description,
    lessonJsonLd,
  );

  useEffect(() => {
    if (chapterKey && currentLesson) {
      trackLessonOpen('vitest', chapterKey, currentLesson.key);
    }
  }, [chapterKey, currentLesson]);

  // TDD 课时：存在 grader（可见测试）即进入 TDD 模式，用户编辑实现，测试由 grader 提供
  const isTDD = !!currentLesson?.grader;
  // jsdom 课时（React 组件测试）：用户编辑 .tsx 组件，测试文件为 .spec.tsx；
  // 纯函数型 jsdom 课时（如 HTML 字符串渲染）可通过 preview 示例直接运行 .ts。
  const isJsdom = currentLesson?.environment === 'jsdom';
  const hasNodePreview = Boolean(currentLesson?.preview?.trim()) && currentLesson?.previewKind !== 'jsdom';
  const hasJsdomPreview =
    isJsdom && currentLesson?.previewKind === 'jsdom' && Boolean(currentLesson?.preview?.trim());
  const isJsdomComponent = isJsdom && !hasNodePreview;
  // Next 课时编辑 App Router 的真实入口（如 app/page.tsx），其余课时沿用默认文件名。
  const entryFileName = currentLesson?.runtime === 'next' ? currentLesson.entry?.trim() : undefined;
  const editorFileName = isTDD
    ? entryFileName || (isJsdomComponent ? 'lesson.tsx' : 'lesson.ts')
    : 'lesson.spec.ts';
  const graderFileName = isJsdom ? 'lesson.spec.tsx' : 'lesson.spec.ts';
  // 代码优先：前端 TDD 课时提供“运行代码”，测试作为第二步验证。
  // Next 课时只有在声明 previewUrl 时才开放真实页面/接口运行。
  const canRunNextCode =
    isTDD && currentLesson?.runtime === 'next' && Boolean(currentLesson?.previewUrl?.trim());
  const canRunJsdomCode =
    isTDD &&
    currentLesson?.environment === 'jsdom' &&
    currentLesson?.previewKind === 'jsdom' &&
    Boolean(currentLesson?.preview?.trim()) &&
    (!currentLesson?.runtime || currentLesson?.runtime === 'vitest');
  const canRunCode =
    isTDD &&
    (canRunNextCode ||
      canRunJsdomCode ||
      (currentLesson?.runtime !== 'next' &&
        currentLesson?.runtime !== 'playwright' &&
        !editorFileName?.endsWith('.tsx')));
  // 测试专项：不执行编辑器里的测试文件，只运行服务端准备的示例脚本。
  const canRunDemo = !isTDD && Boolean(currentLesson?.demo?.trim());
  // 示例课：初始代码只是可运行示例，需动手改一处才算通过（由 gen-public-data 计算）
  const isExampleLesson = Boolean(currentLesson?.exampleGuard);
  const canRunAction = canRunCode || canRunDemo;

  const [code, setCode] = useState(currentLesson?.code || '');
  const [result, setResult] = useState<TestResult>({ status: 'idle', output: '' });
  // TDD 模式只把用户实现文件（lesson.ts）的失败标到编辑器，不把可见测试文件的失败误标进来；
  // jsdom 课时编辑器显示 lesson.ts、服务端产物是 lesson.tsx，按基名匹配避免标记被全部过滤。
  const editorMarkers = result.markers?.filter((m) => markerMatchesEditor(m.file, editorFileName));
  const [showSolution, setShowSolution] = useState(false);
  const [solution, setSolution] = useState<string | undefined>(undefined);
  const [solutionLoading, setSolutionLoading] = useState(false);
  const [autoRun, setAutoRun] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // 章节整体进度
  const chapterPassedCount = chapter
    ? chapter.lessons.filter((l) => isLessonPassed(chapter.key, l.key)).length
    : 0;
  const chapterPercent = chapter?.lessons.length
    ? Math.round((chapterPassedCount / chapter.lessons.length) * 100)
    : 0;

  // 当切换课时时：恢复已保存代码 / 重置状态
  useEffect(() => {
    const lesson = chapter?.lessons.find((l) => l.key === effectiveLessonKey);
    const saved = chapterKey && effectiveLessonKey
      ? getLessonProgress(chapterKey, effectiveLessonKey).code
      : undefined;
    setCode(saved ?? lesson?.code ?? '');
    setResult({ status: 'idle', output: '' });
    setShowSolution(false);
    setSolution(undefined);
  }, [effectiveLessonKey, chapterKey, chapter]);

  const handleCodeChange = useCallback(
    (value: string) => {
      setCode(value);
      if (chapterKey && effectiveLessonKey) {
        setLessonProgress(chapterKey, effectiveLessonKey, { code: value });
      }
    },
    [chapterKey, effectiveLessonKey],
  );

  const handleReset = useCallback(() => {
    setCode(currentLesson?.code ?? '');
    if (chapterKey && effectiveLessonKey) {
      setLessonProgress(chapterKey, effectiveLessonKey, { code: currentLesson?.code ?? '' });
    }
    message.info('已重置为初始代码');
  }, [currentLesson, chapterKey, effectiveLessonKey]);

  const handleExport = useCallback(() => {
    const content = showSolution && solution ? solution : code;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = editorFileName.split('/').pop() || editorFileName;
    a.click();
    URL.revokeObjectURL(url);
  }, [code, showSolution, solution, editorFileName]);

  const handleToggleSolution = useCallback(async () => {
    if (showSolution) {
      setShowSolution(false);
      return;
    }
    if (solution) {
      setShowSolution(true);
      return;
    }
    if (!chapterKey || !effectiveLessonKey) return;
    setSolutionLoading(true);
    const text = await fetchSolution(chapterKey, effectiveLessonKey);
    setSolutionLoading(false);
    if (text) {
      setSolution(text);
      setShowSolution(true);
    } else {
      message.info('该课时暂无参考答案；参考答案需要登录后查看');
    }
  }, [showSolution, solution, chapterKey, effectiveLessonKey]);

  const runWithOptions = useCallback(
    (testName?: string, mode: 'test' | 'run' = 'test') => {
      if (!chapterKey || !effectiveLessonKey || !currentLesson) return;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setResult({
        status: 'running',
        kind: mode === 'run' ? 'run' : undefined,
        output:
          mode === 'run'
            ? '正在运行代码...\n'
            : testName
              ? `只运行「${testName}」...\n`
              : '准备运行环境...\n',
      });

      const codeToRun = showSolution && solution ? solution : code;

      // 测试装配在服务端按课时数据完成（防篡改）：客户端只提交课时 key 与当前代码
      const runOpts: RunOptions = {
        chapterKey,
        lessonKey: effectiveLessonKey,
        code: codeToRun,
        mode,
        testName,
        signal: controller.signal,
      };

      runCode(runOpts)
        .then((runResult) => {
          if (controller.signal.aborted) return;
          if (runResult.output.includes('已取消')) {
            setResult({ status: 'idle', output: runResult.output, kind: mode === 'run' ? 'run' : undefined });
            return;
          }
          if (mode === 'run') {
            setResult({
              status: runResult.success ? 'success' : 'error',
              output: runResult.output,
              kind: 'run',
            });
            if (!runResult.success) message.error('代码运行失败，请查看输出');
            return;
          }
          if (runResult.success) {
            setResult({
              status: 'success',
              output: runResult.output,
              passed: runResult.passed,
              failed: runResult.failed,
              tests: runResult.tests,
              markers: runResult.markers,
              coverage: runResult.coverage,
            });
            setLessonProgress(chapterKey, effectiveLessonKey, {
              status: 'passed',
              lastRunAt: Date.now(),
            });
            const xp = awardLessonXp(chapterKey, effectiveLessonKey);
            message.success(
              `${xp.awarded ? '测试全部通过！+20 XP' : '测试全部通过！'}${
                xp.weekly.justReached ? ` 本周目标达成，额外 +${xp.weekly.bonusXp} XP` : ''
              }`,
            );
          } else {
            setResult({
              status: 'error',
              output: runResult.output,
              passed: runResult.passed || 0,
              failed: runResult.failed || 1,
              tests: runResult.tests,
              markers: runResult.markers,
              coverage: runResult.coverage,
            });
            const exampleGuardHit =
              (runResult.output ?? '').includes('本课是示例课') ||
              (runResult.output ?? '').includes('示例课完成度');
            message.error(
              exampleGuardHit
                ? '这是示例课：初始代码只是演示，请在它基础上动手改一处后再运行'
                : runResult.failed > 0
                  ? '有测试未通过'
                  : runResult.passed
                    ? '运行失败，请查看输出'
                    : '没有收集到可执行的测试用例：检查 import 路径、语法错误，或至少保留一个真实执行的 it',
            );
          }
        })
        .catch((err: Error) => {
          if (controller.signal.aborted) return;
          setResult({
            status: 'error',
            output: `运行错误: ${err.message}`,
            kind: mode === 'run' ? 'run' : undefined,
            passed: 0,
            failed: 1,
          });
        });
    },
    [code, showSolution, solution, currentLesson, runCode, chapterKey, effectiveLessonKey],
  );

  const handleRunTest = useCallback(() => runWithOptions(), [runWithOptions]);
  const handleRunCode = useCallback(() => runWithOptions(undefined, 'run'), [runWithOptions]);
  const handleRerunTest = useCallback(
    (name: string) => runWithOptions(name),
    [runWithOptions],
  );
  const handleCancel = useCallback(() => {
    abortRef.current?.abort();
    setResult({ status: 'idle', output: '已取消本次运行' });
  }, []);

  // 自动重跑（watch 体验替代）：代码停止输入 1.2s 后自动运行
  const handleRunTestRef = useRef(handleRunTest);
  handleRunTestRef.current = handleRunTest;
  useEffect(() => {
    if (!autoRun) return;
    const t = window.setTimeout(() => handleRunTestRef.current(), 1200);
    return () => window.clearTimeout(t);
  }, [code, autoRun]);

  if (!chapter) {
    return (
      <AppLayout>
        <div className={styles.notFound}>
          <h2>章节未找到</h2>
          <Button type="primary" onClick={() => navigate('/')}>
            返回首页
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      {/* ===== 面包屑 ===== */}
      <Breadcrumb
        className={styles.breadcrumb}
        items={[
          { title: <Link to="/">课程中心</Link> },
          { title: chapter.title },
          { title: currentLesson?.title },
        ]}
      />

      {/* ===== 章节总览 ===== */}
      <section className={styles.chapterOverview}>
        <div className={styles.chapterOverviewLeft}>
          <h1 className={styles.chapterTitle}>{chapter.title}</h1>
          <p className={styles.chapterDesc}>{chapter.description}</p>
          <div className={styles.chapterTags}>
            <Tag icon={<ExperimentOutlined />} className={styles.chapterTag}>
              {chapter.lessons.length} 个课时
            </Tag>
            <Tag
              icon={<TrophyOutlined />}
              color={chapterPassedCount === chapter.lessons.length ? 'success' : 'default'}
              className={styles.chapterTag}
            >
              {chapterPassedCount}/{chapter.lessons.length} 已通关
            </Tag>
          </div>
        </div>
        <div className={styles.chapterOverviewRight}>
          <Progress
            type="circle"
            percent={chapterPercent}
            size={72}
            strokeColor={{ '0%': '#5e6ad2', '100%': '#828fff' }}
          />
        </div>
      </section>

      <ChapterGuideCard chapterKey={chapter.key} />

      {/* ===== 工作台：左侧课时导航 + 右侧学习内容 ===== */}
      <div className={styles.workbench}>
        {/* 左侧课时导航 */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarHeader}>
            <span className={styles.sidebarTitle}>课时进度</span>
            <span className={styles.sidebarCount}>
              {chapterPassedCount}/{chapter.lessons.length}
            </span>
          </div>
          <Progress
            percent={chapterPercent}
            size="small"
            strokeColor="#5e6ad2"
            className={styles.sidebarProgress}
            showInfo={false}
          />
          <div className={styles.lessonList}>
            {chapter.lessons.map((lesson, index) => {
              const passed = isLessonPassed(chapter.key, lesson.key);
              const active = lesson.key === effectiveLessonKey;
              return (
                <div
                  key={lesson.key}
                  className={`${styles.lessonItem} ${active ? styles.lessonItemActive : ''}`}
                  onClick={() => navigate(`/vitest-learn/${chapter.key}/${lesson.key}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/vitest-learn/${chapter.key}/${lesson.key}`);
                    }
                  }}
                >
                  <span
                    className={`${styles.lessonIndex} ${
                      passed ? styles.lessonIndexPassed : ''
                    } ${active ? styles.lessonIndexActive : ''}`}
                  >
                    {passed ? <CheckCircleOutlined /> : index + 1}
                  </span>
                  <span className={styles.lessonItemTitle}>{lesson.title}</span>
                  {active && <RightOutlined className={styles.lessonItemArrow} />}
                </div>
              );
            })}
          </div>
        </aside>

        {/* 右侧学习内容 */}
        <main className={styles.content}>
          {currentLesson && (
            <>
              {/* 课时信息 */}
              <section className={styles.lessonInfo}>
                <div className={styles.lessonInfoHead}>
                  <h2 className={styles.lessonTitle}>{currentLesson.title}</h2>
                  <div className={styles.lessonBadges}>
                    {isExampleLesson && (
                      <Tooltip title="初始代码只是可运行的示例：在它基础上至少动手改一处（例如调整或新增一条 expect），运行测试通过才算完成">
                        <Tag className={`${styles.lessonBadge} ${styles.exampleBadge}`}>示例课</Tag>
                      </Tooltip>
                    )}
                    {isTDD && (
                      <Tag className={styles.lessonBadge}>
                        {canRunCode ? '代码实战' : 'TDD 实战'}
                      </Tag>
                    )}
                    {canRunDemo && (
                      <Tag className={styles.lessonBadge}>
                        运行示例
                      </Tag>
                    )}
                    {isJsdom && (
                      <Tag className={styles.lessonBadge}>
                        {hasNodePreview ? 'DOM 测试环境' : 'React + jsdom'}
                      </Tag>
                    )}
                    {currentLesson.runtime === 'next' && (
                      <Tag className={styles.lessonBadge}>
                        Next.js 真实运行时
                      </Tag>
                    )}
                    {!isJsdom && currentLesson.runtime !== 'next' && (
                      <Tag className={styles.lessonBadge}>Node 环境</Tag>
                    )}
                  </div>
                </div>
                <p className={styles.lessonDesc}>{currentLesson.description}</p>
              </section>

              {/* 学习提示 */}
              {currentLesson.tips && currentLesson.tips.length > 0 && (
                <Alert
                  type="info"
                  icon={<BulbOutlined />}
                  showIcon
                  title="学习提示"
                  className={styles.tips}
                  description={
                    <ul className={styles.tipsList}>
                      {currentLesson.tips.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  }
                />
              )}

              {/* 代码练习区 */}
              <section className={styles.practiceCard}>
                <div className={styles.practiceHeader}>
                  <span className={styles.practiceIcon}>
                    <ThunderboltOutlined />
                  </span>
                  <div>
                    <h3 className={styles.practiceTitle}>
                      {canRunDemo ? '先运行示例' : canRunCode ? '动手运行' : '动手练习'}
                    </h3>
                    <p className={styles.practiceDesc}>
                      {canRunDemo
                        ? isExampleLesson
                          ? currentLesson?.benchmark
                            ? '先点击「运行示例」观察 bench 输出，再修改示例里的 bench 用例（如调整输入规模或新增一个 bench）并点击「运行测试」；原样提交初始示例不算完成。'
                            : '先点击「运行示例」观察被测行为，再在示例基础上修改测试或补充断言并点击「运行测试」；原样提交初始示例不算完成。'
                          : '先点击「运行示例」观察被测行为，再在编辑器中编写测试并点击「运行测试」验证。'
                        : isTDD
                          ? canRunCode
                            ? '先写代码并点击「运行代码」看输出，再点击「运行测试」验证边界。'
                            : '下面是已给定的测试用例（只读），请在编辑器中实现让它们全部通过。'
                          : '在编辑器中编写测试代码，点击「运行测试」验证结果。'}
                    </p>
                  </div>
                </div>

                {/* TDD 模式：展示可见测试（只读） */}
                {isTDD && currentLesson.grader && (
                  <CodeEditor
                    value={currentLesson.grader}
                    fileName={graderFileName}
                    language="typescript"
                    readOnly
                    onChange={() => {}}
                    onRun={() => {}}
                    result={{ status: 'idle', output: '' }}
                    isReady={isReady}
                  />
                )}

                {/* 代码编辑器 */}
                <CodeEditor
                  value={showSolution && solution ? solution : code}
                  onChange={handleCodeChange}
                  onRun={handleRunTest}
                  onRunCode={canRunAction ? handleRunCode : undefined}
                  runCodeLabel={canRunDemo ? '运行示例' : '运行代码'}
                  runHint={
                    canRunDemo
                      ? isExampleLesson
                        ? '运行示例会执行服务端准备的演示脚本，不执行编辑器里的测试代码；「运行测试」前请先在示例基础上动手改一处'
                        : '运行示例会执行服务端准备的演示脚本，不执行编辑器里的测试代码；先观察行为，再写断言'
                      : currentLesson.runtime === 'next'
                        ? '运行后会启动真实 next dev，并显示当前页面或接口的真实响应'
                        : hasJsdomPreview
                          ? '运行后用 happy-dom 执行当前组件，显示一次静态渲染结果'
                          : undefined
                  }
                  result={result}
                  isReady={isReady}
                  fileName={editorFileName}
                  errorMarkers={editorMarkers}
                  onRerunTest={handleRerunTest}
                  onCancel={handleCancel}
                />

                <AiHint
                  chapterKey={chapterKey ?? ''}
                  lessonKey={currentLesson.key}
                  code={code}
                  output={result.output}
                  running={result.status === 'running'}
                  onUseSolution={() => {
                    if (!showSolution) void handleToggleSolution();
                  }}
                />

                {currentLesson.mutation && (
                  <MutationPanel
                    chapterKey={chapterKey ?? ''}
                    lessonKey={currentLesson.key}
                    code={code}
                    mutation={currentLesson.mutation}
                    running={result.status === 'running'}
                  />
                )}

                {currentLesson.review && (
                  <ReviewPanel
                    chapterKey={chapterKey ?? ''}
                    lessonKey={currentLesson.key}
                    review={currentLesson.review}
                  />
                )}

                {/* 操作区 */}
                {/* 真实模块（只读）：vi.mock 等依赖的源文件，可切换查看 */}
                {currentLesson?.extraFiles && Object.keys(currentLesson.extraFiles).length > 0 && (
                  <Tabs
                    defaultActiveKey={Object.keys(currentLesson.extraFiles)[0]}
                    items={Object.entries(currentLesson.extraFiles).map(([name, content]) => ({
                      key: name,
                      label: name,
                      children: (
                        <CodeEditor
                          value={content}
                          fileName={name}
                          language="typescript"
                          readOnly
                          onChange={() => {}}
                          onRun={() => {}}
                          result={{ status: 'idle', output: '' }}
                          isReady={isReady}
                        />
                      ),
                    }))}
                  />
                )}

                <div className={styles.solutionToggle}>
                  <Space wrap>
                    <Button
                      type="primary"
                      ghost={!showSolution}
                      icon={<ThunderboltOutlined />}
                      loading={solutionLoading}
                      onClick={handleToggleSolution}
                    >
                      {showSolution ? '隐藏参考答案' : '查看参考答案'}
                    </Button>
                    <Button icon={<ReloadOutlined />} onClick={handleReset}>
                      重置代码
                    </Button>
                    <Button icon={<DownloadOutlined />} onClick={handleExport}>
                      导出代码
                    </Button>
                    <Switch
                      checkedChildren="自动运行"
                      unCheckedChildren="手动"
                      checked={autoRun}
                      onChange={setAutoRun}
                    />
                  </Space>
                  <Text type="secondary" className={styles.solutionHint}>
                    （先自己尝试，再看答案效果更好）
                  </Text>
                </div>
              </section>

              {/* 知识小测：放在动手练习之后，避免把编辑器推到首屏之外 */}
              {currentLesson.quiz && currentLesson.quiz.length > 0 && (
                <QuizCard quizzes={currentLesson.quiz} />
              )}
              {(!currentLesson.quiz || currentLesson.quiz.length === 0) && chapterQuiz.length > 0 && (
                <QuizCard quizzes={chapterQuiz} title="📝 本章检查" />
              )}

              {/* 上下课时导航 */}
              <div className={styles.navigation}>
                <Button
                  icon={<LeftOutlined />}
                  disabled={currentLessonIndex <= 0}
                  onClick={() => {
                    const prevLesson = chapter.lessons[currentLessonIndex - 1];
                    if (prevLesson) {
                      navigate(`/vitest-learn/${chapter.key}/${prevLesson.key}`);
                    }
                  }}
                >
                  上一节
                </Button>
                <span className={styles.navigationCenter}>
                  {currentLessonIndex + 1} / {chapter.lessons.length}
                </span>
                <Button
                  type={currentLessonIndex >= chapter.lessons.length - 1 ? 'default' : 'primary'}
                  icon={<RightOutlined />}
                  disabled={currentLessonIndex >= chapter.lessons.length - 1}
                  onClick={() => {
                    const nextLesson = chapter.lessons[currentLessonIndex + 1];
                    if (nextLesson) {
                      navigate(`/vitest-learn/${chapter.key}/${nextLesson.key}`);
                    }
                  }}
                >
                  下一节
                </Button>
              </div>
            </>
          )}
        </main>
      </div>
    </AppLayout>
  );
};

export default LessonPage;

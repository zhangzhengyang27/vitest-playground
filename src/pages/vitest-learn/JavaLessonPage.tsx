/**
 * Java 全栈轨道课时页：复用 Monaco 与结果面板，运行入口走通用 /api/run。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert, Breadcrumb, Button, Collapse, Progress, Tag, Typography, message } from 'antd';
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  BulbOutlined,
  CheckCircleOutlined,
  CodeOutlined,
  EyeOutlined,
  ReloadOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { tracks } from './publicData';
import CodeEditor from './CodeEditor';
import QuizCard from './Quiz';
import ChapterGuideCard from './ChapterGuide';
import AiHint from './AiHint';
import { getChapterQuiz } from './chapterQuiz';
import { fetchSolution, runLesson } from './runner';
import { trackLessonOpen } from './analytics';
import {
  awardLessonXp,
  getLessonProgress,
  isLessonPassed,
  setLessonProgress,
} from './progress';
import type { TestResult } from './types';
import styles from './chapter.module.css';

const { Text } = Typography;
const TRACK_KEY = 'java' as const;

export default function JavaLessonPage() {
  const params = useParams<{ chapterKey: string; lessonKey?: string }>();
  const navigate = useNavigate();
  const track = tracks.find((item) => item.key === TRACK_KEY);
  const chapter = track?.chapters.find((item) => item.key === params.chapterKey);
  const effectiveLessonKey = params.lessonKey || chapter?.lessons[0]?.key;
  const currentLessonIndex = chapter?.lessons.findIndex((item) => item.key === effectiveLessonKey) ?? 0;
  const currentLesson = chapter?.lessons[currentLessonIndex];

  usePageMeta(
    currentLesson?.title ? `${currentLesson.title} | StackGym 全栈训练场` : undefined,
    currentLesson?.description,
  );

  useEffect(() => {
    if (params.chapterKey && currentLesson) {
      trackLessonOpen(TRACK_KEY, params.chapterKey, currentLesson.key);
    }
  }, [params.chapterKey, currentLesson]);

  const [code, setCode] = useState(currentLesson?.code ?? '');
  const [result, setResult] = useState<TestResult>({ status: 'idle', output: '' });
  const [solution, setSolution] = useState<string | undefined>(undefined);
  const [showSolution, setShowSolution] = useState(false);
  const [solutionLoading, setSolutionLoading] = useState(false);
  const [progressVersion, setProgressVersion] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const editorFileName = currentLesson?.entry?.trim() || 'Lesson.java';

  useEffect(() => {
    const bump = () => setProgressVersion((value) => value + 1);
    window.addEventListener('vitest-gamification-updated', bump);
    return () => window.removeEventListener('vitest-gamification-updated', bump);
  }, []);

  useEffect(() => {
    const lesson = chapter?.lessons.find((item) => item.key === effectiveLessonKey);
    const saved = chapter && effectiveLessonKey
      ? getLessonProgress(chapter.key, effectiveLessonKey, TRACK_KEY).code
      : undefined;
    setCode(saved ?? lesson?.code ?? '');
    setResult({ status: 'idle', output: '' });
    setSolution(undefined);
    setShowSolution(false);
  }, [chapter, effectiveLessonKey]);

  const chapterPassedCount = useMemo(
    () => chapter?.lessons.filter((lesson) => isLessonPassed(chapter.key, lesson.key, TRACK_KEY)).length ?? 0,
    [chapter, progressVersion],
  );
  const chapterPercent = chapter?.lessons.length
    ? Math.round((chapterPassedCount / chapter.lessons.length) * 100)
    : 0;
  const chapterQuiz = useMemo(
    () => (chapter ? getChapterQuiz(chapter.key) : []),
    [chapter],
  );
  const isSpringPreview = currentLesson?.runtime === 'java-spring' && currentLesson?.springPreview === true;
  const canRunCode = Boolean(
    isSpringPreview ||
      (currentLesson?.preview?.trim()
        && (!currentLesson.runtime || currentLesson.runtime === 'junit')),
  );

  const handleCodeChange = useCallback(
    (value: string) => {
      setCode(value);
      if (chapter && effectiveLessonKey) {
        setLessonProgress(chapter.key, effectiveLessonKey, { code: value }, TRACK_KEY);
      }
    },
    [chapter, effectiveLessonKey],
  );

  const handleRun = useCallback((mode: 'test' | 'run' = 'test') => {
    if (!chapter || !effectiveLessonKey || !currentLesson) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const codeToRun = showSolution && solution ? solution : code;
    setResult({
      status: 'running',
      output: mode === 'run'
        ? isSpringPreview
          ? '准备启动 Spring Boot 应用（Docker + MySQL）...\n首次启动需要 Maven 打包，请稍候。\n'
          : '准备编译并运行 Java 示例...\n'
        : '准备启动 Java 21 + Maven + JUnit 5 沙箱...\n',
      ...(mode === 'run' ? { kind: 'run' as const } : {}),
    });

    runLesson({
      trackKey: TRACK_KEY,
      chapterKey: chapter.key,
      lessonKey: effectiveLessonKey,
      code: codeToRun,
      mode,
      signal: controller.signal,
    })
      .then((runResult) => {
        if (controller.signal.aborted) return;
        if (runResult.output.includes('已取消')) {
          setResult({ status: 'idle', output: runResult.output, kind: runResult.kind });
          return;
        }
        setResult({
          status: runResult.success ? 'success' : 'error',
          output: runResult.output,
          kind: runResult.kind,
          passed: runResult.passed,
          failed: runResult.failed,
          tests: runResult.tests,
          markers: runResult.markers,
          coverage: runResult.coverage,
        });
        if (mode === 'run') {
          if (runResult.success) message.success('代码已运行，查看输出面板');
          else message.error('代码运行失败，请查看输出');
          return;
        }
        if (runResult.success) {
          setLessonProgress(chapter.key, effectiveLessonKey, {
            status: 'passed',
            lastRunAt: Date.now(),
          }, TRACK_KEY);
          const xp = awardLessonXp(chapter.key, effectiveLessonKey, 20, new Date(), TRACK_KEY);
          message.success(
            `${xp.awarded ? 'JUnit 全部通过！+20 XP' : 'JUnit 全部通过！'}${
              xp.weekly.justReached ? ` 本周目标达成，额外 +${xp.weekly.bonusXp} XP` : ''
            }`,
          );
        } else {
          message.error(runResult.failed > 0 ? '有 JUnit 用例未通过' : '编译或运行失败');
        }
      })
      .catch((error: Error) => {
        if (controller.signal.aborted) return;
        setResult({ status: 'error', output: `运行错误: ${error.message}`, passed: 0, failed: 1, kind: mode === 'run' ? 'run' : undefined });
      });
  }, [chapter, effectiveLessonKey, currentLesson, code, showSolution, solution, isSpringPreview]);

  const handleCancel = useCallback(() => {
    abortRef.current?.abort();
    setResult({ status: 'idle', output: '已取消本次运行' });
  }, []);

  const handleReset = useCallback(() => {
    setCode(currentLesson?.code ?? '');
    if (chapter && effectiveLessonKey) {
      setLessonProgress(chapter.key, effectiveLessonKey, { code: currentLesson?.code ?? '' }, TRACK_KEY);
    }
    message.info('已重置为初始代码');
  }, [chapter, currentLesson, effectiveLessonKey]);

  const handleSolution = useCallback(async () => {
    if (showSolution) {
      setShowSolution(false);
      return;
    }
    if (solution) {
      setShowSolution(true);
      return;
    }
    if (!chapter || !effectiveLessonKey) return;
    setSolutionLoading(true);
    const text = await fetchSolution(chapter.key, effectiveLessonKey, TRACK_KEY);
    setSolutionLoading(false);
    if (text) {
      setSolution(text);
      setShowSolution(true);
    } else {
      message.info('该课时暂无参考答案；参考答案需要登录后查看');
    }
  }, [chapter, effectiveLessonKey, showSolution, solution]);

  if (!track || !chapter || !currentLesson) {
    return (
      <AppLayout>
        <div className={styles.notFound}>
          <h2>Java 课时未找到</h2>
          <Button type="primary" onClick={() => navigate('/java')}>
            返回 Java 轨道
          </Button>
        </div>
      </AppLayout>
    );
  }

  const previousLesson = chapter.lessons[currentLessonIndex - 1];
  const nextLesson = chapter.lessons[currentLessonIndex + 1];

  return (
    <AppLayout>
      <Breadcrumb
        className={styles.breadcrumb}
        items={[
          { title: <Link to="/">课程中心</Link> },
          { title: <Link to="/java">Java 全栈</Link> },
          { title: chapter.title },
          { title: currentLesson.title },
        ]}
      />

      <section className={styles.chapterOverview}>
        <div className={styles.chapterOverviewLeft}>
          <h1 className={styles.chapterTitle}>{chapter.title}</h1>
          <p className={styles.chapterDesc}>{chapter.description}</p>
          <div className={styles.chapterTags}>
            <Tag icon={<CodeOutlined />} className={styles.chapterTag}>
              Java 21 · Maven · JUnit 5
            </Tag>
            <Tag icon={<TrophyOutlined />} color={chapterPassedCount === chapter.lessons.length ? 'success' : 'default'}>
              {chapterPassedCount}/{chapter.lessons.length} 已通关
            </Tag>
          </div>
        </div>
        <div className={styles.chapterOverviewRight}>
          <Progress
            type="circle"
            percent={chapterPercent}
            size={72}
            strokeColor={{ '0%': '#d97706', '100%': '#d97706' }}
          />
        </div>
      </section>

      <ChapterGuideCard chapterKey={chapter.key} />

      <div className={styles.workbench}>
        <aside className={styles.sidebar}>
          <div className={styles.sidebarHeader}>
            <span className={styles.sidebarTitle}>课时进度</span>
            <span className={styles.sidebarCount}>{chapterPassedCount}/{chapter.lessons.length}</span>
          </div>
          <Progress percent={chapterPercent} size="small" strokeColor="#d97706" showInfo={false} />
          <div className={styles.lessonList}>
            {chapter.lessons.map((lesson, index) => {
              const passed = isLessonPassed(chapter.key, lesson.key, TRACK_KEY);
              const active = lesson.key === effectiveLessonKey;
              return (
                <div
                  key={lesson.key}
                  className={`${styles.lessonItem} ${active ? styles.lessonItemActive : ''}`}
                  onClick={() => navigate(`/java/${chapter.key}/${lesson.key}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      navigate(`/java/${chapter.key}/${lesson.key}`);
                    }
                  }}
                >
                  <span className={`${styles.lessonIndex} ${passed ? styles.lessonIndexPassed : ''} ${active ? styles.lessonIndexActive : ''}`}>
                    {passed ? <CheckCircleOutlined /> : index + 1}
                  </span>
                  <span className={styles.lessonItemTitle}>{lesson.title}</span>
                  {active && <ArrowRightOutlined className={styles.lessonItemArrow} />}
                </div>
              );
            })}
          </div>
        </aside>

        <main className={styles.content}>
          <section className={styles.lessonInfo}>
            <div className={styles.lessonInfoHead}>
              <h2 className={styles.lessonTitle}>{currentLesson.title}</h2>
              <div className={styles.lessonBadges}>
                <Tag color="gold" className={styles.lessonBadge}>
                  {canRunCode ? '代码实战' : 'JUnit 5 实战'}
                </Tag>
                <Tag className={styles.lessonBadge}>
                  {isSpringPreview ? 'Docker + MySQL' : canRunCode ? 'Java 21 沙箱' : 'Maven 沙箱'}
                </Tag>
              </div>
            </div>
            <p className={styles.lessonDesc}>{currentLesson.description}</p>
          </section>

          {currentLesson.tips && currentLesson.tips.length > 0 && (
            <Alert
              type="info"
              icon={<BulbOutlined />}
              showIcon
              title="学习提示"
              className={styles.tips}
              description={
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  {currentLesson.tips.map((tip) => <li key={tip}>{tip}</li>)}
                </ul>
              }
            />
          )}

          {isSpringPreview && (
            <Alert
              type="info"
              showIcon
              className={styles.tips}
              title="运行代码会启动真实 Spring Boot 应用"
              description="使用 Docker + 独立 MySQL 库启动当前课时；Controller/异常/CORS 课时会请求真实接口，Service/JPA/配置课时会执行只读示例。运行结束后自动停止容器并删除数据库。初始代码是待完成骨架，可先补全或查看参考答案再运行。"
            />
          )}

          {canRunCode && currentLesson.preview && (
            <Collapse
              size="small"
              className={styles.previewCollapse}
              items={[
                {
                  key: 'preview',
                  label: '查看「运行代码」执行的 Preview 示例',
                  children: (
                    <>
                      <Text type="secondary">
                        「运行代码」会编译当前 {editorFileName}，再执行下面这段只读示例；示例只调用本课公开方法并打印结果，不跑断言。
                      </Text>
                      <pre className={styles.previewCode}>{currentLesson.preview}</pre>
                    </>
                  ),
                },
              ]}
            />
          )}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>重置初始代码</Button>
            <Button icon={<EyeOutlined />} loading={solutionLoading} onClick={handleSolution}>
              {showSolution ? '隐藏参考答案' : '查看参考答案'}
            </Button>
            {showSolution && <Text type="secondary">当前运行的是参考答案</Text>}
          </div>

          <CodeEditor
            value={showSolution && solution ? solution : code}
            onChange={handleCodeChange}
            onRun={() => handleRun('test')}
            onRunCode={canRunCode ? () => handleRun('run') : undefined}
            result={result}
            fileName={editorFileName}
            language="java"
            errorMarkers={result.markers?.filter((marker) => !marker.file || marker.file === editorFileName)}
            onCancel={handleCancel}
          />

          <AiHint
            trackKey={TRACK_KEY}
            chapterKey={chapter.key}
            lessonKey={currentLesson.key}
            code={code}
            output={result.output}
            running={result.status === 'running'}
            onUseSolution={handleSolution}
          />

          {chapterQuiz.length > 0 && <QuizCard quizzes={chapterQuiz} title="📝 本章检查" />}

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 22, flexWrap: 'wrap' }}>
            <Button
              icon={<ArrowLeftOutlined />}
              disabled={!previousLesson}
              onClick={() => previousLesson && navigate(`/java/${chapter.key}/${previousLesson.key}`)}
            >
              {previousLesson ? previousLesson.title : '已经是第一节'}
            </Button>
            <Button
              type="primary"
              onClick={() => (nextLesson ? navigate(`/java/${chapter.key}/${nextLesson.key}`) : navigate('/java'))}
            >
              {nextLesson ? '下一节' : '返回 Java 轨道'} <ArrowRightOutlined />
            </Button>
          </div>
        </main>
      </div>
    </AppLayout>
  );
}

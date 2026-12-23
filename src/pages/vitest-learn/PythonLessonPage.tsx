/**
 * Python 全栈轨道课时页：复用 Monaco 编辑器与结果面板，运行入口走通用 /api/run。
 * 覆盖 30 节就业核心 + 70 节进阶选修：基础、pytest、FastAPI/数据、工程化与进阶课程。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert, Breadcrumb, Button, Progress, Tag, Typography, message } from 'antd';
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
const TRACK_KEY = 'python' as const;

export default function PythonLessonPage() {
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
  const editorFileName = currentLesson?.entry?.trim() || 'lesson.py';
  const canRunCode =
    Boolean(currentLesson?.grader) &&
    (!currentLesson?.runtime || currentLesson.runtime === 'pytest') &&
    editorFileName.endsWith('.py');
  const canRunDemo = !canRunCode && Boolean(currentLesson?.demo?.trim());
  const canRunAction = canRunCode || canRunDemo;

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

  const handleCodeChange = useCallback(
    (value: string) => {
      setCode(value);
      if (chapter && effectiveLessonKey) {
        setLessonProgress(chapter.key, effectiveLessonKey, { code: value }, TRACK_KEY);
      }
    },
    [chapter, effectiveLessonKey],
  );

  const handleRun = useCallback(
    (mode: 'test' | 'run' = 'test') => {
      if (!chapter || !effectiveLessonKey || !currentLesson) return;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const codeToRun = showSolution && solution ? solution : code;
      setResult({
        status: 'running',
        kind: mode === 'run' ? 'run' : undefined,
        output:
          mode === 'run'
            ? '准备启动 Python 3.13 代码沙箱...\n'
            : '准备启动 Python 3.13 + pytest 容器...\n',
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
            setResult({
              status: 'idle',
              output: runResult.output,
              kind: mode === 'run' ? 'run' : undefined,
            });
            return;
          }
          if (mode === 'run') {
            setResult({
              status: runResult.success ? 'success' : 'error',
              output: runResult.output,
              kind: 'run',
            });
            if (runResult.success) message.success('代码运行成功');
            else message.error('代码运行失败，请查看输出');
            return;
          }
          setResult({
            status: runResult.success ? 'success' : 'error',
            output: runResult.output,
            passed: runResult.passed,
            failed: runResult.failed,
            tests: runResult.tests,
            markers: runResult.markers,
            coverage: runResult.coverage,
          });
          if (runResult.success) {
            setLessonProgress(chapter.key, effectiveLessonKey, {
              status: 'passed',
              lastRunAt: Date.now(),
            }, TRACK_KEY);
            const xp = awardLessonXp(chapter.key, effectiveLessonKey, 20, new Date(), TRACK_KEY);
            message.success(
              `${xp.awarded ? 'pytest 全部通过！+20 XP' : 'pytest 全部通过！'}${
                xp.weekly.justReached ? ` 本周目标达成，额外 +${xp.weekly.bonusXp} XP` : ''
              }`,
            );
          } else {
            message.error(runResult.failed > 0 ? '有测试未通过' : '运行失败');
          }
        })
        .catch((error: Error) => {
          if (controller.signal.aborted) return;
          setResult({
            status: 'error',
            output: `运行错误: ${error.message}`,
            kind: mode === 'run' ? 'run' : undefined,
            passed: 0,
            failed: 1,
          });
        });
    },
    [chapter, effectiveLessonKey, currentLesson, code, showSolution, solution],
  );

  const handleRunTest = useCallback(() => handleRun('test'), [handleRun]);
  const handleRunCode = useCallback(() => handleRun('run'), [handleRun]);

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
          <h2>Python 课时未找到</h2>
          <Button type="primary" onClick={() => navigate('/python')}>
            返回 Python 轨道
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
          { title: <Link to="/python">Python 全栈</Link> },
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
              {chapter.key === 'python-fastapi'
                ? 'Python 3.13 · FastAPI · pytest'
                : chapter.key === 'python-fastapi-advanced'
                  ? 'FastAPI · 进阶选修 · pytest'
                  : chapter.key === 'python-advanced'
                    ? 'Python 3.13 · 进阶选修 · pytest'
                    : chapter.key === 'python-engineering'
                      ? 'Python 3.13 · 工程化 · pytest'
                      : 'Python 3.13 · pytest'}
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
            strokeColor={{ '0%': '#5e6ad2', '100%': '#10b981' }}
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
          <Progress percent={chapterPercent} size="small" strokeColor="#5e6ad2" showInfo={false} />
          <div className={styles.lessonList}>
            {chapter.lessons.map((lesson, index) => {
              const passed = isLessonPassed(chapter.key, lesson.key, TRACK_KEY);
              const active = lesson.key === effectiveLessonKey;
              return (
                <div
                  key={lesson.key}
                  className={`${styles.lessonItem} ${active ? styles.lessonItemActive : ''}`}
                  onClick={() => navigate(`/python/${chapter.key}/${lesson.key}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      navigate(`/python/${chapter.key}/${lesson.key}`);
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
                <Tag color={canRunDemo ? 'cyan' : 'green'} className={styles.lessonBadge}>
                  {canRunDemo ? '运行示例' : canRunCode ? '代码实战' : 'pytest 实战'}
                </Tag>
                <Tag className={styles.lessonBadge}>Docker 隔离</Tag>
                {currentLesson.optional && <Tag color="purple" className={styles.lessonBadge}>进阶选修</Tag>}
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

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>重置初始代码</Button>
            <Button
              icon={<EyeOutlined />}
              loading={solutionLoading}
              onClick={handleSolution}
            >
              {showSolution ? '隐藏参考答案' : '查看参考答案'}
            </Button>
            {showSolution && <Text type="secondary">当前运行的是参考答案</Text>}
          </div>

          <CodeEditor
            value={showSolution && solution ? solution : code}
            onChange={handleCodeChange}
            onRun={handleRunTest}
            onRunCode={canRunAction ? handleRunCode : undefined}
            runCodeLabel={canRunDemo ? '运行示例' : '运行代码'}
            runHint={
              canRunDemo
                ? '运行示例会执行服务端准备的演示脚本，不执行编辑器里的测试代码；先观察行为，再写断言'
                : undefined
            }
            result={result}
            fileName={editorFileName}
            language="python"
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
              onClick={() => previousLesson && navigate(`/python/${chapter.key}/${previousLesson.key}`)}
            >
              {previousLesson ? previousLesson.title : '已经是第一节'}
            </Button>
            <Button
              type="primary"
              onClick={() => (nextLesson ? navigate(`/python/${chapter.key}/${nextLesson.key}`) : navigate('/python'))}
            >
              {nextLesson ? '下一节' : '返回 Python 轨道'} <ArrowRightOutlined />
            </Button>
          </div>
        </main>
      </div>
    </AppLayout>
  );
}

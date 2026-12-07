/**
 * StackGym 全栈训练场 - 课程中心（主页）
 * 展示三条学习轨道、前端开发课程大纲、搜索筛选与学习特色。
 */
import { useMemo, useState } from 'react';
import {
  ApartmentOutlined,
  BookOutlined,
  CheckCircleOutlined,
  ExperimentOutlined,
  FireOutlined,
  ReadOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import { Button, Progress, Tag, Input } from 'antd';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { BRAND_DESCRIPTION, BRAND_TITLE } from '../../brand';
import { chapters, tracks } from './publicData';
import LearningTracks from './LearningTracks';
import { isLessonPassed } from './progress';
import styles from './welcome.module.css';

/** 各章节的图标色系（按章节顺序轮换） */
const CHAPTER_STYLES = [
  { icon: <ExperimentOutlined />, gradient: 'linear-gradient(135deg,#059669,#0d9488)' },
  { icon: <ThunderboltOutlined />, gradient: 'linear-gradient(135deg,#0891b2,#2563eb)' },
  { icon: <ReadOutlined />, gradient: 'linear-gradient(135deg,#d97706,#f59e0b)' },
  { icon: <FireOutlined />, gradient: 'linear-gradient(135deg,#db2777,#7c3aed)' },
];

const FILTER_TAGS = ['全部', 'HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', '状态管理', '性能', '浏览器', '工程化', '测试', 'TDD'];

const TAG_MAP: Record<string, string[]> = {
  'html-foundations': ['HTML'],
  'css-layout': ['CSS'],
  'javascript-core': ['JavaScript'],
  'javascript-advanced': ['JavaScript'],
  'typescript-foundations': ['TypeScript'],
  'browser-network': ['浏览器'],
  'react-foundations': ['React'],
  'frontend-engineering': ['工程化'],
  'react-advanced': ['React'],
  'nextjs-architecture': ['Next.js', 'React', '工程化'],
  'state-management': ['状态管理', 'React'],
  'web-performance': ['性能', '工程化'],
  'react-testing': ['React'],
  async: ['异步'],
  timers: ['异步'],
  mock: ['Mock'],
  'test-doubles': ['Mock', '测试替身'],
  'tdd-practice': ['TDD'],
  'tdd-advanced': ['TDD'],
  snapshot: ['快照'],
  'coverage-advanced': ['覆盖率'],
};

const FEATURES = [
  {
    icon: <ExperimentOutlined />,
    title: '代码真实运行，不只读文档',
    desc: '前端、Python 与普通 Java 实战课时写完代码立刻在真实运行时执行，先看到输出；测试作为下一步验证。',
  },
  {
    icon: <ApartmentOutlined />,
    title: '三条轨道，一个工作台',
    desc: '前端、Python、Java 共用编辑器、项目验收、考试与证书，不用来回换平台。',
  },
  {
    icon: <SafetyCertificateOutlined />,
    title: '从练习到可验证证书',
    desc: '课程、Capstone、隐藏验收与代码审查串成一条线，完成情况由服务端核验。',
  },
];

const Welcome: React.FC = () => {
  usePageMeta(BRAND_TITLE, BRAND_DESCRIPTION);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState('全部');

  const stats = useMemo(() => {
    const totalLessons = chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0);
    const passed = chapters.reduce(
      (sum, chapter) =>
        sum + chapter.lessons.filter((lesson) => isLessonPassed(chapter.key, lesson.key)).length,
      0,
    );
    return { chapters: chapters.length, totalLessons, passed };
  }, []);

  const allStats = useMemo(
    () =>
      tracks.reduce(
        (acc, track) => {
          const lessons = track.chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0);
          const passed = track.chapters.reduce(
            (sum, chapter) =>
              sum +
              chapter.lessons.filter((lesson) => isLessonPassed(chapter.key, lesson.key, track.key)).length,
            0,
          );
          return { total: acc.total + lessons, passed: acc.passed + passed };
        },
        { total: 0, passed: 0 },
      ),
    [],
  );

  const trackRows = useMemo(
    () =>
      tracks.map((track) => ({
        key: track.key,
        title: track.shortTitle,
        lessons: track.chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0),
      })),
    [],
  );

  const percent = stats.totalLessons
    ? Math.round((stats.passed / stats.totalLessons) * 100)
    : 0;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return chapters.filter((chapter) => {
      const tags = TAG_MAP[chapter.key] ?? [];
      const matchTag =
        activeTag === '全部' ||
        tags.includes(activeTag) ||
        (activeTag === '测试' && chapter.category === 'testing') ||
        (activeTag === 'TDD' && ['tdd-practice', 'tdd-advanced'].includes(chapter.key));
      const matchQuery =
        !q ||
        chapter.title.toLowerCase().includes(q) ||
        chapter.description.toLowerCase().includes(q) ||
        chapter.lessons.some((lesson) => lesson.title.toLowerCase().includes(q));
      return matchTag && matchQuery;
    });
  }, [query, activeTag]);

  return (
    <AppLayout>
      {/* ===== Hero ===== */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <div className={styles.heroBadge}>
              <span className={styles.heroBadgeDot} />
              真实运行的全栈开发训练场 · 桌面工作台
            </div>
            <h1 className={styles.heroTitle}>
              把工程能力，
              <br />
              练成<span className={styles.heroAccent}>真实作品</span>
            </h1>
            <p className={styles.heroSubtitle}>
              StackGym 把 HTML、CSS、JavaScript、TypeScript、React、真实 Next.js 与代码运行器放进同一个浏览器工作台：
              写代码、运行代码、做项目、拿证书，每一步都有即时反馈。
            </p>
            <div className={styles.heroActions}>
              <Button
                type="primary"
                size="large"
                icon={<ThunderboltOutlined />}
                className={styles.heroCta}
                onClick={() => navigate('/testing')}
              >
                进入前端开发
              </Button>
              <Button
                size="large"
                className={styles.heroSecondary}
                onClick={() => {
                  document.getElementById('tracks')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                查看全部轨道
              </Button>
            </div>

            <div className={styles.heroStats}>
              <div className={styles.heroStat}>
                <span className={styles.heroStatValue}>{tracks.length}</span>
                <span className={styles.heroStatLabel}>条学习轨道</span>
              </div>
              <div className={styles.heroStatDivider} />
              <div className={styles.heroStat}>
                <span className={styles.heroStatValue}>{allStats.total}</span>
                <span className={styles.heroStatLabel}>个可运行课时</span>
              </div>
              <div className={styles.heroStatDivider} />
              <div className={styles.heroStat}>
                <span className={styles.heroStatValue}>{allStats.passed}</span>
                <span className={styles.heroStatLabel}>已通关</span>
              </div>
            </div>
          </div>

          <div className={styles.heroConsole} aria-label="StackGym 示例运行输出">
            <div className={styles.consoleTop}>
              <span className={`${styles.consoleDot} ${styles.consoleDotRed}`} />
              <span className={`${styles.consoleDot} ${styles.consoleDotAmber}`} />
              <span className={`${styles.consoleDot} ${styles.consoleDotGreen}`} />
              <span className={styles.consoleTitle}>示例运行 · stackgym</span>
              <span className={styles.consoleLive}>
                <span className={styles.consoleLiveDot} /> READY
              </span>
            </div>
            <div className={styles.consoleBody}>
              <div className={styles.consoleLine}>
                <span className={styles.consolePrompt}>$</span>stackgym run --all-tracks
              </div>
              <div className={`${styles.consoleLine} ${styles.consoleMuted}`}>
                检测到 {tracks.length} 条学习轨道，准备真实运行器…
              </div>
              {trackRows.map((track, index) => (
                <div key={track.key} className={`${styles.consoleLine} ${styles.consolePass}`}>
                  ✓ {track.title} <span className={styles.consoleCount}>{track.lessons} lessons</span>
                  <span className={styles.consoleTime}>{['8.2s', '5.6s', '7.1s'][index] ?? '—'}</span>
                </div>
              ))}
              <div className={styles.consoleSummary}>
                Test suites <strong>{tracks.length} passed</strong> · Lessons{' '}
                <strong>{allStats.total} ready</strong>
              </div>
            </div>
            <div className={styles.consoleFooter}>
              <span>浏览器内真实执行 · 服务端核验</span>
              <span>Vitest · pytest · JUnit 5</span>
            </div>
          </div>
        </div>
      </section>

      <LearningTracks />

      {/* ===== 前端开发课程大纲 + 搜索/筛选 ===== */}
      <section id="chapters" className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>前端开发课程</h2>
          <span className={styles.sectionHint}>
            {stats.chapters} 章 · {stats.totalLessons} 课 · 从 HTML/CSS 到 React 进阶、真实 Next.js、状态管理、性能与 Playwright E2E
          </span>
        </div>

        <div className={styles.filterBar}>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="搜索章节或课时关键词"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className={styles.searchInput}
          />
          <div className={styles.tagRow}>
            {FILTER_TAGS.map((tag) => (
              <Tag.CheckableTag
                key={tag}
                checked={activeTag === tag}
                onChange={() => setActiveTag(tag)}
                className={styles.filterTag}
              >
                {tag}
              </Tag.CheckableTag>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className={styles.emptyHint}>没有匹配「{query || activeTag}」的章节，换个关键词试试。</p>
        ) : (
          <div className={styles.chapterGrid}>
            {filtered.map((chapter, index) => {
              const chapterPassed = chapter.lessons.filter((lesson) =>
                isLessonPassed(chapter.key, lesson.key),
              ).length;
              const chapterPercent = chapter.lessons.length
                ? Math.round((chapterPassed / chapter.lessons.length) * 100)
                : 0;
              const style = CHAPTER_STYLES[index % CHAPTER_STYLES.length];

              return (
                <div
                  key={chapter.key}
                  className={styles.chapterCard}
                  onClick={() => navigate(`/vitest-learn/${chapter.key}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      navigate(`/vitest-learn/${chapter.key}`);
                    }
                  }}
                >
                  <div className={styles.chapterCardTop}>
                    <span className={styles.chapterIcon} style={{ background: style.gradient }}>
                      {style.icon}
                    </span>
                    <div className={styles.chapterCardInfo}>
                      <h3 className={styles.chapterTitle}>{chapter.title}</h3>
                      <p className={styles.chapterDesc}>{chapter.description}</p>
                    </div>
                  </div>

                  <div className={styles.chapterCardMeta}>
                    <Tag className={styles.chapterLessonsTag}>
                      <BookOutlined /> {chapter.lessons.length} 个课时
                    </Tag>
                    {chapterPassed > 0 && (
                      <Tag color="success" className={styles.chapterPassedTag}>
                        <CheckCircleOutlined /> 已通关 {chapterPassed}
                      </Tag>
                    )}
                  </div>

                  <div className={styles.chapterProgressRow}>
                    <Progress
                      percent={chapterPercent}
                      size="small"
                      strokeColor="#059669"
                      showInfo={false}
                      className={styles.chapterProgress}
                    />
                    <span className={styles.chapterProgressText}>{chapterPercent}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {stats.totalLessons > 0 && (
          <div className={styles.totalProgress}>
            <div className={styles.totalProgressText}>
              <span>前端开发学习进度</span>
              <span>
                已完成 {stats.passed}/{stats.totalLessons} 课时
              </span>
            </div>
            <Progress
              percent={percent}
              strokeColor={{ '0%': '#10b981', '100%': '#0d9488' }}
            />
          </div>
        )}
      </section>

      {/* ===== 学习特色 ===== */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>为什么是 StackGym</h2>
          <span className={styles.sectionHint}>真实运行、统一工作台、可验证成果</span>
        </div>
        <div className={styles.featureGrid}>
          {FEATURES.map((feature) => (
            <div key={feature.title} className={styles.featureCard}>
              <span className={styles.featureIcon}>{feature.icon}</span>
              <h3 className={styles.featureTitle}>{feature.title}</h3>
              <p className={styles.featureDesc}>{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </AppLayout>
  );
};

export default Welcome;

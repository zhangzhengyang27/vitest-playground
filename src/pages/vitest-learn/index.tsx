/**
 * StackGym 全栈训练场 - 课程中心（主页）
 * 展示三条学习轨道、前端开发课程大纲、搜索筛选与学习特色。
 */
import { useMemo, useState } from 'react';
import {
  ApartmentOutlined,
  ArrowRightOutlined,
  BookOutlined,
  CheckCircleFilled,
  CheckCircleOutlined,
  ExperimentOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { BRAND_DESCRIPTION, BRAND_TITLE } from '../../brand';
import { catalogChapters as chapters, catalogTracks as tracks } from './catalogData';
import LearningTracks from './LearningTracks';
import { isLessonPassed } from './progress';
import styles from './home.module.css';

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

  const nextLesson = useMemo(() => {
    for (const track of tracks) {
      for (const chapter of track.chapters) {
        for (const lesson of chapter.lessons) {
          if (!isLessonPassed(chapter.key, lesson.key, track.key)) {
            return {
              title: lesson.title,
              path:
                track.key === 'vitest'
                  ? `/vitest-learn/${chapter.key}/${lesson.key}`
                  : `/${track.key}/${chapter.key}/${lesson.key}`,
            };
          }
        }
      }
    }
    return null;
  }, []);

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
        <div className={styles.heroGrid} aria-hidden="true" />
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <div className={styles.heroBadge}>
              <span className={styles.heroBadgeDot} />
              全栈开发工作台 · 真实运行器
            </div>
            <h1 className={styles.heroTitle}>
              把工程能力
              <br />
              练成<span className={styles.heroAccent}>真实作品</span>
            </h1>
            <p className={styles.heroSubtitle}>
              从 HTML、CSS、JavaScript、TypeScript、React 到真实 Next.js，
              写代码、跑测试、做项目、拿证书，都在同一个浏览器工作台完成。
            </p>
            <div className={styles.heroActions}>
              <button
                type="button"
                className={styles.heroPrimary}
                onClick={() => navigate(nextLesson?.path ?? '/testing')}
              >
                {stats.passed > 0 ? '继续下一课' : '开始前端开发'}
                <ArrowRightOutlined />
              </button>
              <button
                type="button"
                className={styles.heroSecondary}
                onClick={() => document.getElementById('tracks')?.scrollIntoView({ behavior: 'smooth' })}
              >
                浏览全部轨道
              </button>
            </div>
            {nextLesson && (
              <p className={styles.heroNext}>
                <span>NEXT</span>
                <span className={styles.heroNextTitle}>{nextLesson.title}</span>
              </p>
            )}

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

          <div className={styles.terminal} aria-label="StackGym 示例运行输出">
            <div className={styles.terminalBar}>
              <span className={styles.terminalDots} aria-hidden="true">
                <i /><i /><i />
              </span>
              <span className={styles.terminalPath}>stackgym / workspace</span>
              <span className={styles.terminalState}>
                <span /> READY
              </span>
            </div>
            <div className={styles.terminalTabs} aria-hidden="true">
              <span className={styles.terminalTabActive}>run</span>
              <span>tests</span>
              <span>output</span>
            </div>
            <div className={styles.terminalBody}>
              <div className={styles.terminalLine}>
                <span className={styles.terminalPrompt}>$</span>
                stackgym run --all-tracks
              </div>
              <div className={styles.terminalMuted}>resolving 3 tracks · local sandbox</div>
              {trackRows.map((track, index) => (
                <div key={track.key} className={styles.terminalPass}>
                  <span className={styles.terminalCheck}>✓</span>
                  <span className={styles.terminalTrack}>{track.title}</span>
                  <span className={styles.terminalCount}>{track.lessons} lessons</span>
                  <span className={styles.terminalTime}>{['8.2s', '5.6s', '7.1s'][index] ?? '—'}</span>
                </div>
              ))}
              <div className={styles.terminalRule} />
              <div className={styles.terminalSummary}>
                <CheckCircleFilled />
                <span>3 suites passed</span>
                <span className={styles.terminalSummaryMuted}>{allStats.total} lessons ready</span>
              </div>
            </div>
            <div className={styles.terminalFooter}>
              <span>Vitest · pytest · JUnit 5</span>
              <span>server verified</span>
            </div>
          </div>
        </div>
      </section>

      <LearningTracks />

      {/* ===== 前端开发课程大纲 + 搜索/筛选 ===== */}
      <section id="chapters" className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionKicker}>CURRICULUM</span>
            <h2 className={styles.sectionTitle}>前端开发课程</h2>
          </div>
          <p className={styles.sectionHint}>
            {stats.chapters} 章 · {stats.totalLessons} 课 · 从 HTML/CSS 到 React 进阶、真实 Next.js、状态管理、性能与 Playwright E2E
          </p>
        </div>

        <div className={styles.catalogToolbar}>
          <label className={styles.searchBox}>
            <SearchOutlined />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索章节或课时关键词"
              aria-label="搜索章节或课时关键词"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="清空搜索">
                ×
              </button>
            )}
          </label>
          <div className={styles.tagRow}>
            {FILTER_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                className={`${styles.filterTag} ${activeTag === tag ? styles.filterTagActive : ''}`}
                onClick={() => setActiveTag(tag)}
                aria-pressed={activeTag === tag}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className={styles.emptyHint}>没有匹配「{query || activeTag}」的章节，换个关键词试试。</p>
        ) : (
          <div className={styles.chapterGrid}>
            {filtered.map((chapter) => {
              const chapterPassed = chapter.lessons.filter((lesson) =>
                isLessonPassed(chapter.key, lesson.key),
              ).length;
              const chapterPercent = chapter.lessons.length
                ? Math.round((chapterPassed / chapter.lessons.length) * 100)
                : 0;
              const index = chapters.indexOf(chapter) + 1;

              return (
                <div
                  key={chapter.key}
                  className={styles.chapterRow}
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
                  <span className={styles.chapterIndex}>{String(index).padStart(2, '0')}</span>
                  <div className={styles.chapterBody}>
                    <div className={styles.chapterTitleRow}>
                      <h3 className={styles.chapterTitle}>{chapter.title}</h3>
                      {chapter.category === 'testing' && (
                        <span className={styles.chapterBadge}>测试专项</span>
                      )}
                    </div>
                    <p className={styles.chapterDesc}>{chapter.description}</p>
                    <div className={styles.chapterMeta}>
                      <span><BookOutlined /> {chapter.lessons.length} 课</span>
                      {chapterPassed > 0 && (
                        <span className={styles.chapterPassed}>
                          <CheckCircleOutlined /> 已通关 {chapterPassed}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={styles.chapterProgress}>
                    <span className={styles.chapterPercent}>{chapterPercent}%</span>
                    <span className={styles.progressTrack}>
                      <span style={{ width: `${chapterPercent}%` }} />
                    </span>
                  </div>
                  <ArrowRightOutlined className={styles.chapterArrow} />
                </div>
              );
            })}
          </div>
        )}

        {stats.totalLessons > 0 && (
          <div className={styles.catalogFoot}>
            <div className={styles.catalogFootText}>
              <span>前端开发学习进度</span>
              <strong>{stats.passed}/{stats.totalLessons}</strong>
            </div>
            <span className={styles.progressTrackWide}>
              <span style={{ width: `${percent}%` }} />
            </span>
            <span className={styles.catalogFootPercent}>{percent}%</span>
          </div>
        )}
      </section>

      {/* ===== 学习特色 ===== */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionKicker}>WHY STACKGYM</span>
            <h2 className={styles.sectionTitle}>不是看课，是在工作台里交付</h2>
          </div>
          <p className={styles.sectionHint}>真实运行、统一工作台、可验证成果</p>
        </div>
        <div className={styles.principleGrid}>
          {FEATURES.map((feature, index) => (
            <div key={feature.title} className={styles.principle}>
              <span className={styles.principleIndex}>0{index + 1}</span>
              <span className={styles.principleIcon}>{feature.icon}</span>
              <h3 className={styles.principleTitle}>{feature.title}</h3>
              <p className={styles.principleDesc}>{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </AppLayout>
  );
};

export default Welcome;

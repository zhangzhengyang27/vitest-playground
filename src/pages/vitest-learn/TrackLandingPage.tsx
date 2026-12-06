import { Alert, Button, Card, Tag } from 'antd';
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloudUploadOutlined,
  CodeOutlined,
  CoffeeOutlined,
  ExperimentOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { BRAND_FULL_NAME } from '../../brand';
import { tracks } from './publicData';
import { getTrackMeta } from './trackCatalog';
import type { TrackKey } from './types';
import styles from './welcome.module.css';

const ICONS = {
  experiment: <ExperimentOutlined />,
  python: <CodeOutlined />,
  java: <CoffeeOutlined />,
};

const LANGUAGE_LABELS: Record<string, string> = {
  typescript: 'TypeScript',
  python: 'Python',
  java: 'Java',
};

export default function TrackLandingPage({ trackKey }: { trackKey: TrackKey }) {
  const navigate = useNavigate();
  const track = getTrackMeta(trackKey);
  const trackData = tracks.find((item) => item.key === trackKey);
  const trackChapters = trackData?.chapters ?? [];
  const isLive = track.status === 'live';
  const totalLessons = trackChapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0);
  const hasLessons = totalLessons > 0;
  const isMvpComplete = hasLessons && totalLessons >= track.plannedLessons;
  const firstLesson = trackChapters[0]?.lessons[0];
  const lessonBase = trackKey === 'vitest' ? '/vitest-learn' : track.route;
  const firstLessonPath = firstLesson
    ? `${lessonBase}/${trackChapters[0].key}/${firstLesson.key}`
    : track.route;
  const visibleLessons = trackChapters.flatMap((chapter) =>
    chapter.lessons.map((lesson) => ({ ...lesson, chapterKey: chapter.key })),
  );
  const boundaries =
    track.key === 'python'
      ? [
          '100 节已开放：30 节就业核心 + 70 节进阶选修；Capstone、PostgreSQL 项目库、登录态预览与结业考试已接入',
          '进阶选修可运行、可记录进度，但不改变当前 30 节就业证书口径',
          '课程运行在一次性 Python 容器中；SQL 课用 SQLite 兼容语法演练，生产连接 PostgreSQL',
          '只做站内通知，不接邮件；不承诺包就业',
        ]
      : track.key === 'vitest'
        ? [
            '前端开发基础 54 节 + 测试专项 76 节，共 130 课',
            'HTML/CSS/JavaScript/TypeScript/浏览器/React，再到 React 进阶、真实 Next.js、状态管理、性能与工程化',
            '测试工程师就业证书继续只按 76 节测试专项核验',
          ]
        : [
            'Java 30 节 MVP 已开放：基础、集合、OOP、函数式与 JUnit 5 进阶',
            'Spring Boot + JPA + MySQL 图书管理项目已接入，使用独立 MySQL 项目库与登录态预览',
            'JUnit 运行器优先使用 Docker 隔离镜像（离线 Maven）；无镜像时回退本机 JDK 21+ 与 Maven',
          ];

  usePageMeta(`${track.title} | ${BRAND_FULL_NAME}`, track.description);

  const statusLabel = isLive
    ? '完整开放'
    : isMvpComplete
      ? `${totalLessons} 节 MVP 已开放`
      : hasLessons
        ? `试点开放 · ${totalLessons}/${track.plannedLessons} 课`
        : '路线预览 · 内容开发中';
  const primaryLabel = isLive
    ? `进入 ${totalLessons} 课`
    : isMvpComplete
      ? `开始 ${totalLessons} 节课程`
      : hasLessons
        ? `开始 ${totalLessons} 节试点课`
        : '先学前端开发打基础';

  return (
    <AppLayout>
      <div className={styles.trackPage}>
        <Button
          type="link"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/')}
          className={styles.trackBack}
        >
          返回课程中心
        </Button>

        <section
          className={styles.trackHero}
          style={{
            color: track.accent,
            background: `linear-gradient(132deg, ${track.accent}12 0%, #ffffff 54%, #ffffff 100%)`,
          }}
        >
          <div className={styles.trackHeroMain}>
            <div className={styles.trackHeroTop}>
              <span
                className={styles.trackHeroIcon}
                style={{ color: track.accent, background: `${track.accent}18` }}
              >
                {ICONS[track.icon]}
              </span>
              <div>
                <div className={styles.trackKicker}>{track.key === 'vitest' ? 'FRONTEND' : LANGUAGE_LABELS[track.language]} TRACK</div>
                <div className={styles.trackStatusLine} style={{ color: track.accent }}>
                  {isLive || hasLessons ? <CheckCircleOutlined /> : <ClockCircleOutlined />} {statusLabel}
                </div>
              </div>
            </div>

            <h1 className={styles.trackHeroTitle}>{track.title}</h1>
            <p className={styles.trackHeroDesc}>{track.description}</p>

            <div className={styles.trackHeroHighlights}>
              {track.highlights.map((highlight) => (
                <span key={highlight} className={styles.trackHeroHighlight}>
                  {highlight}
                </span>
              ))}
            </div>

            <div className={styles.trackHeroActions}>
              <Button
                type="primary"
                size="large"
                icon={<ArrowRightOutlined />}
                onClick={() => navigate(hasLessons ? firstLessonPath : '/testing')}
                style={{ background: track.accent, borderColor: track.accent }}
              >
                {primaryLabel}
              </Button>
              <Button size="large" onClick={() => navigate('/')}>
                查看全部轨道
              </Button>
            </div>
          </div>

          <aside className={styles.trackHeroAside}>
            <div className={styles.trackStat}>
              <span className={styles.trackStatValue}>{totalLessons}</span>
              <span className={styles.trackStatLabel}>可运行课时</span>
            </div>
            <div className={styles.trackStatDivider} />
            <div className={styles.trackStat}>
              <span className={styles.trackStatValue}>{trackChapters.length}</span>
              <span className={styles.trackStatLabel}>课程章节</span>
            </div>
            <div className={styles.trackStatDivider} />
            <div className={styles.trackStat}>
              <span className={styles.trackStatValue}>{track.key === 'vitest' ? 3 : 1}</span>
              <span className={styles.trackStatLabel}>实战项目</span>
            </div>
          </aside>
        </section>

        {!isLive && (
          <Alert
            className={styles.trackAlert}
            type={hasLessons ? 'success' : 'info'}
            showIcon
            title={
              isMvpComplete
                ? `${track.shortTitle} ${totalLessons} 节 MVP 已开放`
                : hasLessons
                  ? '试点课时已开放'
                  : '这是产品路线预览'
            }
            description={
              isMvpComplete
                ? track.key === 'java'
                  ? `${track.shortTitle}已有 ${totalLessons} 节可运行课程，覆盖 Java 基础、集合与泛型、面向对象、函数式、JUnit 5 与 Mockito；Spring Boot + JPA + MySQL 项目、项目预览与 Java 后端项目证书已接入。`
                  : `${track.shortTitle}已有 ${totalLessons} 节可运行课程，覆盖 Python 基础、pytest、FastAPI、SQLAlchemy、工程化与进阶选修；Capstone、独立 PostgreSQL 项目库、登录态预览与结业考试均已接入。`
                : hasLessons
                  ? track.key === 'java'
                    ? `${track.shortTitle}已有 ${totalLessons} 节试点课可运行，使用 Java 21 + Maven + JUnit 5；完整 ${track.plannedLessons} 节轨道仍在开发中。`
                    : `${track.shortTitle}已有 ${totalLessons} 节试点课可运行，使用 Python 3.13 + pytest 容器；完整 ${track.plannedLessons} 节轨道仍在开发中。`
                  : `${track.shortTitle}的课程内容尚未开放。当前可以先学习前端开发实验室，后续会在同一条学习轨道中接入课时、项目与证书。`
            }
          />
        )}

        <section className={styles.trackBodySection}>
          <div className={styles.trackBodyHeader}>
            <h2 className={styles.trackBodyTitle}>课程结构</h2>
            <span className={styles.trackBodyHint}>
              {isLive || hasLessons
                ? `${totalLessons} 课 · ${trackChapters.length} 章`
                : `规划 ${track.plannedLessons} 课`}
            </span>
          </div>

          {track.key === 'vitest' ? (
            <div className={styles.trackChapterGrid}>
              {trackChapters.map((chapter, index) => {
                const first = chapter.lessons[0];
                const displayTitle = chapter.title.replace(/^第[一二三四五六七八九十]+章：/, '');
                return (
                  <button
                    key={chapter.key}
                    type="button"
                    className={styles.trackChapterCard}
                    onClick={() => {
                      if (first) navigate(`${lessonBase}/${chapter.key}/${first.key}`);
                    }}
                    disabled={!first}
                  >
                    <span className={styles.trackChapterIndex}>CHAPTER {String(index + 1).padStart(2, '0')}</span>
                    <span className={styles.trackChapterMain}>
                      <span className={styles.trackChapterName}>{displayTitle}</span>
                      <span className={styles.trackChapterMeta}>
                        {chapter.lessons.length} 节 · {chapter.category === 'foundation' ? '前端基础' : '测试专项'}
                      </span>
                    </span>
                    <ArrowRightOutlined className={styles.trackChapterArrow} />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className={styles.trackModuleGrid}>
              {track.modules.map((module, index) => (
                <div key={module} className={styles.trackModuleCard}>
                  <div className={styles.trackModuleIndex}>
                    MODULE {String(index + 1).padStart(2, '0')}
                  </div>
                  <div className={styles.trackModuleName}>{module}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        {hasLessons && !isLive && (
          <section className={styles.trackBodySection}>
            <div className={styles.trackBodyHeader}>
              <h2 className={styles.trackBodyTitle}>课时列表</h2>
              <span className={styles.trackBodyHint}>点击课时直接进入工作台</span>
            </div>
            <div className={styles.trackLessonGrid}>
              {visibleLessons.map((lesson, index) => (
                <div key={`${lesson.chapterKey}-${lesson.key}`} className={styles.trackLessonCard}>
                  <span className={styles.trackLessonIndex}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <div className={styles.trackLessonName}>
                      {lesson.title}
                      {lesson.optional && (
                        <Tag color="purple" style={{ marginInlineStart: 8 }}>
                          选修
                        </Tag>
                      )}
                    </div>
                    <div className={styles.trackLessonDesc}>{lesson.description}</div>
                  </div>
                  <Button
                    type="link"
                    className={styles.trackLessonAction}
                    style={{ color: track.accent }}
                    onClick={() => navigate(`${track.route}/${lesson.chapterKey}/${lesson.key}`)}
                  >
                    开始 <ArrowRightOutlined />
                  </Button>
                </div>
              ))}
            </div>
          </section>
        )}

        {track.key === 'python' && totalLessons >= 30 && (
          <div className={styles.trackExtraGrid}>
            <Card
              className={styles.trackExtraCard}
              title="Python 项目实战"
              extra={<Tag color="success">4 个项目</Tag>}
            >
              <p style={{ margin: '0 0 14px', color: '#475569', lineHeight: 1.8 }}>
                CLI 记账、图书借阅 REST API、全栈任务板与任务 API Capstone。前三个项目在 pytest 容器中验收；
                Capstone 使用独立 PostgreSQL 项目库，登录后可提交并启动 API 预览。
              </p>
              <div className={styles.trackExtraActions}>
                <Button
                  type="primary"
                  onClick={() => navigate('/python/projects')}
                  style={{ background: track.accent, borderColor: track.accent }}
                >
                  进入项目中心 <ArrowRightOutlined />
                </Button>
                <Button onClick={() => navigate('/python/project')}>任务 API Capstone</Button>
              </div>
            </Card>
            <Card
              className={styles.trackExtraCard}
              title="Python 结业考试与证书"
              extra={<Tag color="blue">30 节后认证</Tag>}
            >
              <p style={{ margin: '0 0 14px', color: '#475569', lineHeight: 1.8 }}>
                服务端随机抽取 10 道 Python 基础、pytest、FastAPI、PostgreSQL 与工程化题目，80 分通过；
                30 节核心课时全部通过后可生成服务端核验的 Python 结业证书；70 节进阶选修不计入证书门槛。
              </p>
              <div className={styles.trackExtraActions}>
                <Button type="primary" onClick={() => navigate('/exam?track=python')}>
                  参加结业考试
                </Button>
                <Button onClick={() => navigate('/certificate?track=python')}>查看证书进度</Button>
              </div>
            </Card>
          </div>
        )}

        {track.key === 'java' && isMvpComplete && (
          <div className={styles.trackExtraGrid}>
            <Card
              className={styles.trackExtraCard}
              title="Spring Boot + JPA + MySQL 项目"
              extra={<Tag color="gold">30 节后实战</Tag>}
            >
              <p style={{ margin: '0 0 14px', color: '#475569', lineHeight: 1.8 }}>
                在文件树里完成图书管理 API 的 CRUD、分页搜索、ISBN 去重、参数校验与错误处理；服务端隐藏注入 8 个
                JUnit 5 验收用例，每个用户使用独立 MySQL 库，登录后可启动真实 Spring Boot 预览。
              </p>
              <div className={styles.trackExtraActions}>
                <Button
                  type="primary"
                  icon={<CloudUploadOutlined />}
                  onClick={() => navigate('/java/project')}
                  style={{ background: track.accent, borderColor: track.accent }}
                >
                  进入 Spring Boot 项目
                </Button>
                <Button
                  icon={<SafetyCertificateOutlined />}
                  onClick={() => navigate('/java/project/certificate')}
                >
                  项目证书
                </Button>
              </div>
            </Card>
            <Card
              className={styles.trackExtraCard}
              title="Java 结业考试与证书"
              extra={<Tag color="gold">30 节后认证</Tag>}
            >
              <p style={{ margin: '0 0 14px', color: '#475569', lineHeight: 1.8 }}>
                服务端从 Java 题库随机抽取 10 题，覆盖集合、OOP、函数式、JUnit 5 与 Mockito，80 分通过；
                全部 30 节通过后可生成按 Java 轨道核验的结业证书。
              </p>
              <div className={styles.trackExtraActions}>
                <Button type="primary" onClick={() => navigate('/exam?track=java')}>
                  参加结业考试
                </Button>
                <Button onClick={() => navigate('/certificate?track=java')}>查看证书进度</Button>
              </div>
            </Card>
          </div>
        )}

        {track.key === 'vitest' && isLive && (
          <Card
            className={styles.trackExtraCard}
            style={{ marginTop: 20 }}
            title="测试出口项目"
            extra={<Tag color="blue">3 个实战项目</Tag>}
          >
            <div className={styles.projectGrid}>
              <div className={styles.projectCard}>
                <Tag color="blue">CI 质量门禁</Tag>
                <h3 className={styles.projectTitle}>决定什么时候阻断合并</h3>
                <p className={styles.projectDesc}>
                  综合失败用例、覆盖率、flaky 与耗时，服务端隐藏注入 6 个验收用例。
                </p>
                <Button type="primary" onClick={() => navigate('/testing/project')}>
                  进入项目 <ArrowRightOutlined />
                </Button>
              </div>
              <div className={styles.projectCard}>
                <Tag color="blue">组件库测试</Tag>
                <h3 className={styles.projectTitle}>用用户语义验证 Button</h3>
                <p className={styles.projectDesc}>
                  变体、禁用、点击与默认 type，服务端隐藏注入 4 个 happy-dom 验收用例。
                </p>
                <Button onClick={() => navigate('/testing/project/vitest-component-library')}>
                  进入项目 <ArrowRightOutlined />
                </Button>
              </div>
              <div className={styles.projectCard}>
                <Tag color="blue">API 契约</Tag>
                <h3 className={styles.projectTitle}>用 MSW 固定请求与错误</h3>
                <p className={styles.projectDesc}>
                  查询参数、POST JSON、404/500 与网络错误，服务端隐藏注入 4 个契约用例。
                </p>
                <Button onClick={() => navigate('/testing/project/vitest-api-contract')}>
                  进入项目 <ArrowRightOutlined />
                </Button>
              </div>
            </div>
            <div className={styles.trackExtraActions}>
              <Button
                type="primary"
                icon={<ExperimentOutlined />}
                onClick={() => navigate('/testing/path')}
              >
                测试工程师路径
              </Button>
              <Button
                icon={<CloudUploadOutlined />}
                onClick={() => navigate('/testing/portfolio')}
              >
                打开测试出口作品集
              </Button>
              <Button
                icon={<SafetyCertificateOutlined />}
                onClick={() => navigate('/testing/certificate')}
              >
                测试工程师就业证书
              </Button>
              <Button onClick={() => navigate('/exam?track=vitest')}>参加结业考试</Button>
              <Button onClick={() => navigate('/certificate?track=vitest')}>查看结业证书</Button>
            </div>
          </Card>
        )}

        {isLive && (
          <div className={styles.trackExtraGrid}>
            <Card className={styles.trackExtraCard} title="这个轨道现在能做什么">
              <div className={styles.trackBulletList}>
                <div>· 54 节前端基础：HTML、CSS、JavaScript、TypeScript、浏览器、React、React 进阶、真实 Next.js、状态管理与性能</div>
                <div>· 76 节测试专项：Vitest、Playwright、Mock、TDD、覆盖率与质量门禁</div>
                <div>· 在浏览器里写代码，服务端运行真实测试；学习进度、考试、证书与社区记录</div>
              </div>
            </Card>
            <Card className={styles.trackExtraCard} title="当前边界">
              <div className={styles.trackBulletList}>
                {boundaries.map((line) => (
                  <div key={line}>· {line}</div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {!isLive && (
          <Card className={styles.trackExtraCard} style={{ marginTop: 20 }} title="当前边界">
            <div className={styles.trackBulletList}>
              {boundaries.map((line) => (
                <div key={line}>· {line}</div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}

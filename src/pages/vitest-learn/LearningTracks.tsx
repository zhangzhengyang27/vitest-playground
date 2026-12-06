import { Progress } from 'antd';
import {
  ArrowRightOutlined,
  CodeOutlined,
  CoffeeOutlined,
  ExperimentOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { TRACK_CATALOG } from './trackCatalog';
import { tracks } from './publicData';
import { isLessonPassed } from './progress';
import type { TrackMeta } from './types';
import styles from './welcome.module.css';

const ICONS: Record<TrackMeta['icon'], React.ReactNode> = {
  experiment: <ExperimentOutlined />,
  python: <CodeOutlined />,
  java: <CoffeeOutlined />,
};

export default function LearningTracks() {
  const navigate = useNavigate();

  return (
    <section id="tracks" className={styles.trackSection}>
      <div className={styles.trackSectionHeader}>
        <h2 className={styles.trackSectionTitle}>选择一条学习轨道</h2>
        <span className={styles.trackSectionHint}>一个工作台，三种技术栈，三条就业出口</span>
      </div>

      <div className={styles.trackGrid}>
        {TRACK_CATALOG.map((track) => {
          const actualTrack = tracks.find((item) => item.key === track.key);
          const actualLessons =
            actualTrack?.chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0) ?? 0;
          const passed =
            actualTrack?.chapters.reduce(
              (sum, chapter) =>
                sum +
                chapter.lessons.filter((lesson) => isLessonPassed(chapter.key, lesson.key, track.key))
                  .length,
              0,
            ) ?? 0;
          const percent = actualLessons ? Math.round((passed / actualLessons) * 100) : 0;
          const hasLessons = actualLessons > 0;
          const isMvpComplete = hasLessons && actualLessons >= track.plannedLessons;
          const statusLabel = isMvpComplete
            ? track.key === 'vitest'
              ? '完整开放'
              : `${track.plannedLessons} 课完整轨`
            : hasLessons
              ? '试点开放'
              : '路线预览';

          return (
            <article
              key={track.key}
              className={styles.trackCard}
              style={{ borderTopColor: track.accent }}
              onClick={() => navigate(track.route)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  navigate(track.route);
                }
              }}
            >
              <div className={styles.trackCardTop}>
                <span
                  className={styles.trackIcon}
                  style={{ color: track.accent, background: `${track.accent}16` }}
                >
                  {ICONS[track.icon]}
                </span>
                <div className={styles.trackHeading}>
                  <h3 className={styles.trackTitle}>{track.shortTitle}</h3>
                  <div className={styles.trackMeta}>
                    {track.key === 'vitest'
                      ? '前端开发'
                      : track.language === 'python'
                        ? 'Python'
                        : 'Java'}{' '}
                    · {actualLessons || track.plannedLessons} 课
                  </div>
                </div>
              </div>

              <p className={styles.trackDesc}>{track.description}</p>

              <div className={styles.trackTags}>
                {track.highlights.slice(0, 2).map((highlight) => (
                  <span key={highlight} className={styles.trackTag}>
                    {highlight}
                  </span>
                ))}
              </div>

              <div className={styles.trackFoot}>
                <div className={styles.trackProgressRow}>
                  <Progress
                    percent={percent}
                    size="small"
                    showInfo={false}
                    strokeColor={track.accent}
                    className={styles.trackProgressBar}
                  />
                  <span className={styles.trackProgressText}>
                    {passed}/{actualLessons || track.plannedLessons}
                  </span>
                </div>
                <div className={styles.trackActionRow}>
                  <span
                    className={styles.trackStatus}
                    style={{ color: track.accent, background: `${track.accent}12` }}
                  >
                    {statusLabel}
                  </span>
                  <span className={styles.trackEnter}>
                    进入轨道 <ArrowRightOutlined />
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

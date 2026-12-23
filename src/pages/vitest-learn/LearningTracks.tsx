import {
  ArrowRightOutlined,
  CodeOutlined,
  CoffeeOutlined,
  ExperimentOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { TRACK_CATALOG } from './trackCatalog';
import { catalogTracks as tracks } from './catalogData';
import { isLessonPassed } from './progress';
import type { TrackMeta } from './types';
import styles from './home.module.css';

const ICONS: Record<TrackMeta['icon'], React.ReactNode> = {
  experiment: <ExperimentOutlined />,
  python: <CodeOutlined />,
  java: <CoffeeOutlined />,
};

export default function LearningTracks() {
  const navigate = useNavigate();

  return (
    <section id="tracks" className={styles.trackSection}>
      <div className={styles.sectionHeader}>
        <div>
          <span className={styles.sectionKicker}>TRACKS</span>
          <h2 className={styles.sectionTitle}>选择一条学习轨道</h2>
        </div>
        <p className={styles.sectionHint}>一个工作台，三种技术栈，三条就业出口</p>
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
              <div className={styles.trackTop}>
                <span className={styles.trackIcon} style={{ color: track.accent }}>
                  {ICONS[track.icon]}
                </span>
                <span className={styles.trackStatus}>{statusLabel}</span>
              </div>

              <h3 className={styles.trackTitle}>{track.shortTitle}</h3>
              <p className={styles.trackDesc}>{track.description}</p>

              <div className={styles.trackMetaRow}>
                <span>{actualLessons || track.plannedLessons} 节</span>
                <span className={styles.trackMetaDot} />
                <span>{track.highlights[0]}</span>
              </div>

              <div className={styles.trackProgressRow}>
                <span className={styles.progressTrack}>
                  <span style={{ width: `${percent}%`, background: track.accent }} />
                </span>
                <span className={styles.trackProgressText}>{passed}/{actualLessons || track.plannedLessons}</span>
              </div>

              <div className={styles.trackFooter}>
                <span className={styles.trackFootMeta}>已完成 {percent}%</span>
                <span className={styles.trackEnter}>
                  进入轨道 <ArrowRightOutlined />
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

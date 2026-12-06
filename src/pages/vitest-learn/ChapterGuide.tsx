import { BookOutlined, WarningOutlined } from '@ant-design/icons';
import { getChapterGuide } from './chapterGuides';
import styles from './chapter.module.css';

interface ChapterGuideCardProps {
  chapterKey: string;
}

/**
 * 章节知识地图：同一章的所有课时共享，避免把同一段讲解复制到每一节。
 * 只包含公开知识，不包含答案或隐藏测试。
 */
export default function ChapterGuideCard({ chapterKey }: ChapterGuideCardProps) {
  const guide = getChapterGuide(chapterKey);
  if (!guide) return null;

  return (
    <section className={styles.chapterGuide} aria-label="本章导读">
      <div className={styles.chapterGuideHeader}>
        <BookOutlined />
        <span>本章导读</span>
        <span className={styles.chapterGuideHint}>先看地图，再动手</span>
      </div>
      <p className={styles.chapterGuideGoal}>{guide.goal}</p>
      <div className={styles.chapterGuideGrid}>
        {guide.concepts.map((concept) => (
          <div key={concept.name} className={styles.chapterGuideConcept}>
            <strong>{concept.name}</strong>
            <span>{concept.detail}</span>
          </div>
        ))}
      </div>
      <div className={styles.chapterGuidePitfalls}>
        <WarningOutlined />
        <span>常见坑：</span>
        <ul>
          {guide.pitfalls.map((pitfall) => (
            <li key={pitfall}>{pitfall}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

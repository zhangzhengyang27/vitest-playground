import { Button, Card, Tag } from 'antd';
import {
  ArrowRightOutlined,
  CodeOutlined,
  CoffeeOutlined,
  ExperimentOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { TRACK_CATALOG } from './trackCatalog';
import { tracks } from './publicData';
import type { TrackMeta } from './types';

const ICONS: Record<TrackMeta['icon'], React.ReactNode> = {
  experiment: <ExperimentOutlined />,
  python: <CodeOutlined />,
  java: <CoffeeOutlined />,
};

export default function LearningTracks() {
  const navigate = useNavigate();

  return (
    <section style={{ margin: '0 0 32px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 24, color: '#111827' }}>学习轨道</h2>
        <span style={{ color: '#6b7280', fontSize: 13 }}>一个底座，多条就业出口</span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 16,
        }}
      >
        {TRACK_CATALOG.map((track) => {
          const actualTrack = tracks.find((item) => item.key === track.key);
          const actualLessons = actualTrack?.chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0) ?? 0;
          const hasLessons = actualLessons > 0;
          const isMvpComplete = hasLessons && actualLessons >= track.plannedLessons;
          return (
          <Card
            key={track.key}
            hoverable
            onClick={() => navigate(track.route)}
            style={{ borderTop: `3px solid ${track.accent}`, cursor: 'pointer' }}
            styles={{ body: { padding: 20 } }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: `${track.accent}14`,
                  color: track.accent,
                  fontSize: 18,
                }}
              >
                {ICONS[track.icon]}
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 16, color: '#111827' }}>{track.title}</div>
                <div style={{ fontSize: 12, color: '#9ca3af' }}>
                  {track.language === 'typescript'
                    ? 'TypeScript'
                    : track.language === 'python'
                      ? 'Python'
                      : 'Java'}{' '}
                  · {hasLessons ? `${actualLessons} 课` : `${track.plannedLessons} 课规划`}
                </div>
              </div>
            </div>

            <p style={{ minHeight: 44, margin: '0 0 14px', color: '#6b7280', lineHeight: 1.7 }}>
              {track.description}
            </p>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <Tag color={track.status === 'live' ? 'success' : isMvpComplete ? 'success' : hasLessons ? 'processing' : 'warning'}>
                {track.status === 'live' ? '可学习' : isMvpComplete ? 'MVP 开放' : hasLessons ? '试点开放' : '即将上线'}
              </Tag>
              <Button
                type="link"
                style={{ paddingInline: 0, color: track.accent }}
                onClick={(event) => {
                  event.stopPropagation();
                  navigate(track.route);
                }}
              >
                {track.status === 'live' ? '进入实验室' : isMvpComplete ? '进入 30 课' : hasLessons ? '查看试点' : '查看路线'} <ArrowRightOutlined />
              </Button>
            </div>
          </Card>
          );
        })}
      </div>
    </section>
  );
}

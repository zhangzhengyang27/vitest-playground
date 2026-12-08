/**
 * 全局学习进度总览
 * 展示整体/分章进度、成就徽章，并支持重置与导出进度。
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Input, Progress, Space, Tag, Typography, message, Alert, Segmented } from 'antd';
import {
  TrophyOutlined,
  ReloadOutlined,
  DownloadOutlined,
  StarOutlined,
  FireOutlined,
  RocketOutlined,
  CrownOutlined,
  LockOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import AppLayout from '../../components/AppLayout';
import { tracks } from './publicData';
import {
  isLessonPassed,
  clearProgress,
  computeBadges,
  currentStreak,
  levelInfo,
  loadGamification,
  weeklyProgress,
  setWeeklyGoal,
  WEEKLY_GOAL_OPTIONS,
  WEEKLY_BONUS_XP,
  type Badge,
} from './progress';
import { usePageMeta } from '../../usePageMeta';
import { generateSyncCode, restoreProgress, syncUrl, uploadProgress } from './sync';
import { useAuth } from './auth';
import type { TrackKey } from './types';
import styles from './welcome.module.css';

const { Text } = Typography;

const PROGRESS_KEY = 'vitest-playground-progress-v1';

const BADGE_ICONS: Record<Badge['icon'], typeof StarOutlined> = {
  medal: StarOutlined,
  fire: FireOutlined,
  rocket: RocketOutlined,
  crown: CrownOutlined,
  trophy: TrophyOutlined,
};

const ProgressPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [version, setVersion] = useState(0);
  const [syncCode, setSyncCode] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [activeTrackKey, setActiveTrackKey] = useState<TrackKey>(() => {
    const requested = new URLSearchParams(window.location.search).get('track');
    return tracks.some((track) => track.key === requested) ? (requested as TrackKey) : 'vitest';
  });

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('code');
    if (!code) return;
    setSyncCode(code.toUpperCase());
    setSyncing(true);
    restoreProgress(code.toUpperCase())
      .then((count) => {
        message.success(`已从同步码恢复 ${count} 条学习记录`);
        setVersion((v) => v + 1);
      })
      .catch((e) => message.error(e instanceof Error ? e.message : '同步失败'))
      .finally(() => setSyncing(false));
  }, []);

  useEffect(() => {
    const refresh = () => setVersion((v) => v + 1);
    window.addEventListener('vitest-gamification-updated', refresh);
    return () => window.removeEventListener('vitest-gamification-updated', refresh);
  }, []);

  usePageMeta(
    '学习进度 | StackGym 全栈训练场',
    '查看你在各学习轨道的整体与分章进度、成就徽章，支持进度导出与重置。',
  );

  const activeTrack = tracks.find((track) => track.key === activeTrackKey);
  const activeChapters = activeTrack?.chapters ?? [];

  const { total, passed, perChapter, badges } = useMemo(() => {
    const perChapter = activeChapters.map((c) => {
      const done = c.lessons.filter((l) => isLessonPassed(c.key, l.key, activeTrackKey)).length;
      return {
        key: c.key,
        title: c.title,
        done,
        total: c.lessons.length,
        percent: c.lessons.length ? Math.round((done / c.lessons.length) * 100) : 0,
        allDone: done === c.lessons.length && c.lessons.length > 0,
      };
    });
    const total = perChapter.reduce((s, c) => s + c.total, 0);
    const passed = perChapter.reduce((s, c) => s + c.done, 0);
    const chaptersCompleted = perChapter.filter((c) => c.allDone).length;
    const badges = computeBadges({
      chaptersTotal: activeChapters.length,
      chaptersCompleted,
      lessonsTotal: total,
      lessonsPassed: passed,
    });
    return { total, passed, perChapter, badges };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, activeTrackKey]);

  const overallPercent = total ? Math.round((passed / total) * 100) : 0;
  const weekly = useMemo(() => weeklyProgress(), [version]);
  const lessonBase = activeTrackKey === 'vitest' ? '/vitest-learn' : activeTrack?.route ?? '/testing';

  const handleReset = () => {
    clearProgress();
    setVersion((v) => v + 1);
    message.success('学习进度已重置');
  };

  const handleExport = () => {
    const raw = localStorage.getItem(PROGRESS_KEY) ?? '{}';
    const blob = new Blob([raw], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vitest-playground-progress.json';
    a.click();
    URL.revokeObjectURL(url);
    message.success('进度已导出为 JSON');
  };

  return (
    <AppLayout>
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h1 className={styles.sectionTitle}>学习进度总览</h1>
          <span className={styles.sectionHint}>
            已完成 {passed}/{total} 课时 · {overallPercent}%
          </span>
        </div>

        <Segmented
          block
          value={activeTrackKey}
          onChange={(value) => {
            const next = value as TrackKey;
            setActiveTrackKey(next);
            navigate(next === 'vitest' ? '/progress' : `/progress?track=${next}`, { replace: true });
          }}
          options={tracks.map((track) => ({
            label: `${track.shortTitle} · ${track.chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0)} 课`,
            value: track.key,
          }))}
          style={{ marginBottom: 16 }}
        />

        <div className={styles.totalProgress}>
          <Progress
            percent={overallPercent}
            strokeColor={{ '0%': '#5e6ad2', '100%': '#828fff' }}
          />
          <div style={{ marginTop: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>
              重置进度
            </Button>
            <Button icon={<DownloadOutlined />} onClick={handleExport}>
              导出进度
            </Button>
            <Button type="primary" onClick={() => navigate('/certificate')}>
              查看结业证书
            </Button>
          </div>
        </div>

        {/* XP / 连续学习 */}
        {(() => {
          const g = loadGamification();
          const lv = levelInfo(g.xp);
          const streak = currentStreak();
          return (
            <div className={styles.totalProgress} style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 13, opacity: 0.7 }}>等级</div>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>Lv.{lv.level}</div>
                </div>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <div style={{ fontSize: 13, opacity: 0.7 }}>
                    {g.xp} XP · 距离下一级还差 {lv.need - lv.into} XP
                  </div>
                  <Progress percent={lv.percent} showInfo={false} strokeColor="#5e6ad2" />
                </div>
                <div>
                  <div style={{ fontSize: 13, opacity: 0.7 }}>连续学习</div>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>
                    <FireOutlined /> {streak} 天
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* 每周学习目标 */}
        <Card
          size="small"
          title={
            <Space>
              <CalendarOutlined />
              本周学习目标
              {weekly.done && <Tag color="success">已达成</Tag>}
            </Space>
          }
          extra={
            <Segmented
              size="small"
              value={weekly.goal}
              options={WEEKLY_GOAL_OPTIONS.map((value) => ({ label: `${value} 课`, value }))}
              onChange={(value) => {
                setWeeklyGoal(Number(value));
                setVersion((v) => v + 1);
                message.success(`本周目标已设为 ${value} 个课时`);
              }}
            />
          }
          style={{ marginTop: 16 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
            <Progress
              type="circle"
              size={96}
              percent={weekly.percent}
              strokeColor={weekly.done ? '#10b981' : '#5e6ad2'}
              format={() => (
                <span style={{ fontSize: 16, fontWeight: 700 }}>
                  {weekly.completed}/{weekly.goal}
                </span>
              )}
            />
            <div className={styles.weeklyGoalBody}>
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>
                {weekly.done ? (
                  <>
                    <CheckCircleOutlined style={{ color: 'var(--success)', marginRight: 6 }} />
                    本周目标已完成
                  </>
                ) : (
                  `再完成 ${weekly.goal - weekly.completed} 个课时即可达成`
                )}
              </div>
              <div style={{ fontSize: 13, opacity: 0.7 }}>
                {weekly.bonusAwarded
                  ? `已获得本周目标奖励 +${WEEKLY_BONUS_XP} XP`
                  : `达成后额外获得 ${WEEKLY_BONUS_XP} XP；本周已完成 ${weekly.completed} 个不同课时`}
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                {weekly.days.map((day) => (
                  <div
                    key={day.key}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}
                  >
                    <span
                      title={day.key}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: '50%',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 12,
                        fontWeight: 600,
                        color: day.active ? '#fff' : 'inherit',
                        background: day.active ? 'var(--brand)' : 'rgba(148, 163, 184, 0.16)',
                        border: day.today ? '2px solid #5e6ad2' : '2px solid transparent',
                        boxSizing: 'border-box',
                      }}
                    >
                      {day.label}
                    </span>
                    <span style={{ fontSize: 11, opacity: 0.55 }}>{day.key.slice(5)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Alert
          style={{ marginTop: 16 }}
          type={user ? 'success' : 'info'}
          showIcon
          title={user ? `已登录：${user.name}` : '登录后可跨设备同步进度'}
          description={
            user
              ? '账号进度、XP、连续学习与每周目标保存在服务端，换浏览器登录即可恢复；匿名同步码仍可作为临时分享方式。'
              : '账号使用 HttpOnly 会话 Cookie 与 scrypt 密码哈希；匿名同步码则是“知道码即可读写”的临时方案。'
          }
          action={
            <Button size="small" onClick={() => navigate('/account')}>
              {user ? '账号设置' : '登录 / 注册'}
            </Button>
          }
        />

        {/* 匿名云同步 / 分享链接 */}
        <Card size="small" title="跨设备同步 / 分享进度" style={{ marginTop: 16 }}>
          <Space wrap>
            <Input
              value={syncCode}
              onChange={(e) => setSyncCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
              placeholder="6 位同步码"
              maxLength={6}
              style={{ width: 140 }}
            />
            <Button onClick={() => setSyncCode(generateSyncCode())}>生成同步码</Button>
            <Button
              type="primary"
              loading={syncing}
              disabled={syncCode.length !== 6}
              onClick={async () => {
                setSyncing(true);
                try {
                  await uploadProgress(syncCode);
                  message.success('进度已上传；在另一台设备输入同一个码即可恢复');
                } catch (e) {
                  message.error(e instanceof Error ? e.message : '上传失败');
                } finally {
                  setSyncing(false);
                }
              }}
            >
              上传本机进度
            </Button>
            <Button
              loading={syncing}
              disabled={syncCode.length !== 6}
              onClick={async () => {
                setSyncing(true);
                try {
                  const count = await restoreProgress(syncCode);
                  setVersion((v) => v + 1);
                  message.success(`已恢复 ${count} 条学习记录`);
                } catch (e) {
                  message.error(e instanceof Error ? e.message : '恢复失败');
                } finally {
                  setSyncing(false);
                }
              }}
            >
              从云端恢复
            </Button>
            <Button
              disabled={syncCode.length !== 6}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(syncUrl(syncCode));
                  message.success('分享链接已复制');
                } catch {
                  message.info(syncUrl(syncCode));
                }
              }}
            >
              复制分享链接
            </Button>
          </Space>
          <div style={{ marginTop: 8 }}>
            <Text type="secondary">
              同步码就是钥匙：知道 6 位码的人都能读写这份进度。当前为匿名 MVP，请勿存放敏感信息。
            </Text>
          </div>
        </Card>

        {/* 成就徽章 */}
        <h3 style={{ margin: '28px 0 12px' }}>成就徽章</h3>
        <div className={styles.badgeGrid}>
          {badges.map((b) => {
            const IconComp = BADGE_ICONS[b.icon];
            return (
              <div
                key={b.id}
                className={`${styles.badgeCard} ${b.ok ? styles.badgeCardEarned : styles.badgeCardLocked}`}
              >
                {b.ok && <span className={styles.badgeRibbon}>已获得</span>}
                <span className={`${styles.medal} ${b.ok ? styles.medalEarned : styles.medalLocked}`}>
                  {b.ok ? <IconComp /> : <LockOutlined />}
                </span>
                <h3 className={styles.badgeName}>{b.name}</h3>
                <p className={styles.badgeDesc}>{b.desc}</p>
                {b.ok ? (
                  <span className={styles.badgeStateOk}>✓ 已获得</span>
                ) : (
                  <div className={styles.badgeProgress}>
                    <Progress
                      percent={b.goal ? Math.round((b.current / b.goal) * 100) : 0}
                      size="small"
                      showInfo={false}
                      strokeColor="#94a3b8"
                      className={styles.badgeProgressBar}
                    />
                    <span className={styles.badgeProgressText}>{b.hint ?? `${b.current}/${b.goal}`}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 分章进度 */}
        <h3 style={{ margin: '28px 0 12px' }}>分章进度</h3>
        <div className={styles.chapterGrid}>
          {perChapter.map((c) => (
            <div
              key={c.key}
              className={styles.chapterCard}
              onClick={() => navigate(`${lessonBase}/${c.key}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(`${lessonBase}/${c.key}`);
                }
              }}
            >
              <div className={styles.chapterCardInfo}>
                <h3 className={styles.chapterTitle}>{c.title}</h3>
                <p className={styles.chapterDesc}>
                  已通关 {c.done}/{c.total}
                  {c.allDone && ' · 全部通关 🎉'}
                </p>
              </div>
              <div className={styles.chapterProgressRow}>
                <Progress
                  percent={c.percent}
                  size="small"
                  strokeColor={c.allDone ? '#10b981' : '#5e6ad2'}
                  showInfo={false}
                  className={styles.chapterProgress}
                />
                <span className={styles.chapterProgressText}>{c.percent}%</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </AppLayout>
  );
};

export default ProgressPage;

/**
 * 全局应用布局：顶部导航 + 全局进度 + 内容容器。
 * 所有页面通过该布局获得统一的品牌头部、导航和页面骨架。
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Progress, Tag, Button } from 'antd';
import {
  ThunderboltOutlined,
  HomeOutlined,
  ReadOutlined,
  BarChartOutlined,
  BulbOutlined,
  FireOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  ExperimentOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { tracks } from '../pages/vitest-learn/publicData';
import {
  currentStreak,
  isLessonPassed,
  levelInfo,
  loadGamification,
} from '../pages/vitest-learn/progress';
import { useTheme } from '../theme';
import { useAuth } from '../pages/vitest-learn/auth';
import { useCloudProgressSync } from '../pages/vitest-learn/useCloudProgress';
import styles from './appLayout.module.css';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const inChapter = location.pathname.startsWith('/vitest-learn/') || location.pathname.startsWith('/python/');
  const progressTrack = new URLSearchParams(location.search).get('track');
  const trackScopedPage = ['/progress', '/exam', '/certificate'].includes(location.pathname);
  const activeTrackKey: 'vitest' | 'python' | 'java' = location.pathname.startsWith('/python')
    ? 'python'
    : location.pathname.startsWith('/java')
      ? 'java'
      : trackScopedPage && tracks.some((track) => track.key === progressTrack)
        ? (progressTrack as 'vitest' | 'python' | 'java')
        : 'vitest';
  const activeChapters = tracks.find((track) => track.key === activeTrackKey)?.chapters ?? [];
  const { theme, toggle } = useTheme();
  const { user } = useAuth();
  useCloudProgressSync();
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    window.addEventListener('vitest-gamification-updated', bump);
    window.addEventListener('storage', bump);
    return () => {
      window.removeEventListener('vitest-gamification-updated', bump);
      window.removeEventListener('storage', bump);
    };
  }, []);

  const total = useMemo(
    () => activeChapters.reduce((sum, c) => sum + c.lessons.length, 0),
    [activeChapters],
  );
  const passed = useMemo(
    () =>
      activeChapters.reduce(
        (sum, c) => sum + c.lessons.filter((l) => isLessonPassed(c.key, l.key, activeTrackKey)).length,
        0,
      ),
    // version 用于在通关后刷新顶栏统计
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [version, activeChapters, activeTrackKey],
  );
  const percent = total ? Math.round((passed / total) * 100) : 0;
  const gamification = useMemo(() => loadGamification(), [version]);
  const level = levelInfo(gamification.xp);
  const streak = currentStreak();

  return (
    <div className={styles.layout}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <div
            className={styles.brand}
            onClick={() => navigate('/')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && navigate('/')}
          >
            <span className={styles.brandIcon}>
              <ThunderboltOutlined />
            </span>
            <span className={styles.brandName}>Vitest 实验室</span>
          </div>

          <nav className={styles.nav}>
            <span
              className={`${styles.navItem} ${
                !inChapter && location.pathname !== '/progress' ? styles.navItemActive : ''
              }`}
              onClick={() => navigate('/')}
            >
              <HomeOutlined /> 课程中心
            </span>
            <span
              className={`${styles.navItem} ${
                location.pathname === '/progress' ? styles.navItemActive : ''
              }`}
              onClick={() => navigate(activeTrackKey === 'vitest' ? '/progress' : `/progress?track=${activeTrackKey}`)}
            >
              <BarChartOutlined /> 学习进度
            </span>
            <span
              className={`${styles.navItem} ${
                location.pathname === '/certificate' ? styles.navItemActive : ''
              }`}
              onClick={() => navigate(activeTrackKey === 'vitest' ? '/certificate' : `/certificate?track=${activeTrackKey}`)}
            >
              <SafetyCertificateOutlined /> 证书
            </span>
            <span
              className={`${styles.navItem} ${
                location.pathname === '/community' ? styles.navItemActive : ''
              }`}
              onClick={() => navigate('/community')}
            >
              <TeamOutlined /> 社区
            </span>
            <span
              className={`${styles.navItem} ${
                location.pathname === '/visual-lab' ? styles.navItemActive : ''
              }`}
              onClick={() => navigate('/visual-lab')}
            >
              <ExperimentOutlined /> 视觉回归
            </span>
            {inChapter && (
              <span className={`${styles.navItem} ${styles.navItemActive}`}>
                <ReadOutlined /> 学习工作台
              </span>
            )}
          </nav>

          <div className={styles.topbarRight}>
            <Button
              type="text"
              icon={<UserOutlined />}
              onClick={() => navigate('/account')}
              title={user ? `账号：${user.name}` : '登录 / 注册'}
              style={{ maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              {user ? user.name : '登录'}
            </Button>
            <Button
              type="text"
              icon={<BulbOutlined />}
              onClick={toggle}
              title={theme === 'dark' ? '切换到亮色主题' : '切换到暗色主题'}
            />
            <Tag className={styles.progressTag}>已完成 {passed}/{total} 课时</Tag>
            <Tag className={styles.streakTag} icon={<FireOutlined />}>
              连学 {streak} 天
            </Tag>
            <Tag className={styles.xpTag} color="blue">
              Lv.{level.level} · {gamification.xp} XP
            </Tag>
            <Progress
              percent={percent}
              size="small"
              className={styles.progressBar}
              strokeColor="#2563eb"
            />
          </div>
        </div>
      </header>

      <main className={styles.content}>{children}</main>
    </div>
  );
};

export default AppLayout;

/**
 * 全局应用布局：桌面端固定侧边栏 + 顶部状态条 + 内容工作区。
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Progress } from 'antd';
import {
  AppstoreOutlined,
  AuditOutlined,
  BarChartOutlined,
  CloudSyncOutlined,
  CodeOutlined,
  CoffeeOutlined,
  ExperimentOutlined,
  FireOutlined,
  FolderOpenOutlined,
  GlobalOutlined,
  ReadOutlined,
  RightOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { tracks } from '../pages/vitest-learn/publicData';
import { TRACK_CATALOG } from '../pages/vitest-learn/trackCatalog';
import {
  currentStreak,
  isLessonPassed,
  levelInfo,
  loadGamification,
} from '../pages/vitest-learn/progress';
import { useAuth } from '../pages/vitest-learn/auth';
import { useCloudProgressSync } from '../pages/vitest-learn/useCloudProgress';
import { BRAND_FULL_NAME, BRAND_NAME, BRAND_NAME_CN } from '../brand';
import CommandPalette from './CommandPalette';
import styles from './appLayout.module.css';

const TRACK_ICONS = {
  experiment: <ExperimentOutlined />,
  python: <CodeOutlined />,
  java: <CoffeeOutlined />,
};

const PAGE_LABELS: Array<[string, string]> = [
  ['/testing/project', '测试出口项目'],
  ['/testing/portfolio', '测试作品集'],
  ['/testing/certificate', '测试工程师证书'],
  ['/testing/path', '测试工程师路径'],
  ['/testing', '前端开发实验室'],
  ['/frontend/project', '前端应用 Capstone'],
  ['/foundation', '前端共同基础'],
  ['/python/projects', 'Python 项目实战'],
  ['/python/project/certificate', 'Python 项目证书'],
  ['/python/project/', 'Python 项目'],
  ['/python/project', 'Python Capstone'],
  ['/python', 'Python 全栈实验室'],
  ['/java/project/certificate', 'Java 项目证书'],
  ['/java/project', 'Java Capstone'],
  ['/java', 'Java 全栈实验室'],
  ['/vitest-learn', '前端开发工作台'],
  ['/portfolio', '就业作品集'],
  ['/interview', '模拟面试'],
  ['/admin/metrics', '内测数据'],
  ['/admin/reviews', '项目审查'],
  ['/progress', '学习进度'],
  ['/certificate', '证书与认证'],
  ['/completion-certificate', '完课证书'],
  ['/exam', '结业考试'],
  ['/community', '学习社区'],
  ['/visual-lab', '视觉回归实验室'],
  ['/account', '账号与云同步'],
  ['/privacy', '隐私政策'],
  ['/terms', '用户协议'],
  ['/about', '关于 StackGym'],
];

function pageLabel(pathname: string) {
  return PAGE_LABELS.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? '课程中心';
}

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const progressTrack = searchParams.get('track');
  const progressBank = searchParams.get('bank');
  const trackScopedPage = ['/progress', '/exam', '/certificate', '/completion-certificate'].includes(
    location.pathname,
  );
  const activeTrackKey: 'vitest' | 'python' | 'java' = location.pathname.startsWith('/python')
    ? 'python'
    : location.pathname.startsWith('/java')
      ? 'java'
      : trackScopedPage && tracks.some((track) => track.key === progressTrack)
        ? (progressTrack as 'vitest' | 'python' | 'java')
        : 'vitest';
  const activeChapters = tracks.find((track) => track.key === activeTrackKey)?.chapters ?? [];
  const activeTrackMeta = TRACK_CATALOG.find((track) => track.key === activeTrackKey) ?? TRACK_CATALOG[0];
  // /testing 是前端总轨道；测试出口页与测试专项考试只统计 76 节测试专项。
  const testingScope =
    location.pathname.startsWith('/testing/') ||
    (location.pathname === '/exam' && progressTrack === 'vitest' && progressBank === 'vitest');
  const contextChapters = useMemo(
    () => (testingScope ? activeChapters.filter((chapter) => chapter.category === 'testing') : activeChapters),
    [activeChapters, testingScope],
  );
  const contextLabel = testingScope ? '测试专项' : activeTrackMeta.shortTitle;
  const { user } = useAuth();
  useCloudProgressSync();
  const [version, setVersion] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')) return;
      const target = event.target as HTMLElement | null;
      // 输入框、文本域、可编辑区和 Monaco 自己有 Ctrl+K 和弦快捷键，不抢。
      const typing =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
          Boolean(target.closest('.monaco-editor')));
      if (typing) return;
      event.preventDefault();
      setPaletteOpen((open) => !open);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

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
    () => contextChapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0),
    [contextChapters],
  );
  const passed = useMemo(
    () =>
      contextChapters.reduce(
        (sum, chapter) =>
          sum + chapter.lessons.filter((lesson) => isLessonPassed(chapter.key, lesson.key, activeTrackKey)).length,
        0,
      ),
    // version 用于在通关后刷新侧边栏与顶部统计
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [version, contextChapters, activeTrackKey],
  );
  const percent = total ? Math.round((passed / total) * 100) : 0;
  const gamification = useMemo(() => loadGamification(), [version]);
  const level = levelInfo(gamification.xp);
  const streak = currentStreak();

  const trackStats = useMemo(
    () =>
      TRACK_CATALOG.map((track) => {
        const chapters = tracks.find((item) => item.key === track.key)?.chapters ?? [];
        const lessonTotal = chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0);
        const lessonPassed = chapters.reduce(
          (sum, chapter) =>
            sum + chapter.lessons.filter((lesson) => isLessonPassed(chapter.key, lesson.key, track.key)).length,
          0,
        );
        return { ...track, lessonTotal, lessonPassed };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [version],
  );

  const page = pageLabel(location.pathname);
  const shortcutLabel = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
  const courseActive =
    location.pathname === '/' ||
    (location.pathname.startsWith('/testing') && location.pathname !== '/testing/certificate') ||
    (location.pathname.startsWith('/python') && location.pathname !== '/python/project/certificate') ||
    (location.pathname.startsWith('/java') && location.pathname !== '/java/project/certificate') ||
    location.pathname.startsWith('/vitest-learn');
  const certificateActive =
    location.pathname === '/exam' ||
    location.pathname === '/certificate' ||
    location.pathname === '/completion-certificate' ||
    location.pathname === '/testing/certificate' ||
    location.pathname === '/python/project/certificate' ||
    location.pathname === '/java/project/certificate';

  const primaryNav = [
    {
      key: 'courses',
      label: '课程中心',
      icon: <AppstoreOutlined />,
      active: courseActive,
      onClick: () => navigate('/'),
    },
    {
      key: 'foundation',
      label: '前端共同基础',
      icon: <GlobalOutlined />,
      active: location.pathname === '/foundation',
      onClick: () => navigate('/foundation'),
    },
    {
      key: 'progress',
      label: '学习进度',
      icon: <BarChartOutlined />,
      active: location.pathname === '/progress',
      onClick: () => navigate(activeTrackKey === 'vitest' ? '/progress' : `/progress?track=${activeTrackKey}`),
    },
    {
      key: 'interview',
      label: '模拟面试',
      icon: <ReadOutlined />,
      active: location.pathname === '/interview',
      onClick: () => navigate('/interview'),
    },
    ...(user
      ? [{
          key: 'portfolio',
          label: '就业作品集',
          icon: <FolderOpenOutlined />,
          active: location.pathname === '/portfolio',
          onClick: () => navigate('/portfolio'),
        }]
      : []),
  ];

  const resourceNav = [
    {
      key: 'certificate',
      label: '证书与认证',
      icon: <SafetyCertificateOutlined />,
      active: certificateActive,
      onClick: () => navigate(activeTrackKey === 'vitest' ? '/certificate' : `/certificate?track=${activeTrackKey}`),
    },
    {
      key: 'community',
      label: '学习社区',
      icon: <TeamOutlined />,
      active: location.pathname === '/community',
      onClick: () => navigate('/community'),
    },
    {
      key: 'visual',
      label: '视觉回归',
      icon: <ExperimentOutlined />,
      active: location.pathname === '/visual-lab',
      onClick: () => navigate('/visual-lab'),
    },
  ];

  const adminNav = user?.isAdmin
    ? [
        {
          key: 'reviews',
          label: '项目审查',
          icon: <AuditOutlined />,
          active: location.pathname === '/admin/reviews',
          onClick: () => navigate('/admin/reviews'),
        },
        {
          key: 'metrics',
          label: '内测数据',
          icon: <BarChartOutlined />,
          active: location.pathname === '/admin/metrics',
          onClick: () => navigate('/admin/metrics'),
        },
      ]
    : [];

  const navGroups = [
    { key: 'workspace', label: '工作台', items: primaryNav },
    { key: 'resources', label: '资源', items: resourceNav },
    ...(adminNav.length ? [{ key: 'admin', label: '管理', items: adminNav }] : []),
  ];

  const renderNavGroup = (group: (typeof navGroups)[number]) => (
    <div key={group.key} className={styles.sideSection}>
      <div className={styles.sideLabel}>{group.label}</div>
      <nav className={styles.nav}>
        {group.items.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`${styles.navItem} ${item.active ? styles.navItemActive : ''}`}
            onClick={item.onClick}
            aria-current={item.active ? 'page' : undefined}
          >
            <span className={styles.navIcon}>{item.icon}</span>
            <span>{item.label}</span>
            {item.active && <span className={styles.navDot} />}
          </button>
        ))}
      </nav>
    </div>
  );

  return (
    <div className={styles.layout}>
      <a className={styles.skipLink} href="#main-content">
        跳到主要内容
      </a>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <aside id="app-sidebar" className={styles.sidebar} aria-label="主导航">
        <div
          className={styles.brand}
          onClick={() => navigate('/')}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              navigate('/');
            }
          }}
        >
          <span className={styles.brandMark}>
            <CodeOutlined />
          </span>
          <span className={styles.brandText}>
            <span className={styles.brandName}>{BRAND_NAME}</span>
            <span className={styles.brandSub}>{BRAND_NAME_CN}</span>
          </span>
          <span className={styles.brandVersion}>v1.0</span>
        </div>

        <div className={styles.sidebarScroll}>
          {renderNavGroup(navGroups[0])}

          <div className={styles.sideSection}>
            <div className={styles.sideLabel}>学习轨道</div>
            <div className={styles.trackList}>
              {trackStats.map((track) => {
                const active = activeTrackKey === track.key;
                return (
                  <button
                    key={track.key}
                    type="button"
                    className={`${styles.trackItem} ${active ? styles.trackItemActive : ''}`}
                    onClick={() => navigate(track.route)}
                  >
                    <span
                      className={styles.trackIcon}
                      style={{ color: track.accent, background: `${track.accent}18` }}
                    >
                      {TRACK_ICONS[track.icon]}
                    </span>
                    <span className={styles.trackInfo}>
                      <strong>{track.shortTitle}</strong>
                      <small>
                        {track.lessonPassed}/{track.lessonTotal} 课
                      </small>
                    </span>
                    <span className={styles.trackAccent} style={{ background: track.accent }} />
                  </button>
                );
              })}
            </div>
          </div>

          {navGroups.slice(1).map(renderNavGroup)}

          <div className={styles.sideNote}>
            <CloudSyncOutlined />
            <span>进度与 XP 在登录后自动同步</span>
          </div>
        </div>

        <button
          type="button"
          className={`${styles.accountCard} ${
            location.pathname === '/account' ? styles.accountCardActive : ''
          }`}
          onClick={() => navigate('/account')}
        >
          <span className={styles.avatar}>{user ? user.name.slice(0, 1).toUpperCase() : <UserOutlined />}</span>
          <span className={styles.accountInfo}>
            <strong>{user ? user.name : '本机访客'}</strong>
            <small>{user ? '账号数据已同步' : '登录后跨设备继续'}</small>
          </span>
          <RightOutlined className={styles.accountArrow} />
        </button>
      </aside>

      <div className={styles.main}>
        <header className={styles.contextbar}>
          <div className={styles.breadcrumb}>
            <span className={styles.breadcrumbBrand}>{BRAND_NAME}</span>
            <RightOutlined />
            <span className={styles.breadcrumbCurrent}>{page}</span>
          </div>

          <button
            type="button"
            className={styles.contextSearch}
            onClick={() => setPaletteOpen(true)}
            aria-label="搜索课程、章节、课时"
            aria-keyshortcuts="Control+K Meta+K"
          >
            <SearchOutlined />
            <span className={styles.contextSearchText}>搜索课程、章节、课时</span>
            <kbd className={styles.contextKbd}>{shortcutLabel}</kbd>
          </button>

          <div className={styles.contextStats}>
            <div className={styles.trackProgress}>
              <span className={styles.trackProgressLabel}>
                {contextLabel} {passed}/{total}
              </span>
              <Progress
                percent={percent}
                size="small"
                showInfo={false}
                strokeColor={activeTrackMeta.accent}
                className={styles.progressBar}
              />
            </div>
            <span className={styles.streak}>
              <FireOutlined /> 连学 {streak} 天
            </span>
            <span className={styles.xpTag}>
              Lv.{level.level} · {gamification.xp} XP
            </span>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className={styles.content}>
          {children}
        </main>

        <footer className={styles.footer}>
          <span>
            © {new Date().getFullYear()} {BRAND_FULL_NAME}
          </span>
          <nav className={styles.footerLinks} aria-label="站点信息">
            <button type="button" onClick={() => navigate('/about')}>
              关于 StackGym
            </button>
            <button type="button" onClick={() => navigate('/privacy')}>
              隐私政策
            </button>
            <button type="button" onClick={() => navigate('/terms')}>
              用户协议
            </button>
            <a href="https://github.com/zhangzhengyang27/vitest-playground/issues" target="_blank" rel="noreferrer">
              反馈问题
            </a>
          </nav>
        </footer>
      </div>
    </div>
  );
};

export default AppLayout;

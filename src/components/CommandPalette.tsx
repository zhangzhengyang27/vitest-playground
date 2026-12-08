/**
 * 命令面板：⌘K / Ctrl+K 搜索页面、轨道、章节与课时。
 * 只做导航，不复制课程内容。
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from 'antd';
import {
  AppstoreOutlined,
  ArrowRightOutlined,
  BookOutlined,
  CodeOutlined,
  CoffeeOutlined,
  ExperimentOutlined,
  FileTextOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { tracks } from '../pages/vitest-learn/publicData';
import { TRACK_CATALOG } from '../pages/vitest-learn/trackCatalog';
import styles from './commandPalette.module.css';

type CommandKind = 'page' | 'track' | 'chapter' | 'lesson';

interface CommandItem {
  id: string;
  kind: CommandKind;
  title: string;
  meta: string;
  path: string;
  icon: React.ReactNode;
  keywords?: string;
}

const TRACK_ICONS: Record<string, React.ReactNode> = {
  experiment: <ExperimentOutlined />,
  python: <CodeOutlined />,
  java: <CoffeeOutlined />,
};

const PAGE_ITEMS: CommandItem[] = [
  { id: 'page-home', kind: 'page', title: '课程中心', meta: '全部轨道与章节', path: '/', icon: <AppstoreOutlined /> },
  { id: 'page-path', kind: 'page', title: '测试工程师路径', meta: '6 阶段学习路线', path: '/testing/path', icon: <BookOutlined /> },
  { id: 'page-progress', kind: 'page', title: '学习进度', meta: '通关记录与周目标', path: '/progress', icon: <AppstoreOutlined /> },
  { id: 'page-interview', kind: 'page', title: '模拟面试', meta: '40 道题库与自评', path: '/interview', icon: <FileTextOutlined /> },
  { id: 'page-portfolio', kind: 'page', title: '就业作品集', meta: '项目、证书与简历', path: '/portfolio', icon: <BookOutlined /> },
  { id: 'page-certificate', kind: 'page', title: '证书与认证', meta: '结业与就业证书', path: '/certificate', icon: <BookOutlined /> },
  { id: 'page-community', kind: 'page', title: '学习社区', meta: '讨论与学习记录', path: '/community', icon: <FileTextOutlined /> },
  { id: 'page-visual', kind: 'page', title: '视觉回归实验室', meta: '截图对比与检查', path: '/visual-lab', icon: <ExperimentOutlined /> },
];

const TRACK_ITEMS: CommandItem[] = TRACK_CATALOG.map((track) => ({
  id: `track-${track.key}`,
  kind: 'track',
  title: track.title,
  meta: `${track.plannedLessons} 节 · ${track.highlights[0]}`,
  path: track.route,
  icon: TRACK_ICONS[track.icon] ?? <ExperimentOutlined />,
  keywords: track.shortTitle,
}));

const CURRICULUM_ITEMS: CommandItem[] = tracks.flatMap((track) =>
  track.chapters.flatMap((chapter) => {
    const chapterPath =
      track.key === 'vitest'
        ? `/vitest-learn/${chapter.key}`
        : `/${track.key}/${chapter.key}`;
    const chapterItem: CommandItem = {
      id: `chapter-${track.key}-${chapter.key}`,
      kind: 'chapter',
      title: chapter.title,
      meta: `${track.title} · ${chapter.lessons.length} 课`,
      path: chapterPath,
      icon: <BookOutlined />,
      keywords: chapter.description,
    };
    const lessonItems: CommandItem[] = chapter.lessons.map((lesson) => ({
      id: `lesson-${track.key}-${chapter.key}-${lesson.key}`,
      kind: 'lesson',
      title: lesson.title,
      meta: `${chapter.title} · ${track.shortTitle}`,
      path: `${chapterPath}/${lesson.key}`,
      icon: <FileTextOutlined />,
      keywords: lesson.description,
    }));
    return [chapterItem, ...lessonItems];
  }),
);

const ALL_ITEMS = [...PAGE_ITEMS, ...TRACK_ITEMS, ...CURRICULUM_ITEMS];

function scoreItem(item: CommandItem, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const title = item.title.toLowerCase();
  const meta = item.meta.toLowerCase();
  const keywords = (item.keywords ?? '').toLowerCase();
  if (title === q) return 100;
  if (title.startsWith(q)) return 80;
  if (title.includes(q)) return 60;
  if (meta.includes(q)) return 35;
  if (keywords.includes(q)) return 20;
  return -1;
}

const KIND_LABEL: Record<CommandKind, string> = {
  page: '页面',
  track: '学习轨道',
  chapter: '章节',
  lesson: '课时',
};

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  const results = useMemo(() => {
    if (!query.trim()) {
      return [...PAGE_ITEMS.slice(0, 5), ...TRACK_ITEMS].slice(0, 8);
    }
    return ALL_ITEMS.map((item) => ({ item, score: scoreItem(item, query) }))
      .filter(({ score }) => score >= 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map(({ item }) => item);
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const choose = (item: CommandItem) => {
    onClose();
    navigate(item.path);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => (results.length ? (index + 1) % results.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => (results.length ? (index - 1 + results.length) % results.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = results[activeIndex];
      if (target) choose(target);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      closable={false}
      width={640}
      style={{ top: 112 }}
      styles={{
        container: {
          padding: 0,
          overflow: 'hidden',
          background: '#191a1b',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 12,
          boxShadow: '0 24px 64px rgba(8, 9, 10, 0.28), 0 2px 8px rgba(8, 9, 10, 0.12)',
        },
        body: { padding: 0 },
        mask: { background: 'rgba(8, 9, 10, 0.52)', backdropFilter: 'blur(8px)' },
      }}
      className={styles.modal}
      destroyOnHidden
    >
      <div className={styles.panel} role="dialog" aria-label="全局搜索">
        <div className={styles.searchRow}>
          <SearchOutlined className={styles.searchIcon} />
          <input
            ref={inputRef}
            className={styles.input}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="搜索课程、章节、课时…"
            aria-label="搜索课程、章节、课时"
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-controls="command-palette-results"
            aria-autocomplete="list"
            aria-activedescendant={
              results[activeIndex] ? `command-option-${results[activeIndex].id}` : undefined
            }
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className={styles.esc}>ESC</kbd>
        </div>

        <div className={styles.results} id="command-palette-results" role="listbox" aria-label="搜索结果">
          {results.length === 0 ? (
            <div className={styles.empty}>
              <span>没有匹配结果</span>
              <small>试试「React」「FastAPI」「Spring」或章节编号</small>
            </div>
          ) : (
            results.map((item, index) => (
              <button
                key={item.id}
                type="button"
                id={`command-option-${item.id}`}
                role="option"
                aria-selected={index === activeIndex}
                className={`${styles.result} ${index === activeIndex ? styles.resultActive : ''}`}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(item)}
              >
                <span className={styles.resultIcon}>{item.icon}</span>
                <span className={styles.resultMain}>
                  <span className={styles.resultTitle}>{item.title}</span>
                  <span className={styles.resultMeta}>{item.meta}</span>
                </span>
                <span className={styles.resultKind}>{KIND_LABEL[item.kind]}</span>
                <ArrowRightOutlined className={styles.resultArrow} />
              </button>
            ))
          )}
        </div>

        <div className={styles.footer}>
          <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
          <span><kbd>↵</kbd> 打开</span>
          <span className={styles.footerBrand}>StackGym Command</span>
        </div>
      </div>
    </Modal>
  );
};

export default CommandPalette;

/**
 * 学习进度持久化（localStorage）
 * 个人学习场景：记住学到哪一节、哪些课时已跑通、上次写的代码。
 */

import type { TrackKey } from './types';

const KEY = 'vitest-playground-progress-v1';

export interface LessonProgress {
  code?: string;
  status?: 'idle' | 'passed';
  lastRunAt?: number;
}

export type ProgressMap = Record<string, LessonProgress>;

const lessonId = (chapterKey: string, lessonKey: string, trackKey: TrackKey = 'vitest') =>
  `${trackKey}:${chapterKey}:${lessonKey}`;

/** 兼容旧版 `chapter:lesson` key：读一次就迁移成 `vitest:chapter:lesson`。 */
function migrateProgressMap(map: ProgressMap): { map: ProgressMap; changed: boolean } {
  let changed = false;
  const next: ProgressMap = {};
  for (const [key, value] of Object.entries(map)) {
    if (key.split(':').length === 2) {
      next[`vitest:${key}`] = value;
      changed = true;
    } else {
      next[key] = value;
    }
  }
  return { map: next, changed };
}

export function loadProgress(): ProgressMap {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || '{}') as ProgressMap;
    const { map, changed } = migrateProgressMap(parsed);
    if (changed) localStorage.setItem(KEY, JSON.stringify(map));
    return map;
  } catch {
    return {};
  }
}

export function saveProgress(map: ProgressMap): void {
  localStorage.setItem(KEY, JSON.stringify(map));
}

export function getLessonProgress(
  chapterKey: string,
  lessonKey: string,
  trackKey: TrackKey = 'vitest',
): LessonProgress {
  return loadProgress()[lessonId(chapterKey, lessonKey, trackKey)] ?? {};
}

export function setLessonProgress(
  chapterKey: string,
  lessonKey: string,
  patch: Partial<LessonProgress>,
  trackKey: TrackKey = 'vitest',
): void {
  const map = loadProgress();
  const id = lessonId(chapterKey, lessonKey, trackKey);
  map[id] = { ...map[id], ...patch };
  saveProgress(map);
  // 只在状态变化时通知顶栏；代码输入不触发全局重渲染
  if (patch.status && typeof window !== 'undefined') {
    window.dispatchEvent(new Event('vitest-gamification-updated'));
  }
}

export function isLessonPassed(
  chapterKey: string,
  lessonKey: string,
  trackKey: TrackKey = 'vitest',
): boolean {
  return getLessonProgress(chapterKey, lessonKey, trackKey).status === 'passed';
}

export function clearProgress(): void {
  localStorage.removeItem(KEY);
  localStorage.removeItem(GAMIFICATION_KEY);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('vitest-gamification-updated'));
  }
}

/** 游戏化数据：XP、连续学习天数、已发过 XP 的课时（防重复刷分） */
const GAMIFICATION_KEY = 'vitest-playground-gamification-v1';

export interface Gamification {
  xp: number;
  streak: number;
  lastActiveDate: string;
  activeDays: string[];
  awarded: string[];
}

const EMPTY_GAMIFICATION: Gamification = {
  xp: 0,
  streak: 0,
  lastActiveDate: '',
  activeDays: [],
  awarded: [],
};

export function todayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadGamification(): Gamification {
  try {
    const raw = JSON.parse(localStorage.getItem(GAMIFICATION_KEY) || '{}') as Partial<Gamification>;
    const awarded = Array.isArray(raw.awarded)
      ? raw.awarded.slice(-500).map((id) => (id.split(':').length === 2 ? `vitest:${id}` : id))
      : [];
    return {
      xp: Number.isFinite(raw.xp) ? Number(raw.xp) : 0,
      streak: Number.isFinite(raw.streak) ? Number(raw.streak) : 0,
      lastActiveDate: typeof raw.lastActiveDate === 'string' ? raw.lastActiveDate : '',
      activeDays: Array.isArray(raw.activeDays) ? raw.activeDays.slice(-90) : [],
      awarded,
    };
  } catch {
    return { ...EMPTY_GAMIFICATION };
  }
}

function saveGamification(g: Gamification): void {
  localStorage.setItem(GAMIFICATION_KEY, JSON.stringify(g));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('vitest-gamification-updated'));
  }
}

function dayDiff(a: string, b: string): number {
  if (!a || !b) return Number.POSITIVE_INFINITY;
  const pa = new Date(`${a}T00:00:00`);
  const pb = new Date(`${b}T00:00:00`);
  return Math.round((pb.getTime() - pa.getTime()) / 86_400_000);
}

/** 记录今天活跃；返回最新连续天数。同一天多次调用不会重复加天。 */
export function touchDailyActivity(date = new Date()): Gamification {
  const g = loadGamification();
  const today = todayKey(date);
  if (g.lastActiveDate === today) return g;
  const diff = dayDiff(g.lastActiveDate, today);
  g.streak = diff === 1 ? g.streak + 1 : 1;
  g.lastActiveDate = today;
  if (!g.activeDays.includes(today)) g.activeDays = [...g.activeDays, today].slice(-90);
  saveGamification(g);
  return g;
}

/** 首次通关某课时发 XP；重复通关不重复发。 */
export function awardLessonXp(
  chapterKey: string,
  lessonKey: string,
  xp = 20,
  date = new Date(),
  trackKey: TrackKey = 'vitest',
): { awarded: boolean; totalXp: number; streak: number } {
  const g = touchDailyActivity(date);
  const id = lessonId(chapterKey, lessonKey, trackKey);
  if (g.awarded.includes(id)) {
    return { awarded: false, totalXp: g.xp, streak: g.streak };
  }
  g.awarded = [...g.awarded, id];
  g.xp += xp;
  saveGamification(g);
  return { awarded: true, totalXp: g.xp, streak: g.streak };
}

export interface LevelInfo {
  level: number;
  /** 当前等级内已获得 XP */
  into: number;
  /** 升到下一级需要的 XP */
  need: number;
  percent: number;
}

/** 简单等级曲线：每级所需 XP = 100 + (level-1)*50 */
export function levelInfo(totalXp: number): LevelInfo {
  let level = 1;
  let remaining = Math.max(0, totalXp);
  let need = 100;
  while (remaining >= need) {
    remaining -= need;
    level += 1;
    need = 100 + (level - 1) * 50;
  }
  return {
    level,
    into: remaining,
    need,
    percent: Math.round((remaining / need) * 100),
  };
}

export function currentStreak(date = new Date()): number {
  const g = loadGamification();
  const diff = dayDiff(g.lastActiveDate, todayKey(date));
  return diff === 0 || diff === 1 ? g.streak : 0;
}

/** 成就徽章定义与进度（纯数据 + 纯计算，供进度页渲染与单测使用） */
export interface Badge {
  id: 'first' | 'ten' | 'half' | 'chapter' | 'master';
  name: string;
  desc: string;
  icon: 'medal' | 'fire' | 'rocket' | 'crown' | 'trophy';
  goal: number;
  current: number;
  /** 覆盖默认 current/goal 展示的文本（如整章攻克显示「已通关 x/16 章」） */
  hint?: string;
  ok: boolean;
}

export interface BadgeContext {
  chaptersTotal: number;
  chaptersCompleted: number;
  lessonsTotal: number;
  lessonsPassed: number;
}

export function computeBadges(ctx: BadgeContext): Badge[] {
  const { chaptersTotal, chaptersCompleted, lessonsTotal, lessonsPassed } = ctx;
  const halfGoal = Math.ceil(lessonsTotal / 2);
  const defs: Array<Omit<Badge, 'ok'> & { goal: number; current: number }> = [
    { id: 'first', name: '初次通关', desc: '完成首个课时', icon: 'medal', goal: 1, current: Math.min(lessonsPassed, 1) },
    { id: 'ten', name: '小有成效', desc: '完成 10 个课时', icon: 'fire', goal: 10, current: Math.min(lessonsPassed, 10) },
    { id: 'half', name: '渐入佳境', desc: '完成过半课时', icon: 'rocket', goal: halfGoal, current: Math.min(lessonsPassed, halfGoal) },
    // 「任意一章」语义：有任一章完整通关即解锁；进度展示用 hint 呈现章级明细
    { id: 'chapter', name: '整章攻克', desc: '完整通关任意一章', icon: 'crown', goal: 1, current: Math.min(chaptersCompleted, 1), hint: `已通关 ${chaptersCompleted}/${chaptersTotal} 章` },
    { id: 'master', name: '测试大师', desc: '通关全部课时', icon: 'trophy', goal: lessonsTotal, current: Math.min(lessonsPassed, lessonsTotal) },
  ];
  return defs.map((d) => {
    // 零课时总数时过半/大师没有意义，保持未解锁（与原判定等价）
    const meaningless = (d.id === 'half' || d.id === 'master') && lessonsTotal === 0;
    return { ...d, ok: !meaningless && d.current >= d.goal };
  });
}

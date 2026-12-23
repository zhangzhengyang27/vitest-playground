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

/**
 * 内存副本：编辑器每次按键都会更新进度，之前每次都 parse + stringify 整份课程代码
 * （全课程初始代码约 118KB），到后期会明显拖慢输入。
 * 这里读一次缓存，写回 localStorage 合并成 250ms 防抖；关页面前 flush。
 */
let progressCache: ProgressMap | null = null;
let flushTimer: ReturnType<typeof setTimeout> | null = null;
const FLUSH_DELAY_MS = 250;

function readProgressFromStorage(): ProgressMap {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || '{}') as ProgressMap;
    const { map, changed } = migrateProgressMap(parsed);
    if (changed) localStorage.setItem(KEY, JSON.stringify(map));
    return map;
  } catch {
    return {};
  }
}

export function loadProgress(): ProgressMap {
  if (!progressCache) progressCache = readProgressFromStorage();
  return progressCache;
}

function cancelFlush(): void {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
}

function writeProgressToStorage(map: ProgressMap): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    // 配额不足时保留内存副本，不阻塞编辑
  }
}

export function saveProgress(map: ProgressMap): void {
  progressCache = map;
  if (typeof window === 'undefined') return;
  cancelFlush();
  flushTimer = setTimeout(() => {
    flushTimer = null;
    if (progressCache) writeProgressToStorage(progressCache);
  }, FLUSH_DELAY_MS);
}

/** 立即落盘：页面关闭前与测试里使用 */
export function flushProgress(): void {
  cancelFlush();
  if (progressCache) writeProgressToStorage(progressCache);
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
  cancelFlush();
  progressCache = null;
  localStorage.removeItem(KEY);
  localStorage.removeItem(GAMIFICATION_KEY);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('vitest-gamification-updated'));
  }
}

if (typeof window !== 'undefined') {
  // 其它标签页改了进度时丢弃本页缓存，保持多标签页一致
  window.addEventListener('storage', (event) => {
    if (event.key === KEY) progressCache = null;
  });
  // 关闭/切走页面前把防抖中的进度落盘
  window.addEventListener('pagehide', flushProgress);
}

/** 游戏化数据：XP、连续学习天数、已发过 XP 的课时（防重复刷分） */
const GAMIFICATION_KEY = 'vitest-playground-gamification-v1';

export const WEEKLY_GOAL_OPTIONS = [3, 5, 7] as const;
export type WeeklyGoal = (typeof WEEKLY_GOAL_OPTIONS)[number];
export const DEFAULT_WEEKLY_GOAL: WeeklyGoal = 5;
export const WEEKLY_BONUS_XP = 50;

export interface Gamification {
  xp: number;
  streak: number;
  lastActiveDate: string;
  activeDays: string[];
  awarded: string[];
  /** 用户偏好的每周目标，跨周保留 */
  weeklyGoal: WeeklyGoal;
  /** 每周目标最后修改时间；多设备合并时以较新的修改为准 */
  weeklyGoalUpdatedAt: number;
  /** 当前周的周一日期（YYYY-MM-DD） */
  weekKey: string;
  /** 本周已完成的唯一课时 id */
  weekLessons: string[];
  /** 本周目标奖励是否已发放 */
  weeklyGoalAwarded: boolean;
}

const EMPTY_GAMIFICATION: Gamification = {
  xp: 0,
  streak: 0,
  lastActiveDate: '',
  activeDays: [],
  awarded: [],
  weeklyGoal: DEFAULT_WEEKLY_GOAL,
  weeklyGoalUpdatedAt: 0,
  weekKey: '',
  weekLessons: [],
  weeklyGoalAwarded: false,
};

export function todayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 当前周的周一（本地时区）；用于周目标与跨周重置。 */
export function weekStartKey(date = new Date()): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return todayKey(d);
}

function normalizeWeeklyGoal(value: unknown): WeeklyGoal {
  return WEEKLY_GOAL_OPTIONS.includes(value as WeeklyGoal) ? (value as WeeklyGoal) : DEFAULT_WEEKLY_GOAL;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function stringList(value: unknown, limit: number): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string').slice(-limit);
}

/** 把本地/服务端快照规范化；跨周数据自动归零，旧版 `chapter:lesson` id 自动迁移。 */
export function normalizeGamification(input: unknown, date = new Date()): Gamification {
  const raw = isPlainRecord(input) ? input : EMPTY_GAMIFICATION;
  const awarded = stringList(raw.awarded, 500).map((id) =>
    id.split(':').length === 2 ? `vitest:${id}` : id,
  );
  const weekKey = weekStartKey(date);
  const sameWeek = raw.weekKey === weekKey;
  const weekLessons = sameWeek ? stringList(raw.weekLessons, 100) : [];
  return {
    xp: Number.isFinite(raw.xp) ? Math.max(0, Number(raw.xp)) : 0,
    streak: Number.isFinite(raw.streak) ? Math.max(0, Number(raw.streak)) : 0,
    lastActiveDate: typeof raw.lastActiveDate === 'string' ? raw.lastActiveDate : '',
    activeDays: stringList(raw.activeDays, 90),
    awarded,
    weeklyGoal: normalizeWeeklyGoal(raw.weeklyGoal),
    weeklyGoalUpdatedAt: Number.isFinite(raw.weeklyGoalUpdatedAt)
      ? Math.max(0, Number(raw.weeklyGoalUpdatedAt))
      : 0,
    weekKey,
    weekLessons,
    weeklyGoalAwarded: sameWeek && raw.weeklyGoalAwarded === true,
  };
}

export function loadGamification(): Gamification {
  try {
    return normalizeGamification(JSON.parse(localStorage.getItem(GAMIFICATION_KEY) || '{}'));
  } catch {
    return normalizeGamification(null);
  }
}

export function saveGamification(g: Gamification): void {
  localStorage.setItem(GAMIFICATION_KEY, JSON.stringify(g));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('vitest-gamification-updated'));
  }
}

function streakFromActiveDays(days: string[], date: Date): number {
  const set = new Set(days);
  const cursor = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  if (!set.has(todayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (count < days.length && set.has(todayKey(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

/**
 * 合并本机与服务端游戏化快照。
 * - 已发 XP 的课时、活跃日、本周课时取并集，避免换设备丢记录；
 * - 每周目标以最后修改时间较新的设备为准；
 * - 周目标奖励最多发一次，XP 至少覆盖“已发课时 × 20 + 本周奖励”；
 * - 跨周旧数据由 normalizeGamification 自动丢弃。
 */
export function mergeGamification(
  localInput: Gamification,
  remoteInput: unknown,
  date = new Date(),
): Gamification {
  const local = normalizeGamification(localInput, date);
  const hasRemote = isPlainRecord(remoteInput) && Object.keys(remoteInput).length > 0;
  const remote = hasRemote ? normalizeGamification(remoteInput, date) : null;
  const activeDays = [...new Set([...local.activeDays, ...(remote?.activeDays ?? [])])].sort().slice(-90);
  const awarded = [...new Set([...local.awarded, ...(remote?.awarded ?? [])])].slice(-500);
  const weekLessons = [...new Set([...local.weekLessons, ...(remote?.weekLessons ?? [])])].slice(-100);

  let weeklyGoal = local.weeklyGoal;
  let weeklyGoalUpdatedAt = local.weeklyGoalUpdatedAt;
  if (remote) {
    const remoteTs = remote.weeklyGoalUpdatedAt;
    if (remoteTs > weeklyGoalUpdatedAt) {
      weeklyGoal = remote.weeklyGoal;
      weeklyGoalUpdatedAt = remoteTs;
    } else if (remoteTs === 0 && weeklyGoalUpdatedAt === 0 && local.weeklyGoal === DEFAULT_WEEKLY_GOAL) {
      // 新设备刚登录、本地还没改过目标时，优先沿用账号上已有的非默认目标
      weeklyGoal = remote.weeklyGoal;
    }
  }

  const merged: Gamification = {
    xp: Math.max(local.xp, remote?.xp ?? 0),
    streak: activeDays.length > 0 ? streakFromActiveDays(activeDays, date) : Math.max(local.streak, remote?.streak ?? 0),
    lastActiveDate:
      [...local.activeDays, ...(remote?.activeDays ?? [])].sort().at(-1) ||
      [local.lastActiveDate, remote?.lastActiveDate ?? ''].sort().at(-1) ||
      '',
    activeDays,
    awarded,
    weeklyGoal,
    weeklyGoalUpdatedAt,
    weekKey: weekStartKey(date),
    weekLessons,
    weeklyGoalAwarded: local.weeklyGoalAwarded || (remote?.weeklyGoalAwarded ?? false),
  };

  applyWeeklyGoalBonus(merged);
  merged.xp = Math.max(
    merged.xp,
    merged.awarded.length * 20 + (merged.weeklyGoalAwarded ? WEEKLY_BONUS_XP : 0),
  );
  return merged;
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

export interface WeeklyDay {
  key: string;
  label: string;
  active: boolean;
  today: boolean;
}

export interface WeeklyProgress {
  weekKey: string;
  goal: WeeklyGoal;
  completed: number;
  percent: number;
  done: boolean;
  bonusAwarded: boolean;
  days: WeeklyDay[];
}

export interface WeeklyAwardState {
  completed: number;
  goal: WeeklyGoal;
  justReached: boolean;
  bonusXp: number;
  bonusAwarded: boolean;
}

function applyWeeklyGoalBonus(g: Gamification): boolean {
  if (g.weeklyGoalAwarded || g.weekLessons.length < g.weeklyGoal) return false;
  g.weeklyGoalAwarded = true;
  g.xp += WEEKLY_BONUS_XP;
  return true;
}

/** 计算当前周目标进度与最近 7 天活跃状态。 */
export function weeklyProgress(): WeeklyProgress {
  const g = loadGamification();
  const start = new Date(`${g.weekKey || weekStartKey()}T00:00:00`);
  const labels = ['一', '二', '三', '四', '五', '六', '日'];
  const today = todayKey();
  const days = labels.map((label, index) => {
    const d = new Date(start);
    d.setDate(start.getDate() + index);
    const key = todayKey(d);
    return { key, label, active: g.activeDays.includes(key), today: key === today };
  });
  const completed = g.weekLessons.length;
  return {
    weekKey: g.weekKey,
    goal: g.weeklyGoal,
    completed,
    percent: Math.min(100, Math.round((completed / g.weeklyGoal) * 100)),
    done: completed >= g.weeklyGoal,
    bonusAwarded: g.weeklyGoalAwarded,
    days,
  };
}

/** 修改每周目标；若修改后已经达标，也补发本周目标奖励。 */
export function setWeeklyGoal(goal: number): WeeklyProgress {
  const g = loadGamification();
  const next = normalizeWeeklyGoal(goal);
  if (next !== g.weeklyGoal) {
    g.weeklyGoal = next;
    g.weeklyGoalUpdatedAt = Date.now();
  }
  applyWeeklyGoalBonus(g);
  saveGamification(g);
  return weeklyProgress();
}

/** 首次通关某课时发 XP；重复通关不重复发。每周目标按唯一课时计数，达标额外 +50 XP。 */
export function awardLessonXp(
  chapterKey: string,
  lessonKey: string,
  xp = 20,
  date = new Date(),
  trackKey: TrackKey = 'vitest',
): { awarded: boolean; totalXp: number; streak: number; weekly: WeeklyAwardState } {
  const g = touchDailyActivity(date);
  const id = lessonId(chapterKey, lessonKey, trackKey);
  const newThisWeek = !g.weekLessons.includes(id);
  if (newThisWeek) {
    g.weekLessons = [...g.weekLessons, id].slice(-100);
  }
  const justReached = applyWeeklyGoalBonus(g);
  let awarded = false;
  if (!g.awarded.includes(id)) {
    g.awarded = [...g.awarded, id];
    g.xp += xp;
    awarded = true;
  }
  if (newThisWeek || awarded || justReached) saveGamification(g);
  return {
    awarded,
    totalXp: g.xp,
    streak: g.streak,
    weekly: {
      completed: g.weekLessons.length,
      goal: g.weeklyGoal,
      justReached,
      bonusXp: justReached ? WEEKLY_BONUS_XP : 0,
      bonusAwarded: g.weeklyGoalAwarded,
    },
  };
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

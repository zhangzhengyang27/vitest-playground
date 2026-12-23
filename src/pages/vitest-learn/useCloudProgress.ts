/**
 * 登录状态下，课时进度与游戏化数据（XP/连学/每周目标）自动同步到账号。
 * 登录时先合并服务端与本机数据，之后在变化事件后延迟上传，避免旧本机数据覆盖账号。
 */
import { useEffect } from 'react';
import { useAuth } from './auth';
import {
  DEFAULT_WEEKLY_GOAL,
  loadGamification,
  loadProgress,
  mergeGamification,
  saveGamification,
  saveProgress,
  type ProgressMap,
} from './progress';

interface GamificationResponse {
  gamification?: unknown;
  updatedAt?: number;
}

export function useCloudProgressSync(): void {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let lastProgress = JSON.stringify(loadProgress());
    let lastGamification = JSON.stringify(loadGamification());
    let disposed = false;
    let pulling: Promise<void> | null = null;
    // 同一个错误只提示一次，避免每 1.2s 刷一条控制台/弹窗
    let warnedProgress = false;
    let warnedGamification = false;

    const flush = async () => {
      if (pulling) await pulling;
      if (disposed) return;

      const progress = JSON.stringify(loadProgress());
      if (progress !== lastProgress) {
        try {
          const resp = await fetch('/api/me/progress', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ progress: JSON.parse(progress) }),
          });
          if (resp.ok) {
            lastProgress = progress;
            warnedProgress = false;
          } else if (!warnedProgress) {
            warnedProgress = true;
            console.warn(
              `[cloud-sync] 学习进度上传失败（HTTP ${resp.status}）。` +
                `${resp.status === 413 ? '本地进度超过 1MB，请清理部分课时代码；' : ''}后续仍会自动重试。`,
            );
          }
          // 失败时保留旧值，下一次事件重试
        } catch {
          // 离线时静默失败
        }
      }

      const gamification = JSON.stringify(loadGamification());
      if (gamification !== lastGamification) {
        try {
          const resp = await fetch('/api/me/gamification', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ gamification: JSON.parse(gamification) }),
          });
          if (resp.ok) {
            lastGamification = gamification;
            warnedGamification = false;
          } else if (!warnedGamification) {
            warnedGamification = true;
            console.warn(`[cloud-sync] 游戏化数据上传失败（HTTP ${resp.status}），后续仍会自动重试。`);
          }
        } catch {
          // 离线时静默失败
        }
      }
    };

    const schedule = () => {
      if (disposed) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void flush(), 1200);
    };

    window.addEventListener('vitest-gamification-updated', schedule);
    window.addEventListener('storage', schedule);

    const pull = async (): Promise<boolean> => {
      let gamificationNeedsUpload = false;

      try {
        const resp = await fetch('/api/me/progress');
        if (resp.ok) {
          const data = (await resp.json()) as { progress?: Record<string, unknown> };
          const server = (data.progress ?? {}) as ProgressMap;
          const local = loadProgress();
          const merged: ProgressMap = { ...local };
          for (const [id, record] of Object.entries(server)) {
            const prev = merged[id];
            if (!prev) {
              merged[id] = record;
            } else if ((record.lastRunAt ?? 0) > (prev.lastRunAt ?? 0)) {
              merged[id] = { ...prev, ...record };
            }
          }
          if (JSON.stringify(merged) !== JSON.stringify(local)) {
            saveProgress(merged);
            window.dispatchEvent(new Event('vitest-gamification-updated'));
          }
        }
      } catch {
        // 首次拉取失败不影响之后的上传
      }

      try {
        const resp = await fetch('/api/me/gamification');
        if (resp.ok) {
          const data = (await resp.json()) as GamificationResponse;
          const remote = data.gamification;
          const hasRemote = Boolean(remote) && typeof remote === 'object' && Object.keys(remote as object).length > 0;
          const local = loadGamification();
          const merged = mergeGamification(local, remote);
          const hasLocalData =
            local.xp > 0 ||
            local.awarded.length > 0 ||
            local.activeDays.length > 0 ||
            local.weekLessons.length > 0 ||
            local.weeklyGoal !== DEFAULT_WEEKLY_GOAL ||
            local.weeklyGoalUpdatedAt > 0;

          if (JSON.stringify(merged) !== JSON.stringify(local)) {
            saveGamification(merged);
          }
          // 服务端没有快照，或服务端快照落后于合并结果时，主动补传一次
          if (!hasRemote ? hasLocalData : JSON.stringify(merged) !== JSON.stringify(remote)) {
            gamificationNeedsUpload = true;
          }
        }
      } catch {
        // 首次拉取失败不影响之后的上传
      }

      return gamificationNeedsUpload;
    };

    pulling = pull()
      .then((needsUpload) => {
        if (needsUpload && !disposed) {
          lastGamification = '';
          schedule();
        }
      })
      .catch(() => {
        // 拉取失败时继续使用本机数据，后续变化仍会上传
      });

    return () => {
      disposed = true;
      if (timer) clearTimeout(timer);
      window.removeEventListener('vitest-gamification-updated', schedule);
      window.removeEventListener('storage', schedule);
    };
  }, [user]);
}

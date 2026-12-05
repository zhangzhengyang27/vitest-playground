/**
 * 登录状态下，课时通关/XP 变化后自动把本机进度上传到账号。
 * 只在事件发生后同步，避免刚登录时用旧的本机进度覆盖服务端。
 */
import { useEffect } from 'react';
import { useAuth } from './auth';
import { loadProgress, saveProgress, type ProgressMap } from './progress';

export function useCloudProgressSync(): void {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let last = JSON.stringify(loadProgress());
    let disposed = false;

    const flush = async () => {
      const current = JSON.stringify(loadProgress());
      if (current === last) return;
      try {
        const resp = await fetch('/api/me/progress', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ progress: JSON.parse(current) }),
        });
        if (!resp.ok) return;
        // 失败时保留旧 last，下一次事件重试
        last = current;
      } catch {
        // 离线时静默失败，下一次进度变化再试
      }
    };

    const schedule = () => {
      if (disposed) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void flush(), 1200);
    };

    window.addEventListener('vitest-gamification-updated', schedule);
    window.addEventListener('storage', schedule);

    // 登录时拉一次服务端进度：只补本地没有的课时，不用旧本机数据覆盖服务端。
    const pull = async () => {
      try {
        const resp = await fetch('/api/me/progress');
        if (!resp.ok) return;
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
      } catch {
        // 首次拉取失败不影响之后的上传
      }
    };
    void pull();

    return () => {
      disposed = true;
      if (timer) clearTimeout(timer);
      window.removeEventListener('vitest-gamification-updated', schedule);
      window.removeEventListener('storage', schedule);
    };
  }, [user]);
}

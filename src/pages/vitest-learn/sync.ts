/** 匿名云同步客户端：6 位同步码，无账号；知道码即可读写。 */
import { loadProgress, saveProgress, type ProgressMap } from './progress';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateSyncCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return code;
}

export function syncUrl(code: string): string {
  const url = new URL(window.location.href);
  url.pathname = '/progress';
  url.search = `?code=${encodeURIComponent(code)}`;
  url.hash = '';
  return url.toString();
}

export async function uploadProgress(code: string): Promise<void> {
  const resp = await fetch(`/api/progress?code=${encodeURIComponent(code)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ progress: loadProgress() }),
  });
  if (!resp.ok) {
    const data = (await resp.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error ?? `上传失败（${resp.status}）`);
  }
}

export async function downloadProgress(code: string): Promise<ProgressMap> {
  const resp = await fetch(`/api/progress?code=${encodeURIComponent(code)}`);
  if (!resp.ok) {
    const data = (await resp.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error ?? `下载失败（${resp.status}）`);
  }
  const data = (await resp.json()) as { progress?: ProgressMap };
  return data.progress ?? {};
}

export async function restoreProgress(code: string): Promise<number> {
  const progress = await downloadProgress(code);
  saveProgress(progress);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('vitest-gamification-updated'));
  }
  return Object.keys(progress).length;
}

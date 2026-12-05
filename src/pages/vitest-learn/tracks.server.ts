import type { Chapter, Track, TrackKey } from './types';
import { vitestChapters } from '../../content/tracks/vitest';
import { pythonChapters } from '../../content/tracks/python';
import { javaChapters } from '../../content/tracks/java';
import { TRACK_CATALOG, isTrackKey } from './trackCatalog';

/**
 * 服务端完整轨道表。
 *
 * 只有服务端模块可以 import 这里；Python/Java 的章节在内容落地前为空，
 * 但轨道元信息与路由已经存在，方便逐阶段挂载。
 */
const chaptersByTrack: Record<TrackKey, Chapter[]> = {
  vitest: vitestChapters,
  python: pythonChapters,
  java: javaChapters,
};

export const serverTracks: Track[] = TRACK_CATALOG.map((meta) => ({
  ...meta,
  chapters: chaptersByTrack[meta.key],
}));

export function getServerTrack(key: unknown): Track | undefined {
  if (!isTrackKey(key)) return undefined;
  return serverTracks.find((track) => track.key === key);
}

export function getTrackChapters(key: unknown): Chapter[] {
  return getServerTrack(key)?.chapters ?? [];
}

/**
 * 从服务端课程数据生成客户端公开数据。
 *
 * 目标：hiddenGrader / solution / review 答案永远不进入浏览器 bundle。
 * 运行：pnpm gen:data（dev/build 前会自动执行）
 */
import fs from 'node:fs';
import path from 'node:path';
import { vitestChapters } from '../src/content/tracks/vitest.ts';
import { pythonChapters } from '../src/content/tracks/python.ts';
import { javaChapters } from '../src/content/tracks/java.ts';
import { TRACK_CATALOG } from '../src/pages/vitest-learn/trackCatalog.ts';
import type { Chapter, Lesson, Track, TrackKey } from '../src/pages/vitest-learn/types.ts';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'src/pages/vitest-learn/publicData.ts');

const chaptersByTrack: Record<TrackKey, Chapter[]> = {
  vitest: vitestChapters,
  python: pythonChapters,
  java: javaChapters,
};

function stripLesson(lesson: Lesson): Lesson {
  const { solution: _solution, hiddenGrader: _hiddenGrader, review, ...rest } = lesson;
  if (!review) return rest;
  // 只保留可展示的 AI 代码与问题清单；correct / explanation 由服务端判分后返回
  return {
    ...rest,
    review: {
      aiCode: review.aiCode,
      issues: review.issues,
    },
  };
}

function stripChapter(chapter: Chapter): Chapter {
  return { ...chapter, lessons: chapter.lessons.map(stripLesson) };
}

function stripTrack(track: Track): Track {
  return { ...track, chapters: track.chapters.map(stripChapter) };
}

const publicTracks = TRACK_CATALOG.map((meta) =>
  stripTrack({ ...meta, chapters: chaptersByTrack[meta.key] }),
);
const banner = `/**
 * AUTO-GENERATED FILE — DO NOT EDIT.
 * 由 scripts/gen-public-data.ts 从 tracks.server.ts 生成。
 * 已剥离 solution / hiddenGrader / review 答案。
 * 修改课程请编辑课程数据，然后运行 pnpm gen:data。
 */
import type { Chapter, Track } from './types';

export const tracks: Track[] = `;

const content = `${banner}${JSON.stringify(publicTracks, null, 2)};

export const chapters: Chapter[] = tracks.find((track) => track.key === 'vitest')?.chapters ?? [];
`;

fs.writeFileSync(OUT, content, 'utf-8');

const summary = publicTracks
  .map((track) => `${track.key}:${track.chapters.length}章/${track.chapters.reduce((sum, c) => sum + c.lessons.length, 0)}课`)
  .join('，');
const bytes = fs.statSync(OUT).size;
console.log(`[gen:data] ${summary} → ${path.relative(ROOT, OUT)} (${(bytes / 1024).toFixed(1)} KB)`);

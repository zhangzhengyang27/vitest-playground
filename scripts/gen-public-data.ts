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
import { isExampleLesson } from '../src/pages/vitest-learn/exampleLesson.ts';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'src/pages/vitest-learn/publicData.ts');
const OUT_CATALOG = path.join(ROOT, 'src/pages/vitest-learn/catalogData.ts');

const chaptersByTrack: Record<TrackKey, Chapter[]> = {
  vitest: vitestChapters,
  python: pythonChapters,
  java: javaChapters,
};

function stripLesson(lesson: Lesson): Lesson {
  const { solution: _solution, hiddenGrader: _hiddenGrader, review, ...rest } = lesson;
  // 示例课标记要在剥离 hiddenGrader 之前算（判定依赖它），供课时页显示「示例课」标签
  const exampleGuard = isExampleLesson(lesson);
  const base = exampleGuard ? { ...rest, exampleGuard: true } : rest;
  if (!review) return base;
  // 只保留可展示的 AI 代码与问题清单；correct / explanation 由服务端判分后返回
  return {
    ...base,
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

/**
 * 轻量目录：首页只需要章/课的标题与 key，不需要每节课的 code/grader/preview。
 * 全量 publicData 约 478KB（含全部课程代码），首页若直接引用会把整包塞进首屏 chunk。
 */
const catalogTracks = publicTracks.map((track) => ({
  key: track.key,
  title: track.title,
  shortTitle: track.shortTitle,
  description: track.description,
  runtime: track.runtime ?? 'vitest',
  chapters: track.chapters.map((chapter) => ({
    key: chapter.key,
    title: chapter.title,
    description: chapter.description,
    category: chapter.category ?? null,
    lessons: chapter.lessons.map((lesson) => ({
      key: lesson.key,
      title: lesson.title,
      description: lesson.description,
    })),
  })),
}));

const catalogContent = `/**
 * AUTO-GENERATED FILE — DO NOT EDIT.
 * 由 scripts/gen-public-data.ts 生成：只含章/课的标题与 key，供首页与目录页使用。
 * 需要 code / grader / preview 等完整字段时请引用 publicData.ts。
 */
import type { TrackKey } from './types';

export interface CatalogLesson {
  key: string;
  title: string;
  description: string;
}

export interface CatalogChapter {
  key: string;
  title: string;
  description: string;
  category: 'foundation' | 'testing' | null;
  lessons: CatalogLesson[];
}

export interface CatalogTrack {
  key: TrackKey;
  title: string;
  shortTitle: string;
  description: string;
  runtime: string;
  chapters: CatalogChapter[];
}

export const catalogTracks: CatalogTrack[] = ${JSON.stringify(catalogTracks, null, 2)};

export const catalogChapters: CatalogChapter[] = catalogTracks.find((track) => track.key === 'vitest')?.chapters ?? [];
`;
fs.writeFileSync(OUT_CATALOG, catalogContent, 'utf-8');

const summary = publicTracks
  .map((track) => `${track.key}:${track.chapters.length}章/${track.chapters.reduce((sum, c) => sum + c.lessons.length, 0)}课`)
  .join('，');
const bytes = fs.statSync(OUT).size;
const catalogBytes = fs.statSync(OUT_CATALOG).size;
console.log(
  `[gen:data] ${summary} → ${path.relative(ROOT, OUT)} (${(bytes / 1024).toFixed(1)} KB)；` +
    `目录 → ${path.relative(ROOT, OUT_CATALOG)} (${(catalogBytes / 1024).toFixed(1)} KB)`,
);

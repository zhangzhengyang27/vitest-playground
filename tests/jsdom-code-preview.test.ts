import { describe, expect, it } from 'vitest';
import { getServerTrack } from '../src/pages/vitest-learn/tracks.server';
import { canPreviewJsdomLesson, runJsdomCodePreview } from '../server/runner/jsdomPreview';
import type { Lesson } from '../src/pages/vitest-learn/types';

const JSDOM_LESSON_KEYS = [
  'browser-storage',
  'browser-event-delegate',
  'react-badge-props',
  'react-toggle-state',
  'react-search-form',
  'react-todo-list',
  'react-debounced-value',
  'react-effect-fetch',
  'react-context-reducer',
  'react-error-boundary',
  'dom-read-title',
  'dom-render-list',
  'dom-event-delegation',
  'dom-safe-html',
  'form-read-values',
  'rt-greeting',
  'rt-counter',
  'rt-mirror',
  'project-react',
];

const check = process.env.JSDOM_PREVIEW_CHECK === '1';
const track = getServerTrack('vitest')!;
const lessonByKey = new Map<string, Lesson>(
  track.chapters.flatMap((chapter) => chapter.lessons.map((lesson) => [lesson.key, lesson] as const)),
);

describe('jsdom / React 课时运行代码', () => {
  it('19 节组件与 DOM 课时都声明了 jsdom preview', () => {
    for (const key of JSDOM_LESSON_KEYS) {
      const lesson = lessonByKey.get(key);
      expect(lesson, key).toBeTruthy();
      expect(lesson!.previewKind, key).toBe('jsdom');
      expect(canPreviewJsdomLesson(lesson!), key).toBe(true);
    }
  });

  for (const key of JSDOM_LESSON_KEYS) {
    it.skipIf(!check)(`${key} 能真实运行并返回输出`, async () => {
      const lesson = lessonByKey.get(key)!;
      const result = await runJsdomCodePreview(lesson, lesson.solution || lesson.code);
      expect(result.success, `${key}\n${result.output}`).toBe(true);
      expect(result.output.trim().length, key).toBeGreaterThan(0);
    }, 30_000);
  }
});

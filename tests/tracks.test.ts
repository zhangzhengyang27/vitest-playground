import { describe, expect, test } from 'vitest';
import {
  TRACK_CATALOG,
  getTrackMeta,
  isTrackKey,
} from '../src/pages/vitest-learn/trackCatalog';
import { getTrackChapters, serverTracks } from '../src/pages/vitest-learn/tracks.server';
import { tracks } from '../src/pages/vitest-learn/publicData';

describe('学习轨道目录', () => {
  test('三条轨道 key / route 唯一，首发顺序稳定', () => {
    const keys = TRACK_CATALOG.map((track) => track.key);
    const routes = TRACK_CATALOG.map((track) => track.route);
    expect(new Set(keys).size).toBe(keys.length);
    expect(new Set(routes).size).toBe(routes.length);
    expect(keys).toEqual(['vitest', 'python', 'java']);
    expect(TRACK_CATALOG.find((track) => track.key === 'python')?.status).toBe('live');
    expect(TRACK_CATALOG.find((track) => track.key === 'java')?.status).toBe('live');
  });

  test('轨道校验与查找只接受已知 key', () => {
    expect(isTrackKey('python')).toBe(true);
    expect(isTrackKey('unknown')).toBe(false);
    expect(getTrackMeta('java').runtime).toBe('junit');
  });

  test('服务端轨道保留前端 150 课、Python 100 节、Java 40 节', () => {
    expect(serverTracks.map((track) => track.key)).toEqual(['vitest', 'python', 'java']);
    expect(getTrackChapters('vitest').reduce((sum, chapter) => sum + chapter.lessons.length, 0)).toBe(150);
    expect(getTrackChapters('vitest')).toHaveLength(37);
    expect(getTrackChapters('vitest').at(-1)?.key).toBe('playwright-e2e');
    expect(getTrackChapters('vitest').filter((chapter) => chapter.category === 'foundation')).toHaveLength(17);
    const foundationLessons = getTrackChapters('vitest')
      .filter((chapter) => chapter.category === 'foundation')
      .reduce((sum, chapter) => sum + chapter.lessons.length, 0);
    expect(foundationLessons).toBe(74);
    const nextjsChapter = getTrackChapters('vitest').find((chapter) => chapter.key === 'nextjs-architecture');
    expect(nextjsChapter?.lessons).toHaveLength(10);
    expect(nextjsChapter?.lessons.filter((lesson) => lesson.runtime === 'next')).toHaveLength(6);
    expect(getTrackChapters('python').reduce((sum, chapter) => sum + chapter.lessons.length, 0)).toBe(100);
    expect(getTrackChapters('python').map((chapter) => chapter.key)).toEqual([
      'python-basics',
      'python-pytest',
      'python-fastapi',
      'python-engineering',
      'python-advanced',
      'python-fastapi-advanced',
      'python-pytest-advanced',
      'python-database-advanced',
      'python-stdlib',
      'python-docker',
      'python-ci',
    ]);
    const optionalPythonLessons = getTrackChapters('python')
      .flatMap((chapter) => chapter.lessons)
      .filter((lesson) => lesson.optional);
    expect(optionalPythonLessons).toHaveLength(70);
    expect(getTrackChapters('java').reduce((sum, chapter) => sum + chapter.lessons.length, 0)).toBe(40);
    expect(getTrackChapters('java').map((chapter) => chapter.key)).toEqual([
      'java-basics',
      'java-junit',
      'java-collections',
      'java-oop',
      'java-functional',
      'java-junit-advanced',
      'java-spring',
    ]);
  });

  test('公开数据包含三条轨道，且不包含课时答案', () => {
    expect(tracks.map((track) => track.key)).toEqual(['vitest', 'python', 'java']);
    const vitest = tracks.find((track) => track.key === 'vitest');
    const lesson = vitest?.chapters[0]?.lessons[0];
    expect(lesson).toBeTruthy();
    expect(Object.prototype.hasOwnProperty.call(lesson, 'solution')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(lesson, 'hiddenGrader')).toBe(false);
    const pythonLesson = tracks.find((track) => track.key === 'python')?.chapters[0]?.lessons[0];
    expect(pythonLesson).toBeTruthy();
    expect(Object.prototype.hasOwnProperty.call(pythonLesson, 'solution')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(pythonLesson, 'hiddenGrader')).toBe(false);
    const javaLesson = tracks.find((track) => track.key === 'java')?.chapters[0]?.lessons[0];
    expect(javaLesson).toBeTruthy();
    expect(Object.prototype.hasOwnProperty.call(javaLesson, 'solution')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(javaLesson, 'hiddenGrader')).toBe(false);
  });
});

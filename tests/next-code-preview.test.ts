import { describe, expect, test } from 'vitest';
import {
  buildNextFiles,
  canPreviewNextLesson,
  runNextCodePreview,
} from '../server/runner/nextRunner';
import { nextjsChapter } from '../src/content/tracks/frontend/nextjs';

const runtimeLessons = nextjsChapter.lessons.filter((lesson) => lesson.runtime === 'next');

describe('Next 课时运行代码入口', () => {
  test('只有声明 previewUrl 的 Next 课时开放运行代码', () => {
    for (const lesson of runtimeLessons) {
      expect(canPreviewNextLesson(lesson)).toBe(true);
    }
    expect(canPreviewNextLesson({ ...runtimeLessons[0], previewUrl: undefined })).toBe(false);
    expect(canPreviewNextLesson({ ...runtimeLessons[0], runtime: 'vitest' })).toBe(false);
  });

  test('运行代码只装配入口，不依赖客户端传入 previewUrl', () => {
    const lesson = runtimeLessons.find((item) => item.key === 'next-runtime-route-handler')!;
    const files = buildNextFiles(lesson, lesson.solution!);
    expect(files['app/api/health/route.ts']).toContain('export async function GET');
    expect(files['lesson.spec.ts']).toContain('Route Handler 返回 JSON');
  });
});

const realNext = process.env.NEXT_PREVIEW_CHECK === '1' ? describe : describe.skip;

const expectedOutput: Record<string, string> = {
  'next-runtime-page': '你好，Next.js',
  'next-runtime-dynamic': 'hello-next',
  'next-runtime-server-data': '机械键盘',
  'next-runtime-route-handler': 'hello testlab',
  'next-runtime-server-action': '待办',
  'next-runtime-cache-invalidation': '缓存版本',
};

realNext('Next 课时真实运行代码（需 NEXT_PREVIEW_CHECK=1）', () => {
  for (const lesson of runtimeLessons) {
    test(`课时 ${lesson.key} 的参考答案能通过 previewUrl 返回真实输出`, async () => {
      expect(lesson.solution).toBeTruthy();
      const result = await runNextCodePreview(lesson, lesson.solution!);
      expect(result.kind).toBe('run');
      expect(result.success).toBe(true);
      expect(result.output).toContain(expectedOutput[lesson.key]);
    }, 120_000);
  }
});

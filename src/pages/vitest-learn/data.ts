/**
 * 兼容入口：Vitest 课程数据已迁移到 `src/content/tracks/vitest.ts`。
 *
 * 新代码请直接从 `src/content/tracks/*` 引用对应轨道；这里保留别名，
 * 避免一次性改动现有测试与服务端运行器。
 */
export { vitestChapters as chapters } from '../../content/tracks/vitest';
export type { Chapter, Lesson } from './types';

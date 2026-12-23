import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  mergeClientProgress,
  normalizeGamificationForServer,
  readUserProgress,
  writeUserProgress,
} from '../progressStore';

const usersDir = path.join(process.cwd(), '.data', 'users');

describe('服务端进度可信化', () => {
  it('客户端不能凭空创建通关', () => {
    const merged = mergeClientProgress({}, { 'vitest:basics:first-test': { status: 'passed', code: 'x' } });
    expect(merged['vitest:basics:first-test']).toEqual({ code: 'x' });
  });

  it('服务端已通关时客户端无法撤销', () => {
    const merged = mergeClientProgress(
      { 'vitest:basics:first-test': { status: 'passed', lastRunAt: 1 } },
      { 'vitest:basics:first-test': { code: 'y' } },
    );
    expect(merged['vitest:basics:first-test']).toMatchObject({ status: 'passed', code: 'y' });
  });

  it('过滤非法 key 与非字符串代码', () => {
    const merged = mergeClientProgress({}, { '../evil': { status: 'passed' }, 'vitest:a:b': { code: 42 } });
    expect(merged['../evil']).toBeUndefined();
    expect(merged['vitest:a:b']).toBeUndefined();
  });

  it('XP 与 awarded 不能超过服务端已通关课时', () => {
    const normalized = normalizeGamificationForServer(
      { xp: 999999, awarded: ['a', 'b', 'fake'], weekLessons: ['fake', 'a'], weeklyGoalAwarded: true },
      new Set(['a']),
    );
    expect(normalized.awarded).toEqual(['a']);
    expect(normalized.weekLessons).toEqual(['a']);
    expect(normalized.xp).toBe(20 + 50);
  });

  it('并发写入同一用户进度不报错、不丢记录', { timeout: 20_000 }, async () => {
    const uid = `u_test_${Date.now()}`;
    try {
      await Promise.all(
        Array.from({ length: 12 }, (_, i) =>
          writeUserProgress(uid, { [`vitest:probe:lesson-${i}`]: { code: `code-${i}` } }),
        ),
      );
      const stored = await readUserProgress(uid);
      expect(Object.keys(stored.progress)).toHaveLength(12);
    } finally {
      fs.rmSync(path.join(usersDir, uid), { recursive: true, force: true });
    }
  });
});
/**
 * .env 引导的解析与注入规则。
 *
 * 这些用例锁定「服务端顶层读 process.env 的模块能拿到 .env 值」的前提：
 * - .env.local 覆盖 .env
 * - 已存在的 process.env 优先（shell 变量 > 文件）
 * - 引号、行尾注释、export 前缀都能正确解析
 */
import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadDotEnv, readDotEnv } from '../server/envBootstrap';

const dirs: string[] = [];

function tempDir(files: Record<string, string>): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vp-env-'));
  dirs.push(dir);
  for (const [name, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, name), content, 'utf-8');
  }
  return dir;
}

afterEach(() => {
  for (const dir of dirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

describe('readDotEnv', () => {
  it('.env.local 覆盖 .env', () => {
    const dir = tempDir({
      '.env': 'MAX_RUNS_PER_USER=1\nTRUST_PROXY=false\n',
      '.env.local': 'MAX_RUNS_PER_USER=3\n',
    });
    expect(readDotEnv(dir)).toMatchObject({ MAX_RUNS_PER_USER: '3', TRUST_PROXY: 'false' });
  });

  it('支持 export 前缀、引号与行尾注释', () => {
    const dir = tempDir({
      '.env': [
        '# 注释行',
        'export AUTH_SECRET="s3cret"',
        "SINGLE='a # not comment'",
        'PLAIN=value # 这是注释',
        'EMPTY=',
      ].join('\n'),
    });
    expect(readDotEnv(dir)).toEqual({
      AUTH_SECRET: 's3cret',
      SINGLE: 'a # not comment',
      PLAIN: 'value',
      EMPTY: '',
    });
  });

  it('文件不存在时返回空对象', () => {
    expect(readDotEnv(tempDir({}))).toEqual({});
  });
});

describe('loadDotEnv', () => {
  it('注入缺失的键，不覆盖已有值', () => {
    const dir = tempDir({ '.env': 'VP_TEST_NEW=from-file\nVP_TEST_KEPT=from-file\n' });
    process.env.VP_TEST_KEPT = 'from-shell';
    try {
      const applied = loadDotEnv(dir);
      expect(applied).toContain('VP_TEST_NEW');
      expect(process.env.VP_TEST_NEW).toBe('from-file');
      expect(process.env.VP_TEST_KEPT).toBe('from-shell');
      expect(applied).not.toContain('VP_TEST_KEPT');
    } finally {
      delete process.env.VP_TEST_NEW;
      delete process.env.VP_TEST_KEPT;
    }
  });
});
/**
 * 生成物漂移校验：重新跑一次 gen:data，比较生成前后的哈希。
 * 用途：防止绕过 pnpm 的 pre* 钩子（例如直接用 node_modules/.bin/vite build）
 * 把陈旧的 publicData.ts / catalogData.ts 带进构建或提交。
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const targets = [
  resolve(root, 'src/pages/vitest-learn/publicData.ts'),
  resolve(root, 'src/pages/vitest-learn/catalogData.ts'),
];

const hashOf = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');

const before = targets.map(hashOf);
execFileSync(process.execPath, ['--experimental-strip-types', 'scripts/gen-public-data.ts'], {
  cwd: root,
  stdio: 'inherit',
});
const after = targets.map(hashOf);

const stale = targets.filter((_, index) => before[index] !== after[index]);
if (stale.length === 0) {
  console.log('[check:generated] publicData.ts / catalogData.ts 与课程数据一致');
} else {
  console.error(
    `[check:generated] ${stale.map((file) => file.split(/[\\/]/).pop()).join('、')} 过期，` +
      '重新生成后已更新，请一并提交',
  );
  process.exitCode = 1;
}
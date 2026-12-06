/**
 * .data 恢复：先校验备份清单中的每个文件 SHA-256，再复制到目标目录。
 * 覆盖已有目录时必须传 --yes；默认目标 .data，覆盖前会额外生成 .data.pre-restore-* 安全副本。
 *
 * 用法：
 *   pnpm restore:data --backup backups/testlab-data-20261206-143000 --yes
 *   pnpm restore:data --backup backups/testlab-data-20261206-143000 --target .data-restore-drill --yes
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  formatBytes,
  normalizeRelative,
  sha256File,
  walkFiles,
  type BackupManifest,
} from './backup-data.ts';

function timestamp(date = new Date()) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function safeJoin(root: string, relative: string) {
  const full = path.resolve(root, relative);
  if (full !== root && !full.startsWith(`${root}${path.sep}`)) {
    throw new Error(`备份清单包含非法路径: ${relative}`);
  }
  return full;
}

function uniquePath(base: string) {
  let candidate = base;
  let index = 2;
  while (fs.existsSync(candidate)) {
    candidate = `${base}-${index}`;
    index += 1;
  }
  return candidate;
}

export async function verifyBackup(backupDir: string): Promise<{ manifest: BackupManifest; dataDir: string }> {
  const manifestPath = path.join(backupDir, 'manifest.json');
  const raw = await fs.promises.readFile(manifestPath, 'utf8').catch(() => {
    throw new Error(`找不到备份清单: ${manifestPath}`);
  });
  const manifest = JSON.parse(raw) as BackupManifest;
  if (manifest.version !== 1 || !Array.isArray(manifest.files)) {
    throw new Error('备份清单版本不支持或格式损坏');
  }
  const dataDir = path.join(backupDir, 'data');
  if (!fs.existsSync(dataDir) || !fs.statSync(dataDir).isDirectory()) {
    throw new Error(`备份缺少 data 目录: ${dataDir}`);
  }

  const expected = new Set(manifest.files.map((file) => file.path));
  const actual = (await walkFiles(dataDir)).map((file) => normalizeRelative(dataDir, file));
  for (const relative of actual) {
    if (!expected.has(relative)) throw new Error(`备份包含清单外文件: ${relative}`);
  }
  let totalBytes = 0;
  for (const file of manifest.files) {
    const full = safeJoin(dataDir, file.path);
    if (!fs.existsSync(full)) throw new Error(`备份缺少文件: ${file.path}`);
    const stat = await fs.promises.stat(full);
    if (!stat.isFile() || stat.size !== file.bytes) {
      throw new Error(`备份文件大小不符: ${file.path}`);
    }
    const hash = await sha256File(full);
    if (hash !== file.sha256) throw new Error(`备份文件校验失败: ${file.path}`);
    totalBytes += file.bytes;
  }
  if (manifest.totalFiles !== manifest.files.length || manifest.totalBytes !== totalBytes) {
    throw new Error('备份清单汇总与实际文件不一致');
  }
  return { manifest, dataDir };
}

export async function restoreDataBackup(options: {
  backupDir: string;
  target?: string;
  yes?: boolean;
}) {
  const cwd = process.cwd();
  const backupDir = path.resolve(cwd, options.backupDir);
  const target = path.resolve(cwd, options.target ?? '.data');
  if (!options.yes) throw new Error('恢复会覆盖目标目录，确认后请追加 --yes');
  if (path.dirname(target) === target) throw new Error('不能恢复到磁盘根目录');

  const { manifest, dataDir } = await verifyBackup(backupDir);
  const stamp = timestamp();
  let safetyCopy: string | undefined;
  if (fs.existsSync(target)) {
    if (!fs.statSync(target).isDirectory()) throw new Error(`恢复目标不是目录: ${target}`);
    safetyCopy = uniquePath(`${target}.pre-restore-${stamp}`);
    await fs.promises.cp(target, safetyCopy, { recursive: true, errorOnExist: true });
  }

  const staging = uniquePath(`${target}.restore-${stamp}`);
  try {
    await fs.promises.cp(dataDir, staging, { recursive: true, errorOnExist: true });
    if (fs.existsSync(target)) await fs.promises.rm(target, { recursive: true, force: true });
    await fs.promises.rename(staging, target);
  } catch (error) {
    await fs.promises.rm(staging, { recursive: true, force: true }).catch(() => undefined);
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${message}${safetyCopy ? `；原目录已保留在 ${safetyCopy}` : ''}`);
  }

  return { target, safetyCopy, manifest };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    console.log('用法: pnpm restore:data --backup <备份目录> [--target .data] --yes');
    return;
  }
  const readArg = (name: string) => {
    const index = args.indexOf(name);
    return index >= 0 ? args[index + 1] : undefined;
  };
  const backupDir = readArg('--backup');
  if (!backupDir) throw new Error('缺少 --backup <备份目录>');
  const result = await restoreDataBackup({
    backupDir,
    target: readArg('--target'),
    yes: args.includes('--yes'),
  });
  console.log(`恢复完成: ${result.target}`);
  console.log(`文件 ${result.manifest.totalFiles} 个，共 ${formatBytes(result.manifest.totalBytes)}`);
  if (result.safetyCopy) console.log(`覆盖前副本: ${result.safetyCopy}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}

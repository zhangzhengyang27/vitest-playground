/**
 * .data 备份：把账号进度、项目提交、作品集、审查与埋点数据复制到 backups/，
 * 并为每个文件生成 SHA-256 清单。备份目录默认不进入 Git。
 *
 * 用法：
 *   pnpm backup:data
 *   pnpm backup:data --out D:\backups\testlab
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const MANIFEST_VERSION = 1;

export interface BackupFile {
  path: string;
  bytes: number;
  sha256: string;
}

export interface BackupManifest {
  version: number;
  createdAt: string;
  source: string;
  files: BackupFile[];
  totalFiles: number;
  totalBytes: number;
}

function timestamp(date = new Date()) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

export async function walkFiles(root: string, current = root): Promise<string[]> {
  const entries = await fs.promises.readdir(current, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(current, entry.name);
    if (entry.isSymbolicLink()) {
      throw new Error(`备份不支持符号链接: ${path.relative(root, full)}`);
    }
    if (entry.isDirectory()) {
      files.push(...(await walkFiles(root, full)));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

export async function sha256File(file: string): Promise<string> {
  const hash = crypto.createHash('sha256');
  for await (const chunk of fs.createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}

export function normalizeRelative(root: string, file: string) {
  return path.relative(root, file).split(path.sep).join('/');
}

function uniqueDir(base: string) {
  let candidate = base;
  let index = 2;
  while (fs.existsSync(candidate)) {
    candidate = `${base}-${index}`;
    index += 1;
  }
  return candidate;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export async function createDataBackup(options: { source?: string; outDir?: string } = {}) {
  const cwd = process.cwd();
  const source = path.resolve(cwd, options.source ?? '.data');
  const outRoot = path.resolve(cwd, options.outDir ?? 'backups');
  if (!fs.existsSync(source) || !fs.statSync(source).isDirectory()) {
    throw new Error(`数据目录不存在: ${source}`);
  }

  const createdAt = new Date();
  const target = uniqueDir(path.join(outRoot, `testlab-data-${timestamp(createdAt)}`));
  const dataDir = path.join(target, 'data');
  await fs.promises.mkdir(outRoot, { recursive: true });
  await fs.promises.cp(source, dataDir, { recursive: true, errorOnExist: true });

  const files: BackupFile[] = [];
  for (const file of (await walkFiles(dataDir)).sort()) {
    const stat = await fs.promises.stat(file);
    files.push({
      path: normalizeRelative(dataDir, file),
      bytes: stat.size,
      sha256: await sha256File(file),
    });
  }
  const manifest: BackupManifest = {
    version: MANIFEST_VERSION,
    createdAt: createdAt.toISOString(),
    source: path.relative(cwd, source).split(path.sep).join('/') || '.',
    files,
    totalFiles: files.length,
    totalBytes: files.reduce((sum, file) => sum + file.bytes, 0),
  };
  await fs.promises.writeFile(path.join(target, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  return { target, manifest };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    console.log('用法: pnpm backup:data [--out <备份根目录>] [--source <数据目录>]');
    return;
  }
  const readArg = (name: string) => {
    const index = args.indexOf(name);
    return index >= 0 ? args[index + 1] : undefined;
  };
  const result = await createDataBackup({
    outDir: readArg('--out'),
    source: readArg('--source'),
  });
  console.log(`备份完成: ${result.target}`);
  console.log(`文件 ${result.manifest.totalFiles} 个，共 ${formatBytes(result.manifest.totalBytes)}`);
  console.log(`恢复演练: pnpm restore:data --backup "${result.target}" --target .data-restore-drill --yes`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}

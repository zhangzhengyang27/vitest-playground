/**
 * JSON 文件原子写。
 *
 * 之前的写法是 `${file}.${process.pid}.tmp`：同一进程里两个并发请求会复用
 * 同一个临时文件，先完成的 rename 之后，其余请求 rename 直接 ENOENT 报 500
 * （实测 12 个并发 PUT /api/me/progress 有 5 个失败，且最终只剩最后一条记录）。
 * 这里给每个写入分配唯一临时名，并在失败时清理残留，保证并发安全。
 *
 * 注意：原子写只解决「文件不会被写坏」，不解决「读-改-写丢失更新」。
 * 同一用户的串行化请用 progressStore 里的 withUserLock。
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

function tmpPathFor(file: string): string {
  return `${file}.${process.pid}.${crypto.randomUUID().slice(0, 8)}.tmp`;
}

export function writeJsonAtomicSync(file: string, value: unknown, space: number = 2): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = tmpPathFor(file);
  try {
    fs.writeFileSync(tmp, JSON.stringify(value, null, space), 'utf-8');
    fs.renameSync(tmp, file);
  } catch (error) {
    fs.rmSync(tmp, { force: true });
    throw error;
  }
}

export async function writeJsonAtomic(file: string, value: unknown, space: number = 2): Promise<void> {
  await fs.promises.mkdir(path.dirname(file), { recursive: true });
  const tmp = tmpPathFor(file);
  try {
    await fs.promises.writeFile(tmp, JSON.stringify(value, null, space), 'utf-8');
    await fs.promises.rename(tmp, file);
  } catch (error) {
    await fs.promises.rm(tmp, { force: true });
    throw error;
  }
}
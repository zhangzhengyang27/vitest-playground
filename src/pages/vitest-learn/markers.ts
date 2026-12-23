/**
 * 失败标记与编辑器文件名的匹配。
 *
 * 运行器返回的 marker.file 是产物文件名（可能是 `lesson.tsx`、`app/page.tsx`、
 * `Lesson.java`），编辑器展示的文件名不一定带同样的扩展名或路径：
 * jsdom 课时编辑器显示 `lesson.ts`，服务端实际写入 `lesson.tsx`。
 * 只按完整文件名比较会把标记全部过滤掉，因此统一退到「去目录、去扩展名的基名」。
 */
export function markerStem(file: string | undefined): string {
  if (!file) return '';
  const base = file.split(/[\\/]/).pop() ?? '';
  return base.replace(/\.(tsx?|jsx?|mts?|cts?|py|java)$/i, '');
}

/** marker 是否属于当前编辑器文件；没有 file 字段的旧数据按“属于”处理。 */
export function markerMatchesEditor(markerFile: string | undefined, editorFileName: string): boolean {
  if (!markerFile) return true;
  return markerStem(markerFile) === markerStem(editorFileName);
}
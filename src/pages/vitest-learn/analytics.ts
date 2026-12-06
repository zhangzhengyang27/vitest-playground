/** 客户端只上报课时打开；运行结果、项目、考试、证书由服务端记录。 */
export function trackLessonOpen(trackKey: string, chapterKey: string, lessonKey: string): void {
  void fetch('/api/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'lesson_open', trackKey, chapterKey, lessonKey }),
    keepalive: true,
  }).catch(() => undefined);
}

import { describe, expect, it } from 'vitest';
import { buildBetaMetrics, type AnalyticsEvent } from '../server/analytics';

const NOW = Date.UTC(2026, 11, 6, 12, 0, 0);
const DAY = 86_400_000;

function event(partial: Partial<AnalyticsEvent> & Pick<AnalyticsEvent, 'at' | 'uid' | 'name'>): AnalyticsEvent {
  return { trackKey: 'vitest', ...partial };
}

describe('内测指标聚合', () => {
  const events: AnalyticsEvent[] = [
    event({ at: NOW - 10 * DAY, uid: 'u1', name: 'lesson_open', chapterKey: 'html-foundations', lessonKey: 'html-page-shell' }),
    event({ at: NOW - 10 * DAY + 1000, uid: 'u1', name: 'lesson_run', chapterKey: 'html-foundations', lessonKey: 'html-page-shell', passed: true, durationMs: 1200 }),
    event({ at: NOW - 5 * DAY, uid: 'u1', name: 'lesson_run', chapterKey: 'basics', lessonKey: 'first-test', passed: false, durationMs: 800 }),
    event({ at: NOW - 5 * DAY, uid: 'u1', name: 'project_submit', trackKey: 'python', projectKey: 'python-task-api' }),
    event({ at: NOW - 2 * DAY, uid: 'u1', name: 'exam_pass', trackKey: 'python' }),
    event({ at: NOW - 1 * DAY, uid: 'u1', name: 'certificate_issued', trackKey: 'python' }),
    event({ at: NOW - 3 * DAY, uid: 'u2', name: 'lesson_open', chapterKey: 'html-foundations', lessonKey: 'html-page-shell' }),
    event({ at: NOW - 3 * DAY, uid: 'u2', name: 'lesson_run', chapterKey: 'html-foundations', lessonKey: 'html-page-shell', passed: false, durationMs: 4000 }),
    event({ at: NOW - 2 * DAY, uid: 'u3', name: 'project_submit', trackKey: 'python', projectKey: 'python-task-api' }),
  ];

  it('计算五项漏斗与轨道数据', () => {
    const metrics = buildBetaMetrics([{ id: 'u1' }, { id: 'u2' }, { id: 'u3' }], events, NOW);
    expect(metrics.users).toEqual({ total: 3, active: 3, learners: 2 });
    expect(metrics.funnel.firstLesson).toEqual({ opened: 2, passed: 1, rate: 50 });
    expect(metrics.funnel.lessonRun).toEqual({
      runs: 3,
      passed: 1,
      failed: 2,
      rate: 33.3,
      p95Ms: 4000,
      avgMs: 2000,
      suspiciousPasses: 0,
    });
    expect(metrics.funnel.project).toEqual({ learners: 2, submitters: 1, rate: 50 });
    expect(metrics.funnel.retention7d).toEqual({ eligible: 1, retained: 1, rate: 100 });
    expect(metrics.funnel.certificate).toEqual({ learners: 2, earners: 1, rate: 50 });
    expect(metrics.tracks.find((track) => track.trackKey === 'vitest')).toMatchObject({
      opened: 2,
      runs: 3,
      passed: 1,
      rate: 33.3,
    });
    expect(metrics.outcomes).toMatchObject({
      lessonsPassed: 1,
      lessonLearners: 1,
      projectsSubmitted: 2,
      examPassers: 1,
      certificateEarners: 1,
    });
    expect(metrics.outcomes.tracks.find((track) => track.trackKey === 'vitest')).toMatchObject({
      lessonsPassed: 1,
      lessonLearners: 1,
      projectsSubmitted: 0,
      examPassers: 0,
      certificateEarners: 0,
    });
    expect(metrics.outcomes.tracks.find((track) => track.trackKey === 'python')).toMatchObject({
      lessonsPassed: 0,
      projectsSubmitted: 2,
      examPassers: 1,
      certificateEarners: 1,
    });
    expect(metrics.lessons[0]).toMatchObject({
      trackKey: 'vitest',
      chapterKey: 'html-foundations',
      lessonKey: 'html-page-shell',
      runs: 2,
      passed: 1,
      failed: 1,
      rate: 50,
      p95Ms: 4000,
    });
    expect(metrics.lessons[1]).toMatchObject({
      chapterKey: 'basics',
      lessonKey: 'first-test',
      runs: 1,
      failed: 1,
      p95Ms: 800,
    });
    expect(metrics.runtimes).toEqual([
      {
        runtime: 'vitest',
        label: 'Vitest（本机）',
        containerized: false,
        runs: 3,
        passed: 1,
        failed: 2,
        rate: 33.3,
        p95Ms: 4000,
        totalMinutes: 0.1,
      },
    ]);
    expect(metrics.daily).toHaveLength(14);
  });

  it('单独统计疑似异常通过', () => {
    const metrics = buildBetaMetrics(
      [{ id: 'u1' }],
      [event({ at: NOW, uid: 'u1', name: 'lesson_run', chapterKey: 'basics', lessonKey: 'first-test', passed: true, durationMs: 30, anomaly: 'fast_pass' })],
      NOW,
    );
    expect(metrics.funnel.lessonRun.suspiciousPasses).toBe(1);
    expect(metrics.funnel.lessonRun.passed).toBe(1);
  });

  it('没有事件时返回零值而不是 NaN', () => {
    const metrics = buildBetaMetrics([], [], NOW);
    expect(metrics.users.total).toBe(0);
    expect(metrics.funnel.lessonRun).toEqual({ runs: 0, passed: 0, failed: 0, rate: 0, p95Ms: 0, avgMs: 0, suspiciousPasses: 0 });
    expect(metrics.funnel.retention7d).toEqual({ eligible: 0, retained: 0, rate: 0 });
    expect(metrics.runtimes).toEqual([]);
    expect(metrics.outcomes).toMatchObject({
      lessonsPassed: 0,
      lessonLearners: 0,
      projectsSubmitted: 0,
      examPassers: 0,
      certificateEarners: 0,
    });
  });
});

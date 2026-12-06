import { describe, expect, it } from 'vitest';
import {
  INTERVIEW_RATING_LABELS,
  buildInterviewReport,
  ratingLabel,
  summarizeInterview,
} from '../src/pages/vitest-learn/interviewReport';
import { interviewQuestions, interviewTracks } from '../src/content/interview';

const generatedAt = new Date('2026-12-06T02:00:00Z').getTime();

describe('面试自评聚合', () => {
  it('只统计有效题目和 0–3 分，平均分按已自评题目计算', () => {
    const summary = summarizeInterview({
      'fe-event-loop': 2,
      'qa-flaky': 0,
      'not-a-question': 3,
      'fe-react-state': 9,
    });

    expect(summary.total).toBe(interviewQuestions.length);
    expect(summary.rated).toBe(2);
    expect(summary.average).toBe(1);
    expect(summary.weak.map((question) => question.id)).toEqual(['qa-flaky']);
    expect(summary.byTrack.find((track) => track.key === 'frontend')?.rated).toBe(1);
    expect(summary.byTrack.find((track) => track.key === 'testing')?.rated).toBe(1);
    expect(summary.byTrack.find((track) => track.key === 'java')?.rated).toBe(0);
  });

  it('评分文案覆盖 0–3 与未自评', () => {
    expect(INTERVIEW_RATING_LABELS).toEqual(['未准备', '能说概念', '能结合项目', '能应对追问']);
    expect(ratingLabel(0)).toBe('未准备');
    expect(ratingLabel(1)).toBe('能说概念');
    expect(ratingLabel(2)).toBe('能结合项目');
    expect(ratingLabel(3)).toBe('能应对追问');
    expect(ratingLabel(undefined)).toBe('未自评');
  });
});

describe('面试自评报告', () => {
  it('只输出已自评题目、补充笔记和待补清单', () => {
    const markdown = buildInterviewReport({
      learnerName: '张三',
      generatedAt,
      ratings: {
        'fe-event-loop': 2,
        'qa-flaky': 0,
      },
      notes: {
        'fe-event-loop': '在 StackGym 里做过事件循环的可视化实验。',
      },
    });

    expect(markdown).toContain('# 张三 · 模拟面试自评');
    expect(markdown).toContain('已自评：2/40');
    expect(markdown).toContain('平均自评：1.0/3');
    expect(markdown).toContain('待补（≤1 分）：1');
    expect(markdown).toContain('### 前端开发 · 事件循环与宏微任务 [2/3 能结合项目]');
    expect(markdown).toContain('我的补充：在 StackGym 里做过事件循环的可视化实验。');
    expect(markdown).toContain('## 待补清单');
    expect(markdown).toContain('测试工程 · Flaky 测试治理（未准备）');
    expect(markdown).not.toContain('React 状态更新与闭包 [');
  });

  it('没有自评时给出下一步提示', () => {
    const markdown = buildInterviewReport({
      learnerName: '',
      generatedAt,
      ratings: {},
    });

    expect(markdown).toContain('# StackGym 学员 · 模拟面试自评');
    expect(markdown).toContain('已自评：0/40');
    expect(markdown).toContain('暂无自评');
    expect(markdown).not.toContain('## 待补清单');
  });

  it('题库覆盖四条轨道且每题都有答题要点', () => {
    expect(interviewTracks.map((track) => track.key)).toEqual(['frontend', 'testing', 'python', 'java']);
    expect(interviewQuestions).toHaveLength(40);
    for (const track of interviewTracks) {
      expect(interviewQuestions.filter((question) => question.track === track.key)).toHaveLength(10);
    }
    expect(interviewQuestions.every((question) => question.points.length >= 3)).toBe(true);
  });
});

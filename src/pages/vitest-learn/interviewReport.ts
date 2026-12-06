/**
 * 模拟面试自评的聚合与 Markdown 导出（纯函数）。
 */
import {
  interviewQuestions,
  interviewTracks,
  type InterviewQuestion,
  type InterviewTrackKey,
} from '../../content/interview';

export const INTERVIEW_RATING_LABELS = [
  '未准备',
  '能说概念',
  '能结合项目',
  '能应对追问',
] as const;

export interface InterviewTrackSummary {
  key: InterviewTrackKey;
  label: string;
  rated: number;
  total: number;
  average: number | null;
}

export interface InterviewSummary {
  total: number;
  rated: number;
  average: number | null;
  weak: InterviewQuestion[];
  byTrack: InterviewTrackSummary[];
}

function isScore(value: unknown): value is number {
  return typeof value === 'number' && value >= 0 && value <= 3;
}

export function ratingLabel(score: number | null | undefined): string {
  if (!isScore(score)) return '未自评';
  return INTERVIEW_RATING_LABELS[Math.round(score)];
}

export function summarizeInterview(
  ratings: Record<string, number>,
  questions: InterviewQuestion[] = interviewQuestions,
): InterviewSummary {
  const byId = new Map(questions.map((question) => [question.id, question]));
  const ratedQuestions = Object.entries(ratings)
    .filter(([id, score]) => byId.has(id) && isScore(score))
    .map(([id, score]) => ({ question: byId.get(id)!, score }));
  const average = ratedQuestions.length
    ? ratedQuestions.reduce((sum, item) => sum + item.score, 0) / ratedQuestions.length
    : null;

  const byTrack = interviewTracks.map((track) => {
    const trackQuestions = questions.filter((question) => question.track === track.key);
    const trackRatings = ratedQuestions.filter((item) => item.question.track === track.key);
    return {
      key: track.key,
      label: track.label,
      rated: trackRatings.length,
      total: trackQuestions.length,
      average: trackRatings.length
        ? trackRatings.reduce((sum, item) => sum + item.score, 0) / trackRatings.length
        : null,
    };
  });

  return {
    total: questions.length,
    rated: ratedQuestions.length,
    average,
    weak: ratedQuestions
      .filter((item) => item.score <= 1)
      .map((item) => item.question),
    byTrack,
  };
}

export interface InterviewReportInput {
  learnerName?: string | null;
  generatedAt: number;
  questions?: InterviewQuestion[];
  ratings: Record<string, number>;
  notes?: Record<string, string>;
}

function oneLine(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function formatDate(value: number): string {
  return new Date(value).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

function formatAverage(value: number | null): string {
  return value === null ? '—' : `${value.toFixed(1)}/3`;
}

function trackLabel(key: InterviewTrackKey): string {
  return interviewTracks.find((track) => track.key === key)?.label ?? key;
}

export function buildInterviewReport(input: InterviewReportInput): string {
  const questions = input.questions ?? interviewQuestions;
  const notes = input.notes ?? {};
  const summary = summarizeInterview(input.ratings, questions);
  const rated = questions
    .filter((question) => isScore(input.ratings[question.id]))
    .map((question) => ({
      question,
      score: input.ratings[question.id],
      note: oneLine(notes[question.id] ?? ''),
    }));

  const lines: string[] = [
    `# ${oneLine(input.learnerName || 'StackGym 学员')} · 模拟面试自评`,
    '',
    `> 生成时间：${formatDate(input.generatedAt)} · 自评只代表当前准备度，不等同于面试结果`,
    '',
    '## 概览',
    '',
    `- 已自评：${summary.rated}/${summary.total}`,
    `- 平均自评：${formatAverage(summary.average)}`,
    `- 待补（≤1 分）：${summary.weak.length}`,
    '',
    '## 分轨准备度',
    '',
  ];

  for (const track of summary.byTrack) {
    lines.push(`- ${track.label}：${track.rated}/${track.total} · 平均 ${formatAverage(track.average)}`);
  }
  lines.push('', '## 自评明细', '');

  if (!rated.length) {
    lines.push('暂无自评。先回到页面给题目打分，再生成报告。', '');
  } else {
    for (const item of rated) {
      const { question, score, note } = item;
      lines.push(`### ${trackLabel(question.track)} · ${question.title} [${score}/3 ${ratingLabel(score)}]`);
      lines.push(`- 问题：${oneLine(question.prompt)}`);
      if (note) lines.push(`- 我的补充：${note}`);
      lines.push('');
    }
  }

  if (summary.weak.length) {
    lines.push('## 待补清单', '');
    for (const question of summary.weak) {
      lines.push(`- ${trackLabel(question.track)} · ${question.title}（${ratingLabel(input.ratings[question.id])}）`);
    }
    lines.push('');
  }

  return `${lines.join('\n').trim()}\n`;
}

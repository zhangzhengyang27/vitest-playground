/**
 * AI 生成测试审阅：服务端判分
 *
 * 客户端只拿到“待审阅代码 + 可选问题清单”，correct/explanation 只在提交后返回。
 * 评分：命中正确问题得分，选错扣分，最低 0；满分 100。
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { ReviewResult } from './src/pages/vitest-learn/types';
import { findLesson } from './vitestServerRunner';

interface ReviewBody {
  chapterKey?: unknown;
  lessonKey?: unknown;
  selected?: unknown;
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function readBody(req: IncomingMessage): Promise<ReviewBody> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 256 * 1024) {
        req.destroy();
        reject(new Error('请求体过大'));
      }
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(data) as ReviewBody);
      } catch {
        reject(new Error('请求体不是合法 JSON'));
      }
    });
    req.on('error', reject);
  });
}

export function gradeReview(
  correct: string[],
  selected: string[],
  explanation: string,
): ReviewResult {
  const correctSet = new Set(correct);
  const unique = [...new Set(selected.filter((s) => typeof s === 'string'))];
  const hits = unique.filter((s) => correctSet.has(s)).length;
  const wrong = unique.filter((s) => !correctSet.has(s)).length;
  const total = correct.length;
  const score = total === 0 ? 0 : Math.max(0, Math.round(((hits - wrong) / total) * 100));
  return {
    success: score >= 80,
    score,
    selected: unique,
    correct,
    total,
    explanation,
  };
}

export async function handleReview(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }
  let body: ReviewBody;
  try {
    body = await readBody(req);
  } catch (e) {
    sendJson(res, 400, { success: false, score: 0, selected: [], correct: [], total: 0, explanation: e instanceof Error ? e.message : '请求无效' });
    return;
  }
  if (
    typeof body.chapterKey !== 'string' ||
    typeof body.lessonKey !== 'string' ||
    !Array.isArray(body.selected) ||
    body.selected.length > 20 ||
    body.selected.some((s) => typeof s !== 'string' || s.length > 80)
  ) {
    sendJson(res, 400, { success: false, score: 0, selected: [], correct: [], total: 0, explanation: '需要 chapterKey / lessonKey / selected(string[])' });
    return;
  }
  const lesson = findLesson(body.chapterKey, body.lessonKey);
  if (!lesson?.review?.correct || !lesson.review.issues) {
    sendJson(res, 404, { success: false, score: 0, selected: [], correct: [], total: 0, explanation: '未知审阅课时' });
    return;
  }
  sendJson(res, 200, gradeReview(lesson.review.correct, body.selected as string[], lesson.review.explanation ?? ''));
}

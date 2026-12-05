/**
 * 变异测试实验室（轻量、确定性，不依赖 Stryker）
 *
 * 做法：对课时提供的被测源码逐条施加一个“小改动”（变异体），
 * 用学习者写的测试跑一遍；测试失败=杀死（killed），测试仍通过=存活（survived）。
 * mutation score = killed / total * 100。
 *
 * 只使用用户可见测试，不把 hiddenGrader 计入变异得分，避免“隐藏测试帮忙杀变异体”造成虚高。
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { MutationMutant, MutationResult } from './src/pages/vitest-learn/types';
import { buildLessonFiles, findLesson, runInSandbox, runWithSlot } from './vitestServerRunner';

interface MutationBody {
  chapterKey?: unknown;
  lessonKey?: unknown;
  code?: unknown;
}

export interface GeneratedMutant {
  id: string;
  description: string;
  line: number;
  source: string;
}

const OPERATORS: Array<{
  name: string;
  pattern: RegExp;
  replace: (m: string) => string;
}> = [
  { name: '比较符 === → !==', pattern: /===/g, replace: () => '!==' },
  { name: '比较符 !== → ===', pattern: /!==/g, replace: () => '===' },
  { name: '比较符 >= → >', pattern: />=/g, replace: () => '>' },
  { name: '比较符 <= → <', pattern: /<=/g, replace: () => '<' },
  { name: '比较符 > → >=', pattern: />/g, replace: () => '>=' },
  { name: '比较符 < → <=', pattern: /</g, replace: () => '<=' },
  { name: '逻辑与 && → ||', pattern: /&&/g, replace: () => '||' },
  { name: '逻辑或 || → &&', pattern: /\|\|/g, replace: () => '&&' },
  { name: '算术 + → -', pattern: /(?<![+="'`])\+(?![+=])/g, replace: () => '-' },
  { name: '算术 - → +', pattern: /(?<![-\d"'`])-(?![-=>])/g, replace: () => '+' },
  { name: '布尔 true → false', pattern: /\btrue\b/g, replace: () => 'false' },
  { name: '布尔 false → true', pattern: /\bfalse\b/g, replace: () => 'true' },
];

/** 跳过注释、import/export、空行，避免生成无意义或直接语法错误的变异体 */
function isMutableLine(line: string): boolean {
  const t = line.trim();
  if (!t || t.startsWith('//') || t.startsWith('/*') || t.startsWith('*')) return false;
  if (/^(import|export)\b/.test(t)) return false;
  if (/^\/\//.test(t)) return false;
  return true;
}

/**
 * 生成至多 max 个变异体；同一个位置只取第一个可应用的算子，保证确定性。
 */
export function generateMutants(source: string, max = 6): GeneratedMutant[] {
  const lines = source.split('\n');
  const mutants: GeneratedMutant[] = [];
  const used = new Set<string>();
  for (let i = 0; i < lines.length && mutants.length < max; i++) {
    const line = lines[i];
    if (!isMutableLine(line)) continue;
    for (const op of OPERATORS) {
      if (mutants.length >= max) break;
      const match = op.pattern.exec(line);
      op.pattern.lastIndex = 0;
      if (!match || match.index === undefined) continue;
      const key = `${i}:${match.index}:${op.name}`;
      if (used.has(key)) continue;
      const mutatedLine = line.slice(0, match.index) + op.replace(match[0]) + line.slice(match.index + match[0].length);
      if (mutatedLine === line) continue;
      used.add(key);
      const next = [...lines];
      next[i] = mutatedLine;
      mutants.push({
        id: `m${mutants.length + 1}`,
        description: `${op.name}（第 ${i + 1} 行）`,
        line: i + 1,
        source: next.join('\n'),
      });
      break; // 同一行只生成一个变异体，避免互相叠加
    }
  }
  return mutants;
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function readBody(req: IncomingMessage): Promise<MutationBody> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 512 * 1024) {
        req.destroy();
        reject(new Error('请求体过大'));
      }
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(data) as MutationBody);
      } catch {
        reject(new Error('请求体不是合法 JSON'));
      }
    });
    req.on('error', reject);
  });
}

/** 用不含 hiddenGrader 的文件集跑一次，确保变异得分只反映用户测试 */
function filesForRun(
  lesson: NonNullable<ReturnType<typeof findLesson>>,
  testCode: string,
  sourceOverride?: string,
): Record<string, string> {
  const files = buildLessonFiles(lesson, testCode);
  delete files['lesson.hidden.spec.ts'];
  if (sourceOverride && lesson.mutation) files[lesson.mutation.sourceFile] = sourceOverride;
  return files;
}

export async function evaluateMutation(
  lesson: NonNullable<ReturnType<typeof findLesson>>,
  testCode: string,
  maxMutants = lesson.mutation?.maxMutants ?? 6,
): Promise<MutationResult> {
  if (!lesson.mutation) {
    return {
      success: false,
      score: 0,
      total: 0,
      killed: 0,
      survived: 0,
      baselinePassed: false,
      mutants: [],
      output: '该课时没有配置变异测试',
    };
  }
  // 基线：用户测试必须先全部通过，否则变异得分无意义
  const baseline = await runInSandbox(filesForRun(lesson, testCode), { coverage: false });
  if (!baseline.success || baseline.failed > 0) {
    return {
      success: false,
      score: 0,
      total: 0,
      killed: 0,
      survived: 0,
      baselinePassed: false,
      mutants: [],
      output: `基线测试未通过，先让所有测试变绿再运行变异测试。\n\n${baseline.output.slice(0, 2000)}`,
    };
  }

  const generated = generateMutants(lesson.mutation.source, Math.min(maxMutants, 10));
  const mutants: MutationMutant[] = [];
  for (const g of generated) {
    const r = await runInSandbox(filesForRun(lesson, testCode, g.source), { coverage: false });
    mutants.push({
      id: g.id,
      description: g.description,
      line: g.line,
      status: r.failed > 0 || !r.success ? 'killed' : 'survived',
    });
  }
  const killed = mutants.filter((m) => m.status === 'killed').length;
  const total = mutants.length;
  const score = total === 0 ? 0 : Math.round((killed / total) * 100);
  return {
    success: score >= lesson.mutation.threshold,
    score,
    total,
    killed,
    survived: total - killed,
    baselinePassed: true,
    mutants,
    output: `变异得分 ${score}%（阈值 ${lesson.mutation.threshold}%）`,
  };
}

export async function handleRunMutation(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }
  let body: MutationBody;
  try {
    body = await readBody(req);
  } catch (e) {
    sendJson(res, 400, { success: false, output: e instanceof Error ? e.message : '请求无效' });
    return;
  }
  if (typeof body.chapterKey !== 'string' || typeof body.lessonKey !== 'string' || typeof body.code !== 'string') {
    sendJson(res, 400, { success: false, output: '需要 chapterKey / lessonKey / code' });
    return;
  }
  const lesson = findLesson(body.chapterKey, body.lessonKey);
  if (!lesson?.mutation) {
    sendJson(res, 404, { success: false, output: '未知变异测试课时' });
    return;
  }
  const targetLesson = lesson;
  const testCode = body.code;
  // 变异测试会连跑多次，占一个全局运行槽位，避免绕过 2 并发上限
  try {
    const result = await runWithSlot(() => evaluateMutation(targetLesson, testCode));
    sendJson(res, 200, result);
  } catch (e) {
    const msg = e instanceof Error ? e.message : '变异测试失败';
    sendJson(res, msg === 'RUNNER_BUSY' ? 429 : 500, { success: false, output: '运行排队已满，请稍后再试' });
  }
}

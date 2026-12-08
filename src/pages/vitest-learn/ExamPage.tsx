/**
 * 结业考试：服务端随机组卷 + 服务端判分。
 * 前端只拿到题干/选项；提交后由 /api/exam 返回分数、正确答案与解析。
 */
import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Progress, Radio, Segmented, Space, Spin, Typography, message } from 'antd';
import { ReloadOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import { useAuth } from './auth';
import { usePageMeta } from '../../usePageMeta';
import { tracks } from './publicData';
import { getTrackMeta } from './trackCatalog';
import type { TrackKey } from './types';
import styles from './welcome.module.css';

const { Paragraph, Text } = Typography;
const RESULT_KEY = 'vitest-playground-exam-result-v1';
const EXAM_TRACKS = tracks.filter((track) => track.chapters.length > 0);
type FrontendBankKey = 'frontend' | 'vitest';

function initialTrack(): TrackKey {
  const requested = new URLSearchParams(window.location.search).get('track');
  return EXAM_TRACKS.some((track) => track.key === requested) ? (requested as TrackKey) : 'vitest';
}

function initialBank(trackKey: TrackKey): FrontendBankKey {
  if (trackKey !== 'vitest') return 'frontend';
  const requested = new URLSearchParams(window.location.search).get('bank');
  return requested === 'vitest' ? 'vitest' : 'frontend';
}

function resultKey(trackKey: TrackKey, bankKey: FrontendBankKey) {
  if (trackKey === 'vitest' && bankKey === 'frontend') return RESULT_KEY;
  return `${RESULT_KEY}-${trackKey}-${bankKey}`;
}

interface ExamQuestion {
  id: string;
  prompt: string;
  options: string[];
}

interface ExamPaper {
  examId: string;
  expiresAt: number;
  total: number;
  passScore: number;
  bankKey: FrontendBankKey;
  questions: ExamQuestion[];
}

interface ExamDetail {
  id: string;
  selected: number;
  correct: number;
  ok: boolean;
}

interface ExamResult {
  score: number;
  passed: boolean;
  total: number;
  correct: number;
  bankKey?: FrontendBankKey;
  details: ExamDetail[];
  explanations: Record<string, string>;
}

export default function ExamPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [trackKey, setTrackKey] = useState<TrackKey>(initialTrack);
  const [bankKey, setBankKey] = useState<FrontendBankKey>(() => initialBank(initialTrack()));
  const [paper, setPaper] = useState<ExamPaper | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<ExamResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const trackMeta = getTrackMeta(trackKey);

  const isTestingBank = trackKey === 'vitest' && bankKey === 'vitest';
  usePageMeta(
    isTestingBank
      ? '测试专项 结业考试 | StackGym 全栈训练场'
      : `${trackMeta.shortTitle} 结业考试 | StackGym 全栈训练场`,
    isTestingBank
      ? '服务端随机组卷、服务端判分，10 题 80 分通过，检验 Vitest、Playwright 与测试策略的掌握。'
      : `服务端随机组卷、服务端判分，10 题 80 分通过，检验你对${trackMeta.shortTitle}核心知识的掌握。`,
  );

  const startExam = useCallback(async () => {
    setLoading(true);
    setError('');
    setResult(null);
    setAnswers({});
    setPaper(null);
    try {
      const bankQuery = trackKey === 'vitest' ? `&bank=${encodeURIComponent(bankKey)}` : '';
      const resp = await fetch(`/api/exam?track=${encodeURIComponent(trackKey)}${bankQuery}`);
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '组卷失败');
      setPaper((await resp.json()) as ExamPaper);
    } catch (e) {
      setError(e instanceof Error ? e.message : '组卷失败');
      setPaper(null);
    } finally {
      setLoading(false);
    }
  }, [trackKey, bankKey]);

  useEffect(() => {
    void startExam();
  }, [startExam]);

  const changeTrack = (next: TrackKey) => {
    const nextBank: FrontendBankKey = next === 'vitest' ? 'frontend' : 'frontend';
    setTrackKey(next);
    setBankKey(nextBank);
    setPaper(null);
    setResult(null);
    setAnswers({});
    setError('');
    navigate(
      `/exam?track=${encodeURIComponent(next)}${next === 'vitest' ? `&bank=${nextBank}` : ''}`,
      { replace: true },
    );
  };

  const changeBank = (next: FrontendBankKey) => {
    setBankKey(next);
    setPaper(null);
    setResult(null);
    setAnswers({});
    setError('');
    navigate(`/exam?track=${encodeURIComponent(trackKey)}&bank=${next}`, { replace: true });
  };

  const submit = async () => {
    if (!paper) return;
    if (Object.keys(answers).length < paper.questions.length) {
      message.warning('还有题目没有作答');
      return;
    }
    setSubmitting(true);
    try {
      const resp = await fetch('/api/exam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examId: paper.examId, answers }),
      });
      if (!resp.ok) {
        const data = (await resp.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? `提交失败（${resp.status}）`);
      }
      const data = (await resp.json()) as ExamResult;
      setResult(data);
      localStorage.setItem(
        resultKey(trackKey, bankKey),
        JSON.stringify({ score: data.score, total: data.total, at: Date.now(), examId: paper.examId, server: true, trackKey, bankKey }),
      );
      if (data.passed) message.success('考试通过，可以生成结业证书了');
      else message.info('还没到 80 分，看看解析再来一次');
    } catch (e) {
      message.error(e instanceof Error ? e.message : '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h1 className={styles.sectionTitle}>
            <SafetyCertificateOutlined /> {isTestingBank ? '测试专项' : trackMeta.shortTitle} 结业考试
          </h1>
          <span className={styles.sectionHint}>服务端组卷 · 10 题 · 80 分通过</span>
        </div>

        <Segmented
          block
          value={trackKey}
          options={EXAM_TRACKS.map((track) => ({ label: track.shortTitle, value: track.key }))}
          onChange={(value) => changeTrack(value as TrackKey)}
          style={{ marginBottom: 16 }}
        />

        {trackKey === 'vitest' && (
          <Segmented
            block
            value={bankKey}
            options={[
              { label: '前端基础', value: 'frontend' },
              { label: '测试专项', value: 'vitest' },
            ]}
            onChange={(value) => changeBank(value as FrontendBankKey)}
            style={{ marginBottom: 16 }}
          />
        )}

        <Paragraph type="secondary" style={{ marginTop: 0 }}>
          {trackKey === 'vitest'
            ? bankKey === 'frontend'
              ? '前端基础题库覆盖 HTML、CSS、JavaScript、TypeScript、React 与 Next.js；通过后用于前端开发结业证书。'
              : '测试专项题库覆盖 Vitest、Mock、异步、覆盖率、测试策略与 Playwright；通过后用于测试工程师证书。'
            : `Python/Java 轨道覆盖各自核心课与项目知识；每次随机抽 10 题，80 分通过。`}
        </Paragraph>

        <Alert
          type="info"
          showIcon
          title="服务端判分"
          description={
            user
              ? `已登录 ${user.name}：本次成绩会保存到账号，可用于生成可核验的证书。`
              : '题目和答案只存在于服务端，前端无法提前读取；登录后成绩会保存到账号。'
          }
        />

        {loading && (
          <Card style={{ marginTop: 16 }}>
            <Space>
              <Spin />
              <Text>正在从服务端组卷…</Text>
            </Space>
          </Card>
        )}

        {!loading && error && (
          <Alert
            style={{ marginTop: 16 }}
            type="error"
            showIcon
            title="考试暂时不可用"
            description={error}
            action={<Button onClick={() => void startExam()}>重试</Button>}
          />
        )}

        {result && paper && (
          <Card style={{ marginTop: 16 }}>
            <Space align="center" size={20} wrap>
              <Progress
                type="circle"
                percent={result.score}
                size={84}
                status={result.passed ? 'success' : 'exception'}
              />
              <div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>
                  {result.passed ? '通过' : '未通过'} · {result.score} 分
                </div>
                <Text type="secondary">
                  答对 {result.correct}/{result.total} 题 · 服务端判定
                </Text>
              </div>
              <Space>
                <Button icon={<ReloadOutlined />} onClick={() => void startExam()}>
                  再考一次
                </Button>
                {result.passed && (
                  <Button
                    type="primary"
                    onClick={() =>
                      navigate(
                        trackKey === 'vitest' && bankKey === 'vitest'
                          ? '/testing/certificate'
                          : `/certificate?track=${encodeURIComponent(trackKey)}`,
                      )
                    }
                  >
                    去生成证书
                  </Button>
                )}
              </Space>
            </Space>
          </Card>
        )}

        {!loading && paper && (
          <div style={{ marginTop: 16 }}>
            {paper.questions.map((q, index) => {
              const chosen = answers[q.id];
              const detail = result?.details.find((d) => d.id === q.id);
              const showAnswer = Boolean(result && detail);
              return (
                <Card key={q.id} size="small" style={{ marginBottom: 12 }}>
                  <Paragraph strong>
                    {index + 1}. {q.prompt}
                  </Paragraph>
                  <Radio.Group
                    value={chosen}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value as number }))}
                    disabled={Boolean(result)}
                  >
                    <Space orientation="vertical">
                      {q.options.map((opt, i) => {
                        const isCorrect = showAnswer && detail?.correct === i;
                        const isWrong = showAnswer && detail?.selected === i && !detail?.ok;
                        return (
                          <Radio key={i} value={i}>
                            <span style={{ color: isCorrect ? 'var(--success)' : isWrong ? 'var(--danger)' : undefined }}>
                              {opt}
                              {isCorrect ? ' ✓' : isWrong ? ' ✗' : ''}
                            </span>
                          </Radio>
                        );
                      })}
                    </Space>
                  </Radio.Group>
                  {detail && (
                    <Paragraph type="secondary" style={{ marginTop: 8, marginBottom: 0 }}>
                      解析：{result?.explanations[q.id] ?? '见题库解析'}
                    </Paragraph>
                  )}
                </Card>
              );
            })}

            {!result && (
              <Button type="primary" size="large" loading={submitting} onClick={() => void submit()}>
                提交试卷（服务端判分）
              </Button>
            )}
          </div>
        )}

        {paper && (
          <Paragraph type="secondary" style={{ marginTop: 12 }}>
            试卷有效期至 {new Date(paper.expiresAt).toLocaleTimeString('zh-CN')}；提交后会话立即失效。
          </Paragraph>
        )}
      </section>
    </AppLayout>
  );
}

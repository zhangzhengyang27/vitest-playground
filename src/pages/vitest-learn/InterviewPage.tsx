/**
 * 模拟面试题库与自评表：自评只保存在本机 localStorage，不上传服务端。
 */
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Collapse,
  Empty,
  Input,
  Modal,
  Popconfirm,
  Progress,
  Segmented,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  ClearOutlined,
  CopyOutlined,
  DownloadOutlined,
  FileTextOutlined,
  ReadOutlined,
} from '@ant-design/icons';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { useAuth } from './auth';
import {
  interviewQuestions,
  interviewTracks,
  type InterviewLevel,
  type InterviewTrackKey,
} from '../../content/interview';
import {
  INTERVIEW_RATING_LABELS,
  buildInterviewReport,
  ratingLabel,
  summarizeInterview,
} from './interviewReport';

const { Paragraph, Text } = Typography;
const STORAGE_KEY = 'testlab-interview-assessment-v1';

interface StoredAssessment {
  ratings: Record<string, number>;
  notes: Record<string, string>;
}

function readStoredAssessment(): StoredAssessment {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ratings: {}, notes: {} };
    const parsed = JSON.parse(raw) as Partial<StoredAssessment>;
    const ratings: Record<string, number> = {};
    for (const [id, score] of Object.entries(parsed.ratings ?? {})) {
      if (typeof score === 'number' && score >= 0 && score <= 3) {
        ratings[id] = Math.round(score);
      }
    }
    const notes: Record<string, string> = {};
    for (const [id, note] of Object.entries(parsed.notes ?? {})) {
      if (typeof note === 'string') notes[id] = note;
    }
    return { ratings, notes };
  } catch {
    return { ratings: {}, notes: {} };
  }
}

function trackColor(key: InterviewTrackKey): string {
  return interviewTracks.find((track) => track.key === key)?.color ?? 'default';
}

export default function InterviewPage() {
  const { user } = useAuth();
  const stored = useMemo(readStoredAssessment, []);
  const [ratings, setRatings] = useState<Record<string, number>>(stored.ratings);
  const [notes, setNotes] = useState<Record<string, string>>(stored.notes);
  const [trackFilter, setTrackFilter] = useState<'all' | InterviewTrackKey>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | InterviewLevel>('all');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState('');

  usePageMeta(
    '模拟面试与自评 | StackGym',
    '按前端、测试、Python 与 Java 轨道练习面试题，记录自评和项目例子，生成可复盘的 Markdown 报告。',
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ratings, notes }));
    } catch {
      // 浏览器禁用本地存储时仍允许当前页面内练习。
    }
  }, [ratings, notes]);

  const summary = useMemo(() => summarizeInterview(ratings), [ratings]);
  const notesCount = interviewQuestions.filter((question) => (notes[question.id] ?? '').trim()).length;
  const filtered = useMemo(
    () => interviewQuestions.filter((question) => (
      (trackFilter === 'all' || question.track === trackFilter)
      && (levelFilter === 'all' || question.level === levelFilter)
    )),
    [trackFilter, levelFilter],
  );

  const updateRating = (id: string, score: number) => {
    setRatings((previous) => ({ ...previous, [id]: score }));
  };

  const updateNote = (id: string, note: string) => {
    setNotes((previous) => ({ ...previous, [id]: note }));
  };

  const clearAll = () => {
    setRatings({});
    setNotes({});
    message.success('已清空本机自评');
  };

  const openReport = () => {
    if (!summary.rated) {
      message.info('先给至少一道题打分，再生成报告');
      return;
    }
    setReportText(buildInterviewReport({
      learnerName: user?.name,
      generatedAt: Date.now(),
      ratings,
      notes,
    }));
    setReportOpen(true);
  };

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      message.success('已复制面试自评报告');
    } catch {
      message.warning('浏览器不允许自动复制，请在预览框中手动全选复制');
    }
  };

  const downloadReport = () => {
    if (!reportText) return;
    const blob = new Blob([reportText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `stackgym-interview-assessment-${new Date().toISOString().slice(0, 10)}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div>
            <Tag icon={<ReadOutlined />}>面试准备</Tag>
            <h1 style={{ margin: '10px 0 8px', fontSize: 32, fontWeight: 590, letterSpacing: '-0.035em', color: '#17181a' }}>模拟面试与自评</h1>
            <Paragraph style={{ maxWidth: 780, margin: 0, color: '#4b5058', lineHeight: 1.75, fontSize: 13 }}>
              {interviewQuestions.length} 道前端、测试、Python 与 Java 面试题。先自己回答，再看答题要点和追问，用 0–3 分记录准备度；
              自评只保存在本机浏览器，不会上传或公开。
            </Paragraph>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button type="primary" icon={<FileTextOutlined />} onClick={openReport} disabled={!summary.rated}>
              导出报告
            </Button>
            <Popconfirm
              title="清空全部自评和补充？"
              description="只会清空本机浏览器里的记录。"
              okText="清空"
              cancelText="取消"
              onConfirm={clearAll}
            >
              <Button icon={<ClearOutlined />} disabled={!summary.rated && notesCount === 0}>清空自评</Button>
            </Popconfirm>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 20 }}>
          <Card size="small" styles={{ body: { padding: 16 } }}>
            <Text type="secondary">已自评</Text>
            <div style={{ fontSize: 28, fontWeight: 590, letterSpacing: '-0.03em', color: '#17181a', margin: '4px 0' }}>
              {summary.rated}/{summary.total}
            </div>
            <Progress percent={summary.total ? Math.round((summary.rated / summary.total) * 100) : 0} showInfo={false} size="small" />
          </Card>
          <Card size="small" styles={{ body: { padding: 16 } }}>
            <Text type="secondary">平均自评</Text>
            <div style={{ fontSize: 28, fontWeight: 590, letterSpacing: '-0.03em', color: '#5e6ad2', margin: '4px 0' }}>
              {summary.average === null ? '—' : summary.average.toFixed(1)}
              <span style={{ fontSize: 16, fontWeight: 500, color: 'var(--ink-muted)' }}> / 3</span>
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>分数越高，越接近能应对追问</Text>
          </Card>
          <Card size="small" styles={{ body: { padding: 16 } }}>
            <Text type="secondary">待补题目</Text>
            <div style={{ fontSize: 28, fontWeight: 590, letterSpacing: '-0.03em', color: 'var(--warning)', margin: '4px 0' }}>{summary.weak.length}</div>
            <Text type="secondary" style={{ fontSize: 12 }}>自评为 0 或 1 分的题目</Text>
          </Card>
          <Card size="small" styles={{ body: { padding: 16 } }}>
            <Text type="secondary">已写项目例子</Text>
            <div style={{ fontSize: 28, fontWeight: 590, letterSpacing: '-0.03em', color: '#5e6ad2', margin: '4px 0' }}>{notesCount}</div>
            <Text type="secondary" style={{ fontSize: 12 }}>有补充笔记的题目数</Text>
          </Card>
        </div>

        <Card size="small" style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <Space size="large" wrap>
              <Space>
                <Text type="secondary">轨道</Text>
                <Segmented
                  size="small"
                  value={trackFilter}
                  onChange={(value) => setTrackFilter(value as 'all' | InterviewTrackKey)}
                  options={[
                    { label: '全部', value: 'all' },
                    ...interviewTracks.map((track) => ({ label: track.shortLabel, value: track.key })),
                  ]}
                />
              </Space>
              <Space>
                <Text type="secondary">难度</Text>
                <Segmented
                  size="small"
                  value={levelFilter}
                  onChange={(value) => setLevelFilter(value as 'all' | InterviewLevel)}
                  options={[
                    { label: '全部', value: 'all' },
                    { label: '基础', value: '基础' },
                    { label: '进阶', value: '进阶' },
                  ]}
                />
              </Space>
            </Space>
            <Text type="secondary" style={{ fontSize: 12 }}>
              0 未准备 · 1 能说概念 · 2 能结合项目 · 3 能应对追问
            </Text>
          </div>
        </Card>

        <Card size="small" title="分轨准备度" style={{ marginTop: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {summary.byTrack.map((track) => (
              <div key={track.key}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <Text strong>{track.label}</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>{track.rated}/{track.total}</Text>
                </div>
                <Progress
                  percent={track.total ? Math.round((track.rated / track.total) * 100) : 0}
                  showInfo={false}
                  size="small"
                  strokeColor="#6b7280"
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  平均 {track.average === null ? '—' : `${track.average.toFixed(1)}/3`}
                </Text>
              </div>
            ))}
          </div>
        </Card>

        {filtered.length === 0 ? (
          <Card style={{ marginTop: 16 }}>
            <Empty description="当前筛选下没有题目" />
          </Card>
        ) : (
          <div style={{ marginTop: 16 }}>
            <div style={{ marginBottom: 8 }}>
              <Text type="secondary">当前显示 {filtered.length} 道题</Text>
            </div>
            {filtered.map((question) => {
              const score = ratings[question.id];
              return (
                <Card key={question.id} size="small" style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <div style={{ flex: '1 1 420px', minWidth: 0 }}>
                      <Space size={8} wrap>
                        <Tag color={trackColor(question.track)}>
                          {interviewTracks.find((track) => track.key === question.track)?.label ?? question.track}
                        </Tag>
                        <Tag color={question.level === '进阶' ? 'gold' : 'default'}>{question.level}</Tag>
                        <Text strong>{question.title}</Text>
                      </Space>
                      <Paragraph style={{ margin: '8px 0 0', color: 'var(--ink-secondary)' }}>{question.prompt}</Paragraph>
                    </div>
                    <div style={{ flex: '0 0 auto' }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>自评 {ratingLabel(score)}</Text>
                      <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                        {[0, 1, 2, 3].map((value) => (
                          <Button
                            key={value}
                            size="small"
                            type={score === value ? 'primary' : 'default'}
                            aria-pressed={score === value}
                            onClick={() => updateRating(question.id, value)}
                            style={{ minWidth: 32, paddingInline: 8 }}
                          >
                            {value}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <Collapse
                    ghost
                    size="small"
                    style={{ marginTop: 8 }}
                    items={[{
                      key: 'points',
                      label: '查看答题要点与追问',
                      children: (
                        <div>
                          <ul style={{ margin: '0 0 8px', paddingLeft: 20, color: 'var(--ink-secondary)', lineHeight: 1.9 }}>
                            {question.points.map((point) => <li key={point}>{point}</li>)}
                          </ul>
                          {question.followUps?.length ? (
                            <Alert
                              type="info"
                              showIcon
                              title="可能的追问"
                              description={question.followUps.join(' ')}
                            />
                          ) : null}
                        </div>
                      ),
                    }]}
                  />

                  <Input.TextArea
                    value={notes[question.id] ?? ''}
                    onChange={(event) => updateNote(question.id, event.target.value)}
                    placeholder="我的项目例子 / 还需要补的点（只保存在本机）"
                    autoSize={{ minRows: 1, maxRows: 4 }}
                    style={{ marginTop: 8 }}
                  />
                </Card>
              );
            })}
          </div>
        )}

        <Card size="small" style={{ marginTop: 16, background: 'var(--surface-subtle)' }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            自评只保存在当前浏览器（localStorage），换设备不会同步；导出报告可以带走复盘结果。
            面试前优先把 0–1 分题目补到能用项目例子说明。
          </Text>
        </Card>
      </div>

      <Modal
        title="面试自评报告"
        open={reportOpen}
        onCancel={() => setReportOpen(false)}
        width={860}
        footer={[
          <Button key="close" onClick={() => setReportOpen(false)}>关闭</Button>,
          <Button key="copy" icon={<CopyOutlined />} onClick={copyReport}>复制 Markdown</Button>,
          <Button key="download" type="primary" icon={<DownloadOutlined />} onClick={downloadReport}>下载 .md</Button>,
        ]}
      >
        <Paragraph type="secondary" style={{ marginBottom: 12 }}>
          只包含已自评的题目和补充笔记，可直接作为面试复盘记录。
        </Paragraph>
        <Input.TextArea
          value={reportText}
          readOnly
          rows={22}
          style={{ fontFamily: 'Consolas, monospace', fontSize: 12 }}
        />
      </Modal>
    </AppLayout>
  );
}

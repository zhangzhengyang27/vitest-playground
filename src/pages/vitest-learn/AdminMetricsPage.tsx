/**
 * 内测数据看板：只对 COMMUNITY_ADMIN_EMAILS 中的账号开放。
 * 指标来自服务端事件聚合，不展示邮箱、代码或单条用户行为。
 */
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Progress,
  Spin,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  AuditOutlined,
  BarChartOutlined,
  DownloadOutlined,
  LockOutlined,
  ReloadOutlined,
  TeamOutlined,
  TrophyOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { useAuth } from './auth';
import { fetchBetaMetrics } from './runner';
import type { BetaMetrics } from './types';

const { Paragraph, Text } = Typography;

function ratePercent(value: number): number {
  return Math.max(0, Math.min(100, value));
}

function formatMs(value: number): string {
  if (!value) return '—';
  return value >= 1000 ? `${(value / 1000).toFixed(1)}s` : `${value}ms`;
}

function MetricCard({
  label,
  value,
  detail,
  color = 'var(--ink)',
  suffix,
}: {
  label: string;
  value: string | number;
  detail: string;
  color?: string;
  suffix?: string;
}) {
  return (
    <Card size="small" styles={{ body: { padding: 16 } }}>
      <Text type="secondary">{label}</Text>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, margin: '4px 0 8px' }}>
        <span style={{ fontSize: 30, fontWeight: 800, color }}>{value}</span>
        {suffix && <span style={{ color: 'var(--ink-muted)', fontSize: 13 }}>{suffix}</span>}
      </div>
      <Text type="secondary" style={{ fontSize: 12 }}>{detail}</Text>
    </Card>
  );
}

export default function AdminMetricsPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [metrics, setMetrics] = useState<BetaMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  usePageMeta('内测数据看板 | StackGym', 'StackGym 内测关键漏斗与学习活跃指标。');

  useEffect(() => {
    const existing = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previous = existing?.content;
    if (existing) {
      existing.content = 'noindex,nofollow';
    } else {
      const meta = document.createElement('meta');
      meta.name = 'robots';
      meta.content = 'noindex,nofollow';
      document.head.appendChild(meta);
    }
    return () => {
      if (existing) {
        existing.content = previous ?? 'index, follow';
      } else {
        document.head.querySelector('meta[name="robots"]')?.remove();
      }
    };
  }, []);

  const load = useCallback(() => {
    if (!user?.isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    fetchBetaMetrics()
      .then(setMetrics)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const download = () => {
    if (!metrics) return;
    const blob = new Blob([JSON.stringify(metrics, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `stackgym-beta-metrics-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    message.success('指标 JSON 已下载');
  };

  const dailyColumns = [
    { title: '日期', dataIndex: 'date', key: 'date', width: 130 },
    { title: '活跃用户', dataIndex: 'activeUsers', key: 'activeUsers', width: 110 },
    { title: '运行次数', dataIndex: 'runs', key: 'runs', width: 110 },
    {
      title: '通过率',
      key: 'rate',
      render: (_: unknown, row: BetaMetrics['daily'][number]) => (
        <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <Progress
            percent={row.runs ? Math.round((row.passes / row.runs) * 100) : 0}
            size="small"
            showInfo={false}
            style={{ width: 90 }}
          />
          <Text type="secondary">{row.runs ? `${Math.round((row.passes / row.runs) * 100)}%` : '—'}</Text>
        </span>
      ),
    },
  ];

  const trackColumns = [
    { title: '轨道', dataIndex: 'label', key: 'label' },
    { title: '打开人数', dataIndex: 'opened', key: 'opened', width: 110 },
    { title: '运行次数', dataIndex: 'runs', key: 'runs', width: 110 },
    {
      title: '通过率',
      key: 'rate',
      width: 180,
      render: (_: unknown, row: BetaMetrics['tracks'][number]) => (
        <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <Progress percent={ratePercent(row.rate)} size="small" showInfo={false} style={{ width: 90 }} />
          <Text type="secondary">{row.runs ? `${row.rate}%` : '—'}</Text>
        </span>
      ),
    },
  ];

  const runtimeColumns = [
    { title: '运行时', dataIndex: 'label', key: 'label', width: 160 },
    {
      title: '执行环境',
      key: 'containerized',
      width: 110,
      render: (_: unknown, row: BetaMetrics['runtimes'][number]) => (
        <Tag color={row.containerized ? 'geekblue' : 'default'}>{row.containerized ? '容器' : '本机'}</Tag>
      ),
    },
    { title: '运行次数', dataIndex: 'runs', key: 'runs', width: 100 },
    {
      title: '通过率',
      key: 'rate',
      width: 170,
      render: (_: unknown, row: BetaMetrics['runtimes'][number]) => (
        <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <Progress percent={ratePercent(row.rate)} size="small" showInfo={false} style={{ width: 80 }} />
          <Text type="secondary">{row.runs ? `${row.rate}%` : '—'}</Text>
        </span>
      ),
    },
    {
      title: 'P95 耗时',
      dataIndex: 'p95Ms',
      key: 'p95Ms',
      width: 110,
      render: (value: number) => (value ? formatMs(value) : '—'),
    },
    {
      title: '累计运行时长',
      dataIndex: 'totalMinutes',
      key: 'totalMinutes',
      width: 130,
      render: (value: number) => (value ? `${value} 分钟` : '0 分钟'),
    },
  ];

  const outcomeColumns = [
    { title: '轨道', dataIndex: 'label', key: 'label', width: 130 },
    {
      title: '已通过课时',
      key: 'lessonsPassed',
      width: 150,
      render: (_: unknown, row: BetaMetrics['outcomes']['tracks'][number]) => (
        <span>
          <Text strong>{row.lessonsPassed}</Text>
          <Text type="secondary" style={{ marginLeft: 6, fontSize: 12 }}>{row.lessonLearners} 人</Text>
        </span>
      ),
    },
    {
      title: '项目提交',
      dataIndex: 'projectsSubmitted',
      key: 'projectsSubmitted',
      width: 110,
      render: (value: number) => <Text strong>{value}</Text>,
    },
    {
      title: '考试通过',
      dataIndex: 'examPassers',
      key: 'examPassers',
      width: 110,
      render: (value: number) => <Text strong>{value}</Text>,
    },
    {
      title: '证书签发',
      dataIndex: 'certificateEarners',
      key: 'certificateEarners',
      width: 110,
      render: (value: number) => <Text strong>{value}</Text>,
    },
  ];

  const lessonColumns = [
    { title: '轨道', dataIndex: 'trackLabel', key: 'trackLabel', width: 110 },
    { title: '章节', dataIndex: 'chapterKey', key: 'chapterKey', width: 180 },
    { title: '课时', dataIndex: 'lessonKey', key: 'lessonKey', width: 220 },
    { title: '运行', dataIndex: 'runs', key: 'runs', width: 80 },
    {
      title: '失败',
      dataIndex: 'failed',
      key: 'failed',
      width: 80,
      render: (value: number) => <Text type={value > 0 ? 'danger' : 'secondary'}>{value}</Text>,
    },
    {
      title: '通过率',
      key: 'rate',
      width: 170,
      render: (_: unknown, row: BetaMetrics['lessons'][number]) => (
        <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <Progress percent={ratePercent(row.rate)} size="small" showInfo={false} style={{ width: 80 }} />
          <Text type="secondary">{row.rate}%</Text>
        </span>
      ),
    },
    {
      title: 'P95 耗时',
      dataIndex: 'p95Ms',
      key: 'p95Ms',
      width: 100,
      render: (value: number) => <Text type="secondary">{formatMs(value)}</Text>,
    },
  ];

  const sampleTooSmall = Boolean(metrics && metrics.users.active < 5);

  return (
    <AppLayout>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div>
            <Tag color="gold" icon={<LockOutlined />}>管理员可见</Tag>
            <h1 style={{ margin: '10px 0 8px', fontSize: 34, color: 'var(--ink)' }}>内测数据看板</h1>
            <Paragraph style={{ maxWidth: 780, margin: 0, color: 'var(--ink-secondary)', lineHeight: 1.8 }}>
              看第一课完成、课时运行、项目提交、7 日留存与证书转化。事件只记录账号 id 和课时/项目 key，
              不记录代码、邮箱或 IP。
            </Paragraph>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>刷新</Button>
            <Button icon={<AuditOutlined />} onClick={() => navigate('/admin/reviews')}>项目审查</Button>
            <Button icon={<DownloadOutlined />} onClick={download} disabled={!metrics}>下载 JSON</Button>
            <Button onClick={() => navigate('/progress')}>返回学习进度</Button>
          </div>
        </div>

        {authLoading && <div style={{ textAlign: 'center', padding: 48 }}><Spin /></div>}

        {!authLoading && !user && (
          <Alert
            style={{ marginTop: 20 }}
            type="warning"
            showIcon
            title="请先登录管理员账号"
            description="内测数据只对 COMMUNITY_ADMIN_EMAILS 中的账号开放。"
            action={<Button onClick={() => navigate('/account')}>去登录</Button>}
          />
        )}

        {!authLoading && user && !user.isAdmin && (
          <Alert
            style={{ marginTop: 20 }}
            type="warning"
            showIcon
            icon={<LockOutlined />}
            title="当前账号没有运营看板权限"
            description="在 .env 中把账号邮箱加入 COMMUNITY_ADMIN_EMAILS，重启服务后即可查看。"
          />
        )}

        {error && <Alert style={{ marginTop: 18 }} type="error" showIcon title="指标加载失败" description={error} />}

        {user?.isAdmin && (
          <Spin spinning={loading}>
            {sampleTooSmall && (
              <Alert
                style={{ marginTop: 18 }}
                type="info"
                showIcon
                title="样本还很小，先把内测跑起来"
                description={`当前只有 ${metrics?.users.active ?? 0} 个活跃账号。建议先邀请 5–10 人完成第一课，再看留存和项目提交率。`}
              />
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginTop: 20 }}>
              <MetricCard
                label="注册账号"
                value={metrics?.users.total ?? 0}
                detail={`${metrics?.users.active ?? 0} 个账号有学习事件`}
                color="var(--ink)"
                suffix="人"
              />
              <MetricCard
                label="第一课完成率"
                value={`${metrics?.funnel.firstLesson.rate ?? 0}%`}
                detail={`打开 ${metrics?.funnel.firstLesson.opened ?? 0} 人 · 通过 ${metrics?.funnel.firstLesson.passed ?? 0} 人`}
              />
              <MetricCard
                label="课时运行通过率"
                value={`${metrics?.funnel.lessonRun.rate ?? 0}%`}
                detail={`${metrics?.funnel.lessonRun.runs ?? 0} 次运行 · ${metrics?.funnel.lessonRun.passed ?? 0} 次通过 · P95 ${formatMs(metrics?.funnel.lessonRun.p95Ms ?? 0)}`}
              />
              <MetricCard
                label="异常通过"
                value={metrics?.funnel.lessonRun.suspiciousPasses ?? 0}
                detail="有用例通过但总耗时低于 250ms，需人工复核"
                color={(metrics?.funnel.lessonRun.suspiciousPasses ?? 0) > 0 ? 'var(--warning)' : 'var(--ink)'}
                suffix="次"
              />
              <MetricCard
                label="项目提交率"
                value={`${metrics?.funnel.project.rate ?? 0}%`}
                detail={`${metrics?.funnel.project.submitters ?? 0}/${metrics?.funnel.project.learners ?? 0} 名学习者提交`}
              />
              <MetricCard
                label="7 日留存"
                value={metrics?.funnel.retention7d.eligible ? `${metrics.funnel.retention7d.rate}%` : '待积累'}
                detail={
                  metrics?.funnel.retention7d.eligible
                    ? `${metrics.funnel.retention7d.retained}/${metrics.funnel.retention7d.eligible} 名满 7 天用户回访`
                    : '还没有用户满 7 天观察窗'
                }
                color={metrics?.funnel.retention7d.eligible ? 'var(--ink)' : 'var(--ink-faint)'}
              />
              <MetricCard
                label="证书转化率"
                value={`${metrics?.funnel.certificate.rate ?? 0}%`}
                detail={`${metrics?.funnel.certificate.earners ?? 0}/${metrics?.funnel.certificate.learners ?? 0} 名学习者获得证书`}
              />
            </div>

            <Card
              title={<span><TrophyOutlined /> 学习成果</span>}
              extra={<Text type="secondary">按用户去重 · 90 天保留窗口</Text>}
              style={{ marginTop: 20 }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
                <div style={{ padding: 14, borderRadius: 10, background: 'var(--surface-subtle)' }}>
                  <Text type="secondary">已通过课时</Text>
                  <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--ink)', margin: '4px 0' }}>
                    {metrics?.outcomes.lessonsPassed ?? 0}
                  </div>
                  <Text type="secondary" style={{ fontSize: 12 }}>{metrics?.outcomes.lessonLearners ?? 0} 名学员至少通过 1 节</Text>
                </div>
                <div style={{ padding: 14, borderRadius: 10, background: 'var(--surface-subtle)' }}>
                  <Text type="secondary">项目提交</Text>
                  <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--ink)', margin: '4px 0' }}>
                    {metrics?.outcomes.projectsSubmitted ?? 0}
                  </div>
                  <Text type="secondary" style={{ fontSize: 12 }}>服务端验收通过并写入记录</Text>
                </div>
                <div style={{ padding: 14, borderRadius: 10, background: 'var(--surface-subtle)' }}>
                  <Text type="secondary">考试通过</Text>
                  <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--ink)', margin: '4px 0' }}>
                    {metrics?.outcomes.examPassers ?? 0}
                  </div>
                  <Text type="secondary" style={{ fontSize: 12 }}>至少通过 1 次轨道考试的学员</Text>
                </div>
                <div style={{ padding: 14, borderRadius: 10, background: 'var(--surface-subtle)' }}>
                  <Text type="secondary">证书签发</Text>
                  <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--ink)', margin: '4px 0' }}>
                    {metrics?.outcomes.certificateEarners ?? 0}
                  </div>
                  <Text type="secondary" style={{ fontSize: 12 }}>至少获得 1 张证书的学员</Text>
                </div>
              </div>
              <Table
                style={{ marginTop: 16 }}
                rowKey="trackKey"
                size="small"
                pagination={false}
                columns={outcomeColumns}
                dataSource={metrics?.outcomes.tracks ?? []}
              />
            </Card>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 1fr)', gap: 16, marginTop: 20 }}>
              <Card
                title={<span><BarChartOutlined /> 近 14 天活跃与运行</span>}
                extra={<Text type="secondary">活跃按账号去重</Text>}
              >
                <Table
                  rowKey="date"
                  size="small"
                  pagination={false}
                  columns={dailyColumns}
                  dataSource={metrics?.daily ?? []}
                  scroll={{ y: 360 }}
                />
              </Card>
              <Card title={<span><TeamOutlined /> 轨道表现</span>}>
                <Table
                  rowKey="trackKey"
                  size="small"
                  pagination={false}
                  columns={trackColumns}
                  dataSource={metrics?.tracks ?? []}
                />
                <div style={{ marginTop: 18, padding: 14, borderRadius: 10, background: 'var(--surface-subtle)', border: '1px solid var(--line)' }}>
                  <Text strong>指标口径</Text>
                  <ul style={{ margin: '8px 0 0', paddingLeft: 18, color: 'var(--ink-secondary)', lineHeight: 1.9, fontSize: 13 }}>
                    <li>第一课：前端 `html-foundations/html-page-shell`，打开过该课时的用户为分母。</li>
                    <li>课时通过率：服务端每次真实运行结果，通过次数 / 总运行次数。</li>
                    <li>P95 耗时：服务端真实运行的 95 分位耗时，用于发现慢课时或运行器异常。</li>
                    <li>项目提交率：至少完成 1 次课时运行的用户中，服务端成功写入项目记录的比例。</li>
                    <li>7 日留存：首次事件满 7 天的用户中，7 天内再次活跃的比例。</li>
                    <li>证书转化率：有课时运行记录的用户中，获得过任一证书的比例。</li>
                    <li>学习成果：按用户 + 课时 / 项目 / 考试 / 证书去重；课时只算 `passed=true` 的运行，项目只算服务端验收通过后的提交。</li>
                  </ul>
                </div>
              </Card>
            </div>

            <Card
              title={<span><BarChartOutlined /> 运行时长与容器占用</span>}
              extra={<Text type="secondary">按运行时聚合，作为容器成本代理</Text>}
              style={{ marginTop: 16 }}
            >
              <Table
                rowKey="runtime"
                size="small"
                pagination={false}
                columns={runtimeColumns}
                dataSource={metrics?.runtimes ?? []}
                locale={{ emptyText: '还没有运行时数据' }}
              />
              <Text type="secondary" style={{ display: 'block', marginTop: 10, fontSize: 12 }}>
                累计运行时长来自服务端测量的 `durationMs`，不是云账单金额；Python / Java 课时在一次性 Docker 容器中运行，可作为资源占用与扩容评估依据。
              </Text>
            </Card>

            <Card
              title={<span><WarningOutlined /> 课时运行质量</span>}
              extra={<Text type="secondary">按失败次数排序，最多 10 条</Text>}
              style={{ marginTop: 16 }}
            >
              <Table
                rowKey={(row: BetaMetrics['lessons'][number]) => `${row.trackKey}:${row.chapterKey}:${row.lessonKey}`}
                size="small"
                pagination={false}
                columns={lessonColumns}
                dataSource={metrics?.lessons ?? []}
                scroll={{ x: 900 }}
                locale={{ emptyText: '还没有课时运行数据' }}
              />
            </Card>

            {metrics && (
              <Text type="secondary" style={{ display: 'block', marginTop: 14, textAlign: 'right' }}>
                统计时间：{new Date(metrics.generatedAt).toLocaleString('zh-CN')} · 窗口 {metrics.windowDays} 天
              </Text>
            )}
          </Spin>
        )}
      </div>
    </AppLayout>
  );
}

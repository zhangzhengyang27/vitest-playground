/**
 * 管理员项目人工审查队列：自动验收通过后的二次确认 / 退回修改。
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Input,
  Modal,
  Segmented,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  LockOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { useAuth } from './auth';
import { fetchAdminProjectReviews, updateAdminProjectReview } from './runner';
import type {
  AdminProjectReviewItem,
  AdminProjectReviewsResponse,
  ProjectReviewStatus,
  ProjectReviewTrackKey,
} from './types';

const { Paragraph, Text } = Typography;

const TRACK_LABELS: Record<ProjectReviewTrackKey, string> = {
  python: 'Python 后端',
  java: 'Java 后端',
  testing: '测试 / 质量工程',
};

const STATUS_META: Record<ProjectReviewStatus, { label: string; color: string }> = {
  pending: { label: '待审核', color: 'default' },
  approved: { label: '已通过', color: 'success' },
  changes_requested: { label: '需修改', color: 'warning' },
};

function formatDate(value: number | null): string {
  return value ? new Date(value).toLocaleString('zh-CN') : '—';
}

function MetricCard({ label, value, detail, color = 'var(--ink)' }: {
  label: string;
  value: number;
  detail: string;
  color?: string;
}) {
  return (
    <Card size="small" styles={{ body: { padding: 16 } }}>
      <Text type="secondary">{label}</Text>
      <div style={{ fontSize: 30, fontWeight: 800, color, margin: '4px 0' }}>{value}</div>
      <Text type="secondary" style={{ fontSize: 12 }}>{detail}</Text>
    </Card>
  );
}

export default function AdminReviewsPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<AdminProjectReviewsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectReviewStatus>('all');
  const [trackFilter, setTrackFilter] = useState<'all' | ProjectReviewTrackKey>('all');
  const [editing, setEditing] = useState<AdminProjectReviewItem | null>(null);
  const [reviewStatus, setReviewStatus] = useState<ProjectReviewStatus>('approved');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  usePageMeta('项目审查 | StackGym', '管理员对已通过自动验收的项目提交做人工审查。');

  useEffect(() => {
    const existing = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previous = existing?.content;
    if (existing) existing.content = 'noindex,nofollow';
    else {
      const meta = document.createElement('meta');
      meta.name = 'robots';
      meta.content = 'noindex,nofollow';
      document.head.appendChild(meta);
    }
    return () => {
      if (existing) existing.content = previous ?? 'index, follow';
      else document.head.querySelector('meta[name="robots"]')?.remove();
    };
  }, []);

  const load = useCallback(() => {
    if (!user?.isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    fetchAdminProjectReviews()
      .then(setData)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const items = data?.items ?? [];
    return items.filter((item) => (
      (statusFilter === 'all' || item.review.status === statusFilter)
      && (trackFilter === 'all' || item.trackKey === trackFilter)
    ));
  }, [data, statusFilter, trackFilter]);

  const openReview = (item: AdminProjectReviewItem) => {
    setEditing(item);
    setReviewStatus(item.review.status === 'pending' ? 'approved' : item.review.status);
    setNote(item.review.note);
  };

  const saveReview = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await updateAdminProjectReview({
        userId: editing.userId,
        trackKey: editing.trackKey,
        projectKey: editing.projectKey,
        status: reviewStatus,
        note,
      });
      message.success('审查结果已保存');
      setEditing(null);
      load();
    } catch (e: unknown) {
      message.error(e instanceof Error ? e.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      title: '学员',
      key: 'learner',
      width: 150,
      render: (_: unknown, row: AdminProjectReviewItem) => (
        <div>
          <Text strong>{row.learnerName}</Text>
        </div>
      ),
    },
    {
      title: '项目',
      key: 'project',
      width: 250,
      render: (_: unknown, row: AdminProjectReviewItem) => (
        <div>
          <Text strong>{row.projectTitle}</Text>
          <div style={{ margin: '4px 0' }}>
            <Tag>{TRACK_LABELS[row.trackKey]}</Tag>
            <Text type="secondary" style={{ fontSize: 11 }}>{row.projectKey}</Text>
          </div>
        </div>
      ),
    },
    {
      title: '自动验收',
      key: 'autoAcceptance',
      width: 110,
      render: (_: unknown, row: AdminProjectReviewItem) => (
        <Text>{row.autoPassed}/{row.autoTotal}</Text>
      ),
    },
    {
      title: '自动审查',
      key: 'autoReview',
      width: 110,
      render: (_: unknown, row: AdminProjectReviewItem) => (
        <Text>{row.autoReviewScore === null ? '—' : `${row.autoReviewScore}/100`}</Text>
      ),
    },
    {
      title: '提交时间',
      key: 'submittedAt',
      width: 170,
      render: (_: unknown, row: AdminProjectReviewItem) => (
        <Text type="secondary" style={{ fontSize: 12 }}>{formatDate(row.submittedAt)}</Text>
      ),
    },
    {
      title: '人工状态',
      key: 'status',
      width: 130,
      render: (_: unknown, row: AdminProjectReviewItem) => (
        <Tag color={STATUS_META[row.review.status].color}>{STATUS_META[row.review.status].label}</Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: unknown, row: AdminProjectReviewItem) => (
        <Button size="small" aria-label="审核" onClick={() => openReview(row)}>审核</Button>
      ),
    },
  ];

  return (
    <AppLayout>
      <div style={{ maxWidth: 1240, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div>
            <Tag color="gold" icon={<LockOutlined />}>管理员可见</Tag>
            <h1 style={{ margin: '10px 0 8px', fontSize: 34, color: 'var(--ink)' }}>项目人工审查</h1>
            <Paragraph style={{ maxWidth: 820, margin: 0, color: 'var(--ink-secondary)', lineHeight: 1.8 }}>
              这里列出三条轨道已通过自动验收的项目提交。审核只记录人工结论和短备注，不复制用户源码；
              学员会在就业作品集里看到审查状态。
            </Paragraph>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>刷新</Button>
            <Button icon={<SafetyCertificateOutlined />} onClick={() => navigate('/admin/metrics')}>内测数据</Button>
            <Button onClick={() => navigate('/portfolio')}>我的作品集</Button>
          </div>
        </div>

        {authLoading && <div style={{ textAlign: 'center', padding: 48 }}><Spin /></div>}

        {!authLoading && !user && (
          <Alert
            style={{ marginTop: 20 }}
            type="warning"
            showIcon
            title="请先登录管理员账号"
            description="项目审查只对 COMMUNITY_ADMIN_EMAILS 中的账号开放。"
            action={<Button onClick={() => navigate('/account')}>去登录</Button>}
          />
        )}

        {!authLoading && user && !user.isAdmin && (
          <Alert
            style={{ marginTop: 20 }}
            type="warning"
            showIcon
            icon={<LockOutlined />}
            title="当前账号没有项目审查权限"
            description="在 .env 中把账号邮箱加入 COMMUNITY_ADMIN_EMAILS，重启服务后即可查看。"
          />
        )}

        {error && <Alert style={{ marginTop: 18 }} type="error" showIcon title="审查队列加载失败" description={error} />}

        {user?.isAdmin && (
          <Spin spinning={loading}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, marginTop: 20 }}>
              <MetricCard label="提交总数" value={data?.summary.total ?? 0} detail="三条轨道已收录项目" />
              <MetricCard
                label="待审核"
                value={data?.summary.pending ?? 0}
                detail="需要管理员处理"
                color={(data?.summary.pending ?? 0) > 0 ? 'var(--warning)' : 'var(--ink)'}
              />
              <MetricCard
                label="已通过"
                value={data?.summary.approved ?? 0}
                detail="人工确认通过"
                color={(data?.summary.approved ?? 0) > 0 ? 'var(--brand)' : 'var(--ink)'}
              />
              <MetricCard
                label="需修改"
                value={data?.summary.changesRequested ?? 0}
                detail="已退回给学员"
                color={(data?.summary.changesRequested ?? 0) > 0 ? 'var(--danger)' : 'var(--ink)'}
              />
            </div>

            <Card size="small" style={{ marginTop: 16 }}>
              <Space wrap size="large">
                <Space>
                  <Text type="secondary">状态</Text>
                  <Select
                    size="small"
                    value={statusFilter}
                    onChange={(value) => setStatusFilter(value)}
                    style={{ width: 140 }}
                    options={[
                      { label: '全部状态', value: 'all' },
                      ...Object.entries(STATUS_META).map(([value, meta]) => ({ label: meta.label, value })),
                    ]}
                  />
                </Space>
                <Space>
                  <Text type="secondary">轨道</Text>
                  <Select
                    size="small"
                    value={trackFilter}
                    onChange={(value) => setTrackFilter(value)}
                    style={{ width: 160 }}
                    options={[
                      { label: '全部轨道', value: 'all' },
                      ...Object.entries(TRACK_LABELS).map(([value, label]) => ({ label, value })),
                    ]}
                  />
                </Space>
                <Text type="secondary" style={{ fontSize: 12 }}>当前显示 {filtered.length} 条</Text>
              </Space>
            </Card>

            <Card size="small" style={{ marginTop: 12 }}>
              <Table
                rowKey={(row) => `${row.userId}:${row.trackKey}:${row.projectKey}`}
                columns={columns}
                dataSource={filtered}
                pagination={{ pageSize: 12, hideOnSinglePage: true }}
                locale={{ emptyText: '还没有已收录的项目提交' }}
                scroll={{ x: 1050 }}
              />
            </Card>
          </Spin>
        )}
      </div>

      <Modal
        title={editing ? `审核 · ${editing.projectTitle}` : '审核项目'}
        open={Boolean(editing)}
        onCancel={() => setEditing(null)}
        onOk={saveReview}
        okText="保存审查"
        cancelText="取消"
        confirmLoading={saving}
        width={620}
      >
        {editing && (
          <div>
            <div style={{ padding: 12, borderRadius: 8, background: 'var(--surface-subtle)', marginBottom: 16 }}>
              <div><Text strong>{editing.learnerName}</Text> · {TRACK_LABELS[editing.trackKey]}</div>
              <div style={{ marginTop: 4 }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  自动验收 {editing.autoPassed}/{editing.autoTotal} · 自动审查 {editing.autoReviewScore === null ? '—' : `${editing.autoReviewScore}/100`}
                </Text>
              </div>
            </div>
            <div style={{ marginBottom: 8 }}><Text strong>人工结论</Text></div>
            <Segmented
              value={reviewStatus}
              onChange={(value) => setReviewStatus(value as ProjectReviewStatus)}
              options={[
                { label: '待审核', value: 'pending' },
                { label: '已通过', value: 'approved' },
                { label: '需修改', value: 'changes_requested' },
              ]}
            />
            <div style={{ margin: '16px 0 8px' }}><Text strong>给学员的备注</Text></div>
            <Input.TextArea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={500}
              showCount
              rows={5}
              placeholder="例如：接口错误处理已覆盖，建议补充分页边界测试。备注会展示在学员作品集。"
            />
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}

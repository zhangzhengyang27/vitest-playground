/**
 * 测试出口作品集：展示服务端复验通过的项目，作为就业证书的项目材料。
 */
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Empty, Progress, Spin, Tag, Typography } from 'antd';
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CheckCircleOutlined,
  CloudUploadOutlined,
  DownloadOutlined,
  LockOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { useAuth } from './auth';
import { fetchTestingPortfolio } from './runner';
import type { TestingPortfolioResponse, TestingPortfolioSubmission } from './types';

const { Paragraph, Text } = Typography;

const FALLBACK_REQUIRED = [
  {
    key: 'vitest-quality-gate',
    title: 'CI 质量门禁',
    description: '综合失败用例、覆盖率、flaky 与耗时，决定流水线是否允许合并。',
    minReviewScore: 80,
  },
  {
    key: 'vitest-component-library',
    title: '组件库测试',
    description: '用用户语义验证 Button 的变体、禁用、点击与默认 type。',
    minReviewScore: 80,
  },
  {
    key: 'vitest-api-contract',
    title: 'API 契约',
    description: '用 MSW 固定查询参数、POST JSON、404/500 与网络错误。',
    minReviewScore: 80,
  },
];

const FALLBACK_OPTIONAL = [
  {
    key: 'frontend-app-capstone',
    title: '前端应用 Capstone：任务看板',
    description: '用 React 完成路由、API、表单与错误态，服务端隐藏验收 6 项。',
    minReviewScore: 80,
  },
];

function statusOf(submission: TestingPortfolioSubmission | undefined) {
  if (!submission) return { label: '待提交', color: 'default' as const };
  if ((submission.report.review?.score ?? 0) >= 80) return { label: '已收录', color: 'success' as const };
  return { label: '审查待提升', color: 'warning' as const };
}

function portfolioMarkdown(portfolio: TestingPortfolioResponse): string {
  const requiredSubmissions = portfolio.submissions.filter((record) =>
    portfolio.required.some((requiredItem) => requiredItem.key === record.projectKey),
  );
  const optionalSubmissions = portfolio.submissions.filter((record) =>
    portfolio.optional.some((optionalItem) => optionalItem.key === record.projectKey),
  );
  const lines = [
    '# 测试出口作品集',
    '',
    `生成时间：${new Date().toLocaleString('zh-CN')}`,
    `已收录：${requiredSubmissions.length}/${portfolio.required.length}`,
    '',
  ];
  for (const item of requiredSubmissions) {
    lines.push(`## ${item.title}`, '', `- 项目 key：${item.projectKey}`);
    lines.push(`- 验收：${item.report.passed}/${item.report.total} 通过（${item.report.status}）`);
    lines.push(`- 代码审查：${item.report.review?.score ?? 0}/100`);
    lines.push(`- 提交时间：${new Date(item.submittedAt).toLocaleString('zh-CN')}`);
    lines.push('', '### 验收项', '');
    lines.push(...item.report.criteria.map((c) => `- ${c.status === 'passed' ? '✓' : '✗'} ${c.label}`), '');
  }
  if (optionalSubmissions.length > 0) {
    lines.push('## 前端应用项目（不计入测试工程师证书）', '');
    for (const item of optionalSubmissions) {
      lines.push(`### ${item.title}`, '', `- 项目 key：${item.projectKey}`);
      lines.push(`- 验收：${item.report.passed}/${item.report.total} 通过（${item.report.status}）`);
      lines.push(`- 代码审查：${item.report.review?.score ?? 0}/100`);
      lines.push(`- 提交时间：${new Date(item.submittedAt).toLocaleString('zh-CN')}`, '');
    }
  }
  return lines.join('\n');
}

export default function TestingPortfolioPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [portfolio, setPortfolio] = useState<TestingPortfolioResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  usePageMeta(
    '测试出口作品集 | StackGym 全栈训练场',
    '把三个测试出口项目做成可核验的作品集，并附加展示前端应用 Capstone；测试工程师证书只统计三个测试项目。',
  );

  const load = useCallback(() => {
    if (!user) {
      setPortfolio(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    fetchTestingPortfolio()
      .then(setPortfolio)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const required = portfolio?.required ?? FALLBACK_REQUIRED;
  const optional = portfolio?.optional ?? FALLBACK_OPTIONAL;
  const submissions = portfolio?.submissions ?? [];
  const requiredSubmissions = submissions.filter((item) => required.some((requiredItem) => requiredItem.key === item.projectKey));
  const optionalSubmissions = submissions.filter((item) => optional.some((optionalItem) => optionalItem.key === item.projectKey));
  const accepted = requiredSubmissions.filter((item) => (item.report.review?.score ?? 0) >= 80).length;
  const percent = required.length ? Math.round((accepted / required.length) * 100) : 0;

  const download = () => {
    if (!portfolio) return;
    const blob = new Blob([portfolioMarkdown(portfolio)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'testing-portfolio.md';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <div style={{ maxWidth: 1040, margin: '0 auto' }}>
        <Button type="link" icon={<ArrowLeftOutlined />} onClick={() => navigate('/testing')} style={{ paddingInline: 0 }}>
          返回测试出口
        </Button>

        <section
          style={{
            marginTop: 8,
            padding: '26px 28px',
            borderRadius: 12,
            border: '1px solid #e4e7ec',
            background: '#ffffff',
            boxShadow: '0 1px 2px rgba(8, 9, 10, 0.04)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
            <div style={{ maxWidth: 680 }}>
              <Tag icon={<CloudUploadOutlined />}>服务端复验的作品集</Tag>
              <h1 style={{ margin: '12px 0 8px', fontSize: 32, fontWeight: 590, letterSpacing: '-0.035em', color: '#17181a' }}>
                测试出口作品集
              </h1>
              <Paragraph style={{ margin: 0, color: '#4b5058', lineHeight: 1.75, fontSize: 13 }}>
                三个项目分别对应质量门禁、组件测试与 API 契约。提交时服务端会重新运行隐藏验收，
                通过后才收录；代码审查达到 80 分，可作为测试工程师就业证书的项目材料。前端应用 Capstone 也在这里附加展示，但不计入测试证书。
              </Paragraph>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
                <Button type="primary" icon={<SafetyCertificateOutlined />} onClick={() => navigate('/testing/certificate')}>
                  查看就业证书
                </Button>
                <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>刷新作品集</Button>
                {portfolio && submissions.length > 0 && (
                  <Button icon={<DownloadOutlined />} onClick={download}>下载 Markdown</Button>
                )}
              </div>
            </div>
            <div style={{ minWidth: 190, padding: '16px 18px', border: '1px solid #e4e7ec', borderRadius: 8, background: '#f7f8f8' }}>
              <Text type="secondary">已收录项目</Text>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 6 }}>
                <span style={{ fontSize: 34, fontWeight: 590, letterSpacing: '-0.03em', color: '#5e6ad2' }}>{accepted}</span>
                <span style={{ color: 'var(--ink-muted)' }}>/ {required.length}</span>
              </div>
              <Progress percent={percent} showInfo={false} strokeColor="#5e6ad2" />
              <Text type="secondary" style={{ fontSize: 12 }}>每个项目代码审查 ≥ 80 分</Text>
            </div>
          </div>
        </section>

        {!authLoading && !user && (
          <Alert
            style={{ marginTop: 18 }}
            type="warning"
            showIcon
            icon={<LockOutlined />}
            title="登录后保存作品集"
            description="项目文件和运行结果可以游客体验，但只有登录账号才能提交服务端复验记录，并申请就业证书。"
            action={<Button onClick={() => navigate('/account')}>去登录</Button>}
          />
        )}

        {error && (
          <Alert style={{ marginTop: 18 }} type="error" showIcon title="作品集加载失败" description={error} />
        )}

        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginTop: 26 }}>
          <h2 style={{ margin: 0, fontSize: 22, color: 'var(--ink)' }}>项目清单</h2>
          <Text type="secondary">{required.length} 个必做项目</Text>
        </div>

        <Spin spinning={loading}>
          <div style={{ display: 'grid', gap: 14, marginTop: 14 }}>
            {required.map((item, index) => {
              const submission = submissions.find((record) => record.projectKey === item.key);
              const status = statusOf(submission);
              return (
                <Card key={item.key} style={{ borderColor: submission ? '#bbf7d0' : 'var(--line)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 18, flexWrap: 'wrap' }}>
                    <div style={{ minWidth: 0, flex: '1 1 520px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <Tag color="blue">项目 {index + 1}</Tag>
                        <Tag color={status.color} icon={status.color === 'success' ? <CheckCircleOutlined /> : undefined}>
                          {status.label}
                        </Tag>
                        {submission && (
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            提交于 {new Date(submission.submittedAt).toLocaleString('zh-CN')}
                          </Text>
                        )}
                      </div>
                      <h3 style={{ margin: '10px 0 6px', fontSize: 18, color: 'var(--ink)' }}>{item.title}</h3>
                      <Paragraph style={{ margin: 0, color: 'var(--ink-secondary)', lineHeight: 1.8 }}>{item.description}</Paragraph>
                      {submission && (
                        <div style={{ marginTop: 12, color: 'var(--ink-secondary)', fontSize: 13, lineHeight: 1.8 }}>
                          <div>验收项：{submission.report.passed}/{submission.report.total} 通过</div>
                          <div>代码审查：{submission.report.review?.score ?? 0}/100（门槛 {item.minReviewScore}）</div>
                          <div>文件：{submission.fileNames.join('、')}</div>
                          <div style={{ marginTop: 6, color: 'var(--ink-muted)', wordBreak: 'break-all' }}>
                            SHA-256：{submission.filesHash.slice(0, 24)}…
                          </div>
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8, minWidth: 170 }}>
                      {submission && (
                        <div style={{ textAlign: 'center', padding: '10px 12px', borderRadius: 10, background: 'var(--brand-tint)' }}>
                          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--success)' }}>
                            {submission.report.review?.score ?? 0}
                          </div>
                          <Text type="secondary" style={{ fontSize: 12 }}>代码审查分</Text>
                        </div>
                      )}
                      <Button
                        type={submission ? 'default' : 'primary'}
                        onClick={() => navigate(`/testing/project/${item.key}`)}
                      >
                        {submission ? '继续完善' : '进入项目'} <ArrowRightOutlined />
                      </Button>
                    </div>
                  </div>
                  {submission && submission.report.criteria.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12, paddingTop: 12, borderTop: '1px solid #f1f5f9' }}>
                      {submission.report.criteria.map((criterion) => (
                        <Tag key={criterion.name} color={criterion.status === 'passed' ? 'success' : 'error'}>
                          {criterion.status === 'passed' ? '✓' : '✗'} {criterion.label}
                        </Tag>
                      ))}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </Spin>

        {optional.length > 0 && (
          <div style={{ marginTop: 28 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
              <h2 style={{ margin: 0, fontSize: 22, color: 'var(--ink)' }}>前端应用项目</h2>
              <Text type="secondary">附加展示，不计入测试工程师证书</Text>
            </div>
            <div style={{ display: 'grid', gap: 14, marginTop: 14 }}>
              {optional.map((item) => {
                const submission = optionalSubmissions.find((record) => record.projectKey === item.key);
                const status = statusOf(submission);
                return (
                  <Card key={item.key} style={{ borderColor: submission ? '#bbf7d0' : 'var(--line)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 18, flexWrap: 'wrap' }}>
                      <div style={{ minWidth: 0, flex: '1 1 520px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <Tag color="purple">前端应用</Tag>
                          <Tag color={status.color} icon={status.color === 'success' ? <CheckCircleOutlined /> : undefined}>
                            {status.label}
                          </Tag>
                          {submission && (
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              提交于 {new Date(submission.submittedAt).toLocaleString('zh-CN')}
                            </Text>
                          )}
                        </div>
                        <h3 style={{ margin: '10px 0 6px', fontSize: 18, color: 'var(--ink)' }}>{item.title}</h3>
                        <Paragraph style={{ margin: 0, color: 'var(--ink-secondary)', lineHeight: 1.8 }}>{item.description}</Paragraph>
                        {submission && (
                          <div style={{ marginTop: 12, color: 'var(--ink-secondary)', fontSize: 13, lineHeight: 1.8 }}>
                            <div>验收项：{submission.report.passed}/{submission.report.total} 通过</div>
                            <div>代码审查：{submission.report.review?.score ?? 0}/100（展示门槛 {item.minReviewScore}）</div>
                            <div>文件：{submission.fileNames.join('、')}</div>
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8, minWidth: 170 }}>
                        {submission && (
                          <div style={{ textAlign: 'center', padding: '10px 12px', borderRadius: 10, background: '#faf5ff' }}>
                            <div style={{ fontSize: 24, fontWeight: 800, color: '#7e22ce' }}>
                              {submission.report.review?.score ?? 0}
                            </div>
                            <Text type="secondary" style={{ fontSize: 12 }}>代码审查分</Text>
                          </div>
                        )}
                        <Button
                          type={submission ? 'default' : 'primary'}
                          onClick={() => navigate(`/frontend/project/${item.key}`)}
                        >
                          {submission ? '继续完善' : '进入项目'} <ArrowRightOutlined />
                        </Button>
                      </div>
                    </div>
                    {submission && submission.report.criteria.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12, paddingTop: 12, borderTop: '1px solid #f1f5f9' }}>
                        {submission.report.criteria.map((criterion) => (
                          <Tag key={criterion.name} color={criterion.status === 'passed' ? 'success' : 'error'}>
                            {criterion.status === 'passed' ? '✓' : '✗'} {criterion.label}
                          </Tag>
                        ))}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {!loading && user && submissions.length === 0 && (
          <Empty style={{ marginTop: 30 }} description="还没有项目进入作品集。先完成一个测试出口项目，再提交服务端复验。" />
        )}

        <Card style={{ marginTop: 22, background: 'var(--surface-subtle)', borderColor: 'var(--line)' }}>
          <Text strong>作品集规则</Text>
          <ul style={{ margin: '10px 0 0', paddingLeft: 20, color: 'var(--ink-secondary)', lineHeight: 1.9 }}>
            <li>项目验收必须由服务端注入隐藏测试并全部通过，localStorage 不能代替。</li>
            <li>作品集记录包含验收明细、代码审查分、提交时间与文件哈希。</li>
            <li>就业证书要求三个测试项目都收录，且每个项目代码审查 ≥ 80 分。</li>
            <li>前端应用 Capstone 作为附加项目展示，不参与测试工程师证书判定。</li>
            <li>重新提交同一项目会覆盖旧记录；项目代码仍保存在本机浏览器。</li>
          </ul>
        </Card>
      </div>
    </AppLayout>
  );
}

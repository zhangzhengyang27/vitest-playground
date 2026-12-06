/**
 * 统一就业作品集：把 Python / Java / 测试出口的项目与证书放在一个页面。
 * 只读取服务端已经保存的提交记录，不在这里重新验收。
 */
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Empty,
  Progress,
  Spin,
  Tag,
  Typography,
} from 'antd';
import {
  ArrowRightOutlined,
  CheckCircleOutlined,
  CodeOutlined,
  FolderOpenOutlined,
  LockOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { useAuth } from './auth';
import {
  fetchJavaProjectCertificate,
  fetchJavaProjectRecord,
  fetchPythonProjectCertificate,
  fetchPythonProjectRecord,
  fetchTestingCertificate,
  fetchTestingPortfolio,
} from './runner';
import type {
  JavaProjectCertificate,
  JavaProjectRecord,
  PythonProjectCertificate,
  PythonProjectRecord,
  TestingEmploymentCertificate,
  TestingPortfolioResponse,
} from './types';

const { Paragraph, Text } = Typography;

interface UnifiedPortfolioData {
  pythonProject: PythonProjectRecord | null;
  javaProject: JavaProjectRecord | null;
  testingPortfolio: TestingPortfolioResponse | null;
  pythonCert: PythonProjectCertificate | null;
  javaCert: JavaProjectCertificate | null;
  testingCert: TestingEmploymentCertificate | null;
}

interface CertificateSummary {
  eligible: boolean;
  percent: number;
  passed: number;
  total: number;
  certificateId: string | null;
}

const TESTING_FALLBACK = [
  { key: 'vitest-quality-gate', title: 'CI 质量门禁', description: '综合失败用例、覆盖率、flaky 与耗时，决定流水线是否允许合并。' },
  { key: 'vitest-component-library', title: '组件库测试', description: '用用户语义验证 Button 的变体、禁用、点击与默认 type。' },
  { key: 'vitest-api-contract', title: 'API 契约', description: '用 MSW 固定查询参数、POST JSON、404/500 与网络错误。' },
];

async function optional<T>(promise: Promise<T>): Promise<T | null> {
  try {
    return await promise;
  } catch {
    return null;
  }
}

function formatDate(value: number | null | undefined): string {
  return value ? new Date(value).toLocaleString('zh-CN') : '暂无提交';
}

function ProjectCard({
  title,
  description,
  accepted,
  passed,
  total,
  reviewScore,
  submittedAt,
  cert,
  onOpenProject,
  onOpenCert,
}: {
  title: string;
  description: string;
  accepted: boolean;
  passed: number;
  total: number;
  reviewScore: number | null;
  submittedAt: number | null;
  cert: CertificateSummary | null;
  onOpenProject: () => void;
  onOpenCert: () => void;
}) {
  return (
    <Card
      size="small"
      title={<span><CodeOutlined /> {title}</span>}
      extra={<Tag color={accepted ? 'success' : 'default'}>{accepted ? '已收录' : '未提交'}</Tag>}
      style={{ height: '100%' }}
    >
      <Paragraph type="secondary" style={{ minHeight: 44, marginBottom: 12 }}>{description}</Paragraph>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
        <div>
          <Text type="secondary" style={{ fontSize: 12 }}>隐藏验收</Text>
          <div style={{ marginTop: 4, fontWeight: 700 }}>{accepted ? `${passed}/${total}` : '—'}</div>
        </div>
        <div>
          <Text type="secondary" style={{ fontSize: 12 }}>代码审查</Text>
          <div style={{ marginTop: 4, fontWeight: 700 }}>{reviewScore === null ? '—' : `${reviewScore}/100`}</div>
        </div>
        <div>
          <Text type="secondary" style={{ fontSize: 12 }}>提交时间</Text>
          <div style={{ marginTop: 4, fontWeight: 600, fontSize: 13 }}>{formatDate(submittedAt)}</div>
        </div>
      </div>
      <div style={{ marginTop: 14, padding: 10, borderRadius: 8, background: cert?.eligible ? '#ecfdf5' : '#f8fafc' }}>
        <Text strong style={{ fontSize: 13 }}>
          {cert?.eligible ? <><CheckCircleOutlined /> 证书已签发</> : '项目证书'}
        </Text>
        <div style={{ marginTop: 4 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {cert ? `课时 ${cert.passed}/${cert.total} · 考试与项目要求见证书页` : '证书状态暂不可用，可打开证书页重试'}
          </Text>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
        <Button size="small" onClick={onOpenProject}>打开项目 <ArrowRightOutlined /></Button>
        <Button size="small" type="link" onClick={onOpenCert}>查看证书</Button>
      </div>
    </Card>
  );
}

export default function PortfolioPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<UnifiedPortfolioData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  usePageMeta('就业作品集 | TestLab', '把 Python、Java 与测试出口的项目和证书放在一起，作为求职时的可核验材料。');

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
    if (!user) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    Promise.all([
      optional(fetchPythonProjectRecord()),
      optional(fetchJavaProjectRecord()),
      optional(fetchTestingPortfolio()),
      optional(fetchPythonProjectCertificate()),
      optional(fetchJavaProjectCertificate()),
      optional(fetchTestingCertificate()),
    ])
      .then(([pythonProject, javaProject, testingPortfolio, pythonCert, javaCert, testingCert]) => {
        setData({ pythonProject, javaProject, testingPortfolio, pythonCert, javaCert, testingCert });
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const python = data?.pythonProject;
  const java = data?.javaProject;
  const testingCert = data?.testingCert;
  const testingProjects = testingCert?.projects.length
    ? testingCert.projects
    : TESTING_FALLBACK.map((item) => ({
        ...item,
        minReviewScore: 80,
        accepted: false,
        reviewScore: null,
        submittedAt: null,
        status: 'missing' as const,
      }));
  const testingAccepted = testingCert?.projectsAccepted ?? testingProjects.filter((item) => item.accepted).length;
  const acceptedProjects = (python ? 1 : 0) + (java ? 1 : 0) + testingAccepted;
  const totalProjects = 5;
  const reviewScores = [
    python?.report.review?.score,
    java?.report.review?.score,
    ...testingProjects.map((item) => item.reviewScore),
  ].filter((score): score is number => typeof score === 'number');
  const averageReview = reviewScores.length
    ? Math.round(reviewScores.reduce((sum, score) => sum + score, 0) / reviewScores.length)
    : null;
  const certEligible = [data?.pythonCert?.eligible, data?.javaCert?.eligible, data?.testingCert?.eligible].filter(Boolean).length;
  const latestSubmittedAt = Math.max(
    python?.submittedAt ?? 0,
    java?.submittedAt ?? 0,
    ...(data?.testingPortfolio?.submissions.map((item) => item.submittedAt) ?? []),
    ...testingProjects.map((item) => item.submittedAt ?? 0),
  );

  const pythonCert: CertificateSummary | null = data?.pythonCert
    ? {
        eligible: data.pythonCert.eligible,
        percent: data.pythonCert.percent,
        passed: data.pythonCert.passed,
        total: data.pythonCert.total,
        certificateId: data.pythonCert.certificateId,
      }
    : null;
  const javaCert: CertificateSummary | null = data?.javaCert
    ? {
        eligible: data.javaCert.eligible,
        percent: data.javaCert.percent,
        passed: data.javaCert.passed,
        total: data.javaCert.total,
        certificateId: data.javaCert.certificateId,
      }
    : null;
  const testingCertSummary: CertificateSummary | null = testingCert
    ? {
        eligible: testingCert.eligible,
        percent: testingCert.percent,
        passed: testingCert.passed,
        total: testingCert.total,
        certificateId: testingCert.certificateId,
      }
    : null;

  return (
    <AppLayout>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div>
            <Tag color="purple" icon={<FolderOpenOutlined />}>就业作品集</Tag>
            <h1 style={{ margin: '10px 0 8px', fontSize: 34, color: '#111827' }}>项目与证书</h1>
            <Paragraph style={{ maxWidth: 760, margin: 0, color: '#4b5563', lineHeight: 1.8 }}>
              这里汇总三条轨道的服务端提交记录、代码审查分和证书状态。面试前把“做过什么、验收结果、审查分”放在一页，比只发仓库链接更清楚。
            </Paragraph>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>刷新</Button>
            <Button onClick={() => navigate('/progress')}>返回学习进度</Button>
          </div>
        </div>

        {authLoading && <div style={{ textAlign: 'center', padding: 48 }}><Spin /></div>}

        {!authLoading && !user && (
          <Alert
            style={{ marginTop: 20 }}
            type="warning"
            showIcon
            icon={<LockOutlined />}
            title="请先登录查看作品集"
            description="项目提交记录和证书都只对当前登录账号可见。"
            action={<Button onClick={() => navigate('/account')}>去登录</Button>}
          />
        )}

        {error && <Alert style={{ marginTop: 18 }} type="error" showIcon title="作品集加载失败" description={error} />}

        {user && (
          <Spin spinning={loading}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 20 }}>
              <Card size="small" styles={{ body: { padding: 16 } }}>
                <Text type="secondary">已收录项目</Text>
                <div style={{ fontSize: 30, fontWeight: 800, color: '#111827', margin: '4px 0' }}>{acceptedProjects}/{totalProjects}</div>
                <Text type="secondary" style={{ fontSize: 12 }}>Python、Java 与 3 个测试出口项目</Text>
              </Card>
              <Card size="small" styles={{ body: { padding: 16 } }}>
                <Text type="secondary">平均代码审查</Text>
                <div style={{ fontSize: 30, fontWeight: 800, color: '#2563eb', margin: '4px 0' }}>{averageReview ?? '—'}{averageReview === null ? '' : ' 分'}</div>
                <Text type="secondary" style={{ fontSize: 12 }}>{reviewScores.length} 份项目报告有审查分</Text>
              </Card>
              <Card size="small" styles={{ body: { padding: 16 } }}>
                <Text type="secondary">已达证书条件</Text>
                <div style={{ fontSize: 30, fontWeight: 800, color: '#059669', margin: '4px 0' }}>{certEligible}/3</div>
                <Text type="secondary" style={{ fontSize: 12 }}>Python / Java / 测试工程师</Text>
              </Card>
              <Card size="small" styles={{ body: { padding: 16 } }}>
                <Text type="secondary">最近提交</Text>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#7c3aed', margin: '10px 0' }}>{latestSubmittedAt ? formatDate(latestSubmittedAt) : '暂无提交'}</div>
                <Text type="secondary" style={{ fontSize: 12 }}>从项目工作区提交后更新</Text>
              </Card>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 16, marginTop: 20 }}>
              <ProjectCard
                title="Python 后端"
                description="FastAPI + PostgreSQL 任务管理 API，服务端隐藏验收 8 项，代码审查覆盖连接串、错误处理与 README。"
                accepted={Boolean(python)}
                passed={python?.report.passed ?? 0}
                total={python?.report.total ?? 8}
                reviewScore={python?.report.review?.score ?? null}
                submittedAt={python?.submittedAt ?? null}
                cert={pythonCert}
                onOpenProject={() => navigate('/python/project')}
                onOpenCert={() => navigate('/python/project/certificate')}
              />
              <ProjectCard
                title="Java 后端"
                description="Spring Boot + JPA + MySQL 图书管理 API，服务端隐藏验收 8 项，Docker 隔离运行与预览。"
                accepted={Boolean(java)}
                passed={java?.report.passed ?? 0}
                total={java?.report.total ?? 8}
                reviewScore={java?.report.review?.score ?? null}
                submittedAt={java?.submittedAt ?? null}
                cert={javaCert}
                onOpenProject={() => navigate('/java/project')}
                onOpenCert={() => navigate('/java/project/certificate')}
              />
            </div>

            <Card
              style={{ marginTop: 16 }}
              title={<span><SafetyCertificateOutlined /> 测试 / 质量工程出口</span>}
              extra={<Button size="small" onClick={() => navigate('/testing/portfolio')}>打开测试作品集</Button>}
            >
              {testingProjects.length === 0 ? (
                <Empty description="还没有测试出口项目记录" />
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                  {testingProjects.map((item) => (
                    <Card key={item.key} size="small" style={{ background: item.accepted ? '#f0fdf4' : '#fafafa' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                        <Text strong>{item.title}</Text>
                        <Tag color={item.accepted ? 'success' : item.status === 'review-low' ? 'warning' : 'default'}>
                          {item.accepted ? '已收录' : item.status === 'review-low' ? '审查待提升' : '待提交'}
                        </Tag>
                      </div>
                      <Paragraph type="secondary" style={{ margin: '8px 0', minHeight: 40, fontSize: 13 }}>{item.description}</Paragraph>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                        <Text type="secondary" style={{ fontSize: 12 }}>审查 {item.reviewScore === null ? '—' : `${item.reviewScore}/100`}</Text>
                        <Button size="small" type="link" onClick={() => navigate(`/testing/project/${item.key}`)}>打开项目</Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
              <div style={{ marginTop: 16, padding: 12, borderRadius: 8, background: testingCertSummary?.eligible ? '#ecfdf5' : '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div>
                    <Text strong>测试工程师就业证书</Text>
                    <div style={{ marginTop: 4 }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {testingCertSummary ? `课时 ${testingCertSummary.passed}/${testingCertSummary.total} · 3 个项目均要求审查 ≥80` : '证书状态暂不可用，可打开证书页重试'}
                      </Text>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    {testingCertSummary && <Progress type="circle" size={48} percent={testingCertSummary.percent} />}
                    <Button onClick={() => navigate('/testing/certificate')}>查看证书</Button>
                  </div>
                </div>
              </div>
            </Card>

            {!python && !java && testingAccepted === 0 && (
              <Card style={{ marginTop: 16 }}>
                <Empty
                  description="还没有项目记录，先从任意一条轨道完成一个 Capstone"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                >
                  <Button type="primary" onClick={() => navigate('/python/project')}>从 Python Capstone 开始</Button>
                  <Button style={{ marginLeft: 8 }} onClick={() => navigate('/testing/project')}>看测试出口项目</Button>
                </Empty>
              </Card>
            )}
          </Spin>
        )}
      </div>
    </AppLayout>
  );
}

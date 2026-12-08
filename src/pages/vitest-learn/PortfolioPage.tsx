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
  Input,
  Modal,
  Progress,
  Spin,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  ArrowRightOutlined,
  CheckCircleOutlined,
  CodeOutlined,
  CopyOutlined,
  DownloadOutlined,
  FileTextOutlined,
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
  fetchMyProjectReviews,
  fetchPythonProjectCertificate,
  fetchPythonProjectRecord,
  fetchTestingCertificate,
  fetchTestingPortfolio,
} from './runner';
import { buildPortfolioResume, type ResumeCertificate, type ResumeProject } from './portfolioResume';
import type {
  JavaProjectCertificate,
  JavaProjectRecord,
  ProjectReviewState,
  PythonProjectCertificate,
  PythonProjectRecord,
  TestingCertificateProject,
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
  projectReviews: ProjectReviewState[];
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

const TESTING_STACKS: Record<string, string> = {
  'vitest-quality-gate': 'Vitest 4、TypeScript、CI 质量门禁',
  'vitest-component-library': 'Vitest 4、happy-dom、React 组件测试',
  'vitest-api-contract': 'Vitest 4、MSW 2、TypeScript',
};

const REVIEW_META = {
  pending: { label: '待审核', color: 'default', background: 'var(--surface-subtle)' },
  approved: { label: '已通过', color: 'success', background: 'var(--brand-tint)' },
  changes_requested: { label: '需修改', color: 'warning', background: 'var(--warning-tint)' },
} as const;

function reviewKey(trackKey: string, projectKey: string): string {
  return `${trackKey}:${projectKey}`;
}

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

function ManualReviewBox({ review }: { review: ProjectReviewState | null }) {
  const status = review?.status ?? 'pending';
  const meta = REVIEW_META[status];
  return (
    <div style={{ marginTop: 10, padding: 10, borderRadius: 8, background: meta.background }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <Text strong style={{ fontSize: 13 }}>人工审查</Text>
        <Tag color={meta.color} style={{ marginInlineEnd: 0 }}>{meta.label}</Tag>
        {review?.reviewedAt && (
          <Text type="secondary" style={{ fontSize: 11 }}>{formatDate(review.reviewedAt)}</Text>
        )}
      </div>
      {review?.note && (
        <Paragraph style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--ink-secondary)', whiteSpace: 'pre-wrap' }}>
          {review.note}
        </Paragraph>
      )}
    </div>
  );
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
  manualReview,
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
  manualReview: ProjectReviewState | null;
  onOpenProject: () => void;
  onOpenCert?: () => void;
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
      {onOpenCert && (
        <div style={{ marginTop: 14, padding: 10, borderRadius: 8, background: cert?.eligible ? 'var(--brand-tint)' : 'var(--surface-subtle)' }}>
          <Text strong style={{ fontSize: 13 }}>
            {cert?.eligible ? <><CheckCircleOutlined /> 证书已签发</> : '项目证书'}
          </Text>
          <div style={{ marginTop: 4 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {cert ? `课时 ${cert.passed}/${cert.total} · 考试与项目要求见证书页` : '证书状态暂不可用，可打开证书页重试'}
            </Text>
          </div>
        </div>
      )}
      {accepted && <ManualReviewBox review={manualReview} />}
      <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
        <Button size="small" onClick={onOpenProject}>打开项目 <ArrowRightOutlined /></Button>
        {onOpenCert && <Button size="small" type="link" onClick={onOpenCert}>查看证书</Button>}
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
  const [resumeOpen, setResumeOpen] = useState(false);
  const [resumeText, setResumeText] = useState('');

  usePageMeta('就业作品集 | StackGym', '把 Python、Java、前端 Capstone 与测试出口的项目和证书放在一起，作为求职时的可核验材料。');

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
      optional(fetchMyProjectReviews()),
    ])
      .then(([pythonProject, javaProject, testingPortfolio, pythonCert, javaCert, testingCert, myReviews]) => {
        setData({
          pythonProject,
          javaProject,
          testingPortfolio,
          pythonCert,
          javaCert,
          testingCert,
          projectReviews: myReviews?.reviews ?? [],
        });
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const python = data?.pythonProject;
  const java = data?.javaProject;
  const frontendSubmission = data?.testingPortfolio?.submissions.find(
    (item) => item.projectKey === 'frontend-app-capstone',
  );
  const testingCert = data?.testingCert;
  const submissionByKey = new Map(
    (data?.testingPortfolio?.submissions ?? []).map((item) => [item.projectKey, item]),
  );
  const reviewByKey = new Map(
    (data?.projectReviews ?? []).map((item) => [reviewKey(item.trackKey, item.projectKey), item]),
  );
  const testingProjects: TestingCertificateProject[] = testingCert?.projects.length
    ? testingCert.projects
    : TESTING_FALLBACK.map((item) => {
        const submission = submissionByKey.get(item.key);
        const reviewScore = submission?.report.review?.score ?? null;
        const accepted = typeof reviewScore === 'number' && reviewScore >= 80;
        return {
          ...item,
          minReviewScore: 80,
          accepted,
          reviewScore,
          submittedAt: submission?.submittedAt ?? null,
          status: accepted ? 'accepted' : reviewScore === null ? 'missing' : 'review-low',
        };
      });
  const testingAccepted = testingCert?.projectsAccepted ?? testingProjects.filter((item) => item.accepted).length;
  const acceptedProjects = (python ? 1 : 0) + (java ? 1 : 0) + (frontendSubmission ? 1 : 0) + testingAccepted;
  const totalProjects = 6;
  const reviewScores = [
    python?.report.review?.score,
    java?.report.review?.score,
    frontendSubmission?.report.review?.score,
    ...testingProjects.map((item) => item.reviewScore),
  ].filter((score): score is number => typeof score === 'number');
  const averageReview = reviewScores.length
    ? Math.round(reviewScores.reduce((sum, score) => sum + score, 0) / reviewScores.length)
    : null;
  const certEligible = [data?.pythonCert?.eligible, data?.javaCert?.eligible, data?.testingCert?.eligible].filter(Boolean).length;
  const latestSubmittedAt = Math.max(
    python?.submittedAt ?? 0,
    java?.submittedAt ?? 0,
    frontendSubmission?.submittedAt ?? 0,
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

  const resumeProjects: ResumeProject[] = [];
  if (python) {
    resumeProjects.push({
      track: 'Python 后端',
      title: python.title,
      summary: 'FastAPI + PostgreSQL 任务管理 API，覆盖任务 CRUD、分页过滤、参数校验与统一错误处理。',
      stack: 'Python 3.13、FastAPI、Pydantic、SQLAlchemy、PostgreSQL、pytest',
      accepted: true,
      passed: python.report.passed,
      total: python.report.total,
      reviewScore: python.report.review?.score ?? null,
      submittedAt: python.submittedAt,
      certificateId: data?.pythonCert?.certificateId ?? null,
    });
  }
  if (java) {
    resumeProjects.push({
      track: 'Java 后端',
      title: java.title,
      summary: 'Spring Boot + JPA + MySQL 图书管理 API，覆盖 CRUD、分页搜索、参数校验与统一错误映射。',
      stack: 'Java 21、Spring Boot 3.4、Spring Data JPA、MySQL 8.4、JUnit 5、Docker',
      accepted: true,
      passed: java.report.passed,
      total: java.report.total,
      reviewScore: java.report.review?.score ?? null,
      submittedAt: java.submittedAt,
      certificateId: data?.javaCert?.certificateId ?? null,
    });
  }
  if (frontendSubmission) {
    resumeProjects.push({
      track: '前端开发',
      title: frontendSubmission.title,
      summary: 'React 任务看板，覆盖路由解析、API 成功与失败、表单新增和加载错误态，服务端隐藏验收 6 项。',
      stack: 'React 19、Vite 6、happy-dom、Testing Library、Vitest 4',
      accepted: true,
      passed: frontendSubmission.report.passed,
      total: frontendSubmission.report.total,
      reviewScore: frontendSubmission.report.review?.score ?? null,
      submittedAt: frontendSubmission.submittedAt,
      certificateId: null,
    });
  }
  for (const item of testingProjects) {
    if (!item.accepted) continue;
    const submission = submissionByKey.get(item.key);
    resumeProjects.push({
      track: '测试 / 质量工程',
      title: item.title,
      summary: item.description,
      stack: TESTING_STACKS[item.key] ?? 'Vitest 4、TypeScript',
      accepted: true,
      passed: submission?.report.passed ?? 0,
      total: submission?.report.total ?? 0,
      reviewScore: item.reviewScore,
      submittedAt: item.submittedAt,
      certificateId: null,
    });
  }

  const resumeCertificates: ResumeCertificate[] = [];
  if (data?.pythonCert?.eligible) {
    resumeCertificates.push({
      title: 'Python 后端项目证书',
      certificateId: data.pythonCert.certificateId,
      issuedAt: data.pythonCert.issuedAt,
    });
  }
  if (data?.javaCert?.eligible) {
    resumeCertificates.push({
      title: 'Java 后端项目证书',
      certificateId: data.javaCert.certificateId,
      issuedAt: data.javaCert.issuedAt,
    });
  }
  if (testingCert?.eligible) {
    resumeCertificates.push({
      title: '测试工程师就业证书',
      certificateId: testingCert.certificateId,
      issuedAt: testingCert.issuedAt,
    });
  }

  const openResume = () => {
    if (!data) {
      message.info('作品集还在加载，请稍后再试');
      return;
    }
    setResumeText(buildPortfolioResume({
      learnerName: user?.name,
      generatedAt: Date.now(),
      projects: resumeProjects,
      certificates: resumeCertificates,
    }));
    setResumeOpen(true);
  };

  const copyResume = async () => {
    try {
      await navigator.clipboard.writeText(resumeText);
      message.success('已复制求职材料');
    } catch {
      message.warning('浏览器不允许自动复制，请在预览框中手动全选复制');
    }
  };

  const downloadResume = () => {
    if (!resumeText) return;
    const blob = new Blob([resumeText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `stackgym-portfolio-${new Date().toISOString().slice(0, 10)}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div>
            <Tag icon={<FolderOpenOutlined />}>就业作品集</Tag>
            <h1 style={{ margin: '10px 0 8px', fontSize: 32, fontWeight: 590, letterSpacing: '-0.035em', color: '#17181a' }}>项目与证书</h1>
            <Paragraph style={{ maxWidth: 760, margin: 0, color: '#4b5058', lineHeight: 1.75, fontSize: 13 }}>
              这里汇总三条轨道的服务端提交记录、代码审查分和证书状态。面试前把“做过什么、验收结果、审查分”放在一页，比只发仓库链接更清楚。
            </Paragraph>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {user && (
              <Button type="primary" icon={<FileTextOutlined />} onClick={openResume} disabled={!data || loading}>
                生成求职材料
              </Button>
            )}
            <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>刷新</Button>
            <Button onClick={() => navigate('/progress')}>返回学习进度</Button>
          </div>
        </div>

        {authLoading && <div style={{ textAlign: 'center', padding: 48 }}><Spin /></div>}

        {!authLoading && !user && (
          <Alert
            style={{ marginTop: 20 }}
            type="info"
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
                <div style={{ fontSize: 28, fontWeight: 590, letterSpacing: '-0.03em', color: '#17181a', margin: '4px 0' }}>{acceptedProjects}/{totalProjects}</div>
                <Text type="secondary" style={{ fontSize: 12 }}>Python、Java、前端 Capstone 与 3 个测试出口项目</Text>
              </Card>
              <Card size="small" styles={{ body: { padding: 16 } }}>
                <Text type="secondary">平均代码审查</Text>
                <div style={{ fontSize: 28, fontWeight: 590, letterSpacing: '-0.03em', color: '#5e6ad2', margin: '4px 0' }}>{averageReview ?? '—'}{averageReview === null ? '' : ' 分'}</div>
                <Text type="secondary" style={{ fontSize: 12 }}>{reviewScores.length} 份项目报告有审查分</Text>
              </Card>
              <Card size="small" styles={{ body: { padding: 16 } }}>
                <Text type="secondary">已达证书条件</Text>
                <div style={{ fontSize: 28, fontWeight: 590, letterSpacing: '-0.03em', color: 'var(--success)', margin: '4px 0' }}>{certEligible}/3</div>
                <Text type="secondary" style={{ fontSize: 12 }}>Python / Java / 测试工程师</Text>
              </Card>
              <Card size="small" styles={{ body: { padding: 16 } }}>
                <Text type="secondary">最近提交</Text>
                <div style={{ fontSize: 18, fontWeight: 590, color: '#5e6ad2', margin: '10px 0' }}>{latestSubmittedAt ? formatDate(latestSubmittedAt) : '暂无提交'}</div>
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
                manualReview={reviewByKey.get(reviewKey('python', python?.projectKey ?? 'python-task-api')) ?? null}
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
                manualReview={reviewByKey.get(reviewKey('java', java?.projectKey ?? 'java-library-api')) ?? null}
                onOpenProject={() => navigate('/java/project')}
                onOpenCert={() => navigate('/java/project/certificate')}
              />
              <ProjectCard
                title="前端应用 Capstone"
                description="React 任务看板，服务端隐藏验收 6 项，覆盖路由、API、表单与错误态；作为前端项目展示，不计入测试工程师证书。"
                accepted={Boolean(frontendSubmission)}
                passed={frontendSubmission?.report.passed ?? 0}
                total={frontendSubmission?.report.total ?? 6}
                reviewScore={frontendSubmission?.report.review?.score ?? null}
                submittedAt={frontendSubmission?.submittedAt ?? null}
                cert={null}
                manualReview={reviewByKey.get(reviewKey('vitest', 'frontend-app-capstone')) ?? null}
                onOpenProject={() => navigate('/frontend/project/frontend-app-capstone')}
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
                    <Card key={item.key} size="small" style={{ background: item.accepted ? 'var(--brand-tint)' : 'var(--surface-subtle)' }}>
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
                      {item.accepted && (
                        <ManualReviewBox review={reviewByKey.get(reviewKey('testing', item.key)) ?? null} />
                      )}
                    </Card>
                  ))}
                </div>
              )}
              <div style={{ marginTop: 16, padding: 12, borderRadius: 8, background: testingCertSummary?.eligible ? 'var(--brand-tint)' : 'var(--surface-subtle)' }}>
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

            {!python && !java && !frontendSubmission && testingAccepted === 0 && (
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

      <Modal
        title="求职材料预览"
        open={resumeOpen}
        onCancel={() => setResumeOpen(false)}
        width={860}
        footer={[
          <Button key="close" onClick={() => setResumeOpen(false)}>关闭</Button>,
          <Button key="copy" icon={<CopyOutlined />} onClick={copyResume}>复制 Markdown</Button>,
          <Button key="download" type="primary" icon={<DownloadOutlined />} onClick={downloadResume}>下载 .md</Button>,
        ]}
      >
        <Paragraph type="secondary" style={{ marginBottom: 12 }}>
          只包含服务端已收录的项目与已签发证书，可直接粘贴到简历或项目介绍中；未完成的项目不会写入。
        </Paragraph>
        <Input.TextArea
          value={resumeText}
          readOnly
          rows={22}
          style={{ fontFamily: 'Consolas, monospace', fontSize: 12 }}
        />
      </Modal>
    </AppLayout>
  );
}

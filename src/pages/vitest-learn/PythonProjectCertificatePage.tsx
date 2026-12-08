/**
 * Python 后端项目证书：30 节 + Python 考试 + FastAPI/PostgreSQL Capstone
 * 服务端验收 + 代码审查。
 */
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Progress, Spin, Tag, Typography, message } from 'antd';
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloudUploadOutlined,
  PrinterOutlined,
  SafetyCertificateOutlined,
  ShareAltOutlined,
} from '@ant-design/icons';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { useAuth } from './auth';
import { fetchPythonProjectCertificate } from './runner';
import type { PythonProjectCertificate } from './types';

const { Paragraph, Text } = Typography;

function statusTag(ok: boolean, pendingLabel: string, okLabel: string) {
  return <Tag color={ok ? 'success' : 'default'}>{ok ? okLabel : pendingLabel}</Tag>;
}

export default function PythonProjectCertificatePage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [cert, setCert] = useState<PythonProjectCertificate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  usePageMeta(
    'Python 后端项目证书 | FastAPI + PostgreSQL | StackGym 全栈训练场',
    '完成 Python 30 节核心课时、结业考试并通过 FastAPI + PostgreSQL 任务管理项目验收与代码审查后，申请服务端核验的 Python 后端项目证书。',
  );

  const load = useCallback(() => {
    if (!user) {
      setCert(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    fetchPythonProjectCertificate()
      .then(setCert)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const lessonsOk = Boolean(cert && cert.total > 0 && cert.passed === cert.total);
  const projectOk = Boolean(cert?.project.accepted);
  const dateText = new Date(cert?.issuedAt ?? Date.now()).toLocaleDateString('zh-CN');
  const certificateNo = cert?.certificateId ?? '待满足条件后生成';

  const share = async () => {
    if (!cert?.certificateId) return;
    const text = `我完成了 Python 30 节核心课时、结业考试与 FastAPI + PostgreSQL 任务管理项目，获得 Python 后端项目证书：${cert.certificateId}`;
    try {
      await navigator.clipboard.writeText(text);
      message.success('证书信息已复制');
    } catch {
      message.info(text);
    }
  };

  return (
    <AppLayout>
      <div style={{ maxWidth: 980, margin: '0 auto' }}>
        <Button type="link" icon={<ArrowLeftOutlined />} onClick={() => navigate('/python/project')} style={{ paddingInline: 0 }}>
          返回 Python Capstone
        </Button>

        <section
          style={{
            marginTop: 8,
            padding: '32px 28px',
            borderRadius: 18,
            border: '1px solid var(--brand-tint-strong)',
            background: 'linear-gradient(135deg, var(--brand-tint), #ffffff 60%)',
          }}
        >
          <Tag color="geekblue" icon={<SafetyCertificateOutlined />}>服务端核验</Tag>
          <h1 style={{ margin: '12px 0 8px', fontSize: '36px', color: 'var(--ink)' }}>
            Python 后端项目证书
          </h1>
          <Paragraph style={{ maxWidth: 760, margin: 0, color: 'var(--ink-secondary)', lineHeight: 1.9, fontSize: 15 }}>
            证书要求完成 Python 30 节核心课时、通过 Python 结业考试 80 分，并让 FastAPI + PostgreSQL
            任务管理 API 通过服务端隐藏验收且代码审查达到 80 分。进阶选修 70 节可继续学习，但不计入本证书门槛。
          </Paragraph>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
            <Button type="primary" icon={<CloudUploadOutlined />} onClick={() => navigate('/python/project')}>
              打开项目工作区
            </Button>
            <Button icon={<ArrowRightOutlined />} onClick={() => navigate('/exam?track=python')}>
              参加 Python 结业考试
            </Button>
            <Button onClick={load} loading={loading}>刷新核验</Button>
          </div>
        </section>

        {authLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>}

        {!authLoading && !user && (
          <Alert
            style={{ marginTop: 18 }}
            type="warning"
            showIcon
            title="登录后申请项目证书"
            description="证书按账号的 Python 课时进度、考试成绩和项目提交记录核验，游客无法生成正式证书。"
            action={<Button onClick={() => navigate('/account')}>去登录</Button>}
          />
        )}

        {error && <Alert style={{ marginTop: 18 }} type="error" showIcon title="证书核验失败" description={error} />}

        {user && (
          <Spin spinning={loading}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, marginTop: 20 }}>
              <Card size="small">
                <Text type="secondary">Python 课程</Text>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
                  <span style={{ fontSize: 28, fontWeight: 800, color: lessonsOk ? '#10b981' : '#d97706' }}>
                    {cert?.passed ?? 0}
                  </span>
                  <span style={{ color: 'var(--ink-muted)' }}>/ {cert?.total ?? 30}</span>
                </div>
                <Progress percent={cert?.percent ?? 0} showInfo={false} strokeColor={lessonsOk ? '#10b981' : '#d97706'} />
                {statusTag(lessonsOk, '还差课时', '已完成')}
              </Card>
              <Card size="small">
                <Text type="secondary">Python 结业考试</Text>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
                  <span style={{ fontSize: 28, fontWeight: 800, color: cert?.examPassed ? '#10b981' : '#d97706' }}>
                    {cert?.examScore ?? 0}
                  </span>
                  <span style={{ color: 'var(--ink-muted)' }}>/ 100 · 80 通过</span>
                </div>
                <Progress percent={cert?.examScore ?? 0} showInfo={false} strokeColor={cert?.examPassed ? '#10b981' : '#d97706'} />
                {statusTag(Boolean(cert?.examPassed), '待通过', '已通过')}
              </Card>
              <Card size="small">
                <Text type="secondary">FastAPI 项目</Text>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
                  <span style={{ fontSize: 28, fontWeight: 800, color: projectOk ? '#10b981' : '#d97706' }}>
                    {cert?.project.reviewScore ?? '—'}
                  </span>
                  <span style={{ color: 'var(--ink-muted)' }}>/ 100 审查分</span>
                </div>
                <Progress percent={cert?.project.reviewScore ?? 0} showInfo={false} strokeColor={projectOk ? '#10b981' : '#d97706'} />
                {statusTag(projectOk, cert?.project.status === 'review-low' ? '审查分不足' : '未提交', '已收录')}
              </Card>
            </div>

            {cert?.eligible ? (
              <section
                style={{
                  marginTop: 24,
                  padding: '30px 26px',
                  borderRadius: 18,
                  border: '3px double var(--brand)',
                  background: 'linear-gradient(135deg, var(--brand-tint), #ffffff 55%, var(--brand-tint))',
                  boxShadow: '0 18px 45px rgba(94, 106, 210, 0.12)',
                }}
              >
                <div style={{ textAlign: 'center' }}>
                  <SafetyCertificateOutlined style={{ fontSize: 34, color: 'var(--brand)' }} />
                  <div style={{ marginTop: 8, letterSpacing: 6, color: 'var(--brand)', fontSize: 13 }}>PYTHON BACKEND PROJECT</div>
                  <h2 style={{ margin: '12px 0 6px', fontSize: '32px', color: 'var(--ink)' }}>
                    Python 后端项目证书
                  </h2>
                  <Text type="secondary">FastAPI + SQLAlchemy + PostgreSQL · 服务端核验</Text>
                </div>
                <div style={{ maxWidth: 650, margin: '26px auto 0', textAlign: 'center' }}>
                  <Text style={{ fontSize: 15 }}>兹证明</Text>
                  <div style={{ margin: '10px 0', fontSize: 30, fontWeight: 800, color: 'var(--ink)' }}>
                    {cert.learnerName ?? user.name}
                  </div>
                  <Paragraph style={{ color: 'var(--ink-secondary)', lineHeight: 2, fontSize: 15 }}>
                    已完成 Python 全部 {cert.total} 个课时，通过 Python 结业考试（{cert.examScore} 分），
                    并完成 FastAPI + SQLAlchemy + PostgreSQL 任务管理 API 的服务端隐藏验收
                    （{cert.project.passedCriteria}/{cert.project.totalCriteria} 项），
                    代码审查 {cert.project.reviewScore} 分。
                  </Paragraph>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', maxWidth: 720, margin: '28px auto 0', paddingTop: 18, borderTop: '1px solid var(--brand-tint-strong)' }}>
                  <div>
                    <Text type="secondary">证书编号</Text>
                    <div style={{ fontFamily: 'monospace', color: 'var(--brand)', fontWeight: 700 }}>{certificateNo}</div>
                  </div>
                  <div>
                    <Text type="secondary">签发日期</Text>
                    <div style={{ color: 'var(--ink-secondary)' }}>{dateText}</div>
                  </div>
                  <div>
                    <Text type="secondary">核验方式</Text>
                    <div style={{ color: 'var(--ink-secondary)' }}>课时 + 考试 + 项目验收</div>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginTop: 22 }}>
                  <Button icon={<PrinterOutlined />} onClick={() => window.print()}>打印 / 保存 PDF</Button>
                  <Button icon={<ShareAltOutlined />} onClick={share}>复制证书信息</Button>
                </div>
              </section>
            ) : (
              <Alert
                style={{ marginTop: 22 }}
                type="info"
                showIcon
                icon={<ClockCircleOutlined />}
                title="距离 Python 项目证书还差几步"
                description={
                  <div style={{ lineHeight: 1.9 }}>
                    {!lessonsOk && <div>· 完成 Python 30 节核心课时（当前 {cert?.passed ?? 0}/{cert?.total ?? 30}）</div>}
                    {!cert?.examPassed && <div>· 通过 Python 结业考试（当前 {cert?.examScore ?? 0}/100，需 80 分）</div>}
                    {!projectOk && <div>· 让 Python Capstone 通过服务端验收，且代码审查 ≥ 80（当前 {cert?.project.reviewScore ?? '—'}）</div>}
                  </div>
                }
              />
            )}

            <Card style={{ marginTop: 22 }} title="项目核验明细">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{cert?.project.title ?? 'Capstone：任务管理 API'}</div>
                  <div style={{ color: 'var(--ink-muted)', fontSize: 13, marginTop: 2 }}>
                    服务端隐藏验收 {cert?.project.passedCriteria ?? 0}/{cert?.project.totalCriteria ?? 8} 项通过
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Tag color={cert?.project.accepted ? 'success' : cert?.project.status === 'review-low' ? 'warning' : 'default'}>
                    {cert?.project.accepted ? '已收录' : cert?.project.status === 'review-low' ? '审查分不足' : '未提交'}
                  </Tag>
                  <Text type="secondary">{cert?.project.submittedAt ? new Date(cert.project.submittedAt).toLocaleString('zh-CN') : '—'}</Text>
                  <Button size="small" onClick={() => navigate('/python/project')}>
                    打开项目 <ArrowRightOutlined />
                  </Button>
                </div>
              </div>
              {cert?.project.status === 'review-low' && (
                <Alert
                  style={{ marginTop: 14 }}
                  type="warning"
                  showIcon
                  title="项目验收已通过，但代码审查低于 80"
                  description="回到项目补充分页边界、异常处理、自有测试和 README 说明，再重新提交；覆盖旧记录后证书会自动重新核验。"
                />
              )}
            </Card>
          </Spin>
        )}

        <Card style={{ marginTop: 22, background: 'var(--surface-subtle)', borderColor: 'var(--line)' }}>
          <Text strong>和 Python 结业证书的区别</Text>
          <ul style={{ margin: '10px 0 0', paddingLeft: 20, color: 'var(--ink-secondary)', lineHeight: 1.9 }}>
            <li>结业证书：完成 Python 30 节核心课时 + 通过 Python 考试。</li>
            <li>项目证书：额外要求 FastAPI + SQLAlchemy + PostgreSQL 项目通过隐藏验收，代码审查 ≥ 80。</li>
            <li>项目验收由服务端重新运行，前端 localStorage 不能伪造。</li>
          </ul>
          <div style={{ marginTop: 12, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Button icon={<CheckCircleOutlined />} onClick={() => navigate('/certificate?track=python')}>查看 Python 结业证书</Button>
            <Button onClick={() => navigate('/python')}>返回 Python 轨道</Button>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}

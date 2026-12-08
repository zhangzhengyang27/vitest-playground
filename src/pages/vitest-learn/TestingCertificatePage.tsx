/**
 * 测试工程师就业证书：课程、考试、作品集三部分都由服务端核验。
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
import { fetchTestingCertificate } from './runner';
import type { TestingEmploymentCertificate } from './types';

const { Paragraph, Text } = Typography;

function requirementColor(ok: boolean) {
  return ok ? 'success' : 'default';
}

export default function TestingCertificatePage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [cert, setCert] = useState<TestingEmploymentCertificate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  usePageMeta(
    '测试工程师就业证书 | StackGym 全栈训练场',
    '完成 Vitest 76 课、通过结业考试并提交三个测试出口项目，申请服务端核验的测试工程师就业证书。',
  );

  const load = useCallback(() => {
    if (!user) {
      setCert(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    fetchTestingCertificate()
      .then(setCert)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const lessonsOk = Boolean(cert && cert.total > 0 && cert.passed === cert.total);
  const projectsOk = Boolean(cert && cert.projectsAccepted === cert.projectsRequired);
  const dateText = new Date(cert?.issuedAt ?? Date.now()).toLocaleDateString('zh-CN');
  const certificateNo = cert?.certificateId ?? '待满足条件后生成';

  const share = async () => {
    if (!cert?.certificateId) return;
    const text = `我完成了 Vitest 76 课、结业考试与 3 个测试出口项目，获得测试工程师就业证书：${cert.certificateId}`;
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
        <Button type="link" icon={<ArrowLeftOutlined />} onClick={() => navigate('/testing/portfolio')} style={{ paddingInline: 0 }}>
          返回测试出口作品集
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
          <Tag icon={<SafetyCertificateOutlined />}>服务端核验</Tag>
          <h1 style={{ margin: '12px 0 8px', fontSize: 32, fontWeight: 590, letterSpacing: '-0.035em', color: '#17181a' }}>
            测试工程师就业证书
          </h1>
          <Paragraph style={{ maxWidth: 720, margin: 0, color: '#4b5058', lineHeight: 1.75, fontSize: 13 }}>
            这不是“看完视频”的结业证明。证书要求完成 Vitest 全部 76 课、通过 80 分结业考试，
            并提交 3 个通过服务端隐藏验收、代码审查 ≥ 80 分的测试出口项目。
          </Paragraph>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
            <Button type="primary" icon={<CloudUploadOutlined />} onClick={() => navigate('/testing/portfolio')}>
              查看作品集
            </Button>
            <Button icon={<ArrowRightOutlined />} onClick={() => navigate('/exam?track=vitest')}>
              参加结业考试
            </Button>
            <Button onClick={() => navigate('/testing/path')}>查看学习路径</Button>
            <Button onClick={load} loading={loading}>刷新核验</Button>
          </div>
        </section>

        {authLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>}

        {!authLoading && !user && (
          <Alert
            style={{ marginTop: 18 }}
            type="warning"
            showIcon
            title="登录后申请就业证书"
            description="证书按账号的课时进度、考试成绩和作品集记录核验，游客无法生成正式证书。"
            action={<Button onClick={() => navigate('/account')}>去登录</Button>}
          />
        )}

        {error && <Alert style={{ marginTop: 18 }} type="error" showIcon title="证书核验失败" description={error} />}

        {user && (
          <Spin spinning={loading}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, marginTop: 20 }}>
              <Card size="small">
                <Text type="secondary">课程进度</Text>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
                  <span style={{ fontSize: 28, fontWeight: 800, color: lessonsOk ? '#10b981' : 'var(--brand)' }}>
                    {cert?.passed ?? 0}
                  </span>
                  <span style={{ color: 'var(--ink-muted)' }}>/ {cert?.total ?? 76}</span>
                </div>
                <Progress percent={cert?.percent ?? 0} showInfo={false} strokeColor={lessonsOk ? '#10b981' : '#5e6ad2'} />
                <Tag color={requirementColor(lessonsOk)}>{lessonsOk ? '已完成' : '还差课时'}</Tag>
              </Card>
              <Card size="small">
                <Text type="secondary">结业考试</Text>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
                  <span style={{ fontSize: 28, fontWeight: 800, color: cert?.examPassed ? '#10b981' : '#d97706' }}>
                    {cert?.examScore ?? 0}
                  </span>
                  <span style={{ color: 'var(--ink-muted)' }}>/ 100 · 80 分通过</span>
                </div>
                <Progress percent={cert?.examScore ?? 0} showInfo={false} strokeColor={cert?.examPassed ? '#10b981' : '#d97706'} />
                <Tag color={requirementColor(Boolean(cert?.examPassed))}>{cert?.examPassed ? '已通过' : '待通过'}</Tag>
              </Card>
              <Card size="small">
                <Text type="secondary">作品集项目</Text>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
                  <span style={{ fontSize: 28, fontWeight: 800, color: projectsOk ? '#10b981' : 'var(--brand)' }}>
                    {cert?.projectsAccepted ?? 0}
                  </span>
                  <span style={{ color: 'var(--ink-muted)' }}>/ {cert?.projectsRequired ?? 3}</span>
                </div>
                <Progress
                  percent={cert?.projectsRequired ? Math.round((cert.projectsAccepted / cert.projectsRequired) * 100) : 0}
                  showInfo={false}
                  strokeColor={projectsOk ? '#10b981' : '#5e6ad2'}
                />
                <Tag color={requirementColor(projectsOk)}>{projectsOk ? '已满足' : '待提交'}</Tag>
              </Card>
            </div>

            {cert?.eligible ? (
              <section
                id="employment-certificate"
                style={{
                  marginTop: 24,
                  padding: '30px 26px',
                  borderRadius: 18,
                  border: '3px double #d4a017',
                  background: 'linear-gradient(135deg, #fffdf5, #ffffff 55%, var(--warning-tint))',
                  boxShadow: '0 18px 45px rgba(180, 130, 20, 0.12)',
                }}
              >
                <div style={{ textAlign: 'center' }}>
                  <SafetyCertificateOutlined style={{ fontSize: 34, color: '#d97706' }} />
                  <div style={{ marginTop: 8, letterSpacing: 6, color: '#92400e', fontSize: 13 }}>TESTING ENGINEER EMPLOYMENT</div>
                  <h2 style={{ margin: '12px 0 6px', fontSize: '32px', color: 'var(--ink)' }}>
                    测试工程师就业证书
                  </h2>
                  <Text type="secondary">Vitest 测试出口 · 服务端核验</Text>
                </div>
                <div style={{ maxWidth: 650, margin: '26px auto 0', textAlign: 'center' }}>
                  <Text style={{ fontSize: 15 }}>兹证明</Text>
                  <div style={{ margin: '10px 0', fontSize: 30, fontWeight: 800, color: 'var(--ink)' }}>
                    {cert.learnerName ?? user.name}
                  </div>
                  <Paragraph style={{ color: 'var(--ink-secondary)', lineHeight: 2, fontSize: 15 }}>
                    已完成 Vitest 全部 {cert.total} 个课时，通过结业考试（{cert.examScore} 分），
                    并在 CI 质量门禁、组件库测试、API 契约三个项目中完成服务端隐藏验收，
                    代码审查均达到 80 分以上。
                  </Paragraph>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', maxWidth: 720, margin: '28px auto 0', paddingTop: 18, borderTop: '1px solid #f1e3b5' }}>
                  <div>
                    <Text type="secondary">证书编号</Text>
                    <div style={{ fontFamily: 'monospace', color: '#92400e', fontWeight: 700 }}>{certificateNo}</div>
                  </div>
                  <div>
                    <Text type="secondary">签发日期</Text>
                    <div style={{ color: 'var(--ink-secondary)' }}>{dateText}</div>
                  </div>
                  <div>
                    <Text type="secondary">核验方式</Text>
                    <div style={{ color: 'var(--ink-secondary)' }}>账号进度 + 考试 + 作品集</div>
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
                title="距离就业证书还差几步"
                description={
                  <div style={{ lineHeight: 1.9 }}>
                    {!lessonsOk && <div>· 完成 Vitest 全部课时（当前 {cert?.passed ?? 0}/{cert?.total ?? 76}）</div>}
                    {!cert?.examPassed && <div>· 通过结业考试（当前 {cert?.examScore ?? 0}/100，需 80 分）</div>}
                    {!projectsOk && <div>· 提交 3 个测试出口项目并通过服务端验收 + 代码审查 ≥ 80</div>}
                  </div>
                }
              />
            )}

            <Card style={{ marginTop: 22 }} title="项目核验明细">
              <div style={{ display: 'grid', gap: 10 }}>
                {(cert?.projects ?? []).map((project) => (
                  <div
                    key={project.key}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 12,
                      alignItems: 'center',
                      padding: '11px 12px',
                      border: '1px solid var(--line)',
                      borderRadius: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{project.title}</div>
                      <div style={{ color: 'var(--ink-muted)', fontSize: 13, marginTop: 2 }}>{project.description}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <Tag color={project.accepted ? 'success' : project.status === 'review-low' ? 'warning' : 'default'}>
                        {project.accepted ? '已收录' : project.status === 'review-low' ? '审查分不足' : '未提交'}
                      </Tag>
                      <Text type="secondary">
                        {project.reviewScore === null ? '—' : `${project.reviewScore}/100`}
                      </Text>
                      <Button size="small" onClick={() => navigate(`/testing/project/${project.key}`)}>
                        打开 <ArrowRightOutlined />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              {cert?.projects.some((project) => project.reviewScore !== null && project.reviewScore < 80) && (
                <Alert
                  style={{ marginTop: 14 }}
                  type="warning"
                  showIcon
                  title="有项目验收通过，但代码审查低于 80"
                  description="回到对应项目补充错误处理、边界测试和 README 说明，再重新提交；覆盖旧记录后证书会自动重新核验。"
                />
              )}
            </Card>
          </Spin>
        )}

        <Card style={{ marginTop: 22, background: 'var(--surface-subtle)', borderColor: 'var(--line)' }}>
          <Text strong>和结业证书的区别</Text>
          <ul style={{ margin: '10px 0 0', paddingLeft: 20, color: 'var(--ink-secondary)', lineHeight: 1.9 }}>
            <li>结业证书：完成课时 + 通过考试，证明学习完成度。</li>
            <li>就业证书：额外要求 3 个真实测试交付物，证明能写、能跑、能通过审查。</li>
            <li>项目验收由服务端隐藏测试复验，前端 localStorage 不能伪造。</li>
          </ul>
          <div style={{ marginTop: 12 }}>
            <Button onClick={() => navigate('/certificate?track=vitest')}>查看前端开发结业证书</Button>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}

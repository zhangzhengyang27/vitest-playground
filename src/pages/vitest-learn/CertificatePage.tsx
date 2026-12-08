/**
 * 结业证书。
 * - 登录用户：课时进度与考试成绩都从 /api/me/certificate 读取，服务端核验。
 * - 游客：使用本机进度与本地考试成绩预览，明确标注为游客证书。
 */
import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Input, Progress, Segmented, Spin, Space, Tag, Typography, message } from 'antd';
import { PrinterOutlined, SafetyCertificateOutlined, ShareAltOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import { tracks } from './publicData';
import { getTrackMeta } from './trackCatalog';
import { isLessonPassed } from './progress';
import { useAuth } from './auth';
import { usePageMeta } from '../../usePageMeta';
import type { TrackKey } from './types';
import styles from './welcome.module.css';

const { Paragraph, Text, Title } = Typography;
const NAME_KEY = 'vitest-playground-certificate-name';
const CERT_TRACKS = tracks.filter((track) => track.chapters.length > 0);

function initialTrack(): TrackKey {
  const requested = new URLSearchParams(window.location.search).get('track');
  return CERT_TRACKS.some((track) => track.key === requested) ? (requested as TrackKey) : 'vitest';
}

function examResultKey(trackKey: TrackKey) {
  return trackKey === 'vitest' ? 'vitest-playground-exam-result-v1' : `vitest-playground-exam-result-v1-${trackKey}`;
}

interface ServerCertificate {
  trackKey?: TrackKey;
  eligible: boolean;
  total: number;
  passed: number;
  percent: number;
  examScore: number;
  examPassed: boolean;
  certificateId: string | null;
  issuedAt: number | null;
  progressUpdatedAt: number;
}

export default function CertificatePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [trackKey, setTrackKey] = useState<TrackKey>(initialTrack);
  const [name, setName] = useState(() => localStorage.getItem(NAME_KEY) ?? '');
  const [version, setVersion] = useState(0);
  const [serverCert, setServerCert] = useState<ServerCertificate | null>(null);
  const [serverLoading, setServerLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const trackMeta = getTrackMeta(trackKey);
  const activeTrack = tracks.find((track) => track.key === trackKey);
  const activeChapters = activeTrack?.chapters ?? [];

  usePageMeta(
    `${trackMeta.shortTitle} 结业证书 | StackGym 全栈训练场`,
    `完成全部核心课时并通过结业考试后，生成可打印的结业证书。`,
  );

  useEffect(() => {
    if (!user) {
      setServerCert(null);
      setServerError('');
      setServerLoading(false);
      return;
    }
    if (!name.trim()) setName(user.name);
    let cancelled = false;
    setServerLoading(true);
    setServerError('');
    fetch(`/api/me/certificate?track=${encodeURIComponent(trackKey)}`)
      .then(async (resp) => {
        if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '核验失败');
        return (await resp.json()) as ServerCertificate;
      })
      .then((data) => {
        if (!cancelled) setServerCert(data);
      })
      .catch((e) => {
        if (!cancelled) {
          setServerCert(null);
          setServerError(e instanceof Error ? e.message : '核验失败');
        }
      })
      .finally(() => {
        if (!cancelled) setServerLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // version 用于“刷新进度”时重新核验
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, version, trackKey]);

  const local = useMemo(() => {
    const coreLessons = activeChapters.flatMap((chapter) =>
      chapter.lessons.filter((lesson) => !lesson.optional),
    );
    const total = coreLessons.length;
    const passed = activeChapters.reduce(
      (sum, chapter) =>
        sum +
        chapter.lessons.filter(
          (lesson) => !lesson.optional && isLessonPassed(chapter.key, lesson.key, trackKey),
        ).length,
      0,
    );
    let examScore = 0;
    try {
      const raw = JSON.parse(localStorage.getItem(examResultKey(trackKey)) || 'null') as {
        score?: number;
      } | null;
      examScore = Number(raw?.score ?? 0);
    } catch {
      examScore = 0;
    }
    return { total, passed, examScore };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, trackKey]);

  const display = user
    ? {
        total: serverCert?.total ?? local.total,
        passed: serverCert?.passed ?? 0,
        percent: serverCert?.percent ?? 0,
        examScore: serverCert?.examScore ?? 0,
        eligible: serverCert?.eligible ?? false,
        examVerified: Boolean(serverCert),
        certificateId: serverCert?.certificateId ?? null,
        issuedAt: serverCert?.issuedAt ?? null,
      }
    : {
        ...local,
        percent: local.total ? Math.round((local.passed / local.total) * 100) : 0,
        eligible: local.total > 0 && local.passed === local.total && local.examScore >= 80,
        examVerified: false,
        certificateId: null,
        issuedAt: null,
      };

  const examPassed = display.examScore >= 80;
  const dateText = new Date(display.issuedAt ?? Date.now()).toLocaleDateString('zh-CN');
  const certificateNo =
    display.certificateId ??
    `VP-${new Date().getFullYear()}-${String(display.passed).padStart(3, '0')}`;
  const certificateTitle =
    trackKey === 'python'
      ? 'Python 后端 / 全栈 · 结业证书'
      : trackKey === 'java'
        ? 'Java 后端 · 结业证书'
        : trackKey === 'vitest'
          ? '前端开发工程 · 结业证书'
          : `${trackMeta.shortTitle} · 结业证书`;
  const certificateBody =
    trackKey === 'python'
      ? `已完成全部 ${display.total} 个课时，覆盖 Python 基础、pytest、FastAPI、SQLAlchemy、PostgreSQL 与工程化，并通过项目验收与真实容器运行验证。`
      : trackKey === 'java'
        ? `已完成全部 ${display.total} 个课时，覆盖 Java 基础、集合与泛型、面向对象、函数式编程、JUnit 5 与 Mockito，并通过本机 Maven 真实编译与测试验证。`
        : `已完成全部 ${display.total} 个课时，覆盖 HTML、CSS、JavaScript、TypeScript、浏览器、React、前端工程化，以及 Vitest 断言、Mock、异步、TDD、React 组件测试、覆盖率与变异测试，并通过真实 Vitest 运行验证。`;

  const changeTrack = (next: TrackKey) => {
    setTrackKey(next);
    setServerCert(null);
    setServerError('');
    navigate(`/certificate?track=${encodeURIComponent(next)}`, { replace: true });
  };

  const saveName = (v: string) => {
    setName(v);
    localStorage.setItem(NAME_KEY, v);
  };

  const share = async () => {
    const text = `我在 ${trackMeta.title} 完成了 ${display.total} 个课时，拿到结业证书：https://vitest-playground.zhangzhengyang.com/certificate?track=${trackKey}`;
    try {
      await navigator.clipboard.writeText(text);
      message.success('分享文案已复制');
    } catch {
      message.info(text);
    }
  };

  const alertMessage = serverLoading
    ? '正在从账号核验进度…'
    : serverError
      ? '账号核验暂不可用'
      : display.passed < display.total
        ? `账号课时进度还差 ${display.total - display.passed} 个`
        : '还差结业考试（80 分）';

  return (
    <AppLayout>
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h1 className={styles.sectionTitle}>
            <SafetyCertificateOutlined /> {trackMeta.shortTitle} 结业证书
          </h1>
          <span className={styles.sectionHint}>
            已完成 {display.passed}/{display.total} 课时 · {display.percent}%
          </span>
        </div>

        <Segmented
          block
          value={trackKey}
          options={CERT_TRACKS.map((track) => ({ label: track.shortTitle, value: track.key }))}
          onChange={(value) => changeTrack(value as TrackKey)}
          style={{ marginBottom: 16 }}
        />

        {!display.eligible && (
          <>
            <Alert
              type={serverError ? 'warning' : 'info'}
              showIcon
              title={
                user
                  ? alertMessage
                  : display.passed < display.total
                    ? `还差 ${display.total - display.passed} 个课时`
                    : '还差结业考试（80 分）'
              }
              description={
                user
                  ? serverLoading
                    ? '正在读取服务端课时进度与考试成绩。'
                    : serverError
                      ? `${serverError}。请确认 Node 服务已启动；游客仍可使用本机记录预览。`
                      : display.examVerified && display.passed >= display.total && !examPassed
                        ? `服务端记录考试成绩 ${display.examScore} 分，未达到 80 分。请到考试页重新参加服务端考试。`
                        : `账号已记录 ${display.passed}/${display.total} 课时。完成课时后会自动同步；也可以到账号页手动上传本机进度。`
                  : display.passed < display.total
                    ? '游客证书使用本机记录；登录后改为服务端核验课时进度与考试成绩。'
                    : `课时已全部通关，当前本机考试得分 ${display.examScore}。登录后请重新参加服务端考试。`
              }
              action={
                <Space>
                  {user && display.passed < display.total && (
                    <Button size="small" onClick={() => navigate('/account')}>
                      去上传进度
                    </Button>
                  )}
                  {user && display.passed === display.total && !examPassed && (
                    <Button size="small" type="primary" onClick={() => navigate(`/exam?track=${encodeURIComponent(trackKey)}`)}>
                      去考试
                    </Button>
                  )}
                </Space>
              }
            />
            <div style={{ marginTop: 16 }}>
              {serverLoading ? (
                <Space>
                  <Spin />
                  <Text type="secondary">服务端核验中…</Text>
                </Space>
              ) : (
                <Progress percent={display.percent} strokeColor={{ '0%': '#5e6ad2', '100%': '#828fff' }} />
              )}
            </div>
            <Space style={{ marginTop: 16 }} wrap>
              <Button type="primary" onClick={() => navigate('/')}>
                继续学习
              </Button>
              {display.passed === display.total && (
                <Button type="primary" onClick={() => navigate(`/exam?track=${encodeURIComponent(trackKey)}`)}>
                  去参加结业考试
                </Button>
              )}
              <Button onClick={() => setVersion((v) => v + 1)}>刷新核验</Button>
            </Space>
          </>
        )}

        {display.eligible && (
          <>
            <Space style={{ marginBottom: 16 }} wrap>
              <Input
                value={name}
                onChange={(e) => saveName(e.target.value)}
                placeholder="输入证书姓名"
                aria-label="证书姓名"
                style={{ width: 220 }}
                maxLength={30}
              />
              <Button
                type="primary"
                icon={<PrinterOutlined />}
                onClick={() => window.print()}
                disabled={!name.trim()}
              >
                打印 / 保存 PDF
              </Button>
              <Button icon={<ShareAltOutlined />} onClick={share}>
                复制分享文案
              </Button>
            </Space>

            <div
              id="certificate"
              style={{
                maxWidth: 820,
                margin: '0 auto',
                padding: '48px 56px',
                background: '#fffdf8',
                color: '#1f2937',
                border: '10px double var(--brand)',
                borderRadius: 4,
                textAlign: 'center',
                boxShadow: '0 20px 60px rgba(0,0,0,.12)',
              }}
            >
              <Text style={{ letterSpacing: 8, color: 'var(--brand)' }}>CERTIFICATE OF COMPLETION</Text>
              <Title level={2} style={{ margin: '18px 0 6px', color: '#111827' }}>
                {certificateTitle}
              </Title>
              <Paragraph style={{ color: '#4b5563' }}>{trackMeta.title} · StackGym 全栈训练场</Paragraph>
              <div style={{ margin: '36px 0 12px', fontSize: 15 }}>兹证明</div>
              <div style={{ fontSize: 34, fontWeight: 700, borderBottom: '1px solid #d1d5db', display: 'inline-block', padding: '0 28px 8px' }}>
                {name.trim() || '（请输入姓名）'}
              </div>
              <Paragraph style={{ marginTop: 28, fontSize: 15, lineHeight: 1.9 }}>
                {certificateBody}
              </Paragraph>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 44, fontSize: 13, color: '#6b7280' }}>
                <span>签发日期：{dateText}</span>
                <span>证书编号：{certificateNo}</span>
              </div>
              <div style={{ marginTop: 10, fontSize: 12, color: '#9ca3af' }}>
                {display.examVerified
                  ? '本证书的课时进度与考试成绩均由服务端账号核验。'
                  : '游客证书由本机学习记录生成，仅用于学习成果展示。'}
              </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <Tag color="gold">全部 {display.total} 课时通关</Tag>
              {display.examVerified && <Tag color="geekblue">服务端核验</Tag>}
            </div>
          </>
        )}
        {trackKey === 'vitest' && (
          <div style={{ marginTop: 18, textAlign: 'center' }}>
            <Text type="secondary">想拿就业证书？还需要 3 个测试出口项目通过服务端复验。 </Text>
            <Button type="link" onClick={() => navigate('/testing/certificate')}>
              查看测试工程师就业证书
            </Button>
          </div>
        )}
        <div style={{ marginTop: 18, textAlign: 'center' }}>
          <Text type="secondary">完成全部课时（含进阶选修）可领取完课证书，不要求考试。 </Text>
          <Button type="link" onClick={() => navigate(`/completion-certificate?track=${encodeURIComponent(trackKey)}`)}>
            查看完课证书
          </Button>
        </div>
      </section>
    </AppLayout>
  );
}

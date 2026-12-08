/**
 * 完课证书：完成全部课时（含 optional 进阶选修）即可签发，不要求考试。
 * 就业证书仍由 /certificate 页面按“核心课时 + 考试 80 + 项目”核验，两者分开。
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

interface ServerCompletionCertificate {
  trackKey?: TrackKey;
  eligible: boolean;
  total: number;
  passed: number;
  percent: number;
  certificateId: string | null;
  issuedAt: number | null;
  progressUpdatedAt: number;
}

function initialTrack(): TrackKey {
  const requested = new URLSearchParams(window.location.search).get('track');
  return CERT_TRACKS.some((track) => track.key === requested) ? (requested as TrackKey) : 'vitest';
}

export default function CompletionCertificatePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [trackKey, setTrackKey] = useState<TrackKey>(initialTrack);
  const [name, setName] = useState(() => localStorage.getItem(NAME_KEY) ?? '');
  const [version, setVersion] = useState(0);
  const [serverCert, setServerCert] = useState<ServerCompletionCertificate | null>(null);
  const [serverLoading, setServerLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const trackMeta = getTrackMeta(trackKey);
  const activeChapters = tracks.find((track) => track.key === trackKey)?.chapters ?? [];

  usePageMeta(
    `${trackMeta.shortTitle} 完课证书 | StackGym 全栈训练场`,
    '完成全部课时（含进阶选修）后生成的可打印完课证书；就业证书仍按核心课时、考试与项目单独核验。',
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
    fetch(`/api/me/completion-certificate?track=${encodeURIComponent(trackKey)}`)
      .then(async (resp) => {
        if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '核验失败');
        return (await resp.json()) as ServerCompletionCertificate;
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
    // version 用于“刷新核验”时重新读取服务端进度
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, version, trackKey]);

  const local = useMemo(() => {
    const allLessons = activeChapters.flatMap((chapter) => chapter.lessons);
    const total = allLessons.length;
    const passed = activeChapters.reduce(
      (sum, chapter) =>
        sum + chapter.lessons.filter((lesson) => isLessonPassed(chapter.key, lesson.key, trackKey)).length,
      0,
    );
    return { total, passed };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, trackKey]);

  const display = user
    ? {
        total: serverCert?.total ?? local.total,
        passed: serverCert?.passed ?? 0,
        percent: serverCert?.percent ?? 0,
        eligible: serverCert?.eligible ?? false,
        certificateId: serverCert?.certificateId ?? null,
        issuedAt: serverCert?.issuedAt ?? null,
        verified: Boolean(serverCert),
      }
    : {
        ...local,
        percent: local.total ? Math.round((local.passed / local.total) * 100) : 0,
        eligible: local.total > 0 && local.passed === local.total,
        certificateId: null,
        issuedAt: null,
        verified: false,
      };

  const dateText = new Date(display.issuedAt ?? Date.now()).toLocaleDateString('zh-CN');
  const certificateNo =
    display.certificateId ??
    `VC-${new Date().getFullYear()}-${String(display.passed).padStart(3, '0')}`;
  const certificateTitle =
    trackKey === 'python'
      ? 'Python 全栈 · 完课证书'
      : trackKey === 'java'
        ? 'Java 全栈 · 完课证书'
        : '前端开发与测试 · 完课证书';
  const certificateBody =
    trackKey === 'python'
      ? `已完成全部 ${display.total} 个课时，包括 30 节就业核心与 70 节进阶选修，覆盖 Python、pytest、FastAPI、SQLAlchemy、标准库、Docker 与 CI。`
      : trackKey === 'java'
        ? `已完成全部 ${display.total} 个课时，覆盖 Java 基础、集合与泛型、面向对象、函数式编程、JUnit 5 与 Mockito。`
        : `已完成全部 ${display.total} 个课时，覆盖前端基础、React、工程化、Vitest 与 Playwright 测试专项。`;

  const changeTrack = (next: TrackKey) => {
    setTrackKey(next);
    setServerCert(null);
    setServerError('');
    navigate(`/completion-certificate?track=${encodeURIComponent(next)}`, { replace: true });
  };

  const saveName = (value: string) => {
    setName(value);
    localStorage.setItem(NAME_KEY, value);
  };

  const share = async () => {
    const text = `我完成了 ${trackMeta.title} 的全部 ${display.total} 个课时，拿到完课证书：https://vitest-playground.zhangzhengyang.com/completion-certificate?track=${trackKey}`;
    try {
      await navigator.clipboard.writeText(text);
      message.success('分享文案已复制');
    } catch {
      message.info(text);
    }
  };

  return (
    <AppLayout>
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h1 className={styles.sectionTitle}>
            <SafetyCertificateOutlined /> {trackMeta.shortTitle} 完课证书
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
                serverLoading
                  ? '正在从账号核验进度…'
                  : serverError
                    ? '账号核验暂不可用'
                    : `还差 ${Math.max(0, display.total - display.passed)} 个课时`
              }
              description={
                user
                  ? serverLoading
                    ? '正在读取服务端课时进度。'
                    : serverError
                      ? `${serverError}。请确认 Node 服务已启动；游客仍可用本机记录预览。`
                      : `完课证书要求完成全部 ${display.total} 个课时，包括进阶选修；就业证书仍按核心课时、考试与项目单独核验。`
                  : '游客完课证书使用本机记录；登录后改为服务端核验。'
              }
              action={
                <Space>
                  <Button size="small" onClick={() => navigate('/foundation')}>
                    前端基础
                  </Button>
                  <Button size="small" type="primary" onClick={() => navigate(trackKey === 'python' ? '/python' : trackKey === 'java' ? '/java' : '/testing')}>
                    继续学习
                  </Button>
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
              <Button onClick={() => setVersion((value) => value + 1)}>刷新核验</Button>
              <Button type="link" onClick={() => navigate(`/certificate?track=${encodeURIComponent(trackKey)}`)}>
                查看就业证书
              </Button>
            </Space>
          </>
        )}

        {display.eligible && (
          <>
            <Space style={{ marginBottom: 16 }} wrap>
              <Input
                value={name}
                onChange={(event) => saveName(event.target.value)}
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
              <Button onClick={() => navigate(`/certificate?track=${encodeURIComponent(trackKey)}`)}>
                查看就业证书
              </Button>
            </Space>

            <div
              id="certificate"
              style={{
                maxWidth: 820,
                margin: '0 auto',
                padding: '48px 56px',
                background: '#f7fffb',
                color: 'var(--ink)',
                border: '10px double var(--brand)',
                borderRadius: 4,
                textAlign: 'center',
                boxShadow: '0 20px 60px rgba(0,0,0,.12)',
              }}
            >
              <Text style={{ letterSpacing: 8, color: '#5e6ad2' }}>CERTIFICATE OF COMPLETION</Text>
              <Title level={2} style={{ margin: '18px 0 6px', color: 'var(--ink)' }}>
                {certificateTitle}
              </Title>
              <Paragraph style={{ color: 'var(--ink-secondary)' }}>{trackMeta.title} · StackGym 全栈训练场</Paragraph>
              <div style={{ margin: '36px 0 12px', fontSize: 15 }}>兹证明</div>
              <div style={{ fontSize: 34, fontWeight: 700, borderBottom: '1px solid #d1d5db', display: 'inline-block', padding: '0 28px 8px' }}>
                {name.trim() || '（请输入姓名）'}
              </div>
              <Paragraph style={{ marginTop: 28, fontSize: 15, lineHeight: 1.9 }}>{certificateBody}</Paragraph>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 44, fontSize: 13, color: 'var(--ink-muted)' }}>
                <span>签发日期：{dateText}</span>
                <span>证书编号：{certificateNo}</span>
              </div>
              <div style={{ marginTop: 10, fontSize: 12, color: 'var(--ink-faint)' }}>
                {display.verified
                  ? '本证书的课时进度由服务端账号核验。'
                  : '游客证书由本机学习记录生成，仅用于学习成果展示。'}
              </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <Tag color="green">全部 {display.total} 课时通关</Tag>
              {display.verified && <Tag color="geekblue">服务端核验</Tag>}
              <Tag color="gold">完课证书</Tag>
            </div>
          </>
        )}
      </section>
    </AppLayout>
  );
}

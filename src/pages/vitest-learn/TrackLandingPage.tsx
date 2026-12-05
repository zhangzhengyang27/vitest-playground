import { Alert, Button, Card, Tag } from 'antd';
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloudUploadOutlined,
  CodeOutlined,
  CoffeeOutlined,
  ExperimentOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { tracks } from './publicData';
import { getTrackMeta } from './trackCatalog';
import type { TrackKey } from './types';

const ICONS = {
  experiment: <ExperimentOutlined />,
  python: <CodeOutlined />,
  java: <CoffeeOutlined />,
};

export default function TrackLandingPage({ trackKey }: { trackKey: TrackKey }) {
  const navigate = useNavigate();
  const track = getTrackMeta(trackKey);
  const trackData = tracks.find((item) => item.key === trackKey);
  const trackChapters = trackData?.chapters ?? [];
  const isLive = track.status === 'live';
  const totalLessons = trackChapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0);
  const hasLessons = totalLessons > 0;
  const isMvpComplete = hasLessons && totalLessons >= track.plannedLessons;
  const firstLesson = trackChapters[0]?.lessons[0];
  const lessonBase = trackKey === 'vitest' ? '/vitest-learn' : track.route;
  const firstLessonPath = firstLesson ? `${lessonBase}/${trackChapters[0].key}/${firstLesson.key}` : track.route;
  const boundaries =
    track.key === 'python'
      ? [
          '30 节 Python MVP 已开放；Capstone、PostgreSQL 项目库、登录态预览与结业考试已接入',
          '课程运行在一次性 Python 容器中；SQL 课用 SQLite 兼容语法演练，生产连接 PostgreSQL',
          '只做站内通知，不接邮件；不承诺包就业',
        ]
      : track.key === 'vitest'
        ? [
            '保持现有 76 课与证书不回归',
            '已补 Playwright E2E、MSW、CI 质量门禁和测试出口项目',
            '测试出口作为第二条产品线，不打断 Python 首发',
          ]
        : [
            'Java 30 节 MVP 已开放：基础、集合、OOP、函数式与 JUnit 5 进阶',
            'Spring Boot + JPA + MySQL 图书管理项目已接入，使用独立 MySQL 项目库与登录态预览',
            'JUnit 运行器优先使用 Docker 隔离镜像（离线 Maven）；无镜像时回退本机 JDK 21+ 与 Maven',
          ];

  usePageMeta(
    `${track.title} | Vitest 可视化学习平台`,
    track.description,
  );

  return (
    <AppLayout>
      <div style={{ maxWidth: 980, margin: '0 auto' }}>
        <Button type="link" icon={<ArrowLeftOutlined />} onClick={() => navigate('/')} style={{ paddingInline: 0 }}>
          返回课程中心
        </Button>

        <section
          style={{
            marginTop: 8,
            padding: '36px 28px',
            borderRadius: 18,
            border: '1px solid #e5e7eb',
            background: `linear-gradient(135deg, ${track.accent}12, #ffffff 58%)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: `${track.accent}18`,
                color: track.accent,
                fontSize: 22,
              }}
            >
              {ICONS[track.icon]}
            </span>
            <Tag
              color={isLive ? 'success' : hasLessons ? 'processing' : 'warning'}
              icon={isLive ? <CheckCircleOutlined /> : <ClockCircleOutlined />}
            >
              {isLive
                ? '当前可学习'
                : isMvpComplete
                  ? '30 节 MVP 已开放'
                  : hasLessons
                    ? `试点开放 · ${totalLessons}/${track.plannedLessons} 课`
                    : '路线预览 · 内容开发中'}
            </Tag>
          </div>

          <h1 style={{ margin: '18px 0 10px', fontSize: 'clamp(28px, 5vw, 36px)', lineHeight: 1.2, color: '#111827' }}>
            {track.title}
          </h1>
          <p style={{ maxWidth: 720, margin: 0, color: '#4b5563', fontSize: 16, lineHeight: 1.8 }}>
            {track.description}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
            {track.highlights.map((item) => (
              <Tag key={item} style={{ padding: '4px 10px', background: '#fff', borderColor: '#e5e7eb' }}>
                {item}
              </Tag>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 26 }}>
            <Button
              type="primary"
              size="large"
              icon={<ArrowRightOutlined />}
              onClick={() => navigate(isLive || hasLessons ? firstLessonPath : '/testing')}
              style={{ background: track.accent, borderColor: track.accent }}
            >
              {isLive
                ? `进入 ${totalLessons} 课`
                : isMvpComplete
                  ? `开始 ${totalLessons} 节 MVP`
                  : hasLessons
                    ? `开始 ${totalLessons} 节试点课`
                    : '先学 Vitest 打基础'}
            </Button>
            <Button size="large" onClick={() => navigate('/')}>
              查看全部轨道
            </Button>
          </div>
        </section>

        {!isLive && (
          <Alert
            style={{ marginTop: 20 }}
            type={hasLessons ? 'success' : 'info'}
            showIcon
            title={
              isMvpComplete
                ? `${track.shortTitle} 30 节 MVP 已开放`
                : hasLessons
                  ? '试点课时已开放'
                  : '这是产品路线预览'
            }
            description={
              isMvpComplete
                ? track.key === 'java'
                  ? `${track.shortTitle}已有 ${totalLessons} 节可运行课程，覆盖 Java 基础、集合与泛型、面向对象、函数式、JUnit 5 与 Mockito；Spring Boot + JPA + MySQL 项目、项目预览与 Java 后端项目证书已接入。`
                  : `${track.shortTitle}已有 ${totalLessons} 节可运行课程，覆盖 Python 基础、pytest、FastAPI、SQLAlchemy 与工程化；Capstone、独立 PostgreSQL 项目库、登录态预览与结业考试均已接入。`
                : hasLessons
                  ? track.key === 'java'
                    ? `${track.shortTitle}已有 ${totalLessons} 节试点课可运行，使用 Java 21 + Maven + JUnit 5；完整 30 节仍在开发中。`
                    : `${track.shortTitle}已有 ${totalLessons} 节试点课可运行，使用 Python 3.13 + pytest 容器；完整 30 节 MVP 仍在开发中。`
                  : `${track.shortTitle}的课程内容尚未开放。当前可以先学习 Vitest 实验室，后续会在同一条学习轨道中接入课时、项目与证书。`
            }
          />
        )}

        <section style={{ marginTop: 28 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 22, color: '#111827' }}>课程结构</h2>
            <span style={{ color: '#6b7280', fontSize: 13 }}>
              {isLive || hasLessons ? `${totalLessons} 课 · ${trackChapters.length} 章` : `规划 ${track.plannedLessons} 课`}
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 14,
              marginTop: 14,
            }}
          >
            {track.modules.map((module, index) => (
              <Card key={module} size="small" style={{ borderColor: '#e5e7eb' }}>
                <div style={{ color: track.accent, fontSize: 12, fontWeight: 700, marginBottom: 8 }}>
                  模块 {index + 1}
                </div>
                <div style={{ color: '#111827', fontWeight: 600, lineHeight: 1.6 }}>{module}</div>
              </Card>
            ))}
          </div>
        </section>

        {hasLessons && !isLive && (
          <Card style={{ marginTop: 24 }} title={isMvpComplete ? '课程列表' : '试点课时'}>
            <div style={{ display: 'grid', gap: 10 }}>
              {trackChapters.flatMap((chapter) =>
                chapter.lessons.map((lesson) => (
                  <div
                    key={`${chapter.key}-${lesson.key}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '10px 12px',
                      border: '1px solid #e5e7eb',
                      borderRadius: 10,
                      background: '#fff',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, color: '#111827' }}>{lesson.title}</div>
                      <div style={{ color: '#6b7280', fontSize: 13, marginTop: 2 }}>{lesson.description}</div>
                    </div>
                    <Button
                      type="link"
                      style={{ paddingInline: 0, color: track.accent, flexShrink: 0 }}
                      onClick={() => navigate(`${track.route}/${chapter.key}/${lesson.key}`)}
                    >
                      开始 <ArrowRightOutlined />
                    </Button>
                  </div>
                )),
              )}
            </div>
          </Card>
        )}

        {track.key === 'python' && isMvpComplete && (
          <Card
            style={{ marginTop: 24, borderColor: '#a7f3d0' }}
            title="Capstone 项目工作区"
            extra={<Tag color="success">30 节后实战</Tag>}
          >
            <p style={{ margin: '0 0 14px', color: '#4b5563', lineHeight: 1.8 }}>
              在文件树里编辑任务管理 API，运行服务端隐藏验收测试，通过后提交项目。Capstone 使用独立 PostgreSQL 项目库，登录后可启动 API 预览。
            </p>
            <Button type="primary" onClick={() => navigate('/python/project')} style={{ background: track.accent, borderColor: track.accent }}>
              进入 Capstone 项目 <ArrowRightOutlined />
            </Button>
          </Card>
        )}

        {track.key === 'python' && isMvpComplete && (
          <Card
            style={{ marginTop: 24, borderColor: '#bfdbfe' }}
            title="Python 结业考试与证书"
            extra={<Tag color="blue">30 节后认证</Tag>}
          >
            <p style={{ margin: '0 0 14px', color: '#4b5563', lineHeight: 1.8 }}>
              服务端随机抽取 10 道 Python 基础、pytest、FastAPI、PostgreSQL 与工程化题目，80 分通过；全部课时通过后可生成服务端核验的 Python 结业证书。
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Button type="primary" onClick={() => navigate('/exam?track=python')}>
                参加 Python 结业考试
              </Button>
              <Button onClick={() => navigate('/certificate?track=python')}>查看证书进度</Button>
            </div>
          </Card>
        )}

        {track.key === 'java' && isMvpComplete && (
          <Card
            style={{ marginTop: 24, borderColor: '#fcd34d' }}
            title="Spring Boot + JPA + MySQL 项目"
            extra={<Tag color="gold">30 节后实战</Tag>}
          >
            <p style={{ margin: '0 0 14px', color: '#4b5563', lineHeight: 1.8 }}>
              在文件树里完成图书管理 API 的 CRUD、分页搜索、ISBN 去重、参数校验与错误处理；服务端隐藏注入 8 个 JUnit 5 验收用例，
              每个用户使用独立 MySQL 库，登录后可启动真实 Spring Boot 预览。
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Button
                type="primary"
                icon={<CloudUploadOutlined />}
                onClick={() => navigate('/java/project')}
                style={{ background: track.accent, borderColor: track.accent }}
              >
                进入 Spring Boot 项目
              </Button>
              <Button icon={<SafetyCertificateOutlined />} onClick={() => navigate('/java/project/certificate')}>
                Java 后端项目证书
              </Button>
            </div>
          </Card>
        )}

        {track.key === 'java' && isMvpComplete && (
          <Card
            style={{ marginTop: 24, borderColor: '#fde68a' }}
            title="Java 结业考试与证书"
            extra={<Tag color="gold">30 节后认证</Tag>}
          >
            <p style={{ margin: '0 0 14px', color: '#4b5563', lineHeight: 1.8 }}>
              服务端从 15 道 Java 题库随机抽取 10 题，覆盖集合、OOP、函数式、JUnit 5 与 Mockito，80 分通过；全部 30 节通过后可生成按 Java 轨道核验的结业证书。
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Button type="primary" onClick={() => navigate('/exam?track=java')}>
                参加 Java 结业考试
              </Button>
              <Button onClick={() => navigate('/certificate?track=java')}>查看证书进度</Button>
            </div>
          </Card>
        )}

        {track.key === 'vitest' && isLive && (
          <Card
            style={{ marginTop: 24, borderColor: '#bfdbfe' }}
            title="测试出口项目"
            extra={<Tag color="blue">3 个项目</Tag>}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div style={{ padding: 14, border: '1px solid #dbeafe', borderRadius: 12, background: '#f8fbff' }}>
                <Tag color="blue">CI 质量门禁</Tag>
                <h3 style={{ margin: '10px 0 6px', fontSize: 17, color: '#111827' }}>决定什么时候阻断合并</h3>
                <p style={{ margin: '0 0 12px', color: '#4b5563', lineHeight: 1.7, fontSize: 14 }}>
                  综合失败用例、覆盖率、flaky 与耗时，服务端隐藏注入 6 个验收用例。
                </p>
                <Button type="primary" onClick={() => navigate('/testing/project')}>
                  进入质量门禁项目 <ArrowRightOutlined />
                </Button>
              </div>
              <div style={{ padding: 14, border: '1px solid #dbeafe', borderRadius: 12, background: '#f8fbff' }}>
                <Tag color="blue">组件库测试</Tag>
                <h3 style={{ margin: '10px 0 6px', fontSize: 17, color: '#111827' }}>用用户语义验证 Button</h3>
                <p style={{ margin: '0 0 12px', color: '#4b5563', lineHeight: 1.7, fontSize: 14 }}>
                  变体、禁用、点击与默认 type，服务端隐藏注入 4 个 happy-dom 验收用例。
                </p>
                <Button onClick={() => navigate('/testing/project/vitest-component-library')}>
                  进入组件库项目 <ArrowRightOutlined />
                </Button>
              </div>
              <div style={{ padding: 14, border: '1px solid #dbeafe', borderRadius: 12, background: '#f8fbff' }}>
                <Tag color="blue">API 契约</Tag>
                <h3 style={{ margin: '10px 0 6px', fontSize: 17, color: '#111827' }}>用 MSW 固定请求与错误</h3>
                <p style={{ margin: '0 0 12px', color: '#4b5563', lineHeight: 1.7, fontSize: 14 }}>
                  查询参数、POST JSON、404/500 与网络错误，服务端隐藏注入 4 个契约用例。
                </p>
                <Button onClick={() => navigate('/testing/project/vitest-api-contract')}>
                  进入 API 契约项目 <ArrowRightOutlined />
                </Button>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
              <Button type="primary" icon={<CloudUploadOutlined />} onClick={() => navigate('/testing/portfolio')}>
                打开测试出口作品集
              </Button>
              <Button icon={<SafetyCertificateOutlined />} onClick={() => navigate('/testing/certificate')}>
                测试工程师就业证书
              </Button>
              <Button onClick={() => navigate('/exam?track=vitest')}>参加测试结业考试</Button>
              <Button onClick={() => navigate('/certificate?track=vitest')}>查看结业证书</Button>
            </div>
          </Card>
        )}

        {isLive && (
          <Card style={{ marginTop: 24 }} title="这个轨道现在能做什么">
            <div style={{ display: 'grid', gap: 10, color: '#4b5563', lineHeight: 1.8 }}>
              <div>· 在浏览器里编写测试，服务端运行真实 Vitest</div>
              <div>· TDD、覆盖率、变异测试、AI 测试审阅与视觉回归</div>
              <div>· 学习进度、考试、证书与社区记录</div>
            </div>
          </Card>
        )}

        <Card style={{ marginTop: 24 }} title="当前边界">
          <div style={{ display: 'grid', gap: 10, color: '#4b5563', lineHeight: 1.8 }}>
            {boundaries.map((line) => (
              <div key={line}>· {line}</div>
            ))}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}

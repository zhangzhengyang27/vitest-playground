/**
 * 测试工程师路径：把 Vitest 76 节测试专项按就业能力重组为 6 个阶段，
 * 只做导航与进度聚合，不复制课程内容；证书仍由 /testing/certificate 核验。
 */
import { useEffect, useMemo, useState } from 'react';
import { Breadcrumb, Button, Card, Col, Progress, Row, Space, Tag, Typography } from 'antd';
import {
  ArrowRightOutlined,
  CheckCircleFilled,
  CloudUploadOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { chapters } from './publicData';
import { isLessonPassed } from './progress';
import { TESTING_PATH_STAGES } from './testingPath';

const { Title, Paragraph, Text } = Typography;

/** 阶段卡片里去掉“第十三章：”前缀，保留课程名本身。 */
function shortChapterTitle(title: string): string {
  return title.replace(/^第[^：]+：/, '');
}

export default function TestingPathPage() {
  const navigate = useNavigate();
  const [version, setVersion] = useState(0);

  usePageMeta(
    '测试工程师路径 76 节 | StackGym 全栈训练场',
    '按测试基础、Mock/异步、组件测试、Playwright E2E、API 契约与 CI 质量门禁六个阶段完成 Vitest 76 节测试专项。',
  );

  useEffect(() => {
    const bump = () => setVersion((value) => value + 1);
    window.addEventListener('vitest-gamification-updated', bump);
    window.addEventListener('storage', bump);
    return () => {
      window.removeEventListener('vitest-gamification-updated', bump);
      window.removeEventListener('storage', bump);
    };
  }, []);

  const modules = useMemo(() => {
    const chapterMap = new Map(chapters.map((chapter) => [chapter.key, chapter]));
    return TESTING_PATH_STAGES.map((stage) => {
      const items = stage.chapters
        .map((key) => chapterMap.get(key))
        .filter((chapter): chapter is NonNullable<typeof chapter> => Boolean(chapter));
      const lessons = items.flatMap((chapter) => chapter.lessons);
      const passed = items.reduce(
        (sum, chapter) =>
          sum + chapter.lessons.filter((lesson) => isLessonPassed(chapter.key, lesson.key, 'vitest')).length,
        0,
      );
      return { ...stage, items, total: lessons.length, passed };
    });
    // version 用于通关后刷新阶段进度
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);

  const total = modules.reduce((sum, stage) => sum + stage.total, 0);
  const passed = modules.reduce((sum, stage) => sum + stage.passed, 0);
  const percent = total ? Math.round((passed / total) * 100) : 0;
  const allPassed = total > 0 && passed === total;
  const nextLesson = modules
    .flatMap((stage) =>
      stage.items.flatMap((chapter) =>
        chapter.lessons.map((lesson) => ({ stage, chapter, lesson })),
      ),
    )
    .find((item) => !isLessonPassed(item.chapter.key, item.lesson.key, 'vitest'));
  const currentStageKey = modules.find((stage) => stage.passed < stage.total)?.key;
  const nextTarget = nextLesson
    ? `/vitest-learn/${nextLesson.chapter.key}/${nextLesson.lesson.key}`
    : '/testing/project';
  const nextLabel = allPassed ? '去完成出口项目' : passed === 0 ? '从测试基础开始' : '继续下一节';

  return (
    <AppLayout>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <Breadcrumb
          items={[
            { title: <Link to="/">课程中心</Link> },
            { title: <Link to="/testing">Vitest 测试出口</Link> },
            { title: '测试工程师路径' },
          ]}
        />

        <section
          style={{
            marginTop: 18,
            padding: '26px 28px',
            borderRadius: 12,
            border: '1px solid #e4e7ec',
            background: '#ffffff',
            boxShadow: '0 1px 2px rgba(8, 9, 10, 0.04)',
          }}
        >
          <Tag>6 个阶段 · 76 节</Tag>
          <Title level={1} style={{ margin: '12px 0 8px', fontSize: 32, fontWeight: 590, letterSpacing: '-0.035em' }}>
            测试工程师路径
          </Title>
          <Paragraph style={{ maxWidth: 760, margin: 0, color: '#4b5058', lineHeight: 1.75, fontSize: 13 }}>
            不按章节编号从头刷，而是按岗位能力推进：先写稳单元测试，再处理依赖与异步，
            然后进入组件、真实浏览器 E2E、API 契约与 CI 质量门禁。完成路径后可继续做 3 个测试出口项目。
          </Paragraph>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center', marginTop: 20 }}>
            <div style={{ flex: '1 1 260px', minWidth: 220 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <Text strong>
                  {passed}/{total} 节
                </Text>
                <Text type="secondary">{percent}%</Text>
              </div>
              <Progress percent={percent} showInfo={false} strokeColor={{ '0%': '#5e6ad2', '100%': '#828fff' }} />
              <Text type="secondary" style={{ display: 'block', marginTop: 6, fontSize: 12 }}>
                {nextLesson && !allPassed
                  ? `下一节：${nextLesson.lesson.title} · ${shortChapterTitle(nextLesson.chapter.title)}`
                  : allPassed
                    ? '全部课时已通关，可以开始出口项目了'
                    : '还没有开始，先完成第一个测试'}
              </Text>
            </div>
            <Space wrap>
              <Button
                type="primary"
                aria-label={nextLesson && !allPassed ? `${nextLabel}：${nextLesson.lesson.title}` : nextLabel}
                onClick={() => navigate(nextTarget)}
              >
                {nextLabel}
              </Button>
              <Button icon={<CloudUploadOutlined />} onClick={() => navigate('/testing/portfolio')}>
                测试出口作品集
              </Button>
              <Button icon={<SafetyCertificateOutlined />} onClick={() => navigate('/testing/certificate')}>
                就业证书
              </Button>
            </Space>
          </div>
          {allPassed && (
            <div style={{ marginTop: 16 }}>
              <Tag color="green" icon={<CheckCircleFilled />}>
                76 节测试专项已全部通关
              </Tag>
            </div>
          )}
        </section>

        <Row gutter={[18, 18]} style={{ marginTop: 20 }}>
          {modules.map((stage, index) => {
            const stagePercent = stage.total ? Math.round((stage.passed / stage.total) * 100) : 0;
            const isCurrent = stage.key === currentStageKey;
            const isDone = stage.total > 0 && stage.passed === stage.total;
            const stageStatus = isDone ? '已完成' : stage.passed === 0 ? '未开始' : '进行中';
            const stageAction = stage.action;
            return (
              <Col xs={24} lg={12} key={stage.key}>
                <Card
                  style={{
                    borderRadius: 12,
                    borderColor: isCurrent ? '#5e6ad2' : '#e4e7ec',
                    boxShadow: isCurrent ? '0 0 0 3px rgba(94, 106, 210, 0.1)' : '0 1px 2px rgba(8, 9, 10, 0.03)',
                  }}
                  title={
                    <Space>
                      <Tag style={{ marginInlineEnd: 2, fontFamily: 'Berkeley Mono, Cascadia Code, monospace', fontSize: 11, fontWeight: 600, color: '#5e6ad2', background: 'rgba(94,106,210,0.09)', borderColor: 'rgba(94,106,210,0.18)' }}>{String(index + 1).padStart(2, '0')}</Tag>
                      <span style={{ fontSize: 14, fontWeight: 590 }}>{stage.title}</span>
                    </Space>
                  }
                  extra={
                    <Space size={6}>
                      <Tag color={isDone ? 'green' : 'default'}>
                        {stageStatus}
                      </Tag>
                      <Text type="secondary">{stage.passed}/{stage.total}</Text>
                    </Space>
                  }
                >
                  <Paragraph style={{ margin: '0 0 12px', color: '#4b5058', lineHeight: 1.75, fontSize: 12.5 }}>
                    {stage.description}
                  </Paragraph>
                  <div
                    style={{
                      marginBottom: 12,
                      padding: '10px 12px',
                      borderRadius: 8,
                      background: '#f7f8f8',
                      border: '1px solid #eef0f2',
                    }}
                  >
                    <Text strong style={{ fontSize: 11.5, color: '#6b7280', letterSpacing: '0.02em' }}>完成后你能</Text>
                    <ul style={{ margin: '5px 0 0', paddingLeft: 17, color: '#4b5058', lineHeight: 1.7, fontSize: 12 }}>
                      {stage.outcomes.map((outcome) => (
                        <li key={outcome}>{outcome}</li>
                      ))}
                    </ul>
                  </div>
                  <Progress
                    percent={stagePercent}
                    showInfo={false}
                    size="small"
                    strokeColor={stage.accent}
                    style={{ marginBottom: 10 }}
                  />
                  <Space orientation="vertical" size={2} style={{ width: '100%' }}>
                    {stage.items.map((chapter) => {
                      const chapterPassed = chapter.lessons.filter((lesson) =>
                        isLessonPassed(chapter.key, lesson.key, 'vitest'),
                      ).length;
                      return (
                        <Link
                          key={chapter.key}
                          to={`/vitest-learn/${chapter.key}`}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: 12,
                            padding: '7px 0',
                            color: '#4b5058',
                            borderBottom: '1px solid #eef0f2',
                            fontSize: 12.5,
                          }}
                        >
                          <span>{shortChapterTitle(chapter.title)}</span>
                          <span style={{ color: chapterPassed === chapter.lessons.length ? '#10b981' : '#8a8f98', whiteSpace: 'nowrap' }}>
                            {chapterPassed}/{chapter.lessons.length}
                            <ArrowRightOutlined style={{ marginLeft: 6, fontSize: 10 }} />
                          </span>
                        </Link>
                      );
                    })}
                  </Space>
                  {stageAction && (
                    <Button
                      type="link"
                      style={{ padding: 0, marginTop: 10, height: 'auto', fontSize: 12.5 }}
                      onClick={() => navigate(stageAction.to)}
                    >
                      {stageAction.label} <ArrowRightOutlined />
                    </Button>
                  )}
                </Card>
              </Col>
            );
          })}
        </Row>

        <Card style={{ marginTop: 20, borderRadius: 12, borderColor: '#e4e7ec', background: '#f7f8f8', boxShadow: 'none' }}>
          <Space wrap size={12}>
            <Text strong style={{ fontSize: 13 }}>下一步：用 3 个出口项目证明能力</Text>
            <Button type="primary" onClick={() => navigate('/testing/project')}>
              质量门禁项目
            </Button>
            <Button onClick={() => navigate('/testing/project/vitest-component-library')}>组件库项目</Button>
            <Button onClick={() => navigate('/testing/project/vitest-api-contract')}>API 契约项目</Button>
            <Button type="link" onClick={() => navigate('/testing/certificate')}>
              查看就业证书要求
            </Button>
          </Space>
        </Card>
      </div>
    </AppLayout>
  );
}

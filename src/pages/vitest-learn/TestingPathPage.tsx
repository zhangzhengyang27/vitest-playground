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

export default function TestingPathPage() {
  const navigate = useNavigate();
  const [version, setVersion] = useState(0);

  usePageMeta(
    '测试工程师路径 76 节 | Vitest 测试出口',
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
            padding: '30px 28px',
            borderRadius: 18,
            border: '1px solid #bfdbfe',
            background: 'linear-gradient(135deg, #eff6ff, #ffffff 62%)',
          }}
        >
          <Tag color="blue">6 个阶段 · 76 节</Tag>
          <Title level={2} style={{ margin: '12px 0 8px' }}>
            测试工程师路径
          </Title>
          <Paragraph style={{ maxWidth: 760, margin: 0, color: '#4b5563', lineHeight: 1.9, fontSize: 15 }}>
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
              <Progress percent={percent} showInfo={false} strokeColor={{ '0%': '#2563eb', '100%': '#059669' }} />
            </div>
            <Space wrap>
              <Button type="primary" onClick={() => navigate('/vitest-learn/basics')}>
                从测试基础开始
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
            return (
              <Col xs={24} lg={12} key={stage.key}>
                <Card
                  style={{ height: '100%', borderRadius: 16, borderColor: '#e2e8f0' }}
                  title={
                    <Space>
                      <Tag color={stage.accent}>{String(index + 1).padStart(2, '0')}</Tag>
                      <span>{stage.title}</span>
                    </Space>
                  }
                  extra={<Text type="secondary">{stage.passed}/{stage.total}</Text>}
                >
                  <Paragraph style={{ margin: '0 0 14px', color: '#475569', lineHeight: 1.8 }}>
                    {stage.description}
                  </Paragraph>
                  <Progress
                    percent={stagePercent}
                    showInfo={false}
                    size="small"
                    strokeColor={stage.accent}
                    style={{ marginBottom: 12 }}
                  />
                  <Space direction="vertical" size={6} style={{ width: '100%' }}>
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
                            color: '#334155',
                            borderBottom: '1px solid #f1f5f9',
                          }}
                        >
                          <span>{chapter.title}</span>
                          <span style={{ color: chapterPassed === chapter.lessons.length ? '#059669' : '#94a3b8', whiteSpace: 'nowrap' }}>
                            {chapterPassed}/{chapter.lessons.length}
                            <ArrowRightOutlined style={{ marginLeft: 6, fontSize: 10 }} />
                          </span>
                        </Link>
                      );
                    })}
                  </Space>
                </Card>
              </Col>
            );
          })}
        </Row>

        <Card style={{ marginTop: 20, borderRadius: 16, borderColor: '#fcd34d', background: '#fffbeb' }}>
          <Space wrap size={12}>
            <Text strong>下一步：用 3 个出口项目证明能力</Text>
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

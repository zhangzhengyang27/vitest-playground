/**
 * 前端共同基础：给 Python / Java 学习者的一条 24 节最短路径。
 *
 * 复用现有前端开发基础课程，不复制内容；只把 HTML、CSS、JavaScript、
 * JavaScript 进阶、TypeScript 与浏览器网络六章各 4 节组织成一条共同路径。
 */
import { useEffect, useMemo, useState } from 'react';
import { Breadcrumb, Button, Card, Col, Progress, Row, Space, Tag, Typography } from 'antd';
import { ArrowRightOutlined, CheckCircleFilled, ReadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { frontendFoundationChapters } from '../../content/tracks/frontend';
import { isLessonPassed } from './progress';

const { Title, Paragraph, Text } = Typography;

const PATH_CHAPTERS = [
  'html-foundations',
  'css-layout',
  'javascript-core',
  'javascript-advanced',
  'typescript-foundations',
  'browser-network',
];

export default function FoundationPage() {
  const navigate = useNavigate();
  const [version, setVersion] = useState(0);
  usePageMeta(
    '前端共同基础 24 节 | StackGym 全栈训练场',
    'Python 与 Java 学习者共用的前端基础路径：HTML、CSS、JavaScript、TypeScript 与浏览器网络各 4 节。',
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

  const modules = useMemo(
    () =>
      PATH_CHAPTERS.map((key) => frontendFoundationChapters.find((chapter) => chapter.key === key))
        .filter((chapter): chapter is NonNullable<typeof chapter> => Boolean(chapter))
        .map((chapter) => ({ ...chapter, lessons: chapter.lessons.slice(0, 4) })),
    [],
  );
  const total = modules.reduce((sum, chapter) => sum + chapter.lessons.length, 0);
  const passed = useMemo(
    () =>
      modules.reduce(
        (sum, chapter) =>
          sum + chapter.lessons.filter((lesson) => isLessonPassed(chapter.key, lesson.key, 'vitest')).length,
        0,
      ),
    // version 用于通关后刷新进度
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [modules, version],
  );
  const percent = total ? Math.round((passed / total) * 100) : 0;

  return (
    <AppLayout>
      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '32px 28px 64px' }}>
        <Breadcrumb items={[{ title: '课程中心' }, { title: '前端共同基础' }]} />
        <div style={{ margin: '22px 0 26px', display: 'flex', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
          <div>
            <Title level={1} style={{ margin: 0 }}>
              前端共同基础 24 节
            </Title>
            <Paragraph style={{ color: 'var(--ink-secondary)', fontSize: 15, maxWidth: 760, marginTop: 8 }}>
              Python / Java 后端学习者不需要先刷完 150 节前端课。这条路径从现有前端基础中选出 6 章 × 4 节，
              覆盖读懂页面、写接口文档、调浏览器 API 所需的最小前端能力。
            </Paragraph>
          </div>
          <Card style={{ minWidth: 230, borderRadius: 14 }}>
            <Space orientation="vertical" size={6}>
              <Text type="secondary">路径进度</Text>
              <Text strong style={{ fontSize: 24 }}>{passed} / {total}</Text>
              <Progress percent={percent} size="small" showInfo={false} strokeColor="#5e6ad2" />
            </Space>
          </Card>
        </div>

        <Row gutter={[18, 18]}>
          {modules.map((chapter, index) => {
            const chapterPassed = chapter.lessons.filter((lesson) =>
              isLessonPassed(chapter.key, lesson.key, 'vitest'),
            ).length;
            return (
              <Col xs={24} lg={12} key={chapter.key}>
                <Card
                  style={{ height: '100%', borderRadius: 16 }}
                  title={
                    <Space>
                      <Tag color="geekblue">{String(index + 1).padStart(2, '0')}</Tag>
                      <span>{chapter.title.replace(/^第.+?章：/, '')}</span>
                    </Space>
                  }
                  extra={<Text type="secondary">{chapterPassed}/4</Text>}
                >
                  <Space orientation="vertical" size={10} style={{ width: '100%' }}>
                    {chapter.lessons.map((lesson) => {
                      const done = isLessonPassed(chapter.key, lesson.key, 'vitest');
                      return (
                        <Button
                          key={lesson.key}
                          type="text"
                          block
                          onClick={() => navigate(`/vitest-learn/${chapter.key}/${lesson.key}`)}
                          style={{ justifyContent: 'space-between', paddingInline: 0, height: 'auto' }}
                        >
                          <Space>
                            {done ? <CheckCircleFilled style={{ color: 'var(--success)' }} /> : <ReadOutlined />}
                            <span style={{ textAlign: 'left' }}>{lesson.title}</span>
                          </Space>
                          <ArrowRightOutlined style={{ color: 'var(--ink-faint)' }} />
                        </Button>
                      );
                    })}
                  </Space>
                </Card>
              </Col>
            );
          })}
        </Row>

        <Card style={{ marginTop: 22, borderRadius: 14, background: 'var(--surface-subtle)' }}>
          <Text strong>完成后去哪？</Text>
          <Paragraph style={{ margin: '8px 0 0', color: 'var(--ink-secondary)' }}>
            这条路径不替代前端开发轨道，也不进入前端证书统计。完成后可以直接回到
            <Button type="link" style={{ paddingInline: 4 }} onClick={() => navigate('/python')}>
              Python 全栈
            </Button>
            或
            <Button type="link" style={{ paddingInline: 4 }} onClick={() => navigate('/java')}>
              Java 全栈
            </Button>
            继续后端项目。
          </Paragraph>
        </Card>
      </div>
    </AppLayout>
  );
}

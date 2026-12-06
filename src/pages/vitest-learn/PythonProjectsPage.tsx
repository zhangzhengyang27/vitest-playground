/**
 * Python 项目中心：Capstone 任务 API + 三个 Phase 5 项目。
 *
 * 任务 API 使用独立 PostgreSQL 项目库并写入项目证书；CLI、图书 API、
 * 全栈任务板使用无外部数据库的 pytest 验收，结果保存在本地工作区。
 */
import { Breadcrumb, Button, Card, Col, Row, Tag, Typography } from 'antd';
import { ArrowLeftOutlined, ArrowRightOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { pythonTaskApiProject } from '../../content/projects/python-task-api';
import { pythonMiniProjectTemplates } from '../../content/projects/python-mini-projects';

const { Title, Paragraph, Text } = Typography;

const projectMeta: Record<string, { tag: string; color: string; note: string }> = {
  [pythonTaskApiProject.key]: {
    tag: 'Capstone · PostgreSQL',
    color: 'green',
    note: '登录后提交，服务端重新验收；通过后可核验 Python 项目证书。',
  },
  'python-cli-expense': {
    tag: 'CLI · 无外部数据库',
    color: 'blue',
    note: '终端记账工具，重点练习 argparse、CSV 与函数拆分。',
  },
  'python-rest-library': {
    tag: 'REST API · 无外部数据库',
    color: 'purple',
    note: '图书借阅 API，重点练习资源状态、409 冲突与 404。',
  },
  'python-fullstack-board': {
    tag: '全栈 · FastAPI + HTML/JS',
    color: 'orange',
    note: '前后端契约项目，页面与 API 一起验收。',
  },
};

export default function PythonProjectsPage() {
  const navigate = useNavigate();
  usePageMeta(
    'Python 项目实战 | StackGym 全栈训练场',
    '四个可验收的 Python 项目：任务 API、CLI 记账、图书借阅 REST API 与全栈任务板。',
  );

  const projects = [pythonTaskApiProject, ...pythonMiniProjectTemplates];

  return (
    <AppLayout>
      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '32px 28px 64px' }}>
        <Breadcrumb
          items={[
            { title: '课程中心' },
            { title: <Link to="/python">Python 全栈</Link> },
            { title: '项目实战' },
          ]}
        />
        <div style={{ margin: '22px 0 26px' }}>
          <Title level={2} style={{ marginBottom: 8 }}>
            Python 项目实战
          </Title>
          <Paragraph style={{ color: '#4b5563', fontSize: 15, maxWidth: 820 }}>
            四个项目按难度递进：CLI 记账练函数与文件，图书 API 练 REST 状态码，全栈任务板练前后端契约，
            最后用任务 API Capstone 接 PostgreSQL、登录态预览与项目证书。
          </Paragraph>
        </div>

        <Row gutter={[18, 18]}>
          {projects.map((project) => {
            const meta = projectMeta[project.key] ?? { tag: '项目', color: 'default', note: '' };
            const isCapstone = project.key === pythonTaskApiProject.key;
            return (
              <Col xs={24} lg={12} key={project.key}>
                <Card
                  style={{ height: '100%', borderRadius: 16 }}
                  styles={{ body: { display: 'flex', flexDirection: 'column', height: '100%' } }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <Title level={4} style={{ margin: 0 }}>
                      {project.title}
                    </Title>
                    <Tag color={meta.color}>{meta.tag}</Tag>
                  </div>
                  <Paragraph style={{ color: '#4b5563', margin: '12px 0 10px', minHeight: 48 }}>
                    {project.description}
                  </Paragraph>
                  <Text type="secondary" style={{ fontSize: 13, lineHeight: 1.7 }}>
                    {meta.note}
                  </Text>
                  <div style={{ marginTop: 18, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <Button type="primary" onClick={() => navigate(isCapstone ? '/python/project' : `/python/project/${project.key}`)}>
                      打开项目 <ArrowRightOutlined />
                    </Button>
                    {isCapstone && (
                      <Button icon={<SafetyCertificateOutlined />} onClick={() => navigate('/python/project/certificate')}>
                        项目证书
                      </Button>
                    )}
                    {!isCapstone && (
                      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/python')}>
                        返回轨道
                      </Button>
                    )}
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>

        <Card style={{ marginTop: 22, borderRadius: 14, background: '#f6fffb' }}>
          <Text strong>验收说明：</Text>
          <Text style={{ color: '#4b5563' }}>
            四个项目都在一次性 Docker 容器中真实运行 pytest。Capstone 结果写入服务端记录；
            另外三个项目的结果保存在当前浏览器，不会影响 Python 30 节就业证书口径。
          </Text>
        </Card>
      </div>
    </AppLayout>
  );
}

/**
 * Phase 5 项目工作区：CLI 记账、图书借阅 API、全栈任务板。
 *
 * 与 Capstone 任务 API 不同，这些项目不依赖外部数据库，验收结果保存在
 * 当前浏览器；Capstone 仍走 /python/project 的服务端提交记录与证书。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Breadcrumb,
  Button,
  Card,
  Col,
  List,
  Progress,
  Row,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DownloadOutlined,
  FolderOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { pythonMiniProjectTemplates } from '../../content/projects/python-mini-projects';
import CodeEditor from './CodeEditor';
import { runProject } from './runner';
import type { ProjectAcceptanceReport, RunResult, TestResult } from './types';

const { Title, Paragraph, Text } = Typography;

function reportMarkdown(report: ProjectAcceptanceReport): string {
  const lines = [
    `# ${report.title} 验收报告`,
    '',
    `- 状态：${report.status === 'passed' ? '通过' : '未通过'}`,
    `- 通过：${report.passed}/${report.total}`,
    `- 生成时间：${new Date(report.generatedAt).toLocaleString()}`,
    '',
    '## 验收项',
    '',
    ...report.criteria.map((item) => `- ${item.status === 'passed' ? '✅' : '❌'} ${item.label}`),
  ];
  if (report.review) {
    lines.push('', '## 代码审查', '', `- 分数：${report.review.score}`);
    for (const issue of report.review.issues) {
      lines.push(`- [${issue.severity}] ${issue.file}: ${issue.message}`);
    }
  }
  return lines.join('\n');
}

export default function PythonMiniProjectPage() {
  const { projectKey } = useParams<{ projectKey: string }>();
  const navigate = useNavigate();
  const project = useMemo(
    () => pythonMiniProjectTemplates.find((item) => item.key === projectKey),
    [projectKey],
  );
  const fallback = pythonMiniProjectTemplates[0];
  const current = project ?? fallback;
  const storageKey = `python-mini-project:${current.key}`;

  const [files, setFiles] = useState<Record<string, string>>({ ...current.files });
  const [selectedFile, setSelectedFile] = useState(current.entry);
  const [result, setResult] = useState<TestResult>({ status: 'idle', output: '' });
  const abortRef = useRef<AbortController | null>(null);

  usePageMeta(`${current.title} | StackGym 全栈训练场`, current.description);

  useEffect(() => {
    if (!project) return;
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as Record<string, unknown>;
      setFiles((previous) => {
        const next = { ...previous };
        for (const [name, value] of Object.entries(saved)) {
          if (project.allowedFiles.includes(name) && typeof value === 'string') {
            next[name] = value;
          }
        }
        return next;
      });
    } catch {
      // 本地存档损坏时保留 starter。
    }
  }, [project, storageKey]);

  useEffect(() => {
    setFiles({ ...current.files });
    setSelectedFile(current.entry);
    setResult({ status: 'idle', output: '' });
  }, [current]);

  if (!project) {
    return (
      <AppLayout>
        <div style={{ padding: 48 }}>
          <Alert
            type="warning"
            showIcon
            message="未找到这个项目"
            action={<Button onClick={() => navigate('/python/projects')}>返回项目中心</Button>}
          />
        </div>
      </AppLayout>
    );
  }

  const handleChange = (value: string) => {
    setFiles((previous) => {
      const next = { ...previous, [selectedFile]: value };
      localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });
  };

  const handleRun = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setResult({ status: 'running', output: '正在启动 Python 3.13 + pytest 验收容器...\n' });
    runProject({ projectKey: project.key, files, signal: controller.signal })
      .then((runResult: RunResult) => {
        if (controller.signal.aborted) return;
        if (runResult.output.includes('已取消')) {
          setResult({ status: 'idle', output: runResult.output });
          return;
        }
        setResult({
          status: runResult.success ? 'success' : 'error',
          output: runResult.output,
          passed: runResult.passed,
          failed: runResult.failed,
          tests: runResult.tests,
          markers: runResult.markers,
          report: runResult.report,
        });
        if (runResult.success) {
          message.success('项目验收通过');
        } else {
          message.error('还有验收用例未通过');
        }
      })
      .catch((error: Error) => {
        if (controller.signal.aborted) return;
        setResult({ status: 'error', output: `运行错误: ${error.message}`, passed: 0, failed: 1 });
      });
  }, [files, project.key]);

  const handleReset = () => {
    abortRef.current?.abort();
    setFiles({ ...project.files });
    setSelectedFile(project.entry);
    setResult({ status: 'idle', output: '' });
    localStorage.removeItem(storageKey);
    message.info('已恢复 starter');
  };

  const handleDownload = () => {
    if (!result.report) return;
    const blob = new Blob([reportMarkdown(result.report)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${project.key}-acceptance.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const selectedContent = files[selectedFile] ?? '';

  return (
    <AppLayout>
      <div style={{ maxWidth: 1320, margin: '0 auto', padding: '28px 26px 56px' }}>
        <Breadcrumb
          items={[
            { title: '课程中心' },
            { title: <Link to="/python">Python 全栈</Link> },
            { title: <Link to="/python/projects">项目实战</Link> },
            { title: project.title },
          ]}
        />

        <div style={{ margin: '20px 0 18px', display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <Title level={2} style={{ margin: 0 }}>
              {project.title}
            </Title>
            <Paragraph style={{ color: '#4b5563', margin: '8px 0 0', maxWidth: 820 }}>{project.description}</Paragraph>
          </div>
          <Space wrap>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/python/projects')}>
              项目中心
            </Button>
            <Button icon={<SafetyCertificateOutlined />} onClick={() => navigate('/python/project/certificate')}>
              项目证书
            </Button>
          </Space>
        </div>

        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message="本地项目验收"
          description="验收在真实 Docker 容器中运行，结果保存在当前浏览器；此项目不计入 Python 30 节就业证书。Capstone 任务 API 仍走 /python/project 的服务端提交与证书。"
        />

        <Row gutter={[18, 18]}>
          <Col xs={24} lg={5}>
            <Card title="项目文件" size="small" style={{ borderRadius: 14 }}>
              <List
                size="small"
                dataSource={project.allowedFiles}
                renderItem={(name) => (
                  <List.Item
                    onClick={() => setSelectedFile(name)}
                    style={{
                      cursor: 'pointer',
                      borderRadius: 8,
                      paddingInline: 10,
                      background: selectedFile === name ? '#e8f7f0' : undefined,
                    }}
                  >
                    <Space>
                      <FolderOutlined />
                      <Text strong={selectedFile === name}>{name}</Text>
                    </Space>
                  </List.Item>
                )}
              />
              <Space orientation="vertical" style={{ width: '100%', marginTop: 12 }}>
                <Button block icon={<ReloadOutlined />} onClick={handleReset}>
                  重置 starter
                </Button>
                {result.report && (
                  <Button block icon={<DownloadOutlined />} onClick={handleDownload}>
                    下载验收报告
                  </Button>
                )}
              </Space>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <CodeEditor
              key={selectedFile}
              value={selectedContent}
              onChange={handleChange}
              onRun={handleRun}
              onCancel={() => {
                abortRef.current?.abort();
                setResult({ status: 'idle', output: '已取消本次运行' });
              }}
              result={result}
              fileName={selectedFile}
              language="python"
              errorMarkers={result.markers}
            />
          </Col>

          <Col xs={24} lg={7}>
            <Card title="验收结果" size="small" style={{ borderRadius: 14, marginBottom: 16 }}>
              {result.report ? (
                <>
                  <Progress
                    type="circle"
                    size={86}
                    percent={Math.round((result.report.passed / Math.max(1, result.report.total)) * 100)}
                    status={result.report.status === 'passed' ? 'success' : 'exception'}
                  />
                  <div style={{ marginTop: 14 }}>
                    <Tag color={result.report.status === 'passed' ? 'green' : 'red'}>
                      {result.report.passed}/{result.report.total} 通过
                    </Tag>
                    <Tag>{result.report.database ? 'PostgreSQL' : '无外部数据库'}</Tag>
                    {result.report.review && <Tag color="blue">审查 {result.report.review.score}</Tag>}
                  </div>
                </>
              ) : (
                <Text type="secondary">运行验收后在这里查看逐项结果。</Text>
              )}
            </Card>

            {result.report && (
              <Card title="验收项" size="small" style={{ borderRadius: 14 }}>
                <List
                  size="small"
                  dataSource={result.report.criteria}
                  renderItem={(item) => (
                    <List.Item>
                      <Space align="start">
                        {item.status === 'passed' ? (
                          <CheckCircleOutlined style={{ color: 'var(--success)', marginTop: 3 }} />
                        ) : (
                          <CloseCircleOutlined style={{ color: '#dc2626', marginTop: 3 }} />
                        )}
                        <Text style={{ fontSize: 13 }}>{item.label}</Text>
                      </Space>
                    </List.Item>
                  )}
                />
              </Card>
            )}
          </Col>
        </Row>

        {result.output && (
          <Card title="运行日志" size="small" style={{ marginTop: 18, borderRadius: 14 }}>
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 12, lineHeight: 1.7 }}>{result.output}</pre>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}

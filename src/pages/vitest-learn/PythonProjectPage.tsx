/**
 * Python Capstone 项目工作区（本地 MVP）。
 *
 * 文件内容保存在 localStorage；运行验收走 /api/project-run，
 * 服务端注入隐藏验收测试并在一次性 Docker 容器中执行；项目数据库由
 * 服务端创建，DATABASE_URL 只注入容器。
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Breadcrumb, Button, Card, Tag, Typography, message } from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CloudUploadOutlined,
  DownloadOutlined,
  FolderOutlined,
  GlobalOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
  SaveOutlined,
} from '@ant-design/icons';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { pythonTaskApiProject } from '../../content/projects/python-task-api';
import CodeEditor from './CodeEditor';
import {
  fetchPythonProjectRecord,
  runProject,
  startProjectPreview,
  stopProjectPreview,
  submitPythonProject,
} from './runner';
import { useAuth } from './auth';
import type { ProjectAcceptanceReport, PythonProjectRecord, TestResult } from './types';

const { Text } = Typography;
const STORAGE_KEY = 'python-task-api-project-v1';
const PASSED_KEY = 'python-task-api-passed-v1';
const SUBMITTED_KEY = 'python-task-api-submitted-v1';

function loadFiles(): Record<string, string> {
  const starter = { ...pythonTaskApiProject.files };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return starter;
    const saved = JSON.parse(raw) as Record<string, unknown>;
    for (const [name, value] of Object.entries(saved)) {
      if (pythonTaskApiProject.allowedFiles.includes(name) && typeof value === 'string') {
        starter[name] = value;
      }
    }
  } catch {
    // 本地存档损坏时回退 starter，不阻塞页面。
  }
  return starter;
}

function reportMarkdown(report: ProjectAcceptanceReport): string {
  const lines = [
    `# ${report.title} · 验收报告`,
    '',
    `- 结果：${report.status === 'passed' ? '通过' : '未通过'}`,
    `- 验收项：${report.passed}/${report.total} 通过`,
    `- 生成时间：${new Date(report.generatedAt).toLocaleString('zh-CN')}`,
    `- 运行环境：${report.environment.join(' · ')}`,
    '',
    '## 验收项',
    '',
    ...report.criteria.map((item) => `- ${item.status === 'passed' ? '✓' : '✗'} ${item.label}`),
    ...(report.review
      ? [
          '',
          '## 代码审查',
          '',
          `- 得分：${report.review.score}/100`,
          ...report.review.issues.map((issue) => `- [${issue.severity}] ${issue.file}：${issue.message}`),
        ]
      : []),
  ];
  return lines.join('\n');
}

export default function PythonProjectPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [files, setFiles] = useState<Record<string, string>>(loadFiles);
  const [selectedFile, setSelectedFile] = useState(pythonTaskApiProject.entry);
  const [result, setResult] = useState<TestResult>({ status: 'idle', output: '' });
  const [passed, setPassed] = useState(() => localStorage.getItem(PASSED_KEY) === '1');
  const [submitted, setSubmitted] = useState(false);
  const [serverRecord, setServerRecord] = useState<PythonProjectRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  usePageMeta(
    `${pythonTaskApiProject.title} | Python 全栈实验室`,
    pythonTaskApiProject.description,
  );

  useEffect(() => () => {
    abortRef.current?.abort();
    void stopProjectPreview(pythonTaskApiProject.key);
  }, []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetchPythonProjectRecord()
      .then((record) => {
        if (cancelled || !record) return;
        setServerRecord(record);
        setSubmitted(true);
        setPassed(true);
        setResult({
          status: 'success',
          output: '已从服务端恢复项目提交记录，项目验收通过。',
          report: record.report,
        });
      })
      .catch(() => {
        // 未提交或网络失败时保持本地工作区，不阻塞编辑。
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleFileChange = useCallback((value: string) => {
    setFiles((previous) => ({ ...previous, [selectedFile]: value }));
  }, [selectedFile]);

  const handleSave = useCallback(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
    message.success('项目文件已保存到本地');
  }, [files]);

  const handleReset = useCallback(() => {
    abortRef.current?.abort();
    void stopProjectPreview(pythonTaskApiProject.key);
    setPreviewUrl(null);
    setPreviewError(null);
    setFiles({ ...pythonTaskApiProject.files });
    setSelectedFile(pythonTaskApiProject.entry);
    setResult({ status: 'idle', output: '' });
    setPassed(false);
    setSubmitted(false);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PASSED_KEY);
    localStorage.removeItem(SUBMITTED_KEY);
    message.info(serverRecord ? '已恢复 starter；服务端提交记录仍保留' : '已恢复 Capstone starter');
  }, [serverRecord]);

  const handleRun = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setResult({ status: 'running', output: '正在启动 Python 3.13 + pytest 验收容器...\n' });
    runProject({ projectKey: pythonTaskApiProject.key, files, signal: controller.signal })
      .then((runResult) => {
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
          coverage: runResult.coverage,
          report: runResult.report,
        });
        if (runResult.success) {
          setPassed(true);
          localStorage.setItem(PASSED_KEY, '1');
          message.success('Capstone 验收通过！');
        } else {
          message.error(runResult.failed > 0 ? '还有验收用例未通过' : '验收运行失败');
        }
      })
      .catch((error: Error) => {
        if (controller.signal.aborted) return;
        setResult({ status: 'error', output: `运行错误: ${error.message}`, passed: 0, failed: 1 });
      });
  }, [files]);

  const handleCancel = useCallback(() => {
    abortRef.current?.abort();
    setResult({ status: 'idle', output: '已取消本次运行' });
  }, []);

  const handlePreview = useCallback(async () => {
    if (!user) {
      message.info('登录后才能启动项目预览');
      navigate('/account');
      return;
    }
    setPreviewLoading(true);
    setPreviewError(null);
    const preview = await startProjectPreview({ projectKey: pythonTaskApiProject.key, files });
    setPreviewLoading(false);
    if (!preview.success || !preview.url) {
      setPreviewError(preview.error ?? '预览启动失败');
      return;
    }
    setPreviewUrl(preview.url);
    message.success('项目预览已启动');
  }, [files, navigate, user]);

  const handleStopPreview = useCallback(async () => {
    await stopProjectPreview(pythonTaskApiProject.key);
    setPreviewUrl(null);
    setPreviewError(null);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!passed) {
      message.warning('先运行验收并全部通过，再提交项目');
      return;
    }
    if (!user) {
      message.info('登录后才能把项目提交到服务端并申请项目证书');
      navigate('/account');
      return;
    }
    setSubmitting(true);
    try {
      const response = await submitPythonProject(files);
      const runResult = response.result;
      if (runResult) {
        setResult({
          status: runResult.success ? 'success' : 'error',
          output: runResult.output,
          passed: runResult.passed,
          failed: runResult.failed,
          tests: runResult.tests,
          markers: runResult.markers,
          coverage: runResult.coverage,
          report: runResult.report,
        });
      }
      if (!response.ok || !response.record) {
        message.error(response.error ?? '项目验收未通过，尚未写入提交记录');
        return;
      }
      setServerRecord(response.record);
      setSubmitted(true);
      setPassed(true);
      localStorage.removeItem(SUBMITTED_KEY);
      message.success('项目已通过服务端复验并写入提交记录');
    } catch (error) {
      message.error(error instanceof Error ? error.message : '提交失败');
    } finally {
      setSubmitting(false);
    }
  }, [files, navigate, passed, user]);

  const handleDownloadReport = useCallback(() => {
    if (!result.report) return;
    const blob = new Blob([reportMarkdown(result.report)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${pythonTaskApiProject.key}-acceptance.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }, [result.report]);

  const isMarkdown = selectedFile.endsWith('.md');
  const selectedContent = files[selectedFile] ?? '';
  const errorMarkers = result.markers?.filter((marker) => !marker.file || marker.file === selectedFile);

  return (
    <AppLayout>
      <Breadcrumb
        style={{ marginBottom: 16 }}
        items={[
          { title: <a onClick={() => navigate('/')}>课程中心</a> },
          { title: <a onClick={() => navigate('/python')}>Python 全栈</a> },
          { title: 'Capstone 项目' },
        ]}
      />

      <section
        style={{
          padding: '28px 24px',
          borderRadius: 16,
          border: '1px solid #d1fae5',
          background: 'linear-gradient(135deg, #ecfdf5, #ffffff 60%)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ maxWidth: 760 }}>
            <Tag color={submitted ? 'success' : passed ? 'processing' : 'default'} icon={passed ? <CheckCircleOutlined /> : undefined}>
              {submitted ? '服务端已提交' : passed ? '验收已通过' : 'Capstone 项目工作区'}
            </Tag>
            <h1 style={{ margin: '12px 0 8px', fontSize: '32px', color: '#111827' }}>
              {pythonTaskApiProject.title}
            </h1>
            <p style={{ margin: 0, color: '#4b5563', lineHeight: 1.8 }}>{pythonTaskApiProject.description}</p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/python')}>返回轨道</Button>
            <Button icon={<SaveOutlined />} onClick={handleSave}>保存</Button>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
            <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleRun}>运行验收</Button>
            <Button icon={<GlobalOutlined />} loading={previewLoading} onClick={() => void handlePreview()}>
              预览 API
            </Button>
            <Button icon={<SafetyCertificateOutlined />} onClick={() => navigate('/python/project/certificate')}>
              项目证书
            </Button>
            <Button
              type={submitted ? 'default' : 'primary'}
              icon={<CloudUploadOutlined />}
              disabled={submitted}
              loading={submitting}
              onClick={() => void handleSubmit()}
              style={{ background: submitted ? undefined : '#059669', borderColor: submitted ? undefined : '#059669' }}
            >
              {submitted ? '已提交' : '提交项目'}
            </Button>
          </div>
        </div>
      </section>

      <Alert
        style={{ marginTop: 18 }}
        type="info"
        showIcon
        title="验收标准"
        description="服务端会隐藏注入 8 个 pytest 用例：健康检查、创建、列表过滤、分页、详情、更新、404、删除。每个项目使用独立 PostgreSQL database 与账号，连接串只在服务端注入，不进入浏览器。"
      />

      {serverRecord && (
        <Alert
          style={{ marginTop: 12 }}
          type="success"
          showIcon
          title="已写入服务端提交记录"
          description={`提交于 ${new Date(serverRecord.submittedAt).toLocaleString('zh-CN')}，隐藏验收 ${serverRecord.report.passed}/${serverRecord.report.total} 项通过，代码审查 ${serverRecord.report.review?.score ?? '—'} 分。`}
          action={
            <Button size="small" icon={<SafetyCertificateOutlined />} onClick={() => navigate('/python/project/certificate')}>
              查看项目证书
            </Button>
          }
        />
      )}

      <div className="python-project-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 220px) minmax(0, 1fr)', gap: 16, marginTop: 18 }}>
        <Card size="small" title={<span><FolderOutlined /> 文件树</span>} styles={{ body: { padding: 10 } }}>
          <div style={{ display: 'grid', gap: 6 }}>
            {Object.keys(files).map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setSelectedFile(name)}
                style={{
                  textAlign: 'left',
                  padding: '9px 10px',
                  borderRadius: 8,
                  border: `1px solid ${name === selectedFile ? '#a7f3d0' : '#e5e7eb'}`,
                  background: name === selectedFile ? '#ecfdf5' : '#fff',
                  color: name === selectedFile ? '#047857' : '#374151',
                  cursor: 'pointer',
                  fontWeight: name === selectedFile ? 600 : 400,
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <Text type="secondary" style={{ display: 'block', marginTop: 12, fontSize: 12, lineHeight: 1.7 }}>
            保存和重置影响本地文件；运行验收始终使用服务端隐藏测试。
          </Text>
        </Card>

        <div style={{ minWidth: 0 }}>
          {isMarkdown ? (
            <Card size="small" title={selectedFile} styles={{ body: { padding: 0 } }}>
              <pre
                style={{
                  margin: 0,
                  padding: 18,
                  minHeight: 420,
                  background: '#0b1020',
                  color: '#e5e7eb',
                  overflow: 'auto',
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.8,
                  fontSize: 13,
                }}
              >
                {selectedContent}
              </pre>
            </Card>
          ) : (
            <CodeEditor
              key={selectedFile}
              value={selectedContent}
              onChange={handleFileChange}
              onRun={handleRun}
              result={result}
              fileName={selectedFile}
              language="python"
              errorMarkers={errorMarkers}
              onCancel={handleCancel}
            />
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
            <Text type="secondary">
              {result.status === 'success'
                ? submitted
                  ? '项目已通过服务端复验并写入提交记录；可以查看项目证书。'
                  : '验收通过；可以提交项目。'
                : result.status === 'error'
                  ? '查看失败用例与行内标记。'
                  : '修改 app.py 后点击运行验收。'}
            </Text>
            <Text type="secondary">项目文件在本机编辑；提交记录由服务端保存</Text>
          </div>
        </div>
      </div>

      {result.report && (
        <Card
          style={{ marginTop: 18 }}
          title="项目验收报告"
          extra={<Button size="small" icon={<DownloadOutlined />} onClick={handleDownloadReport}>下载 Markdown</Button>}
        >
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <Tag color={result.report.status === 'passed' ? 'success' : 'error'}>
              {result.report.status === 'passed' ? '验收通过' : '验收未通过'}
            </Tag>
            <Text strong>验收项 {result.report.passed}/{result.report.total} 通过</Text>
            <Text type="secondary">
              {new Date(result.report.generatedAt).toLocaleString('zh-CN')}
              {result.report.durationMs ? ` · 用例耗时 ${result.report.durationMs}ms` : ''}
            </Text>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 8,
              marginTop: 14,
            }}
          >
            {result.report.criteria.map((criterion) => (
              <div
                key={criterion.name}
                style={{
                  padding: '9px 11px',
                  borderRadius: 8,
                  background: criterion.status === 'passed' ? '#f0fdf4' : '#fef2f2',
                  color: criterion.status === 'passed' ? '#166534' : '#991b1b',
                  fontSize: 13,
                  lineHeight: 1.6,
                }}
              >
                {criterion.status === 'passed' ? '✓' : '✗'} {criterion.label}
              </div>
            ))}
          </div>
          {result.report.review && (
            <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid #f1f5f9' }}>
              <Text strong>代码审查 {result.report.review.score}/100</Text>
              {result.report.review.issues.length === 0 ? (
                <Text type="success" style={{ display: 'block', marginTop: 8 }}>未发现明显的结构、错误处理或配置问题。</Text>
              ) : (
                <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>
                  {result.report.review.issues.map((issue) => (
                    <Text key={`${issue.file}-${issue.message}`} type={issue.severity === 'high' ? 'danger' : 'secondary'}>
                      [{issue.severity}] {issue.file}：{issue.message}
                    </Text>
                  ))}
                </div>
              )}
            </div>
          )}
          <Text type="secondary" style={{ display: 'block', marginTop: 12, fontSize: 12 }}>
            运行环境：{result.report.environment.join(' · ')}
          </Text>
        </Card>
      )}

      {previewError && (
        <Alert
          style={{ marginTop: 18 }}
          type="error"
          showIcon
          title="预览启动失败"
          description={previewError}
        />
      )}

      {previewUrl ? (
        <Card
          style={{ marginTop: 18 }}
          title="API 预览"
          extra={
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <a href={previewUrl} target="_blank" rel="noreferrer">新窗口打开</a>
              <Button size="small" onClick={() => void handleStopPreview()}>停止预览</Button>
            </div>
          }
        >
          <iframe
            title="Capstone API 预览"
            src={previewUrl}
            style={{ width: '100%', height: 560, border: '1px solid #e5e7eb', borderRadius: 10, background: '#fff' }}
          />
          <Text type="secondary" style={{ display: 'block', marginTop: 10 }}>
            仅当前登录账号可访问；空闲 15 分钟后自动停止，重新部署代码后可再次启动。
          </Text>
        </Card>
      ) : (
        <Text type="secondary" style={{ display: 'block', marginTop: 14 }}>
          {user ? '需要查看 Swagger 文档时，点击“预览 API”启动独立容器。' : '登录后可启动项目预览；未登录仍可运行验收测试。'}
        </Text>
      )}
    </AppLayout>
  );
}

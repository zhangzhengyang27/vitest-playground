/**
 * Java Capstone 项目工作区：Spring Boot 3 + JPA + MySQL 图书管理 API。
 *
 * 文件保存在 localStorage；验收走 /api/project-run，服务端注入隐藏 JUnit 测试
 * 并在连接 MySQL 项目库的一次性 Docker 容器中执行。预览走 /api/java-project-preview。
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
  SaveOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { javaLibraryProject } from '../../content/projects/java-library-api';
import CodeEditor from './CodeEditor';
import {
  fetchJavaProjectRecord,
  runProject,
  startJavaProjectPreview,
  stopJavaProjectPreview,
  submitJavaProject,
} from './runner';
import { useAuth } from './auth';
import type { ProjectAcceptanceReport, TestResult } from './types';

const { Text } = Typography;
const STORAGE_KEY = 'java-library-api-project-v1';
const PASSED_KEY = 'java-library-api-passed-v1';
const SUBMITTED_KEY = 'java-library-api-submitted-v1';

function loadFiles(): Record<string, string> {
  const starter = { ...javaLibraryProject.files };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return starter;
    const saved = JSON.parse(raw) as Record<string, unknown>;
    for (const [name, value] of Object.entries(saved)) {
      if (javaLibraryProject.allowedFiles.includes(name) && typeof value === 'string') {
        starter[name] = value;
      }
    }
  } catch {
    // 本地存档损坏时回退 starter。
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

export default function JavaProjectPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [files, setFiles] = useState<Record<string, string>>(loadFiles);
  const [selectedFile, setSelectedFile] = useState(javaLibraryProject.entry);
  const [result, setResult] = useState<TestResult>({ status: 'idle', output: '' });
  const [passed, setPassed] = useState(() => localStorage.getItem(PASSED_KEY) === '1');
  const [submitted, setSubmitted] = useState(() => localStorage.getItem(SUBMITTED_KEY) === '1');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewApiUrl, setPreviewApiUrl] = useState<string | null>(null);
  const [previewHealthUrl, setPreviewHealthUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [serverRecordAt, setServerRecordAt] = useState<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  usePageMeta(
    `${javaLibraryProject.title} | Java 全栈实验室`,
    javaLibraryProject.description,
  );

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetchJavaProjectRecord()
      .then((record) => {
        if (cancelled) return;
        if (!record) {
          setSubmitted(false);
          return;
        }
        setPassed(record.report.status === 'passed');
        setSubmitted(record.report.status === 'passed');
        setServerRecordAt(record.submittedAt);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => () => {
    abortRef.current?.abort();
    void stopJavaProjectPreview(javaLibraryProject.key);
  }, []);

  const handleFileChange = useCallback((value: string) => {
    setFiles((previous) => ({ ...previous, [selectedFile]: value }));
  }, [selectedFile]);

  const handleSave = useCallback(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
    message.success('项目文件已保存到本地');
  }, [files]);

  const handleReset = useCallback(() => {
    abortRef.current?.abort();
    void stopJavaProjectPreview(javaLibraryProject.key);
    setPreviewUrl(null);
    setPreviewApiUrl(null);
    setPreviewHealthUrl(null);
    setPreviewError(null);
    setFiles({ ...javaLibraryProject.files });
    setSelectedFile(javaLibraryProject.entry);
    setResult({ status: 'idle', output: '' });
    setPassed(false);
    setSubmitted(false);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PASSED_KEY);
    localStorage.removeItem(SUBMITTED_KEY);
    message.info('已恢复 Java Capstone starter；服务端提交记录不会删除');
  }, []);

  const handleRun = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setResult({
      status: 'running',
      output: '正在启动 Java 21 + Maven + Spring Boot + MySQL 验收容器...\n首次运行需要编译，通常 20-60 秒。\n',
    });
    runProject({ projectKey: javaLibraryProject.key, files, signal: controller.signal })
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
          report: runResult.report,
        });
        if (runResult.success) {
          setPassed(true);
          localStorage.setItem(PASSED_KEY, '1');
          message.success('Java 项目验收通过！');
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

  const handleSubmit = useCallback(async () => {
    if (!user) {
      message.info('登录后才能把 Java 项目写入服务端记录');
      navigate('/account');
      return;
    }
    if (!passed) {
      message.warning('先运行验收并全部通过，再提交项目');
      return;
    }
    setResult((previous) => ({ ...previous, status: 'running', output: '正在由服务端复验并写入提交记录...\n' }));
    try {
      const response = await submitJavaProject(files);
      if (response.result) {
        setResult({
          status: response.ok ? 'success' : 'error',
          output: response.result.output,
          passed: response.result.passed,
          failed: response.result.failed,
          tests: response.result.tests,
          markers: response.result.markers,
          report: response.result.report,
        });
      }
      if (!response.ok) {
        message.error(response.error ?? '项目验收未通过');
        return;
      }
      setSubmitted(true);
      setServerRecordAt(response.record?.submittedAt ?? Date.now());
      localStorage.setItem(SUBMITTED_KEY, '1');
      message.success('项目已通过服务端复验并收录');
    } catch (error) {
      const text = error instanceof Error ? error.message : String(error);
      setResult((previous) => ({ ...previous, status: 'error', output: `提交失败: ${text}`, failed: 1 }));
      message.error(text);
    }
  }, [files, navigate, passed, user]);

  const handlePreview = useCallback(async () => {
    if (!user) {
      message.info('登录后才能启动项目预览');
      navigate('/account');
      return;
    }
    setPreviewLoading(true);
    setPreviewError(null);
    const preview = await startJavaProjectPreview({ projectKey: javaLibraryProject.key, files });
    setPreviewLoading(false);
    if (!preview.success || !preview.url) {
      setPreviewError(preview.error ?? '预览启动失败');
      return;
    }
    setPreviewUrl(preview.url);
    setPreviewApiUrl(preview.apiUrl ?? null);
    setPreviewHealthUrl(preview.healthUrl ?? null);
    message.success('Spring Boot 预览已启动');
  }, [files, navigate, user]);

  const handleStopPreview = useCallback(async () => {
    await stopJavaProjectPreview(javaLibraryProject.key);
    setPreviewUrl(null);
    setPreviewApiUrl(null);
    setPreviewHealthUrl(null);
    setPreviewError(null);
  }, []);

  const handleDownloadReport = useCallback(() => {
    if (!result.report) return;
    const blob = new Blob([reportMarkdown(result.report)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${javaLibraryProject.key}-acceptance.md`;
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
          { title: <a onClick={() => navigate('/java')}>Java 全栈</a> },
          { title: 'Capstone 项目' },
        ]}
      />

      <section
        style={{
          padding: '28px 24px',
          borderRadius: 16,
          border: '1px solid #fde68a',
          background: 'linear-gradient(135deg, #fffbeb, #ffffff 60%)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ maxWidth: 760 }}>
            <Tag
              color={submitted ? 'success' : passed ? 'processing' : 'gold'}
              icon={passed ? <CheckCircleOutlined /> : undefined}
            >
              {submitted ? '服务端已收录' : passed ? '本地验收已通过' : 'Java Capstone · Spring Boot + JPA + MySQL'}
            </Tag>
            <h1 style={{ margin: '12px 0 8px', fontSize: 'clamp(26px, 4vw, 34px)', color: '#111827' }}>
              {javaLibraryProject.title}
            </h1>
            <p style={{ margin: 0, color: '#4b5563', lineHeight: 1.8 }}>{javaLibraryProject.description}</p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/java')}>返回轨道</Button>
            <Button icon={<SaveOutlined />} onClick={handleSave}>保存</Button>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
            <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleRun}>运行验收</Button>
            <Button icon={<GlobalOutlined />} loading={previewLoading} onClick={() => void handlePreview()}>
              预览 API
            </Button>
            <Button
              type={submitted ? 'default' : 'primary'}
              icon={<CloudUploadOutlined />}
              disabled={submitted}
              onClick={() => void handleSubmit()}
              style={{ background: submitted ? undefined : '#d97706', borderColor: submitted ? undefined : '#d97706' }}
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
        description="服务端隐藏注入 8 个 JUnit 5 用例：健康检查、创建、参数校验、ISBN 去重、列表搜索分页、详情/404、更新/404、删除/404。每个用户使用独立 MySQL database 与账号，连接串只在服务端注入。"
      />

      <div
        className="java-project-grid"
        style={{ display: 'grid', gridTemplateColumns: 'minmax(230px, 290px) minmax(0, 1fr)', gap: 16, marginTop: 18 }}
      >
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
                  border: `1px solid ${name === selectedFile ? '#fcd34d' : '#e5e7eb'}`,
                  background: name === selectedFile ? '#fffbeb' : '#fff',
                  color: name === selectedFile ? '#92400e' : '#374151',
                  cursor: 'pointer',
                  fontWeight: name === selectedFile ? 600 : 400,
                  fontSize: 12,
                  lineHeight: 1.5,
                  wordBreak: 'break-all',
                }}
              >
                {name.split('/').pop()}
                <span style={{ display: 'block', color: '#9ca3af', fontSize: 10 }}>{name.includes('/') ? name.slice(0, name.lastIndexOf('/')) : ''}</span>
              </button>
            ))}
          </div>
          <Text type="secondary" style={{ display: 'block', marginTop: 12, fontSize: 12, lineHeight: 1.7 }}>
            pom.xml 由服务端固定；运行验收始终使用服务端隐藏测试与 MySQL 隔离库。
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
              language="java"
              errorMarkers={errorMarkers}
              onCancel={handleCancel}
            />
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
            <Text type="secondary">
              {result.status === 'success'
                ? '验收通过；可以提交项目或启动预览。'
                : result.status === 'error'
                  ? '查看失败用例与 Maven 输出，修改 BookService 后重跑。'
                  : '实现 BookService，补全分页、搜索、创建、更新、删除与异常处理。'}
            </Text>
            <Text type="secondary">{serverRecordAt ? `服务端记录：${new Date(serverRecordAt).toLocaleString('zh-CN')}` : '项目文件保存在本机 localStorage'}</Text>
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
              <Text type="secondary" style={{ marginLeft: 8 }}>项目证书要求 ≥ 80</Text>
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
        <Alert style={{ marginTop: 18 }} type="error" showIcon title="预览启动失败" description={previewError} />
      )}

      {previewUrl ? (
        <Card
          style={{ marginTop: 18 }}
          title="Spring Boot 预览"
          extra={
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              {previewApiUrl && <a href={previewApiUrl} target="_blank" rel="noreferrer">打开 /api/books</a>}
              {previewHealthUrl && <a href={previewHealthUrl} target="_blank" rel="noreferrer">/health</a>}
              <Button size="small" onClick={() => void handleStopPreview()}>停止预览</Button>
            </div>
          }
        >
          <iframe
            title="Java Spring Boot API 预览"
            src={previewApiUrl ?? previewUrl}
            style={{ width: '100%', height: 560, border: '1px solid #e5e7eb', borderRadius: 10, background: '#fff' }}
          />
          <Text type="secondary" style={{ display: 'block', marginTop: 10 }}>
            仅当前登录账号可访问；空闲 15 分钟后自动停止。预览容器连接的是本项目专属 MySQL 库。
          </Text>
        </Card>
      ) : (
        <Text type="secondary" style={{ display: 'block', marginTop: 14 }}>
          {user ? '需要启动真实 Spring Boot 服务时，点击“预览 API”。' : '登录后可启动项目预览；未登录仍可运行本地验收。'}
        </Text>
      )}

      <Card style={{ marginTop: 18, borderColor: '#fcd34d' }} title="Java 后端项目证书">
        <Text type="secondary" style={{ display: 'block', lineHeight: 1.8 }}>
          完成 30 节 Java 课时、Java 结业考试 80 分，并让本项目通过服务端隐藏验收且代码审查 ≥ 80，可生成服务端核验的 Java 后端项目证书。
        </Text>
        <Button
          style={{ marginTop: 12 }}
          icon={<SafetyCertificateOutlined />}
          onClick={() => navigate('/java/project/certificate')}
        >
          查看证书进度
        </Button>
      </Card>
    </AppLayout>
  );
}

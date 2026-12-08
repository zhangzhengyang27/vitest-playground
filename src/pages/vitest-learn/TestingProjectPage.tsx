/**
 * Vitest 测试出口项目工作区。
 *
 * 文件内容保存在 localStorage；运行验收走 /api/project-run，
 * 服务端注入隐藏 Vitest 验收测试并在一次性沙箱中运行。
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert, Breadcrumb, Button, Card, Tag, Typography, message } from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CloudUploadOutlined,
  DownloadOutlined,
  FolderOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
  SaveOutlined,
} from '@ant-design/icons';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { vitestQualityGateProject, type VitestProjectTemplate } from '../../content/projects/vitest-quality-gate';
import { vitestComponentLibraryProject } from '../../content/projects/vitest-component-library';
import { vitestApiContractProject } from '../../content/projects/vitest-api-contract';
import { vitestFrontendAppProject } from '../../content/projects/vitest-frontend-app';
import CodeEditor from './CodeEditor';
import { fetchTestingPortfolio, runProject, submitTestingProject } from './runner';
import { useAuth } from './auth';
import type { ProjectAcceptanceReport, TestResult } from './types';

const { Text } = Typography;
const PROJECTS: Record<string, VitestProjectTemplate> = {
  [vitestQualityGateProject.key]: vitestQualityGateProject,
  [vitestComponentLibraryProject.key]: vitestComponentLibraryProject,
  [vitestApiContractProject.key]: vitestApiContractProject,
  [vitestFrontendAppProject.key]: vitestFrontendAppProject,
};
const DEFAULT_PROJECT = vitestQualityGateProject;
const LEGACY_STORAGE = {
  files: 'vitest-quality-gate-project-v1',
  passed: 'vitest-quality-gate-passed-v1',
  submitted: 'vitest-quality-gate-submitted-v1',
};

function resolveProject(projectKey?: string, defaultProjectKey?: string): VitestProjectTemplate {
  return (projectKey && PROJECTS[projectKey]) || (defaultProjectKey && PROJECTS[defaultProjectKey]) || DEFAULT_PROJECT;
}

function storageKeys(project: VitestProjectTemplate) {
  if (project.key === DEFAULT_PROJECT.key) {
    return { files: LEGACY_STORAGE.files, passed: LEGACY_STORAGE.passed, submitted: LEGACY_STORAGE.submitted };
  }
  return {
    files: `testing-project:${project.key}:files-v1`,
    passed: `testing-project:${project.key}:passed-v1`,
    submitted: `testing-project:${project.key}:submitted-v1`,
  };
}

function loadFiles(project: VitestProjectTemplate): Record<string, string> {
  const starter = { ...project.files };
  try {
    const raw = localStorage.getItem(storageKeys(project).files);
    if (!raw) return starter;
    const saved = JSON.parse(raw) as Record<string, unknown>;
    for (const [name, value] of Object.entries(saved)) {
      if (project.allowedFiles.includes(name) && typeof value === 'string') {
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

export default function TestingProjectPage({ defaultProjectKey }: { defaultProjectKey?: string }) {
  const navigate = useNavigate();
  const { projectKey } = useParams();
  const { user } = useAuth();
  const project = resolveProject(projectKey, defaultProjectKey);
  const isFrontendApp = project.key === vitestFrontendAppProject.key;
  const keys = storageKeys(project);
  const [files, setFiles] = useState<Record<string, string>>(() => loadFiles(project));
  const [selectedFile, setSelectedFile] = useState(project.entry);
  const [result, setResult] = useState<TestResult>({ status: 'idle', output: '' });
  const [passed, setPassed] = useState(() => localStorage.getItem(keys.passed) === '1');
  const [submitted, setSubmitted] = useState(() => localStorage.getItem(keys.submitted) === '1');
  const [submitting, setSubmitting] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  usePageMeta(
    `${project.title} | StackGym 全栈训练场`,
    project.description,
  );

  useEffect(() => {
    abortRef.current?.abort();
    setFiles(loadFiles(project));
    setSelectedFile(project.entry);
    setResult({ status: 'idle', output: '' });
    setPassed(localStorage.getItem(keys.passed) === '1');
    setSubmitted(localStorage.getItem(keys.submitted) === '1');
  }, [project.key]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetchTestingPortfolio()
      .then((portfolio) => {
        if (cancelled) return;
        const record = portfolio.submissions.find((item) => item.projectKey === project.key);
        setSubmitted(Boolean(record));
      })
      .catch(() => {
        // 作品集接口不可用时保留本地状态，不阻塞编辑与验收。
      });
    return () => {
      cancelled = true;
    };
  }, [project.key, user]);

  const handleFileChange = useCallback((value: string) => {
    setFiles((previous) => ({ ...previous, [selectedFile]: value }));
  }, [selectedFile]);

  const handleSave = useCallback(() => {
    localStorage.setItem(keys.files, JSON.stringify(files));
    message.success('项目文件已保存到本地');
  }, [files, keys.files]);

  const handleReset = useCallback(() => {
    abortRef.current?.abort();
    setFiles({ ...project.files });
    setSelectedFile(project.entry);
    setResult({ status: 'idle', output: '' });
    setPassed(false);
    setSubmitted(false);
    localStorage.removeItem(keys.files);
    localStorage.removeItem(keys.passed);
    localStorage.removeItem(keys.submitted);
    message.info(`已恢复${isFrontendApp ? '前端应用' : '测试出口'} starter`);
  }, [isFrontendApp, keys.files, keys.passed, keys.submitted, project]);

  const handleRun = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setResult({ status: 'running', output: '正在启动 Vitest 验收沙箱...\n' });
    runProject({ projectKey: project.key, files, signal: controller.signal })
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
          localStorage.setItem(keys.passed, '1');
          message.success(`${project.title} 验收通过！`);
        } else {
          message.error(runResult.failed > 0 ? '还有验收用例未通过' : '验收运行失败');
        }
      })
      .catch((error: Error) => {
        if (controller.signal.aborted) return;
        setResult({ status: 'error', output: `运行错误: ${error.message}`, passed: 0, failed: 1 });
      });
  }, [files, keys.passed, project.key, project.title]);

  const handleCancel = useCallback(() => {
    abortRef.current?.abort();
    setResult({ status: 'idle', output: '已取消本次运行' });
  }, []);

  const handleSubmit = useCallback(() => {
    if (!passed) {
      message.warning('先运行验收并全部通过，再提交项目');
      return;
    }
    if (!user) {
      message.warning('登录后才能把项目提交到作品集');
      return;
    }
    setSubmitting(true);
    submitTestingProject(project.key, files)
      .then((data) => {
        if (data.result) {
          setResult({
            ...data.result,
            status: data.result.success ? 'success' : 'error',
          });
        }
        if (!data.ok) {
          message.error(data.error ?? '项目验收未通过，尚未写入作品集');
          return;
        }
        setSubmitted(true);
        localStorage.setItem(keys.submitted, '1');
        message.success(isFrontendApp ? '项目已通过服务端复验，写入项目作品集' : '项目已通过服务端复验，写入测试出口作品集');
      })
      .catch((error: Error) => {
        message.error(error.message);
      })
      .finally(() => setSubmitting(false));
  }, [files, isFrontendApp, keys.submitted, passed, project.key, user]);

  const handleDownloadReport = useCallback(() => {
    if (!result.report) return;
    const blob = new Blob([reportMarkdown(result.report)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${project.key}-acceptance.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }, [project.key, result.report]);

  const isMarkdown = selectedFile.endsWith('.md');
  const selectedContent = files[selectedFile] ?? '';
  const errorMarkers = result.markers?.filter((marker) => !marker.file || marker.file === selectedFile);

  return (
    <AppLayout>
      <Breadcrumb
        style={{ marginBottom: 16 }}
        items={
          isFrontendApp
            ? [
                { title: <Link to="/">课程中心</Link> },
                { title: <Link to="/testing">前端开发</Link> },
                { title: '前端应用 Capstone' },
              ]
            : [
                { title: <Link to="/">课程中心</Link> },
                { title: <Link to="/testing">Vitest 测试出口</Link> },
                { title: <Link to="/testing/portfolio">测试出口作品集</Link> },
                { title: '测试出口项目' },
              ]
        }
      />

      <section
        style={{
          padding: '26px 28px',
          borderRadius: 12,
          border: '1px solid #e4e7ec',
          background: '#ffffff',
          boxShadow: '0 1px 2px rgba(8, 9, 10, 0.04)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ maxWidth: 760 }}>
            <Tag color="default" icon={passed ? <CheckCircleOutlined /> : undefined}>
              {submitted ? '已进入作品集' : passed ? '验收已通过' : isFrontendApp ? '前端应用 Capstone · 服务端验收' : '测试出口项目 · 服务端验收'}
            </Tag>
            <h1 style={{ margin: '12px 0 8px', fontSize: 32, fontWeight: 590, letterSpacing: '-0.035em', color: '#17181a' }}>
              {project.title}
            </h1>
            <p style={{ margin: 0, color: '#4b5058', lineHeight: 1.75, fontSize: 13 }}>{project.description}</p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/testing')}>
              {isFrontendApp ? '返回前端轨道' : '返回轨道'}
            </Button>
            <Button icon={<SaveOutlined />} onClick={handleSave}>保存</Button>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button>
            <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleRun}>运行验收</Button>
            <Button
              type={submitted ? 'default' : 'primary'}
              icon={<CloudUploadOutlined />}
              loading={submitting}
              onClick={handleSubmit}
              style={{ background: submitted ? undefined : '#5e6ad2', borderColor: submitted ? undefined : '#5e6ad2' }}
            >
              {submitted ? '重新提交复验' : '提交到作品集'}
            </Button>
          </div>
        </div>
      </section>

      <Alert
        style={{ marginTop: 18 }}
        type="info"
        showIcon
        title="验收标准"
        description={`${project.acceptanceSummary} 你自己的测试文件也会一起运行，验收测试不能被覆盖。`}
      />

      <div className="testing-project-grid">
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
                  border: `1px solid ${name === selectedFile ? 'rgba(94,106,210,0.24)' : '#e4e7ec'}`,
                  background: name === selectedFile ? 'rgba(94,106,210,0.09)' : '#fff',
                  color: name === selectedFile ? '#5e6ad2' : '#4b5058',
                  cursor: 'pointer',
                  fontWeight: name === selectedFile ? 510 : 400,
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
                  color: 'var(--line)',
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
              language="typescript"
              errorMarkers={errorMarkers}
              onCancel={handleCancel}
            />
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
            <Text type="secondary">
              {result.status === 'success' ? '验收通过；可以提交到作品集。' : result.status === 'error' ? '查看失败用例与行内标记。' : `修改 ${project.entry} 后点击运行验收。`}
            </Text>
            <Text type="secondary">项目文件保存在本机；提交时服务端重新运行隐藏验收</Text>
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
                  background: criterion.status === 'passed' ? 'var(--brand-tint)' : 'var(--danger-soft)',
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
    </AppLayout>
  );
}

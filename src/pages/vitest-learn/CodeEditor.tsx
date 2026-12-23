/**
 * 基于 Monaco 的代码编辑器
 * 提供：行号、语法高亮、自动补全、括号匹配、主题切换、Ctrl/Cmd+Enter 运行代码（没有代码预览时运行测试）。
 * 结果面板：输出 / 逐用例（可重跑）/ 覆盖率（无源文件时明确显示 N/A）。
 */
import { useRef, useState, useEffect } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import './monacoSetup';
import { Button, Space, message, Progress, Tabs } from 'antd';
import {
  PlayCircleOutlined,
  CopyOutlined,
  CheckCircleOutlined,
  StopOutlined,
  ReloadOutlined,
  ExperimentOutlined,
} from '@ant-design/icons';
import type { TestResult, ErrorMarker } from './types';
import styles from './chapter.module.css';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  onRun: () => void;
  /** 独立运行用户代码（不跑测试）；前端 TDD、Next、Python 与普通 Java 课时提供 */
  onRunCode?: () => void;
  /** 运行按钮文案：普通课时为「运行代码」，测试专项为「运行示例」 */
  runCodeLabel?: string;
  /** 覆盖「输出」页首次打开时的运行提示（如 Next 课时展示页面渲染结果） */
  runHint?: string;
  result: TestResult;
  isReady?: boolean;
  fileName?: string;
  language?: 'typescript' | 'javascript' | 'python' | 'java';
  /** 只读模式（用于 TDD 课时的可见测试预览、变异测试的源文件） */
  readOnly?: boolean;
  /** 失败用例在编辑器中的定位标记 */
  errorMarkers?: ErrorMarker[];
  /** 只重跑某个用例 */
  onRerunTest?: (testName: string) => void;
  /** 取消正在运行的测试 */
  onCancel?: () => void;
}

/**
 * 同一页可能同时挂载多个编辑器（如 TDD 课的可见测试预览）。
 * Monaco 按 path 缓存 model，切换课时会不断新建、旧 model 永不释放；
 * 清理时必须避开仍被其它编辑器使用的 model。
 */
const liveEditors = new Set<any>();

const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  onRun,
  onRunCode,
  runCodeLabel = '运行代码',
  runHint,
  result,
  isReady = true,
  fileName = 'test.ts',
  language = 'typescript',
  readOnly = false,
  errorMarkers,
  onRerunTest,
  onCancel,
}) => {
  const onRunRef = useRef(onRun);
  onRunRef.current = onRun;
  const onRunCodeRef = useRef(onRunCode);
  onRunCodeRef.current = onRunCode;
  const [copied, setCopied] = useState(false);
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  // 工作台是「深色工程壳层 + 浅色阅读画布」，编辑器固定深色，不提供主题切换。
  const monacoTheme = 'testlab-dark';
  const isDark = true;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    message.success('代码已复制');
    setTimeout(() => setCopied(false), 2000);
  };

  // 失败用例行内标记
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    const model = editor.getModel();
    if (!model) return;
    if (!errorMarkers || errorMarkers.length === 0) {
      monaco.editor.setModelMarkers(model, 'vitest', []);
      return;
    }
    monaco.editor.setModelMarkers(
      model,
      'vitest',
      errorMarkers.map((m) => ({
        startLineNumber: m.line,
        startColumn: 1,
        endLineNumber: m.line,
        endColumn: 1000,
        message: m.message,
        severity: monaco.MarkerSeverity.Error,
      })),
    );
  }, [errorMarkers]);

  // Monaco 以 path 为 key 缓存 model：切换课时会不断新建，旧 model 永不释放。
  // 切换时释放上一个 model（撤销历史只丢在已离开的课时上），但跳过同页其它编辑器正在用的 model。
  const previousFileRef = useRef(fileName);
  useEffect(() => {
    const previous = previousFileRef.current;
    previousFileRef.current = fileName;
    if (previous === fileName) return;
    const monaco = monacoRef.current;
    if (!monaco) return;
    const inUse = new Set(
      Array.from(liveEditors)
        .map((editor) => editor?.getModel?.())
        .filter(Boolean),
    );
    const stale = monaco.editor
      .getModels()
      .find((model: any) => model.uri?.path === `/${previous}` || model.uri?.path?.endsWith(`/${previous}`));
    if (stale && !inUse.has(stale) && !stale.isDisposed()) stale.dispose();
  }, [fileName]);

  // 卸载时把自己从活跃列表里摘掉，避免清理逻辑误判 model 仍在使用。
  useEffect(
    () => () => {
      if (editorRef.current) liveEditors.delete(editorRef.current);
    },
    [],
  );

  const getResultClass = () => {
    switch (result.status) {
      case 'success':
        return styles.resultSuccess;
      case 'error':
        return styles.resultError;
      default:
        return '';
    }
  };

  const getResultTitle = () => {
    if (result.kind === 'run') {
      switch (result.status) {
        case 'running':
          return '运行中...';
        case 'success':
          return (
            <>
              <CheckCircleOutlined /> 运行成功
            </>
          );
        case 'error':
          return '运行失败';
        default:
          return '运行结果';
      }
    }
    switch (result.status) {
      case 'running':
        return '运行中...';
      case 'success':
        return (
          <>
            <CheckCircleOutlined /> 测试通过
          </>
        );
      case 'error':
        return '测试失败';
      default:
        return '测试结果';
    }
  };

  const runOutputHint =
    runHint ??
    (language === 'java'
      ? '在代码里写 System.out.println(...)，可以直接打印结果'
      : language === 'python'
        ? '在代码末尾写 print(...)，可以直接打印结果'
        : '在代码末尾写 console.log(...)，可以直接打印结果');
  // 可运行课时在首次打开「输出」页时也应提示「运行代码」，而不是「运行测试」。
  const showRunPlaceholder =
    result.kind === 'run' || (Boolean(onRunCode) && (result.tests?.length ?? 0) === 0);
  const runActionLabel = runCodeLabel;

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    liveEditors.add(editor);
    if (readOnly) return;
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      if (onRunCodeRef.current) onRunCodeRef.current();
      else onRunRef.current();
    });
  };

  const covColor = (v: number | null) =>
    v === null ? '#6b7280' : v >= 80 ? '#10b981' : v >= 60 ? '#d97706' : '#e5484d';
  const pctText = (v: number | null) => (v === null ? 'N/A' : `${Math.round(v)}%`);
  const panelBg = isDark ? '#0b1020' : '#f8fafc';
  const panelBorder = isDark ? '#1f2937' : '#e5e7eb';
  const panelText = isDark ? '#e5e7eb' : '#1f2937';
  const subText = isDark ? '#6b7280' : '#64748b';

  const coverageContent = result.coverage ? (
    <div
      style={{
        padding: '12px 14px',
        background: panelBg,
        borderRadius: 8,
        border: `1px solid ${panelBorder}`,
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 8, color: panelText }}>覆盖率（整体）</div>
      {(['lines', 'branches', 'functions'] as const).map((k) => (
        <div key={k} style={{ marginBottom: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: subText }}>
            <span>{k === 'lines' ? '行' : k === 'branches' ? '分支' : '函数'}</span>
            <span>{pctText(result.coverage!.total[k])}</span>
          </div>
          <Progress
            percent={result.coverage!.total[k] ?? 0}
            showInfo={false}
            size="small"
            strokeColor={covColor(result.coverage!.total[k])}
          />
        </div>
      ))}
      {result.coverage.files.length > 0 && (
        <div style={{ marginTop: 8, color: subText, fontSize: 12, lineHeight: 1.8 }}>
          {result.coverage.files.map((f) => (
            <span key={f.file} style={{ marginRight: 12 }}>
              {f.file}: <span style={{ color: covColor(f.lines) }}>{pctText(f.lines)}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  ) : (
    <div style={{ color: subText, fontSize: 12, padding: '10px 2px', lineHeight: 1.7 }}>
      {language === 'python'
        ? '本课暂未开启覆盖率统计；先关注 pytest 的通过/失败与失败定位。'
        : language === 'java'
          ? '本课暂未开启覆盖率统计；先关注 JUnit 5 的通过/失败与失败定位。'
          : '本课没有独立源文件（被测代码写在测试文件内），因此不展示覆盖率。这是正常的；TDD / 变异测试课时会展示源文件覆盖率。'}
    </div>
  );

  const testsContent = result.tests && result.tests.length > 0 ? (
    <div>
      {result.tests.map((t, i) => (
        <div
          key={`${t.name}-${i}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            padding: '5px 0',
            borderBottom: `1px solid ${panelBorder}`,
            color:
              t.status === 'failed' ? '#e5484d' : t.status === 'passed' ? '#10b981' : '#9ca3af',
            fontSize: 13,
          }}
        >
          <span>
            {t.status === 'passed'
              ? '✓'
              : t.status === 'failed'
                ? '✗'
                : t.status === 'skipped'
                  ? '○'
                  : '·'}{' '}
            {t.name}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <span style={{ color: subText, fontSize: 11 }}>
              {typeof t.duration === 'number' ? `${Math.round(t.duration)}ms` : ''}
            </span>
            {onRerunTest && result.status !== 'running' && (
              <Button
                size="small"
                type="link"
                icon={<ReloadOutlined />}
                style={{ color: '#60a5fa', padding: 0, height: 20 }}
                onClick={() => onRerunTest(t.name)}
              >
                重跑
              </Button>
            )}
          </span>
        </div>
      ))}
    </div>
  ) : (
    <div style={{ color: subText, fontSize: 12, padding: '10px 2px' }}>还没有逐用例结果。</div>
  );

  return (
    <div className={styles.editorContainer}>
      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <span className={styles.fileIcon}>📄</span>
          <span className={styles.toolbarTitle}>{fileName}</span>
          <span className={styles.langTag}>
            {language === 'typescript'
              ? 'TypeScript'
              : language === 'python'
                ? 'Python'
                : language === 'java'
                  ? 'Java'
                  : 'JavaScript'}
          </span>
          {readOnly && <span className={styles.readonlyTag}>只读</span>}
        </div>
        {!readOnly && (
          <Space>
            {onRunCode ? (
              <>
                <Button
                  type="primary"
                  icon={<PlayCircleOutlined />}
                  onClick={onRunCode}
                  loading={result.status === 'running'}
                  disabled={!isReady}
                >
                  {runActionLabel}
                </Button>
                <Button
                  icon={<ExperimentOutlined />}
                  onClick={onRun}
                  loading={result.status === 'running'}
                  disabled={!isReady}
                >
                  运行测试
                </Button>
              </>
            ) : (
              <Button
                type="primary"
                icon={<PlayCircleOutlined />}
                onClick={onRun}
                loading={result.status === 'running'}
                disabled={!isReady}
              >
                运行测试
              </Button>
            )}
            <Button icon={<CopyOutlined />} onClick={handleCopy}>
              {copied ? '已复制' : '复制'}
            </Button>
          </Space>
        )}
      </div>

      {/* Monaco 编辑器 */}
      <div className={styles.monacoWrap}>
        <Editor
          height={readOnly ? '220px' : '360px'}
          language={language}
          theme={monacoTheme}
          value={value}
          path={fileName}
          onChange={(v) => onChange(v ?? '')}
          onMount={handleMount}
          options={{
            readOnly,
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: language === 'python' || language === 'java' ? 4 : 2,
            fontFamily: "'Monaco', 'Menlo', 'Ubuntu Mono', monospace",
            padding: { top: 12, bottom: 12 },
            renderLineHighlight: 'line',
            smoothScrolling: true,
          }}
        />
      </div>

      {/* Result Panel（只读预览不展示结果） */}
      {!readOnly && (
        <div className={`${styles.resultPanel} ${getResultClass()}`}>
          <div className={styles.resultHeader}>
            <span className={styles.resultTitle}>{getResultTitle()}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              {result.kind !== 'run' && result.passed !== undefined && result.failed !== undefined && (
                <span className={styles.resultStats}>
                  <span className={styles.statPassed}>通过 {result.passed}</span>
                  {result.failed > 0 && <span className={styles.statFailed}>失败 {result.failed}</span>}
                </span>
              )}
              {result.status === 'running' && onCancel && (
                <Button
                  size="small"
                  danger
                  icon={<StopOutlined />}
                  onClick={onCancel}
                  style={{ height: 22, fontSize: 11 }}
                >
                  取消
                </Button>
              )}
            </span>
          </div>
          <Tabs
            className={styles.resultTabs}
            size="small"
            defaultActiveKey="output"
            items={[
              {
                key: 'output',
                label: '输出',
                children: (
                  <pre className={styles.resultOutput}>
                    {result.output ||
                      (showRunPlaceholder
                        ? `点击「${runActionLabel}」查看输出；${runOutputHint}。`
                        : '点击「运行测试」查看结果（依赖已预装，无需联网）')}
                  </pre>
                ),
              },
              ...(result.kind === 'run'
                ? []
                : [
                    {
                      key: 'tests',
                      label: `测试验证${result.tests?.length ? ` (${result.tests.length})` : ''}`,
                      children: testsContent,
                    },
                    {
                      key: 'coverage',
                      label: '覆盖率',
                      children: coverageContent,
                    },
                  ]),
            ]}
          />
        </div>
      )}
    </div>
  );
};

export default CodeEditor;

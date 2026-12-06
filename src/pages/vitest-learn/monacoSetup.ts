/**
 * Monaco 本地打包配置（TS/JS + Python/Java 基础高亮，按需裁剪其余语言以减小产物体积）。
 * Python 轨道只需要基础语法高亮，不需要 LSP worker。
 */
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api';
import 'monaco-editor/esm/vs/basic-languages/typescript/typescript.contribution';
import 'monaco-editor/esm/vs/basic-languages/python/python.contribution';
import 'monaco-editor/esm/vs/basic-languages/java/java.contribution';
import 'monaco-editor/esm/vs/language/typescript/monaco.contribution';
import { loader } from '@monaco-editor/react';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';
import { VITEST_GLOBALS_DTS } from './vitestGlobalsDts';

self.MonacoEnvironment = {
  getWorker(_workerId, label) {
    if (label === 'typescript' || label === 'javascript') return new tsWorker();
    return new editorWorker();
  },
};

// 兜底：monaco TS worker 在模型被异步回收/切换时偶尔会抛
// "Could not find source file: 'inmemory://...'"，
// 这是 monaco-editor 已知的 race condition（HMR / 课时切换时尤为常见），
// 不影响编辑器功能，吞掉就行。
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    const reason: any = event.reason;
    if (
      reason &&
      typeof reason.message === 'string' &&
      reason.message.startsWith("Could not find source file: 'inmemory://")
    ) {
      event.preventDefault();
    }
  });
}

loader.config({ monaco });

// 自定义主题：在 Monaco 默认语法色之外，把标识符与括号也区分开，
// 避免 Java / Python 代码里大片变量名与类型名都显示成同一种白色。
monaco.editor.defineTheme('testlab-dark', {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'keyword', foreground: '569CD6', fontStyle: 'bold' },
    { token: 'identifier', foreground: '9CDCFE' },
    { token: 'type', foreground: '4EC9B0' },
    { token: 'type.identifier', foreground: '4EC9B0' },
    { token: 'annotation', foreground: 'DCDCAA' },
    { token: 'string', foreground: 'CE9178' },
    { token: 'number', foreground: 'B5CEA8' },
    { token: 'comment', foreground: '6A9955', fontStyle: 'italic' },
    { token: 'delimiter', foreground: 'D4D4D4' },
    { token: 'delimiter.bracket', foreground: 'FFD700' },
  ],
  colors: {},
});

monaco.editor.defineTheme('testlab-light', {
  base: 'vs',
  inherit: true,
  rules: [
    { token: 'keyword', foreground: '6D28D9', fontStyle: 'bold' },
    { token: 'identifier', foreground: '0F766E' },
    { token: 'type', foreground: 'B45309' },
    { token: 'type.identifier', foreground: 'B45309' },
    { token: 'annotation', foreground: 'C2410C' },
    { token: 'string', foreground: 'B91C1C' },
    { token: 'number', foreground: '9A3412' },
    { token: 'comment', foreground: '6B7280', fontStyle: 'italic' },
    { token: 'delimiter', foreground: '334155' },
    { token: 'delimiter.bracket', foreground: '92400E' },
  ],
  colors: {},
});

// === 让 Monaco 认识 vitest 全局与课程里常用的模块，避免编辑器爆红 ===
monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
  target: monaco.languages.typescript.ScriptTarget.ESNext,
  module: monaco.languages.typescript.ModuleKind.ESNext,
  moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
  strict: true,
  skipLibCheck: true,
  esModuleInterop: true,
  allowSyntheticDefaultImports: true,
  jsx: monaco.languages.typescript.JsxEmit.ReactJSX,
  lib: ['esnext', 'dom'],
  noEmit: true,
  allowJs: true,
  resolveJsonModule: true,
});
monaco.languages.typescript.typescriptDefaults.addExtraLib(
  VITEST_GLOBALS_DTS,
  'inmemory://model/vitest-globals.d.ts',
);
// React/jsx 章节也用相同声明
monaco.languages.typescript.javascriptDefaults.addExtraLib(
  VITEST_GLOBALS_DTS,
  'inmemory://model/vitest-globals.d.ts',
);

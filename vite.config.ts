// 必须放在所有服务端 handler import 之前：不少模块在顶层读 process.env。
import './server/envBootstrap';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handleLessonSolution } from './vitestServerRunner';
import { handleRunLesson } from './server/runner';
import { handleRunProject } from './server/projects';
import { handleProjectPreview } from './server/projects/preview';
import { handleAiHint } from './aiTutor';
import { handleRunMutation } from './mutationEngine';
import { handleReview } from './reviewEngine';
import { handleProgressSync, handleUserGamification, handleUserProgress } from './progressStore';
import { handleAuth } from './auth';
import { handleAnalytics, handleAdminMetrics } from './server/analytics';
import { handleExam, handleMyExamResult } from './exam';
import { handleCommunity } from './communityStore';
import { handleMyAudit } from './audit';
import { handleMyCertificate, handleMyCompletionCertificate } from './certificate';
import { handleTestingPortfolio } from './server/testingPortfolio';
import { handleTestingCertificate } from './server/testingCertificate';
import { handleJavaProject } from './server/projects/javaProjectStore';
import { handlePythonProject } from './server/projects/pythonProjectStore';
import { handleJavaProjectPreview } from './server/projects/javaPreview';
import { handleJavaProjectCertificate } from './server/javaProjectCertificate';
import { handlePythonProjectCertificate } from './server/pythonProjectCertificate';
import { handleAdminProjectReviews, handleMyProjectReviews } from './server/projectReviews';

interface MiddlewareHost {
  middlewares: {
    use: (path: string, fn: (req: any, res: any, next: any) => void) => void;
  };
}

type RouteHandler = (req: any, res: any) => Promise<void>;

/**
 * 所有 API 路由只在这里注册一次，dev 与 preview 共用。
 * 之前两段 configureServer / configurePreviewServer 各抄 30 条，新增接口很容易只加一半。
 */
const API_ROUTES: Array<[string, RouteHandler]> = [
  ['/api/run', handleRunLesson],
  ['/api/project-run', handleRunProject],
  ['/api/project-preview', handleProjectPreview],
  ['/api/lesson-solution', handleLessonSolution],
  ['/api/ai-hint', handleAiHint],
  ['/api/run-mutation', handleRunMutation],
  ['/api/review', handleReview],
  ['/api/progress', handleProgressSync],
  ['/api/auth', handleAuth],
  ['/api/analytics', handleAnalytics],
  ['/api/admin/metrics', handleAdminMetrics],
  ['/api/admin/project-reviews', handleAdminProjectReviews],
  ['/api/me/project-reviews', handleMyProjectReviews],
  ['/api/me/progress', handleUserProgress],
  ['/api/me/gamification', handleUserGamification],
  ['/api/me/exam-result', handleMyExamResult],
  ['/api/me/audit', handleMyAudit],
  ['/api/me/certificate', handleMyCertificate],
  ['/api/me/completion-certificate', handleMyCompletionCertificate],
  ['/api/me/testing-certificate', handleTestingCertificate],
  ['/api/testing/portfolio', handleTestingPortfolio],
  ['/api/java-capstone', handleJavaProject],
  ['/api/java-project-preview', handleJavaProjectPreview],
  ['/api/me/java-capstone-certificate', handleJavaProjectCertificate],
  ['/api/python-capstone', handlePythonProject],
  ['/api/me/python-capstone-certificate', handlePythonProjectCertificate],
  ['/api/exam', handleExam],
  ['/api/community', handleCommunity],
];

function registerApiRoutes(server: MiddlewareHost) {
  for (const [path, handler] of API_ROUTES) {
    server.middlewares.use(path, (req, res, next) => {
      Promise.resolve()
        .then(() => handler(req, res))
        .catch(next);
    });
  }
}

/** 把“服务端跑真实 Vitest”的接口挂到 dev/preview 服务器 */
function vitestRunnerMiddleware() {
  return {
    name: 'vitest-runner-middleware',
    configureServer(server: MiddlewareHost) {
      registerApiRoutes(server);
    },
    configurePreviewServer(server: MiddlewareHost) {
      registerApiRoutes(server);
    },
  };
}

export default defineConfig(({ mode }) => {
  // 把 .env 里的服务端变量注入进程（不会通过 import.meta.env 暴露给前端）。
  // envBootstrap 已在文件顶部注入 .env / .env.local；这里补 .env.[mode] 等 Vite 专属文件。
  // 之前是手写白名单，MAX_RUNS_PER_USER / MAX_PREVIEWS / TRUST_PROXY 这类运维参数
  // 写在 .env 里不生效；现在除 VITE_ 前缀外全部注入，且已存在的值优先。
  const env = loadEnv(mode, process.cwd(), '');
  for (const [key, value] of Object.entries(env)) {
    if (key.startsWith('VITE_')) continue;
    if (process.env[key] === undefined) process.env[key] = value;
  }

  return {
    plugins: [react(), vitestRunnerMiddleware()],
    build: {
      chunkSizeWarningLimit: 2500,
      rollupOptions: {
        output: {
          manualChunks: {
            monaco: ['monaco-editor', '@monaco-editor/react'],
            antd: ['antd', '@ant-design/icons'],
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@root': fileURLToPath(new URL('./', import.meta.url)),
      },
    },
    server: {
      port: 8000,
      // 运行器在 .vitest-runs 下写 tsconfig/.next 等临时文件，不能让 Vite 误判为项目配置变更而整页刷新。
      watch: {
        ignored: ['**/.vitest-runs/**'],
      },
      // Monaco worker 需要页面处于跨域隔离状态（SharedArrayBuffer）
      headers: {
        'Cross-Origin-Embedder-Policy': 'require-corp',
        'Cross-Origin-Opener-Policy': 'same-origin',
      },
    },
    preview: {
      allowedHosts: ['vitest-playground.zhangzhengyang.com'],
      headers: {
        'Cross-Origin-Embedder-Policy': 'require-corp',
        'Cross-Origin-Opener-Policy': 'same-origin',
      },
    },
  };
});
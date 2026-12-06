import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handleLessonSolution, handleRunVitest } from './vitestServerRunner';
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

/** 把“服务端跑真实 Vitest”的接口挂到 dev/preview 服务器 */
function vitestRunnerMiddleware() {
  return {
    name: 'vitest-runner-middleware',
    configureServer(server: { middlewares: { use: (p: string, fn: (req: any, res: any, next: any) => void) => void } }) {
      server.middlewares.use('/api/run-vitest', (req, res, next) => {
        handleRunVitest(req, res).catch(next);
      });
      server.middlewares.use('/api/run', (req, res, next) => {
        handleRunLesson(req, res).catch(next);
      });
      server.middlewares.use('/api/project-run', (req, res, next) => {
        handleRunProject(req, res).catch(next);
      });
      server.middlewares.use('/api/project-preview', (req, res, next) => {
        handleProjectPreview(req, res).catch(next);
      });
      server.middlewares.use('/api/lesson-solution', (req, res, next) => {
        handleLessonSolution(req, res).catch(next);
      });
      server.middlewares.use('/api/ai-hint', (req, res, next) => {
        handleAiHint(req, res).catch(next);
      });
      server.middlewares.use('/api/run-mutation', (req, res, next) => {
        handleRunMutation(req, res).catch(next);
      });
      server.middlewares.use('/api/review', (req, res, next) => {
        handleReview(req, res).catch(next);
      });
      server.middlewares.use('/api/progress', (req, res, next) => {
        handleProgressSync(req, res).catch(next);
      });
      server.middlewares.use('/api/auth', (req, res, next) => {
        handleAuth(req, res).catch(next);
      });
      server.middlewares.use('/api/analytics', (req, res, next) => {
        handleAnalytics(req, res).catch(next);
      });
      server.middlewares.use('/api/admin/metrics', (req, res, next) => {
        handleAdminMetrics(req, res).catch(next);
      });
      server.middlewares.use('/api/admin/project-reviews', (req, res, next) => {
        handleAdminProjectReviews(req, res).catch(next);
      });
      server.middlewares.use('/api/me/project-reviews', (req, res, next) => {
        handleMyProjectReviews(req, res).catch(next);
      });
      server.middlewares.use('/api/me/progress', (req, res, next) => {
        handleUserProgress(req, res).catch(next);
      });
      server.middlewares.use('/api/me/gamification', (req, res, next) => {
        handleUserGamification(req, res).catch(next);
      });
      server.middlewares.use('/api/me/exam-result', (req, res, next) => {
        handleMyExamResult(req, res).catch(next);
      });
      server.middlewares.use('/api/me/audit', (req, res, next) => {
        handleMyAudit(req, res).catch(next);
      });
      server.middlewares.use('/api/me/certificate', (req, res, next) => {
        handleMyCertificate(req, res).catch(next);
      });
      server.middlewares.use('/api/me/completion-certificate', (req, res, next) => {
        handleMyCompletionCertificate(req, res).catch(next);
      });
      server.middlewares.use('/api/me/testing-certificate', (req, res, next) => {
        handleTestingCertificate(req, res).catch(next);
      });
      server.middlewares.use('/api/testing/portfolio', (req, res, next) => {
        handleTestingPortfolio(req, res).catch(next);
      });
      server.middlewares.use('/api/java-capstone', (req, res, next) => {
        handleJavaProject(req, res).catch(next);
      });
      server.middlewares.use('/api/java-project-preview', (req, res, next) => {
        handleJavaProjectPreview(req, res).catch(next);
      });
      server.middlewares.use('/api/me/java-capstone-certificate', (req, res, next) => {
        handleJavaProjectCertificate(req, res).catch(next);
      });
      server.middlewares.use('/api/python-capstone', (req, res, next) => {
        handlePythonProject(req, res).catch(next);
      });
      server.middlewares.use('/api/me/python-capstone-certificate', (req, res, next) => {
        handlePythonProjectCertificate(req, res).catch(next);
      });
      server.middlewares.use('/api/exam', (req, res, next) => {
        handleExam(req, res).catch(next);
      });
      server.middlewares.use('/api/community', (req, res, next) => {
        handleCommunity(req, res).catch(next);
      });
    },
    configurePreviewServer(server: { middlewares: { use: (p: string, fn: (req: any, res: any, next: any) => void) => void } }) {
      server.middlewares.use('/api/run-vitest', (req, res, next) => {
        handleRunVitest(req, res).catch(next);
      });
      server.middlewares.use('/api/run', (req, res, next) => {
        handleRunLesson(req, res).catch(next);
      });
      server.middlewares.use('/api/project-run', (req, res, next) => {
        handleRunProject(req, res).catch(next);
      });
      server.middlewares.use('/api/project-preview', (req, res, next) => {
        handleProjectPreview(req, res).catch(next);
      });
      server.middlewares.use('/api/lesson-solution', (req, res, next) => {
        handleLessonSolution(req, res).catch(next);
      });
      server.middlewares.use('/api/ai-hint', (req, res, next) => {
        handleAiHint(req, res).catch(next);
      });
      server.middlewares.use('/api/run-mutation', (req, res, next) => {
        handleRunMutation(req, res).catch(next);
      });
      server.middlewares.use('/api/review', (req, res, next) => {
        handleReview(req, res).catch(next);
      });
      server.middlewares.use('/api/progress', (req, res, next) => {
        handleProgressSync(req, res).catch(next);
      });
      server.middlewares.use('/api/auth', (req, res, next) => {
        handleAuth(req, res).catch(next);
      });
      server.middlewares.use('/api/analytics', (req, res, next) => {
        handleAnalytics(req, res).catch(next);
      });
      server.middlewares.use('/api/admin/metrics', (req, res, next) => {
        handleAdminMetrics(req, res).catch(next);
      });
      server.middlewares.use('/api/admin/project-reviews', (req, res, next) => {
        handleAdminProjectReviews(req, res).catch(next);
      });
      server.middlewares.use('/api/me/project-reviews', (req, res, next) => {
        handleMyProjectReviews(req, res).catch(next);
      });
      server.middlewares.use('/api/me/progress', (req, res, next) => {
        handleUserProgress(req, res).catch(next);
      });
      server.middlewares.use('/api/me/gamification', (req, res, next) => {
        handleUserGamification(req, res).catch(next);
      });
      server.middlewares.use('/api/me/exam-result', (req, res, next) => {
        handleMyExamResult(req, res).catch(next);
      });
      server.middlewares.use('/api/me/audit', (req, res, next) => {
        handleMyAudit(req, res).catch(next);
      });
      server.middlewares.use('/api/me/certificate', (req, res, next) => {
        handleMyCertificate(req, res).catch(next);
      });
      server.middlewares.use('/api/me/completion-certificate', (req, res, next) => {
        handleMyCompletionCertificate(req, res).catch(next);
      });
      server.middlewares.use('/api/me/testing-certificate', (req, res, next) => {
        handleTestingCertificate(req, res).catch(next);
      });
      server.middlewares.use('/api/testing/portfolio', (req, res, next) => {
        handleTestingPortfolio(req, res).catch(next);
      });
      server.middlewares.use('/api/java-capstone', (req, res, next) => {
        handleJavaProject(req, res).catch(next);
      });
      server.middlewares.use('/api/java-project-preview', (req, res, next) => {
        handleJavaProjectPreview(req, res).catch(next);
      });
      server.middlewares.use('/api/me/java-capstone-certificate', (req, res, next) => {
        handleJavaProjectCertificate(req, res).catch(next);
      });
      server.middlewares.use('/api/python-capstone', (req, res, next) => {
        handlePythonProject(req, res).catch(next);
      });
      server.middlewares.use('/api/me/python-capstone-certificate', (req, res, next) => {
        handlePythonProjectCertificate(req, res).catch(next);
      });
      server.middlewares.use('/api/exam', (req, res, next) => {
        handleExam(req, res).catch(next);
      });
      server.middlewares.use('/api/community', (req, res, next) => {
        handleCommunity(req, res).catch(next);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // 把 AI 相关环境变量注入服务端进程（不会通过 import.meta.env 暴露给前端）
  const env = loadEnv(mode, process.cwd(), '');
  for (const key of [
    'AI_API_KEY',
    'AI_API_URL',
    'AI_MODEL',
    'OPENAI_API_KEY',
    'AUTH_SECRET',
    'COOKIE_SECURE',
    'COMMUNITY_ADMIN_EMAILS',
    'PROJECT_DB_ADMIN_URL',
    'PROJECT_DB_CONTAINER',
    'PROJECT_DB_ADMIN_USER',
    'PROJECT_DB_ADMIN_DATABASE',
    'PROJECT_DB_ADMIN_PASSWORD',
    'PROJECT_DB_RUNNER_HOST',
    'PROJECT_DB_RUNNER_PORT',
    'PROJECT_DB_NETWORK',
    'PROJECT_PREVIEW_NETWORK',
    'PROJECT_DB_SECRET',
  ]) {
    if (env[key] && !process.env[key]) process.env[key] = env[key];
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
    // WebContainer 需要页面处于跨域隔离状态（SharedArrayBuffer）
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

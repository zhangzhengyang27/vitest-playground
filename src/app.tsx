import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { Spin } from 'antd';
import Welcome from './pages/vitest-learn';
import { AuthProvider } from './pages/vitest-learn/auth';

/**
 * 首页保持同步加载（只依赖轻量目录数据 catalogData）；
 * 其余页面按路由懒加载，避免把 40 多个页面和 478KB 课程全文塞进首屏 chunk。
 */
const Chapter = lazy(() => import('./pages/vitest-learn/chapter'));
const ProgressPage = lazy(() => import('./pages/vitest-learn/progressPage'));
const CertificatePage = lazy(() => import('./pages/vitest-learn/CertificatePage'));
const CompletionCertificatePage = lazy(() => import('./pages/vitest-learn/CompletionCertificatePage'));
const CommunityPage = lazy(() => import('./pages/vitest-learn/CommunityPage'));
const ExamPage = lazy(() => import('./pages/vitest-learn/ExamPage'));
const VisualLabPage = lazy(() => import('./pages/vitest-learn/VisualLabPage'));
const AccountPage = lazy(() => import('./pages/vitest-learn/AccountPage'));
const TrackLandingPage = lazy(() => import('./pages/vitest-learn/TrackLandingPage'));
const FoundationPage = lazy(() => import('./pages/vitest-learn/FoundationPage'));
const PythonLessonPage = lazy(() => import('./pages/vitest-learn/PythonLessonPage'));
const JavaLessonPage = lazy(() => import('./pages/vitest-learn/JavaLessonPage'));
const JavaProjectPage = lazy(() => import('./pages/vitest-learn/JavaProjectPage'));
const JavaProjectCertificatePage = lazy(() => import('./pages/vitest-learn/JavaProjectCertificatePage'));
const PythonProjectPage = lazy(() => import('./pages/vitest-learn/PythonProjectPage'));
const PythonProjectsPage = lazy(() => import('./pages/vitest-learn/PythonProjectsPage'));
const PythonMiniProjectPage = lazy(() => import('./pages/vitest-learn/PythonMiniProjectPage'));
const PythonProjectCertificatePage = lazy(() => import('./pages/vitest-learn/PythonProjectCertificatePage'));
const PortfolioPage = lazy(() => import('./pages/vitest-learn/PortfolioPage'));
const InterviewPage = lazy(() => import('./pages/vitest-learn/InterviewPage'));
const AdminMetricsPage = lazy(() => import('./pages/vitest-learn/AdminMetricsPage'));
const AdminReviewsPage = lazy(() => import('./pages/vitest-learn/AdminReviewsPage'));
const TestingProjectPage = lazy(() => import('./pages/vitest-learn/TestingProjectPage'));
const TestingPortfolioPage = lazy(() => import('./pages/vitest-learn/TestingPortfolioPage'));
const TestingCertificatePage = lazy(() => import('./pages/vitest-learn/TestingCertificatePage'));
const TestingPathPage = lazy(() => import('./pages/vitest-learn/TestingPathPage'));
const AboutPage = lazy(() => import('./pages/vitest-learn/LegalPage').then((m) => ({ default: m.AboutPage })));
const PrivacyPage = lazy(() => import('./pages/vitest-learn/LegalPage').then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import('./pages/vitest-learn/LegalPage').then((m) => ({ default: m.TermsPage })));

const router = createBrowserRouter([
  {
    path: '/',
    element: <Welcome />,
  },
  {
    path: '/testing',
    element: <TrackLandingPage trackKey="vitest" />,
  },
  {
    path: '/foundation',
    element: <FoundationPage />,
  },
  {
    path: '/testing/path',
    element: <TestingPathPage />,
  },
  {
    path: '/testing/project',
    element: <TestingProjectPage />,
  },
  {
    path: '/testing/portfolio',
    element: <TestingPortfolioPage />,
  },
  {
    path: '/testing/certificate',
    element: <TestingCertificatePage />,
  },
  {
    path: '/testing/project/:projectKey',
    element: <TestingProjectPage />,
  },
  {
    path: '/frontend/project',
    element: <Navigate to="/frontend/project/frontend-app-capstone" replace />,
  },
  {
    path: '/frontend/project/:projectKey',
    element: <TestingProjectPage defaultProjectKey="frontend-app-capstone" />,
  },
  {
    path: '/python',
    element: <TrackLandingPage trackKey="python" />,
  },
  {
    path: '/python/project',
    element: <PythonProjectPage />,
  },
  {
    path: '/python/projects',
    element: <PythonProjectsPage />,
  },
  {
    path: '/python/project/certificate',
    element: <PythonProjectCertificatePage />,
  },
  {
    path: '/python/project/:projectKey',
    element: <PythonMiniProjectPage />,
  },
  {
    path: '/python/:chapterKey',
    element: <PythonLessonPage />,
  },
  {
    path: '/python/:chapterKey/:lessonKey',
    element: <PythonLessonPage />,
  },
  {
    path: '/java',
    element: <TrackLandingPage trackKey="java" />,
  },
  {
    path: '/java/project',
    element: <JavaProjectPage />,
  },
  {
    path: '/java/project/certificate',
    element: <JavaProjectCertificatePage />,
  },
  {
    path: '/java/:chapterKey',
    element: <JavaLessonPage />,
  },
  {
    path: '/java/:chapterKey/:lessonKey',
    element: <JavaLessonPage />,
  },
  {
    path: '/vitest-learn/:chapterKey',
    element: <Chapter />,
  },
  {
    path: '/vitest-learn/:chapterKey/:lessonKey',
    element: <Chapter />,
  },
  {
    path: '/progress',
    element: <ProgressPage />,
  },
  {
    path: '/portfolio',
    element: <PortfolioPage />,
  },
  {
    path: '/interview',
    element: <InterviewPage />,
  },
  {
    path: '/admin/metrics',
    element: <AdminMetricsPage />,
  },
  {
    path: '/admin/reviews',
    element: <AdminReviewsPage />,
  },
  {
    path: '/certificate',
    element: <CertificatePage />,
  },
  {
    path: '/completion-certificate',
    element: <CompletionCertificatePage />,
  },
  {
    path: '/community',
    element: <CommunityPage />,
  },
  {
    path: '/exam',
    element: <ExamPage />,
  },
  {
    path: '/visual-lab',
    element: <VisualLabPage />,
  },
  {
    path: '/account',
    element: <AccountPage />,
  },
  {
    path: '/privacy',
    element: <PrivacyPage />,
  },
  {
    path: '/terms',
    element: <TermsPage />,
  },
  {
    path: '/about',
    element: <AboutPage />,
  },
  {
    path: '*',
    element: <Welcome />,
  },
]);

export default function App() {
  return (
    <AuthProvider>
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '60vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Spin size="large" />
          </div>
        }
      >
        <RouterProvider router={router} />
      </Suspense>
    </AuthProvider>
  );
}
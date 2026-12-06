import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import Welcome from './pages/vitest-learn';
import Chapter from './pages/vitest-learn/chapter';
import ProgressPage from './pages/vitest-learn/progressPage';
import CertificatePage from './pages/vitest-learn/CertificatePage';
import CompletionCertificatePage from './pages/vitest-learn/CompletionCertificatePage';
import CommunityPage from './pages/vitest-learn/CommunityPage';
import ExamPage from './pages/vitest-learn/ExamPage';
import VisualLabPage from './pages/vitest-learn/VisualLabPage';
import AccountPage from './pages/vitest-learn/AccountPage';
import TrackLandingPage from './pages/vitest-learn/TrackLandingPage';
import FoundationPage from './pages/vitest-learn/FoundationPage';
import PythonLessonPage from './pages/vitest-learn/PythonLessonPage';
import JavaLessonPage from './pages/vitest-learn/JavaLessonPage';
import JavaProjectPage from './pages/vitest-learn/JavaProjectPage';
import JavaProjectCertificatePage from './pages/vitest-learn/JavaProjectCertificatePage';
import PythonProjectPage from './pages/vitest-learn/PythonProjectPage';
import PythonProjectsPage from './pages/vitest-learn/PythonProjectsPage';
import PythonMiniProjectPage from './pages/vitest-learn/PythonMiniProjectPage';
import PythonProjectCertificatePage from './pages/vitest-learn/PythonProjectCertificatePage';
import PortfolioPage from './pages/vitest-learn/PortfolioPage';
import InterviewPage from './pages/vitest-learn/InterviewPage';
import AdminMetricsPage from './pages/vitest-learn/AdminMetricsPage';
import AdminReviewsPage from './pages/vitest-learn/AdminReviewsPage';
import TestingProjectPage from './pages/vitest-learn/TestingProjectPage';
import TestingPortfolioPage from './pages/vitest-learn/TestingPortfolioPage';
import TestingCertificatePage from './pages/vitest-learn/TestingCertificatePage';
import TestingPathPage from './pages/vitest-learn/TestingPathPage';
import { AboutPage, PrivacyPage, TermsPage } from './pages/vitest-learn/LegalPage';
import { ThemeProvider } from './theme';
import { AuthProvider } from './pages/vitest-learn/auth';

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
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ThemeProvider>
  );
}

import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Welcome from './pages/vitest-learn';
import Chapter from './pages/vitest-learn/chapter';
import ProgressPage from './pages/vitest-learn/progressPage';
import CertificatePage from './pages/vitest-learn/CertificatePage';
import CommunityPage from './pages/vitest-learn/CommunityPage';
import ExamPage from './pages/vitest-learn/ExamPage';
import VisualLabPage from './pages/vitest-learn/VisualLabPage';
import AccountPage from './pages/vitest-learn/AccountPage';
import TrackLandingPage from './pages/vitest-learn/TrackLandingPage';
import PythonLessonPage from './pages/vitest-learn/PythonLessonPage';
import PythonProjectPage from './pages/vitest-learn/PythonProjectPage';
import TestingProjectPage from './pages/vitest-learn/TestingProjectPage';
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
    path: '/testing/project',
    element: <TestingProjectPage />,
  },
  {
    path: '/testing/project/:projectKey',
    element: <TestingProjectPage />,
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
    path: '/certificate',
    element: <CertificatePage />,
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

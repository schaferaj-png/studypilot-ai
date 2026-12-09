// AppLayout.tsx — the app's frame: navigation on the side, the current page in the middle.
import { useEffect } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router';
import type { PageId } from '../types';
import { useStudyData } from '../lib/useStudyData';
import { pathFor } from '../lib/pages';
import { Sidebar, TabBar } from '../components/Navigation';
import { useToast } from '../components/Toast';
import { Dashboard } from './Dashboard';
import { ComingSoon } from './ComingSoon';
import { NotFound } from './NotFound';

export function AppLayout() {
  const store = useStudyData();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const go = (id: PageId) => navigate(pathFor(id));

  // Jump back to the top whenever you open a different page.
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="app">
      <Sidebar status={store.status} isSample={store.data.isSample}
        onReset={() => { store.resetToSample(); toast.notify('Sample data restored'); }} />
      <main>
        <Routes>
          <Route index element={<Dashboard store={store} notify={toast.notify} go={go} />} />
          <Route path="subjects" element={<ComingSoon page="subjects" store={store} />} />
          <Route path="flashcards" element={<ComingSoon page="flashcards" store={store} />} />
          <Route path="quizzes" element={<ComingSoon page="quizzes" store={store} />} />
          <Route path="planner" element={<ComingSoon page="planner" store={store} />} />
          <Route path="*" element={<NotFound inApp />} />
        </Routes>
      </main>
      <TabBar />
      {toast.view}
    </div>
  );
}

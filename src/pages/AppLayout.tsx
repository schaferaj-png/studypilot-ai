// AppLayout.tsx — the app's frame: navigation on the side, the current page in the middle.
import { useEffect } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router';
import type { PageId } from '../types';
import { useStudyData } from '../lib/useStudyData';
import { useAuth } from '../lib/auth';
import { pathFor } from '../lib/pages';
import { Sidebar, TabBar } from '../components/Navigation';
import { useToast } from '../components/Toast';
import { Dashboard } from './Dashboard';
import { NotFound } from './NotFound';
import { Welcome } from '../components/Welcome';
import { Subjects } from './Subjects';
import { Decks } from './Decks';
import { DeckEditor } from './DeckEditor';
import { StudyMode } from './StudyMode';
import { Quizzes } from './Quizzes';
import { QuizRun } from './QuizRun';
import { Planner } from './Planner';
import { SubjectDetail } from './SubjectDetail';

export function AppLayout() {
  const { user, signOut } = useAuth();
  const { pathname } = useLocation();
  // RequireAuth makes sure we only get here when logged in, so user is always set.
  const store = useStudyData(user!.id);
  const empty = store.status !== 'loading' && store.status !== 'load-error' && store.data.subjects.length === 0 && !pathname.startsWith('/app/subjects');
  const toast = useToast();
  const navigate = useNavigate();
  const go = (id: PageId) => navigate(pathFor(id));

  // Jump back to the top whenever you open a different page.
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="app">
      <Sidebar status={store.status} onRetry={store.retry}
        email={user!.email ?? ''} onSignOut={async () => { await signOut(); navigate('/'); }} />
      <main>
        {store.status === 'loading' && <p className="empty">Loading your study data…</p>}
        {store.status === 'load-error' && (
          <div className="card mb">
            <h2>We couldn't load your data</h2>
            <p className="muted">Check your internet connection and try again.</p>
            <button className="btn primary" onClick={store.reload}>Try again</button>
          </div>
        )}
        {store.status === 'error' && <p className="storage-note bad">Some changes aren't saved yet. <button className="btn sm" onClick={store.retry}>Retry now</button></p>}
        {empty && <Welcome store={store} userId={user!.id} notify={toast.notify} />}
        {(store.status !== 'loading' && store.status !== 'load-error') && <Routes>
          <Route index element={<Dashboard store={store} notify={toast.notify} go={go} />} />
          <Route path="subjects" element={<Subjects store={store} notify={toast.notify} />} />
          <Route path="subjects/:subjectId" element={<SubjectDetail store={store} notify={toast.notify} />} />
          <Route path="flashcards" element={<Decks store={store} notify={toast.notify} />} />
          <Route path="flashcards/:deckId" element={<DeckEditor store={store} notify={toast.notify} />} />
          <Route path="flashcards/:deckId/study" element={<StudyMode store={store} />} />
          <Route path="quizzes" element={<Quizzes store={store} notify={toast.notify} />} />
          <Route path="quizzes/:deckId" element={<QuizRun store={store} />} />
          <Route path="planner" element={<Planner store={store} notify={toast.notify} />} />
          <Route path="*" element={<NotFound inApp />} />
        </Routes>}
      </main>
      <TabBar />
      {toast.view}
    </div>
  );
}

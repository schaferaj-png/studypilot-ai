// AppLayout.tsx — the app's frame: navigation on the side, the current page in the middle.
// Pages are loaded only when you open them ("lazy" loading), so the app starts faster.
import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router';
import type { PageId } from '../types';
import { useStudyData } from '../lib/useStudyData';
import { useAuth } from '../lib/auth';
import { FocusProvider } from '../lib/focus';
import { ProProvider, usePro } from '../lib/pro';
import { applyAccent, getAccent } from '../lib/theme';
import { pathFor } from '../lib/pages';
import { Sidebar, TabBar } from '../components/Navigation';
import { useToast } from '../components/Toast';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { Welcome } from '../components/Welcome';
import { SearchPalette, useSearchShortcut } from '../components/search/SearchPalette';
import { Dashboard } from './Dashboard';
import { NotFound } from './NotFound';

const Subjects = lazy(() => import('./Subjects').then((m) => ({ default: m.Subjects })));
const SubjectDetail = lazy(() => import('./SubjectDetail').then((m) => ({ default: m.SubjectDetail })));
const Decks = lazy(() => import('./Decks').then((m) => ({ default: m.Decks })));
const DeckEditor = lazy(() => import('./DeckEditor').then((m) => ({ default: m.DeckEditor })));
const StudyMode = lazy(() => import('./StudyMode').then((m) => ({ default: m.StudyMode })));
const Quizzes = lazy(() => import('./Quizzes').then((m) => ({ default: m.Quizzes })));
const QuizRun = lazy(() => import('./QuizRun').then((m) => ({ default: m.QuizRun })));
const Planner = lazy(() => import('./Planner').then((m) => ({ default: m.Planner })));
const Focus = lazy(() => import('./Focus').then((m) => ({ default: m.Focus })));
const Progress = lazy(() => import('./Progress').then((m) => ({ default: m.Progress })));
const Pro = lazy(() => import('./Pro').then((m) => ({ default: m.Pro })));
const PrintDeck = lazy(() => import('./PrintDeck').then((m) => ({ default: m.PrintDeck })));
const Review = lazy(() => import('./Review').then((m) => ({ default: m.Review })));
const Settings = lazy(() => import('./Settings').then((m) => ({ default: m.Settings })));

export function AppLayout() {
  return <ProProvider><AppFrame /></ProProvider>;
}

/** Extra accent colors are a Pro extra: fall back to blue if Pro isn't active. */
function AccentGuard() {
  const { isPro, loading } = usePro();
  useEffect(() => { if (!loading) applyAccent(isPro ? getAccent() : 'blue'); }, [isPro, loading]);
  return null;
}

function AppFrame() {
  const { user, signOut } = useAuth();
  const { pathname } = useLocation();
  // RequireAuth makes sure we only get here when logged in, so user is always set.
  const store = useStudyData(user!.id);
  const ready = store.status !== 'loading' && store.status !== 'load-error';
  const empty = ready && store.data.subjects.length === 0 && !/^\/app\/(subjects|settings|pro)/.test(pathname);
  const toast = useToast();
  const navigate = useNavigate();
  const go = (id: PageId) => navigate(pathFor(id));
  const n = toast.notify;
  const [searchOpen, setSearchOpen] = useState(false);
  useSearchShortcut(setSearchOpen);
  // Close the search whenever the page changes.
  useEffect(() => { setSearchOpen(false); }, [pathname]);

  // Jump back to the top whenever you open a different page.
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <FocusProvider store={store} userId={user!.id}>
      <div className="app">
        <Sidebar status={store.status} onRetry={store.retry}
          email={user!.email ?? ''} onSignOut={async () => { await signOut(); navigate('/'); }} onSearch={() => setSearchOpen(true)} />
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
          {empty && <Welcome store={store} userId={user!.id} notify={n} />}
          {ready && (
            <ErrorBoundary key={pathname}>
              <Suspense fallback={<p className="empty">Loading…</p>}>
                <Routes>
                  <Route index element={<Dashboard store={store} notify={n} go={go} />} />
                  <Route path="subjects" element={<Subjects store={store} notify={n} />} />
                  <Route path="subjects/:subjectId" element={<SubjectDetail store={store} notify={n} />} />
                  <Route path="flashcards" element={<Decks store={store} notify={n} />} />
                  <Route path="flashcards/:deckId" element={<DeckEditor store={store} notify={n} />} />
                  <Route path="flashcards/:deckId/print" element={<PrintDeck store={store} />} />
                  <Route path="flashcards/:deckId/study" element={<StudyMode store={store} />} />
                  <Route path="quizzes" element={<Quizzes store={store} notify={n} />} />
                  <Route path="quizzes/:deckId" element={<QuizRun store={store} />} />
                  <Route path="planner" element={<Planner store={store} notify={n} />} />
                  <Route path="focus" element={<Focus store={store} />} />
                  <Route path="progress" element={<Progress store={store} />} />
                  <Route path="review" element={<Review store={store} />} />
                  <Route path="pro" element={<Pro notify={n} />} />
                  <Route path="settings" element={<Settings store={store} notify={n} />} />
                  <Route path="*" element={<NotFound inApp />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          )}
        </main>
        <TabBar />
        {toast.view}
        <AccentGuard />
        {ready && <SearchPalette data={store.data} open={searchOpen} onClose={() => setSearchOpen(false)} />}
      </div>
    </FocusProvider>
  );
}

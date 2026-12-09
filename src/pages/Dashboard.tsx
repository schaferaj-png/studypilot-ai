// Dashboard.tsx — the home screen: a summary of your study activity.
import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../lib/auth';
import { GettingStarted } from '../components/dashboard/GettingStarted';
import type { PageId } from '../types';
import type { StudyStore } from '../lib/useStudyData';
import type { ToastApi } from '../components/Toast';
import { formatDate } from '../lib/dates';
import { dueCards } from '../lib/review';
import { Card, PageHeader, SubjectDot } from '../components/ui';
import { StatTiles } from '../components/dashboard/StatTiles';
import { WeeklyChart } from '../components/dashboard/WeeklyChart';
import { LogSessionForm } from '../components/dashboard/LogSessionForm';
import { RecentQuizzes, SubjectBreakdown, TodaySchedule, UpcomingAssignments } from '../components/dashboard/Lists';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export function Dashboard({ store, notify, go }: { store: StudyStore; notify: ToastApi['notify']; go: (p: PageId) => void }) {
  const { data, update } = store;
  const { profile, updateProfile } = useAuth();
  const [logging, setLogging] = useState(false);
  const recentSessions = [...data.sessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);

  return (
    <>
      <PageHeader
        title={`${greeting()}${profile.displayName ? `, ${profile.displayName}` : ''}! Here's your study week.`}
        subtitle="Your activity over the last 7 days."
        action={<div className="row">
          <button className="btn" onClick={() => setLogging(!logging)}>{logging ? 'Close' : '+ Log time'}</button>
          <Link to="/app/focus" className="btn primary">▶ Start focus timer</Link>
        </div>}
      />

      {logging && (
        <Card title="Log a study session" className="mb">
          <LogSessionForm
            subjects={data.subjects}
            onCancel={() => setLogging(false)}
            onSave={(s) => {
              update((d) => ({ ...d, sessions: [...d.sessions, s] }));
              setLogging(false);
              notify(`Logged ${s.minutes} minutes`);
            }}
          />
        </Card>
      )}

      {!profile.onboardingDismissed && <GettingStarted data={data} onDismiss={() => updateProfile({ onboardingDismissed: true })} />}

      {(() => {
        const n = dueCards(data).length;
        return n > 0 && (
          <p className="storage-note">🧠 <b>{n}</b> flashcard{n === 1 ? ' is' : 's are'} due for review today. <Link to="/app/review" className="btn sm">Review now</Link></p>
        );
      })()}

      <StatTiles data={data} goal={profile.weeklyGoalMinutes} />

      <div className="grid g-main">
        <Card title="Study minutes, last 7 days" action={<button className="btn sm ghost" onClick={() => go('progress')}>Progress →</button>}>
          <WeeklyChart data={data} />
          <h3 className="mt">Recent sessions</h3>
          <ul className="list">
            {recentSessions.map((s) => {
              const subject = data.subjects.find((x) => x.id === s.subjectId);
              return (
                <li key={s.id} className="item">
                  <SubjectDot subject={subject} />
                  <span className="grow">{subject?.name ?? 'Deleted subject'}<span className="meta">{formatDate(s.date)}</span></span>
                  <b>{s.minutes} min</b>
                  <button className="x" aria-label="Delete session" title="Delete session" onClick={() => {
                    const before = data;
                    update((d) => ({ ...d, sessions: d.sessions.filter((x) => x.id !== s.id) }));
                    notify('Session deleted', () => update(() => before));
                  }}>×</button>
                </li>
              );
            })}
            {!recentSessions.length && <li className="empty">No sessions yet. Use “Log study time”.</li>}
          </ul>
        </Card>

        <Card title="Today's schedule" action={<button className="btn sm ghost" onClick={() => go('planner')}>Planner →</button>}>
          <TodaySchedule data={data} onToggle={(task) => update((d) => ({
            ...d, tasks: d.tasks.map((k) => (k.id === task.id ? { ...k, done: !k.done } : k)),
          }))} />
        </Card>

        <Card title="Upcoming assignments">
          <UpcomingAssignments data={data} onToggle={(a) => {
            update((d) => ({ ...d, assignments: d.assignments.map((x) => (x.id === a.id ? { ...x, done: true } : x)) }));
            notify(`Marked “${a.title}” done`, () => update((d) => ({
              ...d, assignments: d.assignments.map((x) => (x.id === a.id ? { ...x, done: false } : x)),
            })));
          }} />
        </Card>

        <Card title="Time by subject, this week">
          <SubjectBreakdown data={data} />
        </Card>

        <Card title="Recent quiz scores" action={<button className="btn sm ghost" onClick={() => go('quizzes')}>Quizzes →</button>}>
          <RecentQuizzes data={data} />
        </Card>
      </div>
    </>
  );
}

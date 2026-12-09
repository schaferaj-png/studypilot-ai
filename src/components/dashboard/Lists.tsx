// Lists.tsx — the checklists and lists shown on the dashboard.
import { Link } from 'react-router';
import type { AppData, Assignment, PlanTask, Subject } from '../../types';
import { addDays, formatDate, formatMinutes, relativeDay, today } from '../../lib/dates';
import { Empty, SubjectDot } from '../ui';

const findSubject = (subjects: Subject[], id: string | null) => subjects.find((s) => s.id === id);

/** Today's study blocks, plus unfinished ones from earlier days. */
export function TodaySchedule({ data, onToggle }: { data: AppData; onToggle: (t: PlanTask) => void }) {
  const t = today();
  const tasks = data.tasks
    .filter((k) => k.date === t || (k.date < t && !k.done))
    .sort((a, b) => a.date.localeCompare(b.date));
  const planned = tasks.filter((k) => k.date === t).reduce((s, k) => s + k.minutes, 0);

  if (!tasks.length) return <Empty>Nothing scheduled for today.</Empty>;
  return (
    <>
      <p className="small muted tight">{formatMinutes(planned)} planned today</p>
      <ul className="list">
        {tasks.map((k) => {
          const subject = findSubject(data.subjects, k.subjectId);
          return (
            <li key={k.id} className="item">
              <label className={`check ${k.done ? 'done' : ''}`}>
                <input type="checkbox" checked={k.done} onChange={() => onToggle(k)} />
                <span>
                  {k.title}
                  <span className="meta"><SubjectDot subject={subject} /> {subject?.name ?? 'Deleted subject'} · {k.minutes} min{k.date < t ? ` · from ${formatDate(k.date)}` : ''}</span>
                </span>
              </label>
              {!k.done && <Link to={`/app/focus?task=${k.id}`} className="btn sm ghost" title="Start a focus timer for this">▶ Focus</Link>}
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Assignments not yet done, soonest first. */
export function UpcomingAssignments({ data, onToggle }: { data: AppData; onToggle: (a: Assignment) => void }) {
  const t = today();
  const list = data.assignments
    .filter((a) => !a.done)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 6);

  if (!list.length) return <Empty>All assignments are done. Nice!</Empty>;
  return (
    <ul className="list">
      {list.map((a) => {
        const subject = findSubject(data.subjects, a.subjectId);
        const overdue = a.dueDate < t;
        return (
          <li key={a.id} className="item">
            <label className="check">
              <input type="checkbox" checked={a.done} onChange={() => onToggle(a)} />
              <span>
                {a.title}
                <span className="meta"><SubjectDot subject={subject} /> {subject?.name ?? 'Deleted subject'}</span>
              </span>
            </label>
            <span className={`due ${overdue ? 'late' : a.dueDate === t ? 'soon' : ''}`}>
              {overdue ? `Overdue, ${relativeDay(a.dueDate)}` : `Due ${relativeDay(a.dueDate).toLowerCase()}`}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Minutes per subject over the last 7 days, as horizontal bars. */
export function SubjectBreakdown({ data }: { data: AppData }) {
  const t = today();
  const rows = data.subjects.map((s) => ({
    subject: s,
    minutes: data.sessions
      .filter((x) => x.subjectId === s.id && x.date <= t && x.date >= addDays(t, -6))
      .reduce((sum, x) => sum + x.minutes, 0),
  })).sort((a, b) => b.minutes - a.minutes);
  const max = Math.max(1, ...rows.map((r) => r.minutes));

  if (!rows.length) return <Empty>No subjects yet.</Empty>;
  return (
    <div className="hbars">
      {rows.map(({ subject, minutes }) => (
        <div key={subject.id} className="hbar">
          <span className="name"><SubjectDot subject={subject} /> {subject.name}</span>
          <span className="track"><i style={{ width: `${(minutes / max) * 100}%`, background: subject.color }} /></span>
          <b>{formatMinutes(minutes)}</b>
        </div>
      ))}
    </div>
  );
}

export function RecentQuizzes({ data }: { data: AppData }) {
  const list = data.quizResults.slice(-4).reverse();
  if (!list.length) return <Empty>No quizzes taken yet.</Empty>;
  return (
    <ul className="list">
      {list.map((q) => {
        const subject = findSubject(data.subjects, q.subjectId);
        const deck = data.decks.find((d) => d.id === q.deckId);
        const pct = Math.round((q.score / q.total) * 100);
        return (
          <li key={q.id} className="item">
            <span className="grow">
              {deck?.name ?? 'Quiz'}
              <span className="meta"><SubjectDot subject={subject} /> {subject?.name ?? 'Deleted subject'} · {formatDate(q.date)}</span>
            </span>
            <span className={`score ${pct >= 80 ? 'good' : pct < 60 ? 'low' : ''}`}>{q.score}/{q.total}</span>
          </li>
        );
      })}
    </ul>
  );
}

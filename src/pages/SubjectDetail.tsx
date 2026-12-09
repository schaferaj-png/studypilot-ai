// SubjectDetail.tsx — one subject's page: its assignments, study time and decks.
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import type { Assignment } from '../types';
import type { StudyStore } from '../lib/useStudyData';
import type { ToastApi } from '../components/Toast';
import { addDays, formatDate, formatMinutes, relativeDay, today } from '../lib/dates';
import { Card, Empty, PageHeader, SubjectDot } from '../components/ui';
import { ConfirmButton } from '../components/ConfirmButton';
import { SubjectForm } from '../components/subjects/SubjectForm';
import { AssignmentForm } from '../components/subjects/AssignmentForm';
import { deleteSubject } from './Subjects';
import { NotFound } from './NotFound';

type Filter = 'open' | 'done' | 'all';

export function SubjectDetail({ store, notify }: { store: StudyStore; notify: ToastApi['notify'] }) {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const { data, update } = store;
  const [editing, setEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('open');
  const subject = data.subjects.find((s) => s.id === subjectId);
  if (!subject) return <NotFound inApp />;

  const t = today();
  const all = data.assignments.filter((a) => a.subjectId === subject.id).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const shown = all.filter((a) => (filter === 'all' ? true : filter === 'done' ? a.done : !a.done));
  const counts = { open: all.filter((a) => !a.done).length, done: all.filter((a) => a.done).length, all: all.length };
  const sessions = data.sessions.filter((s) => s.subjectId === subject.id);
  const week = sessions.filter((s) => s.date >= addDays(t, -6) && s.date <= t).reduce((n, s) => n + s.minutes, 0);
  const total = sessions.reduce((n, s) => n + s.minutes, 0);
  const decks = data.decks.filter((k) => k.subjectId === subject.id);

  const saveAssignment = (a: Assignment) => {
    const exists = data.assignments.some((x) => x.id === a.id);
    update((d) => ({ ...d, assignments: exists ? d.assignments.map((x) => (x.id === a.id ? a : x)) : [...d.assignments, a] }));
    notify(exists ? 'Assignment updated' : `Added “${a.title}”`);
    setEditingId(null);
    if (!exists && filter === 'done') setFilter('open');
  };

  return (
    <>
      <p className="crumb"><Link to="/app/subjects">← All subjects</Link></p>
      {editing ? (
        <Card title="Edit subject" className="mb">
          <SubjectForm initial={subject} existingNames={data.subjects.map((s) => s.name)}
            onSave={(s) => { update((d) => ({ ...d, subjects: d.subjects.map((x) => (x.id === s.id ? s : x)) })); setEditing(false); notify('Subject updated'); }}
            onCancel={() => setEditing(false)} />
        </Card>
      ) : (
        <PageHeader title={subject.name} subtitle={<><SubjectDot subject={subject} /> {subject.teacher || 'No teacher added'}</>}
          action={<div className="row">
            <button className="btn" onClick={() => setEditing(true)}>Edit subject</button>
            <ConfirmButton className="btn danger" onConfirm={() => {
              const before = data;
              update((d) => deleteSubject(d, subject.id));
              navigate('/app/subjects');
              notify(`${subject.name} deleted`, () => update(() => before));
            }}>Delete</ConfirmButton>
          </div>} />
      )}

      <div className="tiles">
        <div className="card tile"><div className="k">Open assignments</div><div className="v">{counts.open}</div><div className="d">{counts.done} done</div></div>
        <div className="card tile"><div className="k">Studied this week</div><div className="v">{formatMinutes(week)}</div><div className="d">{formatMinutes(total)} in total</div></div>
        <div className="card tile"><div className="k">Flashcards</div><div className="v">{decks.reduce((n, k) => n + k.cards.length, 0)}</div><div className="d">in {decks.length} {decks.length === 1 ? 'deck' : 'decks'}</div></div>
      </div>

      <Card title="Assignments" className="mb">
        <AssignmentForm subjectId={subject.id} onSave={saveAssignment} />
        <div className="chips mt" role="group" aria-label="Show">
          {(['open', 'done', 'all'] as Filter[]).map((f) => (
            <button key={f} className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f === 'open' ? 'To do' : f === 'done' ? 'Done' : 'All'} ({counts[f]})
            </button>
          ))}
        </div>
        <ul className="list">
          {shown.map((a) => editingId === a.id ? (
            <li key={a.id} className="item editing">
              <AssignmentForm subjectId={subject.id} initial={a} onSave={saveAssignment} onCancel={() => setEditingId(null)} />
            </li>
          ) : (
            <li key={a.id} className="item">
              <label className={`check ${a.done ? 'done' : ''}`}>
                <input type="checkbox" checked={a.done} onChange={() => update((d) => ({
                  ...d, assignments: d.assignments.map((x) => (x.id === a.id ? { ...x, done: !x.done } : x)),
                }))} />
                <span>{a.title}<span className="meta">{formatDate(a.dueDate)}</span></span>
              </label>
              {!a.done && <span className={`due ${a.dueDate < t ? 'late' : a.dueDate === t ? 'soon' : ''}`}>
                {a.dueDate < t ? `Overdue, ${relativeDay(a.dueDate)}` : `Due ${relativeDay(a.dueDate).toLowerCase()}`}
              </span>}
              <button className="btn sm ghost" onClick={() => setEditingId(a.id)}>Edit</button>
              <button className="x" aria-label={`Delete ${a.title}`} title="Delete" onClick={() => {
                const before = data;
                update((d) => ({ ...d, assignments: d.assignments.filter((x) => x.id !== a.id) }));
                notify('Assignment deleted', () => update(() => before));
              }}>×</button>
            </li>
          ))}
        </ul>
        {!shown.length && <Empty>{filter === 'done' ? 'Nothing finished yet.' : filter === 'open' ? 'All caught up! Add a new assignment above.' : 'No assignments yet. Add one above.'}</Empty>}
      </Card>

      <Card title="Flashcard decks" action={<Link to={`/app/flashcards?subject=${subject.id}&new=1`} className="btn sm ghost">+ New deck</Link>}>
        {decks.length ? (
          <ul className="list">{decks.map((k) => (
            <li key={k.id} className="item">
              <Link to={`/app/flashcards/${k.id}`} className="grow plain-link">{k.name}<span className="meta">{k.cards.filter((c) => c.known).length} of {k.cards.length} known</span></Link>
              {k.cards.length > 0 && <Link to={`/app/flashcards/${k.id}/study`} className="btn sm">Study</Link>}
            </li>
          ))}</ul>
        ) : <Empty>No decks for this subject yet.</Empty>}
      </Card>
    </>
  );
}

// Subjects.tsx — the list of your classes. Add, edit, recolour or delete them here.
import { useState } from 'react';
import { Link } from 'react-router';
import type { AppData, Subject } from '../types';
import type { StudyStore } from '../lib/useStudyData';
import type { ToastApi } from '../components/Toast';
import { addDays, formatMinutes, today } from '../lib/dates';
import { Card, PageHeader, SubjectDot } from '../components/ui';
import { ConfirmButton } from '../components/ConfirmButton';
import { SubjectForm } from '../components/subjects/SubjectForm';

/** Removes a subject and everything that belongs to it. Study time and quiz scores are kept. */
export function deleteSubject(d: AppData, id: string): AppData {
  return {
    ...d,
    subjects: d.subjects.filter((s) => s.id !== id),
    assignments: d.assignments.filter((a) => a.subjectId !== id),
    decks: d.decks.filter((k) => k.subjectId !== id),
    tasks: d.tasks.filter((k) => k.subjectId !== id),
    sessions: d.sessions.map((s) => (s.subjectId === id ? { ...s, subjectId: null } : s)),
    quizResults: d.quizResults.map((q) => (q.subjectId === id ? { ...q, subjectId: null, deckId: null } : q)),
  };
}

export function Subjects({ store, notify }: { store: StudyStore; notify: ToastApi['notify'] }) {
  const { data, update } = store;
  const [adding, setAdding] = useState(data.subjects.length === 0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const t = today();
  const names = data.subjects.map((s) => s.name);

  const save = (s: Subject, isNew: boolean) => {
    update((d) => ({ ...d, subjects: isNew ? [...d.subjects, s] : d.subjects.map((x) => (x.id === s.id ? s : x)) }));
    notify(isNew ? `${s.name} added` : 'Subject updated');
    setAdding(false); setEditingId(null);
  };

  return (
    <>
      <PageHeader title="Subjects" subtitle="Each class gets its own space for assignments, flashcards and study time."
        action={!adding && <button className="btn primary" onClick={() => setAdding(true)}>+ New subject</button>} />

      {adding && (
        <Card title="New subject" className="mb">
          <SubjectForm existingNames={names} onSave={(s) => save(s, true)} onCancel={() => setAdding(false)} />
        </Card>
      )}

      <div className="grid g2">
        {data.subjects.map((s) => {
          if (editingId === s.id) {
            return (
              <Card key={s.id} title="Edit subject">
                <SubjectForm initial={s} existingNames={names} onSave={(x) => save(x, false)} onCancel={() => setEditingId(null)} />
              </Card>
            );
          }
          const open = data.assignments.filter((a) => a.subjectId === s.id && !a.done);
          const overdue = open.filter((a) => a.dueDate < t).length;
          const week = data.sessions.filter((x) => x.subjectId === s.id && x.date >= addDays(t, -6) && x.date <= t).reduce((n, x) => n + x.minutes, 0);
          const cards = data.decks.filter((k) => k.subjectId === s.id).reduce((n, k) => n + k.cards.length, 0);
          return (
            <section key={s.id} className="card subject-card" style={{ borderTopColor: s.color }}>
              <Link to={`/app/subjects/${s.id}`} className="subject-link">
                <h2><SubjectDot subject={s} /> {s.name}</h2>
                <p className="muted small tight">{s.teacher || 'No teacher added'}</p>
                <div className="stats">
                  <span><b>{open.length}</b> open {open.length === 1 ? 'assignment' : 'assignments'}{overdue ? <em className="late"> · {overdue} overdue</em> : null}</span>
                  <span><b>{formatMinutes(week)}</b> studied this week</span>
                  <span><b>{cards}</b> flashcards</span>
                </div>
              </Link>
              <div className="row">
                <Link to={`/app/subjects/${s.id}`} className="btn sm">Open</Link>
                <button className="btn sm ghost" onClick={() => setEditingId(s.id)}>Edit</button>
                <ConfirmButton onConfirm={() => {
                  const before = data;
                  update((d) => deleteSubject(d, s.id));
                  notify(`${s.name} deleted`, () => update(() => before));
                }}>Delete</ConfirmButton>
              </div>
            </section>
          );
        })}
      </div>

      {!data.subjects.length && !adding && (
        <Card><p className="empty">No subjects yet. Click “New subject” to add your first class.</p></Card>
      )}
      {data.subjects.length > 0 && (
        <p className="small muted mt">Deleting a subject also deletes its assignments, flashcard decks and planned study blocks. Your logged study time and quiz scores are kept. You can undo a delete for a few seconds.</p>
      )}
    </>
  );
}

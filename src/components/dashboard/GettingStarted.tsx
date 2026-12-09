// GettingStarted.tsx — a checklist that helps new students try each feature.
import { Link } from 'react-router';
import type { AppData } from '../../types';
import { Card } from '../ui';

export function GettingStarted({ data, onDismiss }: { data: AppData; onDismiss: () => void }) {
  const steps = [
    { done: data.subjects.length > 0, label: 'Add your classes', to: '/app/subjects' },
    { done: data.assignments.length > 0, label: 'Add an assignment with a due date', to: data.subjects[0] ? `/app/subjects/${data.subjects[0].id}` : '/app/subjects' },
    { done: data.decks.some((d) => d.cards.length > 0), label: 'Make a flashcard deck (try pasting your notes)', to: '/app/flashcards?new=1' },
    { done: data.quizResults.length > 0, label: 'Take a practice quiz', to: '/app/quizzes' },
    { done: data.tasks.length > 0, label: 'Plan a study block in the planner', to: '/app/planner' },
    { done: data.sessions.length > 0, label: 'Study with the focus timer', to: '/app/focus' },
  ];
  const done = steps.filter((s) => s.done).length;
  if (done === steps.length) return null;

  return (
    <Card title={`Getting started · ${done} of ${steps.length}`} className="mb getting-started"
      action={<button className="btn sm ghost" onClick={onDismiss}>Hide</button>}>
      <div className="progress"><i style={{ width: `${(done / steps.length) * 100}%` }} /></div>
      <ul className="gs-list">
        {steps.map((s) => (
          <li key={s.label} className={s.done ? 'done' : ''}>
            <span className="gs-check" aria-hidden="true">{s.done ? '✓' : ''}</span>
            {s.done ? <span>{s.label}</span> : <Link to={s.to}>{s.label} →</Link>}
          </li>
        ))}
      </ul>
    </Card>
  );
}

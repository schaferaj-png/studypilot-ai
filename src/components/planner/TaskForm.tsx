// TaskForm.tsx — the form for adding or editing one study block.
import { useState, type FormEvent } from 'react';
import type { PlanTask, Subject } from '../../types';
import { newId } from '../../lib/ids';

export function TaskForm({ subjects, initial, defaultDate, onSave, onCancel }: {
  subjects: Subject[]; initial?: PlanTask; defaultDate: string;
  onSave: (t: PlanTask) => void; onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [subjectId, setSubjectId] = useState(initial?.subjectId ?? subjects[0]?.id ?? '');
  const [date, setDate] = useState(initial?.date ?? defaultDate);
  const [minutes, setMinutes] = useState(initial?.minutes ?? 30);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !subjectId || !date || minutes < 1) return;
    onSave({ id: initial?.id ?? newId(), title: title.trim(), subjectId, date, minutes: Math.min(minutes, 600), done: initial?.done ?? false });
  };

  if (!subjects.length) return <p className="muted">Add a subject first, then you can plan study time for it.</p>;
  return (
    <form className="form" onSubmit={submit}>
      <div className="f3">
        <label>What will you study?
          <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} placeholder="e.g. Review chapter 3 notes" autoFocus />
        </label>
        <label>Subject
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label>Day
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <label>Minutes
          <input type="number" min={5} max={600} step={5} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} required />
        </label>
      </div>
      <div className="row">
        <button className="btn primary">{initial ? 'Save changes' : 'Add to plan'}</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

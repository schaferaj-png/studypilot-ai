// LogSessionForm.tsx — the form for adding a study session.
import { useState, type FormEvent } from 'react';
import type { StudySession, Subject } from '../../types';
import { today } from '../../lib/dates';
import { newId } from '../../lib/ids';

export function LogSessionForm({ subjects, onSave, onCancel }: {
  subjects: Subject[]; onSave: (s: StudySession) => void; onCancel: () => void;
}) {
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? '');
  const [minutes, setMinutes] = useState(30);
  const [date, setDate] = useState(today());

  const submit = (e: FormEvent) => {
    e.preventDefault(); // stop the browser from reloading the page
    if (!subjectId || minutes < 1) return;
    onSave({ id: newId(), subjectId, minutes: Math.min(minutes, 600), date });
  };

  if (!subjects.length) return <p className="muted">Add a subject first, then you can log time for it.</p>;

  return (
    <form className="form" onSubmit={submit}>
      <div className="f3">
        <label>Subject
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label>Minutes
          <input type="number" min={1} max={600} required value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
        </label>
        <label>Date
          <input type="date" required max={today()} value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>
      <div className="row">
        <button className="btn primary">Save session</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

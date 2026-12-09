// AssignmentForm.tsx — the form for adding or editing an assignment.
import { useState, type FormEvent } from 'react';
import type { Assignment } from '../../types';
import { addDays, today } from '../../lib/dates';
import { newId } from '../../lib/ids';

export function AssignmentForm({ subjectId, initial, onSave, onCancel }: {
  subjectId: string; initial?: Assignment; onSave: (a: Assignment) => void; onCancel?: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? addDays(today(), 7));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dueDate) return;
    onSave({ id: initial?.id ?? newId(), subjectId, title: title.trim(), dueDate, done: initial?.done ?? false });
    if (!initial) setTitle(''); // ready for the next one
  };

  return (
    <form className="assign-form" onSubmit={submit}>
      <label className="grow-field">{initial ? 'Assignment' : 'New assignment'}
        <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} placeholder="e.g. Chapter 5 worksheet" autoFocus={!!initial} />
      </label>
      <label>Due date
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
      </label>
      <div className="row">
        <button className="btn primary">{initial ? 'Save' : 'Add'}</button>
        {onCancel && <button type="button" className="btn" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

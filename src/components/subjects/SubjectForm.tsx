// SubjectForm.tsx — the form for adding or editing a subject.
import { useState, type FormEvent } from 'react';
import type { Subject } from '../../types';
import { newId } from '../../lib/ids';

export const SUBJECT_COLORS = ['#2f7cf6', '#7c5cff', '#0fa3a3', '#e8833a', '#d6457a', '#3a9d4f', '#c89b0c', '#5b6b85'];

export function SubjectForm({ initial, onSave, onCancel, existingNames }: {
  initial?: Subject;
  onSave: (s: Subject) => void;
  onCancel: () => void;
  existingNames: string[];
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [teacher, setTeacher] = useState(initial?.teacher ?? '');
  const [color, setColor] = useState(initial?.color ?? SUBJECT_COLORS[existingNames.length % SUBJECT_COLORS.length]);
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return setError('Please give the subject a name.');
    const taken = existingNames.some((n) => n.toLowerCase() === clean.toLowerCase() && n !== initial?.name);
    if (taken) return setError('You already have a subject with that name.');
    onSave({ id: initial?.id ?? newId(), name: clean, teacher: teacher.trim(), color });
  };

  return (
    <form className="form" onSubmit={submit}>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="f3">
        <label>Subject name
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="e.g. Chemistry" autoFocus />
        </label>
        <label>Teacher (optional)
          <input value={teacher} onChange={(e) => setTeacher(e.target.value)} maxLength={80} placeholder="e.g. Mr. Lopez" />
        </label>
      </div>
      <fieldset className="swatches">
        <legend>Colour</legend>
        {SUBJECT_COLORS.map((c) => (
          <button key={c} type="button" className="swatch" style={{ background: c }} aria-label={`Colour ${c}`}
            aria-pressed={c === color} onClick={() => setColor(c)} />
        ))}
      </fieldset>
      <div className="row">
        <button className="btn primary">{initial ? 'Save changes' : 'Add subject'}</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

// DeckForm.tsx — the form for creating or renaming a deck.
import { useState, type FormEvent } from 'react';
import type { Deck, Subject } from '../../types';
import { newId } from '../../lib/ids';

export function DeckForm({ subjects, initial, defaultSubjectId, onSave, onCancel }: {
  subjects: Subject[]; initial?: Deck; defaultSubjectId?: string;
  onSave: (d: Deck) => void; onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [subjectId, setSubjectId] = useState(initial?.subjectId ?? defaultSubjectId ?? subjects[0]?.id ?? '');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !subjectId) return;
    onSave({ id: initial?.id ?? newId(), name: name.trim(), subjectId, cards: initial?.cards ?? [] });
  };

  if (!subjects.length) return <p className="muted">Add a subject first, then you can make decks for it.</p>;
  return (
    <form className="form" onSubmit={submit}>
      <div className="f3">
        <label>Deck name
          <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} placeholder="e.g. Chapter 4 vocabulary" autoFocus />
        </label>
        <label>Subject
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
      </div>
      <div className="row">
        <button className="btn primary">{initial ? 'Save changes' : 'Create deck'}</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

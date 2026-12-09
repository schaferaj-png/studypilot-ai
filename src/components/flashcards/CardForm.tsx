// CardForm.tsx — the form for adding or editing one flashcard.
import { useRef, useState, type FormEvent } from 'react';
import type { Flashcard } from '../../types';
import { newId } from '../../lib/ids';

export function CardForm({ initial, onSave, onCancel }: {
  initial?: Flashcard; onSave: (c: Flashcard) => void; onCancel?: () => void;
}) {
  const [front, setFront] = useState(initial?.front ?? '');
  const [back, setBack] = useState(initial?.back ?? '');
  const frontRef = useRef<HTMLTextAreaElement>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    onSave({ id: initial?.id ?? newId(), front: front.trim(), back: back.trim(), known: initial?.known ?? false });
    if (!initial) { setFront(''); setBack(''); frontRef.current?.focus(); } // ready for the next card
  };

  return (
    <form className="card-form" onSubmit={submit}>
      <label>Front (term or question)
        <textarea ref={frontRef} rows={2} value={front} onChange={(e) => setFront(e.target.value)} required maxLength={500} placeholder="e.g. Photosynthesis" autoFocus={!!initial} />
      </label>
      <label>Back (answer)
        <textarea rows={2} value={back} onChange={(e) => setBack(e.target.value)} required maxLength={1000} placeholder="e.g. How plants turn light into food" />
      </label>
      <div className="row">
        <button className="btn primary">{initial ? 'Save card' : 'Add card'}</button>
        {onCancel && <button type="button" className="btn" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

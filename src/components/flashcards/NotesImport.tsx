// NotesImport.tsx — paste notes, preview the flashcards found, then add the ones you want.
import { useState } from 'react';
import type { Flashcard } from '../../types';
import { notesToCards, type NotesResult } from '../../lib/notesToCards';
import { newId } from '../../lib/ids';

export function NotesImport({ existing, onAdd }: { existing: Flashcard[]; onAdd: (cards: Flashcard[]) => void }) {
  const [notes, setNotes] = useState('');
  const [result, setResult] = useState<NotesResult | null>(null);
  const [chosen, setChosen] = useState<boolean[]>([]);
  const known = new Set(existing.map((c) => c.front.trim().toLowerCase()));

  const find = () => {
    const r = notesToCards(notes);
    setResult(r);
    // Tick every card, except ones whose term is already in this deck.
    setChosen(r.cards.map((c) => !known.has(c.front.toLowerCase())));
  };

  if (result) {
    const count = chosen.filter(Boolean).length;
    return (
      <div className="form">
        <p className="muted tight">
          Found <b>{result.cards.length}</b> {result.cards.length === 1 ? 'card' : 'cards'}
          {result.skipped.length > 0 && <> · {result.skipped.length} {result.skipped.length === 1 ? 'line' : 'lines'} skipped</>}.
          Untick any you don't want.
        </p>
        {result.cards.length > 0 && (
          <ul className="list import-list">
            {result.cards.map((c, i) => (
              <li key={i} className="item">
                <label className="check">
                  <input type="checkbox" checked={chosen[i]} onChange={() => setChosen(chosen.map((v, j) => (j === i ? !v : v)))} />
                  <span><b>{c.front}</b><span className="muted">{c.back}</span>
                    {known.has(c.front.toLowerCase()) && <span className="meta">Already in this deck</span>}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
        {result.skipped.length > 0 && (
          <details className="skipped">
            <summary>Show skipped lines</summary>
            <p className="small muted">These didn't look like “term - meaning”. Rewrite them in that shape, or add them as single cards.</p>
            <ul>{result.skipped.map((s, i) => <li key={i}>{s}</li>)}</ul>
          </details>
        )}
        <div className="row">
          <button className="btn primary" disabled={!count} onClick={() => {
            onAdd(result.cards.filter((_, i) => chosen[i]).map((c) => ({ id: newId(), front: c.front, back: c.back, known: false })));
            setResult(null); setNotes('');
          }}>Add {count} {count === 1 ? 'card' : 'cards'}</button>
          <button className="btn" onClick={() => setResult(null)}>Back to notes</button>
        </div>
      </div>
    );
  }

  return (
    <div className="form">
      <label>Paste your notes
        <textarea rows={8} value={notes} onChange={(e) => setNotes(e.target.value)}
          placeholder={'Mitochondria - makes energy for the cell\nRibosome: builds proteins\nOsmosis is the movement of water across a membrane'} />
      </label>
      <p className="small muted tight">
        Put one fact per line, written like <b>Term - meaning</b>, <b>Term: meaning</b>, <b>Term = meaning</b> or <b>Term is meaning</b>.
        Lines copied from a spreadsheet (two columns) and Q:/A: pairs work too.
        This uses simple text rules, not AI, so check the preview before adding.
      </p>
      <div><button className="btn primary" disabled={!notes.trim()} onClick={find}>Find flashcards</button></div>
    </div>
  );
}

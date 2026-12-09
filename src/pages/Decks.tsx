// Decks.tsx — all your flashcard decks. Create, rename or delete decks here.
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import type { Deck } from '../types';
import type { StudyStore } from '../lib/useStudyData';
import type { ToastApi } from '../components/Toast';
import { Card, PageHeader, SubjectDot } from '../components/ui';
import { ConfirmButton } from '../components/ConfirmButton';
import { DeckForm } from '../components/flashcards/DeckForm';
import { dueCards } from '../lib/review';

export function Decks({ store, notify }: { store: StudyStore; notify: ToastApi['notify'] }) {
  const { data, update } = store;
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const filter = params.get('subject') ?? 'all';
  const [adding, setAdding] = useState(params.get('new') === '1');
  const decks = data.decks.filter((d) => filter === 'all' || d.subjectId === filter);
  const subject = (id: string) => data.subjects.find((s) => s.id === id);

  return (
    <>
      <PageHeader title="Flashcards" subtitle="Make your own decks and study them with flip cards."
        action={!adding && <div className="row">
          {data.decks.some((d) => d.cards.length) && <Link to="/app/review" className="btn">✦ Smart review ({dueCards(data).length} due)</Link>}
          <button className="btn primary" onClick={() => setAdding(true)}>+ New deck</button>
        </div>} />

      {adding && (
        <Card title="New deck" className="mb">
          <DeckForm subjects={data.subjects} defaultSubjectId={filter !== 'all' ? filter : undefined}
            onCancel={() => setAdding(false)}
            onSave={(d: Deck) => {
              update((x) => ({ ...x, decks: [...x.decks, d] }));
              setAdding(false);
              notify(`Deck “${d.name}” created. Add cards one at a time or paste your notes.`);
              navigate(`/app/flashcards/${d.id}`);
            }} />
        </Card>
      )}

      {data.subjects.length > 1 && (
        <div className="chips" role="group" aria-label="Filter by subject">
          <button className="chip" aria-pressed={filter === 'all'} onClick={() => setParams({})}>All</button>
          {data.subjects.map((s) => (
            <button key={s.id} className="chip" aria-pressed={filter === s.id} onClick={() => setParams({ subject: s.id })}>{s.name}</button>
          ))}
        </div>
      )}

      <div className="grid g3">
        {decks.map((d) => {
          const known = d.cards.filter((c) => c.known).length;
          const pct = d.cards.length ? Math.round((known / d.cards.length) * 100) : 0;
          return (
            <section key={d.id} className="card deck-card">
              <Link to={`/app/flashcards/${d.id}`} className="subject-link">
                <h2>{d.name}</h2>
                <span className="meta"><SubjectDot subject={subject(d.subjectId)} /> {subject(d.subjectId)?.name}</span>
              </Link>
              <div>
                <div className="progress"><i style={{ width: `${pct}%` }} /></div>
                <p className="small muted tight">{d.cards.length} {d.cards.length === 1 ? 'card' : 'cards'} · {known} known</p>
              </div>
              <div className="row">
                {d.cards.length > 0
                  ? <Link to={`/app/flashcards/${d.id}/study`} className="btn sm primary">Study</Link>
                  : <Link to={`/app/flashcards/${d.id}`} className="btn sm primary">Add cards</Link>}
                <Link to={`/app/flashcards/${d.id}`} className="btn sm">Edit</Link>
                <ConfirmButton onConfirm={() => {
                  const before = data;
                  update((x) => ({ ...x, decks: x.decks.filter((k) => k.id !== d.id) }));
                  notify(`Deck “${d.name}” deleted`, () => update(() => before));
                }}>Delete</ConfirmButton>
              </div>
            </section>
          );
        })}
      </div>
      {!decks.length && !adding && (
        <Card><p className="empty">{data.subjects.length ? 'No decks here yet. Click “New deck” to make one.' : 'Add a subject first, then make decks for it.'}</p></Card>
      )}
    </>
  );
}

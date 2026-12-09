// DeckEditor.tsx — one deck: rename it, and add, edit or delete its cards.
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import type { Deck, Flashcard } from '../types';
import type { StudyStore } from '../lib/useStudyData';
import type { ToastApi } from '../components/Toast';
import { Card, Empty, PageHeader, SubjectDot } from '../components/ui';
import { ConfirmButton } from '../components/ConfirmButton';
import { DeckForm } from '../components/flashcards/DeckForm';
import { CardForm } from '../components/flashcards/CardForm';
import { NotesImport } from '../components/flashcards/NotesImport';
import { NotFound } from './NotFound';

export function DeckEditor({ store, notify }: { store: StudyStore; notify: ToastApi['notify'] }) {
  const { deckId } = useParams();
  const navigate = useNavigate();
  const { data, update } = store;
  const [renaming, setRenaming] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addMode, setAddMode] = useState<'one' | 'notes'>('one');
  const deck = data.decks.find((d) => d.id === deckId);
  if (!deck) return <NotFound inApp />;
  const subject = data.subjects.find((s) => s.id === deck.subjectId);
  const known = deck.cards.filter((c) => c.known).length;

  /** Changes this deck's cards and saves. */
  const setCards = (change: (cards: Flashcard[]) => Flashcard[]) =>
    update((d) => ({ ...d, decks: d.decks.map((k) => (k.id === deck.id ? { ...k, cards: change(k.cards) } : k)) }));

  return (
    <>
      <p className="crumb"><Link to="/app/flashcards">← All decks</Link></p>
      {renaming ? (
        <Card title="Edit deck" className="mb">
          <DeckForm subjects={data.subjects} initial={deck} onCancel={() => setRenaming(false)}
            onSave={(d: Deck) => { update((x) => ({ ...x, decks: x.decks.map((k) => (k.id === d.id ? d : k)) })); setRenaming(false); notify('Deck updated'); }} />
        </Card>
      ) : (
        <PageHeader title={deck.name}
          subtitle={<><SubjectDot subject={subject} /> {subject?.name} · {deck.cards.length} cards · {known} known</>}
          action={<div className="row">
            {deck.cards.length > 0 && <Link to={`/app/flashcards/${deck.id}/study`} className="btn primary">Study this deck</Link>}
            {deck.cards.length > 0 && <Link to={`/app/flashcards/${deck.id}/print`} className="btn">Print <span className="pro-badge">✦ Pro</span></Link>}
            <button className="btn" onClick={() => setRenaming(true)}>Rename</button>
            <ConfirmButton className="btn danger" onConfirm={() => {
              const before = data;
              update((x) => ({ ...x, decks: x.decks.filter((k) => k.id !== deck.id) }));
              navigate('/app/flashcards');
              notify(`Deck “${deck.name}” deleted`, () => update(() => before));
            }}>Delete deck</ConfirmButton>
          </div>} />
      )}

      <Card title="Add cards" className="mb" action={
        <div className="chips tight-chips" role="group" aria-label="How to add">
          <button className="chip" aria-pressed={addMode === 'one'} onClick={() => setAddMode('one')}>One at a time</button>
          <button className="chip" aria-pressed={addMode === 'notes'} onClick={() => setAddMode('notes')}>From notes</button>
        </div>}>
        {addMode === 'one'
          ? <CardForm onSave={(c) => { setCards((cards) => [...cards, c]); notify('Card added'); }} />
          : <NotesImport existing={deck.cards} onAdd={(list) => {
              const before = data;
              setCards((cards) => [...cards, ...list]);
              notify(`Added ${list.length} ${list.length === 1 ? 'card' : 'cards'} from your notes`, () => update(() => before));
            }} />}
      </Card>

      <Card title={`Cards (${deck.cards.length})`}
        action={known > 0 && <button className="btn sm ghost" onClick={() => {
          setCards((cards) => cards.map((c) => ({ ...c, known: false })));
          notify('Progress reset: every card is back to “learning”');
        }}>Reset progress</button>}>
        <ul className="list">
          {deck.cards.map((c, i) => editingId === c.id ? (
            <li key={c.id} className="item editing">
              <CardForm initial={c} onCancel={() => setEditingId(null)}
                onSave={(x) => { setCards((cards) => cards.map((y) => (y.id === x.id ? x : y))); setEditingId(null); notify('Card updated'); }} />
            </li>
          ) : (
            <li key={c.id} className="item fc-row">
              <span className="fc-num">{i + 1}</span>
              <span className="fc-text"><b>{c.front}</b><span className="muted">{c.back}</span></span>
              <button className={`btn sm ${c.known ? '' : 'ghost'}`} aria-pressed={c.known}
                onClick={() => setCards((cards) => cards.map((y) => (y.id === c.id ? { ...y, known: !y.known } : y)))}>
                {c.known ? '✓ Known' : 'Learning'}
              </button>
              <button className="btn sm ghost" onClick={() => setEditingId(c.id)}>Edit</button>
              <button className="x" aria-label={`Delete card ${c.front}`} title="Delete" onClick={() => {
                const before = data;
                setCards((cards) => cards.filter((y) => y.id !== c.id));
                notify('Card deleted', () => update(() => before));
              }}>×</button>
            </li>
          ))}
        </ul>
        {!deck.cards.length && <Empty>No cards yet. Add your first one above.</Empty>}
      </Card>
    </>
  );
}

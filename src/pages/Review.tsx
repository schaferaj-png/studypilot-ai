// Review.tsx — smart review: every card that's due today, from all your decks (Cramm Pro).
// Cards you forget go to the back of today's queue and come back before you finish.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import type { StudyStore } from '../lib/useStudyData';
import { usePro } from '../lib/pro';
import { dueCards, schedule } from '../lib/review';
import { Card, PageHeader } from '../components/ui';
import { ProGate } from '../components/pro/ProGate';

const MAX_PER_SESSION = 60;

export function Review({ store }: { store: StudyStore }) {
  const { data, update } = store;
  const { isPro, loading } = usePro();
  const due = useMemo(() => dueCards(data), [data]);
  const [queue, setQueue] = useState<string[] | null>(null); // card ids, in order
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(0);

  const start = () => {
    const ids = due.map((d) => d.card.id).sort(() => Math.random() - 0.5).slice(0, MAX_PER_SESSION);
    setQueue(ids); setDone(0); setFlipped(false);
  };

  const currentId = queue?.[0];
  const current = due.find((d) => d.card.id === currentId)
    ?? data.decks.flatMap((deck) => deck.cards.map((card) => ({ deck, card }))).find((d) => d.card.id === currentId);

  const answer = (knew: boolean) => {
    if (!current || !queue) return;
    update((d) => ({ ...d, decks: d.decks.map((k) => (k.id === current.deck.id
      ? { ...k, cards: k.cards.map((c) => (c.id === current.card.id ? schedule(c, knew) : c)) } : k)) }));
    // Forgotten cards go to the back of the queue so you see them again today.
    setQueue(knew ? queue.slice(1) : [...queue.slice(1), queue[0]]);
    if (knew) setDone((n) => n + 1);
    setFlipped(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!current || (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlipped((f) => !f); }
      else if (e.key.toLowerCase() === 'k' && flipped) answer(true);
      else if (e.key.toLowerCase() === 'l' && flipped) answer(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const header = <PageHeader title="Smart review" subtitle="Cards you forget come back sooner. Cards you know come back later, right before you'd forget them." />;
  if (loading) return <>{header}<p className="empty">Loading…</p></>;

  if (!isPro) {
    return (
      <>
        {header}
        <ProGate feature="Smart review">
          <p>{due.length > 0
            ? <>You have <b>{due.length}</b> flashcard{due.length === 1 ? '' : 's'} due for review today. Smart review shows you exactly those, from all your decks, so you study less and remember more.</>
            : <>Smart review picks the cards you're about to forget from all your decks, so you study less and remember more.</>}</p>
        </ProGate>
      </>
    );
  }

  if (queue === null) {
    return (
      <>
        {header}
        <Card>
          {due.length === 0 ? (
            <p className="empty">Nothing is due today. 🎉 Come back tomorrow, or <Link to="/app/flashcards">add more cards</Link>.</p>
          ) : (
            <>
              <p><b>{due.length}</b> card{due.length === 1 ? ' is' : 's are'} due today{due.length > MAX_PER_SESSION ? `. We'll show you ${MAX_PER_SESSION} at a time` : ''}.</p>
              <button className="btn primary mt" onClick={start}>Start review</button>
            </>
          )}
        </Card>
      </>
    );
  }

  if (!current) {
    return (
      <>
        {header}
        <Card>
          <h1>Review complete</h1>
          <p className="muted">You reviewed <b>{done}</b> card{done === 1 ? '' : 's'}. Each one is scheduled to come back at the right time.</p>
          <div className="row mt">
            {due.length > 0 && <button className="btn primary" onClick={start}>Review {due.length} more</button>}
            <Link to="/app" className="btn ghost">Back to dashboard</Link>
          </div>
        </Card>
      </>
    );
  }

  return (
    <div className="study">
      <p className="crumb"><Link to="/app/flashcards">← Flashcards</Link></p>
      <div className="study-bar">
        <span className="muted small">{queue.length} left · {current.deck.name}</span>
      </div>
      <div className="progress"><i style={{ width: `${(done / (done + queue.length)) * 100}%` }} /></div>
      <button className={`flash ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(!flipped)} aria-label={flipped ? 'Show front' : 'Show answer'}>
        <span className="flash-in">
          <span className="face front"><small>Front</small>{current.card.front}</span>
          <span className="face back"><small>Back</small>{current.card.back}</span>
        </span>
      </button>
      {flipped ? (
        <div className="row center">
          <button className="btn learning" onClick={() => answer(false)}>Forgot it</button>
          <button className="btn primary" onClick={() => answer(true)}>I knew it</button>
        </div>
      ) : (
        <div className="row center"><button className="btn primary" onClick={() => setFlipped(true)}>Show answer</button></div>
      )}
      <p className="small muted center mt-sm">Tip: Space flips the card. Then press K if you knew it or L if you forgot.</p>
    </div>
  );
}

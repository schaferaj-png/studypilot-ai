// StudyMode.tsx — go through a deck one card at a time.
// Click the card (or press Space) to flip it. Then say whether you knew it.
// Keyboard: Space = flip, → = next, ← = back, K = I knew it, L = still learning.
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import type { StudyStore } from '../lib/useStudyData';
import { schedule } from '../lib/review';
import { Card } from '../components/ui';
import { NotFound } from './NotFound';

const shuffle = <T,>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export function StudyMode({ store }: { store: StudyStore }) {
  const { deckId } = useParams();
  const { data, update } = store;
  const deck = data.decks.find((d) => d.id === deckId);

  const [onlyLearning, setOnlyLearning] = useState(false);
  const [order, setOrder] = useState<string[]>([]);        // card ids for this round
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [result, setResult] = useState({ knew: 0, learning: 0 });

  /** Starts a new round, optionally shuffled or only with cards you're still learning. */
  const start = (shuffled: boolean, learningOnly = onlyLearning) => {
    if (!deck) return;
    const cards = deck.cards.filter((c) => !learningOnly || !c.known).map((c) => c.id);
    setOrder(shuffled ? shuffle(cards) : cards);
    setIndex(0); setFlipped(false); setResult({ knew: 0, learning: 0 }); setOnlyLearning(learningOnly);
  };
  // Start the first round when the page opens.
  useEffect(() => { start(false, false); }, [deckId]); // eslint-disable-line react-hooks/exhaustive-deps

  const card = useMemo(() => deck?.cards.find((c) => c.id === order[index]), [deck, order, index]);
  const finished = order.length > 0 && index >= order.length;

  const answer = (knew: boolean) => {
    if (!card || !deck) return;
    update((d) => ({ ...d, decks: d.decks.map((k) => (k.id === deck.id
      ? { ...k, cards: k.cards.map((c) => (c.id === card.id ? schedule(c, knew) : c)) } : k)) }));
    setResult((r) => (knew ? { ...r, knew: r.knew + 1 } : { ...r, learning: r.learning + 1 }));
    setIndex((i) => i + 1); setFlipped(false);
  };
  const move = (step: number) => { setIndex((i) => Math.min(Math.max(i + step, 0), order.length)); setFlipped(false); };

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finished || !card) return;
      if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlipped((f) => !f); }
      else if (e.key === 'ArrowRight') move(1);
      else if (e.key === 'ArrowLeft') move(-1);
      else if (e.key.toLowerCase() === 'k' && flipped) answer(true);
      else if (e.key.toLowerCase() === 'l' && flipped) answer(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!deck) return <NotFound inApp />;
  const learningCount = deck.cards.filter((c) => !c.known).length;

  return (
    <div className="study">
      <p className="crumb"><Link to={`/app/flashcards/${deck.id}`}>← {deck.name}</Link></p>

      {deck.cards.length === 0 ? (
        <Card><p className="empty">This deck has no cards yet. <Link to={`/app/flashcards/${deck.id}`}>Add some cards</Link> first.</p></Card>
      ) : order.length === 0 ? (
        <Card>
          <p className="empty">You know every card in this deck! 🎉</p>
          <div className="row center"><button className="btn primary" onClick={() => start(true, false)}>Study all cards again</button></div>
        </Card>
      ) : finished ? (
        <Card>
          <h1>Round complete</h1>
          <p className="muted">You knew <b>{result.knew}</b> and are still learning <b>{result.learning}</b> of {order.length} cards.</p>
          <div className="row mt">
            {learningCount > 0 && <button className="btn primary" onClick={() => start(true, true)}>Practise the {learningCount} I'm still learning</button>}
            <button className="btn" onClick={() => start(true, false)}>Study all again (shuffled)</button>
            <Link to={`/app/flashcards/${deck.id}`} className="btn ghost">Back to deck</Link>
          </div>
        </Card>
      ) : card && (
        <>
          <div className="study-bar">
            <span className="muted small">Card {index + 1} of {order.length}{onlyLearning ? ' · still learning only' : ''}</span>
            <button className="btn sm ghost" onClick={() => start(true)}>Shuffle</button>
          </div>
          <div className="progress"><i style={{ width: `${(index / order.length) * 100}%` }} /></div>

          <button className={`flash ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(!flipped)} aria-label={flipped ? 'Show front' : 'Show answer'}>
            <span className="flash-in">
              <span className="face front"><small>Front</small>{card.front}</span>
              <span className="face back"><small>Back</small>{card.back}</span>
            </span>
          </button>

          {flipped ? (
            <div className="row center">
              <button className="btn learning" onClick={() => answer(false)}>Still learning</button>
              <button className="btn primary" onClick={() => answer(true)}>I knew it</button>
            </div>
          ) : (
            <div className="row center">
              <button className="btn" onClick={() => move(-1)} disabled={index === 0}>← Back</button>
              <button className="btn primary" onClick={() => setFlipped(true)}>Show answer</button>
              <button className="btn" onClick={() => move(1)}>Skip →</button>
            </div>
          )}
          <p className="small muted center mt-sm">Tip: Space flips the card. After flipping, press K if you knew it or L if you're still learning.</p>
        </>
      )}
    </div>
  );
}

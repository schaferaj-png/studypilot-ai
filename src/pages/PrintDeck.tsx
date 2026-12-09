// PrintDeck.tsx — print a deck as cut-out flashcards, or save it as a PDF (a Pro feature).
// It uses your browser's own print window, so "Save as PDF" works on every computer and phone.
import { Link, useParams } from 'react-router';
import type { StudyStore } from '../lib/useStudyData';
import { usePro } from '../lib/pro';
import { ProGate } from '../components/pro/ProGate';
import { NotFound } from './NotFound';

export function PrintDeck({ store }: { store: StudyStore }) {
  const { deckId } = useParams();
  const { isPro, loading } = usePro();
  const deck = store.data.decks.find((d) => d.id === deckId);
  if (!deck) return <NotFound inApp />;
  if (loading) return <p className="empty">Loading…</p>;

  return (
    <>
      <p className="crumb"><Link to={`/app/flashcards/${deck.id}`}>← {deck.name}</Link></p>
      {!isPro ? (
        <ProGate feature="Printing flashcards">
          <p className="muted">Print any deck as cut-out cards (question on the left, answer on the right), or save it as a PDF to study offline.</p>
        </ProGate>
      ) : (
        <>
          <div className="head print-head">
            <div><h1>{deck.name}</h1><p className="sub no-print">{deck.cards.length} cards. Cut along the dashed lines, then fold each strip in half.</p></div>
            <button className="btn primary no-print" onClick={() => window.print()} disabled={!deck.cards.length}>Print or save as PDF</button>
          </div>
          {deck.cards.length ? (
            <div className="print-sheet">
              {deck.cards.map((c, i) => (
                <div key={c.id} style={{ display: 'contents' }}>
                  <div className="pc front"><div><small>Q{i + 1}</small>{c.front}</div></div>
                  <div className="pc"><div><small>A{i + 1}</small>{c.back}</div></div>
                </div>
              ))}
            </div>
          ) : <p className="empty">This deck has no cards yet.</p>}
        </>
      )}
    </>
  );
}

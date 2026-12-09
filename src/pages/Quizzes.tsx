// Quizzes.tsx — start a quiz from any deck, and see your past scores.
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import type { StudyStore } from '../lib/useStudyData';
import type { ToastApi } from '../components/Toast';
import { formatDate } from '../lib/dates';
import { Card, Empty, PageHeader, SubjectDot } from '../components/ui';

const pct = (score: number, total: number) => Math.round((score / total) * 100);

export function Quizzes({ store, notify }: { store: StudyStore; notify: ToastApi['notify'] }) {
  const { data, update } = store;
  const navigate = useNavigate();
  const ready = data.decks.filter((d) => d.cards.length >= 2);
  const [deckId, setDeckId] = useState(ready[0]?.id ?? '');
  const [count, setCount] = useState('10');
  const [filter, setFilter] = useState('all');
  const subject = (id: string | null) => data.subjects.find((s) => s.id === id);

  const start = (e: FormEvent) => {
    e.preventDefault();
    if (deckId) navigate(`/app/quizzes/${deckId}?count=${count}`);
  };

  const results = [...data.quizResults].reverse().filter((q) => filter === 'all' || q.subjectId === filter);
  // Average score for each subject that has quizzes.
  const averages = data.subjects.map((s) => {
    const qs = data.quizResults.filter((q) => q.subjectId === s.id);
    return { s, n: qs.length, avg: qs.length ? Math.round(qs.reduce((a, q) => a + q.score / q.total, 0) / qs.length * 100) : 0 };
  }).filter((x) => x.n > 0);

  return (
    <>
      <PageHeader title="Quizzes" subtitle="Test yourself with multiple-choice questions made from your flashcard decks." />
      <div className="grid g2">
        <Card title="Start a quiz">
          {ready.length ? (
            <form className="form" onSubmit={start}>
              <div className="f3">
                <label>Deck
                  <select value={deckId} onChange={(e) => setDeckId(e.target.value)}>
                    {data.subjects.map((s) => {
                      const decks = ready.filter((d) => d.subjectId === s.id);
                      return decks.length ? (
                        <optgroup key={s.id} label={s.name}>
                          {decks.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.cards.length} cards)</option>)}
                        </optgroup>
                      ) : null;
                    })}
                  </select>
                </label>
                <label>Questions
                  <select value={count} onChange={(e) => setCount(e.target.value)}>
                    <option value="5">5</option><option value="10">10</option><option value="20">20</option><option value="999">All cards</option>
                  </select>
                </label>
              </div>
              <div><button className="btn primary">Start quiz</button></div>
              <p className="small muted tight">Each question shows an answer from your deck, and you pick the matching term. Questions are made by simple rules from your own cards, not by AI.</p>
            </form>
          ) : <Empty>You need a deck with at least 2 cards. Make one in Flashcards first.</Empty>}
        </Card>

        <Card title="Average by subject">
          {averages.length ? (
            <div className="hbars">
              {averages.map(({ s, n, avg }) => (
                <div key={s.id} className="hbar">
                  <span className="name"><SubjectDot subject={s} /> {s.name}</span>
                  <span className="track"><i style={{ width: `${avg}%`, background: s.color }} /></span>
                  <b>{avg}%</b>
                  <span className="sr-only">{n} quizzes</span>
                </div>
              ))}
            </div>
          ) : <Empty>Take a quiz to see your averages here.</Empty>}
        </Card>
      </div>

      <Card title="Score history" className="mt">
        {data.subjects.length > 1 && (
          <div className="chips" role="group" aria-label="Filter by subject">
            <button className="chip" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All</button>
            {data.subjects.map((s) => <button key={s.id} className="chip" aria-pressed={filter === s.id} onClick={() => setFilter(s.id)}>{s.name}</button>)}
          </div>
        )}
        <ul className="list">
          {results.map((q) => {
            const p = pct(q.score, q.total);
            const deck = data.decks.find((d) => d.id === q.deckId);
            return (
              <li key={q.id} className="item">
                <SubjectDot subject={subject(q.subjectId)} />
                <span className="grow">{deck?.name ?? 'Deleted deck'}<span className="meta">{subject(q.subjectId)?.name ?? 'Deleted subject'} · {formatDate(q.date)}</span></span>
                <span className={`score ${p >= 80 ? 'good' : p < 60 ? 'low' : ''}`}>{q.score}/{q.total} · {p}%</span>
                <button className="x" aria-label="Delete this result" title="Delete" onClick={() => {
                  const before = data;
                  update((d) => ({ ...d, quizResults: d.quizResults.filter((x) => x.id !== q.id) }));
                  notify('Result deleted', () => update(() => before));
                }}>×</button>
              </li>
            );
          })}
        </ul>
        {!results.length && <Empty>No quiz results yet.</Empty>}
      </Card>
    </>
  );
}

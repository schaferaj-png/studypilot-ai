// QuizRun.tsx — answering a quiz, one question at a time, then your score.
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import type { StudyStore } from '../lib/useStudyData';
import { buildQuiz, type Question } from '../lib/quiz';
import { today } from '../lib/dates';
import { newId } from '../lib/ids';
import { Card } from '../components/ui';
import { NotFound } from './NotFound';

export function QuizRun({ store }: { store: StudyStore }) {
  const { deckId } = useParams();
  const [params] = useSearchParams();
  const { data, update } = store;
  const deck = data.decks.find((d) => d.id === deckId);
  const count = Number(params.get('count')) || 10;

  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);

  const begin = () => {
    if (!deck) return;
    setQuestions(buildQuiz(data, deck, count)); setIndex(0); setPicked(null); setAnswers([]);
  };
  useEffect(begin, [deckId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!deck) return <NotFound inApp />;
  if (deck.cards.length < 2) return <Card><p className="empty">This deck needs at least 2 cards for a quiz. <Link to={`/app/flashcards/${deck.id}`}>Add cards</Link></p></Card>;
  if (!questions.length) return null;

  const q = questions[index];
  const done = answers.length === questions.length;
  const score = answers.filter(Boolean).length;

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    setAnswers((a) => [...a, i === q.answer]);
  };

  const next = () => {
    if (index + 1 < questions.length) { setIndex(index + 1); setPicked(null); return; }
    // Last question: save the score, and mark missed cards as "still learning".
    const missed = new Set(questions.filter((_, i) => !answers[i]).map((x) => x.cardId));
    update((d) => ({
      ...d,
      quizResults: [...d.quizResults, { id: newId(), subjectId: deck.subjectId, deckId: deck.id, date: today(), score, total: questions.length }],
      decks: d.decks.map((k) => (k.id === deck.id ? { ...k, cards: k.cards.map((c) => (missed.has(c.id) ? { ...c, known: false } : c)) } : k)),
    }));
    setIndex(questions.length);
  };

  if (done && index >= questions.length) {
    const p = Math.round((score / questions.length) * 100);
    const missed = questions.filter((_, i) => !answers[i]);
    return (
      <div className="study">
        <p className="crumb"><Link to="/app/quizzes">← All quizzes</Link></p>
        <Card>
          <p className="muted tight">{deck.name}</p>
          <div className="big-score">{score} / {questions.length}</div>
          <p className="muted">{p}% correct. {p >= 80 ? 'Great work!' : p >= 50 ? 'Good start. Review the ones you missed below.' : 'Keep going. Studying the missed cards will help most.'} Your score is saved.</p>
          {missed.length > 0 && (
            <>
              <h3 className="mt">Review what you missed</h3>
              <ul className="list">
                {missed.map((m) => (
                  <li key={m.cardId} className="item"><span className="grow"><b>{m.options[m.answer]}</b><span className="muted small">{m.prompt}</span></span></li>
                ))}
              </ul>
              <p className="small muted">These cards are now marked “still learning” in your deck.</p>
            </>
          )}
          <div className="row mt">
            <button className="btn primary" onClick={begin}>Take a new quiz on this deck</button>
            {missed.length > 0 && <Link className="btn" to={`/app/flashcards/${deck.id}/study`}>Study this deck</Link>}
            <Link className="btn ghost" to="/app/quizzes">Back to quizzes</Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="study">
      <p className="crumb"><Link to="/app/quizzes">← Quit quiz</Link></p>
      <div className="study-bar"><span className="muted small">{deck.name} · Question {index + 1} of {questions.length}</span><span className="muted small">Score {score}</span></div>
      <div className="progress"><i style={{ width: `${(index / questions.length) * 100}%` }} /></div>
      <Card className="mt-sm">
        <p className="small muted tight">Which term matches this?</p>
        <h2 className="quiz-q">{q.prompt}</h2>
        <div className="options">
          {q.options.map((o, i) => (
            <button key={i} className={`opt ${picked === null ? '' : i === q.answer ? 'right' : i === picked ? 'wrong' : ''}`}
              disabled={picked !== null} onClick={() => choose(i)}>
              <span className="opt-letter">{String.fromCharCode(65 + i)}</span>{o}
            </button>
          ))}
        </div>
        {picked !== null && (
          <div className="row quiz-next">
            <p className={`feedback ${picked === q.answer ? 'good' : 'bad'}`} role="status">
              {picked === q.answer ? 'Correct!' : `Not quite. The answer is “${q.options[q.answer]}”.`}
            </p>
            <button className="btn primary" onClick={next} autoFocus>{index + 1 < questions.length ? 'Next question →' : 'See my score'}</button>
          </div>
        )}
      </Card>
    </div>
  );
}

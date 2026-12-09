// Progress.tsx — the big picture: your study calendar, streaks, time per subject,
// quiz scores over time and how many flashcards you've mastered.
// Everything is worked out from data you've already entered. Nothing is estimated.
import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import type { StudyStore } from '../lib/useStudyData';
import { addDays, daysBetween, formatDate, formatMinutes, today } from '../lib/dates';
import { Card, Empty, PageHeader, SubjectDot } from '../components/ui';

const WEEKS = 18;

/** Longest run of days in a row with at least one study session. */
function streaks(days: Set<string>, t: string) {
  const sorted = [...days].sort();
  let longest = 0, run = 0, prev = '';
  for (const d of sorted) {
    run = prev && daysBetween(prev, d) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run); prev = d;
  }
  let current = 0;
  let d = days.has(t) ? t : addDays(t, -1);
  while (days.has(d)) { current++; d = addDays(d, -1); }
  return { longest, current };
}

export function Progress({ store }: { store: StudyStore }) {
  const { data } = store;
  // On small screens the calendar scrolls sideways: start at this week, not 18 weeks ago.
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = scrollRef.current; if (el) el.scrollLeft = el.scrollWidth; }, []);
  const t = today();
  const perDay = new Map<string, number>();
  for (const s of data.sessions) perDay.set(s.date, (perDay.get(s.date) ?? 0) + s.minutes);
  const total = data.sessions.reduce((n, s) => n + s.minutes, 0);
  const last30 = data.sessions.filter((s) => daysBetween(s.date, t) < 30 && s.date <= t).reduce((n, s) => n + s.minutes, 0);
  const { longest, current } = streaks(new Set([...perDay.keys()].filter((d) => d <= t)), t);
  const cards = data.decks.flatMap((d) => d.cards);
  const known = cards.filter((c) => c.known).length;
  const quizzes = [...data.quizResults].sort((a, b) => a.date.localeCompare(b.date));
  const avg = quizzes.length ? Math.round(quizzes.reduce((n, q) => n + q.score / Math.max(q.total, 1), 0) / quizzes.length * 100) : null;
  const doneAssignments = data.assignments.filter((a) => a.done).length;
  const overdue = data.assignments.filter((a) => !a.done && a.dueDate < t).length;

  // Calendar: WEEKS columns, Monday at the top, ending with the current week.
  const dow = (new Date().getDay() + 6) % 7; // 0 = Monday
  const start = addDays(t, -dow - (WEEKS - 1) * 7);
  const cells = Array.from({ length: WEEKS * 7 }, (_, i) => addDays(start, i));
  const maxDay = Math.max(30, ...cells.map((d) => perDay.get(d) ?? 0));
  const level = (m: number) => (m <= 0 ? 0 : Math.min(4, Math.ceil((m / maxDay) * 4)));
  const monthLabels = Array.from({ length: WEEKS }, (_, w) => {
    const d = cells[w * 7];
    const prev = w ? cells[(w - 1) * 7] : '';
    return !prev || d.slice(5, 7) !== prev.slice(5, 7) ? new Date(`${d}T12:00`).toLocaleDateString(undefined, { month: 'short' }) : '';
  });

  // Time per subject, last 30 days.
  const bySubject = data.subjects.map((s) => ({
    subject: s,
    minutes: data.sessions.filter((x) => x.subjectId === s.id && daysBetween(x.date, t) < 30 && x.date <= t).reduce((n, x) => n + x.minutes, 0),
  })).filter((x) => x.minutes > 0).sort((a, b) => b.minutes - a.minutes);
  const maxSubject = Math.max(1, ...bySubject.map((x) => x.minutes));

  const recentQuizzes = quizzes.slice(-12);
  const deckName = (id: string | null) => data.decks.find((d) => d.id === id)?.name ?? 'Deleted deck';

  return (
    <>
      <PageHeader title="Your progress" subtitle="Everything here comes from the study time, quizzes and cards you've logged." />

      <div className="tiles mb">
        <div className="card tile"><div className="k">Total study time</div><div className="v">{formatMinutes(total)}</div><div className="d">{formatMinutes(last30)} in the last 30 days</div></div>
        <div className="card tile"><div className="k">Streak</div><div className="v">{current} {current === 1 ? 'day' : 'days'}</div><div className="d">Best ever: {longest} {longest === 1 ? 'day' : 'days'}</div></div>
        <div className="card tile"><div className="k">Flashcards mastered</div><div className="v">{known} / {cards.length}</div><div className="d">{cards.length ? `${Math.round(known / cards.length * 100)}% marked “I knew it”` : 'No cards yet'}</div></div>
        <div className="card tile"><div className="k">Assignments done</div><div className="v">{doneAssignments} / {data.assignments.length}</div><div className={`d ${overdue ? 'late' : ''}`}>{overdue ? `${overdue} overdue` : 'Nothing overdue'}</div></div>
      </div>

      <Card title="Study calendar" className="mb" action={<span className="small muted">Last {WEEKS} weeks</span>}>
        <div className="heat-wrap">
          <div className="heat-days" aria-hidden="true"><span>Mon</span><span /><span>Wed</span><span /><span>Fri</span><span /><span /></div>
          <div className="heat-scroll" ref={scrollRef}>
            <div className="heat-months" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${WEEKS}, var(--cell))` }}>
              {monthLabels.map((m, i) => <span key={i}>{m}</span>)}
            </div>
            <div className="heat" role="img" aria-label={`Study calendar. ${perDay.size} days with study time logged.`}
              style={{ gridTemplateColumns: `repeat(${WEEKS}, var(--cell))` }}>
              {cells.map((d) => {
                const m = perDay.get(d) ?? 0;
                const future = d > t;
                return <span key={d} className={`hc l${future ? 'x' : level(m)} ${d === t ? 'now' : ''}`}
                  title={future ? '' : `${formatDate(d)}: ${m ? `${m} min` : 'no study time'}`} />;
              })}
            </div>
          </div>
        </div>
        <div className="heat-legend small muted"><span>Less</span>{[0, 1, 2, 3, 4].map((l) => <span key={l} className={`hc l${l}`} />)}<span>More</span></div>
      </Card>

      <div className="grid g2">
        <Card title="Time by subject, last 30 days">
          {bySubject.length ? (
            <div className="hbars">
              {bySubject.map(({ subject, minutes }) => (
                <div key={subject.id} className="hbar" title={`${subject.name}: ${formatMinutes(minutes)}`}>
                  <span className="name"><SubjectDot subject={subject} />{subject.name}</span>
                  <span className="track"><i style={{ width: `${(minutes / maxSubject) * 100}%`, background: subject.color }} /></span>
                  <b>{formatMinutes(minutes)}</b>
                </div>
              ))}
            </div>
          ) : <Empty>No study time in the last 30 days. <Link to="/app/focus">Start a focus session</Link>.</Empty>}
        </Card>

        <Card title="Quiz scores over time">
          {recentQuizzes.length ? (
            <>
              <div className="qchart" role="img" aria-label={`Last ${recentQuizzes.length} quiz scores: ${recentQuizzes.map((q) => `${Math.round(q.score / Math.max(q.total, 1) * 100)}%`).join(', ')}`}>
                {recentQuizzes.map((q) => {
                  const pct = Math.round(q.score / Math.max(q.total, 1) * 100);
                  return (
                    <div key={q.id} className="qbar" title={`${deckName(q.deckId)} · ${formatDate(q.date)}: ${q.score}/${q.total} (${pct}%)`}>
                      <b>{pct}</b><i style={{ height: `${Math.max(pct, 2)}%` }} />
                    </div>
                  );
                })}
              </div>
              <p className="small muted">Average {avg}% across {quizzes.length} {quizzes.length === 1 ? 'quiz' : 'quizzes'}. Hover a bar to see the deck and date.</p>
            </>
          ) : <Empty>No quizzes yet. <Link to="/app/quizzes">Take your first quiz</Link>.</Empty>}
        </Card>

        <Card title="Flashcard decks">
          {data.decks.length ? (
            <ul className="list">
              {data.decks.map((d) => {
                const k = d.cards.filter((c) => c.known).length;
                const pct = d.cards.length ? Math.round(k / d.cards.length * 100) : 0;
                return (
                  <li key={d.id} className="item deck-progress">
                    <Link className="plain-link grow" to={`/app/flashcards/${d.id}/study`}>{d.name}
                      <span className="progress" aria-hidden="true"><i style={{ width: `${pct}%` }} /></span>
                    </Link>
                    <b>{k}/{d.cards.length}</b>
                  </li>
                );
              })}
            </ul>
          ) : <Empty>No decks yet. <Link to="/app/flashcards">Make a deck</Link>.</Empty>}
        </Card>

        <Card title="Your best days">
          {perDay.size ? (
            <ul className="list">
              {[...perDay.entries()].filter(([d]) => d <= t).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([d, m], i) => (
                <li key={d} className="item"><span className="fc-num">#{i + 1}</span><span className="grow">{formatDate(d)}</span><b>{formatMinutes(m)}</b></li>
              ))}
            </ul>
          ) : <Empty>Log some study time to see your best days here.</Empty>}
        </Card>
      </div>
    </>
  );
}

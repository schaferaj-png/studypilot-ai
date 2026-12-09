// ComingSoon.tsx — honest placeholder pages for features we build in later stages.
// They show your existing data read-only, and say plainly what is not built yet.
import type { PageId } from '../types';
import type { StudyStore } from '../lib/useStudyData';
import { formatDate, relativeDay, today } from '../lib/dates';
import { Card, PageHeader, SubjectDot } from '../components/ui';

const PLANS: Record<Exclude<PageId, 'dashboard'>, { title: string; stage: number; intro: string; coming: string[] }> = {
  subjects: { title: 'Subjects', stage: 2, intro: 'Each class gets its own space for assignments, flashcards and study time.',
    coming: ['Create, rename, recolour and delete subjects', 'Add, edit and delete assignments for each subject', 'See everything for one subject on one page'] },
  flashcards: { title: 'Flashcards', stage: 3, intro: 'Build your own decks and study them with flip cards.',
    coming: ['Create, edit and delete decks and cards', 'Study mode with flip cards and “I know it” tracking', 'Optional: Claude writes cards from your notes, clearly labelled'] },
  quizzes: { title: 'Quizzes', stage: 4, intro: 'Test yourself with multiple-choice questions made from your decks.',
    coming: ['Take a quiz from any deck', 'See your score and review what you missed', 'Score history by subject'] },
  planner: { title: 'Study planner', stage: 5, intro: 'A day-by-day schedule of study blocks you can tick off.',
    coming: ['Add, edit, move and delete study blocks', 'Week view with time planned per day', 'Build a plan that counts down to a test date'] },
};

export function ComingSoon({ page, store }: { page: Exclude<PageId, 'dashboard'>; store: StudyStore }) {
  const plan = PLANS[page];
  const { data } = store;
  const subject = (id: string | null) => data.subjects.find((s) => s.id === id);
  const t = today();

  return (
    <>
      <PageHeader title={plan.title} subtitle={plan.intro} />
      <div className="grid g2">
        <Card title={`Coming in stage ${plan.stage}`}>
          <p className="muted tight">This page shows your data but can't change it yet. These parts come next:</p>
          <ul className="bullets">{plan.coming.map((c) => <li key={c}>{c}</li>)}</ul>
        </Card>

        <Card title="Preview of your data">
          <ul className="list">
            {page === 'subjects' && data.subjects.map((s) => (
              <li key={s.id} className="item"><SubjectDot subject={s} /><span className="grow">{s.name}<span className="meta">{s.teacher}</span></span>
                <span className="muted small">{data.assignments.filter((a) => a.subjectId === s.id && !a.done).length} open assignments</span></li>
            ))}
            {page === 'flashcards' && data.decks.map((d) => (
              <li key={d.id} className="item"><SubjectDot subject={subject(d.subjectId)} /><span className="grow">{d.name}<span className="meta">{subject(d.subjectId)?.name}</span></span>
                <span className="muted small">{d.cards.filter((c) => c.known).length} of {d.cards.length} known</span></li>
            ))}
            {page === 'quizzes' && [...data.quizResults].reverse().map((q) => (
              <li key={q.id} className="item"><SubjectDot subject={subject(q.subjectId)} /><span className="grow">{data.decks.find((d) => d.id === q.deckId)?.name ?? 'Quiz'}<span className="meta">{formatDate(q.date)}</span></span>
                <b>{q.score}/{q.total}</b></li>
            ))}
            {page === 'planner' && data.tasks.filter((k) => k.date >= t).sort((a, b) => a.date.localeCompare(b.date)).map((k) => (
              <li key={k.id} className="item"><SubjectDot subject={subject(k.subjectId)} /><span className="grow">{k.title}<span className="meta">{relativeDay(k.date)} · {k.minutes} min</span></span>
                {k.done && <span className="badge">Done</span>}</li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

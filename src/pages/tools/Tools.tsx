// Tools.tsx — free calculators anyone can use without an account.
// They bring students in from search engines; each one ends with a Cramm sign-up box.
import { useState } from 'react';
import { Link } from 'react-router';
import { PublicShell, ToolCta, usePageMeta } from './PublicShell';

const num = (s: string) => (s.trim() === '' ? NaN : Number(s));
const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

export function ToolsIndex() {
  usePageMeta('Free study tools for students · Cramm', 'Free final grade and GPA calculators for high school and college students. No sign-up needed.');
  return (
    <PublicShell>
      <h1 className="text-4xl font-extrabold tracking-tight">Free study tools</h1>
      <p className="mt-2 text-muted">Quick calculators for students. No account needed.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link to="/tools/final-grade-calculator" className="card block no-underline">
          <h2 className="text-lg font-bold">Final grade calculator</h2>
          <p className="mt-1 text-muted">What do I need on my final to get the grade I want?</p>
        </Link>
        <Link to="/tools/gpa-calculator" className="card block no-underline">
          <h2 className="text-lg font-bold">GPA calculator</h2>
          <p className="mt-1 text-muted">Work out your semester and overall GPA on a 4.0 scale.</p>
        </Link>
      </div>
      <ToolCta text="Ace the test, not just the math" />
    </PublicShell>
  );
}

export function FinalGradeCalculator() {
  usePageMeta('Final Grade Calculator: what do I need on my final? · Cramm',
    'Enter your current grade, the weight of your final exam and the grade you want. See the score you need on the final, free and instantly.');
  const [current, setCurrent] = useState('88');
  const [weight, setWeight] = useState('20');
  const [goal, setGoal] = useState('90');
  const c = num(current), w = num(weight) / 100, g = num(goal);
  const valid = [c, w, g].every(Number.isFinite) && w > 0 && w <= 1;
  const needed = valid ? (g - c * (1 - w)) / w : NaN;

  let verdict = '';
  if (valid) {
    if (needed <= 0) verdict = "You've already got it. Even a 0 on the final keeps you at your goal.";
    else if (needed <= 100) verdict = needed > 90 ? "It's doable, but you'll need a strong final. Start reviewing early." : 'Very doable with steady review.';
    else verdict = "That's more than 100%, so it isn't possible on the final alone unless there's extra credit. Try a lower goal.";
  }

  return (
    <PublicShell>
      <h1 className="text-4xl font-extrabold tracking-tight">Final grade calculator</h1>
      <p className="mt-2 text-muted">Find out what you need on your final exam to get the grade you want in the class.</p>
      <div className="card mt-8">
        <form className="form" onSubmit={(e) => e.preventDefault()}>
          <div className="f3">
            <label>Current grade (%)<input type="number" inputMode="decimal" step="any" value={current} onChange={(e) => setCurrent(e.target.value)} /></label>
            <label>Final is worth (%)<input type="number" inputMode="decimal" step="any" min={1} max={100} value={weight} onChange={(e) => setWeight(e.target.value)} /></label>
            <label>Grade you want (%)<input type="number" inputMode="decimal" step="any" value={goal} onChange={(e) => setGoal(e.target.value)} /></label>
          </div>
        </form>
        <div className="mt-6 rounded-2xl bg-soft p-5" aria-live="polite">
          {valid ? (
            <>
              <p className="text-sm font-semibold text-muted">You need on the final</p>
              <p className="text-5xl font-extrabold">{round(Math.max(needed, 0), 1)}%</p>
              <p className="mt-2">{verdict}</p>
            </>
          ) : <p>Fill in all three numbers. The final's weight must be between 1 and 100.</p>}
        </div>
      </div>
      <section className="mt-10">
        <h2 className="text-2xl font-extrabold">How it works</h2>
        <p className="mt-2 text-muted">Your final grade is a mix of your grade so far and your exam score:
          final grade = current × (1 − weight) + exam × weight. Solving for the exam score gives
          needed = (goal − current × (1 − weight)) ÷ weight.</p>
        <p className="mt-2 text-muted">Example: with an 85% now, a final worth 20% and a goal of 90%, you need (90 − 85 × 0.8) ÷ 0.2 = 110%. With a goal of 85% you'd need 85%.</p>
      </section>
      <ToolCta text="Know the score you need? Now make it easy." />
    </PublicShell>
  );
}

const SCALE: Record<string, number> = {
  'A+': 4.0, A: 4.0, 'A-': 3.7, 'B+': 3.3, B: 3.0, 'B-': 2.7, 'C+': 2.3, C: 2.0, 'C-': 1.7, 'D+': 1.3, D: 1.0, 'D-': 0.7, F: 0,
};
interface Course { name: string; grade: string; credits: string }
const blank = (): Course => ({ name: '', grade: 'A', credits: '3' });

export function GpaCalculator() {
  usePageMeta('GPA Calculator (4.0 scale) for high school and college · Cramm',
    'Free GPA calculator. Add your classes, letter grades and credits to get your semester GPA, and your new overall GPA.');
  const [courses, setCourses] = useState<Course[]>([blank(), blank(), blank(), blank()]);
  const [priorGpa, setPriorGpa] = useState('');
  const [priorCredits, setPriorCredits] = useState('');
  const set = (i: number, patch: Partial<Course>) => setCourses(courses.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  const counted = courses.filter((c) => num(c.credits) > 0);
  const credits = counted.reduce((s, c) => s + num(c.credits), 0);
  const points = counted.reduce((s, c) => s + num(c.credits) * SCALE[c.grade], 0);
  const gpa = credits ? points / credits : NaN;
  const pg = num(priorGpa), pc = num(priorCredits);
  const overall = Number.isFinite(pg) && pc > 0 && credits ? (pg * pc + points) / (pc + credits) : NaN;

  return (
    <PublicShell>
      <h1 className="text-4xl font-extrabold tracking-tight">GPA calculator</h1>
      <p className="mt-2 text-muted">Add your classes to see your GPA on the standard 4.0 scale.</p>
      <div className="card mt-8">
        <div className="form">
          {courses.map((c, i) => (
            <div key={i} className="grid grid-cols-[1fr_90px_80px_auto] items-end gap-2">
              <label>{i === 0 ? 'Class' : <span className="sr-only">Class</span>}<input placeholder={`Class ${i + 1}`} value={c.name} onChange={(e) => set(i, { name: e.target.value })} /></label>
              <label>{i === 0 ? 'Grade' : <span className="sr-only">Grade</span>}
                <select value={c.grade} onChange={(e) => set(i, { grade: e.target.value })}>{Object.keys(SCALE).map((g) => <option key={g}>{g}</option>)}</select>
              </label>
              <label>{i === 0 ? 'Credits' : <span className="sr-only">Credits</span>}<input type="number" min={0} step="any" value={c.credits} onChange={(e) => set(i, { credits: e.target.value })} /></label>
              <button type="button" className="btn sm ghost" aria-label="Remove class" disabled={courses.length === 1} onClick={() => setCourses(courses.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          <div><button type="button" className="btn sm" onClick={() => setCourses([...courses, blank()])}>+ Add class</button></div>
          <details>
            <summary className="cursor-pointer font-semibold">Include your GPA so far (optional)</summary>
            <div className="f3 mt-3">
              <label>Current overall GPA<input type="number" min={0} max={4} step="any" value={priorGpa} onChange={(e) => setPriorGpa(e.target.value)} /></label>
              <label>Credits completed<input type="number" min={0} step="any" value={priorCredits} onChange={(e) => setPriorCredits(e.target.value)} /></label>
            </div>
          </details>
        </div>
        <div className="mt-6 grid gap-4 rounded-2xl bg-soft p-5 sm:grid-cols-2" aria-live="polite">
          <div>
            <p className="text-sm font-semibold text-muted">This semester</p>
            <p className="text-5xl font-extrabold">{Number.isFinite(gpa) ? gpa.toFixed(2) : '–'}</p>
            <p className="text-sm text-muted">{credits} credit{credits === 1 ? '' : 's'}</p>
          </div>
          {Number.isFinite(overall) && (
            <div>
              <p className="text-sm font-semibold text-muted">New overall GPA</p>
              <p className="text-5xl font-extrabold">{overall.toFixed(2)}</p>
              <p className="text-sm text-muted">{round(pc + credits)} credits in total</p>
            </div>
          )}
        </div>
      </div>
      <section className="mt-10">
        <h2 className="text-2xl font-extrabold">How GPA is worked out</h2>
        <p className="mt-2 text-muted">Each letter grade is worth points: A = 4.0, A− = 3.7, B+ = 3.3, B = 3.0, and so on down to F = 0.
          Multiply each class's points by its credits, add them up, and divide by your total credits.
          Some schools weight honors or AP classes higher. This calculator uses the unweighted scale.</p>
      </section>
      <ToolCta text="Want a higher GPA next semester?" />
    </PublicShell>
  );
}

// Landing.tsx — the public home page that visitors see first.
// It is built with Tailwind classes: each class is one small style,
// e.g. "text-4xl" = big text, "rounded-2xl" = round corners, "md:" = only on wider screens.
import { Link } from 'react-router';
import { PlanCards } from '../components/pro/plans';
import { PAYMENTS_ON } from '../lib/pro';
import { Logo } from '../components/Icon';

const FEATURES = [
  { title: 'Study dashboard', text: 'Study time, streak, upcoming assignments and quiz scores for your week at a glance, with overdue work flagged.', ready: true },
  { title: 'Focus timer', text: 'Study in focused blocks with breaks. Every finished block is logged to your study time automatically.', ready: true },
  { title: 'Subjects and assignments', text: 'Give each class its own space, and add, edit and tick off its assignments.', ready: true },
  { title: 'Flashcard decks', text: 'Paste your class notes to make a deck in seconds, then study with flip cards that track what you know. Pro adds smart review, which brings back each card right before you\'d forget it.', ready: true },
  { title: 'Practice quizzes', text: 'Turn any deck into a multiple-choice quiz and watch your scores climb.', ready: true },
  { title: 'Study planner', text: 'Plan study blocks week by week, or build a countdown plan to your next test.', ready: true },
];

const STEPS = [
  { n: '1', title: 'Add your classes', text: 'Start with example data or set up your own subjects.' },
  { n: '2', title: 'Log what you study', text: 'Record study sessions and tick off assignments as you finish them.' },
  { n: '3', title: 'Watch your progress', text: 'Your dashboard shows where your time goes and what is due next.' },
];

/** A small drawing of the dashboard, made with plain boxes. */
function DashboardPreview() {
  const bars = [40, 50, 25, 50, 65, 65, 30];
  return (
    <div className="relative rounded-3xl border border-line bg-card p-4 shadow-[0_24px_60px_-20px_rgb(20_70_160/.35)] sm:p-6" aria-hidden="true">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[['Studied this week', '4h 55m'], ['Day streak', '6 days'], ['Due this week', '6'], ['Quiz average', '77%']].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-line p-3">
            <div className="text-xs font-semibold text-muted">{k}</div>
            <div className="text-xl font-extrabold">{v}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-[1.3fr_1fr]">
        <div className="rounded-xl border border-line p-3">
          <div className="text-sm font-bold">Study minutes</div>
          <div className="mt-2 flex h-28 items-end gap-2">
            {bars.map((b, i) => (
              <div key={i} className={`flex-1 rounded-t-md ${i === 6 ? 'bg-brand' : 'bg-brand/40'}`} style={{ height: `${(b / 65) * 100}%` }} />
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-line p-3">
          <div className="text-sm font-bold">Today</div>
          {['Lab report conclusion', 'Review flashcards', 'Read chapter 4'].map((t, i) => (
            <div key={t} className="mt-2 flex items-center gap-2 text-sm">
              <span className={`grid h-4 w-4 place-items-center rounded border ${i === 1 ? 'border-brand bg-brand text-[10px] text-white' : 'border-line'}`}>{i === 1 ? '✓' : ''}</span>
              <span className={i === 1 ? 'text-muted line-through' : ''}>{t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Landing() {
  return (
    <div className="min-h-screen bg-page text-ink">
      {/* Top bar */}
      <header className="sticky top-0 z-10 border-b border-line bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <Link to="/" className="flex items-center gap-2 text-lg font-extrabold">
            <Logo /> Cramm
          </Link>
          <nav className="flex items-center gap-1 sm:gap-3">
            <a href="#features" className="hidden rounded-lg px-3 py-2 font-semibold text-muted hover:text-ink sm:block">Features</a>
            <a href="#pricing" className="hidden rounded-lg px-3 py-2 font-semibold text-muted hover:text-ink sm:block">Pricing</a>
            <Link to="/tools" className="hidden rounded-lg px-3 py-2 font-semibold text-muted hover:text-ink sm:block">Free tools</Link>
            <Link to="/login" className="btn ghost">Log in</Link>
            <Link to="/signup" className="btn primary">Sign up free</Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-b from-soft to-page">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:grid-cols-[1fr_1.15fr] md:py-20">
          <div>
            <span className="badge">Free for students · Early version</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight text-balance sm:text-5xl">
              Your study week, planned and on track.
            </h1>
            <p className="mt-4 max-w-xl text-lg text-muted">
              Cramm keeps your study time, assignments and quiz scores in one clean dashboard,
              so you always know what to do next.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/signup" className="btn primary">Create your free account</Link>
              <a href="#features" className="btn">See features</a>
            </div>
            <p className="mt-4 text-sm text-muted">Free to use. Works on your phone too: add it to your home screen like an app.</p>
          </div>
          <DashboardPreview />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
        <h2 className="text-3xl font-extrabold tracking-tight">Everything for your classes in one place</h2>
        <p className="mt-2 max-w-2xl text-muted">Everything a student needs to stay organised, in one clean app. Your account and data are private to you, and you can download or delete them any time.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-bold">{f.title}</h3>
                <span className={`badge ${f.ready ? '' : 'plain'}`}>{f.ready ? 'Available' : 'Coming soon'}</span>
              </div>
              <p className="mt-2 text-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-20 border-y border-line bg-card">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl font-extrabold tracking-tight">How it works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="flex gap-4">
                <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-brand text-lg font-extrabold text-white">{s.n}</span>
                <div>
                  <h3 className="text-lg font-bold">{s.title}</h3>
                  <p className="mt-1 text-muted">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
        <h2 className="text-3xl font-extrabold tracking-tight">Pricing</h2>
        <p className="mt-2 max-w-2xl text-muted">{PAYMENTS_ON ? 'Cramm is free. Cramm Pro adds a few extras on top, and you can cancel any time.' : "Cramm is free. A Pro plan with extras is on the way. It isn't for sale yet, so you can't be charged."}</p>
        <div className="mt-8"><PlanCards proAction={<Link to="/signup" className="btn primary">{PAYMENTS_ON ? 'Sign up free, then upgrade' : 'Sign up free, then join the waitlist'}</Link>} /></div>
      </section>

      {/* Call to action */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="rounded-3xl bg-brand px-6 py-12 text-center text-white sm:px-12">
          <h2 className="text-3xl font-extrabold tracking-tight text-balance">Ready to take control of your study week?</h2>
          <p className="mx-auto mt-3 max-w-xl opacity-90">Create a free account and start with example data. It takes under a minute.</p>
          <Link to="/signup" className="btn mt-6 border-white bg-white text-[#1556c4]">Sign up free</Link>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-muted">
          <span className="flex items-center gap-2 font-bold text-ink"><Logo /> Cramm</span>
          <span className="flex flex-wrap gap-4">
            <Link to="/tools/final-grade-calculator">Final grade calculator</Link>
            <Link to="/tools/gpa-calculator">GPA calculator</Link>
            <span>© {new Date().getFullYear()} Cramm</span>
          </span>
        </div>
      </footer>
    </div>
  );
}

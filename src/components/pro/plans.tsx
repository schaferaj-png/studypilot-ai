// plans.tsx — the Free and Pro plans, shown on the landing page and the in-app Pro page.
// Pro is NOT for sale yet. There's no payment system, so nothing here takes money.
// Students can join a waitlist instead, so we can see how many people want it.
import type { ReactNode } from 'react';

export const FREE_FEATURES = [
  'Unlimited subjects, assignments and flashcards',
  'Practice quizzes with scores',
  'Study planner and test-prep plans',
  'Focus timer, weekly goal and streaks',
  'Progress page and study calendar',
  'Search everything, dark mode, phone app',
];

/** Ideas for Pro. These are plans, not finished features. */
export const PRO_FEATURES = [
  'Smart review: cards you get wrong come back sooner (spaced repetition)',
  'Share decks with classmates and study groups',
  'Print flashcards and export to PDF',
  'Sync your planner with Google Calendar',
  'Extra themes and colors',
  'Support Cramm and keep the free plan free',
];

export function PlanCards({ proAction }: { proAction: ReactNode }) {
  return (
    <div className="plans">
      <div className="card plan">
        <h3>Free</h3>
        <p className="price">$0 <span>forever</span></p>
        <p className="muted small">Everything you see in Cramm today.</p>
        <ul className="ticks">{FREE_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
      </div>
      <div className="card plan pro">
        <div className="plan-top"><h3>Cramm Pro</h3><span className="badge plain">Coming soon</span></div>
        <p className="price">Price to be announced</p>
        <p className="muted small">Not for sale yet. Join the waitlist and you'll hear first, with no obligation to buy.</p>
        <ul className="ticks">{PRO_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
        {proAction}
      </div>
    </div>
  );
}

// plans.tsx — the Free and Pro plans, shown on the landing page and the in-app Pro page.
// Only features listed under "Included now" actually exist. "Coming next" are plans.
import type { ReactNode } from 'react';
import { PAYMENTS_ON, PRICE_LABEL } from '../../lib/pro';

export const FREE_FEATURES = [
  'Unlimited subjects, assignments and flashcards',
  'Practice quizzes with scores',
  'Study planner and test-prep plans',
  'Focus timer, weekly goal and streaks',
  'Progress page and study calendar',
  'Search everything, dark mode, phone app',
];

/** Pro features that work today. */
export const PRO_NOW = [
  'Everything in Free',
  'Smart review: cards you get wrong come back sooner, cards you know come back later',
  'Print flashcards or save them as a PDF',
  '5 extra accent colors for the whole app',
  'Support Cramm and keep the free plan free',
];

/** Ideas for later. Not built yet, so they're shown as "coming next". */
export const PRO_NEXT = [
  'Share decks with classmates',
  'Sync your planner with Google Calendar',
];

export function PlanCards({ proAction }: { proAction: ReactNode }) {
  return (
    <div className="plans">
      <div className="card plan">
        <h3>Free</h3>
        <p className="price">$0 <span>forever</span></p>
        <p className="muted small">Everything most students need.</p>
        <ul className="ticks">{FREE_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
      </div>
      <div className="card plan pro">
        <div className="plan-top"><h3>Cramm Pro</h3>{!PAYMENTS_ON && <span className="badge plain">Coming soon</span>}</div>
        <p className="price">{PAYMENTS_ON && PRICE_LABEL ? PRICE_LABEL : 'Price to be announced'}</p>
        <p className="muted small">{PAYMENTS_ON ? 'Cancel any time from your account.' : 'Not for sale yet. Join the waitlist to hear first, with no obligation to buy.'}</p>
        <h4>Included now</h4>
        <ul className="ticks">{PRO_NOW.map((f) => <li key={f}>{f}</li>)}</ul>
        <h4>Coming next</h4>
        <ul className="ticks later">{PRO_NEXT.map((f) => <li key={f}>{f}</li>)}</ul>
        {proAction}
      </div>
    </div>
  );
}

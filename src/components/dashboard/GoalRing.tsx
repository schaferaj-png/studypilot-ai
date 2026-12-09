// GoalRing.tsx — a ring that fills up as you get closer to your weekly study goal.
import { Link } from 'react-router';
import { formatMinutes } from '../../lib/dates';

export function GoalRing({ minutes, goal }: { minutes: number; goal: number }) {
  const pct = Math.min(1, minutes / Math.max(goal, 1));
  const R = 34, C = 2 * Math.PI * R;
  return (
    <div className="card tile goal-tile">
      <svg viewBox="0 0 80 80" className="goal-ring" role="img" aria-label={`${Math.round(pct * 100)}% of weekly goal`}>
        <circle cx="40" cy="40" r={R} className="ring-bg" />
        <circle cx="40" cy="40" r={R} className="ring-fg" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
        <text x="40" y="45" textAnchor="middle" className="ring-text">{Math.round(pct * 100)}%</text>
      </svg>
      <div>
        <div className="k">Weekly goal</div>
        <div className="v">{formatMinutes(minutes)}</div>
        <div className="d">of {formatMinutes(goal)} · <Link to="/app/settings">change</Link></div>
      </div>
    </div>
  );
}

// StatTiles.tsx — the four summary numbers at the top of the dashboard.
import type { AppData } from '../../types';
import { addDays, daysBetween, formatMinutes, today } from '../../lib/dates';

function minutesOn(data: AppData, date: string) {
  return data.sessions.filter((s) => s.date === date).reduce((sum, s) => sum + s.minutes, 0);
}

export function StatTiles({ data }: { data: AppData }) {
  const t = today();

  // Minutes studied in the last 7 days (today included).
  const weekMinutes = data.sessions
    .filter((s) => { const ago = daysBetween(s.date, t); return ago >= 0 && ago < 7; })
    .reduce((sum, s) => sum + s.minutes, 0);

  // Streak: count back day by day while there is study time logged.
  let streak = 0;
  for (let d = minutesOn(data, t) ? t : addDays(t, -1); minutesOn(data, d) > 0; d = addDays(d, -1)) streak++;

  // Open assignments due in the next 7 days, plus any overdue ones.
  const open = data.assignments.filter((a) => !a.done && daysBetween(t, a.dueDate) < 7);
  const overdue = open.filter((a) => a.dueDate < t).length;

  // Average of the last 5 quiz scores.
  const recent = data.quizResults.slice(-5);
  const avg = recent.length
    ? Math.round((recent.reduce((s, q) => s + q.score / q.total, 0) / recent.length) * 100)
    : null;

  const tiles = [
    { label: 'Studied this week', value: formatMinutes(weekMinutes), note: `${data.sessions.length} sessions logged in total` },
    { label: 'Day streak', value: `${streak} ${streak === 1 ? 'day' : 'days'}`, note: minutesOn(data, t) ? 'You studied today' : 'Log time today to keep it going' },
    { label: 'Due this week', value: String(open.length), note: overdue ? `${overdue} overdue` : 'Nothing overdue', warn: overdue > 0 },
    { label: 'Quiz average', value: avg === null ? '–' : `${avg}%`, note: recent.length ? `Last ${recent.length} quizzes` : 'No quizzes yet' },
  ];

  return (
    <div className="tiles">
      {tiles.map((tile) => (
        <div key={tile.label} className="card tile">
          <div className="k">{tile.label}</div>
          <div className="v">{tile.value}</div>
          <div className={`d ${tile.warn ? 'warn-text' : ''}`}>{tile.note}</div>
        </div>
      ))}
    </div>
  );
}

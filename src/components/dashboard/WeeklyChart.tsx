// WeeklyChart.tsx — a bar chart of minutes studied on each of the last 7 days.
// Each bar is just a <div> whose height is set from the number of minutes.
import type { AppData } from '../../types';
import { addDays, formatDate, today } from '../../lib/dates';

export function WeeklyChart({ data }: { data: AppData }) {
  const t = today();
  const days = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
  const minutes = days.map((d) => data.sessions.filter((s) => s.date === d).reduce((sum, s) => sum + s.minutes, 0));
  const max = Math.max(30, ...minutes);

  return (
    <div className="chart" role="img" aria-label={`Minutes studied per day: ${days.map((d, i) => `${formatDate(d, 'weekday')} ${minutes[i]}`).join(', ')}`}>
      {days.map((d, i) => (
        <div key={d} className={`bar ${d === t ? 'today' : ''}`}>
          <b>{minutes[i] || ''}</b>
          <i style={{ height: `${Math.round((minutes[i] / max) * 100)}%` }} />
          <span>{d === t ? 'Today' : formatDate(d, 'weekday')}</span>
        </div>
      ))}
    </div>
  );
}

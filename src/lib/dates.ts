// dates.ts — small helpers for working with "YYYY-MM-DD" dates.
import type { DateString } from '../types';

const pad = (n: number) => String(n).padStart(2, '0');

export function toDateString(d: Date): DateString {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Today's date in your own time zone. */
export const today = (): DateString => toDateString(new Date());

function toLocalDate(s: DateString): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(s: DateString, days: number): DateString {
  const d = toLocalDate(s);
  d.setDate(d.getDate() + days);
  return toDateString(d);
}

/** How many days from a to b (negative if b is earlier). */
export function daysBetween(a: DateString, b: DateString): number {
  return Math.round((toLocalDate(b).getTime() - toLocalDate(a).getTime()) / 86_400_000);
}

export function formatDate(s: DateString, style: 'short' | 'weekday' = 'short'): string {
  const opts: Intl.DateTimeFormatOptions =
    style === 'weekday' ? { weekday: 'short' } : { weekday: 'short', month: 'short', day: 'numeric' };
  return toLocalDate(s).toLocaleDateString(undefined, opts);
}

/** "Today", "Tomorrow", "in 3 days", "2 days ago"… */
export function relativeDay(s: DateString): string {
  const n = daysBetween(today(), s);
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  if (n === -1) return 'Yesterday';
  return n > 0 ? `in ${n} days` : `${-n} days ago`;
}

/** 95 → "1h 35m" */
export function formatMinutes(m: number): string {
  if (m < 60) return `${m}m`;
  const rest = m % 60;
  return `${Math.floor(m / 60)}h${rest ? ` ${rest}m` : ''}`;
}

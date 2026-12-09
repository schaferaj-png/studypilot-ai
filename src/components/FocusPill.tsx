// FocusPill.tsx — a small running timer shown in the sidebar / top bar on every page.
import { Link } from 'react-router';
import { formatClock, useFocus } from '../lib/focus';

export function FocusPill() {
  const { state, remainingMs } = useFocus();
  if (state.phase !== 'focus' && state.phase !== 'break') return null;
  return (
    <Link to="/app/focus" className={`focus-pill ${state.phase}`} title="Open focus timer">
      <span className="pulse" />{state.pausedAt ? 'Paused' : state.phase === 'focus' ? 'Focus' : 'Break'} {formatClock(remainingMs)}
    </Link>
  );
}

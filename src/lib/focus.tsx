// focus.tsx — the focus timer (a "Pomodoro" timer).
// It lives above all the app pages, so it keeps running while you move
// between pages. It also remembers itself in this browser, so a page reload
// doesn't lose your session. When a focus session ends, the minutes are
// logged as a study session automatically.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { StudyStore } from './useStudyData';
import { today } from './dates';
import { newId } from './ids';

export type Phase = 'idle' | 'focus' | 'break' | 'finished';

interface TimerState {
  phase: Phase;
  subjectId: string;
  taskId: string | null;      // a planner block to tick off when done (optional)
  minutes: number;            // length of this focus or break
  startedAt: number;          // when it started (milliseconds)
  pausedAt: number | null;    // set while paused
  pausedMs: number;           // total time spent paused
  loggedMinutes: number;      // shown on the "finished" screen
}

interface FocusApi {
  state: TimerState;
  remainingMs: number;
  start: (opts: { subjectId: string; taskId: string | null; minutes: number }) => void;
  startBreak: (minutes: number) => void;
  pause: () => void;
  resume: () => void;
  finishEarly: () => void;   // stop now and log the minutes so far
  discard: () => void;       // stop without logging
  reset: () => void;
}

const IDLE: TimerState = { phase: 'idle', subjectId: '', taskId: null, minutes: 25, startedAt: 0, pausedAt: null, pausedMs: 0, loggedMinutes: 0 };
const FocusContext = createContext<FocusApi | null>(null);

/** A short, gentle "ding" made with the browser's sound engine (no sound files needed). */
function chime() {
  try {
    const ctx = new AudioContext();
    [660, 880].forEach((f, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
      const t = ctx.currentTime + i * 0.25;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.start(t); o.stop(t + 0.65);
    });
  } catch { /* sound not available: that's fine */ }
}

export function FocusProvider({ store, userId, children }: { store: StudyStore; userId: string; children: ReactNode }) {
  const key = `studypilot:focus:${userId}`;
  const [state, setState] = useState<TimerState>(() => {
    try { return { ...IDLE, ...JSON.parse(localStorage.getItem(key) ?? '{}') }; } catch { return IDLE; }
  });
  const [now, setNow] = useState(Date.now());
  const baseTitle = useRef(document.title);

  // Remember the timer in this browser.
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* ignore */ } }, [key, state]);

  // Tick once a second while running.
  useEffect(() => {
    if (state.phase !== 'focus' && state.phase !== 'break') return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [state.phase]);

  const elapsedMs = state.phase === 'focus' || state.phase === 'break'
    ? (state.pausedAt ?? now) - state.startedAt - state.pausedMs : 0;
  const remainingMs = Math.max(0, state.minutes * 60_000 - elapsedMs);

  /** Saves a study session (and ticks the planner block) for a finished focus. */
  const log = (minutes: number) => {
    if (minutes < 1 || !state.subjectId) return 0;
    store.update((d) => ({
      ...d,
      sessions: [...d.sessions, { id: newId(), subjectId: state.subjectId, date: today(), minutes: Math.min(minutes, 600) }],
      tasks: state.taskId ? d.tasks.map((k) => (k.id === state.taskId ? { ...k, done: true } : k)) : d.tasks,
    }));
    return minutes;
  };

  // When time runs out.
  useEffect(() => {
    if ((state.phase === 'focus' || state.phase === 'break') && !state.pausedAt && remainingMs === 0) {
      chime();
      if (state.phase === 'focus') {
        const logged = log(state.minutes);
        setState((s) => ({ ...s, phase: 'finished', loggedMinutes: logged }));
      } else {
        setState((s) => ({ ...s, phase: 'idle' }));
      }
    }
  }); // eslint-disable-line react-hooks/exhaustive-deps

  // Show the countdown in the browser tab title.
  useEffect(() => {
    if (state.phase === 'focus' || state.phase === 'break') {
      const m = Math.floor(remainingMs / 60000), s = Math.floor((remainingMs % 60000) / 1000);
      document.title = `${m}:${String(s).padStart(2, '0')} ${state.phase === 'focus' ? 'Focus' : 'Break'} · StudyPilot`;
    } else document.title = baseTitle.current;
  }, [remainingMs, state.phase]);
  useEffect(() => () => { document.title = baseTitle.current; }, []);

  const api: FocusApi = {
    state, remainingMs,
    start: ({ subjectId, taskId, minutes }) => { setNow(Date.now()); setState({ ...IDLE, phase: 'focus', subjectId, taskId, minutes, startedAt: Date.now() }); },
    startBreak: (minutes) => { setNow(Date.now()); setState((s) => ({ ...s, phase: 'break', minutes, startedAt: Date.now(), pausedAt: null, pausedMs: 0 })); },
    pause: () => setState((s) => (s.pausedAt ? s : { ...s, pausedAt: Date.now() })),
    resume: () => { setNow(Date.now()); setState((s) => (s.pausedAt ? { ...s, pausedMs: s.pausedMs + (Date.now() - s.pausedAt), pausedAt: null } : s)); },
    finishEarly: () => {
      const minutes = Math.round(elapsedMs / 60000);
      const logged = state.phase === 'focus' ? log(minutes) : 0;
      setState((s) => (s.phase === 'focus' ? { ...s, phase: 'finished', loggedMinutes: logged } : { ...s, phase: 'idle' }));
    },
    discard: () => setState((s) => ({ ...IDLE, subjectId: s.subjectId, minutes: s.minutes })),
    reset: () => setState((s) => ({ ...IDLE, subjectId: s.subjectId, minutes: s.minutes })),
  };

  return <FocusContext.Provider value={api}>{children}</FocusContext.Provider>;
}

export function useFocus(): FocusApi {
  const ctx = useContext(FocusContext);
  if (!ctx) throw new Error('useFocus must be used inside <FocusProvider>');
  return ctx;
}

export const formatClock = (ms: number) => {
  const total = Math.ceil(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

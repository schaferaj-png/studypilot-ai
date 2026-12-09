// Focus.tsx — the focus timer page.
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import type { StudyStore } from '../lib/useStudyData';
import { formatClock, useFocus } from '../lib/focus';
import { formatMinutes, today } from '../lib/dates';
import { Card, PageHeader, SubjectDot } from '../components/ui';

const LENGTHS = [15, 25, 45, 60];

export function Focus({ store }: { store: StudyStore }) {
  const { data } = store;
  const focus = useFocus();
  const { state, remainingMs } = focus;
  const [params] = useSearchParams();
  const t = today();
  const todayTasks = data.tasks.filter((k) => k.date <= t && !k.done).sort((a, b) => a.date.localeCompare(b.date));
  const presetTask = todayTasks.find((k) => k.id === params.get('task'));

  const [taskId, setTaskId] = useState<string>(presetTask?.id ?? '');
  const [subjectId, setSubjectId] = useState(presetTask?.subjectId ?? (state.subjectId || data.subjects[0]?.id || ''));
  const [minutes, setMinutes] = useState(presetTask ? Math.min(presetTask.minutes, 60) : state.minutes || 25);
  const subject = data.subjects.find((s) => s.id === state.subjectId);
  const task = data.tasks.find((k) => k.id === state.taskId);
  const todayMinutes = data.sessions.filter((s) => s.date === t).reduce((n, s) => n + s.minutes, 0);

  const running = state.phase === 'focus' || state.phase === 'break';
  const total = state.minutes * 60_000;
  const progress = running ? 1 - remainingMs / total : 0;
  const R = 108, C = 2 * Math.PI * R;

  return (
    <>
      <PageHeader title="Focus timer" subtitle="Study in focused blocks with short breaks. Finished blocks are logged to your study time automatically." />
      <div className="grid g2">
        <Card className="focus-card">
          <div className={`focus-ring ${state.phase}`}>
            <svg viewBox="0 0 240 240" aria-hidden="true">
              <circle cx="120" cy="120" r={R} className="ring-bg" />
              <circle cx="120" cy="120" r={R} className="ring-fg" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />
            </svg>
            <div className="focus-center">
              <span className="focus-label">{state.phase === 'focus' ? (state.pausedAt ? 'Paused' : 'Focus') : state.phase === 'break' ? 'Break' : state.phase === 'finished' ? 'Done!' : 'Ready'}</span>
              <span className="focus-time" role="timer" aria-live="off">{running ? formatClock(remainingMs) : state.phase === 'finished' ? `+${state.loggedMinutes}m` : `${minutes}:00`}</span>
              {running && subject && <span className="focus-sub"><SubjectDot subject={subject} /> {subject.name}</span>}
            </div>
          </div>

          {state.phase === 'idle' && (
            data.subjects.length ? (
              <div className="form">
                <label>Work on a planned block (optional)
                  <select value={taskId} onChange={(e) => {
                    const k = todayTasks.find((x) => x.id === e.target.value);
                    setTaskId(e.target.value);
                    if (k) { setSubjectId(k.subjectId); setMinutes(Math.min(k.minutes, 60)); }
                  }}>
                    <option value="">No, just study</option>
                    {todayTasks.map((k) => <option key={k.id} value={k.id}>{k.title} ({k.minutes} min){k.date < t ? ' · earlier' : ''}</option>)}
                  </select>
                </label>
                <label>Subject
                  <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                    {data.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </label>
                <div className="chips" role="group" aria-label="Length">
                  {LENGTHS.map((m) => <button key={m} type="button" className="chip" aria-pressed={minutes === m} onClick={() => setMinutes(m)}>{m} min</button>)}
                </div>
                <button className="btn primary big-btn" onClick={() => focus.start({ subjectId, taskId: taskId || null, minutes })}>Start focusing</button>
              </div>
            ) : <p className="empty">Add a subject first. <Link to="/app/subjects">Go to Subjects</Link></p>
          )}

          {running && (
            <>
              {task && state.phase === 'focus' && <p className="center muted small">Working on: <b>{task.title}</b></p>}
              <div className="row center">
                {state.pausedAt
                  ? <button className="btn primary" onClick={focus.resume}>Resume</button>
                  : <button className="btn primary" onClick={focus.pause}>Pause</button>}
                {state.phase === 'focus'
                  ? <button className="btn" onClick={focus.finishEarly}>Finish & log now</button>
                  : <button className="btn" onClick={focus.finishEarly}>Skip break</button>}
                <button className="btn ghost" onClick={focus.discard}>{state.phase === 'focus' ? 'Cancel' : 'Stop'}</button>
              </div>
              <p className="center small muted">You can switch pages. The timer keeps running and shows at the top.</p>
            </>
          )}

          {state.phase === 'finished' && (
            <div className="form center">
              <p className="tight">{state.loggedMinutes > 0
                ? <>Nice work! <b>{state.loggedMinutes} minutes</b> of {subject?.name ?? 'study'} logged{task ? <> and “{task.title}” ticked off</> : null}.</>
                : 'That was less than a minute, so nothing was logged.'}</p>
              <div className="row center">
                <button className="btn primary" onClick={() => focus.startBreak(5)}>Take a 5-minute break</button>
                <button className="btn" onClick={focus.reset}>Start another session</button>
              </div>
            </div>
          )}
        </Card>

        <Card title="Today">
          <div className="big-num">{formatMinutes(todayMinutes)}</div>
          <p className="muted small tight">studied today</p>
          <h3 className="mt">How it works</h3>
          <ol className="bullets num">
            <li>Pick a subject (or a block from your planner) and a length.</li>
            <li>Study without distractions until the chime.</li>
            <li>The time is added to your study log, and the planner block is ticked off.</li>
            <li>Take a short break, then go again.</li>
          </ol>
          <p className="small muted">Ending early? “Finish & log now” saves the minutes you've done so far.</p>
        </Card>
      </div>
    </>
  );
}

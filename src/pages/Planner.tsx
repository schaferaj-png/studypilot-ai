// Planner.tsx — your study schedule, one week at a time.
import { useState } from 'react';
import type { PlanTask } from '../types';
import type { StudyStore } from '../lib/useStudyData';
import type { ToastApi } from '../components/Toast';
import { addDays, formatDate, formatMinutes, today } from '../lib/dates';
import { Card, PageHeader, SubjectDot } from '../components/ui';
import { TaskForm } from '../components/planner/TaskForm';
import { TestPlanForm } from '../components/planner/TestPlanForm';

/** The Monday of the week that contains `date`. */
function mondayOf(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  const day = new Date(y, m - 1, d).getDay(); // 0 = Sunday
  return addDays(date, day === 0 ? -6 : 1 - day);
}

export function Planner({ store, notify }: { store: StudyStore; notify: ToastApi['notify'] }) {
  const { data, update } = store;
  const t = today();
  const [weekStart, setWeekStart] = useState(mondayOf(t));
  const [panel, setPanel] = useState<'none' | 'add' | 'test'>('none');
  const [addDate, setAddDate] = useState(t);
  const [editingId, setEditingId] = useState<string | null>(null);

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekTasks = data.tasks.filter((k) => k.date >= days[0] && k.date <= days[6]);
  const planned = weekTasks.reduce((n, k) => n + k.minutes, 0);
  const doneMin = weekTasks.filter((k) => k.done).reduce((n, k) => n + k.minutes, 0);
  const overdue = data.tasks.filter((k) => k.date < t && !k.done).sort((a, b) => a.date.localeCompare(b.date));
  const subject = (id: string) => data.subjects.find((s) => s.id === id);

  const saveTask = (task: PlanTask) => {
    const exists = data.tasks.some((k) => k.id === task.id);
    update((d) => ({ ...d, tasks: exists ? d.tasks.map((k) => (k.id === task.id ? task : k)) : [...d.tasks, task] }));
    notify(exists ? 'Study block updated' : `Added to ${formatDate(task.date)}`);
    setEditingId(null); setPanel('none');
    if (task.date < weekStart || task.date > days[6]) setWeekStart(mondayOf(task.date));
  };
  const patch = (id: string, change: Partial<PlanTask>) =>
    update((d) => ({ ...d, tasks: d.tasks.map((k) => (k.id === id ? { ...k, ...change } : k)) }));
  const remove = (task: PlanTask) => {
    const before = data;
    update((d) => ({ ...d, tasks: d.tasks.filter((k) => k.id !== task.id) }));
    notify('Study block deleted', () => update(() => before));
  };

  const renderTask = (k: PlanTask, showDate = false) => editingId === k.id ? (
    <li key={k.id} className="item editing">
      <TaskForm subjects={data.subjects} initial={k} defaultDate={k.date} onSave={saveTask} onCancel={() => setEditingId(null)} />
    </li>
  ) : (
    <li key={k.id} className="item task">
      <label className={`check ${k.done ? 'done' : ''}`}>
        <input type="checkbox" checked={k.done} onChange={() => patch(k.id, { done: !k.done })} />
        <span>{k.title}<span className="meta"><SubjectDot subject={subject(k.subjectId)} /> {subject(k.subjectId)?.name} · {k.minutes} min{showDate ? ` · ${formatDate(k.date)}` : ''}</span></span>
      </label>
      <span className="task-actions">
        {!k.done && k.date < t && <button className="btn sm ghost" onClick={() => { patch(k.id, { date: t }); notify('Moved to today'); }}>Move to today</button>}
        {!k.done && k.date >= t && <button className="btn sm ghost" title="Move to the next day" onClick={() => patch(k.id, { date: addDays(k.date, 1) })}>+1 day</button>}
        <button className="btn sm ghost" onClick={() => setEditingId(k.id)}>Edit</button>
        <button className="x" aria-label={`Delete ${k.title}`} title="Delete" onClick={() => remove(k)}>×</button>
      </span>
    </li>
  );

  return (
    <>
      <PageHeader title="Study planner" subtitle="Plan study blocks for each day and tick them off as you go."
        action={<div className="row">
          <button className="btn" onClick={() => setPanel(panel === 'test' ? 'none' : 'test')}>Plan for a test</button>
          <button className="btn primary" onClick={() => { setAddDate(t >= days[0] && t <= days[6] ? t : days[0]); setPanel(panel === 'add' ? 'none' : 'add'); }}>+ Add study block</button>
        </div>} />

      {panel === 'add' && (
        <Card title="Add a study block" className="mb">
          <TaskForm key={addDate} subjects={data.subjects} defaultDate={addDate} onSave={saveTask} onCancel={() => setPanel('none')} />
        </Card>
      )}
      {panel === 'test' && (
        <Card title="Plan for a test" className="mb">
          <TestPlanForm subjects={data.subjects} onCancel={() => setPanel('none')} onAdd={(tasks) => {
            update((d) => ({ ...d, tasks: [...d.tasks, ...tasks] }));
            setPanel('none'); setWeekStart(mondayOf(t));
            notify(`Added ${tasks.length} study blocks to your planner`);
          }} />
        </Card>
      )}

      {overdue.length > 0 && (
        <Card title={`Unfinished from earlier (${overdue.length})`} className="mb overdue-card">
          <ul className="list">{overdue.map((k) => renderTask(k, true))}</ul>
        </Card>
      )}

      <div className="week-bar">
        <div className="row">
          <button className="btn sm" aria-label="Previous week" onClick={() => setWeekStart(addDays(weekStart, -7))}>←</button>
          <button className="btn sm" onClick={() => setWeekStart(mondayOf(t))} disabled={weekStart === mondayOf(t)}>This week</button>
          <button className="btn sm" aria-label="Next week" onClick={() => setWeekStart(addDays(weekStart, 7))}>→</button>
          <h2 className="week-title">{formatDate(days[0])} – {formatDate(days[6])}</h2>
        </div>
        <span className="muted small">{formatMinutes(doneMin)} done of {formatMinutes(planned)} planned</span>
      </div>
      <div className="progress"><i style={{ width: `${planned ? (doneMin / planned) * 100 : 0}%` }} /></div>

      <div className="week">
        {days.map((d) => {
          const list = data.tasks.filter((k) => k.date === d).sort((a, b) => Number(a.done) - Number(b.done));
          const mins = list.reduce((n, k) => n + k.minutes, 0);
          return (
            <section key={d} className={`card day ${d === t ? 'is-today' : ''} ${d < t ? 'is-past' : ''}`}>
              <div className="day-head">
                <h3>{d === t ? 'Today' : formatDate(d)}{d === t && <span className="muted small"> · {formatDate(d)}</span>}</h3>
                <span className="muted small">{mins ? formatMinutes(mins) : ''}</span>
              </div>
              <ul className="list">{list.map((k) => renderTask(k))}</ul>
              {!list.length && <p className="muted small day-empty">Nothing planned</p>}
              <button className="btn sm ghost add-here" onClick={() => { setAddDate(d); setPanel('add'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>+ Add</button>
            </section>
          );
        })}
      </div>
      <p className="small muted mt">Tip: “+1 day” pushes a block to the next day. Unfinished blocks from past days show at the top until you finish, move or delete them.</p>
    </>
  );
}

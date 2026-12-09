// TestPlanForm.tsx — "Plan for a test": type your topics and the test date,
// preview the day-by-day plan, then add it to your planner.
import { useState, type FormEvent } from 'react';
import type { PlanTask, Subject } from '../../types';
import { addDays, formatDate, today } from '../../lib/dates';
import { buildTestPlan } from '../../lib/planBuilder';

export function TestPlanForm({ subjects, onAdd, onCancel }: {
  subjects: Subject[]; onAdd: (tasks: PlanTask[]) => void; onCancel: () => void;
}) {
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? '');
  const [testName, setTestName] = useState('');
  const [testDate, setTestDate] = useState(addDays(today(), 7));
  const [minutes, setMinutes] = useState(45);
  const [topics, setTopics] = useState('');
  const [preview, setPreview] = useState<PlanTask[] | null>(null);
  const [error, setError] = useState('');

  const make = (e: FormEvent) => {
    e.preventDefault();
    const list = topics.split('\n').map((t) => t.trim()).filter(Boolean).slice(0, 30);
    if (!list.length) return setError('Add at least one topic, one per line.');
    if (testDate <= today()) return setError('Pick a test date after today.');
    setError('');
    setPreview(buildTestPlan({ subjectId, testName: testName.trim() || 'the test', testDate, topics: list, minutes }));
  };

  if (!subjects.length) return <p className="muted">Add a subject first.</p>;
  if (preview) {
    return (
      <div className="form">
        <p className="muted tight">Here's your plan: {preview.length} study blocks until {formatDate(testDate)}. Check it, then add it. You can edit or move any block afterwards.</p>
        <ul className="list">
          {preview.map((t) => <li key={t.id} className="item"><span className="day-tag">{formatDate(t.date)}</span><span className="grow">{t.title}</span><span className="muted small">{t.minutes} min</span></li>)}
        </ul>
        <div className="row">
          <button className="btn primary" onClick={() => onAdd(preview)}>Add {preview.length} blocks to my planner</button>
          <button className="btn" onClick={() => setPreview(null)}>Back</button>
        </div>
      </div>
    );
  }
  return (
    <form className="form" onSubmit={make}>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="f3">
        <label>Subject
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label>Test name<input value={testName} onChange={(e) => setTestName(e.target.value)} maxLength={80} placeholder="e.g. Unit 3 test" /></label>
        <label>Test date<input type="date" value={testDate} min={addDays(today(), 1)} onChange={(e) => setTestDate(e.target.value)} required /></label>
        <label>Minutes a day<input type="number" min={10} max={300} step={5} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} required /></label>
      </div>
      <label>Topics to cover (one per line)
        <textarea rows={5} value={topics} onChange={(e) => setTopics(e.target.value)} placeholder={'Cell respiration\nPhotosynthesis\nEnzymes'} />
      </label>
      <p className="small muted tight">The plan is made by simple rules, not AI: topics are spread evenly over the days you have, and the last days are kept for review and a practice quiz.</p>
      <div className="row">
        <button className="btn primary">Preview plan</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

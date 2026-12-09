// db.ts — reads and writes a student's study data in the Supabase database.
//
// The screens work with one simple object (AppData). This file translates
// between that object and the database tables:
//   • loadAll()   reads every table and builds the AppData object.
//   • saveChanges(before, after) compares two versions of AppData and sends
//     only what changed: new or edited rows are "upserted", removed rows deleted.
// Privacy is enforced by the database itself (Row Level Security), so these
// queries can only ever see or change the logged-in student's own rows.
import type { SupabaseClient } from '@supabase/supabase-js';
import type { AppData } from '../types';

type Row = Record<string, unknown> & { id: string };

/** True once supabase/004_smart_review.sql has added the box and due_on columns.
 *  Until then those two fields are simply not sent, so saving keeps working. */
let reviewColumns = false;

/** How each kind of data maps to a table. Parents come before children. */
interface TableMap {
  table: string;
  toRows: (d: AppData) => Row[];
}

const TABLES: TableMap[] = [
  { table: 'subjects', toRows: (d) => d.subjects.map((s) => ({ id: s.id, name: s.name, color: s.color, teacher: s.teacher })) },
  { table: 'decks', toRows: (d) => d.decks.map((k) => ({ id: k.id, subject_id: k.subjectId, name: k.name })) },
  { table: 'assignments', toRows: (d) => d.assignments.map((a) => ({ id: a.id, subject_id: a.subjectId, title: a.title, due_date: a.dueDate, done: a.done })) },
  { table: 'study_sessions', toRows: (d) => d.sessions.map((s) => ({ id: s.id, subject_id: s.subjectId, date: s.date, minutes: s.minutes })) },
  { table: 'flashcards', toRows: (d) => d.decks.flatMap((k) => k.cards.map((c, i) => ({ id: c.id, deck_id: k.id, front: c.front, back: c.back, known: c.known, position: i, ...(reviewColumns ? { box: c.box ?? 0, due_on: c.dueOn ?? null } : {}) }))) },
  { table: 'quiz_results', toRows: (d) => d.quizResults.map((q) => ({ id: q.id, subject_id: q.subjectId, deck_id: q.deckId, date: q.date, score: q.score, total: q.total })) },
  { table: 'plan_tasks', toRows: (d) => d.tasks.map((k) => ({ id: k.id, subject_id: k.subjectId, date: k.date, title: k.title, minutes: k.minutes, done: k.done })) },
];

/** Reads all of the student's data. */
export async function loadAll(db: SupabaseClient): Promise<AppData> {
  const read = async (table: string, order = 'created_at') => {
    const { data, error } = await db.from(table).select('*').order(order);
    if (error) throw error;
    return data as Record<string, any>[]; // eslint-disable-line @typescript-eslint/no-explicit-any
  };
  const [subjects, decks, cards, assignments, sessions, quizzes, tasks] = await Promise.all([
    read('subjects', 'name'), read('decks'), read('flashcards', 'position'), read('assignments'),
    read('study_sessions', 'date'), read('quiz_results', 'date'), read('plan_tasks'),
  ]);
  const probe = await db.from('flashcards').select('box,due_on').limit(1);
  reviewColumns = !probe.error;
  return {
    subjects: subjects.map((r) => ({ id: r.id, name: r.name, color: r.color, teacher: r.teacher })),
    decks: decks.map((r) => ({
      id: r.id, subjectId: r.subject_id, name: r.name,
      cards: cards.filter((c) => c.deck_id === r.id).map((c) => ({ id: c.id, front: c.front, back: c.back, known: c.known, box: c.box ?? 0, dueOn: c.due_on ?? null })),
    })),
    assignments: assignments.map((r) => ({ id: r.id, subjectId: r.subject_id, title: r.title, dueDate: r.due_date, done: r.done })),
    sessions: sessions.map((r) => ({ id: r.id, subjectId: r.subject_id, date: r.date, minutes: r.minutes })),
    quizResults: quizzes.map((r) => ({ id: r.id, subjectId: r.subject_id, deckId: r.deck_id, date: r.date, score: r.score, total: r.total })),
    tasks: tasks.map((r) => ({ id: r.id, subjectId: r.subject_id, date: r.date, title: r.title, minutes: r.minutes, done: r.done })),
  };
}

/** Sends only the differences between `before` and `after` to the database. */
export async function saveChanges(db: SupabaseClient, before: AppData, after: AppData): Promise<void> {
  const plans = TABLES.map(({ table, toRows }) => {
    const oldRows = new Map(toRows(before).map((r) => [r.id, JSON.stringify(r)]));
    const newRows = toRows(after);
    const newIds = new Set(newRows.map((r) => r.id));
    return {
      table,
      upserts: newRows.filter((r) => oldRows.get(r.id) !== JSON.stringify(r)),
      deletes: [...oldRows.keys()].filter((id) => !newIds.has(id)),
    };
  });

  // 1. Add and update, parents first (a card needs its deck to exist).
  for (const p of plans) {
    if (!p.upserts.length) continue;
    const { error } = await db.from(p.table).upsert(p.upserts);
    if (error) throw error;
  }
  // 2. Delete, children first.
  for (const p of [...plans].reverse()) {
    if (!p.deletes.length) continue;
    const { error } = await db.from(p.table).delete().in('id', p.deletes);
    if (error) throw error;
  }
}

export const emptyData = (): AppData => ({ subjects: [], assignments: [], sessions: [], decks: [], quizResults: [], tasks: [] });

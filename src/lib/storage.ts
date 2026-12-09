// storage.ts — reads study data that earlier versions of the app (StudyPilot) saved in
// this browser (localStorage), so a student can bring it into their account once.
import type { AppData } from '../types';
import { newId } from './ids';

const keyFor = (userId: string) => `studypilot:data:v1:${userId}`;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Returns the data saved in this browser for this student, or null if there is none. */
export function loadBrowserData(userId: string): AppData | null {
  try {
    const raw = localStorage.getItem(keyFor(userId));
    if (!raw) return null;
    const d = JSON.parse(raw) as AppData;
    if (!Array.isArray(d.subjects) || !d.subjects.length) return null;
    // Old versions used short ids like "bio". The database needs UUIDs, so swap them.
    const map = new Map<string, string>();
    const fix = (id: string | null) => (id === null ? null : UUID.test(id) ? id : (map.get(id) ?? map.set(id, newId()).get(id)!));
    return {
      subjects: d.subjects.map((s) => ({ ...s, id: fix(s.id)! })),
      assignments: d.assignments.map((a) => ({ ...a, id: fix(a.id)!, subjectId: fix(a.subjectId)! })),
      sessions: d.sessions.map((s) => ({ ...s, id: fix(s.id)!, subjectId: fix(s.subjectId) })),
      decks: d.decks.map((k) => ({ ...k, id: fix(k.id)!, subjectId: fix(k.subjectId)!, cards: k.cards.map((c) => ({ ...c, id: fix(c.id)! })) })),
      quizResults: d.quizResults.map((q) => ({ ...q, id: fix(q.id)!, subjectId: fix(q.subjectId), deckId: fix(q.deckId) })),
      tasks: d.tasks.map((k) => ({ ...k, id: fix(k.id)!, subjectId: fix(k.subjectId)! })),
    };
  } catch {
    return null;
  }
}

/** Removes the old browser copy once it has been moved into the account. */
export function clearBrowserData(userId: string) {
  try { localStorage.removeItem(keyFor(userId)); } catch { /* storage blocked: nothing to clear */ }
}

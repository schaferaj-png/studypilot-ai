// pages.ts — the list of pages inside the app and their web addresses.
import type { PageId } from '../types';

/** tab: false means it's left out of the phone tab bar (there isn't room); find it in the menu or search. */
export const PAGES: { id: PageId; path: string; label: string; short: string; tab?: false }[] = [
  { id: 'dashboard', path: '/app', label: 'Dashboard', short: 'Home' },
  { id: 'subjects', path: '/app/subjects', label: 'Subjects', short: 'Subjects' },
  { id: 'flashcards', path: '/app/flashcards', label: 'Flashcards', short: 'Cards' },
  { id: 'quizzes', path: '/app/quizzes', label: 'Quizzes', short: 'Quizzes' },
  { id: 'planner', path: '/app/planner', label: 'Study planner', short: 'Planner' },
  { id: 'focus', path: '/app/focus', label: 'Focus timer', short: 'Focus' },
  { id: 'progress', path: '/app/progress', label: 'Progress', short: 'Progress', tab: false },
];

export const pathFor = (id: PageId) => PAGES.find((p) => p.id === id)!.path;

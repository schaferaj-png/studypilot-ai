// types.ts — the "shape" of every piece of data in Cramm.
// TypeScript uses these to warn us if we ever use data the wrong way.

export type Id = string;
/** Dates are stored as plain "YYYY-MM-DD" text in your local time zone. */
export type DateString = string;

export interface Subject {
  id: Id;
  name: string;
  color: string; // a hex colour like "#2f7cf6"
  teacher: string;
}

export interface Assignment {
  id: Id;
  subjectId: Id;
  title: string;
  dueDate: DateString;
  done: boolean;
}

export interface StudySession {
  id: Id;
  subjectId: Id | null; // null if the subject was deleted (the time still counts)
  date: DateString;
  minutes: number;
}

export interface Flashcard {
  id: Id;
  front: string;
  back: string;
  known: boolean;
  /** Smart review: 0 = new or forgotten, higher = remembered more times in a row. */
  box?: number;
  /** Smart review: the day this card should come back. Empty = due now. */
  dueOn?: DateString | null;
}

export interface Deck {
  id: Id;
  subjectId: Id;
  name: string;
  cards: Flashcard[];
}

export interface QuizResult {
  id: Id;
  subjectId: Id | null;
  deckId: Id | null;
  date: DateString;
  score: number;
  total: number;
}

/** One block of time in your study schedule. */
export interface PlanTask {
  id: Id;
  subjectId: Id;
  date: DateString;
  title: string;
  minutes: number;
  done: boolean;
}

/** Everything the app knows about one student, in one object. */
export interface AppData {
  subjects: Subject[];
  assignments: Assignment[];
  sessions: StudySession[];
  decks: Deck[];
  quizResults: QuizResult[];
  tasks: PlanTask[];
}

/** The pages in the app. Each one has its own address, like #dashboard. */
export type PageId = 'dashboard' | 'subjects' | 'flashcards' | 'quizzes' | 'planner' | 'focus' | 'progress';

// sampleData.ts — realistic example data so the app has something to show.
// Dates are worked out from today, so the sample always looks current.
import type { AppData, Flashcard } from '../types';
import { addDays, today } from '../lib/dates';
import { newId } from '../lib/ids';

const cards = (pairs: [string, string][], knownCount = 0): Flashcard[] =>
  pairs.map(([front, back], i) => ({ id: newId(), front, back, known: i < knownCount }));

export function createSampleData(): AppData {
  const t = today();
  const d = (offset: number) => addDays(t, offset);
  // Fresh ids every time, so each student's copy is their own.
  const bio = newId(), hist = newId(), calc = newId(), eng = newId();
  const deckBio = newId(), deckCalc = newId(), deckHist = newId();

  return {
    subjects: [
      { id: bio, name: 'AP Biology', color: '#2f7cf6', teacher: 'Ms. Rivera' },
      { id: hist, name: 'US History', color: '#7c5cff', teacher: 'Mr. Okafor' },
      { id: calc, name: 'Calculus I', color: '#0fa3a3', teacher: 'Dr. Chen' },
      { id: eng, name: 'English Literature', color: '#e8833a', teacher: 'Ms. Patel' },
    ],
    assignments: [
      { id: newId(), subjectId: calc, title: 'Problem set 6: chain rule', dueDate: d(-1), done: false },
      { id: newId(), subjectId: bio, title: 'Cell respiration lab report', dueDate: d(0), done: false },
      { id: newId(), subjectId: eng, title: 'Read The Great Gatsby, ch. 4 to 6', dueDate: d(1), done: false },
      { id: newId(), subjectId: hist, title: 'Essay outline: causes of the Civil War', dueDate: d(3), done: false },
      { id: newId(), subjectId: bio, title: 'Unit 3 test: cellular energy', dueDate: d(5), done: false },
      { id: newId(), subjectId: calc, title: 'Quiz: derivatives', dueDate: d(6), done: false },
      { id: newId(), subjectId: eng, title: 'Poetry analysis paragraph', dueDate: d(9), done: false },
      { id: newId(), subjectId: hist, title: 'Reading notes: Reconstruction', dueDate: d(-3), done: true },
    ],
    sessions: ([
      [-9, hist, 30], [-8, bio, 45], [-6, calc, 40], [-5, bio, 30], [-5, eng, 20],
      [-4, hist, 25], [-3, calc, 50], [-2, bio, 35], [-2, eng, 30], [-1, calc, 45], [-1, hist, 20],
    ] as [number, string, number][]).map(([offset, subjectId, minutes]) => ({
      id: newId(), date: d(offset), subjectId, minutes,
    })),
    decks: [
      {
        id: deckBio, subjectId: bio, name: 'Cell structures',
        cards: cards([
          ['Mitochondria', 'Organelle that makes ATP through cellular respiration'],
          ['Ribosome', 'Builds proteins from amino acids'],
          ['Chloroplast', 'Site of photosynthesis in plant cells'],
          ['Nucleus', 'Holds the cell’s DNA and controls its activity'],
          ['Cell membrane', 'Controls what enters and leaves the cell'],
          ['Golgi apparatus', 'Packages and ships proteins'],
        ], 3),
      },
      {
        id: deckCalc, subjectId: calc, name: 'Derivative rules',
        cards: cards([
          ['Power rule', 'd/dx of xⁿ is n·xⁿ⁻¹'],
          ['Chain rule', 'd/dx of f(g(x)) is f′(g(x))·g′(x)'],
          ['Product rule', 'd/dx of f·g is f′g + fg′'],
          ['Derivative of sin x', 'cos x'],
          ['Derivative of eˣ', 'eˣ'],
        ], 2),
      },
      {
        id: deckHist, subjectId: hist, name: 'Founding documents',
        cards: cards([
          ['Declaration of Independence', '1776: announced the colonies’ break from Britain'],
          ['Constitution', '1787: set up the federal government'],
          ['Bill of Rights', 'The first ten amendments, ratified 1791'],
          ['Federalist Papers', 'Essays urging ratification of the Constitution'],
        ], 4),
      },
    ],
    quizResults: [
      { id: newId(), subjectId: calc, deckId: deckCalc, date: d(-6), score: 3, total: 5 },
      { id: newId(), subjectId: hist, deckId: deckHist, date: d(-4), score: 4, total: 4 },
      { id: newId(), subjectId: bio, deckId: deckBio, date: d(-2), score: 4, total: 6 },
      { id: newId(), subjectId: calc, deckId: deckCalc, date: d(-1), score: 4, total: 5 },
    ],
    tasks: [
      { id: newId(), subjectId: calc, date: d(-1), title: 'Finish problem set 6', minutes: 45, done: false },
      { id: newId(), subjectId: bio, date: d(0), title: 'Write lab report conclusion', minutes: 40, done: false },
      { id: newId(), subjectId: bio, date: d(0), title: 'Review cell structures flashcards', minutes: 15, done: true },
      { id: newId(), subjectId: eng, date: d(0), title: 'Read Gatsby chapter 4', minutes: 30, done: false },
      { id: newId(), subjectId: eng, date: d(1), title: 'Read Gatsby chapters 5 and 6', minutes: 45, done: false },
      { id: newId(), subjectId: hist, date: d(2), title: 'Draft essay outline', minutes: 40, done: false },
      { id: newId(), subjectId: bio, date: d(3), title: 'Practice quiz: cellular energy', minutes: 30, done: false },
      { id: newId(), subjectId: bio, date: d(4), title: 'Review weak topics before test', minutes: 45, done: false },
    ],
  };
}

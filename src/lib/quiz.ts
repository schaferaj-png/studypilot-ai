// quiz.ts — turns a flashcard deck into multiple-choice questions.
// No AI: each question shows a card's answer (the back) and asks which term
// (the front) it belongs to. The wrong choices are other cards' terms,
// taken from the same deck first, then the same subject, then any deck.
import type { AppData, Deck } from '../types';

export interface Question {
  cardId: string;
  prompt: string;      // the card's back
  options: string[];   // 2 to 4 terms
  answer: number;      // which option is right
}

export const shuffle = <T,>(list: T[]): T[] => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export function buildQuiz(data: AppData, deck: Deck, count: number): Question[] {
  const sameSubject = data.decks.filter((d) => d.subjectId === deck.subjectId && d.id !== deck.id).flatMap((d) => d.cards);
  const others = data.decks.filter((d) => d.subjectId !== deck.subjectId).flatMap((d) => d.cards);

  return shuffle(deck.cards).slice(0, count).map((card) => {
    const wrong: string[] = [];
    for (const pool of [deck.cards, sameSubject, others]) {
      for (const c of shuffle(pool)) {
        const term = c.front.trim();
        if (wrong.length < 3 && term.toLowerCase() !== card.front.trim().toLowerCase() && !wrong.some((w) => w.toLowerCase() === term.toLowerCase())) wrong.push(term);
      }
    }
    const options = shuffle([card.front.trim(), ...wrong]);
    return { cardId: card.id, prompt: card.back, options, answer: options.indexOf(card.front.trim()) };
  });
}

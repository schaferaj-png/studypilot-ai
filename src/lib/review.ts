// review.ts — "smart review" (spaced repetition), a Cramm Pro feature.
//
// Every card sits in a box. Knowing a card moves it up one box, and each box
// waits longer before the card comes back. Forgetting a card sends it back to box 0,
// so it comes back today. Cards are scheduled for everyone, so a student who
// upgrades to Pro already has a ready-made review queue.
import type { AppData, Deck, Flashcard } from '../types';
import { addDays, today } from './dates';

/** Days to wait after box 1, 2, 3… */
export const INTERVALS = [1, 3, 7, 16, 35, 90];

export function schedule(card: Flashcard, knew: boolean): Flashcard {
  if (!knew) return { ...card, known: false, box: 0, dueOn: today() };
  const box = Math.min((card.box ?? 0) + 1, INTERVALS.length);
  return { ...card, known: true, box, dueOn: addDays(today(), INTERVALS[box - 1]) };
}

/** A card is due if it has never been scheduled or its day has come. */
export const isDue = (c: Flashcard) => !c.dueOn || c.dueOn <= today();

export interface DueCard { deck: Deck; card: Flashcard }

export function dueCards(data: AppData): DueCard[] {
  return data.decks.flatMap((deck) => deck.cards.filter(isDue).map((card) => ({ deck, card })));
}

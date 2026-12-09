// notesToCards.ts — finds flashcards in pasted notes. No AI: it looks for
// common ways students write a term and its meaning, one per line:
//
//   Mitochondria - makes energy for the cell      (dash, en dash or em dash)
//   Mitochondria: makes energy for the cell       (colon)
//   Mitochondria = makes energy for the cell      (equals sign)
//   Mitochondria<TAB>makes energy for the cell    (copied from a spreadsheet or Quizlet)
//   Mitochondria is the organelle that…           ("is", "are", "means", "refers to"…)
//   Q: What makes energy?   then on the next line   A: Mitochondria
//
// Bullets and numbers at the start of a line ("•", "-", "1.", "a)") are ignored.
// Lines that don't match any pattern are skipped and shown to the student.

export interface FoundCard { front: string; back: string }
export interface NotesResult { cards: FoundCard[]; skipped: string[] }

const BULLET = /^\s*(?:[-*•▪◦·]|\(?\d{1,3}[.)]|\(?[a-zA-Z][.)])\s+/;
const PATTERNS: RegExp[] = [
  /^(.{1,100}?)\t+(.+)$/,                      // tab
  /^(.{1,100}?)\s+[-–—=]+\s+(.+)$/,            // dash or equals with spaces
  /^(.{1,100}?)\s*[–—]\s*(.+)$/,               // en/em dash without spaces
  /^([^:]{1,100}?):\s+(.+)$/,                  // colon
  /^(.{1,80}?)\s+(?:is|are|was|were|means|refers to|is defined as|is called)\s+(.+)$/i, // "X is Y"
];

const tidy = (s: string) => s.trim().replace(/\s+/g, ' ').replace(/[.;,]$/, '');

export function notesToCards(notes: string): NotesResult {
  const cards: FoundCard[] = [];
  const skipped: string[] = [];
  const lines = notes.split(/\r?\n/).map((l) => l.replace(BULLET, '').trim()).filter(Boolean);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Q: … / A: … pairs on two lines
    const q = line.match(/^(?:q|question)\s*[:.)-]\s*(.+)$/i);
    const a = lines[i + 1]?.match(/^(?:a|answer)\s*[:.)-]\s*(.+)$/i);
    if (q && a) { cards.push({ front: tidy(q[1]), back: tidy(a[1]) }); i++; continue; }

    const match = PATTERNS.map((p) => line.match(p)).find(Boolean);
    const front = match ? tidy(match[1]) : '';
    const back = match ? tidy(match[2]) : '';
    // A real term is short-ish and both sides have some text.
    if (match && front.length >= 1 && back.length >= 2 && front.split(' ').length <= 12) {
      cards.push({ front: front.slice(0, 500), back: back.slice(0, 1000) });
    } else {
      skipped.push(line);
    }
  }

  // Drop exact duplicates (same term and meaning).
  const seen = new Set<string>();
  return {
    cards: cards.filter((c) => { const k = `${c.front.toLowerCase()}|${c.back.toLowerCase()}`; if (seen.has(k)) return false; seen.add(k); return true; }),
    skipped,
  };
}

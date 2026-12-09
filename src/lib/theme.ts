// theme.ts — light mode, dark mode, or "match my device".
// The choice is saved in this browser only (it's a display preference, not study data).
export type Theme = 'system' | 'light' | 'dark';
const KEY = 'cramm:theme';

export function getTheme(): Theme {
  try {
    const t = localStorage.getItem(KEY);
    return t === 'light' || t === 'dark' ? t : 'system';
  } catch { return 'system'; }
}

export function applyTheme(t: Theme) {
  const root = document.documentElement;
  if (t === 'system') delete root.dataset.theme; else root.dataset.theme = t;
}

export function setTheme(t: Theme) {
  try { if (t === 'system') localStorage.removeItem(KEY); else localStorage.setItem(KEY, t); } catch { /* private mode */ }
  applyTheme(t);
}

// ---- Accent colors (a Cramm Pro extra; blue is everyone's default) ----
export const ACCENTS = [
  { id: 'blue', label: 'Blue', color: '#2f7cf6' },
  { id: 'violet', label: 'Violet', color: '#7c4dff' },
  { id: 'green', label: 'Green', color: '#12a150' },
  { id: 'rose', label: 'Rose', color: '#e5487b' },
  { id: 'orange', label: 'Orange', color: '#d9690a' },
  { id: 'teal', label: 'Teal', color: '#0e9aa7' },
] as const;
export type Accent = (typeof ACCENTS)[number]['id'];
const ACCENT_KEY = 'cramm:accent';

export function getAccent(): Accent {
  try {
    const a = localStorage.getItem(ACCENT_KEY);
    return ACCENTS.some((x) => x.id === a) ? (a as Accent) : 'blue';
  } catch { return 'blue'; }
}

export function applyAccent(a: Accent) {
  const root = document.documentElement;
  if (a === 'blue') delete root.dataset.accent; else root.dataset.accent = a;
}

export function setAccent(a: Accent) {
  try { if (a === 'blue') localStorage.removeItem(ACCENT_KEY); else localStorage.setItem(ACCENT_KEY, a); } catch { /* private mode */ }
  applyAccent(a);
}

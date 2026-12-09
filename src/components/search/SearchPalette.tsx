// SearchPalette.tsx — one search box for everything: pages, subjects, assignments,
// flashcard decks, individual cards and planner blocks.
// Open it with Ctrl+K (⌘K on a Mac), the "/" key, or the Search button.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import type { AppData } from '../../types';
import { PAGES } from '../../lib/pages';
import { formatDate, relativeDay, today } from '../../lib/dates';

interface Result { key: string; group: string; title: string; sub?: string; to: string; color?: string }

const MAX = 40;

function buildIndex(data: AppData): Result[] {
  const subjectOf = (id: string | null) => data.subjects.find((s) => s.id === id);
  const out: Result[] = [];
  for (const p of PAGES) out.push({ key: `p-${p.id}`, group: 'Pages', title: p.label, to: p.path });
  out.push({ key: 'p-settings', group: 'Pages', title: 'Settings', sub: 'Name, weekly goal, theme, password, your data', to: '/app/settings' });
  out.push({ key: 'p-pro', group: 'Pages', title: 'Cramm Pro', sub: 'Plans and the Pro waitlist', to: '/app/pro' });
  out.push({ key: 'a-focus', group: 'Actions', title: 'Start a focus session', to: '/app/focus' });
  out.push({ key: 'a-deck', group: 'Actions', title: 'Make a new flashcard deck', to: '/app/flashcards' });
  out.push({ key: 'a-plan', group: 'Actions', title: 'Plan for a test', sub: 'Build a study plan up to a test date', to: '/app/planner' });
  for (const s of data.subjects) out.push({ key: `s-${s.id}`, group: 'Subjects', title: s.name, sub: s.teacher || undefined, to: `/app/subjects/${s.id}`, color: s.color });
  for (const a of data.assignments) {
    const s = subjectOf(a.subjectId);
    out.push({ key: `as-${a.id}`, group: 'Assignments', title: a.title, sub: `${s?.name ?? ''} · ${a.done ? 'done' : `due ${relativeDay(a.dueDate).toLowerCase()}`}`, to: `/app/subjects/${a.subjectId}`, color: s?.color });
  }
  for (const d of data.decks) {
    const s = subjectOf(d.subjectId);
    out.push({ key: `d-${d.id}`, group: 'Flashcard decks', title: d.name, sub: `${d.cards.length} cards · ${s?.name ?? ''}`, to: `/app/flashcards/${d.id}`, color: s?.color });
    if (d.cards.length) {
      out.push({ key: `ds-${d.id}`, group: 'Actions', title: `Study “${d.name}”`, to: `/app/flashcards/${d.id}/study`, color: s?.color });
      out.push({ key: `dq-${d.id}`, group: 'Actions', title: `Take a quiz on “${d.name}”`, to: `/app/quizzes/${d.id}`, color: s?.color });
    }
  }
  for (const d of data.decks) for (const c of d.cards) {
    out.push({ key: `c-${c.id}`, group: 'Flashcards', title: c.front, sub: `${c.back} · ${d.name}`, to: `/app/flashcards/${d.id}` });
  }
  for (const t of data.tasks) {
    const s = subjectOf(t.subjectId);
    out.push({ key: `t-${t.id}`, group: 'Planner', title: t.title, sub: `${formatDate(t.date)} · ${t.minutes} min${t.done ? ' · done' : ''}`, to: '/app/planner', color: s?.color });
  }
  return out;
}

function search(index: Result[], data: AppData, query: string): Result[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) {
    // Nothing typed yet: show the pages and what's due soon.
    const t = today();
    const soon = data.assignments.filter((a) => !a.done && a.dueDate >= t).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 4);
    return [
      ...index.filter((r) => r.group === 'Pages' || r.key === 'a-focus'),
      ...soon.map((a) => index.find((r) => r.key === `as-${a.id}`)!).map((r) => ({ ...r, group: 'Due soon' })),
    ];
  }
  const scored: { r: Result; score: number }[] = [];
  for (const r of index) {
    const title = r.title.toLowerCase();
    const hay = `${title} ${(r.sub ?? '').toLowerCase()} ${r.group.toLowerCase()}`;
    if (!words.every((w) => hay.includes(w))) continue;
    // Titles that start with what you typed come first.
    const score = (title.startsWith(words[0]) ? 0 : title.includes(words[0]) ? 1 : 2) + (r.group === 'Flashcards' ? 0.5 : 0);
    scored.push({ r, score });
  }
  return scored.sort((a, b) => a.score - b.score).slice(0, MAX).map((x) => x.r);
}

export function SearchPalette({ data, open, onClose }: { data: AppData; open: boolean; onClose: () => void }) {
  // Only exists while open, so it always starts with an empty search box.
  return open ? <Palette data={data} onClose={onClose} /> : null;
}

function Palette({ data, onClose }: { data: AppData; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const index = useMemo(() => buildIndex(data), [data]);
  const results = useMemo(() => search(index, data, query), [index, data, query]);

  useEffect(() => { setActive(0); }, [query]);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const choose = (r?: Result) => { if (!r) return; onClose(); navigate(r.to); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(results[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); onClose(); }
  };

  return (
    <div className="palette-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Search">
        <div className="palette-input">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input ref={inputRef} autoFocus value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onKey}
            placeholder="Search subjects, assignments, flashcards…" aria-label="Search"
            role="combobox" aria-expanded="true" aria-controls="palette-list"
            aria-activedescendant={results[active] ? `pr-${results[active].key}` : undefined} />
          <button className="btn sm ghost" onClick={onClose}>Esc</button>
        </div>
        <ul className="palette-list" id="palette-list" role="listbox" ref={listRef}>
          {results.map((r, i) => (
            <li key={r.key + i}>
              {(i === 0 || results[i - 1].group !== r.group) && <div className="palette-group">{r.group}</div>}
              <div id={`pr-${r.key}`} role="option" aria-selected={i === active} className="palette-item"
                onMouseMove={() => setActive(i)} onClick={() => choose(r)}>
                <span className="dot" style={{ background: r.color ?? 'var(--line)' }} />
                <span className="grow"><span className="pt">{r.title}</span>{r.sub && <span className="ps">{r.sub}</span>}</span>
                {i === active && <kbd>↵</kbd>}
              </div>
            </li>
          ))}
          {!results.length && <li className="empty">Nothing matches “{query}”.</li>}
        </ul>
        <div className="palette-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>Esc</kbd> close</span></div>
      </div>
    </div>
  );
}

/** Opens the search on Ctrl+K / ⌘K, or "/" when you're not typing in a box. */
export function useSearchShortcut(setOpen: (fn: (o: boolean) => boolean) => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o); }
      else if (e.key === '/' && !typing) { e.preventDefault(); setOpen(() => true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);
}

// PublicShell.tsx — the header and footer for public pages (the free tools).
import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Logo } from '../../components/Icon';

/** Sets the browser-tab title and the search-engine description for a page. */
export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    document.title = title;
    let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const old = tag?.content;
    if (!tag) { tag = document.createElement('meta'); tag.name = 'description'; document.head.appendChild(tag); }
    tag.content = description;
    return () => { document.title = 'Cramm · Your study dashboard'; if (tag && old) tag.content = old; };
  }, [title, description]);
}

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-page text-ink">
      <header className="sticky top-0 z-10 border-b border-line bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <Link to="/" className="flex items-center gap-2 text-lg font-extrabold"><Logo /> Cramm</Link>
          <nav className="flex items-center gap-1 sm:gap-3">
            <Link to="/tools" className="hidden rounded-lg px-3 py-2 font-semibold text-muted hover:text-ink sm:block">Free tools</Link>
            <Link to="/login" className="btn ghost">Log in</Link>
            <Link to="/signup" className="btn primary">Sign up free</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-10">{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-muted">
          <span className="flex items-center gap-2 font-bold text-ink"><Logo /> Cramm</span>
          <span className="flex gap-4">
            <Link to="/tools/final-grade-calculator">Final grade calculator</Link>
            <Link to="/tools/gpa-calculator">GPA calculator</Link>
          </span>
        </div>
      </footer>
    </div>
  );
}

/** The sign-up box at the bottom of every tool. */
export function ToolCta({ text }: { text: string }) {
  return (
    <div className="mt-10 rounded-3xl bg-brand px-6 py-8 text-center text-white">
      <h2 className="text-2xl font-extrabold tracking-tight text-balance">{text}</h2>
      <p className="mx-auto mt-2 max-w-xl opacity-90">Cramm turns your notes into flashcards and quizzes, plans your study week, and tracks your streak. Free for students.</p>
      <Link to="/signup" className="btn mt-5 border-white bg-white text-[#1556c4]">Create your free account</Link>
    </div>
  );
}

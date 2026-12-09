// ErrorBoundary.tsx — if a page crashes because of a bug, show a friendly
// message with a way back, instead of a blank white screen.
import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error('StudyPilot crashed:', error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="grid min-h-[60vh] place-items-center p-6 text-center">
        <div>
          <h1 className="text-3xl font-extrabold">Something went wrong</h1>
          <p className="mt-2 text-muted">Sorry about that. Your saved data is safe. Reloading the page usually fixes it.</p>
          <button className="btn primary mt-6" onClick={() => window.location.reload()}>Reload the page</button>
        </div>
      </div>
    );
  }
}

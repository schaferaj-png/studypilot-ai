// NotFound.tsx — shown when someone opens an address that doesn't exist.
import { Link } from 'react-router';

export function NotFound({ inApp = false }: { inApp?: boolean }) {
  return (
    <div className="grid min-h-[60vh] place-items-center p-6 text-center">
      <div>
        <p className="text-sm font-bold text-brand-ink">404</p>
        <h1 className="mt-2 text-3xl font-extrabold">This page doesn't exist</h1>
        <p className="mt-2 text-muted">The link may be old or mistyped.</p>
        <Link to={inApp ? '/app' : '/'} className="btn primary mt-6">{inApp ? 'Back to dashboard' : 'Back to home'}</Link>
      </div>
    </div>
  );
}

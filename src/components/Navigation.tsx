// Navigation.tsx — the sidebar (computers) and the bottom tab bar (phones).
// NavLink is a link from React Router that knows when its page is open.
import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import type { SaveStatus } from '../lib/storage';
import { PAGES } from '../lib/pages';
import { Icon, Logo } from './Icon';

const STATUS_TEXT: Record<SaveStatus, string> = {
  saved: 'Saved in this browser',
  unavailable: 'Saving is blocked in this browser',
  error: 'Storage is full, could not save',
};

export function Sidebar({ status, isSample, onReset, email, onSignOut }: {
  status: SaveStatus; isSample: boolean; onReset: () => void; email: string; onSignOut: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  return (
    <aside className="side">
      <Link to="/" className="brand"><Logo /><span>StudyPilot <b>AI</b></span></Link>
      <nav className="side-nav" aria-label="Main">
        {PAGES.map((p) => (
          <NavLink key={p.id} to={p.path} end className="navbtn">
            <Icon name={p.id} />{p.label}
          </NavLink>
        ))}
      </nav>
      <div className="side-foot">
        <span className="status"><span className={`dot ${status === 'saved' ? 'ok' : 'warn'}`} />{STATUS_TEXT[status]}</span>
        {isSample && <span className="badge plain">Sample data</span>}
        <button className="btn sm" onClick={() => {
          if (!confirming) return setConfirming(true);
          onReset(); setConfirming(false);
        }} onBlur={() => setConfirming(false)}>
          {confirming ? 'Click again to confirm' : 'Reset to sample data'}
        </button>
        <div className="account">
          <span className="email" title={email}>{email}</span>
          <button className="btn sm logout" onClick={onSignOut}>Log out</button>
        </div>
      </div>
    </aside>
  );
}

export function TabBar() {
  return (
    <nav className="tabbar" aria-label="Main">
      {PAGES.map((p) => (
        <NavLink key={p.id} to={p.path} end className="navbtn">
          <Icon name={p.id} />{p.short}
        </NavLink>
      ))}
    </nav>
  );
}

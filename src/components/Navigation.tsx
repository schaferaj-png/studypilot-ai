// Navigation.tsx — the sidebar (computers) and the bottom tab bar (phones).
// NavLink is a link from React Router that knows when its page is open.
import { Link, NavLink } from 'react-router';
import type { SaveStatus } from '../lib/useStudyData';
import { PAGES } from '../lib/pages';
import { GearIcon, Icon, Logo, SearchIcon } from './Icon';
import { FocusPill } from './FocusPill';
import { PAYMENTS_ON, usePro } from '../lib/pro';

function ProLink() {
  const { isPro } = usePro();
  return <NavLink to="/app/pro" className="pro-link">✦ Cramm Pro <span>{isPro ? 'active' : PAYMENTS_ON ? 'upgrade' : 'soon'}</span></NavLink>;
}

const STATUS_TEXT: Record<SaveStatus, string> = {
  loading: 'Loading…',
  saving: 'Saving…',
  saved: 'Saved to your account',
  error: 'Not saved yet',
  'load-error': 'Could not load',
};

export function Sidebar({ status, onRetry, email, onSignOut, onSearch }: {
  status: SaveStatus; onRetry: () => void; email: string; onSignOut: () => void; onSearch: () => void;
}) {
  const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
  return (
    <aside className="side">
      <Link to="/" className="brand"><Logo /><span>Cramm</span></Link>
      <button className="search-btn" onClick={onSearch} aria-label="Search" title="Search everything">
        <SearchIcon /><span className="search-text">Search</span><kbd className="search-kbd">{mac ? '⌘' : 'Ctrl'} K</kbd>
      </button>
      <nav className="side-nav" aria-label="Main">
        {PAGES.map((p) => (
          <NavLink key={p.id} to={p.path} end className="navbtn">
            <Icon name={p.id} />{p.label}
          </NavLink>
        ))}
      </nav>
      <div className="side-foot">
        <FocusPill />
        <ProLink />
        <span className="status" role="status">
          <span className={`dot ${status === 'saved' ? 'ok' : status === 'error' ? 'bad' : 'warn'}`} />
          {STATUS_TEXT[status]}
          {status === 'error' && <button className="btn sm ghost" onClick={onRetry}>Retry</button>}
        </span>
        <div className="account">
          <span className="email" title={email}>{email}</span>
          <div className="row account-actions">
            <NavLink to="/app/settings" className="btn sm settings-link" aria-label="Settings" title="Settings"><GearIcon /><span className="settings-text">Settings</span></NavLink>
            <button className="btn sm logout" onClick={onSignOut}>Log out</button>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function TabBar() {
  return (
    <nav className="tabbar" aria-label="Main">
      {PAGES.filter((p) => p.tab !== false).map((p) => (
        <NavLink key={p.id} to={p.path} end className="navbtn">
          <Icon name={p.id} />{p.short}
        </NavLink>
      ))}
    </nav>
  );
}

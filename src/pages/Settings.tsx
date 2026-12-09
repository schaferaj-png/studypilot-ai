// Settings.tsx — your name, weekly goal, password, and your data.
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import type { StudyStore } from '../lib/useStudyData';
import type { ToastApi } from '../components/Toast';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { emptyData } from '../lib/db';
import { today } from '../lib/dates';
import { Card, PageHeader } from '../components/ui';
import { ConfirmButton } from '../components/ConfirmButton';
import { ACCENTS, getAccent, getTheme, setAccent, setTheme, type Accent, type Theme } from '../lib/theme';
import { PAYMENTS_ON, portalUrl, usePro } from '../lib/pro';

const GOALS = [60, 120, 180, 300, 420, 600, 900];

export function Settings({ store, notify }: { store: StudyStore; notify: ToastApi['notify'] }) {
  const { user, profile, updateProfile, updatePassword, signOut } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(profile.displayName);
  const [goal, setGoal] = useState(profile.weeklyGoalMinutes);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [theme, setThemeState] = useState<Theme>(getTheme);
  const [accent, setAccentState] = useState<Accent>(getAccent);
  const { isPro } = usePro();
  const { data } = store;

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setBusy('profile'); setError('');
    const r = await updateProfile({ displayName: name.trim().slice(0, 40), weeklyGoalMinutes: goal });
    setBusy('');
    if (r.error) setError(r.error); else notify('Profile saved');
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError('Please use at least 8 characters for your new password.');
    setBusy('password'); setError('');
    const r = await updatePassword(password);
    setBusy('');
    if (r.error) setError(r.error); else { setPassword(''); notify('Password changed'); }
  };

  /** Downloads all your study data as a file you can keep. */
  const download = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), email: user?.email, ...data }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cramm-data-${today()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const deleteAccount = async () => {
    if (!supabase) return;
    setBusy('account'); setError('');
    const { error: err } = await supabase.rpc('delete_my_account');
    setBusy('');
    if (err) {
      setError(err.message.includes('Could not find') || err.code === 'PGRST202'
        ? 'Deleting accounts is not switched on yet. The site owner needs to run the 002 database script.'
        : 'Could not delete your account. Please try again.');
      return;
    }
    await signOut();
    navigate('/');
  };

  const counts = `${data.subjects.length} subjects, ${data.assignments.length} assignments, ${data.decks.reduce((n, d) => n + d.cards.length, 0)} flashcards, ${data.sessions.length} study sessions`;

  return (
    <>
      <PageHeader title="Settings" subtitle={user?.email} />
      {error && <p className="form-error mb" role="alert">{error}</p>}
      <div className="grid g2">
        <Card title="Profile">
          <form className="form" onSubmit={saveProfile}>
            <label>Your first name
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Used to greet you on the dashboard" />
            </label>
            <label>Weekly study goal
              <select value={goal} onChange={(e) => setGoal(Number(e.target.value))}>
                {GOALS.map((m) => <option key={m} value={m}>{m / 60} hours a week</option>)}
              </select>
            </label>
            <div><button className="btn primary" disabled={busy === 'profile'}>{busy === 'profile' ? 'Saving…' : 'Save profile'}</button></div>
          </form>
        </Card>

        <Card title="Appearance">
          <p className="small muted">Choose light or dark, or let Cramm follow your device's setting.</p>
          <div className="chips" role="group" aria-label="Theme">
            {(['system', 'light', 'dark'] as Theme[]).map((t) => (
              <button key={t} type="button" className="chip" aria-pressed={theme === t}
                onClick={() => { setTheme(t); setThemeState(t); }}>
                {t === 'system' ? 'Match my device' : t === 'light' ? 'Light' : 'Dark'}
              </button>
            ))}
          </div>
          <p className="small muted" style={{ marginTop: 12 }}>Accent color {!isPro && <span className="pro-badge">✦ Pro</span>}</p>
          <div className="accent-row" role="group" aria-label="Accent color">
            {ACCENTS.map((a) => {
              const locked = !isPro && a.id !== 'blue';
              return (
                <button key={a.id} type="button" className="accent" style={{ background: a.color }} aria-pressed={accent === a.id}
                  aria-label={`${a.label}${locked ? ' (Pro)' : ''}`} title={`${a.label}${locked ? ' (Cramm Pro)' : ''}`}
                  onClick={() => {
                    if (locked) { notify('Extra colors are part of Cramm Pro'); navigate('/app/pro'); return; }
                    setAccent(a.id); setAccentState(a.id);
                  }}>{locked && <span className="lock" aria-hidden="true">🔒</span>}</button>
              );
            })}
          </div>
          <p className="small muted">Tip: press <kbd>Ctrl</kbd> + <kbd>K</kbd> (or <kbd>/</kbd>) anywhere to search everything.</p>
        </Card>

        <Card title="Cramm Pro">
          <p className="small muted">{isPro ? "You have Cramm Pro. Thanks for supporting Cramm!"
            : PAYMENTS_ON ? 'Print your flashcards, pick extra colors and support Cramm.'
            : profile.proWaitlist ? "You're on the Pro waitlist. We'll let you know when it's ready." : 'Pro is planned with a few extras. It is not for sale yet.'}</p>
          <div><Link className="btn" to="/app/pro">{isPro ? 'Manage Pro' : PAYMENTS_ON ? 'See Cramm Pro' : profile.proWaitlist ? 'See Pro plans' : 'See plans and join the waitlist'}</Link></div>
        </Card>

        <Card title="Change password">
          <form className="form" onSubmit={changePassword}>
            <label>New password
              <input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <div><button className="btn primary" disabled={busy === 'password'}>{busy === 'password' ? 'Saving…' : 'Change password'}</button></div>
          </form>
        </Card>

        <Card title="Your data">
          <p className="muted small">You have {counts}.</p>
          <div className="row">
            <button className="btn" onClick={download}>Download my data</button>
          </div>
          <p className="small muted">Saves everything as a file on your device (JSON format), so you always have your own copy.</p>
          <hr className="sep" />
          <h3>Start over</h3>
          <p className="small muted">Deletes all your subjects, assignments, flashcards, quiz scores, study time and plans. Your account stays.</p>
          <ConfirmButton className="btn danger" confirmText="Click again to erase everything" onConfirm={() => {
            store.update(() => emptyData());
            updateProfile({ onboardingDismissed: false });
            notify('All your study data was deleted');
            navigate('/app');
          }}>Delete all my study data</ConfirmButton>
        </Card>

        <Card title="Delete account">
          {isPro && <p className="form-error">You have Cramm Pro. Cancel your subscription first{portalUrl(user?.email) ? <> (<a href={portalUrl(user?.email)} target="_blank" rel="noreferrer">manage subscription</a>)</> : ''}, or Stripe will keep charging you.</p>}
          <p className="small muted">Permanently deletes your account and all your data. This can't be undone. Download your data first if you want to keep it.</p>
          <ConfirmButton className="btn danger" confirmText="Click again to delete my account forever" onConfirm={() => { if (isPro) { setError('Please cancel your Cramm Pro subscription before deleting your account.'); return; } deleteAccount(); }}>
            {busy === 'account' ? 'Deleting…' : 'Delete my account'}
          </ConfirmButton>
        </Card>
      </div>
    </>
  );
}

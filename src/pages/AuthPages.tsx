// AuthPages.tsx — the sign up, log in, forgot password and new password screens.
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../lib/auth';
import { Logo } from '../components/Icon';

/** The shared frame: logo on top, a white card in the middle of a light blue page. */
function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer?: ReactNode }) {
  const { configured } = useAuth();
  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-soft to-page px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2 text-lg font-extrabold">
          <Logo /> StudyPilot <span className="text-brand">AI</span>
        </Link>
        <div className="card !p-6 sm:!p-8">
          <h1 className="!text-2xl sm:!text-3xl">{title}</h1>
          <p className="mt-1 text-muted">{subtitle}</p>
          {!configured && (
            <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
              Accounts aren’t connected yet. Add the Supabase settings (see README) to turn them on.
            </p>
          )}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <p className="mt-5 text-center text-muted">{footer}</p>}
      </div>
    </div>
  );
}

function ErrorBox({ text }: { text: string }) {
  return text ? <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700 dark:bg-red-950 dark:text-red-200">{text}</p> : null;
}

function SuccessBox({ children }: { children: ReactNode }) {
  return <div role="status" className="rounded-xl bg-soft p-4 text-brand-ink">{children}</div>;
}

export function LoginPage() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/app';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError('');
    const r = await signIn(email.trim(), password);
    setBusy(false);
    if (r.error) setError(r.error); else navigate(from, { replace: true });
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to see your study dashboard."
      footer={<>New to StudyPilot? <Link to="/signup" className="font-bold text-brand-ink">Create an account</Link></>}>
      <form className="form" onSubmit={submit}>
        <ErrorBox text={error} />
        <label>Email<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>
          <span className="flex justify-between">Password <Link to="/forgot-password" className="font-semibold text-brand-ink">Forgot password?</Link></span>
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button className="btn primary w-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
    </AuthShell>
  );
}

export function SignupPage() {
  const { user, signUp } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState('');

  if (user) return <Navigate to="/app" replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError('Please use at least 8 characters for your password.');
    setBusy(true); setError('');
    const r = await signUp(email.trim(), password);
    setBusy(false);
    if (r.error) setError(r.error);
    else if (r.needsConfirmation) setSentTo(email.trim());
    else navigate('/app', { replace: true });
  };

  if (sentTo) {
    return (
      <AuthShell title="Check your email" subtitle="One last step to finish creating your account.">
        <SuccessBox>We sent a confirmation link to <b>{sentTo}</b>. Click it to activate your account. It can take a minute, and may land in spam.</SuccessBox>
        <Link to="/login" className="btn mt-4 w-full">Go to log in</Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Create your free account" subtitle="Your study data stays private to you."
      footer={<>Already have an account? <Link to="/login" className="font-bold text-brand-ink">Log in</Link></>}>
      <form className="form" onSubmit={submit}>
        <ErrorBox text={error} />
        <label>Email<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <p className="-mt-2 text-sm text-muted">At least 8 characters.</p>
        <button className="btn primary w-full" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError('');
    const r = await sendPasswordReset(email.trim());
    setBusy(false);
    if (r.error) setError(r.error); else setSent(true);
  };

  return (
    <AuthShell title="Reset your password" subtitle="We’ll email you a link to choose a new one."
      footer={<Link to="/login" className="font-bold text-brand-ink">Back to log in</Link>}>
      {sent ? (
        <SuccessBox>If an account exists for <b>{email}</b>, a reset link is on its way. Check your inbox and spam folder.</SuccessBox>
      ) : (
        <form className="form" onSubmit={submit}>
          <ErrorBox text={error} />
          <label>Email<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <button className="btn primary w-full" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
        </form>
      )}
    </AuthShell>
  );
}

/** Opened from the reset email. The link logs you in for a moment so you can set a new password. */
export function ResetPasswordPage() {
  const { user, loading, updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError('Please use at least 8 characters for your password.');
    setBusy(true); setError('');
    const r = await updatePassword(password);
    setBusy(false);
    if (r.error) setError(r.error); else navigate('/app', { replace: true });
  };

  if (!loading && !user) {
    return (
      <AuthShell title="Link expired" subtitle="This reset link is no longer valid.">
        <Link to="/forgot-password" className="btn primary w-full">Send a new link</Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Choose a new password" subtitle="Pick something you haven’t used before.">
      <form className="form" onSubmit={submit}>
        <ErrorBox text={error} />
        <label>New password<input type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button className="btn primary w-full" disabled={busy || loading}>{busy ? 'Saving…' : 'Save new password'}</button>
      </form>
    </AuthShell>
  );
}

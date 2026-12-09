// Pro.tsx — the in-app page about Cramm Pro and its waitlist.
// Joining the waitlist only saves a "yes, I'm interested" note on your account.
// It does not charge you or ask for any payment details.
import { useState } from 'react';
import { useAuth } from '../lib/auth';
import type { ToastApi } from '../components/Toast';
import { PageHeader } from '../components/ui';
import { PlanCards } from '../components/pro/plans';

export function Pro({ notify }: { notify: ToastApi['notify'] }) {
  const { profile, updateProfile } = useAuth();
  const [busy, setBusy] = useState(false);
  const toggle = async () => {
    setBusy(true);
    const r = await updateProfile({ proWaitlist: !profile.proWaitlist });
    setBusy(false);
    if (r.error) notify(`Couldn't save: ${r.error}`);
    else notify(profile.proWaitlist ? 'You left the Pro waitlist' : "You're on the Pro waitlist!");
  };
  return (
    <>
      <PageHeader title="Cramm Pro" subtitle="Everything you use today stays free. Pro will add extras on top." />
      <PlanCards proAction={profile.proWaitlist ? (
        <div className="row">
          <span className="badge">✓ You're on the waitlist</span>
          <button className="btn sm ghost" disabled={busy} onClick={toggle}>Leave waitlist</button>
        </div>
      ) : (
        <button className="btn primary" disabled={busy} onClick={toggle}>{busy ? 'Saving…' : 'Join the Pro waitlist'}</button>
      )} />
    </>
  );
}

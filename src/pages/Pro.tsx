// Pro.tsx — the in-app Cramm Pro page: upgrade, manage your subscription, or join the waitlist.
// Payments happen on Stripe's own secure page. Cramm never sees card details.
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useAuth } from '../lib/auth';
import { PAYMENTS_ON, TEST_MODE, checkoutUrl, portalUrl, usePro } from '../lib/pro';
import type { ToastApi } from '../components/Toast';
import { PageHeader } from '../components/ui';
import { PlanCards } from '../components/pro/plans';

export function Pro({ notify }: { notify: ToastApi['notify'] }) {
  const { user, profile, updateProfile } = useAuth();
  const { isPro, status, refresh } = usePro();
  const [params, setParams] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(params.get('paid') === '1');
  const tries = useRef(0);

  // Coming back from Stripe: the webhook usually takes a few seconds, so check again a few times.
  useEffect(() => {
    if (!waiting) return;
    if (isPro) { setWaiting(false); setParams({}, { replace: true }); notify('Welcome to Cramm Pro! ✦'); return; }
    const id = setTimeout(async () => {
      tries.current += 1;
      const s = await refresh();
      if (!s && tries.current >= 20) setWaiting(false);
    }, 3000);
    return () => clearTimeout(id);
  }, [waiting, isPro, status, refresh, notify, setParams]);

  const toggleWaitlist = async () => {
    setBusy(true);
    const r = await updateProfile({ proWaitlist: !profile.proWaitlist });
    setBusy(false);
    if (r.error) notify(`Couldn't save: ${r.error}`);
    else notify(profile.proWaitlist ? 'You left the Pro waitlist' : "You're on the Pro waitlist!");
  };

  const manage = portalUrl(user?.email);
  let action;
  if (isPro) {
    action = (
      <div className="grid-gap">
        <span className="pro-badge">✦ You have Cramm Pro</span>
        {status === 'past_due' && <p className="form-error">Your last payment didn't go through. Please update your card so you keep Pro.</p>}
        {manage ? <a className="btn" href={manage} target="_blank" rel="noreferrer">Manage or cancel subscription</a>
          : <p className="small muted">To cancel, use the link in your Stripe receipt email.</p>}
      </div>
    );
  } else if (PAYMENTS_ON && user) {
    action = (
      <div className="grid-gap">
        {waiting && <p className="badge">Confirming your payment with Stripe…</p>}
        {!waiting && params.get('paid') === '1' && <p className="form-error">We haven't heard from Stripe yet. If you paid, refresh this page in a minute.</p>}
        <a className="btn primary" href={checkoutUrl(user.id, user.email)}>Upgrade to Pro</a>
        <p className="small muted">You'll pay on Stripe's secure page. Cramm never sees your card.</p>
        {TEST_MODE && <p className="test-note">Test mode: no real money is charged. Use card 4242 4242 4242 4242, any future date and any CVC.</p>}
      </div>
    );
  } else {
    action = profile.proWaitlist ? (
      <div className="row">
        <span className="badge">✓ You're on the waitlist</span>
        <button className="btn sm ghost" disabled={busy} onClick={toggleWaitlist}>Leave waitlist</button>
      </div>
    ) : (
      <button className="btn primary" disabled={busy} onClick={toggleWaitlist}>{busy ? 'Saving…' : 'Join the Pro waitlist'}</button>
    );
  }

  return (
    <>
      <PageHeader title="Cramm Pro" subtitle="Everything you use today stays free. Pro adds extras on top." />
      <PlanCards proAction={action} />
    </>
  );
}

// pro.tsx — knows whether the logged-in student has paid for Cramm Pro.
//
// How paying works:
//  1. "Upgrade" opens a Stripe payment page (a Stripe "Payment Link").
//     We add the student's Cramm user id to that link so Stripe can tell us who paid.
//  2. After a real payment, Stripe tells our stripe-webhook function, which
//     saves the student's status in the "subscriptions" table.
//  3. This file reads that table. The browser can only READ it, never change it.
//
// The three settings below are public (they're just web links and a label), so they
// can live in Vercel's environment variables. When they're missing, Pro shows the waitlist.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from './supabase';
import { useAuth } from './auth';

export const PAYMENT_LINK = (import.meta.env.VITE_STRIPE_PAYMENT_LINK as string | undefined)?.trim() ?? '';
export const PORTAL_URL = (import.meta.env.VITE_STRIPE_PORTAL_URL as string | undefined)?.trim() ?? '';
export const PRICE_LABEL = (import.meta.env.VITE_PRO_PRICE as string | undefined)?.trim() ?? '';
/** True once a Stripe payment link has been set up for this site. */
export const PAYMENTS_ON = /^https:\/\/(buy\.stripe\.com|checkout\.stripe\.com)\//.test(PAYMENT_LINK);
/** Stripe's own test payment links start with /test_. */
export const TEST_MODE = PAYMENTS_ON && /stripe\.com\/test_/.test(PAYMENT_LINK);

const ACTIVE = ['active', 'trialing', 'past_due'];

interface ProState { isPro: boolean; status: string | null; loading: boolean; refresh: () => Promise<string | null> }
const ProContext = createContext<ProState>({ isPro: false, status: null, loading: false, refresh: async () => null });

export function ProProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!supabase || !user) { setLoading(false); return null; }
    const { data, error } = await supabase.from('subscriptions').select('status').limit(1);
    // If the table doesn't exist yet (setup not finished), just treat everyone as Free.
    const s = !error && Array.isArray(data) && data[0] ? String(data[0].status) : null;
    setStatus(s); setLoading(false);
    return s;
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  return <ProContext.Provider value={{ isPro: !!status && ACTIVE.includes(status), status, loading, refresh }}>{children}</ProContext.Provider>;
}

export const usePro = () => useContext(ProContext);

/** The Stripe payment page for this student, with their id and email filled in. */
export function checkoutUrl(userId: string, email?: string | null) {
  const u = new URL(PAYMENT_LINK);
  u.searchParams.set('client_reference_id', userId);
  if (email) u.searchParams.set('prefilled_email', email);
  return u.toString();
}

/** Stripe's customer portal, where students cancel or change their card. */
export function portalUrl(email?: string | null) {
  if (!PORTAL_URL) return '';
  const u = new URL(PORTAL_URL);
  if (email) u.searchParams.set('prefilled_email', email);
  return u.toString();
}

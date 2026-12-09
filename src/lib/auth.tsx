// auth.tsx — keeps track of who is logged in, and offers sign up / log in / log out.
// Any screen can call useAuth() to get the current student.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from './supabase';

interface AuthState {
  user: User | null;
  loading: boolean;          // true while we check if you're already logged in
  configured: boolean;       // false if the Supabase settings are missing
  recovering: boolean;       // true after clicking a "reset password" email link
  signUp: (email: string, password: string) => Promise<{ error?: string; needsConfirmation?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ error?: string }>;
  updatePassword: (password: string) => Promise<{ error?: string }>;
  profile: Profile;
  updateProfile: (change: Partial<Profile>) => Promise<{ error?: string }>;
}

/** Small personal settings, stored on the student's account (Supabase "user metadata"). */
export interface Profile {
  displayName: string;
  weeklyGoalMinutes: number;
  onboardingDismissed: boolean;
  /** Said "I'm interested" in Cramm Pro. Nothing is charged. */
  proWaitlist: boolean;
}

const AuthContext = createContext<AuthState | null>(null);
const NOT_SET_UP = 'Accounts are not set up yet: the Supabase settings are missing.';

/** Turns Supabase's technical error messages into plain English. */
function friendly(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login')) return 'That email and password don’t match. Check them and try again.';
  if (m.includes('email not confirmed')) return 'Please confirm your email first. Check your inbox for the link we sent.';
  if (m.includes('already registered')) return 'An account with this email already exists. Try logging in instead.';
  if (m.includes('rate limit')) return 'Too many attempts or emails. Please wait a few minutes and try again.';
  if (m.includes('password should be')) return 'Please choose a stronger password (at least 8 characters).';
  if (m.includes('failed to fetch')) return 'Could not reach the server. Check your internet connection.';
  return message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(!!supabase);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    // 1. Are we already logged in from an earlier visit?
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false); });
    // 2. Update whenever someone logs in or out (in this tab or another).
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const meta = (session?.user?.user_metadata ?? {}) as Record<string, unknown>;
  const profile: Profile = {
    displayName: typeof meta.display_name === 'string' ? meta.display_name : '',
    weeklyGoalMinutes: typeof meta.weekly_goal_minutes === 'number' ? meta.weekly_goal_minutes : 300,
    onboardingDismissed: meta.onboarding_dismissed === true,
    proWaitlist: meta.pro_waitlist === true,
  };

  const value: AuthState = {
    user: session?.user ?? null,
    profile,
    async updateProfile(change) {
      if (!supabase) return { error: NOT_SET_UP };
      const data: Record<string, unknown> = {};
      if (change.displayName !== undefined) data.display_name = change.displayName;
      if (change.weeklyGoalMinutes !== undefined) data.weekly_goal_minutes = change.weeklyGoalMinutes;
      if (change.onboardingDismissed !== undefined) data.onboarding_dismissed = change.onboardingDismissed;
      if (change.proWaitlist !== undefined) data.pro_waitlist = change.proWaitlist;
      const { data: res, error } = await supabase.auth.updateUser({ data });
      if (error) return { error: friendly(error.message) };
      if (res.user) setSession((s) => (s ? { ...s, user: res.user } : s));
      return {};
    },
    loading,
    configured: !!supabase,
    recovering,
    async signUp(email, password) {
      if (!supabase) return { error: NOT_SET_UP };
      const { data, error } = await supabase.auth.signUp({
        email, password, options: { emailRedirectTo: `${window.location.origin}/app` },
      });
      if (error) return { error: friendly(error.message) };
      // Supabase hides whether an email is already used; an empty identities list means it is.
      if (data.user && data.user.identities?.length === 0) return { error: friendly('already registered') };
      return { needsConfirmation: !data.session };
    },
    async signIn(email, password) {
      if (!supabase) return { error: NOT_SET_UP };
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return error ? { error: friendly(error.message) } : {};
    },
    async signOut() {
      await supabase?.auth.signOut();
    },
    async sendPasswordReset(email) {
      if (!supabase) return { error: NOT_SET_UP };
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
      return error ? { error: friendly(error.message) } : {};
    },
    async updatePassword(password) {
      if (!supabase) return { error: NOT_SET_UP };
      const { error } = await supabase.auth.updateUser({ password });
      if (!error) setRecovering(false);
      return error ? { error: friendly(error.message) } : {};
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

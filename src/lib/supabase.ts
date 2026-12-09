// supabase.ts — the connection to Supabase (our accounts + database service).
// The address and key come from .env.local on your computer, or from
// Vercel's Environment Variables on the live site. They are never typed
// into the code itself.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

/** null when the settings are missing, so the app can explain what to do. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

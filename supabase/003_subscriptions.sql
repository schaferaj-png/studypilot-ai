-- =====================================================================
-- Cramm · Pro subscriptions
-- Paste into Supabase → SQL Editor → New query → Run. Safe to run again.
--
-- One row per student who has paid for Cramm Pro.
-- * Students can READ their own row (so the app knows they're Pro).
-- * Students can NOT create or change rows. Only the stripe-webhook Edge
--   Function can, after Stripe has confirmed a real payment. It uses the
--   server-only secret key, which never reaches the browser.
-- =====================================================================
create table if not exists public.subscriptions (
  user_id                uuid primary key references auth.users (id) on delete cascade,
  stripe_customer_id     text,
  stripe_subscription_id text unique,
  status                 text not null default 'incomplete', -- active, trialing, past_due, canceled, …
  updated_at             timestamptz not null default now()
);

alter table public.subscriptions enable row level security;

drop policy if exists "Students can read their own subscription" on public.subscriptions;
create policy "Students can read their own subscription"
  on public.subscriptions for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- No insert/update/delete policies on purpose: the browser can only read.
revoke all on public.subscriptions from anon;
revoke insert, update, delete on public.subscriptions from authenticated;
grant select on public.subscriptions to authenticated;

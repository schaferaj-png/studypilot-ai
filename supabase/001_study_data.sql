-- =====================================================================
-- StudyPilot AI · database setup (Stage C)
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- It is safe to run more than once.
--
-- What it does:
--   1. Creates one table for each kind of study data.
--   2. Every row stores user_id: the student it belongs to.
--   3. Turns on Row Level Security (RLS) with one rule per table:
--      "a student can only see and change rows where user_id is their own id".
--      This is what keeps each student's data private, even though the
--      website's key is public.
-- =====================================================================

-- ---------- Tables ----------
create table if not exists public.subjects (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 80),
  color       text not null default '#2f7cf6',
  teacher     text not null default '',
  created_at  timestamptz not null default now()
);

create table if not exists public.assignments (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id  uuid not null references public.subjects (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 200),
  due_date    date not null,
  done        boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists public.study_sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id  uuid references public.subjects (id) on delete set null,   -- history stays if a subject is deleted
  date        date not null,
  minutes     integer not null check (minutes between 1 and 600),
  created_at  timestamptz not null default now()
);

create table if not exists public.decks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id  uuid not null references public.subjects (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 120),
  created_at  timestamptz not null default now()
);

create table if not exists public.flashcards (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  deck_id     uuid not null references public.decks (id) on delete cascade,
  front       text not null check (char_length(front) between 1 and 500),
  back        text not null check (char_length(back) between 1 and 1000),
  known       boolean not null default false,
  position    integer not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists public.quiz_results (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id  uuid references public.subjects (id) on delete set null,
  deck_id     uuid references public.decks (id) on delete set null,
  date        date not null,
  score       integer not null check (score >= 0),
  total       integer not null check (total > 0 and score <= total),
  created_at  timestamptz not null default now()
);

create table if not exists public.plan_tasks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id  uuid not null references public.subjects (id) on delete cascade,
  date        date not null,
  title       text not null check (char_length(title) between 1 and 200),
  minutes     integer not null check (minutes between 1 and 600),
  done        boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ---------- Privacy rules (Row Level Security) ----------
do $$
declare t text;
begin
  foreach t in array array['subjects','assignments','study_sessions','decks','flashcards','quiz_results','plan_tasks']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "Students manage their own rows" on public.%I', t);
    execute format($p$create policy "Students manage their own rows" on public.%I
                     for all to authenticated
                     using ((select auth.uid()) = user_id)
                     with check ((select auth.uid()) = user_id)$p$, t);
    -- Logged-in students may use the table (RLS above still limits them to their own rows).
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    -- Visitors who are not logged in get no access at all.
    execute format('revoke all on public.%I from anon', t);
    -- Speeds up "find this student's rows".
    execute format('create index if not exists %I on public.%I (user_id)', t || '_user_id_idx', t);
  end loop;
end $$;

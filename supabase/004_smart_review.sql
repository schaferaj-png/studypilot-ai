-- =====================================================================
-- Cramm · Smart review (Pro)
-- Paste into Supabase → SQL Editor → New query → Run. Safe to run again.
--
-- Adds two columns to flashcards so each card remembers when it should
-- come back. Until this runs, smart review still works within a visit,
-- but the schedule isn't saved between visits.
-- =====================================================================
alter table public.flashcards add column if not exists box smallint not null default 0 check (box between 0 and 20);
alter table public.flashcards add column if not exists due_on date;

-- =====================================================================
-- StudyPilot AI · let students delete their own account (optional)
-- Paste into Supabase → SQL Editor → New query → Run. Safe to run again.
--
-- Deleting an account needs special permission that the website's public
-- key doesn't have. This function runs with that permission, but it can
-- ONLY delete the account of the student who is logged in and calling it.
-- All their study data is removed too (the tables use "on delete cascade").
-- =====================================================================
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not logged in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Grant the signed-in role access to the foundation tables.
--
-- Newer Supabase projects do not automatically expose tables created in SQL
-- to the Data API, so without these grants every request fails with
-- "permission denied" (42501). RLS policies still decide WHICH rows a user can
-- touch; these grants only allow the role to reach the tables at all.
-- The anonymous role gets nothing: signed-out visitors cannot read any data.

grant usage on schema public to authenticated;

grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.study_tasks to authenticated;
grant select, insert, update, delete on table public.study_sessions to authenticated;

revoke all on table public.profiles, public.study_tasks, public.study_sessions from anon;

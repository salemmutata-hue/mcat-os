-- Lets the hourly `notify` Edge Function (which runs as the service role)
-- read what it needs to write reminders. New Supabase projects don't grant
-- table access to service_role automatically. Read-only on study data; it can
-- also mark a device as reminded today and forget expired devices. Safe to
-- re-run (Salem pastes this into the SQL editor).

grant usage on schema public to service_role;
grant select, update, delete on table public.push_subscriptions to service_role;
grant select on table public.profiles to service_role;
grant select on table public.study_tasks to service_role;
grant select on table public.study_sessions to service_role;
grant select on table public.flashcards to service_role;
grant select on table public.practice_questions to service_role;
grant select on table public.reflections to service_role;

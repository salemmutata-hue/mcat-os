-- Daily check-ins (reflections) for the AI Study Coach: how you felt, what
-- you learned, what confused you, what to review and tomorrow's focus. One
-- per day. Safe to re-run (Salem pastes this into the SQL editor).

create table if not exists public.reflections (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day         date not null,
  -- 1 = rough … 5 = great; null when skipped.
  mood        smallint check (mood is null or mood between 1 and 5),
  learned     text check (learned is null or char_length(learned) <= 2000),
  confused    text check (confused is null or char_length(confused) <= 2000),
  to_review   text check (to_review is null or char_length(to_review) <= 2000),
  focus       text check (focus is null or char_length(focus) <= 2000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, day)
);

alter table public.reflections enable row level security;

drop policy if exists "reflections: read own"   on public.reflections;
drop policy if exists "reflections: insert own" on public.reflections;
drop policy if exists "reflections: update own" on public.reflections;
drop policy if exists "reflections: delete own" on public.reflections;
create policy "reflections: read own"   on public.reflections for select to authenticated using ((select auth.uid()) = user_id);
create policy "reflections: insert own" on public.reflections for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "reflections: update own" on public.reflections for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "reflections: delete own" on public.reflections for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.reflections to authenticated;

drop trigger if exists reflections_set_updated_at on public.reflections;
create trigger reflections_set_updated_at before update on public.reflections
  for each row execute function public.set_updated_at();

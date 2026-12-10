-- Score log: full-length practice exam scores Salem enters by hand (AAMC
-- official or third-party), for a trend against the target score. Only
-- scores the user types: nothing here is estimated. Safe to re-run
-- (Salem pastes this into the SQL editor).

create table if not exists public.score_logs (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  taken_on     date not null,
  exam_name    text not null check (char_length(exam_name) between 1 and 120),
  -- 'aamc' = official AAMC practice exam; 'third_party' = other company.
  source       text not null default 'aamc' check (source in ('aamc', 'third_party')),
  chem_phys    smallint check (chem_phys is null or chem_phys between 118 and 132),
  cars         smallint check (cars is null or cars between 118 and 132),
  bio_biochem  smallint check (bio_biochem is null or bio_biochem between 118 and 132),
  psych_soc    smallint check (psych_soc is null or psych_soc between 118 and 132),
  total        smallint not null check (total between 472 and 528),
  notes        text check (notes is null or char_length(notes) <= 2000),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists score_logs_user_day on public.score_logs (user_id, taken_on);

alter table public.score_logs enable row level security;

drop policy if exists "score_logs: read own"   on public.score_logs;
drop policy if exists "score_logs: insert own" on public.score_logs;
drop policy if exists "score_logs: update own" on public.score_logs;
drop policy if exists "score_logs: delete own" on public.score_logs;
create policy "score_logs: read own"   on public.score_logs for select to authenticated using ((select auth.uid()) = user_id);
create policy "score_logs: insert own" on public.score_logs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "score_logs: update own" on public.score_logs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "score_logs: delete own" on public.score_logs for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.score_logs to authenticated;

drop trigger if exists score_logs_set_updated_at on public.score_logs;
create trigger score_logs_set_updated_at before update on public.score_logs
  for each row execute function public.set_updated_at();

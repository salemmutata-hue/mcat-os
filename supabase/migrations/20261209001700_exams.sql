-- Full-length exams: four timed sections, each a practice set, taken in
-- order with breaks. Scores are raw percent only. Safe to re-run (Salem
-- pastes this into the SQL editor).

create table if not exists public.exams (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title         text not null check (char_length(title) between 1 and 200),
  -- The sections in the order they are taken, and the practice set holding each one's questions.
  sections      text[] not null check (cardinality(sections) between 1 and 4 and sections <@ array['cp', 'cars', 'bb', 'ps']),
  set_ids       uuid[] not null,
  status        text not null default 'in_progress' check (status in ('in_progress', 'done')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  completed_at  timestamptz,
  constraint exams_one_set_per_section check (cardinality(set_ids) = cardinality(sections))
);
create index if not exists exams_user_idx on public.exams (user_id, created_at);

-- Every section's practice set must belong to the same user.
create or replace function public.check_exam_sets()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    select 1 from unnest(new.set_ids) as s(id)
    where not exists (select 1 from public.practice_sets p where p.id = s.id and p.user_id = new.user_id)
  ) then
    raise exception 'practice set does not belong to this user';
  end if;
  return new;
end;
$$;

alter table public.exams enable row level security;

drop policy if exists "exams: read own"   on public.exams;
drop policy if exists "exams: insert own" on public.exams;
drop policy if exists "exams: update own" on public.exams;
drop policy if exists "exams: delete own" on public.exams;
create policy "exams: read own"   on public.exams for select to authenticated using ((select auth.uid()) = user_id);
create policy "exams: insert own" on public.exams for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "exams: update own" on public.exams for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "exams: delete own" on public.exams for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.exams to authenticated;

drop trigger if exists exams_set_updated_at on public.exams;
create trigger exams_set_updated_at before update on public.exams
  for each row execute function public.set_updated_at();
drop trigger if exists exams_sets on public.exams;
create trigger exams_sets before insert or update of set_ids, user_id on public.exams
  for each row execute function public.check_exam_sets();

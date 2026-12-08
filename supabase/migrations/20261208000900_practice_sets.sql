-- Practice sets: original AAMC-style questions written by AI from the user's
-- own read textbooks, each citing the real pages it is based on.
-- Safe to re-run (Salem pastes this into the Supabase SQL editor).

create table if not exists public.practice_sets (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title           text not null check (char_length(title) between 1 and 200),
  category_codes  text[] not null default '{}' check (cardinality(category_codes) <= 40),
  status          text not null default 'in_progress' check (status in ('in_progress', 'done')),
  model           text check (char_length(model) <= 100),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  completed_at    timestamptz
);
create index if not exists practice_sets_user_idx on public.practice_sets (user_id, created_at desc);

create table if not exists public.practice_questions (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  set_id          uuid not null references public.practice_sets (id) on delete cascade,
  position        integer not null check (position between 1 and 200),
  question_type   text not null check (question_type in ('passage', 'discrete')),
  passage_title   text check (char_length(passage_title) <= 300),
  passage         text check (char_length(passage) <= 20000),
  stem            text not null check (char_length(stem) between 1 and 5000),
  options         text[] not null check (cardinality(options) = 4),
  answer          smallint not null check (answer between 0 and 3),
  explanation     text not null check (char_length(explanation) between 1 and 10000),
  skill           smallint check (skill between 1 and 4),
  category_codes  text[] not null default '{}' check (cardinality(category_codes) <= 5),
  resource_id     uuid references public.resources (id) on delete set null,
  cited_pages     integer[] not null default '{}' check (cardinality(cited_pages) <= 30),
  selected        smallint check (selected between 0 and 3),
  confidence      text check (confidence in ('certain', 'mostly', 'between_two', 'unsure', 'guessed')),
  is_correct      boolean,
  time_seconds    integer check (time_seconds between 0 and 7200),
  attempt_id      uuid references public.question_attempts (id) on delete set null,
  answered_at     timestamptz,
  created_at      timestamptz not null default now(),
  constraint practice_questions_position_unique unique (set_id, position),
  constraint practice_questions_answer_consistent check (selected is null or is_correct is null or (selected = answer) = is_correct)
);
create index if not exists practice_questions_set_idx on public.practice_questions (set_id, position);
create index if not exists practice_questions_user_idx on public.practice_questions (user_id);

-- The set, resource and attempt a question points to must belong to the same user.
create or replace function public.check_practice_question_refs()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (select 1 from public.practice_sets s where s.id = new.set_id and s.user_id = new.user_id) then
    raise exception 'practice set % does not belong to this user', new.set_id;
  end if;
  if new.resource_id is not null and not exists (select 1 from public.resources r where r.id = new.resource_id and r.user_id = new.user_id) then
    raise exception 'resource % does not belong to this user', new.resource_id;
  end if;
  if new.attempt_id is not null and not exists (select 1 from public.question_attempts a where a.id = new.attempt_id and a.user_id = new.user_id) then
    raise exception 'attempt % does not belong to this user', new.attempt_id;
  end if;
  return new;
end;
$$;

alter table public.practice_sets enable row level security;
alter table public.practice_questions enable row level security;

drop policy if exists "practice_sets: read own"   on public.practice_sets;
drop policy if exists "practice_sets: insert own" on public.practice_sets;
drop policy if exists "practice_sets: update own" on public.practice_sets;
drop policy if exists "practice_sets: delete own" on public.practice_sets;
create policy "practice_sets: read own"   on public.practice_sets for select to authenticated using ((select auth.uid()) = user_id);
create policy "practice_sets: insert own" on public.practice_sets for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "practice_sets: update own" on public.practice_sets for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "practice_sets: delete own" on public.practice_sets for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "practice_questions: read own"   on public.practice_questions;
drop policy if exists "practice_questions: insert own" on public.practice_questions;
drop policy if exists "practice_questions: update own" on public.practice_questions;
drop policy if exists "practice_questions: delete own" on public.practice_questions;
create policy "practice_questions: read own"   on public.practice_questions for select to authenticated using ((select auth.uid()) = user_id);
create policy "practice_questions: insert own" on public.practice_questions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "practice_questions: update own" on public.practice_questions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "practice_questions: delete own" on public.practice_questions for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.practice_sets to authenticated;
grant select, insert, update, delete on table public.practice_questions to authenticated;

drop trigger if exists practice_sets_set_updated_at on public.practice_sets;
create trigger practice_sets_set_updated_at before update on public.practice_sets
  for each row execute function public.set_updated_at();
drop trigger if exists practice_questions_refs on public.practice_questions;
create trigger practice_questions_refs before insert or update of set_id, resource_id, attempt_id on public.practice_questions
  for each row execute function public.check_practice_question_refs();

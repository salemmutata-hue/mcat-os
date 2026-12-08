-- Question Bank from the user's own question files (UWorld 题目/答案 exports,
-- Examkrackers, practice exams…). Questions are copied from the user's private
-- files into their private bank; they are never shared and never used as AI
-- sources. Safe to re-run (Salem pastes this into the Supabase SQL editor).

create table if not exists public.bank_questions (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null default auth.uid() references auth.users (id) on delete cascade,
  resource_id         uuid not null references public.resources (id) on delete cascade,
  -- The answers file the answer/explanation came from, when it is a separate file.
  answer_resource_id  uuid references public.resources (id) on delete set null,
  position            integer not null check (position between 1 and 100000),
  -- The file's own label, e.g. "Question Id: 12345" or "Q7".
  question_ref        text check (char_length(question_ref) <= 100),
  passage             text check (char_length(passage) <= 20000),
  stem                text not null check (char_length(stem) between 1 and 5000),
  options             text[] not null check (cardinality(options) between 2 and 10),
  -- Index of the correct option; null when the file does not say.
  answer              smallint check (answer between 0 and 9),
  explanation         text check (char_length(explanation) <= 20000),
  source_pages        integer[] not null default '{}' check (cardinality(source_pages) <= 30),
  category_codes      text[] not null default '{}' check (cardinality(category_codes) <= 10),
  parsed_by           text not null default 'parser' check (parsed_by in ('parser', 'ai')),
  created_at          timestamptz not null default now(),
  constraint bank_questions_position_unique unique (resource_id, position)
);
create index if not exists bank_questions_user_idx on public.bank_questions (user_id, resource_id, position);

create or replace function public.check_bank_question_refs()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (select 1 from public.resources r where r.id = new.resource_id and r.user_id = new.user_id) then
    raise exception 'resource % does not belong to this user', new.resource_id;
  end if;
  if new.answer_resource_id is not null and not exists (select 1 from public.resources r where r.id = new.answer_resource_id and r.user_id = new.user_id) then
    raise exception 'resource % does not belong to this user', new.answer_resource_id;
  end if;
  return new;
end;
$$;

alter table public.bank_questions enable row level security;
drop policy if exists "bank_questions: read own"   on public.bank_questions;
drop policy if exists "bank_questions: insert own" on public.bank_questions;
drop policy if exists "bank_questions: update own" on public.bank_questions;
drop policy if exists "bank_questions: delete own" on public.bank_questions;
create policy "bank_questions: read own"   on public.bank_questions for select to authenticated using ((select auth.uid()) = user_id);
create policy "bank_questions: insert own" on public.bank_questions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "bank_questions: update own" on public.bank_questions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "bank_questions: delete own" on public.bank_questions for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on table public.bank_questions to authenticated;

drop trigger if exists bank_questions_refs on public.bank_questions;
create trigger bank_questions_refs before insert or update of resource_id, answer_resource_id on public.bank_questions
  for each row execute function public.check_bank_question_refs();

-- Import status per file.
alter table public.resources add column if not exists bank_status text not null default 'none';
alter table public.resources add column if not exists bank_count integer not null default 0;
alter table public.resources add column if not exists bank_error text;
alter table public.resources drop constraint if exists resources_bank_status_check;
alter table public.resources add constraint resources_bank_status_check check (bank_status in ('none', 'imported', 'partial', 'failed', 'paired'));
alter table public.resources drop constraint if exists resources_bank_count_check;
alter table public.resources add constraint resources_bank_count_check check (bank_count between 0 and 100000);
alter table public.resources drop constraint if exists resources_bank_error_check;
alter table public.resources add constraint resources_bank_error_check check (char_length(bank_error) <= 500);

-- Practice sets can be AI-written ('ai') or drawn from the user's files ('files').
alter table public.practice_sets add column if not exists origin text not null default 'ai';
alter table public.practice_sets drop constraint if exists practice_sets_origin_check;
alter table public.practice_sets add constraint practice_sets_origin_check check (origin in ('ai', 'files'));

alter table public.practice_questions add column if not exists bank_question_id uuid references public.bank_questions (id) on delete set null;
create index if not exists practice_questions_bank_idx on public.practice_questions (bank_question_id) where bank_question_id is not null;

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
  if new.bank_question_id is not null and not exists (select 1 from public.bank_questions b where b.id = new.bank_question_id and b.user_id = new.user_id) then
    raise exception 'question % does not belong to this user', new.bank_question_id;
  end if;
  return new;
end;
$$;

drop trigger if exists practice_questions_refs on public.practice_questions;
create trigger practice_questions_refs before insert or update of set_id, resource_id, attempt_id, bank_question_id on public.practice_questions
  for each row execute function public.check_practice_question_refs();

-- Manual question-attempt logging and the mistake notebook.
-- Attempts are logged by the user (from any question source); no question
-- content is stored yet — that arrives with the full Question Bank (phase 5).

create table if not exists public.question_attempts (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  attempted_at      timestamptz not null default now(),
  source            text check (char_length(source) <= 120),      -- e.g. "UWorld", "AAMC Section Bank"
  question_ref      text check (char_length(question_ref) <= 120), -- e.g. question ID or "Passage 3 Q2"
  section_id        text references public.exam_sections (id),
  subject           text,
  topic_id          uuid references public.topics (id) on delete set null,
  category_code     text references public.content_categories (code),
  question_type     text check (question_type in ('discrete', 'passage', 'experimental', 'calculation', 'data')),
  selected_answer   text check (selected_answer in ('A', 'B', 'C', 'D')),
  correct_answer    text check (correct_answer in ('A', 'B', 'C', 'D')),
  is_correct        boolean not null,
  confidence        text not null check (confidence in ('certain', 'mostly', 'between_two', 'unsure', 'guessed')),
  changed_answer    boolean not null default false,
  time_seconds      integer check (time_seconds between 0 and 7200),
  my_reasoning      text check (char_length(my_reasoning) <= 10000),
  what_confused     text check (char_length(what_confused) <= 10000),
  what_learned      text check (char_length(what_learned) <= 10000),
  needs_review      boolean not null default false,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint question_attempts_answer_consistent check (
    selected_answer is null or correct_answer is null or (selected_answer = correct_answer) = is_correct
  )
);

create index if not exists question_attempts_user_time_idx on public.question_attempts (user_id, attempted_at desc);
create index if not exists question_attempts_topic_idx on public.question_attempts (topic_id);

alter table public.question_attempts enable row level security;
create policy "question_attempts: read own"   on public.question_attempts for select to authenticated using ((select auth.uid()) = user_id);
create policy "question_attempts: insert own" on public.question_attempts for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "question_attempts: update own" on public.question_attempts for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "question_attempts: delete own" on public.question_attempts for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on table public.question_attempts to authenticated;

create trigger question_attempts_set_updated_at before update on public.question_attempts
  for each row execute function public.set_updated_at();
create trigger question_attempts_topic_owner before insert or update of topic_id on public.question_attempts
  for each row execute function public.check_topic_owner();

-- ---------------------------------------------------------------------------
create table if not exists public.mistakes (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  attempt_id    uuid references public.question_attempts (id) on delete set null,
  topic_id      uuid references public.topics (id) on delete set null,
  mistake_type  text not null check (mistake_type in (
                  'knowledge_gap', 'conceptual', 'calculation', 'formula_recall', 'vocabulary',
                  'misread_question', 'passage_comprehension', 'graph_interpretation',
                  'experimental_reasoning', 'incorrect_assumption', 'timing', 'careless',
                  'overthinking', 'second_guessing', 'overconfidence', 'lucky_guess')),
  description   text not null check (char_length(description) between 1 and 10000),
  lesson        text check (char_length(lesson) <= 10000),
  review_on     date,
  status        text not null default 'open' check (status in ('open', 'reviewed', 'resolved')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists mistakes_user_idx on public.mistakes (user_id, created_at desc);
create index if not exists mistakes_attempt_idx on public.mistakes (attempt_id);
create index if not exists mistakes_topic_idx on public.mistakes (topic_id);

alter table public.mistakes enable row level security;
create policy "mistakes: read own"   on public.mistakes for select to authenticated using ((select auth.uid()) = user_id);
create policy "mistakes: insert own" on public.mistakes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "mistakes: update own" on public.mistakes for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "mistakes: delete own" on public.mistakes for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on table public.mistakes to authenticated;

create trigger mistakes_set_updated_at before update on public.mistakes
  for each row execute function public.set_updated_at();
create trigger mistakes_topic_owner before insert or update of topic_id on public.mistakes
  for each row execute function public.check_topic_owner();

-- A mistake may only reference the same user's attempt.
create or replace function public.check_attempt_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.attempt_id is not null and not exists (
    select 1 from public.question_attempts a where a.id = new.attempt_id and a.user_id = new.user_id
  ) then
    raise exception 'attempt % does not belong to this user', new.attempt_id;
  end if;
  return new;
end;
$$;

create trigger mistakes_attempt_owner before insert or update of attempt_id on public.mistakes
  for each row execute function public.check_attempt_owner();

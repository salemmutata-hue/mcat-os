-- Question training log: one row per training step on a question, for the
-- training modes that sit on top of normal answering:
--   predict       Predict the Answer (your own answer before the choices show)
--   distractor    Distractor Detective (why each wrong choice is wrong / which trap got you)
--   blind_review  Blind Review after a timed set (revised answer before the key)
--   reverse       Reverse flashcards (you build the question for a given answer)
-- The details of each kind live in `data` (validated by the app); the row
-- links to the question attempt when there is one. Private to each user.
-- Safe to re-run (Salem pastes this into the SQL editor).

create table if not exists public.question_training (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind          text not null check (kind in ('predict', 'distractor', 'blind_review', 'reverse')),
  attempt_id    uuid references public.question_attempts (id) on delete set null,
  -- Which question this was about, e.g. a practice question id or "card:<id>".
  question_ref  text check (question_ref is null or char_length(question_ref) <= 200),
  data          jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 16000),
  created_at    timestamptz not null default now()
);

create index if not exists question_training_user on public.question_training (user_id, kind, created_at);

alter table public.question_training enable row level security;

drop policy if exists "question_training: read own"   on public.question_training;
drop policy if exists "question_training: insert own" on public.question_training;
drop policy if exists "question_training: update own" on public.question_training;
drop policy if exists "question_training: delete own" on public.question_training;
create policy "question_training: read own" on public.question_training for select to authenticated using ((select auth.uid()) = user_id);
-- A linked attempt must be yours too.
create policy "question_training: insert own" on public.question_training for insert to authenticated with check (
  (select auth.uid()) = user_id
  and (attempt_id is null or exists (select 1 from public.question_attempts a where a.id = attempt_id and a.user_id = (select auth.uid())))
);
create policy "question_training: update own" on public.question_training for update to authenticated using ((select auth.uid()) = user_id) with check (
  (select auth.uid()) = user_id
  and (attempt_id is null or exists (select 1 from public.question_attempts a where a.id = attempt_id and a.user_id = (select auth.uid())))
);
create policy "question_training: delete own" on public.question_training for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.question_training to authenticated;

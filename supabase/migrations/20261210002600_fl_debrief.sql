-- Full-length debrief: each miss from a logged full-length, sorted by kind
-- (content / misread / timing / reasoning), with why you picked your answer
-- and what you did to fix it. Typed in by the user; nothing is estimated.
-- Safe to re-run (Salem pastes this into the SQL editor).

create table if not exists public.debrief_items (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  score_log_id uuid not null references public.score_logs (id) on delete cascade,
  section      text not null check (section in ('cp', 'cars', 'bb', 'ps')),
  question_ref text check (question_ref is null or char_length(question_ref) <= 40),
  topic        text check (topic is null or char_length(topic) <= 200),
  kind         text not null check (kind in ('content', 'misread', 'timing', 'reasoning')),
  pick_reason  text check (pick_reason is null or pick_reason in ('sounded_right', 'outside_knowledge', 'two_left', 'guessed', 'changed_answer', 'rushed')),
  why          text check (why is null or char_length(why) <= 2000),
  fix          text check (fix is null or char_length(fix) <= 2000),
  fixed        boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists debrief_items_log on public.debrief_items (user_id, score_log_id);

alter table public.debrief_items enable row level security;

drop policy if exists "debrief_items: read own"   on public.debrief_items;
drop policy if exists "debrief_items: insert own" on public.debrief_items;
drop policy if exists "debrief_items: update own" on public.debrief_items;
drop policy if exists "debrief_items: delete own" on public.debrief_items;
create policy "debrief_items: read own"   on public.debrief_items for select to authenticated using ((select auth.uid()) = user_id);
-- The score log must be yours too.
create policy "debrief_items: insert own" on public.debrief_items for insert to authenticated with check (
  (select auth.uid()) = user_id and exists (select 1 from public.score_logs s where s.id = score_log_id and s.user_id = (select auth.uid()))
);
create policy "debrief_items: update own" on public.debrief_items for update to authenticated using ((select auth.uid()) = user_id) with check (
  (select auth.uid()) = user_id and exists (select 1 from public.score_logs s where s.id = score_log_id and s.user_id = (select auth.uid()))
);
create policy "debrief_items: delete own" on public.debrief_items for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.debrief_items to authenticated;

drop trigger if exists debrief_items_set_updated_at on public.debrief_items;
create trigger debrief_items_set_updated_at before update on public.debrief_items
  for each row execute function public.set_updated_at();

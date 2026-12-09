-- Goals and milestones: dated targets such as "Full-length 1", "Finish
-- content review" or "Score 510 on FL3", shown with countdowns. Safe to
-- re-run (Salem pastes this into the SQL editor).

create table if not exists public.milestones (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title         text not null check (char_length(title) between 1 and 200),
  kind          text not null default 'other' check (kind in ('full_length', 'content', 'score', 'other')),
  due_date      date not null,
  -- Only for score goals: the scaled score aimed for (472–528).
  target_score  int check (target_score is null or target_score between 472 and 528),
  notes         text check (notes is null or char_length(notes) <= 2000),
  done_at       timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists milestones_user_idx on public.milestones (user_id, due_date);

alter table public.milestones enable row level security;

drop policy if exists "milestones: read own"   on public.milestones;
drop policy if exists "milestones: insert own" on public.milestones;
drop policy if exists "milestones: update own" on public.milestones;
drop policy if exists "milestones: delete own" on public.milestones;
create policy "milestones: read own"   on public.milestones for select to authenticated using ((select auth.uid()) = user_id);
create policy "milestones: insert own" on public.milestones for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "milestones: update own" on public.milestones for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "milestones: delete own" on public.milestones for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.milestones to authenticated;

drop trigger if exists milestones_set_updated_at on public.milestones;
create trigger milestones_set_updated_at before update on public.milestones
  for each row execute function public.set_updated_at();

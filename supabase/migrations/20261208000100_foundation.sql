-- MCAT OS foundation schema
-- Creates: profiles, study_tasks, study_sessions
-- Every table has Row Level Security: a signed-in user can only see and
-- change their own rows. Safe to run once on a fresh Supabase project.

-- ---------------------------------------------------------------------------
-- Shared helper: keep updated_at current on every UPDATE
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles: one row per user (id = auth.users.id)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id                uuid primary key references auth.users (id) on delete cascade,
  display_name      text check (char_length(display_name) <= 80),
  exam_date         date,
  target_score      smallint check (target_score between 472 and 528),
  timezone          text,
  weekly_hours_goal numeric(5,1) check (weekly_hours_goal between 0 and 100),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own"   on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles: insert own" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles: update own" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
-- No delete policy: profiles are removed only when the auth user is deleted (cascade).

create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Create a profile automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- study_tasks: planned units of study
-- ---------------------------------------------------------------------------
create table if not exists public.study_tasks (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title             text not null check (char_length(title) between 1 and 200),
  subject           text,
  topic             text,
  task_type         text not null default 'content_review'
                    check (task_type in ('content_review','practice_questions','flashcards','practice_exam','exam_review','cars_passages','video','rest','other')),
  priority          text not null default 'medium' check (priority in ('high','medium','low')),
  status            text not null default 'todo' check (status in ('todo','in_progress','done','skipped')),
  scheduled_date    date,
  estimated_minutes integer check (estimated_minutes between 0 and 1440),
  actual_minutes    integer check (actual_minutes between 0 and 1440),
  resource_note     text,
  notes             text,
  completed_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists study_tasks_user_date_idx on public.study_tasks (user_id, scheduled_date);

alter table public.study_tasks enable row level security;

create policy "study_tasks: read own"   on public.study_tasks for select to authenticated using ((select auth.uid()) = user_id);
create policy "study_tasks: insert own" on public.study_tasks for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "study_tasks: update own" on public.study_tasks for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "study_tasks: delete own" on public.study_tasks for delete to authenticated using ((select auth.uid()) = user_id);

create trigger study_tasks_set_updated_at before update on public.study_tasks
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- study_sessions: time actually spent studying
-- ---------------------------------------------------------------------------
create table if not exists public.study_sessions (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null default auth.uid() references auth.users (id) on delete cascade,
  task_id             uuid references public.study_tasks (id) on delete set null,
  subject             text,
  topic               text,
  activity_type       text not null
                      check (activity_type in ('practice_questions','flashcards','cars_passages','practice_exam','exam_review','active_recall','reading','video','note_taking','other')),
  started_at          timestamptz not null,
  ended_at            timestamptz,
  planned_minutes     integer check (planned_minutes between 0 and 1440),
  actual_minutes      integer not null check (actual_minutes between 1 and 1440),
  questions_completed integer check (questions_completed >= 0),
  questions_correct   integer check (questions_correct >= 0),
  focus_level         smallint check (focus_level between 1 and 5),
  resource_note       text,
  notes               text,
  learning_outcome    text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint study_sessions_correct_le_completed
    check (questions_correct is null or (questions_completed is not null and questions_correct <= questions_completed)),
  constraint study_sessions_end_after_start
    check (ended_at is null or ended_at >= started_at)
);

create index if not exists study_sessions_user_started_idx on public.study_sessions (user_id, started_at desc);
create index if not exists study_sessions_task_idx on public.study_sessions (task_id);

alter table public.study_sessions enable row level security;

create policy "study_sessions: read own"   on public.study_sessions for select to authenticated using ((select auth.uid()) = user_id);
create policy "study_sessions: insert own" on public.study_sessions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "study_sessions: update own" on public.study_sessions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "study_sessions: delete own" on public.study_sessions for delete to authenticated using ((select auth.uid()) = user_id);

create trigger study_sessions_set_updated_at before update on public.study_sessions
  for each row execute function public.set_updated_at();

-- A session can only link to a task owned by the same user.
create or replace function public.check_session_task_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.task_id is not null and not exists (
    select 1 from public.study_tasks t where t.id = new.task_id and t.user_id = new.user_id
  ) then
    raise exception 'task % does not belong to this user', new.task_id;
  end if;
  return new;
end;
$$;

create trigger study_sessions_task_owner before insert or update of task_id on public.study_sessions
  for each row execute function public.check_session_task_owner();

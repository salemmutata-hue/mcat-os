-- Study buddy links: a private, unguessable link that shows a friend your
-- progress numbers (study time, questions and accuracy, cards reviewed,
-- tasks done, streak, days to the exam) and the TITLES of your planner tasks
-- for today and the next 6 days (Salem chose this). No books, notes, cards,
-- questions, mistakes, task notes or emails are shared. You can turn a link off at any time.
-- This is the only data anyone can see without signing in, and only through
-- buddy_progress() below. Safe to re-run.

create table if not exists public.buddy_links (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- 64 hex characters from two random UUIDs: not guessable.
  token       text not null unique default (replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')) check (token ~ '^[0-9a-f]{64}$'),
  -- The name the buddy page shows (for example your first name). Optional.
  label       text check (label is null or char_length(label) between 1 and 40),
  created_at  timestamptz not null default now(),
  revoked_at  timestamptz
);

create index if not exists buddy_links_user on public.buddy_links (user_id, created_at desc);

alter table public.buddy_links enable row level security;

drop policy if exists "buddy_links: read own"   on public.buddy_links;
drop policy if exists "buddy_links: insert own" on public.buddy_links;
drop policy if exists "buddy_links: update own" on public.buddy_links;
drop policy if exists "buddy_links: delete own" on public.buddy_links;
create policy "buddy_links: read own"   on public.buddy_links for select to authenticated using ((select auth.uid()) = user_id);
create policy "buddy_links: insert own" on public.buddy_links for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "buddy_links: update own" on public.buddy_links for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "buddy_links: delete own" on public.buddy_links for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.buddy_links to authenticated;
revoke all on table public.buddy_links from anon;

-- Progress numbers for one active link; null if the link is unknown or turned off.
create or replace function public.buddy_progress(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  link   public.buddy_links;
  prof   public.profiles;
  tz     text;
  today  date;
  since  timestamptz;
  streak integer := 0;
  d      date;
  result jsonb;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then
    return null;
  end if;
  select * into link from public.buddy_links where token = p_token and revoked_at is null;
  if not found then
    return null;
  end if;
  select * into prof from public.profiles where id = link.user_id;
  tz := coalesce(nullif(prof.timezone, ''), 'UTC');
  begin
    today := (now() at time zone tz)::date;
  exception when others then
    tz := 'UTC';
    today := (now() at time zone 'UTC')::date;
  end;
  since := ((today - 6)::timestamp at time zone tz);

  -- Days with any study session, answered question or card review, counting back from today
  -- (today may still be empty: then the streak counts from yesterday).
  d := today;
  loop
    exit when not (
      exists (select 1 from public.study_sessions s where s.user_id = link.user_id and (s.started_at at time zone tz)::date = d)
      or exists (select 1 from public.practice_questions q where q.user_id = link.user_id and q.answered_at is not null and (q.answered_at at time zone tz)::date = d)
      or exists (select 1 from public.flashcard_reviews r where r.user_id = link.user_id and (r.review at time zone tz)::date = d)
    );
    streak := streak + 1;
    d := d - 1;
    exit when streak >= 366;
  end loop;
  if streak = 0 then
    d := today - 1;
    loop
      exit when not (
        exists (select 1 from public.study_sessions s where s.user_id = link.user_id and (s.started_at at time zone tz)::date = d)
        or exists (select 1 from public.practice_questions q where q.user_id = link.user_id and q.answered_at is not null and (q.answered_at at time zone tz)::date = d)
        or exists (select 1 from public.flashcard_reviews r where r.user_id = link.user_id and (r.review at time zone tz)::date = d)
      );
      streak := streak + 1;
      d := d - 1;
      exit when streak >= 366;
    end loop;
  end if;

  select jsonb_build_object(
    'label', link.label,
    'today', today,
    'days_to_exam', case when prof.exam_date is not null and prof.exam_date >= today then prof.exam_date - today end,
    'streak_days', streak,
    'week', jsonb_build_object(
      'minutes', (select coalesce(sum(actual_minutes), 0) from public.study_sessions where user_id = link.user_id and started_at >= since),
      'answered', (select count(*) from public.practice_questions where user_id = link.user_id and answered_at >= since and is_correct is not null),
      'correct', (select count(*) from public.practice_questions where user_id = link.user_id and answered_at >= since and is_correct),
      'cards', (select count(*) from public.flashcard_reviews where user_id = link.user_id and review >= since),
      'tasks_done', (select count(*) from public.study_tasks where user_id = link.user_id and status = 'done' and completed_at >= since)
    ),
    'daily_minutes', (
      select jsonb_agg(jsonb_build_object('day', g.day, 'minutes', coalesce((
        select sum(actual_minutes) from public.study_sessions s where s.user_id = link.user_id and (s.started_at at time zone tz)::date = g.day
      ), 0)) order by g.day)
      from (select (today - i) as day from generate_series(0, 6) as i) g
    ),
    -- Planner task titles only (no notes or links), today and the next 6 days.
    'plan', coalesce((
      select jsonb_agg(jsonb_build_object('day', t.scheduled_date, 'title', t.title, 'done', t.status = 'done') order by t.scheduled_date, t.created_at)
      from (
        select scheduled_date, title, status, created_at from public.study_tasks
        where user_id = link.user_id and scheduled_date between today and today + 6 and status <> 'skipped'
        order by scheduled_date, created_at
        limit 60
      ) t
    ), '[]'::jsonb)
  ) into result;
  return result;
end;
$$;

revoke all on function public.buddy_progress(text) from public;
grant execute on function public.buddy_progress(text) to anon, authenticated;

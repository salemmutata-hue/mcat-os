-- Buddy nudges: if you turn it on for a link, the person with that link
-- can send you a short message or nudge from the buddy page. Off by default
-- per link. Messages are plain text (≤280 characters), rate-limited
-- (5 an hour, 20 a day per link), and only you can read them. The hourly
-- notify run pushes new ones to your phone. Safe to re-run.

alter table public.buddy_links add column if not exists allow_messages boolean not null default false;

create table if not exists public.buddy_messages (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  link_id     uuid not null references public.buddy_links (id) on delete cascade,
  from_name   text check (from_name is null or char_length(from_name) between 1 and 40),
  body        text not null check (char_length(body) between 1 and 280),
  created_at  timestamptz not null default now(),
  read_at     timestamptz,
  pushed_at   timestamptz
);

create index if not exists buddy_messages_user on public.buddy_messages (user_id, created_at desc);
create index if not exists buddy_messages_link on public.buddy_messages (link_id, created_at desc);
create index if not exists buddy_messages_unpushed on public.buddy_messages (created_at) where pushed_at is null;

alter table public.buddy_messages enable row level security;

drop policy if exists "buddy_messages: read own"   on public.buddy_messages;
drop policy if exists "buddy_messages: update own" on public.buddy_messages;
drop policy if exists "buddy_messages: delete own" on public.buddy_messages;
-- No insert policy: messages arrive only through buddy_send().
create policy "buddy_messages: read own"   on public.buddy_messages for select to authenticated using ((select auth.uid()) = user_id);
create policy "buddy_messages: update own" on public.buddy_messages for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "buddy_messages: delete own" on public.buddy_messages for delete to authenticated using ((select auth.uid()) = user_id);

grant select, update, delete on table public.buddy_messages to authenticated;
revoke all on table public.buddy_messages from anon;
-- The hourly notify run (service role) pushes new messages and marks them sent.
grant select, update on table public.buddy_messages to service_role;

-- Sends a message through a link. Returns 'sent', 'off' (link unknown, turned
-- off, or messages not allowed), 'limit' (too many recently) or 'invalid'.
create or replace function public.buddy_send(p_token text, p_from text, p_body text)
returns text
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  link  public.buddy_links;
  body  text := btrim(coalesce(p_body, ''));
  who   text := nullif(btrim(coalesce(p_from, '')), '');
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then
    return 'off';
  end if;
  if char_length(body) < 1 or char_length(body) > 280 or (who is not null and char_length(who) > 40) then
    return 'invalid';
  end if;
  select * into link from public.buddy_links where token = p_token and revoked_at is null and allow_messages;
  if not found then
    return 'off';
  end if;
  if (select count(*) from public.buddy_messages where link_id = link.id and created_at > now() - interval '1 hour') >= 5
     or (select count(*) from public.buddy_messages where link_id = link.id and created_at > now() - interval '1 day') >= 20 then
    return 'limit';
  end if;
  insert into public.buddy_messages (user_id, link_id, from_name, body) values (link.user_id, link.id, who, body);
  return 'sent';
end;
$$;

revoke all on function public.buddy_send(text, text, text) from public;
grant execute on function public.buddy_send(text, text, text) to anon, authenticated;

-- buddy_progress() now also says whether this link takes messages.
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
    'messages_on', link.allow_messages,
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

-- Phone notifications: one row per device that turned on notifications
-- (a Web Push subscription), with which reminders it wants and at what hour.
-- The `notify` Edge Function reads these every hour and sends the reminders.
-- Safe to re-run (Salem pastes this into the SQL editor).

create table if not exists public.push_subscriptions (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint        text not null unique check (endpoint ~ '^https://' and char_length(endpoint) <= 1000),
  p256dh          text not null check (char_length(p256dh) <= 200),
  auth            text not null check (char_length(auth) <= 100),
  device          text check (device is null or char_length(device) <= 120),
  -- Morning plan (today's tasks, cards due, misses to redo) and evening nudge (check-in, streak).
  morning         boolean not null default true,
  morning_hour    smallint not null default 8 check (morning_hour between 0 and 23),
  evening         boolean not null default true,
  evening_hour    smallint not null default 21 check (evening_hour between 0 and 23),
  last_morning_on date,
  last_evening_on date,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists push_subscriptions_user on public.push_subscriptions (user_id);

alter table public.push_subscriptions enable row level security;

drop policy if exists "push_subscriptions: read own"   on public.push_subscriptions;
drop policy if exists "push_subscriptions: insert own" on public.push_subscriptions;
drop policy if exists "push_subscriptions: update own" on public.push_subscriptions;
drop policy if exists "push_subscriptions: delete own" on public.push_subscriptions;
create policy "push_subscriptions: read own"   on public.push_subscriptions for select to authenticated using ((select auth.uid()) = user_id);
create policy "push_subscriptions: insert own" on public.push_subscriptions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "push_subscriptions: update own" on public.push_subscriptions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "push_subscriptions: delete own" on public.push_subscriptions for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.push_subscriptions to authenticated;

drop trigger if exists push_subscriptions_set_updated_at on public.push_subscriptions;
create trigger push_subscriptions_set_updated_at before update on public.push_subscriptions
  for each row execute function public.set_updated_at();

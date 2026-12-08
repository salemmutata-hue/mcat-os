-- Resource Library, step 1: links to the user's own study materials
-- (Google Drive files and folders, YouTube videos, any web page).
-- Only the link and the user's own metadata are stored; no file contents.
-- Written to be safe to re-run in the Supabase SQL editor.

create table if not exists public.resources (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  topic_id        uuid references public.topics (id) on delete set null,
  title           text not null check (char_length(title) between 1 and 200),
  url             text not null check (char_length(url) <= 2000 and url ~* '^https?://[^\s]+$'),
  kind            text not null default 'other' check (kind in (
                    'textbook', 'pdf', 'slides', 'video', 'notes', 'question_bank',
                    'practice_exam', 'flashcards', 'folder', 'other')),
  description     text check (char_length(description) <= 10000),
  favorite        boolean not null default false,
  last_opened_at  timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists resources_user_idx on public.resources (user_id, created_at desc);
create index if not exists resources_topic_idx on public.resources (topic_id);

alter table public.resources enable row level security;
drop policy if exists "resources: read own"   on public.resources;
drop policy if exists "resources: insert own" on public.resources;
drop policy if exists "resources: update own" on public.resources;
drop policy if exists "resources: delete own" on public.resources;
create policy "resources: read own"   on public.resources for select to authenticated using ((select auth.uid()) = user_id);
create policy "resources: insert own" on public.resources for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "resources: update own" on public.resources for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "resources: delete own" on public.resources for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on table public.resources to authenticated;

drop trigger if exists resources_set_updated_at on public.resources;
create trigger resources_set_updated_at before update on public.resources
  for each row execute function public.set_updated_at();
drop trigger if exists resources_topic_owner on public.resources;
create trigger resources_topic_owner before insert or update of topic_id on public.resources
  for each row execute function public.check_topic_owner();

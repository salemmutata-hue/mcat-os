-- Video library: YouTube videos (single videos, playlists or whole channels)
-- the user adds, with real metadata from YouTube and the AAMC content
-- categories they teach, so videos sit next to book pages in the outline,
-- topics and planner. Videos play embedded from YouTube; nothing is
-- downloaded or stored here except the details below. Safe to re-run
-- (Salem pastes this into the SQL editor).

create table if not exists public.videos (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  youtube_id      text not null check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  title           text not null check (char_length(title) between 1 and 300),
  channel         text check (channel is null or char_length(channel) <= 200),
  channel_id      text check (channel_id is null or char_length(channel_id) <= 64),
  playlist_id     text check (playlist_id is null or char_length(playlist_id) <= 64),
  playlist_title  text check (playlist_title is null or char_length(playlist_title) <= 300),
  position        integer check (position is null or position between 0 and 100000),
  duration_s      integer check (duration_s is null or duration_s between 0 and 360000),
  thumbnail_url   text check (thumbnail_url is null or (char_length(thumbnail_url) <= 500 and thumbnail_url ~ '^https://')),
  published_at    timestamptz,
  description     text check (description is null or char_length(description) <= 5000),
  -- AAMC content category codes (1A…10A, CARS skills) this video teaches.
  category_codes  text[] not null default '{}' check (cardinality(category_codes) <= 6),
  -- Who chose the codes: 'ai' (a guess from the title and description) or 'you'.
  tag_source      text check (tag_source is null or tag_source in ('ai', 'you')),
  topic_id        uuid references public.topics (id) on delete set null,
  watched_at      timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (user_id, youtube_id)
);

create index if not exists videos_user on public.videos (user_id, playlist_id, position);
create index if not exists videos_codes on public.videos using gin (category_codes);

alter table public.videos enable row level security;

drop policy if exists "videos: read own"   on public.videos;
drop policy if exists "videos: insert own" on public.videos;
drop policy if exists "videos: update own" on public.videos;
drop policy if exists "videos: delete own" on public.videos;
create policy "videos: read own"   on public.videos for select to authenticated using ((select auth.uid()) = user_id);
-- A linked topic must be yours too.
create policy "videos: insert own" on public.videos for insert to authenticated with check (
  (select auth.uid()) = user_id and (topic_id is null or exists (select 1 from public.topics t where t.id = topic_id and t.user_id = (select auth.uid())))
);
create policy "videos: update own" on public.videos for update to authenticated using ((select auth.uid()) = user_id) with check (
  (select auth.uid()) = user_id and (topic_id is null or exists (select 1 from public.topics t where t.id = topic_id and t.user_id = (select auth.uid())))
);
create policy "videos: delete own" on public.videos for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.videos to authenticated;

drop trigger if exists videos_set_updated_at on public.videos;
create trigger videos_set_updated_at before update on public.videos
  for each row execute function public.set_updated_at();

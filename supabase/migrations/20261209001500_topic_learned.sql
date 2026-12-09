-- Content review: mark topics and subtopics as learned.
-- learned_at is when you checked it off (null = not learned yet).
-- Safe to re-run (Salem pastes this into the SQL editor).

alter table public.topics add column if not exists learned_at timestamptz;

grant select, insert, update, delete on public.topics to authenticated;

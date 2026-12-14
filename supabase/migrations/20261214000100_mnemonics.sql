-- Mnemonics: memory aids the user writes, saves from the built-in library
-- or gets suggested by the AI, each optionally linked to AAMC content
-- categories, one of their topics and one of their flashcards. The built-in
-- library itself lives in the app's code; only the user's own copies are
-- stored here. Safe to re-run (Salem pastes this into the SQL editor).

create table if not exists public.mnemonics (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- What it helps you remember, e.g. "Anterior pituitary hormones".
  title           text not null check (char_length(title) between 1 and 160),
  -- The memory aid itself, e.g. "FLAT PEG".
  phrase          text not null check (char_length(phrase) between 1 and 500),
  -- What each piece stands for: [{"cue": "F", "meaning": "FSH"}, ...].
  parts           jsonb not null default '[]'::jsonb check (jsonb_typeof(parts) = 'array' and jsonb_array_length(parts) <= 40),
  -- A story, picture or caveat that goes with it.
  notes           text check (notes is null or char_length(notes) <= 4000),
  -- AAMC content category codes (1A…10A, CARS skills).
  category_codes  text[] not null default '{}' check (cardinality(category_codes) <= 8),
  topic_id        uuid references public.topics (id) on delete set null,
  flashcard_id    uuid references public.flashcards (id) on delete set null,
  -- 'mine' = written by you, 'library' = saved from the built-in list, 'ai' = suggested by the AI.
  source          text not null default 'mine' check (source in ('mine', 'library', 'ai')),
  -- Which built-in mnemonic this copy came from (one copy each).
  library_key     text check (library_key is null or char_length(library_key) <= 80),
  -- 'learning' or 'known', set from the recall game or by hand.
  status          text not null default 'learning' check (status in ('learning', 'known')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists mnemonics_user on public.mnemonics (user_id, created_at);
create index if not exists mnemonics_codes on public.mnemonics using gin (category_codes);
create unique index if not exists mnemonics_library_once on public.mnemonics (user_id, library_key) where library_key is not null;

alter table public.mnemonics enable row level security;

drop policy if exists "mnemonics: read own"   on public.mnemonics;
drop policy if exists "mnemonics: insert own" on public.mnemonics;
drop policy if exists "mnemonics: update own" on public.mnemonics;
drop policy if exists "mnemonics: delete own" on public.mnemonics;
create policy "mnemonics: read own" on public.mnemonics for select to authenticated using ((select auth.uid()) = user_id);
-- A linked topic or flashcard must be yours too.
create policy "mnemonics: insert own" on public.mnemonics for insert to authenticated with check (
  (select auth.uid()) = user_id
  and (topic_id is null or exists (select 1 from public.topics t where t.id = topic_id and t.user_id = (select auth.uid())))
  and (flashcard_id is null or exists (select 1 from public.flashcards f where f.id = flashcard_id and f.user_id = (select auth.uid())))
);
create policy "mnemonics: update own" on public.mnemonics for update to authenticated using ((select auth.uid()) = user_id) with check (
  (select auth.uid()) = user_id
  and (topic_id is null or exists (select 1 from public.topics t where t.id = topic_id and t.user_id = (select auth.uid())))
  and (flashcard_id is null or exists (select 1 from public.flashcards f where f.id = flashcard_id and f.user_id = (select auth.uid())))
);
create policy "mnemonics: delete own" on public.mnemonics for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.mnemonics to authenticated;

drop trigger if exists mnemonics_set_updated_at on public.mnemonics;
create trigger mnemonics_set_updated_at before update on public.mnemonics
  for each row execute function public.set_updated_at();

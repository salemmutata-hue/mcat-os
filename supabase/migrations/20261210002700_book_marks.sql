-- Book reader marks: highlights, typed notes and Pencil ink the user makes on
-- the pages of their own books in the in-app reader. Positions are stored as
-- fractions of the page, so they line up at any zoom. Safe to re-run (Salem
-- pastes this into the SQL editor).

create table if not exists public.book_marks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  resource_id uuid not null references public.resources (id) on delete cascade,
  page        integer not null check (page between 1 and 20000),
  -- highlight = selected text with a colour; note = a typed note pinned to a
  -- spot; ink = every Pencil stroke on one page.
  kind        text not null check (kind in ('highlight', 'note', 'ink')),
  color       text not null default 'tint-3' check (char_length(color) between 1 and 20),
  -- highlight: {"rects": [[x, y, w, h], ...]}; note: {"x": .., "y": ..};
  -- ink: {"strokes": [{"points": [x, y, pressure, ...], "size": .., "color": "tint-1", "tool": "pen"}]}
  data        jsonb not null default '{}'::jsonb check (pg_column_size(data) <= 1000000),
  quote       text check (quote is null or char_length(quote) <= 5000),
  note        text check (note is null or char_length(note) <= 4000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists book_marks_resource on public.book_marks (user_id, resource_id, page);

alter table public.book_marks enable row level security;

drop policy if exists "book_marks: read own"   on public.book_marks;
drop policy if exists "book_marks: insert own" on public.book_marks;
drop policy if exists "book_marks: update own" on public.book_marks;
drop policy if exists "book_marks: delete own" on public.book_marks;
create policy "book_marks: read own"   on public.book_marks for select to authenticated using ((select auth.uid()) = user_id);
-- The book must be yours too.
create policy "book_marks: insert own" on public.book_marks for insert to authenticated with check (
  (select auth.uid()) = user_id and exists (select 1 from public.resources r where r.id = resource_id and r.user_id = (select auth.uid()))
);
create policy "book_marks: update own" on public.book_marks for update to authenticated using ((select auth.uid()) = user_id) with check (
  (select auth.uid()) = user_id and exists (select 1 from public.resources r where r.id = resource_id and r.user_id = (select auth.uid()))
);
create policy "book_marks: delete own" on public.book_marks for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.book_marks to authenticated;

drop trigger if exists book_marks_set_updated_at on public.book_marks;
create trigger book_marks_set_updated_at before update on public.book_marks
  for each row execute function public.set_updated_at();

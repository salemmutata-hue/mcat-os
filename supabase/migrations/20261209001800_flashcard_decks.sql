-- Anki-style decks: deck options (finish-by date, new cards per day), nested
-- deck names ("Parent::Child"), a passage/context and an "extra" note on each
-- card, and postponing reviews. Safe to re-run.

-- Longer deck names, for nested Anki decks such as "MCAT::Biochem::Enzymes".
alter table public.flashcards drop constraint if exists flashcards_deck_check;
alter table public.flashcards add constraint flashcards_deck_check check (char_length(deck) between 1 and 300);

-- The passage a missed question came with (shown on the front), and a note
-- added at the bottom of the back (an explanation or mnemonic).
alter table public.flashcards add column if not exists context text;
alter table public.flashcards add column if not exists extra text;
alter table public.flashcards drop constraint if exists flashcards_context_check;
alter table public.flashcards add constraint flashcards_context_check check (char_length(context) <= 20000);
alter table public.flashcards drop constraint if exists flashcards_extra_check;
alter table public.flashcards add constraint flashcards_extra_check check (char_length(extra) <= 10000);

create table if not exists public.flashcard_decks (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name         text not null check (char_length(name) between 1 and 300),
  -- Finish every new card in this deck by this day; new cards per day are spread to fit.
  target_date  date,
  -- New cards per day when there is no finish-by date (null = the default, 20).
  new_per_day  integer check (new_per_day between 0 and 9999),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (user_id, name)
);

alter table public.flashcard_decks enable row level security;
drop policy if exists "flashcard_decks: read own"   on public.flashcard_decks;
drop policy if exists "flashcard_decks: insert own" on public.flashcard_decks;
drop policy if exists "flashcard_decks: update own" on public.flashcard_decks;
drop policy if exists "flashcard_decks: delete own" on public.flashcard_decks;
create policy "flashcard_decks: read own"   on public.flashcard_decks for select to authenticated using ((select auth.uid()) = user_id);
create policy "flashcard_decks: insert own" on public.flashcard_decks for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "flashcard_decks: update own" on public.flashcard_decks for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "flashcard_decks: delete own" on public.flashcard_decks for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on table public.flashcard_decks to authenticated;

drop trigger if exists flashcard_decks_set_updated_at on public.flashcard_decks;
create trigger flashcard_decks_set_updated_at before update on public.flashcard_decks
  for each row execute function public.set_updated_at();

-- Pushes the given cards' due dates back by `days` (from now if already overdue).
-- Runs as the caller, so row level security limits it to their own cards.
create or replace function public.postpone_flashcards(card_ids uuid[], days integer)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare n integer;
begin
  if days < 1 or days > 365 then
    raise exception 'postpone by 1 to 365 days';
  end if;
  update public.flashcards
     set due = greatest(due, now()) + make_interval(days => days)
   where id = any(card_ids) and user_id = (select auth.uid());
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.postpone_flashcards(uuid[], integer) from public, anon;
grant execute on function public.postpone_flashcards(uuid[], integer) to authenticated;

-- Renames a deck and every deck nested under it ("Old::Sub" becomes "New::Sub").
create or replace function public.rename_flashcard_deck(old_name text, new_name text)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare n integer;
begin
  if char_length(btrim(new_name)) = 0 then
    raise exception 'give the deck a name';
  end if;
  update public.flashcards
     set deck = new_name || substr(deck, char_length(old_name) + 1)
   where user_id = (select auth.uid())
     and (deck = old_name or left(deck, char_length(old_name) + 2) = old_name || '::');
  get diagnostics n = row_count;
  delete from public.flashcard_decks d
   where d.user_id = (select auth.uid())
     and exists (select 1 from public.flashcard_decks o where o.user_id = d.user_id and o.name = new_name || substr(d.name, char_length(old_name) + 1))
     and (d.name = old_name or left(d.name, char_length(old_name) + 2) = old_name || '::');
  update public.flashcard_decks
     set name = new_name || substr(name, char_length(old_name) + 1)
   where user_id = (select auth.uid())
     and (name = old_name or left(name, char_length(old_name) + 2) = old_name || '::');
  return n;
end;
$$;
revoke all on function public.rename_flashcard_deck(text, text) from public, anon;
grant execute on function public.rename_flashcard_deck(text, text) to authenticated;

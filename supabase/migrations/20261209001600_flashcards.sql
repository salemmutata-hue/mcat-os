-- Flashcards with spaced repetition (FSRS). Each card keeps its own
-- scheduling state; every review is logged so progress is never lost and can
-- be exported. Safe to re-run (Salem pastes this into the SQL editor).

create table if not exists public.flashcards (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  deck            text not null default 'My cards' check (char_length(deck) between 1 and 120),
  front           text not null check (char_length(front) between 1 and 5000),
  back            text not null check (char_length(back) between 1 and 10000),
  subject         text check (subject in ('biochem', 'biology', 'gen_chem', 'orgo', 'physics', 'psych_soc', 'cars', 'other')),
  category_code   text check (char_length(category_code) <= 10),
  topic_id        uuid references public.topics (id) on delete set null,
  -- Where the card came from: typed by hand, made from a missed question, imported from Anki, or written by AI.
  source          text not null default 'manual' check (source in ('manual', 'mistake', 'anki', 'ai')),
  source_ref      text check (char_length(source_ref) <= 300),
  tags            text[] not null default '{}' check (cardinality(tags) <= 30),
  suspended       boolean not null default false,
  -- FSRS scheduling state (field names follow the ts-fsrs library).
  due             timestamptz not null default now(),
  stability       double precision not null default 0 check (stability >= 0),
  difficulty      double precision not null default 0 check (difficulty >= 0),
  elapsed_days    integer not null default 0 check (elapsed_days >= 0),
  scheduled_days  integer not null default 0 check (scheduled_days >= 0),
  learning_steps  integer not null default 0 check (learning_steps >= 0),
  reps            integer not null default 0 check (reps >= 0),
  lapses          integer not null default 0 check (lapses >= 0),
  state           smallint not null default 0 check (state between 0 and 3),
  last_review     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists flashcards_user_due_idx on public.flashcards (user_id, due);
create index if not exists flashcards_topic_idx on public.flashcards (topic_id);

-- One row per review: the rating and the card's state before it.
create table if not exists public.flashcard_reviews (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null default auth.uid() references auth.users (id) on delete cascade,
  card_id            uuid not null references public.flashcards (id) on delete cascade,
  rating             smallint not null check (rating between 1 and 4),
  state              smallint not null check (state between 0 and 3),
  due                timestamptz not null,
  stability          double precision not null default 0,
  difficulty         double precision not null default 0,
  elapsed_days       integer not null default 0,
  last_elapsed_days  integer not null default 0,
  scheduled_days     integer not null default 0,
  learning_steps     integer not null default 0,
  duration_ms        integer check (duration_ms between 0 and 86400000),
  review             timestamptz not null default now(),
  created_at         timestamptz not null default now()
);
create index if not exists flashcard_reviews_card_idx on public.flashcard_reviews (card_id, review);
create index if not exists flashcard_reviews_user_idx on public.flashcard_reviews (user_id, review);

-- Topics and cards a row points to must belong to the same user.
create or replace function public.check_flashcard_refs()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_table_name = 'flashcards' then
    if new.topic_id is not null and not exists (select 1 from public.topics t where t.id = new.topic_id and t.user_id = new.user_id) then
      raise exception 'topic % does not belong to this user', new.topic_id;
    end if;
    return new;
  end if;
  if not exists (select 1 from public.flashcards c where c.id = new.card_id and c.user_id = new.user_id) then
    raise exception 'flashcard % does not belong to this user', new.card_id;
  end if;
  return new;
end;
$$;

alter table public.flashcards enable row level security;
alter table public.flashcard_reviews enable row level security;

drop policy if exists "flashcards: read own"   on public.flashcards;
drop policy if exists "flashcards: insert own" on public.flashcards;
drop policy if exists "flashcards: update own" on public.flashcards;
drop policy if exists "flashcards: delete own" on public.flashcards;
create policy "flashcards: read own"   on public.flashcards for select to authenticated using ((select auth.uid()) = user_id);
create policy "flashcards: insert own" on public.flashcards for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "flashcards: update own" on public.flashcards for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "flashcards: delete own" on public.flashcards for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "flashcard_reviews: read own"   on public.flashcard_reviews;
drop policy if exists "flashcard_reviews: insert own" on public.flashcard_reviews;
drop policy if exists "flashcard_reviews: delete own" on public.flashcard_reviews;
create policy "flashcard_reviews: read own"   on public.flashcard_reviews for select to authenticated using ((select auth.uid()) = user_id);
create policy "flashcard_reviews: insert own" on public.flashcard_reviews for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "flashcard_reviews: delete own" on public.flashcard_reviews for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.flashcards to authenticated;
grant select, insert, delete on table public.flashcard_reviews to authenticated;

drop trigger if exists flashcards_set_updated_at on public.flashcards;
create trigger flashcards_set_updated_at before update on public.flashcards
  for each row execute function public.set_updated_at();
drop trigger if exists flashcards_refs on public.flashcards;
create trigger flashcards_refs before insert or update of topic_id, user_id on public.flashcards
  for each row execute function public.check_flashcard_refs();
drop trigger if exists flashcard_reviews_refs on public.flashcard_reviews;
create trigger flashcard_reviews_refs before insert or update of card_id, user_id on public.flashcard_reviews
  for each row execute function public.check_flashcard_refs();

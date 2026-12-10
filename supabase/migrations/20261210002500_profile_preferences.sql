-- Personal look (colors and icons for task types, decks, notes…), synced across
-- devices. Safe to re-run.
alter table public.profiles add column if not exists preferences jsonb not null default '{}'::jsonb;

do $$ begin
  alter table public.profiles add constraint profiles_preferences_size check (pg_column_size(preferences) < 65536);
exception when duplicate_object then null; end $$;

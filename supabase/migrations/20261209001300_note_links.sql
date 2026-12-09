-- Links between notes and what they are about:
-- * Handwritten notes can live outside a notebook (Personal notes), and can
--   belong to a topic (like typed notes already can), or be general.
-- * note_resources links a handwritten or typed note to the books and files
--   it was written from (optionally a page), so each side can show the other.
-- Safe to re-run (Salem pastes this into the SQL editor).

-- Handwritten notes: notebook optional, topic optional.
alter table public.canvas_notes alter column notebook_id drop not null;
alter table public.canvas_notes add column if not exists topic_id uuid references public.topics (id) on delete set null;
create index if not exists canvas_notes_topic_idx on public.canvas_notes (topic_id);
create index if not exists canvas_notes_user_updated_idx on public.canvas_notes (user_id, updated_at desc);

create or replace function public.check_canvas_note_refs()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.notebook_id is not null and not exists (select 1 from public.notebooks n where n.id = new.notebook_id and n.user_id = new.user_id) then
    raise exception 'notebook % does not belong to this user', new.notebook_id;
  end if;
  return new;
end;
$$;

drop trigger if exists canvas_notes_topic_owner on public.canvas_notes;
create trigger canvas_notes_topic_owner before insert or update of topic_id, user_id on public.canvas_notes
  for each row execute function public.check_topic_owner();

-- Note ↔ resource links.
create table if not exists public.note_resources (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  canvas_note_id  uuid references public.canvas_notes (id) on delete cascade,
  note_id         uuid references public.notes (id) on delete cascade,
  resource_id     uuid not null references public.resources (id) on delete cascade,
  page            integer check (page is null or page between 1 and 100000),
  created_at      timestamptz not null default now(),
  constraint note_resources_one_note check (num_nonnulls(canvas_note_id, note_id) = 1)
);
create unique index if not exists note_resources_canvas_uniq on public.note_resources (canvas_note_id, resource_id) where canvas_note_id is not null;
create unique index if not exists note_resources_note_uniq on public.note_resources (note_id, resource_id) where note_id is not null;
create index if not exists note_resources_resource_idx on public.note_resources (resource_id);
create index if not exists note_resources_user_idx on public.note_resources (user_id);

create or replace function public.check_note_resource_refs()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (select 1 from public.resources r where r.id = new.resource_id and r.user_id = new.user_id) then
    raise exception 'resource % does not belong to this user', new.resource_id;
  end if;
  if new.canvas_note_id is not null and not exists (select 1 from public.canvas_notes c where c.id = new.canvas_note_id and c.user_id = new.user_id) then
    raise exception 'note % does not belong to this user', new.canvas_note_id;
  end if;
  if new.note_id is not null and not exists (select 1 from public.notes n where n.id = new.note_id and n.user_id = new.user_id) then
    raise exception 'note % does not belong to this user', new.note_id;
  end if;
  return new;
end;
$$;

alter table public.note_resources enable row level security;

drop policy if exists "note_resources: read own"   on public.note_resources;
drop policy if exists "note_resources: insert own" on public.note_resources;
drop policy if exists "note_resources: update own" on public.note_resources;
drop policy if exists "note_resources: delete own" on public.note_resources;
create policy "note_resources: read own"   on public.note_resources for select to authenticated using ((select auth.uid()) = user_id);
create policy "note_resources: insert own" on public.note_resources for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "note_resources: update own" on public.note_resources for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "note_resources: delete own" on public.note_resources for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.note_resources to authenticated;

drop trigger if exists note_resources_refs on public.note_resources;
create trigger note_resources_refs before insert or update on public.note_resources
  for each row execute function public.check_note_resource_refs();

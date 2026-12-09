-- Handwritten notes inside study notebooks: an endless whiteboard or paged
-- portrait/landscape paper, with pen strokes (Apple Pencil), typed text and
-- pictures. Pictures live in the private `resources` bucket under
-- <user id>/canvas/<note id>/…, which the existing storage policies already
-- limit to their owner. Safe to re-run (Salem pastes this into the SQL editor).

create table if not exists public.canvas_notes (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  notebook_id     uuid not null references public.notebooks (id) on delete cascade,
  title           text not null check (char_length(title) between 1 and 200),
  layout          text not null default 'portrait' check (layout in ('infinite', 'portrait', 'landscape')),
  paper           text not null default 'blank' check (paper in ('blank', 'lined', 'grid', 'dotted')),
  -- { version, pages: [{w, h, bg?}], strokes: [...], texts: [...], images: [...] }
  content         jsonb not null default '{"version":1,"pages":[],"strokes":[],"texts":[],"images":[]}'::jsonb
                  check (jsonb_typeof(content) = 'object' and pg_column_size(content) <= 20000000),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists canvas_notes_notebook_idx on public.canvas_notes (notebook_id, updated_at desc);
create index if not exists canvas_notes_user_idx on public.canvas_notes (user_id);

create or replace function public.check_canvas_note_refs()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (select 1 from public.notebooks n where n.id = new.notebook_id and n.user_id = new.user_id) then
    raise exception 'notebook % does not belong to this user', new.notebook_id;
  end if;
  return new;
end;
$$;

alter table public.canvas_notes enable row level security;

drop policy if exists "canvas_notes: read own"   on public.canvas_notes;
drop policy if exists "canvas_notes: insert own" on public.canvas_notes;
drop policy if exists "canvas_notes: update own" on public.canvas_notes;
drop policy if exists "canvas_notes: delete own" on public.canvas_notes;
create policy "canvas_notes: read own"   on public.canvas_notes for select to authenticated using ((select auth.uid()) = user_id);
create policy "canvas_notes: insert own" on public.canvas_notes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "canvas_notes: update own" on public.canvas_notes for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "canvas_notes: delete own" on public.canvas_notes for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.canvas_notes to authenticated;

drop trigger if exists canvas_notes_set_updated_at on public.canvas_notes;
create trigger canvas_notes_set_updated_at before update on public.canvas_notes
  for each row execute function public.set_updated_at();
drop trigger if exists canvas_notes_refs on public.canvas_notes;
create trigger canvas_notes_refs before insert or update of notebook_id, user_id on public.canvas_notes
  for each row execute function public.check_canvas_note_refs();

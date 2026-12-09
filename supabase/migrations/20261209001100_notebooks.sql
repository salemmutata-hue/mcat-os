-- Study notebooks (NotebookLM-style): one notebook per subject or subtopic,
-- the user's own read resources as sources, and saved AI teaching (answers,
-- explanations, study guides) that cites the pages it is based on.
-- Safe to re-run (Salem pastes this into the Supabase SQL editor).

create table if not exists public.notebooks (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- A subtopic notebook sits inside its subject notebook. Deleting the parent keeps the subtopic (it moves to the top level).
  parent_id       uuid references public.notebooks (id) on delete set null,
  title           text not null check (char_length(title) between 1 and 200),
  subject         text check (subject in ('biochem', 'biology', 'gen_chem', 'orgo', 'physics', 'psych_soc', 'cars', 'other')),
  description     text check (char_length(description) <= 2000),
  -- AAMC content categories: chapters of read books tagged with these become sources automatically.
  category_codes  text[] not null default '{}' check (cardinality(category_codes) <= 40),
  sort            integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint notebooks_not_own_parent check (parent_id is null or parent_id <> id)
);
create index if not exists notebooks_user_idx on public.notebooks (user_id, sort);
create index if not exists notebooks_parent_idx on public.notebooks (parent_id);

-- Resources added to a notebook by hand, optionally only some pages.
create table if not exists public.notebook_sources (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  notebook_id     uuid not null references public.notebooks (id) on delete cascade,
  resource_id     uuid not null references public.resources (id) on delete cascade,
  start_page      integer check (start_page between 1 and 20000),
  end_page        integer check (end_page between 1 and 20000),
  created_at      timestamptz not null default now(),
  constraint notebook_sources_unique unique (notebook_id, resource_id),
  constraint notebook_sources_range check ((start_page is null) = (end_page is null) and (start_page is null or end_page >= start_page))
);
create index if not exists notebook_sources_user_idx on public.notebook_sources (user_id);
create index if not exists notebook_sources_resource_idx on public.notebook_sources (resource_id);

-- Chat turns and generated teaching. `citations` maps each [n] marker in `body` to a page of a resource.
create table if not exists public.notebook_items (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  notebook_id     uuid not null references public.notebooks (id) on delete cascade,
  kind            text not null check (kind in ('question', 'answer', 'explain', 'study_guide', 'mind_map', 'audio_script')),
  title           text check (char_length(title) <= 300),
  body            text not null check (char_length(body) between 1 and 100000),
  citations       jsonb not null default '[]'::jsonb check (jsonb_typeof(citations) = 'array'),
  data            jsonb,
  model           text check (char_length(model) <= 100),
  pinned          boolean not null default false,
  created_at      timestamptz not null default now()
);
create index if not exists notebook_items_notebook_idx on public.notebook_items (notebook_id, created_at);
create index if not exists notebook_items_user_idx on public.notebook_items (user_id);

-- Parents, notebooks and resources a row points to must belong to the same user.
create or replace function public.check_notebook_refs()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_table_name = 'notebooks' then
    if new.parent_id is not null and not exists (select 1 from public.notebooks n where n.id = new.parent_id and n.user_id = new.user_id) then
      raise exception 'notebook % does not belong to this user', new.parent_id;
    end if;
    return new;
  end if;
  if not exists (select 1 from public.notebooks n where n.id = new.notebook_id and n.user_id = new.user_id) then
    raise exception 'notebook % does not belong to this user', new.notebook_id;
  end if;
  if tg_table_name = 'notebook_sources' then
    if not exists (select 1 from public.resources r where r.id = new.resource_id and r.user_id = new.user_id) then
      raise exception 'resource % does not belong to this user', new.resource_id;
    end if;
  end if;
  return new;
end;
$$;

alter table public.notebooks enable row level security;
alter table public.notebook_sources enable row level security;
alter table public.notebook_items enable row level security;

drop policy if exists "notebooks: read own"   on public.notebooks;
drop policy if exists "notebooks: insert own" on public.notebooks;
drop policy if exists "notebooks: update own" on public.notebooks;
drop policy if exists "notebooks: delete own" on public.notebooks;
create policy "notebooks: read own"   on public.notebooks for select to authenticated using ((select auth.uid()) = user_id);
create policy "notebooks: insert own" on public.notebooks for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "notebooks: update own" on public.notebooks for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "notebooks: delete own" on public.notebooks for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "notebook_sources: read own"   on public.notebook_sources;
drop policy if exists "notebook_sources: insert own" on public.notebook_sources;
drop policy if exists "notebook_sources: update own" on public.notebook_sources;
drop policy if exists "notebook_sources: delete own" on public.notebook_sources;
create policy "notebook_sources: read own"   on public.notebook_sources for select to authenticated using ((select auth.uid()) = user_id);
create policy "notebook_sources: insert own" on public.notebook_sources for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "notebook_sources: update own" on public.notebook_sources for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "notebook_sources: delete own" on public.notebook_sources for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "notebook_items: read own"   on public.notebook_items;
drop policy if exists "notebook_items: insert own" on public.notebook_items;
drop policy if exists "notebook_items: update own" on public.notebook_items;
drop policy if exists "notebook_items: delete own" on public.notebook_items;
create policy "notebook_items: read own"   on public.notebook_items for select to authenticated using ((select auth.uid()) = user_id);
create policy "notebook_items: insert own" on public.notebook_items for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "notebook_items: update own" on public.notebook_items for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "notebook_items: delete own" on public.notebook_items for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.notebooks to authenticated;
grant select, insert, update, delete on table public.notebook_sources to authenticated;
grant select, insert, update, delete on table public.notebook_items to authenticated;

drop trigger if exists notebooks_set_updated_at on public.notebooks;
create trigger notebooks_set_updated_at before update on public.notebooks
  for each row execute function public.set_updated_at();
drop trigger if exists notebooks_refs on public.notebooks;
create trigger notebooks_refs before insert or update of parent_id, user_id on public.notebooks
  for each row execute function public.check_notebook_refs();
drop trigger if exists notebook_sources_refs on public.notebook_sources;
create trigger notebook_sources_refs before insert or update of notebook_id, resource_id, user_id on public.notebook_sources
  for each row execute function public.check_notebook_refs();
drop trigger if exists notebook_items_refs on public.notebook_items;
create trigger notebook_items_refs before insert or update of notebook_id, user_id on public.notebook_items
  for each row execute function public.check_notebook_refs();

-- Finds the pages of the user's own read material that best match a question,
-- within given page ranges. Runs with the caller's rights, so Row Level
-- Security limits it to the caller's own pages.
-- p_ranges: [{"r": "<resource id>", "s": first page, "e": last page}, …]
create or replace function public.search_pages(p_ranges jsonb, p_query text, p_limit integer default 24)
returns table (resource_id uuid, page integer, text text, rank real)
language sql
stable
security invoker
set search_path = ''
as $$
  with words as (
    select string_agg(quote_literal(w.lexeme), ' | ') as q
    from unnest(to_tsvector('english'::regconfig, left(coalesce(p_query, ''), 2000))) as w
  ),
  ranges as (
    select (x->>'r')::uuid as rid, (x->>'s')::integer as s, (x->>'e')::integer as e
    from jsonb_array_elements(case when jsonb_typeof(p_ranges) = 'array' then p_ranges else '[]'::jsonb end) as x
  ),
  hits as (
    select distinct on (p.resource_id, p.page) p.resource_id, p.page, p.text,
      ts_rank_cd(to_tsvector('english'::regconfig, p.text), to_tsquery('simple'::regconfig, words.q), 1)::real as rank
    from public.resource_pages p
    join ranges on p.resource_id = ranges.rid and p.page between ranges.s and ranges.e
    cross join words
    where words.q is not null
      and to_tsvector('english'::regconfig, p.text) @@ to_tsquery('simple'::regconfig, words.q)
  )
  select hits.resource_id, hits.page, hits.text, hits.rank from hits
  order by hits.rank desc, hits.resource_id, hits.page
  limit least(greatest(coalesce(p_limit, 24), 1), 40);
$$;

revoke all on function public.search_pages(jsonb, text, integer) from public;
revoke all on function public.search_pages(jsonb, text, integer) from anon;
grant execute on function public.search_pages(jsonb, text, integer) to authenticated;

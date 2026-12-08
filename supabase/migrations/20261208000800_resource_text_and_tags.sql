-- Resource reading, step 1: text pulled out of the user's own files (page by
-- page), sections tagged to AAMC content categories, and an AI usage log so
-- spending is visible. Written to be safe to re-run in the Supabase SQL editor.

alter table public.resources add column if not exists text_status text not null default 'none';
alter table public.resources add column if not exists text_error text;
alter table public.resources add column if not exists page_count integer;
alter table public.resources add column if not exists text_read_at timestamptz;
alter table public.resources drop constraint if exists resources_text_status_check;
alter table public.resources add constraint resources_text_status_check
  check (text_status in ('none', 'read', 'tagged', 'no_text', 'unsupported', 'failed'));
alter table public.resources drop constraint if exists resources_text_error_length;
alter table public.resources add constraint resources_text_error_length check (char_length(text_error) <= 500);
alter table public.resources drop constraint if exists resources_page_count_check;
alter table public.resources add constraint resources_page_count_check check (page_count between 0 and 20000);

-- One row per page of extracted text.
create table if not exists public.resource_pages (
  resource_id uuid not null references public.resources (id) on delete cascade,
  page        integer not null check (page between 1 and 20000),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  text        text not null check (char_length(text) <= 30000),
  primary key (resource_id, page)
);
create index if not exists resource_pages_user_idx on public.resource_pages (user_id);

-- A run of pages (e.g. a chapter) and the AAMC categories it covers.
create table if not exists public.resource_sections (
  id              uuid primary key default gen_random_uuid(),
  resource_id     uuid not null references public.resources (id) on delete cascade,
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  start_page      integer not null check (start_page >= 1),
  end_page        integer not null,
  heading         text check (char_length(heading) <= 300),
  category_codes  text[] not null default '{}',
  tagged_by       text not null default 'ai' check (tagged_by in ('ai', 'user')),
  model           text check (char_length(model) <= 100),
  created_at      timestamptz not null default now(),
  constraint resource_sections_pages_check check (end_page >= start_page),
  constraint resource_sections_codes_check check (cardinality(category_codes) <= 10)
);
create index if not exists resource_sections_resource_idx on public.resource_sections (resource_id, start_page);
create index if not exists resource_sections_user_idx on public.resource_sections (user_id);
create index if not exists resource_sections_codes_idx on public.resource_sections using gin (category_codes);

-- Every AI call, with token counts, so cost is visible in Settings.
create table if not exists public.ai_usage (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at     timestamptz not null default now(),
  action         text not null check (char_length(action) <= 50),
  model          text not null check (char_length(model) <= 100),
  input_tokens   integer not null default 0 check (input_tokens >= 0),
  output_tokens  integer not null default 0 check (output_tokens >= 0),
  ok             boolean not null default true
);
create index if not exists ai_usage_user_idx on public.ai_usage (user_id, created_at desc);

-- A page or section may only belong to the same user's resource.
create or replace function public.check_resource_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (select 1 from public.resources r where r.id = new.resource_id and r.user_id = new.user_id) then
    raise exception 'resource % does not belong to this user', new.resource_id;
  end if;
  return new;
end;
$$;

alter table public.resource_pages enable row level security;
alter table public.resource_sections enable row level security;
alter table public.ai_usage enable row level security;

drop policy if exists "resource_pages: read own"   on public.resource_pages;
drop policy if exists "resource_pages: insert own" on public.resource_pages;
drop policy if exists "resource_pages: update own" on public.resource_pages;
drop policy if exists "resource_pages: delete own" on public.resource_pages;
create policy "resource_pages: read own"   on public.resource_pages for select to authenticated using ((select auth.uid()) = user_id);
create policy "resource_pages: insert own" on public.resource_pages for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "resource_pages: update own" on public.resource_pages for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "resource_pages: delete own" on public.resource_pages for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "resource_sections: read own"   on public.resource_sections;
drop policy if exists "resource_sections: insert own" on public.resource_sections;
drop policy if exists "resource_sections: update own" on public.resource_sections;
drop policy if exists "resource_sections: delete own" on public.resource_sections;
create policy "resource_sections: read own"   on public.resource_sections for select to authenticated using ((select auth.uid()) = user_id);
create policy "resource_sections: insert own" on public.resource_sections for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "resource_sections: update own" on public.resource_sections for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "resource_sections: delete own" on public.resource_sections for delete to authenticated using ((select auth.uid()) = user_id);

-- Usage rows are written by the server (Edge Function) on the user's behalf; users can only read theirs.
drop policy if exists "ai_usage: read own"   on public.ai_usage;
drop policy if exists "ai_usage: insert own" on public.ai_usage;
create policy "ai_usage: read own"   on public.ai_usage for select to authenticated using ((select auth.uid()) = user_id);
create policy "ai_usage: insert own" on public.ai_usage for insert to authenticated with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.resource_pages to authenticated;
grant select, insert, update, delete on table public.resource_sections to authenticated;
grant select, insert on table public.ai_usage to authenticated;

drop trigger if exists resource_pages_owner on public.resource_pages;
create trigger resource_pages_owner before insert or update of resource_id on public.resource_pages
  for each row execute function public.check_resource_owner();
drop trigger if exists resource_sections_owner on public.resource_sections;
create trigger resource_sections_owner before insert or update of resource_id on public.resource_sections
  for each row execute function public.check_resource_owner();

-- Fast full-text search over the pages of read books. The first version of
-- search_pages() built every page's search index on the fly, which timed out
-- when the AI Tutor searched a whole library (25+ books). Now each page keeps
-- its search words in a stored column with a GIN index, and the function looks
-- them up through that index. Safe to re-run (Salem pastes this into the SQL
-- editor). Adding the column reads every saved page once, so it can take a
-- minute on a large library.

alter table public.resource_pages
  add column if not exists tsv tsvector generated always as (to_tsvector('english'::regconfig, text)) stored;

create index if not exists resource_pages_tsv_idx on public.resource_pages using gin (tsv);

create or replace function public.search_pages(p_ranges jsonb, p_query text, p_limit integer default 24)
returns table (resource_id uuid, page integer, text text, rank real)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  q tsquery;
begin
  -- Any of the question's words (stemmed, without stop words).
  select to_tsquery('simple'::regconfig, string_agg(quote_literal(w.lexeme), ' | '))
    into q
    from unnest(to_tsvector('english'::regconfig, left(coalesce(p_query, ''), 2000))) as w;
  if q is null then
    return;
  end if;
  return query
    with ranges as (
      select (x->>'r')::uuid as rid, (x->>'s')::integer as s, (x->>'e')::integer as e
      from jsonb_array_elements(case when jsonb_typeof(p_ranges) = 'array' then p_ranges else '[]'::jsonb end) as x
    ),
    hits as (
      select distinct on (p.resource_id, p.page) p.resource_id, p.page, p.text,
        ts_rank_cd(p.tsv, q, 1)::real as rank
      from public.resource_pages p
      join ranges on p.resource_id = ranges.rid and p.page between ranges.s and ranges.e
      where p.tsv @@ q
    )
    select hits.resource_id, hits.page, hits.text, hits.rank from hits
    order by hits.rank desc, hits.resource_id, hits.page
    limit least(greatest(coalesce(p_limit, 24), 1), 40);
end;
$$;

revoke all on function public.search_pages(jsonb, text, integer) from public;
revoke all on function public.search_pages(jsonb, text, integer) from anon;
grant execute on function public.search_pages(jsonb, text, integer) to authenticated;

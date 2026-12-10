-- Faster AI Tutor search on big libraries. With common words ("amino",
-- "acid") the old search_pages() matched tens of thousands of pages, ranked
-- every one and read each page's full text before picking the best 24, which
-- hit Supabase's statement timeout. Now it searches in steps and stops as soon
-- as it has enough pages:
--   1. pages with ALL of the question's words,
--   2. then pages with at least two of them,
--   3. then any of them,
-- ranking at most 3,000 candidate pages per step,
-- and it reads page text only for the pages it returns. Safe to re-run.

create or replace function public.search_pages(p_ranges jsonb, p_query text, p_limit integer default 24)
returns table (resource_id uuid, page integer, text text, rank real)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  words text[];
  q_all tsquery;
  q_two tsquery;
  q_any tsquery;
  lim integer := least(greatest(coalesce(p_limit, 24), 1), 40);
  ranges jsonb := case when jsonb_typeof(p_ranges) = 'array' then p_ranges else '[]'::jsonb end;
  pairs text[] := '{}';
  hit_r uuid[] := '{}';
  hit_p integer[] := '{}';
  hit_k real[] := '{}';
  add_r uuid[];
  add_p integer[];
  add_k real[];
  i integer;
  j integer;
begin
  -- The question's distinct words (stemmed, no stop words, no 1–2 letter bits like "vs"), at most 8.
  select array_agg(x.w) into words
    from (select distinct t.lexeme as w from unnest(to_tsvector('english'::regconfig, left(coalesce(p_query, ''), 2000))) as t where length(t.lexeme) >= 3 limit 8) x;
  if words is null then
    return;
  end if;
  select to_tsquery('simple'::regconfig, string_agg(quote_literal(w), ' & ')) into q_all from unnest(words) as w;
  select to_tsquery('simple'::regconfig, string_agg(quote_literal(w), ' | ')) into q_any from unnest(words) as w;
  if array_length(words, 1) >= 3 then
    for i in 1 .. array_length(words, 1) - 1 loop
      for j in i + 1 .. array_length(words, 1) loop
        pairs := pairs || ('(' || quote_literal(words[i]) || ' & ' || quote_literal(words[j]) || ')');
      end loop;
    end loop;
    q_two := to_tsquery('simple'::regconfig, array_to_string(pairs, ' | '));
  end if;

  -- 1. Pages with every word.
  select array_agg(h.resource_id), array_agg(h.page), array_agg(h.rank) into add_r, add_p, add_k
  from (
    select c.resource_id, c.page, ts_rank_cd(c.tsv, q_all, 1)::real as rank
    from (
      select p.resource_id, p.page, p.tsv
      from public.resource_pages p
      join jsonb_to_recordset(ranges) as r(r uuid, s integer, e integer) on p.resource_id = r.r and p.page between r.s and r.e
      where p.tsv @@ q_all
      limit 3000
    ) c
    order by 3 desc
    limit lim
  ) h;
  hit_r := hit_r || coalesce(add_r, '{}'); hit_p := hit_p || coalesce(add_p, '{}'); hit_k := hit_k || coalesce(add_k, '{}');

  -- 2. Pages with at least two of the words.
  if coalesce(array_length(hit_r, 1), 0) < lim and q_two is not null then
    select array_agg(h.resource_id), array_agg(h.page), array_agg(h.rank) into add_r, add_p, add_k
    from (
      select c.resource_id, c.page, ts_rank_cd(c.tsv, q_any, 1)::real as rank
      from (
        select p.resource_id, p.page, p.tsv
        from public.resource_pages p
        join jsonb_to_recordset(ranges) as r(r uuid, s integer, e integer) on p.resource_id = r.r and p.page between r.s and r.e
        where p.tsv @@ q_two and not p.tsv @@ q_all
        limit 3000
      ) c
      order by 3 desc
      limit lim - coalesce(array_length(hit_r, 1), 0)
    ) h;
    hit_r := hit_r || coalesce(add_r, '{}'); hit_p := hit_p || coalesce(add_p, '{}'); hit_k := hit_k || coalesce(add_k, '{}');
  end if;

  -- 3. Any word, ranking a capped sample so very common words can't time out.
  if coalesce(array_length(hit_r, 1), 0) < lim and array_length(words, 1) >= 2 then
    select array_agg(h.resource_id), array_agg(h.page), array_agg(h.rank) into add_r, add_p, add_k
    from (
      select c.resource_id, c.page, ts_rank_cd(c.tsv, q_any, 1)::real as rank
      from (
        select p.resource_id, p.page, p.tsv
        from public.resource_pages p
        join jsonb_to_recordset(ranges) as r(r uuid, s integer, e integer) on p.resource_id = r.r and p.page between r.s and r.e
        where p.tsv @@ q_any and not p.tsv @@ coalesce(q_two, q_all)
        limit 3000
      ) c
      order by 3 desc
      limit lim - coalesce(array_length(hit_r, 1), 0)
    ) h;
    hit_r := hit_r || coalesce(add_r, '{}'); hit_p := hit_p || coalesce(add_p, '{}'); hit_k := hit_k || coalesce(add_k, '{}');
  end if;

  -- Read page text only for the pages returned, best first.
  return query
    select h.r, h.p, pg.text, h.k
    from unnest(hit_r, hit_p, hit_k) with ordinality as h(r, p, k, n)
    join public.resource_pages pg on pg.resource_id = h.r and pg.page = h.p
    order by h.n;
end;
$$;

revoke all on function public.search_pages(jsonb, text, integer) from public;
revoke all on function public.search_pages(jsonb, text, integer) from anon;
grant execute on function public.search_pages(jsonb, text, integer) to authenticated;

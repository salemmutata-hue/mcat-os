-- Setup health check. Settings → Setup health check calls setup_check() to see
-- which database updates have been run: the app's tables and columns, whether
-- the signed-in role can reach them, the allowed values of "kind" lists
-- (CHECK constraints), the app's database functions, the private file bucket
-- and the grants the `notify` function needs.
--
-- It returns only the *shape* of the database (names and rules), never any
-- rows or anyone's data, and only for the public schema. Safe to re-run
-- (Salem pastes this into the SQL editor).

create or replace function public.setup_check()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'version', 1,
    'tables', coalesce((
      select jsonb_agg(jsonb_build_object(
        'name', c.relname,
        'granted', has_table_privilege('authenticated', c.oid, 'select, insert, update, delete')
      ) order by c.relname)
      from pg_catalog.pg_class c
      join pg_catalog.pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'r'
    ), '[]'::jsonb),
    'columns', coalesce((
      select jsonb_agg(c.relname || '.' || a.attname order by c.relname, a.attname)
      from pg_catalog.pg_attribute a
      join pg_catalog.pg_class c on c.oid = a.attrelid
      join pg_catalog.pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'r' and a.attnum > 0 and not a.attisdropped
    ), '[]'::jsonb),
    'constraints', coalesce((
      select jsonb_agg(jsonb_build_object('name', k.conname, 'def', pg_catalog.pg_get_constraintdef(k.oid)) order by k.conname)
      from pg_catalog.pg_constraint k
      join pg_catalog.pg_namespace n on n.oid = k.connamespace
      where n.nspname = 'public' and k.contype = 'c'
    ), '[]'::jsonb),
    'functions', coalesce((
      select jsonb_agg(distinct p.proname)
      from pg_catalog.pg_proc p
      join pg_catalog.pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public'
    ), '[]'::jsonb),
    'buckets', coalesce((
      select jsonb_agg(b.id order by b.id) from storage.buckets b
    ), '[]'::jsonb),
    -- Updates that only replace a function body, recognised by a word in it.
    'markers', jsonb_build_object(
      'faster_search', exists (
        select 1 from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.proname = 'search_pages' and p.prosrc like '%q_two%'
      )
    ),
    'notify_grants', coalesce((
      select bool_and(has_table_privilege('service_role', ('public.' || t)::regclass, 'select'))
      from unnest(array['push_subscriptions', 'profiles', 'study_tasks', 'study_sessions', 'flashcards', 'practice_questions', 'reflections']) t
      where to_regclass('public.' || t) is not null
    ), false)
  )
$$;

revoke all on function public.setup_check() from public, anon;
grant execute on function public.setup_check() to authenticated;

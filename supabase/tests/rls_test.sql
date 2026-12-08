-- Row Level Security tests. Run with scripts/test-db.sh (needs local PostgreSQL).
\set ON_ERROR_STOP on
grant select, insert, update, delete on all tables in schema public to authenticated, anon;

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'a@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'b@example.com');

do $$ begin
  assert (select count(*) from public.profiles) = 2, 'signup trigger should create 2 profiles';
end $$;

-- ---- act as user A ----
set role authenticated;
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;

update public.profiles set display_name = 'Alice', exam_date = '2027-04-10', target_score = 515
  where id = '11111111-1111-1111-1111-111111111111';
insert into public.study_tasks (title, subject, scheduled_date) values ('A task', 'biochem', '2026-12-08');
insert into public.study_sessions (activity_type, started_at, actual_minutes, questions_completed, questions_correct)
  values ('practice_questions', now(), 45, 20, 15);

do $$ begin
  assert (select count(*) from public.profiles) = 1, 'A sees only own profile';
  assert (select count(*) from public.study_tasks) = 1, 'A sees own task';
  assert (select user_id from public.study_tasks limit 1) = '11111111-1111-1111-1111-111111111111', 'user_id defaults to auth.uid()';
end $$;

-- A cannot insert rows for B
do $$ begin
  begin
    insert into public.study_tasks (user_id, title) values ('22222222-2222-2222-2222-222222222222', 'sneaky');
    raise exception 'expected RLS violation';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Target score outside 472-528 is rejected
do $$ begin
  begin
    update public.profiles set target_score = 600 where id = '11111111-1111-1111-1111-111111111111';
    raise exception 'expected check violation';
  exception when check_violation then null;
  end;
end $$;

-- correct > completed is rejected
do $$ begin
  begin
    insert into public.study_sessions (activity_type, started_at, actual_minutes, questions_completed, questions_correct)
      values ('practice_questions', now(), 10, 5, 6);
    raise exception 'expected check violation';
  exception when check_violation then null;
  end;
end $$;

-- ---- act as user B ----
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare n int; begin
  assert (select count(*) from public.study_tasks) = 0, 'B cannot see A''s tasks';
  assert (select count(*) from public.study_sessions) = 0, 'B cannot see A''s sessions';
  assert (select count(*) from public.profiles) = 1, 'B sees only own profile';
  update public.study_tasks set title = 'hacked';
  get diagnostics n = row_count;
  assert n = 0, 'B cannot update A''s tasks';
  delete from public.study_sessions;
  get diagnostics n = row_count;
  assert n = 0, 'B cannot delete A''s sessions';
end $$;

-- B cannot link a session to A's task
do $$ declare a_task uuid; begin
  reset role;
  select id into a_task from public.study_tasks limit 1;
  set role authenticated;
  begin
    insert into public.study_sessions (activity_type, started_at, actual_minutes, task_id) values ('reading', now(), 10, a_task);
    raise exception 'expected ownership error';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
end $$;

-- ---- anonymous visitors see nothing ----
reset role;
set role anon;
do $$ begin perform set_config('request.jwt.claim.sub', '', false); end $$;
do $$ begin
  assert (select count(*) from public.study_tasks) = 0, 'anon sees no tasks';
  assert (select count(*) from public.profiles) = 0, 'anon sees no profiles';
end $$;
reset role;

-- Deleting a user cascades to their data
delete from auth.users where id = '11111111-1111-1111-1111-111111111111';
do $$ begin
  assert (select count(*) from public.study_tasks) = 0, 'tasks cascade on user delete';
  assert (select count(*) from public.study_sessions) = 0, 'sessions cascade on user delete';
end $$;

\echo 'All RLS tests passed.'

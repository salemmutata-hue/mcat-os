-- Row Level Security tests. Run with scripts/test-db.sh (needs local PostgreSQL).
\set ON_ERROR_STOP on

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

-- setup_check() shows the database's shape (no rows) to a signed-in user.
do $$ declare s jsonb := public.setup_check(); begin
  assert s->'tables' @> '[{"name": "profiles", "granted": true}]', 'setup_check lists granted tables';
  assert s->'columns' ? 'question_training.kind', 'setup_check lists columns';
  assert exists (select 1 from jsonb_array_elements(s->'constraints') c where c->>'name' = 'question_training_kind_check' and c->>'def' like '%reading%'), 'setup_check lists kind rules';
  assert s->'functions' ? 'setup_check', 'setup_check lists functions';
  assert s->'buckets' ? 'resources', 'setup_check lists buckets';
  assert (s->'markers'->>'faster_search')::boolean, 'setup_check sees the faster search';
  assert (s->>'notify_grants')::boolean, 'setup_check sees the notify grants';
  assert position('a@example.com' in s::text) = 0, 'setup_check returns no user data';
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

-- ---- Phase 2: topics, categories, notes ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
insert into public.topics (name, subject) values ('Buffers', 'gen_chem');
insert into public.topic_categories (topic_id, category_code) select id, '5A' from public.topics where name = 'Buffers';
insert into public.topic_categories (topic_id, category_code) select id, '1A' from public.topics where name = 'Buffers';
insert into public.notes (topic_id, title, body) select id, 'HH equation', 'pH = pKa + log(A-/HA)' from public.topics where name = 'Buffers';
update public.study_tasks set topic_id = (select id from public.topics where name = 'Buffers');
do $$ begin
  assert (select count(*) from public.content_categories) = 34, 'reference categories readable';
  assert (select count(*) from public.topic_categories) = 2, 'a topic can have several categories';
  begin
    insert into public.topic_categories (topic_id, category_code) select id, 'ZZ' from public.topics limit 1;
    raise exception 'expected FK violation';
  exception when foreign_key_violation then null;
  end;
  begin
    insert into public.content_categories (code, section_id, title, sort) values ('XX', 'cp', 'x', 1);
    raise exception 'expected users to be unable to edit reference data';
  exception when insufficient_privilege then null;
  end;
end $$;

do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare a_topic uuid; n int; begin
  assert (select count(*) from public.topics) = 0, 'B cannot see A''s topics';
  assert (select count(*) from public.notes) = 0, 'B cannot see A''s notes';
  assert (select count(*) from public.topic_categories) = 0, 'B cannot see A''s topic categories';
  assert (select count(*) from public.content_categories) = 34, 'B can read reference data';
  reset role;
  select id into a_topic from public.topics where name = 'Buffers';
  set role authenticated;
  begin
    insert into public.notes (topic_id, title) values (a_topic, 'sneaky');
    raise exception 'expected ownership error';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
  begin
    insert into public.topic_categories (topic_id, category_code) values (a_topic, '5B');
    raise exception 'expected ownership error';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
  update public.notes set body = 'hacked';
  get diagnostics n = row_count;
  assert n = 0, 'B cannot update A''s notes';
end $$;

-- ---- Question attempts and mistakes ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
insert into public.question_attempts (section_id, category_code, selected_answer, correct_answer, is_correct, confidence)
  values ('cp', '5A', 'B', 'C', false, 'between_two');
insert into public.mistakes (attempt_id, mistake_type, description)
  select id, 'conceptual', 'Thought adding acid raises pH' from public.question_attempts limit 1;
do $$ begin
  assert (select count(*) from public.mistakes) = 1, 'A sees own mistake';
  begin
    insert into public.question_attempts (selected_answer, correct_answer, is_correct, confidence) values ('A', 'A', false, 'certain');
    raise exception 'expected answer consistency check';
  exception when check_violation then null;
  end;
  begin
    insert into public.mistakes (mistake_type, description) values ('not_a_type', 'x');
    raise exception 'expected mistake type check';
  exception when check_violation then null;
  end;
end $$;

do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare a_attempt uuid; begin
  assert (select count(*) from public.question_attempts) = 0, 'B cannot see A''s attempts';
  assert (select count(*) from public.mistakes) = 0, 'B cannot see A''s mistakes';
  reset role;
  select id into a_attempt from public.question_attempts limit 1;
  set role authenticated;
  begin
    insert into public.mistakes (attempt_id, mistake_type, description) values (a_attempt, 'careless', 'sneaky');
    raise exception 'expected ownership error';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
end $$;

-- ---- Resources ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
insert into public.resources (title, url, kind, topic_id)
  select 'Kaplan Biochem ch. 1', 'https://drive.google.com/file/d/abc/view', 'textbook', id from public.topics where name = 'Buffers';
do $$ begin
  assert (select count(*) from public.resources) = 1, 'A sees own resource';
  -- (a Drive-imported row is added below)
  begin
    insert into public.resources (title, url) values ('bad', 'javascript:alert(1)');
    raise exception 'expected url check';
  exception when check_violation then null;
  end;
  insert into public.resources (title, url, source, external_id, folder_path, mime_type, subject)
    values ('Kaplan Bio.pdf', 'https://drive.google.com/file/d/f1/view', 'google_drive', 'f1', 'MCAT/Biology', 'application/pdf', 'biology');
  begin
    insert into public.resources (title, url, source, external_id) values ('dup', 'https://drive.google.com/file/d/f1/view', 'google_drive', 'f1');
    raise exception 'expected unique drive file';
  exception when unique_violation then null;
  end;
  begin
    insert into public.resources (title, url, subject) values ('bad', 'https://x.org', 'astrology');
    raise exception 'expected subject check';
  exception when check_violation then null;
  end;
  begin
    insert into public.resources (title, url, kind) values ('bad', 'https://x.org', 'not_a_kind');
    raise exception 'expected kind check';
  exception when check_violation then null;
  end;
  insert into public.notebook_items (notebook_id, kind, body) select id, 'activity', 'games' from public.notebooks limit 1;
  delete from public.notebook_items where kind = 'activity';
end $$;

do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare a_topic uuid; n int; begin
  assert (select count(*) from public.resources) = 0, 'B cannot see A''s resources';
  update public.resources set title = 'hacked';
  get diagnostics n = row_count;
  assert n = 0, 'B cannot update A''s resources';
  reset role;
  select id into a_topic from public.topics where name = 'Buffers';
  set role authenticated;
  begin
    insert into public.resources (title, url, topic_id) values ('sneaky', 'https://x.org', a_topic);
    raise exception 'expected ownership error';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
end $$;

-- ---- Uploads and storage ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
insert into storage.objects (bucket_id, name) values ('resources', '11111111-1111-1111-1111-111111111111/abc/Kaplan Bio.pdf');
insert into public.resources (title, source, storage_path, size_bytes, checksum)
  values ('Kaplan Bio', 'upload', '11111111-1111-1111-1111-111111111111/abc/Kaplan Bio.pdf', 1234, 'sha256:' || repeat('a', 64));
do $$ begin
  assert (select count(*) from storage.objects) = 1, 'A sees own file';
  begin
    insert into storage.objects (bucket_id, name) values ('resources', '22222222-2222-2222-2222-222222222222/x/evil.pdf');
    raise exception 'expected storage policy to block another user''s folder';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.resources (title, source) values ('nowhere', 'upload');
    raise exception 'expected location check';
  exception when check_violation then null;
  end;
  begin
    insert into public.resources (title, url, checksum) values ('bad', 'https://x.org', 'crc:1');
    raise exception 'expected checksum check';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare n int; begin
  assert (select count(*) from storage.objects) = 0, 'B cannot see A''s files';
  delete from storage.objects;
  get diagnostics n = row_count;
  assert n = 0, 'B cannot delete A''s files';
end $$;

-- ---- Extracted text, sections, AI usage ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
insert into public.resource_pages (resource_id, page, text) select id, 1, 'Enzymes lower activation energy.' from public.resources where title = 'Kaplan Bio';
insert into public.resource_sections (resource_id, start_page, end_page, heading, category_codes, model)
  select id, 1, 12, 'Ch. 1 Enzymes', '{1A,5E}', 'gemini-2.5-flash-lite' from public.resources where title = 'Kaplan Bio';
insert into public.ai_usage (action, model, input_tokens, output_tokens) values ('tag_sections', 'gemini-2.5-flash-lite', 1200, 80);
update public.resources set text_status = 'tagged', page_count = 1 where title = 'Kaplan Bio';
do $$ begin
  assert (select count(*) from public.resource_sections where '1A' = any(category_codes)) = 1, 'A finds sections by category';
  begin
    insert into public.resource_sections (resource_id, start_page, end_page) select id, 5, 2 from public.resources where title = 'Kaplan Bio';
    raise exception 'expected page order check';
  exception when check_violation then null;
  end;
  begin
    update public.resources set text_status = 'magic' where title = 'Kaplan Bio';
    raise exception 'expected text status check';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare a_res uuid; n int; begin
  assert (select count(*) from public.resource_pages) = 0, 'B cannot read A''s pages';
  assert (select count(*) from public.resource_sections) = 0, 'B cannot read A''s sections';
  assert (select count(*) from public.ai_usage) = 0, 'B cannot read A''s AI usage';
  reset role;
  select id into a_res from public.resources where title = 'Kaplan Bio';
  set role authenticated;
  begin
    insert into public.resource_pages (resource_id, page, text) values (a_res, 2, 'sneaky');
    raise exception 'expected ownership error';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
  begin
    update public.ai_usage set input_tokens = 0;
    raise exception 'expected no update permission on ai_usage';
  exception when insufficient_privilege then null;
  end;
end $$;

-- ---- Practice sets ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
insert into public.practice_sets (title, category_codes, model) values ('Enzymes set', '{1A}', 'gemini-3.5-flash-lite');
insert into public.practice_questions (set_id, position, question_type, passage_title, passage, stem, options, answer, explanation, skill, category_codes, resource_id, cited_pages)
  select s.id, 1, 'passage', 'Kinetics', 'A study…', 'Which change lowers Km?', '{a,b,c,d}', 2, 'Because…', 2, '{1A}', r.id, '{1}'
  from public.practice_sets s, public.resources r where s.title = 'Enzymes set' and r.title = 'Kaplan Bio';
do $$ begin
  assert (select count(*) from public.practice_questions) = 1, 'A sees own practice question';
  update public.practice_questions set selected = 2, is_correct = true, confidence = 'mostly', answered_at = now();
  begin
    update public.practice_questions set selected = 1, is_correct = true;
    raise exception 'expected answer consistency check';
  exception when check_violation then null;
  end;
  begin
    insert into public.practice_questions (set_id, position, question_type, stem, options, answer, explanation)
      select id, 2, 'discrete', 'Q', '{a,b,c}', 0, 'x' from public.practice_sets;
    raise exception 'expected four options check';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare a_set uuid; n int; begin
  assert (select count(*) from public.practice_sets) = 0, 'B cannot read A''s practice sets';
  assert (select count(*) from public.practice_questions) = 0, 'B cannot read A''s practice questions';
  delete from public.practice_sets;
  get diagnostics n = row_count;
  assert n = 0, 'B cannot delete A''s practice sets';
  reset role;
  select id into a_set from public.practice_sets limit 1;
  set role authenticated;
  begin
    insert into public.practice_questions (set_id, position, question_type, stem, options, answer, explanation)
      values (a_set, 9, 'discrete', 'Q', '{a,b,c,d}', 0, 'x');
    raise exception 'expected ownership error';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
end $$;

-- ---- Question Bank from files ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
insert into public.bank_questions (resource_id, position, question_ref, stem, options, answer, explanation, source_pages)
  select id, 1, 'Question Id: 101', 'Which enzyme…?', '{a,b,c,d}', 1, 'Choice B…', '{3}' from public.resources where title = 'Kaplan Bio';
insert into public.practice_sets (title, origin) values ('From files', 'files');
insert into public.practice_questions (set_id, position, question_type, stem, options, answer, explanation, bank_question_id)
  select s.id, 1, 'discrete', b.stem, b.options, b.answer, 'x', b.id from public.practice_sets s, public.bank_questions b where s.title = 'From files';
do $$ begin
  assert (select count(*) from public.bank_questions) = 1, 'A sees own bank question';
  update public.resources set bank_status = 'imported', bank_count = 1 where title = 'Kaplan Bio';
  begin
    update public.resources set bank_status = 'weird';
    raise exception 'expected bank_status check';
  exception when check_violation then null;
  end;
  begin
    insert into public.practice_sets (title, origin) values ('Bad', 'web');
    raise exception 'expected origin check';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare a_res uuid; a_bank uuid; b_set uuid; n int; begin
  assert (select count(*) from public.bank_questions) = 0, 'B cannot read A''s bank questions';
  delete from public.bank_questions;
  get diagnostics n = row_count;
  assert n = 0, 'B cannot delete A''s bank questions';
  reset role;
  select id into a_res from public.resources where title = 'Kaplan Bio';
  select id into a_bank from public.bank_questions limit 1;
  set role authenticated;
  begin
    insert into public.bank_questions (resource_id, position, stem, options) values (a_res, 2, 'Q', '{a,b,c,d}');
    raise exception 'expected ownership error';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
  insert into public.practice_sets (title, origin) values ('B files', 'files') returning id into b_set;
  begin
    insert into public.practice_questions (set_id, position, question_type, stem, options, answer, explanation, bank_question_id)
      values (b_set, 1, 'discrete', 'Q', '{a,b,c,d}', 0, 'x', a_bank);
    raise exception 'expected ownership error';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
  delete from public.practice_sets where id = b_set;
end $$;

-- ---- Notebooks ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
insert into public.notebooks (title, subject, category_codes) values ('Biochemistry', 'biochem', '{1A,1D,5D}');
insert into public.notebooks (title, subject, category_codes, parent_id)
  select 'Enzymes', 'biochem', '{1A}', id from public.notebooks where title = 'Biochemistry';
insert into public.notebook_sources (notebook_id, resource_id, start_page, end_page)
  select n.id, r.id, 1, 12 from public.notebooks n, public.resources r where n.title = 'Enzymes' and r.title = 'Kaplan Bio';
insert into public.notebook_items (notebook_id, kind, body, citations)
  select id, 'answer', 'Enzymes lower activation energy [1].', '[{"n":1,"page":1}]' from public.notebooks where title = 'Enzymes';
insert into public.resource_pages (resource_id, page, text) select id, 2, 'Competitive inhibitors raise the apparent Km; Vmax is unchanged.' from public.resources where title = 'Kaplan Bio';
do $$ declare rng jsonb; begin
  select jsonb_build_array(jsonb_build_object('r', id, 's', 1, 'e', 12)) into rng from public.resources where title = 'Kaplan Bio';
  assert (select page from public.search_pages(rng, 'What does a competitive inhibitor do to Km?', 5) limit 1) = 2, 'search finds the matching page first';
  assert (select count(*) from public.search_pages(rng, 'photosynthesis', 5)) = 0, 'search ignores pages without the words';
  assert (select count(*) from public.search_pages(rng, '', 5)) = 0, 'empty search finds nothing';
  select jsonb_build_array(jsonb_build_object('r', id, 's', 3, 'e', 12)) into rng from public.resources where title = 'Kaplan Bio';
  assert (select count(*) from public.search_pages(rng, 'inhibitors', 5)) = 0, 'search stays inside the page range';
end $$;
do $$ begin
  assert (select count(*) from public.notebooks) = 2, 'A sees own notebooks';
  assert (select count(*) from public.notebook_items) = 1, 'A sees own notebook items';
  begin
    insert into public.notebooks (title, subject) values ('x', 'astrology');
    raise exception 'expected subject check';
  exception when check_violation then null;
  end;
  begin
    insert into public.notebook_sources (notebook_id, resource_id, start_page, end_page)
      select n.id, r.id, 9, 3 from public.notebooks n, public.resources r where n.title = 'Biochemistry' and r.title = 'Kaplan Bio';
    raise exception 'expected page range check';
  exception when check_violation then null;
  end;
  begin
    insert into public.notebook_items (notebook_id, kind, body) select id, 'poem', 'x' from public.notebooks limit 1;
    raise exception 'expected kind check';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare a_nb uuid; a_res uuid; b_nb uuid; n int; begin
  assert (select count(*) from public.notebooks) = 0, 'B cannot read A''s notebooks';
  assert (select count(*) from public.notebook_sources) = 0, 'B cannot read A''s notebook sources';
  assert (select count(*) from public.notebook_items) = 0, 'B cannot read A''s notebook items';
  reset role;
  select id into a_res from public.resources where title = 'Kaplan Bio';
  set role authenticated;
  assert (select count(*) from public.search_pages(jsonb_build_array(jsonb_build_object('r', a_res, 's', 1, 'e', 12)), 'inhibitors Km', 5)) = 0, 'B cannot search A''s pages';
  delete from public.notebook_items;
  get diagnostics n = row_count;
  assert n = 0, 'B cannot delete A''s notebook items';
  reset role;
  select id into a_nb from public.notebooks where title = 'Biochemistry';
  select id into a_res from public.resources where title = 'Kaplan Bio';
  set role authenticated;
  begin
    insert into public.notebook_items (notebook_id, kind, body) values (a_nb, 'question', 'sneaky');
    raise exception 'expected ownership error';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
  begin
    insert into public.notebooks (title, parent_id) values ('child', a_nb);
    raise exception 'expected ownership error';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
  insert into public.notebooks (title) values ('B notebook') returning id into b_nb;
  begin
    insert into public.notebook_sources (notebook_id, resource_id) values (b_nb, a_res);
    raise exception 'expected ownership error';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
  delete from public.notebooks where id = b_nb;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ begin
  delete from public.notebooks where title = 'Biochemistry';
  assert (select parent_id from public.notebooks where title = 'Enzymes') is null, 'deleting a subject keeps its subtopic notebooks';
  assert (select count(*) from public.notebook_items) = 1, 'subtopic items are kept';
end $$;

-- ---- Canvas notes ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
insert into public.canvas_notes (notebook_id, title, layout, paper)
  select id, 'Enzymes by hand', 'portrait', 'lined' from public.notebooks where title = 'Enzymes';
do $$ begin
  assert (select count(*) from public.canvas_notes) = 1, 'A sees own canvas note';
  assert (select content->>'version' from public.canvas_notes limit 1) = '1', 'content has a default';
  update public.canvas_notes set content = '{"version":1,"pages":[{"w":816,"h":1056}],"strokes":[{"id":"s","points":[1,2,0.5]}],"texts":[],"images":[]}';
  begin
    update public.canvas_notes set layout = 'spiral';
    raise exception 'expected layout check';
  exception when check_violation then null;
  end;
  begin
    update public.canvas_notes set content = '[]';
    raise exception 'expected content check';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare a_nb uuid; n int; begin
  assert (select count(*) from public.canvas_notes) = 0, 'B cannot read A''s canvas notes';
  update public.canvas_notes set title = 'hacked';
  get diagnostics n = row_count;
  assert n = 0, 'B cannot change A''s canvas notes';
  reset role;
  select id into a_nb from public.notebooks where title = 'Enzymes';
  set role authenticated;
  begin
    insert into public.canvas_notes (notebook_id, title) values (a_nb, 'sneaky');
    raise exception 'expected ownership error';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
end $$;

-- ---- Note links (personal handwritten notes, topics, resources) ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ declare t uuid; r uuid; c uuid; n uuid; begin
  insert into public.topics (name) values ('Glycolysis links') returning id into t;
  insert into public.resources (title, kind, url) values ('Link book', 'textbook', 'https://example.org/link') returning id into r;
  insert into public.canvas_notes (title, topic_id) values ('Glycolysis by hand', t) returning id into c;
  assert (select notebook_id from public.canvas_notes where id = c) is null, 'handwritten notes can live outside notebooks';
  insert into public.notes (title, body, topic_id) values ('Glycolysis typed', 'x', t) returning id into n;
  insert into public.note_resources (canvas_note_id, resource_id, page) values (c, r, 12);
  insert into public.note_resources (note_id, resource_id) values (n, r);
  begin
    insert into public.note_resources (canvas_note_id, note_id, resource_id) values (c, n, r);
    raise exception 'expected one-note check';
  exception when check_violation then null;
  end;
  begin
    insert into public.note_resources (canvas_note_id, resource_id) values (c, r);
    raise exception 'expected unique link';
  exception when unique_violation then null;
  end;
  assert (select count(*) from public.note_resources where resource_id = r) = 2, 'A sees links from both note kinds';
  delete from public.topics where id = t;
  assert (select topic_id from public.canvas_notes where id = c) is null, 'deleting a topic keeps the note, unlinked';
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare a_res uuid; a_c uuid; a_t uuid; b_c uuid; n int; begin
  assert (select count(*) from public.note_resources) = 0, 'B cannot read A''s note links';
  delete from public.note_resources;
  get diagnostics n = row_count;
  assert n = 0, 'B cannot delete A''s note links';
  reset role;
  select id into a_res from public.resources where title = 'Link book';
  select id into a_c from public.canvas_notes where title = 'Glycolysis by hand';
  select id into a_t from public.topics where user_id = '11111111-1111-1111-1111-111111111111' limit 1;
  set role authenticated;
  insert into public.canvas_notes (title) values ('B note') returning id into b_c;
  begin
    insert into public.note_resources (canvas_note_id, resource_id) values (b_c, a_res);
    raise exception 'expected ownership error (resource)';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
  begin
    update public.canvas_notes set topic_id = a_t where id = b_c;
    raise exception 'expected ownership error (topic)';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' and sqlerrm not like '%not found%' then raise; end if;
  end;
  delete from public.canvas_notes where id = b_c;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ begin
  delete from public.resources where title = 'Link book';
  assert (select count(*) from public.note_resources) = 0, 'links go when their resource is deleted';
end $$;

-- ---- Flashcards ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ declare t uuid; c uuid; begin
  select id into t from public.topics where name = 'Buffers';
  insert into public.flashcards (deck, front, back, topic_id, category_code) values ('Gen chem', 'pKa of a buffer?', 'pH = pKa when [A-] = [HA]', t, '5A') returning id into c;
  insert into public.flashcard_reviews (card_id, rating, state, due) values (c, 3, 0, now());
  update public.flashcards set state = 1, reps = 1, due = now() + interval '10 minutes', last_review = now() where id = c;
  assert (select count(*) from public.flashcards) = 1, 'A sees own flashcards';
  assert (select count(*) from public.flashcard_reviews) = 1, 'A sees own reviews';
  begin
    insert into public.flashcard_reviews (card_id, rating, state, due) values (c, 5, 0, now());
    raise exception 'expected rating check';
  exception when check_violation then null;
  end;
  begin
    insert into public.flashcards (front, back, source) values ('x', 'y', 'stolen');
    raise exception 'expected source check';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare a_card uuid; a_t uuid; n int; begin
  assert (select count(*) from public.flashcards) = 0, 'B cannot read A''s flashcards';
  assert (select count(*) from public.flashcard_reviews) = 0, 'B cannot read A''s reviews';
  update public.flashcards set back = 'hacked';
  get diagnostics n = row_count;
  assert n = 0, 'B cannot change A''s flashcards';
  reset role;
  select id into a_card from public.flashcards where front = 'pKa of a buffer?';
  select id into a_t from public.topics where name = 'Buffers';
  set role authenticated;
  begin
    insert into public.flashcard_reviews (card_id, rating, state, due) values (a_card, 1, 0, now());
    raise exception 'expected ownership error (card)';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
  begin
    insert into public.flashcards (front, back, topic_id) values ('x', 'y', a_t);
    raise exception 'expected ownership error (topic)';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
end $$;

-- ---- Flashcard decks, postpone and rename ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ declare n int; d timestamptz; begin
  insert into public.flashcard_decks (name, target_date) values ('Gen chem', current_date + 10);
  insert into public.flashcard_decks (name) values ('Gen chem::Acids');
  insert into public.flashcards (deck, front, back, context, extra) values ('Gen chem::Acids', 'Strong acid?', 'HCl', 'A passage', 'Mnemonic');
  begin
    insert into public.flashcard_decks (name) values ('Gen chem');
    raise exception 'expected unique deck name';
  exception when unique_violation then null;
  end;
  select due into d from public.flashcards where front = 'pKa of a buffer?';
  n := public.postpone_flashcards(array(select id from public.flashcards where front = 'pKa of a buffer?'), 3);
  assert n = 1, 'postpone moves own card';
  assert (select due from public.flashcards where front = 'pKa of a buffer?') >= d + interval '3 days', 'postponed by 3 days';
  begin
    perform public.postpone_flashcards(array[]::uuid[], 0);
    raise exception 'expected day range error';
  exception when raise_exception then
    if sqlerrm not like '%1 to 365%' then raise; end if;
  end;
  n := public.rename_flashcard_deck('Gen chem', 'Chemistry');
  assert n = 2, 'rename moves the deck and its subdecks';
  assert (select count(*) from public.flashcards where deck in ('Chemistry', 'Chemistry::Acids')) = 2, 'cards renamed';
  assert (select count(*) from public.flashcard_decks where name in ('Chemistry', 'Chemistry::Acids')) = 2, 'deck options renamed';
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare n int; a_card uuid; begin
  assert (select count(*) from public.flashcard_decks) = 0, 'B cannot read A''s decks';
  update public.flashcard_decks set new_per_day = 5;
  get diagnostics n = row_count;
  assert n = 0, 'B cannot change A''s decks';
  n := public.rename_flashcard_deck('Chemistry', 'Stolen');
  assert n = 0, 'B cannot rename A''s deck';
  reset role;
  select id into a_card from public.flashcards where front = 'pKa of a buffer?';
  assert (select deck from public.flashcards where id = a_card) = 'Chemistry', 'A''s deck name untouched';
  set role authenticated;
  n := public.postpone_flashcards(array[a_card], 5);
  assert n = 0, 'B cannot postpone A''s cards';
end $$;

-- ---- Full-length exams ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ declare s1 uuid; s2 uuid; begin
  insert into public.practice_sets (title) values ('FL1 Chem/Phys') returning id into s1;
  insert into public.practice_sets (title) values ('FL1 CARS') returning id into s2;
  insert into public.exams (title, sections, set_ids) values ('Full-length 1', '{cp,cars}', array[s1, s2]);
  assert (select count(*) from public.exams) = 1, 'A sees own exam';
  begin
    insert into public.exams (title, sections, set_ids) values ('bad', '{cp,xx}', array[s1, s2]);
    raise exception 'expected section check';
  exception when check_violation then null;
  end;
  begin
    insert into public.exams (title, sections, set_ids) values ('bad', '{cp,cars}', array[s1]);
    raise exception 'expected one set per section';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare a_set uuid; n int; begin
  assert (select count(*) from public.exams) = 0, 'B cannot read A''s exams';
  update public.exams set status = 'done';
  get diagnostics n = row_count;
  assert n = 0, 'B cannot change A''s exams';
  reset role;
  select id into a_set from public.practice_sets where title = 'FL1 CARS';
  set role authenticated;
  begin
    insert into public.exams (title, sections, set_ids) values ('sneaky', '{cars}', array[a_set]);
    raise exception 'expected ownership error';
  exception when raise_exception then
    if sqlerrm not like '%does not belong%' then raise; end if;
  end;
end $$;

-- ---- Goals and milestones ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ begin
  insert into public.milestones (title, kind, due_date, target_score) values ('Score 510 on FL3', 'score', '2027-02-01', 510);
  assert (select count(*) from public.milestones) = 1, 'A sees own milestone';
  begin
    insert into public.milestones (title, kind, due_date, target_score) values ('bad', 'score', '2027-02-01', 600);
    raise exception 'expected score check';
  exception when check_violation then null;
  end;
  begin
    insert into public.milestones (title, kind, due_date) values ('bad', 'party', '2027-02-01');
    raise exception 'expected kind check';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare n int; begin
  assert (select count(*) from public.milestones) = 0, 'B cannot read A''s milestones';
  update public.milestones set done_at = now();
  get diagnostics n = row_count;
  assert n = 0, 'B cannot change A''s milestones';
  begin
    insert into public.milestones (user_id, title, due_date) values ('11111111-1111-1111-1111-111111111111', 'sneaky', '2027-01-01');
    raise exception 'expected RLS error';
  exception when insufficient_privilege then null;
  end;
end $$;

-- ---- Daily check-ins (reflections) ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ begin
  insert into public.reflections (day, mood, learned) values ('2027-01-05', 4, 'Glycolysis steps');
  insert into public.reflections (day, mood, confused) values ('2027-01-05', 2, 'x')
    on conflict (user_id, day) do update set mood = excluded.mood, confused = excluded.confused;
  assert (select count(*) from public.reflections) = 1, 'one check-in per day';
  assert (select mood from public.reflections) = 2, 'upsert updates the day';
  begin
    insert into public.reflections (day, mood) values ('2027-01-06', 9);
    raise exception 'expected mood check';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare n int; begin
  assert (select count(*) from public.reflections) = 0, 'B cannot read A''s check-ins';
  update public.reflections set mood = 1;
  get diagnostics n = row_count;
  assert n = 0, 'B cannot change A''s check-ins';
  insert into public.reflections (day, mood) values ('2027-01-05', 3);
  assert (select count(*) from public.reflections) = 1, 'B has their own check-in for the same day';
  begin
    insert into public.reflections (user_id, day) values ('11111111-1111-1111-1111-111111111111', '2027-01-07');
    raise exception 'expected RLS error';
  exception when insufficient_privilege then null;
  end;
end $$;

-- ---- Score log ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ begin
  insert into public.score_logs (taken_on, exam_name, chem_phys, cars, bio_biochem, psych_soc, total) values ('2027-01-10', 'AAMC Full-Length 1', 126, 125, 127, 128, 506);
  assert (select count(*) from public.score_logs) = 1, 'A logs a score';
  begin
    insert into public.score_logs (taken_on, exam_name, total) values ('2027-01-11', 'x', 600);
    raise exception 'expected total check';
  exception when check_violation then null;
  end;
  begin
    insert into public.score_logs (taken_on, exam_name, cars, total) values ('2027-01-11', 'x', 117, 500);
    raise exception 'expected section check';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare n int; begin
  assert (select count(*) from public.score_logs) = 0, 'B cannot read A''s scores';
  update public.score_logs set total = 528;
  get diagnostics n = row_count;
  assert n = 0, 'B cannot change A''s scores';
  begin
    insert into public.score_logs (user_id, taken_on, exam_name, total) values ('11111111-1111-1111-1111-111111111111', '2027-01-07', 'x', 500);
    raise exception 'expected RLS error';
  exception when insufficient_privilege then null;
  end;
end $$;

-- ---- Full-length debrief ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ declare log_id uuid; begin
  select id into log_id from public.score_logs limit 1;
  insert into public.debrief_items (score_log_id, section, kind, pick_reason, why) values (log_id, 'bb', 'content', 'sounded_right', 'Forgot Km');
  assert (select count(*) from public.debrief_items) = 1, 'A sorts a miss';
  begin
    insert into public.debrief_items (score_log_id, section, kind) values (log_id, 'bb', 'bad_luck');
    raise exception 'expected kind check';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare n int; begin
  assert (select count(*) from public.debrief_items) = 0, 'B cannot read A''s debrief';
  update public.debrief_items set fixed = true;
  get diagnostics n = row_count;
  assert n = 0, 'B cannot change A''s debrief';
end $$;
-- B cannot hang an item on A's score log
do $$ declare a_log uuid; begin
  reset role;
  select id into a_log from public.score_logs limit 1;
  set role authenticated;
  begin
    insert into public.debrief_items (score_log_id, section, kind) values (a_log, 'cp', 'timing');
    raise exception 'expected RLS error';
  exception when insufficient_privilege then null;
  end;
end $$;

-- ---- Book reader marks ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ declare res uuid; begin
  select id into res from public.resources limit 1;
  insert into public.book_marks (resource_id, page, kind, color, data, quote) values (res, 12, 'highlight', 'tint-2', '{"rects": [[0.1, 0.2, 0.5, 0.02]]}', 'Km is the substrate concentration');
  assert (select count(*) from public.book_marks) = 1, 'A highlights a page';
  begin
    insert into public.book_marks (resource_id, page, kind) values (res, 12, 'sticker');
    raise exception 'expected kind check';
  exception when check_violation then null;
  end;
  begin
    insert into public.book_marks (resource_id, page, kind) values (res, 0, 'note');
    raise exception 'expected page check';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare n int; begin
  assert (select count(*) from public.book_marks) = 0, 'B cannot read A''s marks';
  update public.book_marks set note = 'x';
  get diagnostics n = row_count;
  assert n = 0, 'B cannot change A''s marks';
end $$;
-- B cannot mark A's book
do $$ declare a_res uuid; begin
  reset role;
  select id into a_res from public.resources where user_id = '11111111-1111-1111-1111-111111111111' limit 1;
  set role authenticated;
  begin
    insert into public.book_marks (resource_id, page, kind) values (a_res, 1, 'note');
    raise exception 'expected RLS error';
  exception when insufficient_privilege then null;
  end;
end $$;

-- ---- Phone notifications ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ begin
  insert into public.push_subscriptions (endpoint, p256dh, auth, device) values ('https://push.example/a1', 'key', 'secret', 'iPhone');
  assert (select count(*) from public.push_subscriptions) = 1, 'A turns on notifications';
  begin
    insert into public.push_subscriptions (endpoint, p256dh, auth) values ('http://insecure.example/x', 'k', 's');
    raise exception 'expected endpoint check';
  exception when check_violation then null;
  end;
  begin
    insert into public.push_subscriptions (endpoint, p256dh, auth, morning_hour) values ('https://push.example/a2', 'k', 's', 24);
    raise exception 'expected hour check';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare n int; begin
  assert (select count(*) from public.push_subscriptions) = 0, 'B cannot see A''s devices';
  update public.push_subscriptions set morning = false;
  get diagnostics n = row_count;
  assert n = 0, 'B cannot change A''s notifications';
  begin
    insert into public.push_subscriptions (user_id, endpoint, p256dh, auth) values ('11111111-1111-1111-1111-111111111111', 'https://push.example/b', 'k', 's');
    raise exception 'expected RLS error';
  exception when insufficient_privilege then null;
  end;
end $$;

-- ---- Video library ----
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ begin
  insert into public.videos (youtube_id, title, channel, category_codes, tag_source) values ('dQw4w9WgXcQ', 'Glycolysis in 10 minutes', 'Some channel', '{1D}', 'ai');
  assert (select count(*) from public.videos) = 1, 'A adds a video';
  begin
    insert into public.videos (youtube_id, title) values ('dQw4w9WgXcQ', 'Same video again');
    raise exception 'expected unique video';
  exception when unique_violation then null;
  end;
  begin
    insert into public.videos (youtube_id, title) values ('not-an-id', 'Bad id');
    raise exception 'expected youtube id check';
  exception when check_violation then null;
  end;
  begin
    insert into public.videos (youtube_id, title, thumbnail_url) values ('abcdefghijk', 'Bad thumb', 'javascript:alert(1)');
    raise exception 'expected thumbnail check';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare n int; a_topic uuid; begin
  assert (select count(*) from public.videos) = 0, 'B cannot see A''s videos';
  update public.videos set watched_at = now();
  get diagnostics n = row_count;
  assert n = 0, 'B cannot change A''s videos';
  begin
    insert into public.videos (user_id, youtube_id, title) values ('11111111-1111-1111-1111-111111111111', 'abcdefghijk', 'x');
    raise exception 'expected RLS error';
  exception when insufficient_privilege then null;
  end;
  -- B cannot link a video to A's topic.
  reset role;
  select id into a_topic from public.topics where user_id = '11111111-1111-1111-1111-111111111111' limit 1;
  set role authenticated;
  begin
    insert into public.videos (youtube_id, title, topic_id) values ('abcdefghijk', 'x', a_topic);
    raise exception 'expected RLS error on topic';
  exception when insufficient_privilege then null;
  end;
end $$;

-- ---- Video notes (on A's video) ----
reset role;
set role authenticated;
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ declare n int; begin
  update public.videos set notes = '{"summary":["x"]}', notes_model = 'm', notes_from = 'video', notes_at = now() where youtube_id = 'dQw4w9WgXcQ';
  get diagnostics n = row_count;
  assert n = 1, 'A saves notes on their video';
  begin
    update public.videos set notes_from = 'guess' where youtube_id = 'dQw4w9WgXcQ';
    raise exception 'expected check error on notes_from';
  exception when check_violation then null;
  end;
  begin
    update public.videos set notes = '["not an object"]' where youtube_id = 'dQw4w9WgXcQ';
    raise exception 'expected check error on notes';
  exception when check_violation then null;
  end;
end $$;

-- ---- The notify function (service role) can read what reminders need ----
reset role;
set role service_role;
do $$ begin
  perform count(*) from public.push_subscriptions;
  perform count(*) from public.study_tasks;
  perform count(*) from public.flashcards;
  perform count(*) from public.practice_questions;
  perform count(*) from public.study_sessions;
  perform count(*) from public.reflections;
  perform count(*) from public.profiles;
  update public.push_subscriptions set last_morning_on = last_morning_on;
end $$;
reset role;
set role authenticated;

-- ---- Study buddy links: numbers only, through buddy_progress() ----
reset role;
set role authenticated;
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ begin
  insert into public.buddy_links (label) values ('Sam');
  assert (select count(*) from public.buddy_links) = 1, 'A makes a buddy link';
  begin
    insert into public.buddy_links (user_id) values ('22222222-2222-2222-2222-222222222222');
    raise exception 'expected RLS error on buddy link for B';
  exception when insufficient_privilege then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ begin
  assert (select count(*) from public.buddy_links) = 0, 'B cannot see A''s buddy links';
end $$;
reset role;
create temporary table buddy_token as select token from public.buddy_links limit 1;
grant select on buddy_token to anon;
set role anon;
do $$ declare t text; p jsonb; begin
  select token into t from buddy_token;
  p := public.buddy_progress(t);
  assert p is not null, 'anon reads progress with a good token';
  assert p->>'label' = 'Sam', 'progress shows the label';
  assert (p->'week') ? 'minutes' and jsonb_array_length(p->'daily_minutes') = 7, 'progress has the week numbers';
  assert not (p ? 'display_name') and not (p ? 'email'), 'no names or emails';
  assert jsonb_typeof(p->'plan') = 'array', 'progress has the plan titles';
  assert not exists (select 1 from jsonb_array_elements(p->'plan') e where e ? 'notes' or e ? 'resource_note'), 'plan has titles only';
  assert public.buddy_progress(repeat('0', 64)) is null, 'unknown token gives nothing';
  assert public.buddy_progress('drop table x') is null, 'bad token gives nothing';
  begin
    perform count(*) from public.buddy_links;
    raise exception 'expected permission denied for anon on buddy_links';
  exception when insufficient_privilege then null;
  end;
end $$;
-- Buddy nudges: off by default, then allowed, rate-limited, private.
do $$ declare t text; begin
  select token into t from buddy_token;
  assert public.buddy_send(t, 'Jo', 'Go study!') = 'off', 'messages are off until allowed';
  assert (public.buddy_progress(t)->>'messages_on')::boolean = false, 'progress says messages are off';
end $$;
reset role;
update public.buddy_links set allow_messages = true;
set role anon;
do $$ declare t text; i int; begin
  select token into t from buddy_token;
  assert public.buddy_send(t, 'Jo', '  You got this  ') = 'sent', 'a nudge is sent';
  assert public.buddy_send(t, null, '') = 'invalid', 'empty message refused';
  assert public.buddy_send(t, null, repeat('x', 281)) = 'invalid', 'long message refused';
  for i in 1..4 loop perform public.buddy_send(t, null, 'again'); end loop;
  assert public.buddy_send(t, null, 'one too many') = 'limit', 'rate limit per hour';
  assert public.buddy_send(repeat('0', 64), null, 'hi') = 'off', 'unknown link';
  begin
    perform count(*) from public.buddy_messages;
    raise exception 'expected permission denied for anon on buddy_messages';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
set role authenticated;
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ begin
  assert (select count(*) from public.buddy_messages) = 5, 'A reads their nudges';
  assert exists (select 1 from public.buddy_messages where body = 'You got this' and from_name = 'Jo'), 'message is trimmed';
  begin
    insert into public.buddy_messages (user_id, link_id, body) select user_id, id, 'self' from public.buddy_links limit 1;
    raise exception 'expected no direct inserts';
  exception when insufficient_privilege then null;
  end;
  update public.buddy_messages set read_at = now();
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ begin
  assert (select count(*) from public.buddy_messages) = 0, 'B cannot read A''s nudges';
end $$;
reset role;
update public.buddy_links set revoked_at = now();
set role anon;
do $$ declare t text; begin
  select token into t from buddy_token;
  assert public.buddy_progress(t) is null, 'a turned-off link shows nothing';
end $$;
reset role;
drop table buddy_token;

-- ---- Mnemonics ----
reset role;
set role authenticated;
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ declare t uuid; c uuid; begin
  select id into t from public.topics limit 1;
  select id into c from public.flashcards limit 1;
  insert into public.mnemonics (title, phrase, parts, category_codes, topic_id, flashcard_id, source, library_key)
    values ('Anterior pituitary hormones', 'FLAT PEG', '[{"cue":"F","meaning":"FSH"}]', '{3A}', t, c, 'library', 'flat-peg');
  assert (select count(*) from public.mnemonics) = 1, 'A saves a mnemonic';
  begin
    insert into public.mnemonics (title, phrase, source, library_key) values ('Again', 'FLAT PEG', 'library', 'flat-peg');
    raise exception 'expected one copy per library mnemonic';
  exception when unique_violation then null;
  end;
  begin
    insert into public.mnemonics (title, phrase, parts) values ('x', 'y', '{"cue":"x"}');
    raise exception 'expected parts to be a list';
  exception when check_violation then null;
  end;
  begin
    insert into public.mnemonics (title, phrase, status) values ('x', 'y', 'mastered');
    raise exception 'expected status check';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare n int; a_topic uuid; a_card uuid; begin
  assert (select count(*) from public.mnemonics) = 0, 'B cannot see A''s mnemonics';
  update public.mnemonics set status = 'known';
  get diagnostics n = row_count;
  assert n = 0, 'B cannot change A''s mnemonics';
  delete from public.mnemonics;
  get diagnostics n = row_count;
  assert n = 0, 'B cannot delete A''s mnemonics';
  begin
    insert into public.mnemonics (user_id, title, phrase) values ('11111111-1111-1111-1111-111111111111', 'x', 'y');
    raise exception 'expected RLS error';
  exception when insufficient_privilege then null;
  end;
  reset role;
  select id into a_topic from public.topics where user_id = '11111111-1111-1111-1111-111111111111' limit 1;
  select id into a_card from public.flashcards where user_id = '11111111-1111-1111-1111-111111111111' limit 1;
  set role authenticated;
  begin
    insert into public.mnemonics (title, phrase, topic_id) values ('x', 'y', a_topic);
    raise exception 'expected RLS error on topic';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.mnemonics (title, phrase, flashcard_id) values ('x', 'y', a_card);
    raise exception 'expected RLS error on flashcard';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
do $$ begin
  assert (select count(*) from public.mnemonics where topic_id is not null and flashcard_id is not null) = 1, 'A''s mnemonic keeps its links';
end $$;

-- ---- AAMC Content Map: topics linked to outline subtopics ----
set role authenticated;
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ begin
  insert into public.topics (name, outline_code, study_status, covered_items, attachments)
    values ('Amino Acids', '1A.1', 'learning', '{0,2}', '[{"kind":"deck","ref":"Biochem","label":"Biochem"}]');
  update public.topics set study_status = 'review', review_due = current_date + 3 where outline_code = '1A.1';
  assert (select study_status from public.topics where outline_code = '1A.1') = 'review', 'A updates the status';
  begin
    insert into public.topics (name, outline_code) values ('Amino Acids again', '1A.1');
    raise exception 'expected one topic per outline subtopic';
  exception when unique_violation then null;
  end;
  begin
    insert into public.topics (name, study_status) values ('Bad status', 'done');
    raise exception 'expected bad status to be refused';
  exception when check_violation then null;
  end;
  begin
    insert into public.topics (name, outline_code) values ('Bad code', '1A');
    raise exception 'expected bad outline code to be refused';
  exception when check_violation then null;
  end;
  begin
    insert into public.topics (name, attachments) values ('Bad attachments', '{"kind":"video"}');
    raise exception 'expected attachments to be a list';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ begin
  assert not exists (select 1 from public.topics where outline_code = '1A.1'), 'B cannot see A''s map progress';
  insert into public.topics (name, outline_code) values ('Amino Acids', '1A.1');
  assert (select count(*) from public.topics where outline_code = '1A.1') = 1, 'B has their own 1A.1';
  update public.topics set study_status = 'practicing' where user_id = '11111111-1111-1111-1111-111111111111';
end $$;
reset role;
do $$ begin
  assert (select study_status from public.topics where user_id = '11111111-1111-1111-1111-111111111111' and outline_code = '1A.1') = 'review', 'B cannot change A''s status';
  delete from public.topics where user_id = '22222222-2222-2222-2222-222222222222' and outline_code = '1A.1';
end $$;

-- ---- Mistake to mastery ----
set role authenticated;
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ declare mid uuid; begin
  insert into public.mistakes (mistake_type, description) values ('conceptual', 'Ladder test') returning id into mid;
  update public.mistakes set mastery_step = 2, mastery_log = '[{"at":"2026-12-14T00:00:00Z","step":1,"ok":true}]' where id = mid;
  assert (select mastery_step from public.mistakes where id = mid) = 2, 'A moves a mistake up the ladder';
  begin
    update public.mistakes set mastery_step = 4 where id = mid;
    raise exception 'expected the step range check';
  exception when check_violation then null;
  end;
  begin
    update public.mistakes set mastery_log = '{}' where id = mid;
    raise exception 'expected mastery_log to be a list';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare n int; begin
  update public.mistakes set mastery_step = 3 where description = 'Ladder test';
  get diagnostics n = row_count;
  assert n = 0, 'B cannot move A''s mistakes';
end $$;
reset role;

-- ---- Question training log ----
reset role;
set role authenticated;
do $$ begin perform set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false); end $$;
do $$ declare a uuid; begin
  select id into a from public.question_attempts limit 1;
  insert into public.question_training (kind, attempt_id, question_ref, data) values ('predict', a, 'q1', '{"prediction":"competitive"}');
  assert (select count(*) from public.question_training) = 1, 'A saves a training step';
  insert into public.question_training (kind, attempt_id, question_ref, data) values ('answer_change', a, 'q1', '{"first":0,"final":1,"answer":0}');
  assert (select count(*) from public.question_training where kind = 'answer_change') = 1, 'A saves an answer change';
  delete from public.question_training where kind = 'answer_change';
  insert into public.question_training (kind, question_ref, data) values ('evidence', 'q1', '{"evidence":["line"]}'), ('author_chair', 'ac1', '{}'), ('cars_trap', 't1', '{}'), ('reading', 'set1', '{}');
  assert (select count(*) from public.question_training where kind in ('evidence', 'author_chair', 'cars_trap', 'reading')) = 4, 'A saves the CARS training kinds';
  delete from public.question_training where kind in ('evidence', 'author_chair', 'cars_trap', 'reading');
  begin
    insert into public.question_training (kind, data) values ('nope', '{}');
    raise exception 'expected check violation for kind';
  exception when check_violation then null;
  end;
  begin
    insert into public.question_training (kind, data) values ('predict', '[]');
    raise exception 'expected check violation for non-object data';
  exception when check_violation then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ declare n int; a uuid; begin
  assert (select count(*) from public.question_training) = 0, 'B cannot see A''s training log';
  delete from public.question_training;
  get diagnostics n = row_count;
  assert n = 0, 'B cannot delete A''s training log';
  begin
    insert into public.question_training (user_id, kind) values ('11111111-1111-1111-1111-111111111111', 'predict');
    raise exception 'expected RLS violation for foreign user_id';
  exception when insufficient_privilege then null;
  end;
  reset role;
  select id into a from public.question_attempts where user_id = '11111111-1111-1111-1111-111111111111' limit 1;
  set role authenticated;
  begin
    insert into public.question_training (kind, attempt_id) values ('predict', a);
    raise exception 'expected RLS violation for someone else''s attempt';
  exception when insufficient_privilege then null;
  end;
end $$;

-- ---- anonymous visitors cannot reach the tables at all ----
reset role;
set role anon;
do $$ begin perform set_config('request.jwt.claim.sub', '', false); end $$;
do $$ begin
  begin
    perform count(*) from public.study_tasks;
    raise exception 'expected permission denied for anon';
  exception when insufficient_privilege then null;
  end;
  begin
    perform count(*) from public.mnemonics;
    raise exception 'expected permission denied for anon on mnemonics';
  exception when insufficient_privilege then null;
  end;
  begin
    perform count(*) from public.question_training;
    raise exception 'expected permission denied for anon on question_training';
  exception when insufficient_privilege then null;
  end;
  begin
    perform count(*) from public.search_pages('[]'::jsonb, 'x', 1);
    raise exception 'expected permission denied for anon on search_pages';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

-- delete_my_account(): needs a signed-in user and deletes only that user
set role authenticated;
do $$ begin perform set_config('request.jwt.claim.sub', '', false); end $$;
do $$ begin
  begin
    perform public.delete_my_account();
    assert false, 'delete_my_account must refuse without a user';
  exception when insufficient_privilege then null;
  end;
end $$;
do $$ begin perform set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false); end $$;
do $$ begin perform public.delete_my_account(); end $$;
reset role;
do $$ begin
  assert not exists (select 1 from auth.users where id = '22222222-2222-2222-2222-222222222222'), 'own account deleted';
  assert exists (select 1 from auth.users where id = '11111111-1111-1111-1111-111111111111'), 'other account kept';
end $$;
set role anon;
do $$ begin
  begin
    perform public.delete_my_account();
    assert false, 'anon must not run delete_my_account';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

-- Deleting a user cascades to their data
delete from auth.users where id = '11111111-1111-1111-1111-111111111111';
do $$ begin
  assert (select count(*) from public.study_tasks) = 0, 'tasks cascade on user delete';
  assert (select count(*) from public.study_sessions) = 0, 'sessions cascade on user delete';
  assert (select count(*) from public.topics) = 0, 'topics cascade on user delete';
  assert (select count(*) from public.notes) = 0, 'notes cascade on user delete';
  assert (select count(*) from public.question_attempts) = 0, 'attempts cascade on user delete';
  assert (select count(*) from public.mistakes) = 0, 'mistakes cascade on user delete';
  assert (select count(*) from public.resources) = 0, 'resources cascade on user delete';
  assert (select count(*) from public.resource_pages) = 0, 'pages cascade on user delete';
  assert (select count(*) from public.resource_sections) = 0, 'sections cascade on user delete';
  assert (select count(*) from public.practice_sets) = 0, 'practice sets cascade on user delete';
  assert (select count(*) from public.practice_questions) = 0, 'practice questions cascade on user delete';
  assert (select count(*) from public.bank_questions) = 0, 'bank questions cascade on user delete';
  assert (select count(*) from public.notebooks) = 0, 'notebooks cascade on user delete';
  assert (select count(*) from public.notebook_items) = 0, 'notebook items cascade on user delete';
  assert (select count(*) from public.canvas_notes) = 0, 'canvas notes cascade on user delete';
  assert (select count(*) from public.note_resources) = 0, 'note links cascade on user delete';
  assert (select count(*) from public.flashcards) = 0, 'flashcards cascade on user delete';
  assert (select count(*) from public.exams) = 0, 'exams cascade on user delete';
  assert (select count(*) from public.flashcard_reviews) = 0, 'flashcard reviews cascade on user delete';
  assert (select count(*) from public.flashcard_decks) = 0, 'flashcard decks cascade on user delete';
  assert (select count(*) from public.milestones) = 0, 'milestones cascade on user delete';
  assert (select count(*) from public.reflections) = 0, 'check-ins cascade on user delete';
  assert (select count(*) from public.score_logs) = 0, 'scores cascade on user delete';
  assert (select count(*) from public.debrief_items) = 0, 'debrief cascades on user delete';
  assert (select count(*) from public.book_marks) = 0, 'book marks cascade on user delete';
  assert (select count(*) from public.push_subscriptions) = 0, 'notification devices cascade on user delete';
  assert (select count(*) from public.videos) = 0, 'videos cascade on user delete';
  assert (select count(*) from public.buddy_links) = 0, 'buddy links cascade on user delete';
  assert (select count(*) from public.buddy_messages) = 0, 'buddy messages cascade on user delete';
  assert (select count(*) from public.mnemonics) = 0, 'mnemonics cascade on user delete';
  assert (select count(*) from public.question_training) = 0, 'training log cascades on user delete';
end $$;

\echo 'All RLS tests passed.'

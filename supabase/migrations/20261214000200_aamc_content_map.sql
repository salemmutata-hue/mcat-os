-- AAMC Content Map: link your own topics to the official outline's subtopics
-- and track a study workflow for each one.
--   outline_code   which outline subtopic this topic is, e.g. '1A.2' (null = a free topic)
--   study_status   Not Started / Learning / Practicing / Ready to Review
--   review_due     next spaced review (set when you mark it Ready to Review)
--   review_step    how many reviews done (spaces the next one further out)
--   covered_items  outline bullet points you have covered (their positions)
--   attachments    linked videos, textbook chapters and flashcard decks
-- Safe to re-run (Salem pastes this into the SQL editor).

alter table public.topics add column if not exists outline_code text;
alter table public.topics add column if not exists study_status text;
alter table public.topics add column if not exists review_due date;
alter table public.topics add column if not exists review_step smallint not null default 0;
alter table public.topics add column if not exists covered_items smallint[] not null default '{}';
alter table public.topics add column if not exists attachments jsonb not null default '[]'::jsonb;

alter table public.topics drop constraint if exists topics_outline_code_format;
alter table public.topics add constraint topics_outline_code_format
  check (outline_code is null or outline_code ~ '^[0-9]{1,2}[A-E]\.[0-9]{1,2}$');

alter table public.topics drop constraint if exists topics_study_status_valid;
alter table public.topics add constraint topics_study_status_valid
  check (study_status is null or study_status in ('not_started', 'learning', 'practicing', 'review'));

alter table public.topics drop constraint if exists topics_review_step_range;
alter table public.topics add constraint topics_review_step_range check (review_step between 0 and 20);

alter table public.topics drop constraint if exists topics_covered_items_size;
alter table public.topics add constraint topics_covered_items_size check (cardinality(covered_items) <= 200);

alter table public.topics drop constraint if exists topics_attachments_shape;
alter table public.topics add constraint topics_attachments_shape
  check (jsonb_typeof(attachments) = 'array' and jsonb_array_length(attachments) <= 30);

-- One topic per outline subtopic per person.
create unique index if not exists topics_user_outline_code_key
  on public.topics (user_id, outline_code) where outline_code is not null;

create index if not exists topics_user_review_due_idx
  on public.topics (user_id, review_due) where review_due is not null;

grant select, insert, update, delete on public.topics to authenticated;

-- CARS training: Evidence mode, Author's chair, CARS trap training and reading
-- performance. Adds four kinds to question_training (one row per question or
-- passage; the details live in `data`, validated by the app):
--   'evidence'     lines you marked as evidence before answering, your answer and the key
--   'author_chair' your pick for how an author would respond to a new scenario
--   'cars_trap'    your call on a CARS answer choice (which trap, or valid)
--   'reading'      reading behaviour on one passage (time, revisits, highlights, answer times)
-- Safe to re-run (Salem pastes this into the SQL editor).

alter table public.question_training drop constraint if exists question_training_kind_check;
alter table public.question_training add constraint question_training_kind_check
  check (kind in ('predict', 'distractor', 'blind_review', 'reverse', 'answer_change', 'evidence', 'author_chair', 'cars_trap', 'reading'));

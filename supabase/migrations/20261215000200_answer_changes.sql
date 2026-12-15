-- Point Recovery Center: answer changes in timed tests.
-- Adds the kind 'answer_change' to question_training: one row per question whose
-- answer you changed during a timed test or exam, with your first and final
-- choice and the key in `data`, so right→wrong and wrong→right can be counted
-- exactly. Safe to re-run (Salem pastes this into the SQL editor).

alter table public.question_training drop constraint if exists question_training_kind_check;
alter table public.question_training add constraint question_training_kind_check
  check (kind in ('predict', 'distractor', 'blind_review', 'reverse', 'answer_change'));

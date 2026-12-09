-- Notebook games ("activity": match, put in order, sort) are saved as
-- notebook items like study guides and mind maps. This widens the allowed
-- kinds. Safe to re-run (Salem pastes this into the SQL editor).

alter table public.notebook_items drop constraint if exists notebook_items_kind_check;
alter table public.notebook_items add constraint notebook_items_kind_check
  check (kind in ('question', 'answer', 'explain', 'study_guide', 'mind_map', 'audio_script', 'activity'));

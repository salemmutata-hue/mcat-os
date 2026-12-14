-- Mistake to mastery: each mistake climbs a ladder until you have proven it.
--   mastery_step  0 logged · 1 fixed (you wrote the rule) · 2 redone right ·
--                 3 retested right a week later (mastered)
--   mastery_log   what happened at each check: [{ "at": timestamptz, "step": n, "ok": bool }]
-- review_on (already there) holds when the next check is due.
-- Safe to re-run (Salem pastes this into the SQL editor).

alter table public.mistakes add column if not exists mastery_step smallint not null default 0;
alter table public.mistakes add column if not exists mastery_log jsonb not null default '[]'::jsonb;

alter table public.mistakes drop constraint if exists mistakes_mastery_step_range;
alter table public.mistakes add constraint mistakes_mastery_step_range check (mastery_step between 0 and 3);

alter table public.mistakes drop constraint if exists mistakes_mastery_log_shape;
alter table public.mistakes add constraint mistakes_mastery_log_shape
  check (jsonb_typeof(mastery_log) = 'array' and jsonb_array_length(mastery_log) <= 100);

grant select, insert, update, delete on public.mistakes to authenticated;

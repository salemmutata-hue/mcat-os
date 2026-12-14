-- Video notes: AI study notes made from a lecture video in the video library
-- (summary, key points with timestamps, terms, a short quiz). Stored on the
-- video row so they are made once and replays are free. Safe to re-run.

alter table public.videos add column if not exists notes jsonb;
alter table public.videos add column if not exists notes_model text;
alter table public.videos add column if not exists notes_at timestamptz;
-- 'video' = Gemini watched the video; 'transcript' = made from a pasted transcript.
alter table public.videos add column if not exists notes_from text;

alter table public.videos drop constraint if exists videos_notes_size;
alter table public.videos add constraint videos_notes_size check (notes is null or (jsonb_typeof(notes) = 'object' and pg_column_size(notes) <= 200000));
alter table public.videos drop constraint if exists videos_notes_model_len;
alter table public.videos add constraint videos_notes_model_len check (notes_model is null or char_length(notes_model) <= 100);
alter table public.videos drop constraint if exists videos_notes_from_kind;
alter table public.videos add constraint videos_notes_from_kind check (notes_from is null or notes_from in ('video', 'transcript'));

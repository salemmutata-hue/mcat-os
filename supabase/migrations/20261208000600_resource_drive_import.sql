-- Resource Library, step 2: resources imported from Google Drive.
-- Adds where a resource came from, its Drive file id (so re-syncing doesn't
-- create duplicates), its folder path, file type and a subject tag.
-- Written to be safe to re-run in the Supabase SQL editor.

alter table public.resources add column if not exists source text not null default 'manual';
alter table public.resources add column if not exists external_id text;
alter table public.resources add column if not exists folder_path text;
alter table public.resources add column if not exists mime_type text;
alter table public.resources add column if not exists subject text;

alter table public.resources drop constraint if exists resources_source_check;
alter table public.resources add constraint resources_source_check check (source in ('manual', 'google_drive'));
alter table public.resources drop constraint if exists resources_external_id_length;
alter table public.resources add constraint resources_external_id_length check (char_length(external_id) <= 200);
alter table public.resources drop constraint if exists resources_folder_path_length;
alter table public.resources add constraint resources_folder_path_length check (char_length(folder_path) <= 1000);
alter table public.resources drop constraint if exists resources_mime_type_length;
alter table public.resources add constraint resources_mime_type_length check (char_length(mime_type) <= 200);
alter table public.resources drop constraint if exists resources_subject_check;
alter table public.resources add constraint resources_subject_check check (subject in (
  'gen_chem', 'orgo', 'physics', 'biology', 'biochem', 'psychology', 'sociology', 'cars', 'math', 'research', 'general'));

-- One row per Drive file per user.
create unique index if not exists resources_user_source_external_idx
  on public.resources (user_id, source, external_id) where external_id is not null;

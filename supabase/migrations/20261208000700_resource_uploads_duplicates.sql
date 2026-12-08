-- Resource Library, step 3: files uploaded from the computer (private
-- Supabase Storage bucket) and fingerprints for finding duplicates.
-- Written to be safe to re-run in the Supabase SQL editor.

-- Uploaded files have no web link; they live in Storage instead.
alter table public.resources alter column url drop not null;
alter table public.resources add column if not exists storage_path text;
alter table public.resources add column if not exists size_bytes bigint;
alter table public.resources add column if not exists checksum text;  -- 'md5:<hex>' (Drive) or 'sha256:<hex>' (upload)

alter table public.resources drop constraint if exists resources_source_check;
alter table public.resources add constraint resources_source_check check (source in ('manual', 'google_drive', 'upload'));
alter table public.resources drop constraint if exists resources_location_check;
alter table public.resources add constraint resources_location_check check (
  (url is not null or storage_path is not null) and ((source = 'upload') = (storage_path is not null)));
alter table public.resources drop constraint if exists resources_storage_path_check;
alter table public.resources add constraint resources_storage_path_check check (char_length(storage_path) <= 1000);
alter table public.resources drop constraint if exists resources_size_check;
alter table public.resources add constraint resources_size_check check (size_bytes >= 0);
alter table public.resources drop constraint if exists resources_checksum_check;
alter table public.resources add constraint resources_checksum_check check (checksum ~ '^(md5|sha256):[0-9a-f]{32,64}$');

create index if not exists resources_checksum_idx on public.resources (user_id, checksum) where checksum is not null;

-- Private bucket: files are only reachable through short-lived signed links.
-- 50 MB per file is the Supabase free-plan maximum.
insert into storage.buckets (id, name, public, file_size_limit)
values ('resources', 'resources', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;

-- Each user may only touch files under a folder named with their own user id.
drop policy if exists "mcat resources: read own files"   on storage.objects;
drop policy if exists "mcat resources: upload own files" on storage.objects;
drop policy if exists "mcat resources: update own files" on storage.objects;
drop policy if exists "mcat resources: delete own files" on storage.objects;
create policy "mcat resources: read own files" on storage.objects for select to authenticated
  using (bucket_id = 'resources' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "mcat resources: upload own files" on storage.objects for insert to authenticated
  with check (bucket_id = 'resources' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "mcat resources: update own files" on storage.objects for update to authenticated
  using (bucket_id = 'resources' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'resources' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "mcat resources: delete own files" on storage.objects for delete to authenticated
  using (bucket_id = 'resources' and (storage.foldername(name))[1] = (select auth.uid())::text);

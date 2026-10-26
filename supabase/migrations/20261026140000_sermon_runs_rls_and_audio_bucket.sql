-- Owner-scoped access to sermon runs and their audio.
--
-- Two gaps this closes:
--
--   1. `public.sermon_runs` was created without `enable row level security`, so
--      every user-scoped client read the whole table. The voice route now filters
--      by user_id as well, but application filters are not a boundary: any future
--      query that forgets one would expose another user's sermons. RLS is the
--      backstop.
--   2. The `sermon-audio` storage bucket was public, so a generated sermon could
--      be redistributed by anyone holding the URL, forever. The bucket becomes
--      private and object access is scoped to the owner's id, which is the first
--      segment of the object path: `{auth.uid()}/sermons/{runId}/{hash}.mp3`.
--
-- Re-runnable: every statement is guarded.

-- ---------------------------------------------------------------------------
-- sermon_runs
-- ---------------------------------------------------------------------------

alter table public.sermon_runs enable row level security;

drop policy if exists "Sermon runs: owner reads" on public.sermon_runs;
create policy "Sermon runs: owner reads"
  on public.sermon_runs for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Sermon runs: owner inserts" on public.sermon_runs;
create policy "Sermon runs: owner inserts"
  on public.sermon_runs for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Sermon runs: owner updates" on public.sermon_runs;
create policy "Sermon runs: owner updates"
  on public.sermon_runs for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Sermon runs: owner deletes" on public.sermon_runs;
create policy "Sermon runs: owner deletes"
  on public.sermon_runs for delete to authenticated
  using (auth.uid() = user_id);

-- `sermon/generate` inserts with the service role, which bypasses RLS, so it
-- keeps working. `sermons/recent` and the voice route use the user client and
-- therefore need the read policy above.

-- ---------------------------------------------------------------------------
-- Storage: sermon audio is private
-- ---------------------------------------------------------------------------

update storage.buckets
   set public = false
 where id = 'sermon-audio';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sermon-audio', 'sermon-audio', false, 52428800, array['audio/mpeg'])
on conflict (id) do update
   set public = false,
       file_size_limit = excluded.file_size_limit,
       allowed_mime_types = excluded.allowed_mime_types;

-- The routes mint signed URLs with the service role today, so these policies are
-- not on the current hot path. They exist so that moving storage access to the
-- user-scoped client is safe rather than an instant cross-user read.
drop policy if exists "Sermon audio: owner reads" on storage.objects;
create policy "Sermon audio: owner reads"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'sermon-audio'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Sermon audio: owner writes" on storage.objects;
create policy "Sermon audio: owner writes"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'sermon-audio'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Sermon audio: owner deletes" on storage.objects;
create policy "Sermon audio: owner deletes"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'sermon-audio'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

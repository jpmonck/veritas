-- 20261027120000_voice_capture.sql
--
-- Private voice capture.
--
-- WHAT THIS STORES
--   One row per recording or uploaded file: the private storage path, the
--   size/type/duration the client declared, the user's own phonetic notation,
--   the user's own gloss, and an optional link to one of their personal lexicon
--   entries. The audio bytes live in the private `voice-captures` bucket; this
--   table holds no bytes.
--
-- WHAT THIS DELIBERATELY CANNOT STORE
--   A transcript, a translation, or any other machine interpretation of the
--   audio. There is no column for one, and `phonetic_origin` is constrained to
--   'manual' so the notation column cannot be filled by a model even if an
--   application flag is later flipped by mistake. Adding a machine hint is a
--   product decision that requires a new migration and a new CHECK value, with
--   an explicit review; it is not something a route can opt into.
--
-- OWNERSHIP
--   `user_id` is `auth.users(id)`, every policy is `auth.uid() = user_id`, and
--   the object path is `{user_id}/{capture_id}/source.{ext}` in a PRIVATE bucket
--   whose object policies scope on the first path segment. A capture row cannot
--   point at an object outside its owner's prefix: `voice_captures_path_owner_check`
--   enforces the shape, and the API re-checks it before minting a URL.
--
--   `voice_captures_id_user_key` (unique (id, user_id)) exists so future child
--   tables can carry a composite FK `(capture_id, user_id)` and make a
--   cross-user child row impossible even if an application check is missed.
--
--   The personal-lexicon link is a plain FK on `id` (the core table has no
--   `(id, user_id)` unique constraint and this migration may not change it), so
--   a trigger plus the RLS WITH CHECK enforce that the linked entry has the same
--   owner. The FK does not reference a core lexicon table.
--
-- TRANSACTIONAL AND RE-RUNNABLE
--   The whole file is one transaction. If any statement or the verification
--   block at the end raises, nothing is committed - including the table, the
--   bucket and the policies. Re-running after a successful apply is a no-op:
--   `if not exists`, `drop policy if exists`, `create or replace function` and
--   the guarded bucket insert are all idempotent.
--
--   The dependency is `public.personal_lexicon_entries` from
--   20261026120000_personal_lexicon.sql. This file fails loudly rather than
--   silently creating a capture table whose lexicon link cannot exist.

begin;

-- ---------------------------------------------------------------------------
-- 0. Dependency: the optional personal-lexicon link.
-- ---------------------------------------------------------------------------
do $$
begin
  if to_regclass('public.personal_lexicon_entries') is null then
    raise exception using
      message = 'public.personal_lexicon_entries does not exist',
      detail  = 'Apply supabase/migrations/20261026120000_personal_lexicon.sql first; voice captures link to it.',
      errcode = '42P01';
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- 1. The capture row.
-- ---------------------------------------------------------------------------
create table if not exists public.voice_captures (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,

  -- The user's own label. Never generated from the audio.
  title text not null default 'Untitled capture',
  -- live = MediaRecorder in the browser; upload = a file the user chose.
  capture_kind text not null default 'upload',

  -- Storage identity. The path is written only by the API, from ids the server
  -- already holds, and the CHECK below pins it to this row's owner and id.
  audio_bucket text not null default 'voice-captures',
  audio_object_path text not null,
  audio_mime text not null,
  audio_bytes bigint not null,
  duration_ms integer not null,
  -- 'client' is the only value: no server-side probe exists in this slice, so
  -- the UI must not present the duration as measured by Veritas.
  duration_source text not null default 'client',
  -- pending = reserved, nothing verified in Storage yet; present = finalize
  -- confirmed the object; missing = the object was removed and the notation
  -- survives without it.
  audio_status text not null default 'pending',
  recorded_at timestamptz,
  finalized_at timestamptz,

  -- The user's own phonetic notation. `phonetic_text` is what they typed;
  -- `phonetic_normalized` and the arrays are a canonical rendering for display.
  phonetic_text text not null default '',
  phonetic_normalized text not null default '',
  phonetic_syllables text[] not null default '{}',
  phonetic_stress smallint[] not null default '{}',
  phonetic_origin text not null default 'manual',

  -- The user's own gloss/notes. This is the only layer that carries meaning.
  annotation text not null default '',
  annotated_at timestamptz,

  -- Optional: the sound may be captured before the user decides what it means.
  personal_lexicon_entry_id uuid,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint voice_captures_id_user_key unique (id, user_id),
  constraint voice_captures_object_path_key unique (audio_bucket, audio_object_path),
  constraint voice_captures_title_check check (char_length(btrim(title)) between 1 and 200),
  constraint voice_captures_kind_check check (capture_kind in ('upload', 'live')),
  constraint voice_captures_bucket_check check (audio_bucket = 'voice-captures'),
  constraint voice_captures_mime_check check (
    audio_mime in ('audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/x-m4a')
  ),
  -- One file, at most 25 MiB. Mirrors the bucket's file_size_limit and
  -- lib/services/voice-capture.ts (VOICE_CAPTURE_MAX_BYTES).
  constraint voice_captures_bytes_check check (audio_bytes between 1 and 26214400),
  -- Ten minutes. Mirrors VOICE_CAPTURE_MAX_DURATION_MS.
  constraint voice_captures_duration_check check (duration_ms between 1 and 600000),
  constraint voice_captures_duration_source_check check (duration_source = 'client'),
  constraint voice_captures_status_check check (audio_status in ('pending', 'present', 'missing')),
  constraint voice_captures_path_owner_check check (
    split_part(audio_object_path, '/', 1) = user_id::text
    and split_part(audio_object_path, '/', 2) = id::text
    and audio_object_path ~
      '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/source\.(webm|ogg|m4a|mp4|mp3|wav)$'
  ),
  constraint voice_captures_phonetic_origin_check check (phonetic_origin = 'manual'),
  constraint voice_captures_phonetic_text_check check (char_length(phonetic_text) <= 600),
  constraint voice_captures_phonetic_normalized_check check (char_length(phonetic_normalized) <= 600),
  constraint voice_captures_phonetic_syllables_check check (cardinality(phonetic_syllables) <= 40),
  constraint voice_captures_phonetic_stress_check check (cardinality(phonetic_stress) <= 40),
  constraint voice_captures_annotation_check check (char_length(annotation) <= 8000),
  constraint voice_captures_present_has_audio_check check (
    audio_status <> 'present' or (finalized_at is not null and audio_bytes > 0)
  ),
  constraint voice_captures_personal_entry_fk
    foreign key (personal_lexicon_entry_id)
    references public.personal_lexicon_entries (id)
    on delete set null
);

comment on table public.voice_captures is
  'Private voice captures: audio in the private voice-captures bucket, plus the user''s own phonetic notation and gloss. No transcript or translation column exists, by design.';

comment on column public.voice_captures.audio_object_path is
  'Storage path {user_id}/{capture_id}/source.{ext}. Enforced to match this row''s owner and id; re-checked before any signed URL is minted.';

comment on column public.voice_captures.phonetic_origin is
  'Always ''manual''. This is the schema-level guarantee that no machine transcription can be stored as the phonetic record. A hint layer would need a new migration and CHECK value.';

comment on column public.voice_captures.duration_source is
  'Always ''client'': the browser reported the duration. There is no ffprobe in this runtime, so the UI must not present it as measured by Veritas.';

comment on column public.voice_captures.annotation is
  'The user''s own gloss/notes. The only layer that carries meaning; never generated.';

comment on column public.voice_captures.personal_lexicon_entry_id is
  'Optional link to one of the same user''s personal lexicon entries. Nullable because a sound may be captured before the user decides what it means.';

-- ---------------------------------------------------------------------------
-- 2. Indexes.
-- ---------------------------------------------------------------------------
create index if not exists idx_voice_captures_user_created
  on public.voice_captures (user_id, created_at desc);

create index if not exists idx_voice_captures_user_entry
  on public.voice_captures (user_id, personal_lexicon_entry_id)
  where personal_lexicon_entry_id is not null;

-- Reserved-but-never-finalized rows are the ones an operator may want to sweep.
create index if not exists idx_voice_captures_pending
  on public.voice_captures (user_id, created_at)
  where audio_status = 'pending';

-- ---------------------------------------------------------------------------
-- 3. updated_at bookkeeping.
-- ---------------------------------------------------------------------------
create or replace function public.voice_captures_touch_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.voice_captures_touch_updated_at()
  from public, anon, authenticated;

drop trigger if exists voice_captures_touch_updated_at on public.voice_captures;
create trigger voice_captures_touch_updated_at
  before update on public.voice_captures
  for each row execute function public.voice_captures_touch_updated_at();

-- ---------------------------------------------------------------------------
-- 4. The personal-lexicon link must belong to the same user.
--
--    The FK above can only target personal_lexicon_entries(id) because that
--    table has no (id, user_id) unique constraint, and this migration is not
--    allowed to change it. Without this trigger a caller could point a capture
--    at another user's entry id: no text would leak (RLS still hides it), but
--    the row would claim a relationship that does not exist. SECURITY DEFINER
--    is required so the check works for service-role writes too, and it reads
--    only the owner column.
-- ---------------------------------------------------------------------------
create or replace function public.voice_captures_assert_entry_owner()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.personal_lexicon_entry_id is not null then
    if not exists (
      select 1
      from public.personal_lexicon_entries e
      where e.id = new.personal_lexicon_entry_id
        and e.user_id = new.user_id
    ) then
      raise exception using
        message = 'personal_lexicon_entry_id must belong to the same user as the capture',
        errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.voice_captures_assert_entry_owner()
  from public, anon, authenticated;

drop trigger if exists voice_captures_assert_entry_owner on public.voice_captures;
create trigger voice_captures_assert_entry_owner
  before insert or update of personal_lexicon_entry_id, user_id on public.voice_captures
  for each row execute function public.voice_captures_assert_entry_owner();

-- ---------------------------------------------------------------------------
-- 5. Row-level security: owner only, on every verb.
-- ---------------------------------------------------------------------------
alter table public.voice_captures enable row level security;

drop policy if exists "Voice captures: owner reads" on public.voice_captures;
create policy "Voice captures: owner reads"
  on public.voice_captures for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Voice captures: owner inserts" on public.voice_captures;
create policy "Voice captures: owner inserts"
  on public.voice_captures for insert to authenticated
  with check (
    auth.uid() = user_id
    and (
      personal_lexicon_entry_id is null
      or exists (
        select 1 from public.personal_lexicon_entries e
        where e.id = personal_lexicon_entry_id
          and e.user_id = auth.uid()
      )
    )
  );

drop policy if exists "Voice captures: owner updates" on public.voice_captures;
create policy "Voice captures: owner updates"
  on public.voice_captures for update to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and (
      personal_lexicon_entry_id is null
      or exists (
        select 1 from public.personal_lexicon_entries e
        where e.id = personal_lexicon_entry_id
          and e.user_id = auth.uid()
      )
    )
  );

drop policy if exists "Voice captures: owner deletes" on public.voice_captures;
create policy "Voice captures: owner deletes"
  on public.voice_captures for delete to authenticated
  using (auth.uid() = user_id);

revoke all on table public.voice_captures from anon;

-- ---------------------------------------------------------------------------
-- 6. Storage: a private bucket, owner-scoped per object.
--
--    `sermon-audio` is public and holds generated speech; it is deliberately
--    not reused. Object policies are not on the hot path today (the API mints
--    signed URLs with the service role after its own ownership check), but they
--    are what make a future move to the user-scoped storage client safe rather
--    than an instant cross-user read.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'voice-captures',
  'voice-captures',
  false,
  26214400,
  array['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/x-m4a']
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Voice capture audio: owner reads" on storage.objects;
create policy "Voice capture audio: owner reads"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'voice-captures'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Voice capture audio: owner uploads" on storage.objects;
create policy "Voice capture audio: owner uploads"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'voice-captures'
    and (storage.foldername(name))[1] = auth.uid()::text
    and (storage.foldername(name))[2] is not null
  );

drop policy if exists "Voice capture audio: owner deletes" on storage.objects;
create policy "Voice capture audio: owner deletes"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'voice-captures'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------------
-- 7. Verification. Everything above is one transaction, so raising here rolls
--    back the table, the bucket and every policy. It is run on every re-run,
--    and passes trivially when the objects are already correct.
-- ---------------------------------------------------------------------------
do $$
declare
  v_missing text[] := '{}';
  v_count integer;
  v_owner uuid;
begin
  if to_regclass('public.voice_captures') is null then
    raise exception 'voice_capture: public.voice_captures was not created';
  end if;

  if not exists (
    select 1 from pg_class c
    where c.oid = 'public.voice_captures'::regclass
      and c.relrowsecurity
  ) then
    v_missing := v_missing || 'row level security is not enabled';
  end if;

  select count(*) into v_count
  from pg_policies
  where schemaname = 'public'
    and tablename = 'voice_captures'
    and policyname in (
      'Voice captures: owner reads',
      'Voice captures: owner inserts',
      'Voice captures: owner updates',
      'Voice captures: owner deletes'
    );
  if v_count <> 4 then
    v_missing := v_missing || format('expected 4 owner policies, found %s', v_count);
  end if;

  select count(*) into v_count
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'voice_captures'
    and column_name in (
      'id', 'user_id', 'title', 'capture_kind', 'audio_bucket', 'audio_object_path',
      'audio_mime', 'audio_bytes', 'duration_ms', 'duration_source', 'audio_status',
      'recorded_at', 'finalized_at', 'phonetic_text', 'phonetic_normalized',
      'phonetic_syllables', 'phonetic_stress', 'phonetic_origin', 'annotation',
      'annotated_at', 'personal_lexicon_entry_id', 'created_at', 'updated_at'
    );
  if v_count <> 23 then
    v_missing := v_missing || format('expected 23 columns, found %s', v_count);
  end if;

  select count(*) into v_count
  from pg_constraint
  where conrelid = 'public.voice_captures'::regclass
    and conname in (
      'voice_captures_id_user_key',
      'voice_captures_object_path_key',
      'voice_captures_path_owner_check',
      'voice_captures_mime_check',
      'voice_captures_bytes_check',
      'voice_captures_duration_check',
      'voice_captures_phonetic_origin_check',
      'voice_captures_present_has_audio_check',
      'voice_captures_personal_entry_fk'
    );
  if v_count <> 9 then
    v_missing := v_missing || format('expected 9 named constraints, found %s', v_count);
  end if;

  -- The personal-lexicon FK must be SET NULL, not CASCADE: deleting a lexicon
  -- entry must not delete the recording it was attached to.
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.voice_captures'::regclass
      and conname = 'voice_captures_personal_entry_fk'
      and confdeltype = 'n'
  ) then
    v_missing := v_missing || 'personal-lexicon FK is missing or not ON DELETE SET NULL';
  end if;

  select count(*) into v_count
  from pg_trigger
  where tgrelid = 'public.voice_captures'::regclass
    and not tgisinternal
    and tgname in ('voice_captures_touch_updated_at', 'voice_captures_assert_entry_owner');
  if v_count <> 2 then
    v_missing := v_missing || format('expected 2 triggers, found %s', v_count);
  end if;

  if not exists (
    select 1 from storage.buckets
    where id = 'voice-captures'
      and public = false
      and file_size_limit = 26214400
  ) then
    v_missing := v_missing || 'voice-captures bucket is missing, public, or has the wrong size limit';
  end if;

  select count(*) into v_count
  from pg_policies
  where schemaname = 'storage'
    and tablename = 'objects'
    and policyname in (
      'Voice capture audio: owner reads',
      'Voice capture audio: owner uploads',
      'Voice capture audio: owner deletes'
    );
  if v_count <> 3 then
    v_missing := v_missing || format('expected 3 storage policies, found %s', v_count);
  end if;

  -- A row may not exist yet, but if one does, its path must already satisfy the
  -- owner shape. This catches a table that pre-existed with a looser CHECK.
  select user_id into v_owner from public.voice_captures limit 1;
  if v_owner is not null then
    if exists (
      select 1 from public.voice_captures
      where split_part(audio_object_path, '/', 1) <> user_id::text
         or split_part(audio_object_path, '/', 2) <> id::text
    ) then
      v_missing := v_missing || 'existing rows have object paths outside their owner prefix';
    end if;
  end if;

  if cardinality(v_missing) > 0 then
    raise exception using
      message = 'voice_capture migration verification failed',
      detail  = array_to_string(v_missing, '; '),
      hint    = 'Nothing was committed. Fix the reported objects and re-run this file.',
      errcode = 'P0001';
  end if;

  raise notice 'voice_capture: verified (table, RLS, 4 policies, 9 constraints, 2 triggers, private bucket, 3 storage policies)';
end
$$;

notify pgrst, 'reload schema';

commit;

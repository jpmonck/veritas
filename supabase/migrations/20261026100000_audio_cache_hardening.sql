-- Audio cache hardening
--
-- Re-runnable by design: every statement below is guarded, so this file can be
-- applied by hand in the Supabase SQL editor (or replayed by the migration
-- runner) any number of times without erroring.
--
-- WHY THE CACHE KEY CHANGED (read this before deleting legacy rows)
-- -----------------------------------------------------------------
-- The original service hashed a pipe-joined string:
--
--   sha256(`${text}|${voiceId || 'default'}|${modelId || 'default'}|${JSON.stringify(voiceSettings || {})}`)
--
-- which is not a safe cache key:
--   * an unresolved voice was hashed as the literal 'default' even though the
--     resolved voice came from ELEVENLABS_DEFAULT_VOICE_ID at generation time,
--     so changing the default voice kept serving audio in the old voice;
--   * output_format was not hashed at all, so an MP3 request could be served
--     the bytes of a PCM request (and vice versa);
--   * content_type was not hashed, so a row's metadata could belong to a
--     different content type than the row that actually produced the audio;
--   * JSON.stringify is order sensitive, so `{stability, style}` and
--     `{style, stability}` produced different keys for identical audio (cache
--     misses, i.e. wasted ElevenLabs credits) and `{}` / explicit defaults did
--     too;
--   * the separator was ambiguous: text containing '|' could collide with a
--     different (text, voice) pair.
--
-- The service now hashes a canonical JSON preimage of every parameter that
-- changes the audio bytes (normalised text, resolved voice, model, output
-- format, fully resolved voice settings, content type) plus key_version.
--
-- Rows written by the old key CANNOT be re-derived: the old preimage used the
-- caller's un-normalised text, the literal 'default' instead of the resolved
-- voice/model, and omitted the output format and content type. A legacy row
-- therefore does not record enough information to compute what its key would
-- have been under the new scheme, and some rows are actively misleading (e.g.
-- a voice_id column that disagrees with the voice that was actually requested
-- as 'default'). Rather than invent a mapping, legacy rows are marked
-- key_version IS NULL and are simply never matched again: the reader filters
-- on key_version = 2, and the version is also part of the hashed preimage.
-- The existing cleanup_old_audio_cache() function sweeps them once their
-- last_accessed_at is older than the retention window.
--
-- STORAGE: the MP3 bytes are still stored base64-encoded in
-- audio_data_base64. Moving them to Supabase Storage would be the right shape
-- (base64 inflates them ~33%, and every byte here is TOASTed), but there is
-- no honest way to backfill existing rows from SQL (the bytes are already
-- base64 in Postgres and cannot be uploaded to Storage from a migration), so
-- doing it now would either strand the old rows or half-migrate them. The
-- column is therefore left in place, with a comment below recording the
-- intent and the constraint that a future migration must keep reading this
-- column until every row has been rewritten.

-- Self-sufficient on a database where the base migration was marked applied
-- but its objects are missing. Mirrors 20250107000003_audio_cache.sql minus
-- the duplicated uniqueness (see below).
CREATE TABLE IF NOT EXISTS public.audio_cache (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  content_hash TEXT NOT NULL, -- SHA-256 of the canonical JSON cache-key preimage
  text_content TEXT NOT NULL, -- Truncated preview of the source text (first 1000 chars)
  audio_data_base64 TEXT NOT NULL, -- Base64 encoded MP3 audio
  audio_size INTEGER NOT NULL, -- Size in bytes of the decoded audio
  content_type TEXT DEFAULT 'podcast', -- podcast, devotional, sermon, default
  voice_id TEXT, -- ElevenLabs voice ID actually used
  model_id TEXT DEFAULT 'eleven_multilingual_v2', -- Model actually used
  duration_seconds INTEGER, -- Estimated audio duration
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_accessed_at TIMESTAMPTZ DEFAULT NOW(),
  key_version INTEGER -- 2 = current key scheme; NULL = pre-hardening row
);

-- Cache-key version. NULL is meaningful: it marks a row written by the old
-- key scheme, which is never looked up again (see the header). New rows are
-- written with key_version = 2 by the service, and the reader filters on it.
ALTER TABLE public.audio_cache ADD COLUMN IF NOT EXISTS key_version INTEGER;

-- The original table declared uniqueness twice:
--   content_hash TEXT NOT NULL UNIQUE                      -- inline
--   CONSTRAINT unique_content_hash UNIQUE(content_hash)    -- named
-- On a clean database Postgres collapses the two identical declarations made
-- in the same CREATE TABLE and keeps only one constraint (verified: the
-- surviving name is unique_content_hash), so this was a latent hazard rather
-- than two live unique indexes. If a database did materialise both, drop the
-- explicitly named duplicate. Only create the constraint when uniqueness is
-- actually missing, so re-running never drops and re-adds the only unique
-- index (which would briefly leave the table unprotected).
DO $$
DECLARE
  content_hash_uniques INTEGER;
BEGIN
  SELECT count(*) INTO content_hash_uniques
  FROM pg_constraint c
  JOIN pg_attribute a
    ON a.attrelid = c.conrelid
   AND a.attnum = ANY (c.conkey)
  WHERE c.conrelid = 'public.audio_cache'::regclass
    AND c.contype = 'u'
    AND a.attname = 'content_hash';

  IF content_hash_uniques > 1
     AND EXISTS (
       SELECT 1
       FROM pg_constraint
       WHERE conrelid = 'public.audio_cache'::regclass
         AND conname = 'unique_content_hash'
     ) THEN
    ALTER TABLE public.audio_cache DROP CONSTRAINT unique_content_hash;
    content_hash_uniques := content_hash_uniques - 1;
  END IF;

  IF content_hash_uniques = 0 THEN
    ALTER TABLE public.audio_cache
      ADD CONSTRAINT audio_cache_content_hash_key UNIQUE (content_hash);
  END IF;
END $$;

-- Distinct from the collapsed constraint above: this is a real second btree
-- on content_hash. The unique constraint's index already serves hash lookups,
-- so every insert paid for an index nothing reads.
DROP INDEX IF EXISTS public.idx_audio_cache_hash;
CREATE INDEX IF NOT EXISTS idx_audio_cache_content_type ON public.audio_cache(content_type);
CREATE INDEX IF NOT EXISTS idx_audio_cache_last_accessed ON public.audio_cache(last_accessed_at);

-- The service reads and writes this table with the service-role key, which
-- bypasses RLS. The two original policies are removed rather than recreated:
--   * "Audio cache is viewable by everyone" exposed every cached audio payload
--     (potentially tens of MB of base64 per row) to anyone holding the public
--     anon key;
--   * "Users can manage audio cache" let any authenticated user insert or
--     overwrite a row for a known content_hash, i.e. poison the cache so other
--     users are served attacker-supplied audio bytes.
-- With RLS enabled and no policies, only service_role (and the SQL editor) can
-- touch the table. If a browser client ever needs to read audio_cache directly,
-- add a narrow SELECT policy for the columns it needs - not FOR ALL.
ALTER TABLE public.audio_cache ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Audio cache is viewable by everyone" ON public.audio_cache;
DROP POLICY IF EXISTS "Users can manage audio cache" ON public.audio_cache;

-- last_accessed_at bookkeeping. The trigger stays because the service now
-- touches the row only when it is stale (>= 60s), not on every cache hit; the
-- trigger is the thing that keeps other writers honest.
CREATE OR REPLACE FUNCTION update_audio_cache_accessed_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.last_accessed_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_audio_cache_accessed_at ON public.audio_cache;
CREATE TRIGGER update_audio_cache_accessed_at
  BEFORE UPDATE ON public.audio_cache
  FOR EACH ROW
  EXECUTE FUNCTION update_audio_cache_accessed_at();

-- Retention. Unchanged name and signature so any existing caller keeps
-- working; the function is only useful if something actually runs it, which is
-- the guarded pg_cron scheduling below.
CREATE OR REPLACE FUNCTION cleanup_old_audio_cache()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.audio_cache
  WHERE last_accessed_at < NOW() - INTERVAL '90 days';

  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Supabase does not enable pg_cron by default. If it is already installed
-- (Dashboard -> Database -> Extensions), schedule the sweep idempotently;
-- otherwise this block is a no-op and nothing here can fail the migration.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    BEGIN
      PERFORM cron.unschedule('audio-cache-cleanup');
    EXCEPTION WHEN OTHERS THEN
      NULL; -- no existing job, or an older pg_cron without unschedule(text)
    END;
    PERFORM cron.schedule('audio-cache-cleanup', '17 3 * * *', 'SELECT cleanup_old_audio_cache()');
  ELSE
    RAISE NOTICE 'pg_cron is not installed; audio_cache retention is not scheduled. Enable pg_cron and re-run this migration, or call cleanup_old_audio_cache() from your own scheduler.';
  END IF;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'audio_cache retention was not scheduled: %', SQLERRM;
END $$;

COMMENT ON COLUMN public.audio_cache.key_version IS
  'Cache-key scheme version. 2 = canonical-JSON preimage including resolved voice/model/output format/settings/content type. NULL = row written by the pre-hardening key; it does not record enough to re-derive its key and is never matched again.';
COMMENT ON COLUMN public.audio_cache.content_hash IS
  'SHA-256 of the canonical JSON preimage built by buildAudioCacheKey() in lib/services/elevenlabs-service.ts. Do not compute this by hand.';
COMMENT ON COLUMN public.audio_cache.text_content IS
  'Truncated preview (first 1000 characters) of the synthesised text, for debugging only. Not the full source text.';
COMMENT ON COLUMN public.audio_cache.audio_data_base64 IS
  'Base64 MP3 bytes, TOASTed. Kept for now because existing rows cannot be backfilled into Supabase Storage from a migration; a future Storage migration must keep reading this column until every row is rewritten.';
COMMENT ON COLUMN public.audio_cache.last_accessed_at IS
  'Last read or regeneration. The service touches this at most once per 60s per row; cleanup_old_audio_cache() deletes rows untouched for 90 days.';

-- Optional, deliberately NOT executed: purge the unreachable pre-hardening
-- rows now instead of waiting for the 90-day sweep. They can never be served
-- again (key_version IS NULL) and they occupy TOAST space.
--
--   DELETE FROM public.audio_cache WHERE key_version IS NULL;

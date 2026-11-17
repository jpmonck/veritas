-- Metadata merge on the cached-translation write.
--
-- Defect (fixed in the same change as this migration): `saveCachedTranslation`
-- upserted `metadata: input.metadata ?? {}`, replacing the whole jsonb column
-- with the fixed set of keys the generation path owns. Regenerating a row
-- destroyed every key written by somebody else. Measured in the live table on
-- 2026-11-17:
--
--   unservable / unservableReason / unservableEvidence / quarantinedAt  65 rows
--   citationsRemoved                                                    24 rows
--   envelope_salvage                                                    47 rows
--   machineGenerated / provider / sourceDigest / label                   32 rows
--   uiLanguage                                                          75 rows
--
-- Losing `unservable` is the dangerous one: `isUnservableRow` reads it to
-- refuse the Song of Songs phantom rows, so a regeneration would make the
-- route serve 1 Corinthians prose under Song Of Songs 1:18 again.
--
-- This function puts the merge in the writing statement itself:
--
--   metadata = cached_translations.metadata || excluded.metadata
--
-- under the row lock that `INSERT ... ON CONFLICT DO UPDATE` takes. Generated
-- keys win (a regenerated row's `sourceTextHash` must be the hash of the new
-- source, never the old one) and every other key is kept, including a key this
-- file has never heard of. No whitelist: a whitelist would just move the bug
-- to the next key somebody adds.
--
-- `security invoker` (not definer): the caller's role decides, and only
-- `service_role` — the role the route already uses for cache writes — may
-- execute it. `public`/`anon`/`authenticated` are revoked, so this does not
-- open a write path around the table's SELECT-only RLS policy.

create or replace function public.save_cached_translation(payload jsonb)
returns uuid
language sql
security invoker
set search_path = public
as $$
  insert into public.cached_translations as target (
    reference,
    source_language,
    ui_language,
    translation_style,
    generation_mode,
    original_text,
    transliteration,
    translation,
    insights,
    word_studies,
    confidence,
    confidence_breakdown,
    metadata,
    usage_count,
    last_accessed,
    updated_at
  )
  values (
    payload->>'reference',
    payload->>'source_language',
    payload->>'ui_language',
    payload->>'translation_style',
    payload->>'generation_mode',
    payload->>'original_text',
    payload->>'transliteration',
    payload->>'translation',
    coalesce(payload->'insights', '[]'::jsonb),
    coalesce(payload->'word_studies', '[]'::jsonb),
    nullif(payload->>'confidence', '')::numeric,
    coalesce(payload->'confidence_breakdown', '{}'::jsonb),
    coalesce(payload->'metadata', '{}'::jsonb),
    coalesce(nullif(payload->>'usage_count', '')::integer, 1),
    coalesce(nullif(payload->>'last_accessed', '')::timestamptz, now()),
    coalesce(nullif(payload->>'updated_at', '')::timestamptz, now())
  )
  on conflict (reference, source_language, ui_language, translation_style, generation_mode)
  do update set
    original_text = excluded.original_text,
    transliteration = excluded.transliteration,
    translation = excluded.translation,
    insights = excluded.insights,
    word_studies = excluded.word_studies,
    confidence = excluded.confidence,
    confidence_breakdown = excluded.confidence_breakdown,
    -- The merge. `target` is the row as it exists when this statement holds
    -- its lock, so a writer that committed between the route's read and this
    -- write is included rather than overwritten.
    metadata = coalesce(target.metadata, '{}'::jsonb) || coalesce(excluded.metadata, '{}'::jsonb),
    usage_count = excluded.usage_count,
    last_accessed = excluded.last_accessed,
    updated_at = excluded.updated_at
  returning id
$$;

revoke all on function public.save_cached_translation(jsonb) from public, anon, authenticated;
grant execute on function public.save_cached_translation(jsonb) to service_role;

comment on function public.save_cached_translation(jsonb) is
  'Upsert one cached translation; merges metadata (existing || generated) so a write cannot destroy keys it does not own.';

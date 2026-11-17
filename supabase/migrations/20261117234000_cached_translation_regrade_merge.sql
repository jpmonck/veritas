-- Persist one AIV `cache-recheck` report without touching anything else.
--
-- A re-grade re-verifies a stored payload at zero cost and writes back the
-- fresh report. That write is not a generation: it must not rewrite prose, and
-- it must not replace the metadata document. The generation path already
-- learned this (`20261117160000_cached_translation_metadata_merge.sql`):
-- `saveCachedTranslation` used to replace `metadata`, destroying `unservable`,
-- `citationsRemoved`, `needsRegeneration`, and every other key the generation
-- path does not own.
--
-- `save_cached_translation` itself is not the right function here. It upserts
-- the whole row, so a re-grade would have to re-supply `original_text`,
-- `translation`, `insights`, `word_studies`, `usage_count` and `last_accessed`
-- from a snapshot read minutes earlier, and would overwrite a concurrent prose
-- repair with that snapshot. A re-grade owns exactly one key.
--
-- This function puts the merge in the writing statement:
--
--   metadata = coalesce(metadata, '{}') || jsonb_build_object('verification', report)
--
-- under the row lock, and names no prose column at all. Every key other than
-- `verification` is the row's current value, not a stale client copy. The
-- report itself carries `origin: 'cache-recheck'`; the caller is responsible
-- for that and for not stamping `sourceTextHash`/`promptVersion`/clearing
-- `needsRegeneration` — this function cannot invent them because it only
-- writes the one object it is given.
--
-- `security invoker`: only `service_role` (the role the scripts and the route's
-- cache writer already use) may execute it. `public`/`anon`/`authenticated`
-- are revoked, so this does not open a write path around the table's
-- SELECT-only RLS policy.

create or replace function public.regrade_cached_translation(p_id uuid, p_report jsonb)
returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  updated_rows integer;
begin
  if p_report is null or jsonb_typeof(p_report) <> 'object' then
    raise exception 'regrade_cached_translation: p_report must be a jsonb object';
  end if;

  update public.cached_translations
     set metadata = coalesce(metadata, '{}'::jsonb)
                    || jsonb_build_object('verification', p_report),
         updated_at = now()
   where id = p_id;

  get diagnostics updated_rows = row_count;
  return updated_rows;
end
$$;

revoke all on function public.regrade_cached_translation(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.regrade_cached_translation(uuid, jsonb) to service_role;

comment on function public.regrade_cached_translation(uuid, jsonb) is
  'Write one AIV cache-recheck report; merges metadata (existing || {verification}) and never touches prose.';

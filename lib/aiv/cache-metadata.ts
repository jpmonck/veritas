/**
 * How a cache write combines the metadata it generated with the metadata the
 * row already carries.
 *
 * The generation path owns a fixed set of keys (`fallback`, `model`,
 * `promptVersion`/`promptFingerprint`, `sourceTextHash`, `verification`,
 * `originalTextDerivation`, and now `needsRegeneration`). Everything else on
 * the row belongs to somebody else: the quarantine flags written by
 * `scripts/repair-song-of-songs.ts` (`unservable`, `unservableReason`,
 * `unservableEvidence`, `quarantinedAt`), the `citationsRemoved` record, the
 * `envelope_salvage`/`machineGenerated`/`provider`/`sourceDigest`/`label`
 * stamps from older writers, and every key a future writer adds.
 *
 * A write is therefore a merge, never a replacement:
 *
 *   - a generated key wins, even against a stored value of the same name. A
 *     regenerated row's `sourceTextHash` must be the hash of the source it was
 *     regenerated from, never the stale hash of the text it replaced;
 *   - every key the writer does not own is kept, including one this module has
 *     never heard of.
 *
 * This is deliberately not a whitelist of "keys to preserve". A whitelist is
 * the same bug with a longer list — the next writer's key is not on it, and
 * nothing fails when it is dropped.
 *
 * The database half of this rule lives in `public.save_cached_translation`
 * (`supabase/migrations/20261117160000_cached_translation_metadata_merge.sql`):
 * its `ON CONFLICT DO UPDATE` computes `cached_translations.metadata ||
 * excluded.metadata`, so the same merge runs inside the writing statement,
 * against the row version it actually locks. See `saveCachedTranslation` in
 * `app/api/translation/ai/route.ts` for the concurrency argument.
 */
export function mergeCacheMetadata(existing: unknown, generated: unknown): Record<string, unknown> {
  return { ...asRecord(existing), ...asRecord(generated) }
}

/** A jsonb column read as an object, or `{}` for null, arrays and scalars. */
export function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return value as Record<string, unknown>
}

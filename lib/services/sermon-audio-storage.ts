import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * The one definition of where sermon audio lives.
 *
 * The object path is load-bearing in two places: the write in
 * `app/api/voice/generate/route.ts` and the read in `app/api/sermons/recent`.
 * If those two disagree, a generated sermon becomes unplayable, so the path is
 * derived by one function rather than formatted twice.
 *
 * The first segment is the owner id, which lets a storage policy enforce
 * `(storage.foldername(name))[1] = auth.uid()::text` if access ever moves to the
 * user-scoped client.
 *
 * Bucket is PRIVATE. `sermon_runs.audio_url` stores a signed URL, which expires,
 * so readers must mint a fresh one on read rather than trusting the stored
 * value. `signedAudioUrl` does that from the deterministic path.
 */
export const SERMON_AUDIO_BUCKET = 'sermon-audio'

/** Seven days. Long enough for a stored link to be useful, short enough to revoke. */
export const SERMON_AUDIO_SIGNED_URL_TTL_SECONDS = 60 * 60 * 24 * 7

export function sermonAudioPath(userId: string, runId: string, contentHash: string): string {
  return `${userId}/sermons/${runId}/${contentHash}.mp3`
}

/**
 * The service-role client, or null when it is not configured.
 *
 * Storage objects are private, so minting a signed URL needs a privileged
 * client. Callers must have already established that the requesting user owns
 * the object; this helper does not authorize anything.
 */
export function createServiceRoleClient(): SupabaseClient | null {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceKey) return null

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/**
 * Mint a fresh signed URL for a stored sermon, or null if it cannot be done.
 *
 * Null is the honest answer, not an error: a missing service key or a deleted
 * object means "no playable audio", and the caller should say so rather than
 * hand the reader a stale link that 403s.
 */
export async function signedAudioUrl(
  userId: string,
  runId: string,
  contentHash: string,
): Promise<string | null> {
  const service = createServiceRoleClient()
  if (!service) return null

  const { data, error } = await service.storage
    .from(SERMON_AUDIO_BUCKET)
    .createSignedUrl(
      sermonAudioPath(userId, runId, contentHash),
      SERMON_AUDIO_SIGNED_URL_TTL_SECONDS,
    )

  if (error || !data?.signedUrl) return null
  return data.signedUrl
}

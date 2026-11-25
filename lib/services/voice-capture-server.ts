/**
 * Voice capture: the server half.
 *
 * Everything here takes an already-authenticated, cookie-scoped Supabase client
 * for row access, so row-level security (not this module) is the boundary. The
 * two places that need a privileged client are the ones Storage requires:
 *
 *   * minting a signed UPLOAD URL for a path the SERVER chose, and
 *   * minting a short signed PLAYBACK URL / probing the object a finalize call
 *     claims to have uploaded.
 *
 * Both are only reached after an ownership read through the user client, and
 * both re-check that the stored path is `{userId}/{captureId}/source.*` before
 * touching Storage (see `capturePathMatches`). A signed URL is a bearer token;
 * the storage policy and that path check are what keep another user out.
 *
 * The service-role client is never used to read or write capture rows.
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { logger } from '@/lib/logger'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import {
  VOICE_CAPTURE_BUCKET,
  capturePathMatches,
  VoiceCaptureValidationError,
  type VoiceCaptureInsertRow,
  type VoiceCapturePatch,
} from '@/lib/services/voice-capture'

export const VOICE_CAPTURE_TABLE = 'voice_captures'

/**
 * Every column the API reads. Deliberately explicit: a `select *` would ship a
 * future column (say, a provider payload) to the client without anybody
 * deciding to.
 */
export const VOICE_CAPTURE_COLUMNS = [
  'id',
  'user_id',
  'title',
  'capture_kind',
  'audio_bucket',
  'audio_object_path',
  'audio_mime',
  'audio_bytes',
  'duration_ms',
  'duration_source',
  'audio_status',
  'recorded_at',
  'finalized_at',
  'phonetic_text',
  'phonetic_normalized',
  'phonetic_syllables',
  'phonetic_stress',
  'phonetic_origin',
  'annotation',
  'personal_lexicon_entry_id',
  'annotated_at',
  'created_at',
  'updated_at',
].join(',')

export type VoiceCaptureRow = Record<string, unknown>

export interface VoiceCaptureErrorLike {
  code?: string
  message?: string
}

/**
 * True when the migration has not been applied. A missing *column* (42703 /
 * PGRST204) is schema drift and is deliberately not treated as a missing
 * table: degrading would hide the user's own captures instead of reporting a
 * real deployment mistake.
 */
export function isMissingVoiceCaptureTable(
  error: VoiceCaptureErrorLike | null | undefined,
): boolean {
  if (!error) return false
  const message = (error.message ?? '').toLowerCase()
  if (!message.includes(VOICE_CAPTURE_TABLE)) return false
  if (error.code === 'PGRST204' || error.code === '42703') return false
  if (error.code === '42P01' || error.code === 'PGRST205') return true
  return /relation\b[^\n]*\bdoes not exist\b|schema cache/.test(message)
}

export const VOICE_CAPTURE_NOT_INSTALLED_MESSAGE =
  'Voice capture is not installed on this database yet. Apply supabase/migrations/20261027120000_voice_capture.sql.'

// ---------------------------------------------------------------------------
// Session
// ---------------------------------------------------------------------------

export type VoiceCaptureAuth =
  | { ok: true; client: SupabaseClient; userId: string }
  | { ok: false; status: 401 | 500; message: string }

/**
 * Cookie-scoped session, the same convention as app/api/personal-lexicon and
 * app/api/chat. Anonymous callers cannot reach this feature at all: a capture
 * is private by construction, so there is no read-only public form.
 */
export async function requireVoiceCaptureUser(): Promise<VoiceCaptureAuth> {
  const client = (await createServerSupabaseClient()) as SupabaseClient | null

  if (!client) {
    return { ok: false, status: 500, message: 'Supabase is not configured' }
  }

  const { data, error } = await client.auth.getUser()
  if (error || !data?.user) {
    return { ok: false, status: 401, message: 'Sign in to use voice capture.' }
  }

  return { ok: true, client, userId: data.user.id }
}

// ---------------------------------------------------------------------------
// Capture rows (user-scoped client, RLS enforced)
// ---------------------------------------------------------------------------

export type VoiceCaptureListResult =
  | { available: true; rows: VoiceCaptureRow[] }
  | { available: false; rows: [] }

/**
 * Most recent first. Capped because the UI is a notebook, not an archive; an
 * unbounded list would also let one account turn a page load into an expensive
 * read. Every query filters on `user_id` as well as relying on RLS, so a
 * misconfigured client still cannot cross accounts inside the app.
 */
export async function listVoiceCaptures(
  client: SupabaseClient,
  userId: string,
): Promise<VoiceCaptureListResult> {
  const { data, error } = await client
    .from(VOICE_CAPTURE_TABLE)
    .select(VOICE_CAPTURE_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(100)

  if (error) {
    if (isMissingVoiceCaptureTable(error)) return { available: false, rows: [] }
    throw new Error(error.message || 'Could not load your captures.')
  }

  return { available: true, rows: (data ?? []) as unknown as VoiceCaptureRow[] }
}

/**
 * One capture, scoped to its owner. A different user's id and a nonexistent id
 * are the same answer (`null`), so this cannot be used to probe valid ids.
 */
export async function getVoiceCapture(
  client: SupabaseClient,
  userId: string,
  captureId: string,
): Promise<VoiceCaptureRow | null> {
  const { data, error } = await client
    .from(VOICE_CAPTURE_TABLE)
    .select(VOICE_CAPTURE_COLUMNS)
    .eq('id', captureId)
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    if (isMissingVoiceCaptureTable(error)) {
      throw new Error(VOICE_CAPTURE_NOT_INSTALLED_MESSAGE)
    }
    throw new Error(error.message || 'Could not load that capture.')
  }

  return (data as unknown as VoiceCaptureRow | null) ?? null
}

export async function insertVoiceCapture(
  client: SupabaseClient,
  row: VoiceCaptureInsertRow,
): Promise<VoiceCaptureRow | null> {
  const { data, error } = await client
    .from(VOICE_CAPTURE_TABLE)
    .insert(row)
    .select(VOICE_CAPTURE_COLUMNS)
    .single()

  if (error) {
    if (isMissingVoiceCaptureTable(error)) {
      throw new Error(VOICE_CAPTURE_NOT_INSTALLED_MESSAGE)
    }
    // A CHECK violation means the payload is bad, not that the server broke.
    if (error.code === '23514') {
      throw new VoiceCaptureValidationError(error.message || 'That capture is not allowed.')
    }
    throw new Error(error.message || 'Could not create the capture.')
  }

  return (data as unknown as VoiceCaptureRow | null) ?? null
}

export async function updateVoiceCapture(
  client: SupabaseClient,
  userId: string,
  captureId: string,
  patch: VoiceCapturePatch,
): Promise<VoiceCaptureRow | null> {
  const { data, error } = await client
    .from(VOICE_CAPTURE_TABLE)
    // `user_id` is an ownership filter on the UPDATE, never part of the payload:
    // a user may edit their capture but cannot hand it to another account.
    .update(patch)
    .eq('id', captureId)
    .eq('user_id', userId)
    .select(VOICE_CAPTURE_COLUMNS)
    .maybeSingle()

  if (error) {
    if (isMissingVoiceCaptureTable(error)) {
      throw new Error(VOICE_CAPTURE_NOT_INSTALLED_MESSAGE)
    }
    // A CHECK violation means the payload is bad, not that the server broke.
    // A foreign-key failure here is the personal-lexicon link: the trigger and
    // RLS both refuse a row that belongs to someone else, and the answer is a
    // 400 rather than a 500.
    if (error.code === '23514') {
      throw new VoiceCaptureValidationError(error.message || 'That update is not allowed.')
    }
    if (error.code === '23503') {
      throw new VoiceCaptureValidationError(
        'That personal lexicon entry is not yours or does not exist.',
      )
    }
    // The ownership trigger raises 42501 for a link to someone else's entry.
    if (error.code === '42501') {
      throw new VoiceCaptureValidationError(
        'That personal lexicon entry is not yours or does not exist.',
      )
    }
    throw new Error(error.message || 'Could not save that capture.')
  }

  return (data as VoiceCaptureRow | null) ?? null
}

export type VoiceCaptureDeleteResult =
  | { ok: true; row: VoiceCaptureRow }
  | { ok: false; reason: 'not-found' }

/**
 * Delete the row and return what it said about the object.
 *
 * The CALLER removes the bytes first (see app/api/capture/[id]/route.ts) and
 * only deletes the row once Storage confirms: a row deleted while the object
 * survives would make the audio unreachable but still stored, which is the one
 * outcome a private-voice feature must not produce silently. This function is
 * intentionally the last step, not the whole delete.
 */
export async function deleteVoiceCapture(
  client: SupabaseClient,
  userId: string,
  captureId: string,
): Promise<VoiceCaptureDeleteResult> {
  const { data, error } = await client
    .from(VOICE_CAPTURE_TABLE)
    .delete()
    .eq('id', captureId)
    .eq('user_id', userId)
    .select(VOICE_CAPTURE_COLUMNS)
    .maybeSingle()

  if (error) {
    if (isMissingVoiceCaptureTable(error)) {
      throw new Error(VOICE_CAPTURE_NOT_INSTALLED_MESSAGE)
    }
    throw new Error(error.message || 'Could not delete that capture.')
  }

  const row = (data as VoiceCaptureRow | null) ?? null
  if (!row) return { ok: false, reason: 'not-found' }
  return { ok: true, row }
}

// ---------------------------------------------------------------------------
// Storage (privileged client, only after an ownership check)
// ---------------------------------------------------------------------------

export interface VoiceCaptureUploadTicket {
  path: string
  token: string
  signedUrl: string
}

/**
 * The service-role client, or null when it is not configured. Storage is
 * private, so minting a URL needs a privileged client; this helper authorizes
 * nothing and must only be called with a server-chosen path.
 */
export function createVoiceCaptureServiceClient(): SupabaseClient | null {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !supabaseServiceKey) return null

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/**
 * A signed upload URL whose path the SERVER chose. `upsert: false` matters:
 * an upload must never replace an existing object, so a replayed ticket cannot
 * overwrite a capture that is already stored.
 */
export async function createCaptureUploadTicket(
  objectPath: string,
): Promise<VoiceCaptureUploadTicket | null> {
  const service = createVoiceCaptureServiceClient()
  if (!service) return null

  const { data, error } = await service.storage
    .from(VOICE_CAPTURE_BUCKET)
    .createSignedUploadUrl(objectPath, { upsert: false })

  if (error || !data?.signedUrl || !data.token) return null

  return { path: objectPath, token: data.token, signedUrl: data.signedUrl }
}

export interface StoredCaptureObject {
  bytes: number
  mime: string
}

/**
 * Read the object's real size/type after an upload. Returns null when the
 * object is not there, which is the honest answer for an abandoned upload - the
 * capture row stays `pending` rather than pretending the audio arrived.
 *
 * The duration is NOT probed here: this repository has no `ffprobe` in a
 * serverless function, and the row records `duration_source = 'client'` so the
 * UI never presents the browser's number as a measurement.
 */
export async function getStoredCaptureObject(
  objectPath: string,
  userId: string,
  captureId: string,
): Promise<StoredCaptureObject | null> {
  // Never list a prefix the caller did not prove it owns, even with the
  // service-role key in hand.
  if (!capturePathMatches(objectPath, userId, captureId)) return null

  const service = createVoiceCaptureServiceClient()
  if (!service) return null

  const segments = objectPath.split('/')
  const prefix = `${segments[0]}/${segments[1]}`
  const filename = segments[2]

  const { data, error } = await service.storage
    .from(VOICE_CAPTURE_BUCKET)
    .list(prefix, { limit: 10 })

  if (error || !Array.isArray(data)) return null

  const item = data.find((entry) => entry.name === filename)
  if (!item) return null

  const metadata = (item.metadata ?? {}) as Record<string, unknown>
  const bytes = Number(metadata.size ?? 0)
  const mime = typeof metadata.mimetype === 'string' ? metadata.mimetype : ''
  if (!Number.isFinite(bytes) || bytes <= 0) return null

  return { bytes, mime }
}

/**
 * What a failed mint means, from the caller's point of view.
 *
 *   `missing-object`  Storage answered, definitively, that no such object
 *                     exists. The row should stop saying `present`.
 *   `unavailable`     anything else: a 5xx, a 401/403, a timeout, an
 *                     unconfigured key, or an answer we could not classify.
 *                     The row is left alone and the caller may retry.
 *
 * The distinction is the whole point of this type: a transient outage must
 * never turn a playable capture into a permanent `missing`.
 */
export type CapturePlaybackFailure = 'missing-object' | 'unavailable'

export type CapturePlaybackUrl =
  | { ok: true; url: string }
  | { ok: false; reason: CapturePlaybackFailure }

/** The parts of `StorageApiError` this module actually inspects. */
export interface CaptureStorageErrorLike {
  name?: string
  message?: string
  status?: number
  statusCode?: string
}

/**
 * True only when Storage said the object itself does not exist.
 *
 * Measured against `@supabase/storage-js` 2.78.0: `createSignedUrl` rejects
 * with an `Error` from `lib/fetch.ts`, whose `handleError` builds a
 * `StorageApiError` carrying `status` (the HTTP status) and `statusCode` (the
 * body's `statusCode`, or the HTTP status when the body has none). A network
 * failure or timeout becomes a `StorageUnknownError`, which carries neither
 * field. So:
 *
 *  - a 5xx, a timeout, an aborted fetch  -> unavailable (no definitive answer);
 *  - 401/403                            -> unavailable: that is an access
 *    problem (policy, rotated key), not evidence the bytes are gone, and an
 *    operator can fix it without the user losing the row;
 *  - 400 with body `statusCode: "404"`  -> missing. Storage's sign handler has
 *    answered `400 {"statusCode":"404","error":"not_found","message":"Object
 *    not found"}` for a missing key in older releases and 404 in newer ones;
 *    the body code is the stable signal across both;
 *  - 404, or `NoSuchKey`               -> missing;
 *  - a 4xx whose message names the object as not found -> missing.
 *
 * `name` is checked so a generic `Error('... not found')` thrown elsewhere in
 * the call stack cannot relabel a capture.
 */
export function isDefinitiveMissingObject(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const candidate = error as CaptureStorageErrorLike
  if (candidate.name !== 'StorageApiError' && candidate.name !== 'StorageError') return false

  const status = typeof candidate.status === 'number' ? candidate.status : null
  if (status === null) return false
  // A client error is only meaningful as an absence signal; never a 5xx.
  if (status < 400 || status >= 500) return false
  // Permission failures are configuration the operator can fix; the bytes are
  // not necessarily gone.
  if (status === 401 || status === 403) return false

  const code = String(candidate.statusCode ?? '').toLowerCase()
  if (code === '404' || code === 'nosuchkey') return true
  if (status === 404) return true

  return /object not found|no such key|does not exist/.test(
    String(candidate.message ?? '').toLowerCase(),
  )
}

/**
 * Mint a playback URL for a stored object. `missing-object` means Storage
 * answered that the object does not exist, and only that answer may move a
 * row to `missing`; every other failure is `unavailable` and leaves the row
 * `present` so a retry can succeed.
 */
export async function mintCapturePlaybackUrl(
  objectPath: string,
  ttlSeconds: number,
): Promise<CapturePlaybackUrl> {
  const service = createVoiceCaptureServiceClient()
  if (!service) return { ok: false, reason: 'unavailable' }

  const { data, error } = await service.storage
    .from(VOICE_CAPTURE_BUCKET)
    .createSignedUrl(objectPath, ttlSeconds)

  if (error) {
    return {
      ok: false,
      reason: isDefinitiveMissingObject(error) ? 'missing-object' : 'unavailable',
    }
  }
  // A success without a URL is a shape we do not understand; never use it as
  // evidence that the bytes are gone.
  if (!data?.signedUrl) return { ok: false, reason: 'unavailable' }

  return { ok: true, url: data.signedUrl }
}

/**
 * Move a `present` row to `missing` after Storage definitively said the object
 * no longer exists.
 *
 * Uses the USER-scoped client, never the service-role one: this module does not
 * write capture rows with the service key (see the header). RLS plus the
 * explicit `user_id` filter keep the write inside the owner's rows.
 *
 * The update is conditional on `audio_status = 'present'`, which makes
 * concurrent playback probes idempotent and keeps a racing `finalize` that
 * wrote `present` from being undone. A row already `missing` matches nothing
 * and does not move `updated_at`.
 *
 * Returns whether THIS call performed the transition. `false` means the row was
 * already `missing` (a concurrent probe won the race) or the write failed; the
 * latter is logged here and is not escalated, because the audio is genuinely
 * gone and the next probe retries the update.
 */
export async function markCaptureAudioMissing(
  client: SupabaseClient,
  userId: string,
  captureId: string,
): Promise<boolean> {
  const { data, error } = await client
    .from(VOICE_CAPTURE_TABLE)
    .update({ audio_status: 'missing' })
    .eq('id', captureId)
    .eq('user_id', userId)
    .eq('audio_status', 'present')
    .select('id')
    .maybeSingle()

  if (error) {
    if (!isMissingVoiceCaptureTable(error)) {
      logger.warn(
        'Could not mark a voice capture missing after Storage reported no object.',
        error,
      )
    }
    return false
  }

  return Boolean(data)
}

export type RemoveCaptureObjectResult =
  | { ok: true; removed: boolean }
  | { ok: false; message: string }

/**
 * Remove the bytes. `removed: false` means Storage already had no such object,
 * which is success for a delete request: the desired end state holds.
 *
 * Any other failure is reported, and the caller keeps the metadata row, so the
 * operator can retry instead of silently orphaning audio that the user asked to
 * delete.
 */
export async function removeCaptureObject(
  objectPath: string,
): Promise<RemoveCaptureObjectResult> {
  const service = createVoiceCaptureServiceClient()
  if (!service) {
    return { ok: false, message: 'Storage is not configured; the recording was not deleted.' }
  }

  const { error } = await service.storage.from(VOICE_CAPTURE_BUCKET).remove([objectPath])
  if (error) {
    const message = (error.message ?? '').toLowerCase()
    if (message.includes('not found') || message.includes('does not exist')) {
      return { ok: true, removed: false }
    }
    return { ok: false, message: 'The recording could not be removed from storage.' }
  }

  return { ok: true, removed: true }
}

/**
 * Voice capture: the pure half.
 *
 * WHAT THIS FEATURE IS
 * --------------------
 * A private notebook for something the user spoke: glossolalia, a mixed
 * dialect, or syllables that only mean something to them. The record is the
 * AUDIO plus a phonetic notation the user writes and confirms, plus the user's
 * own annotation. There is no decoder and there is no translation step.
 *
 * WHY THERE IS NO MACHINE HINT HERE
 * ---------------------------------
 * General speech recognition is trained to map acoustics onto words in a
 * natural language, so feeding it glossolalia returns the nearest real words
 * (or fluent fabrication on silence). That output is not a poor transcript; it
 * is a language-projected interpretation of a prayer, and presenting it next to
 * the audio would overwrite the sound with a wrong word at exactly the layer
 * this product exists to keep stable. A phoneme recogniser would be honest, but
 * this repository has no phoneme model and this change is not allowed to add a
 * dependency; a hand-written waveform heuristic produces energy boundaries, not
 * phones. So the first slice is manual entry only, and the schema *cannot*
 * store anything else (`phonetic_origin` is constrained to 'manual'). Adding a
 * hint layer later means a new migration and a new value here - never a silent
 * application flag.
 *
 * The user's confirmed notation is what is stored and displayed. `text` keeps
 * exactly what they typed (trimmed); `normalized`/`syllables` are a canonical
 * rendering used for display and future matching, never a replacement for it.
 *
 * This module has no imports and no I/O so it is safe in a client component and
 * testable without a browser, a database or a network.
 */

/** Private bucket. Never `sermon-audio`: that one is generated speech. */
export const VOICE_CAPTURE_BUCKET = 'voice-captures'

/** One file. Mirrors the bucket's `file_size_limit` and the table CHECK. */
export const VOICE_CAPTURE_MAX_BYTES = 25 * 1024 * 1024

/** Ten minutes. Mirrors the table CHECK; the UI stops recording here. */
export const VOICE_CAPTURE_MAX_DURATION_MS = 10 * 60 * 1000

/**
 * A signed URL is a bearer token that cannot be revoked before it expires, so
 * playback links are minted per listen and kept short.
 */
export const VOICE_CAPTURE_PLAYBACK_TTL_SECONDS = 120

export const VOICE_CAPTURE_TITLE_MAX = 200
export const VOICE_CAPTURE_ANNOTATION_MAX = 8000
export const VOICE_CAPTURE_PHONETIC_MAX = 600
export const VOICE_CAPTURE_MAX_SYLLABLES = 40
export const VOICE_CAPTURE_MAX_SYLLABLE_LENGTH = 24

export const VOICE_CAPTURE_ALLOWED_MIME_TYPES = [
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/mpeg',
  'audio/wav',
  'audio/x-m4a',
] as const

export type VoiceCaptureMime = (typeof VOICE_CAPTURE_ALLOWED_MIME_TYPES)[number]

export const VOICE_CAPTURE_DEFAULT_TITLE = 'Untitled capture'

export const VOICE_CAPTURE_KINDS = ['upload', 'live'] as const
export type VoiceCaptureKind = (typeof VOICE_CAPTURE_KINDS)[number]

export const VOICE_CAPTURE_STATUSES = ['pending', 'present', 'missing'] as const
export type VoiceCaptureStatus = (typeof VOICE_CAPTURE_STATUSES)[number]

/**
 * Extension per MIME type. The object path is content-addressed by the server,
 * so the extension and the stored type can never disagree with the row.
 */
const MIME_EXTENSION: Record<VoiceCaptureMime, string> = {
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
  'audio/x-m4a': 'm4a',
}

/** The one filename the server will ever write or read for a capture. */
export const VOICE_CAPTURE_SOURCE_FILENAME = /^source\.(webm|ogg|m4a|mp4|mp3|wav)$/

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export class VoiceCaptureValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'VoiceCaptureValidationError'
  }
}

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value)
}

/**
 * Strip codec parameters (`audio/webm;codecs=opus`) and case, then check the
 * allowlist. A browser's MediaRecorder reports the parameterised form, so
 * rejecting it outright would reject every Chrome recording.
 */
export function normalizeAudioMime(value: unknown): VoiceCaptureMime | null {
  if (typeof value !== 'string') return null
  const base = value.split(';')[0]?.trim().toLowerCase() ?? ''
  return (VOICE_CAPTURE_ALLOWED_MIME_TYPES as readonly string[]).includes(base)
    ? (base as VoiceCaptureMime)
    : null
}

export function isAllowedAudioMime(value: unknown): value is VoiceCaptureMime {
  return normalizeAudioMime(value) !== null
}

export function extensionForAudioMime(mime: VoiceCaptureMime): string {
  return MIME_EXTENSION[mime]
}

/**
 * `{user_id}/{capture_id}/source.{ext}`.
 *
 * The first segment is the owner because the storage policy is
 * `(storage.foldername(name))[1] = auth.uid()::text`; the second is the capture
 * because one capture owns exactly one source object. The server always builds
 * this path - a client-supplied path is a traversal and overwrite risk even
 * behind a prefix policy.
 */
export function captureAudioObjectPath(
  userId: string,
  captureId: string,
  mime: VoiceCaptureMime | string,
): string {
  if (!isUuid(userId)) {
    throw new VoiceCaptureValidationError('A valid owner id is required.')
  }
  if (!isUuid(captureId)) {
    throw new VoiceCaptureValidationError('A valid capture id is required.')
  }
  const normalized = normalizeAudioMime(mime)
  if (!normalized) {
    throw new VoiceCaptureValidationError('Unsupported audio type.')
  }
  return `${userId.toLowerCase()}/${captureId.toLowerCase()}/source.${extensionForAudioMime(normalized)}`
}

/**
 * Does this stored path name an object this user owns?
 *
 * Used on the read path before minting a signed URL, and on the delete path
 * before removing an object. It rejects traversal segments, absolute paths,
 * backslashes and any owner segment other than the caller's.
 */
export function capturePathBelongsToUser(objectPath: unknown, userId: string): boolean {
  if (typeof objectPath !== 'string' || !isUuid(userId)) return false
  if (objectPath.length === 0 || objectPath.length > 512) return false
  if (objectPath.startsWith('/') || objectPath.includes('\\') || objectPath.includes('..')) {
    return false
  }
  const segments = objectPath.split('/')
  if (segments.length !== 3) return false
  const [owner, captureId, filename] = segments
  if (!isUuid(owner) || !isUuid(captureId)) return false
  if (!VOICE_CAPTURE_SOURCE_FILENAME.test(filename)) return false
  return owner.toLowerCase() === userId.toLowerCase()
}

/** Stronger form: the path belongs to this user AND to this capture row. */
export function capturePathMatches(
  objectPath: unknown,
  userId: string,
  captureId: string,
): boolean {
  if (!capturePathBelongsToUser(objectPath, userId)) return false
  if (typeof objectPath !== 'string') return false
  if (!isUuid(captureId)) return false
  return objectPath.split('/')[1]?.toLowerCase() === captureId.toLowerCase()
}

// ---------------------------------------------------------------------------
// Phonetic notation
// ---------------------------------------------------------------------------

export interface PhoneticNotation {
  /** Exactly what the user typed (NFKC, trimmed). Never machine output. */
  text: string
  /** Lower-case syllables joined with '-': the canonical rendering. */
  normalized: string
  syllables: string[]
  /** Indexes into `syllables` the user marked as stressed. */
  stressed: number[]
  syllableCount: number
}

export type PhoneticParseResult =
  | { ok: true; notation: PhoneticNotation }
  | { ok: false; error: string }

const EMPTY_NOTATION: PhoneticNotation = {
  text: '',
  normalized: '',
  syllables: [],
  stressed: [],
  syllableCount: 0,
}

/** `-`, whitespace, and the dots/dashes users actually type between syllables. */
const SYLLABLE_SEPARATOR = /[-\s\u00ad\u2010-\u2015\u00b7\u2022]+/u

/** Letters, combining marks and the IPA length mark. Nothing else. */
const SYLLABLE_BODY = /^[\p{L}\p{M}\u02d0]+(?:['\u2019][\p{L}\p{M}\u02d0]+)*$/u

const STRESS_MARK = '\u02c8' // ˈ
const SECONDARY_STRESS_MARK = '\u02cc' // ˌ

/**
 * Parse the user's own notation.
 *
 * Notation contract (documented here because it is the product's only
 * "phonetic representation"):
 *
 *   - Syllables are separated by `-`, whitespace, or a middle dot.
 *   - A syllable is letters / combining marks / the length mark ː, optionally
 *     containing an apostrophe (glottal stop or elision).
 *   - Stress is written either with an uppercase letter anywhere in the
 *     syllable ("beh-rah-KHAH") or with a leading IPA stress mark ("beh-rah-ˈkʰah").
 *   - Anything else (digits, emoji, slashes, secondary stress marks) is an
 *     error rather than something silently dropped, because a phonetic record
 *     that quietly loses characters is no longer the user's record.
 *
 * Maxima exist so a row cannot become a text dump: 40 syllables, 24 characters
 * per syllable, 600 characters of notation.
 */
export function parsePhoneticNotation(value: unknown): PhoneticParseResult {
  if (value === null || value === undefined) {
    return { ok: true, notation: { ...EMPTY_NOTATION } }
  }
  if (typeof value !== 'string') {
    return { ok: false, error: 'Phonetic notation must be text.' }
  }

  // NFC, not NFKC: compatibility folding turns IPA superscripts (kʰ) into plain
  // letters and would silently rewrite the user's notation.
  const raw = value.normalize('NFC').trim()
  if (raw.length === 0) return { ok: true, notation: { ...EMPTY_NOTATION } }
  if (raw.length > VOICE_CAPTURE_PHONETIC_MAX) {
    return {
      ok: false,
      error: `Phonetic notation may be at most ${VOICE_CAPTURE_PHONETIC_MAX} characters.`,
    }
  }
  if (/[\u0000-\u001f\u007f]/.test(raw)) {
    return { ok: false, error: 'Phonetic notation cannot contain control characters.' }
  }
  if (raw.includes(SECONDARY_STRESS_MARK)) {
    return {
      ok: false,
      error: 'Use an uppercase syllable or ˈ for stress; ˌ (secondary stress) is not supported.',
    }
  }

  const tokens = raw.split(SYLLABLE_SEPARATOR).filter((token) => token.length > 0)
  if (tokens.length === 0) return { ok: true, notation: { ...EMPTY_NOTATION } }
  if (tokens.length > VOICE_CAPTURE_MAX_SYLLABLES) {
    return {
      ok: false,
      error: `A notation may have at most ${VOICE_CAPTURE_MAX_SYLLABLES} syllables.`,
    }
  }

  const syllables: string[] = []
  const stressed: number[] = []

  for (const token of tokens) {
    const marked = token.startsWith(STRESS_MARK)
    const body = marked ? token.slice(STRESS_MARK.length) : token
    if (body.length === 0) {
      return { ok: false, error: 'A stress mark must be followed by a syllable.' }
    }
    if (body.includes(STRESS_MARK)) {
      return {
        ok: false,
        error: `“${token}” is not a syllable. Use letters and combining marks, separated by “-”.`,
      }
    }
    if (body.length > VOICE_CAPTURE_MAX_SYLLABLE_LENGTH) {
      return {
        ok: false,
        error: `The syllable “${body}” is longer than ${VOICE_CAPTURE_MAX_SYLLABLE_LENGTH} characters.`,
      }
    }
    if (!SYLLABLE_BODY.test(body)) {
      return {
        ok: false,
        error: `“${token}” is not a syllable. Use letters and combining marks, separated by “-”.`,
      }
    }
    const hasUpper = /\p{Lu}/u.test(body)
    syllables.push(body.toLowerCase())
    if (marked || hasUpper) stressed.push(syllables.length - 1)
  }

  return {
    ok: true,
    notation: {
      text: raw,
      normalized: syllables.join('-'),
      syllables,
      stressed,
      syllableCount: syllables.length,
    },
  }
}

// ---------------------------------------------------------------------------
// Validation and row planning
// ---------------------------------------------------------------------------

export interface VoiceCaptureCreateInput {
  title?: unknown
  kind?: unknown
  mime?: unknown
  bytes?: unknown
  durationMs?: unknown
  recordedAt?: unknown
}

/** Exactly the columns the server writes on create. No client field passes through. */
export interface VoiceCaptureInsertRow {
  id: string
  user_id: string
  title: string
  capture_kind: VoiceCaptureKind
  audio_bucket: string
  audio_object_path: string
  audio_mime: VoiceCaptureMime
  audio_bytes: number
  duration_ms: number
  duration_source: 'client'
  audio_status: 'pending'
  recorded_at: string | null
  phonetic_text: string
  phonetic_normalized: string
  phonetic_syllables: string[]
  phonetic_stress: number[]
  phonetic_origin: 'manual'
  annotation: string
  personal_lexicon_entry_id: null
}

export interface VoiceCapturePatch {
  title?: string
  phonetic_text?: string
  phonetic_normalized?: string
  phonetic_syllables?: string[]
  phonetic_stress?: number[]
  phonetic_origin?: 'manual'
  annotation?: string
  personal_lexicon_entry_id?: string | null
  annotated_at?: string
  audio_status?: VoiceCaptureStatus
  audio_bytes?: number
  finalized_at?: string | null
}

export interface VoiceCapturePatchPlan {
  update: VoiceCapturePatch
  /** True when the patch touched the user's own annotation or its lexicon link. */
  annotated: boolean
}

function cleanTitle(value: unknown): string {
  if (value === undefined || value === null || value === '') {
    return VOICE_CAPTURE_DEFAULT_TITLE
  }
  if (typeof value !== 'string') {
    throw new VoiceCaptureValidationError('A title must be text.')
  }
  const title = value.normalize('NFC').trim()
  if (title.length === 0) return VOICE_CAPTURE_DEFAULT_TITLE
  if (title.length > VOICE_CAPTURE_TITLE_MAX) {
    throw new VoiceCaptureValidationError(
      `A title may be at most ${VOICE_CAPTURE_TITLE_MAX} characters.`,
    )
  }
  return title
}

function cleanRecordedAt(value: unknown, now: Date): string | null {
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'string') {
    throw new VoiceCaptureValidationError('recordedAt must be an ISO date string.')
  }
  const parsed = Date.parse(value)
  if (!Number.isFinite(parsed)) {
    throw new VoiceCaptureValidationError('recordedAt is not a valid date.')
  }
  // A device clock can drift, but a recording from the future is a bug or a
  // forged field, and the row should not claim it.
  if (parsed > now.getTime() + 5 * 60 * 1000) {
    throw new VoiceCaptureValidationError('recordedAt cannot be in the future.')
  }
  return new Date(parsed).toISOString()
}

function cleanInteger(
  value: unknown,
  label: string,
  min: number,
  max: number,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || !Number.isInteger(value)) {
    throw new VoiceCaptureValidationError(`${label} must be a whole number.`)
  }
  if (value < min || value > max) {
    throw new VoiceCaptureValidationError(`${label} must be between ${min} and ${max}.`)
  }
  return value
}

/**
 * Build the create payload.
 *
 * The owner is an argument, never a field: a request body's `userId` is not
 * read here at all, so there is no path by which a caller can nominate another
 * account as the owner of a capture.
 */
export function planVoiceCaptureCreate(
  userId: string,
  captureId: string,
  input: VoiceCaptureCreateInput,
  now: Date = new Date(),
): VoiceCaptureInsertRow {
  if (!isUuid(userId)) {
    throw new VoiceCaptureValidationError('A valid owner id is required.')
  }
  if (!isUuid(captureId)) {
    throw new VoiceCaptureValidationError('A valid capture id is required.')
  }

  const mime = normalizeAudioMime(input.mime)
  if (!mime) {
    throw new VoiceCaptureValidationError(
      `Unsupported audio type. Allowed: ${VOICE_CAPTURE_ALLOWED_MIME_TYPES.join(', ')}.`,
    )
  }

  const bytes = cleanInteger(input.bytes, 'Audio size', 1, VOICE_CAPTURE_MAX_BYTES)
  const durationMs = cleanInteger(
    input.durationMs,
    'Duration',
    1,
    VOICE_CAPTURE_MAX_DURATION_MS,
  )

  const kind = input.kind ?? 'upload'
  if (typeof kind !== 'string' || !(VOICE_CAPTURE_KINDS as readonly string[]).includes(kind)) {
    throw new VoiceCaptureValidationError('Capture kind must be "upload" or "live".')
  }

  return {
    id: captureId.toLowerCase(),
    user_id: userId.toLowerCase(),
    title: cleanTitle(input.title),
    capture_kind: kind as VoiceCaptureKind,
    audio_bucket: VOICE_CAPTURE_BUCKET,
    audio_object_path: captureAudioObjectPath(userId, captureId, mime),
    audio_mime: mime,
    audio_bytes: bytes,
    duration_ms: durationMs,
    // The browser reports this. There is no server-side probe in this slice, so
    // the row says so rather than presenting it as measured by Veritas.
    duration_source: 'client',
    audio_status: 'pending',
    recorded_at: cleanRecordedAt(input.recordedAt, now),
    phonetic_text: '',
    phonetic_normalized: '',
    phonetic_syllables: [],
    phonetic_stress: [],
    phonetic_origin: 'manual',
    annotation: '',
    personal_lexicon_entry_id: null,
  }
}

/**
 * Build an update payload from only the fields present. `undefined` means "do
 * not touch", an empty string means "clear" (a user may erase their notation
 * without losing the audio).
 */
export function planVoiceCapturePatch(
  input: {
    title?: unknown
    phoneticText?: unknown
    annotation?: unknown
    personalLexiconEntryId?: unknown
  },
  now: Date = new Date(),
): VoiceCapturePatchPlan {
  const update: VoiceCapturePatch = {}
  let annotated = false

  if (input.title !== undefined) {
    update.title = cleanTitle(input.title)
  }

  if (input.phoneticText !== undefined) {
    const parsed = parsePhoneticNotation(input.phoneticText)
    if (!parsed.ok) throw new VoiceCaptureValidationError(parsed.error)
    update.phonetic_text = parsed.notation.text
    update.phonetic_normalized = parsed.notation.normalized
    update.phonetic_syllables = parsed.notation.syllables
    update.phonetic_stress = parsed.notation.stressed
    // Re-asserted on write; the column itself only accepts 'manual'.
    update.phonetic_origin = 'manual'
    annotated = true
  }

  if (input.annotation !== undefined) {
    if (typeof input.annotation !== 'string') {
      throw new VoiceCaptureValidationError('Your gloss must be text.')
    }
    const annotation = input.annotation.normalize('NFC').trim()
    if (annotation.length > VOICE_CAPTURE_ANNOTATION_MAX) {
      throw new VoiceCaptureValidationError(
        `Your gloss may be at most ${VOICE_CAPTURE_ANNOTATION_MAX} characters.`,
      )
    }
    update.annotation = annotation
    annotated = true
  }

  if (input.personalLexiconEntryId !== undefined) {
    const link = input.personalLexiconEntryId
    if (link === null || link === '') {
      update.personal_lexicon_entry_id = null
    } else if (isUuid(link)) {
      update.personal_lexicon_entry_id = link.toLowerCase()
    } else {
      throw new VoiceCaptureValidationError('A personal lexicon entry id must be a UUID.')
    }
    annotated = true
  }

  if (annotated) update.annotated_at = now.toISOString()

  return { update, annotated }
}

/**
 * The only fields `finalize` may write. Kept separate from
 * `planVoiceCapturePatch` so the user-facing PATCH can never mark its own audio
 * present or change its size.
 */
export function planVoiceCaptureFinalize(
  storedBytes: number,
  now: Date = new Date(),
): VoiceCapturePatch {
  const bytes = cleanInteger(storedBytes, 'Stored audio size', 1, VOICE_CAPTURE_MAX_BYTES)
  return {
    audio_status: 'present',
    audio_bytes: bytes,
    finalized_at: now.toISOString(),
  }
}

// ---------------------------------------------------------------------------
// The response contract
// ---------------------------------------------------------------------------

/**
 * The exact shape every capture endpoint may return. `toVoiceCaptureDto` builds
 * it field by field, so a database column added later (or a stray JSON field)
 * cannot leak into a response by accident.
 */
export interface VoiceCaptureDto {
  id: string
  title: string
  kind: VoiceCaptureKind
  durationMs: number
  durationSource: 'client'
  recordedAt: string | null
  uploadedAt: string | null
  audioStatus: VoiceCaptureStatus
  mime: string
  bytes: number
  phonetic: {
    text: string
    normalized: string
    syllables: string[]
    stressed: number[]
  }
  annotation: string
  personalLexiconEntryId: string | null
  annotatedAt: string | null
  createdAt: string
  updatedAt: string
}

export const VOICE_CAPTURE_DTO_KEYS = [
  'id',
  'title',
  'kind',
  'durationMs',
  'durationSource',
  'recordedAt',
  'uploadedAt',
  'audioStatus',
  'mime',
  'bytes',
  'phonetic',
  'annotation',
  'personalLexiconEntryId',
  'annotatedAt',
  'createdAt',
  'updatedAt',
] as const

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

function numberArray(value: unknown): number[] {
  return Array.isArray(value)
    ? value
        .map((item) => Number(item))
        .filter((item) => Number.isInteger(item) && item >= 0)
    : []
}

function statusOf(value: unknown): VoiceCaptureStatus {
  return (VOICE_CAPTURE_STATUSES as readonly string[]).includes(String(value))
    ? (String(value) as VoiceCaptureStatus)
    : 'pending'
}

/** Map a database row (snake_case) onto the whitelisted response shape. */
export function toVoiceCaptureDto(row: Record<string, unknown>): VoiceCaptureDto {
  const phoneticText = text(row.phonetic_text)
  return {
    id: text(row.id),
    title: text(row.title) || VOICE_CAPTURE_DEFAULT_TITLE,
    kind: row.capture_kind === 'live' ? 'live' : 'upload',
    durationMs: Number(row.duration_ms ?? 0),
    // Only 'client' exists today: no server probe has measured the duration.
    durationSource: 'client',
    recordedAt: typeof row.recorded_at === 'string' ? row.recorded_at : null,
    uploadedAt: typeof row.finalized_at === 'string' ? row.finalized_at : null,
    audioStatus: statusOf(row.audio_status),
    mime: text(row.audio_mime),
    bytes: Number(row.audio_bytes ?? 0),
    phonetic: {
      text: phoneticText,
      normalized: text(row.phonetic_normalized),
      syllables: stringArray(row.phonetic_syllables),
      stressed: numberArray(row.phonetic_stress),
    },
    annotation: text(row.annotation),
    personalLexiconEntryId:
      typeof row.personal_lexicon_entry_id === 'string' && row.personal_lexicon_entry_id.length > 0
        ? row.personal_lexicon_entry_id
        : null,
    annotatedAt: typeof row.annotated_at === 'string' ? row.annotated_at : null,
    createdAt: text(row.created_at),
    updatedAt: text(row.updated_at),
  }
}

/**
 * Keys that would mean the response is smuggling an interpretation out of the
 * audio. There is no such field, and no endpoint may add one: every capture
 * response passes through `assertNoMeaningFields`, and
 * tests/voice-capture/anti-hallucination.test.ts exercises that on every route.
 */
export const FORBIDDEN_MEANING_KEY = /transcri|translat|interpret|machineGloss|predictedMeaning|asrText|rawText/i

export class VoiceCaptureMeaningLeakError extends Error {
  constructor(key: string) {
    super(
      `Refusing to return "${key}": Veritas does not transcribe or translate captured audio.`,
    )
    this.name = 'VoiceCaptureMeaningLeakError'
  }
}

/**
 * Recursively reject any response key that would present generated meaning as
 * content. This is intentionally a runtime check, not a comment: a future
 * contributor who adds a `translation` field to a DTO gets a 500 in the test
 * suite and in production instead of shipping it.
 */
export function assertNoMeaningFields(value: unknown, path = '$'): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoMeaningFields(item, `${path}[${index}]`))
    return
  }
  if (typeof value !== 'object' || value === null) return

  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    if (FORBIDDEN_MEANING_KEY.test(key)) {
      throw new VoiceCaptureMeaningLeakError(`${path}.${key}`)
    }
    assertNoMeaningFields(child, `${path}.${key}`)
  }
}

/**
 * Keys a client may send. Anything else is refused rather than ignored, so a
 * caller cannot believe it set an owner, a storage path, or a translation.
 */
export const VOICE_CAPTURE_CREATE_BODY_KEYS = [
  'title',
  'kind',
  'mime',
  'bytes',
  'durationMs',
  'recordedAt',
] as const

export const VOICE_CAPTURE_PATCH_BODY_KEYS = [
  'title',
  'phoneticText',
  'annotation',
  'personalLexiconEntryId',
] as const

export class VoiceCaptureUnknownFieldError extends Error {
  constructor(key: string) {
    super(`Unknown field "${key}".`)
    this.name = 'VoiceCaptureUnknownFieldError'
  }
}

/** Reject unknown keys. Error messages name the field, never its value. */
export function assertKnownFields(
  body: Record<string, unknown>,
  allowed: readonly string[],
): void {
  for (const key of Object.keys(body)) {
    if (!allowed.includes(key)) throw new VoiceCaptureUnknownFieldError(key)
  }
}

/** The specific message for a client that tried to set an owner. */
export function isOwnerField(key: string): boolean {
  return key === 'userId' || key === 'user_id' || key === 'owner' || key === 'ownerId'
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * A path is only ever derived from ids the server already holds. This helper
 * exists for tests and for the read path to assert the invariant instead of
 * trusting a stored string.
 */
export function isCaptureObjectPathFor(
  objectPath: unknown,
  userId: string,
  captureId: string,
): boolean {
  if (!capturePathMatches(objectPath, userId, captureId)) return false
  if (typeof objectPath !== 'string') return false
  const mime = objectPath.split('.').pop() ?? ''
  return ['webm', 'ogg', 'm4a', 'mp4', 'mp3', 'wav'].includes(mime)
}

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import {
  InvalidJsonBodyError,
  RequestBodyTooLargeError,
  readBoundedJsonBody,
} from '@/lib/security/request-body'

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase credentials are not configured for commentary feedback endpoint.')
}

const supabase = createClient(supabaseUrl, supabaseKey)

/**
 * This route is intentionally anonymous (the proxy's `commentary-feedback`
 * policy covers abuse). The threat here is payload size/shape: the row is
 * written with the service-role key and `user_context` is caller-controlled.
 */
const MAX_BODY_BYTES = 16 * 1024 // 16 KiB for the whole JSON envelope
const MAX_COMMENTARY_ID_LENGTH = 200
const MAX_PASSAGE_LENGTH = 300
const MAX_NOTES_LENGTH = 4000
const MAX_GENERATION_DATE_LENGTH = 40
const MAX_USER_CONTEXT_BYTES = 4096
const MAX_USER_CONTEXT_DEPTH = 4
const MAX_USER_CONTEXT_KEYS = 50
const MAX_USER_CONTEXT_ARRAY = 50
const MAX_USER_CONTEXT_STRING = 500
const MAX_USER_CONTEXT_KEY_LENGTH = 200

interface FeedbackBody {
  commentaryId?: string
  passage?: string
  rating?: number
  notes?: string
  generationDate?: string
  userContext?: Record<string, unknown>
}

type BoundedString =
  | { ok: true; value: string | null }
  | { ok: false }

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Optional string: missing/null/blank becomes null; over the cap is invalid. */
function readOptionalString(value: unknown, maxLength: number): BoundedString {
  if (value === undefined || value === null) return { ok: true, value: null }
  if (typeof value !== 'string') return { ok: false }

  const trimmed = value.trim()
  if (trimmed.length === 0) return { ok: true, value: null }
  if (trimmed.length > maxLength) return { ok: false }
  return { ok: true, value: trimmed }
}

/**
 * Validate `userContext` structurally before it reaches a jsonb column:
 * bounded depth, key count, array length, string length and total bytes.
 * Unknown JSON types (functions, undefined, NaN, cycles) are rejected.
 */
function sanitizeUserContext(
  value: unknown,
  depth = 0,
): { ok: true; value: unknown } | { ok: false } {
  if (value === null) return { ok: true, value: null }

  switch (typeof value) {
    case 'string':
      return value.length <= MAX_USER_CONTEXT_STRING
        ? { ok: true, value }
        : { ok: false }
    case 'boolean':
      return { ok: true, value }
    case 'number':
      return Number.isFinite(value) ? { ok: true, value } : { ok: false }
    case 'object':
      break
    default:
      return { ok: false }
  }

  if (depth > MAX_USER_CONTEXT_DEPTH) return { ok: false }

  if (Array.isArray(value)) {
    if (value.length > MAX_USER_CONTEXT_ARRAY) return { ok: false }
    const result: unknown[] = []
    for (const entry of value) {
      const sanitized = sanitizeUserContext(entry, depth + 1)
      if (!sanitized.ok) return { ok: false }
      result.push(sanitized.value)
    }
    return { ok: true, value: result }
  }

  if (!isPlainObject(value)) return { ok: false }

  const entries = Object.entries(value)
  if (entries.length > MAX_USER_CONTEXT_KEYS) return { ok: false }

  const result: Record<string, unknown> = {}
  for (const [key, entry] of entries) {
    if (key.length === 0 || key.length > MAX_USER_CONTEXT_KEY_LENGTH) {
      return { ok: false }
    }
    const sanitized = sanitizeUserContext(entry, depth + 1)
    if (!sanitized.ok) return { ok: false }
    result[key] = sanitized.value
  }
  return { ok: true, value: result }
}

function contextByteLength(value: unknown): number | null {
  try {
    return new TextEncoder().encode(JSON.stringify(value)).byteLength
  } catch {
    // e.g. a cycle a hand-built request could smuggle in; JSON bodies cannot
    // produce one, but never pass an unserialisable value to the insert.
    return null
  }
}

function payloadError(error: string) {
  return NextResponse.json({ success: false, error }, { status: 400 })
}

export async function POST(req: NextRequest) {
  try {
    let parsed: unknown
    try {
      parsed = await readBoundedJsonBody(req, MAX_BODY_BYTES)
    } catch (error) {
      if (error instanceof RequestBodyTooLargeError) {
        return NextResponse.json(
          { success: false, error: 'Request body is too large.' },
          { status: 413 },
        )
      }
      if (error instanceof InvalidJsonBodyError) {
        return payloadError('Request body must be valid JSON.')
      }
      throw error
    }

    if (!isPlainObject(parsed)) {
      return payloadError('Request body must be a JSON object.')
    }

    const body = parsed as FeedbackBody

    const commentaryId = readOptionalString(body.commentaryId, MAX_COMMENTARY_ID_LENGTH)
    const passage = readOptionalString(body.passage, MAX_PASSAGE_LENGTH)
    const notes = readOptionalString(body.notes, MAX_NOTES_LENGTH)
    const generationDateRaw = readOptionalString(
      body.generationDate,
      MAX_GENERATION_DATE_LENGTH,
    )

    if (!commentaryId.ok || !passage.ok || !notes.ok || !generationDateRaw.ok) {
      return payloadError('One or more fields are invalid or too long.')
    }

    if (!commentaryId.value || !passage.value) {
      return NextResponse.json(
        { success: false, error: 'commentaryId and passage are required.' },
        { status: 400 },
      )
    }

    const rating =
      typeof body.rating === 'number' && Number.isFinite(body.rating)
        ? Math.round(body.rating)
        : null

    if (body.rating !== undefined && body.rating !== null && rating === null) {
      return payloadError('rating must be a number when provided.')
    }

    if (rating !== null && (rating < 1 || rating > 5)) {
      return NextResponse.json(
        { success: false, error: 'rating must be between 1 and 5 when provided.' },
        { status: 400 },
      )
    }

    const generationDate =
      generationDateRaw.value && !Number.isNaN(Date.parse(generationDateRaw.value))
        ? generationDateRaw.value
        : null

    let userContext: Record<string, unknown> | null = null
    if (body.userContext !== undefined && body.userContext !== null) {
      // The column is jsonb and the field is documented as an object; an array
      // or scalar is a shape error, not something to wrap in another object.
      if (!isPlainObject(body.userContext)) {
        return payloadError('userContext must be a JSON object.')
      }

      const sanitized = sanitizeUserContext(body.userContext)
      if (!sanitized.ok || !isPlainObject(sanitized.value)) {
        return payloadError('userContext is invalid or too large.')
      }
      const bytes = contextByteLength(sanitized.value)
      if (bytes === null || bytes > MAX_USER_CONTEXT_BYTES) {
        return payloadError('userContext is invalid or too large.')
      }
      userContext = sanitized.value
    }

    const { error } = await supabase.from('commentary_feedback').insert({
      commentary_id: commentaryId.value,
      passage: passage.value,
      rating,
      generation_date: generationDate ? generationDate.slice(0, 10) : null,
      notes: notes.value,
      user_context: userContext,
    })

    if (error) {
      console.error('Failed to store commentary feedback:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to record feedback.' },
        { status: 500 },
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Commentary feedback error:', error)
    return NextResponse.json(
      { success: false, error: 'Unexpected error' },
      { status: 500 },
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    const passage = req.nextUrl.searchParams.get('passage')?.trim()
    if (!passage) {
      return NextResponse.json(
        { success: false, error: 'Passage query parameter is required.' },
        { status: 400 },
      )
    }

    if (passage.length > MAX_PASSAGE_LENGTH) {
      return NextResponse.json(
        { success: false, error: 'Passage query parameter is too long.' },
        { status: 400 },
      )
    }

    const { data, error } = await supabase
      .from('commentary_feedback')
      .select('rating', { count: 'exact' })
      .eq('passage', passage)

    if (error) {
      console.error('Failed to load feedback summary:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to load feedback summary.' },
        { status: 500 },
      )
    }

    const count = data?.length ?? 0
    const avg =
      count > 0
        ? data!.reduce((sum, row) => sum + (row.rating ?? 0), 0) / count
        : 0

    return NextResponse.json({
      success: true,
      passage,
      averageRating: avg,
      ratingCount: count,
    })
  } catch (error) {
    console.error('Feedback summary error:', error)
    return NextResponse.json(
      { success: false, error: 'Unexpected error' },
      { status: 500 },
    )
  }
}

/**
 * Response helpers for every /api/capture route.
 *
 * Two guarantees live here rather than in each handler:
 *
 *   1. No capture response is cacheable by a shared cache. Voice is private.
 *   2. No capture response may contain an interpretive field. `captureJson`
 *      runs `assertNoMeaningFields` on the whole payload before it is sent, so
 *      a future `translation`/`transcript` key fails loudly instead of shipping.
 *
 * Request parsing is strict for the same reason: unknown keys are refused, not
 * ignored, because silently dropping `translation` would let a client believe
 * it asked for one and silently dropping `user_id` would hide an attempt to set
 * the owner.
 */

import { NextResponse } from 'next/server'

import { logger } from '@/lib/logger'
import {
  FORBIDDEN_MEANING_KEY,
  VoiceCaptureUnknownFieldError,
  VoiceCaptureValidationError,
  assertKnownFields,
  assertNoMeaningFields,
  isOwnerField,
  isPlainObject,
} from '@/lib/services/voice-capture'
import { VOICE_CAPTURE_NOT_INSTALLED_MESSAGE } from '@/lib/services/voice-capture-server'

/** The only JSON constructor a capture route may use. Never cache voice. */
export function captureJson(payload: unknown, init?: ResponseInit): NextResponse {
  assertNoMeaningFields(payload)
  const headers = new Headers(init?.headers)
  headers.set('Cache-Control', 'private, no-store')
  return NextResponse.json(payload, { ...init, headers })
}

export type CaptureBodyResult =
  | { ok: true; body: Record<string, unknown> }
  | { ok: false; response: NextResponse }

/** Parse a JSON object body and refuse unknown or interpretive keys. */
export async function readCaptureBody(
  request: Request,
  allowedKeys: readonly string[],
): Promise<CaptureBodyResult> {
  let parsed: unknown
  try {
    parsed = await request.json()
  } catch {
    return {
      ok: false,
      response: captureJson({ success: false, error: 'Send a JSON object.' }, { status: 400 }),
    }
  }

  if (!isPlainObject(parsed)) {
    return {
      ok: false,
      response: captureJson(
        { success: false, error: 'Send a JSON object.' },
        { status: 400 },
      ),
    }
  }

  for (const key of Object.keys(parsed)) {
    if (isOwnerField(key)) {
      return {
        ok: false,
        response: captureJson(
          {
            success: false,
            error: 'The owner of a capture always comes from your session, never from the request.',
          },
          { status: 400 },
        ),
      }
    }
    if (FORBIDDEN_MEANING_KEY.test(key)) {
      return {
        ok: false,
        response: captureJson(
          {
            success: false,
            error: `This endpoint does not accept “${key}”. Veritas does not transcribe or translate captured audio; the phonetic notation and the gloss are yours.`,
          },
          { status: 400 },
        ),
      }
    }
  }

  try {
    assertKnownFields(parsed, allowedKeys)
  } catch (error) {
    if (error instanceof VoiceCaptureUnknownFieldError) {
      return {
        ok: false,
        response: captureJson({ success: false, error: error.message }, { status: 400 }),
      }
    }
    throw error
  }

  return { ok: true, body: parsed }
}

/**
 * One place that turns a thrown error into an honest status:
 * a validation problem is 400, an un-applied migration is 503 with the exact
 * file to run, and anything else is logged and answered 500 without echoing
 * internals.
 */
export function captureErrorResponse(error: unknown): NextResponse {
  if (error instanceof VoiceCaptureValidationError) {
    return captureJson({ success: false, error: error.message }, { status: 400 })
  }

  const message = error instanceof Error ? error.message : String(error)

  if (message === VOICE_CAPTURE_NOT_INSTALLED_MESSAGE) {
    return captureJson(
      {
        success: false,
        available: false,
        error: VOICE_CAPTURE_NOT_INSTALLED_MESSAGE,
      },
      { status: 503 },
    )
  }

  logger.error('Voice capture request failed:', error)
  return captureJson(
    { success: false, error: 'The capture request could not be completed.' },
    { status: 500 },
  )
}

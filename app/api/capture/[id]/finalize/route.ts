/**
 * /api/capture/[id]/finalize
 *
 * Called after the browser has uploaded the bytes to the signed URL. This is
 * the point where the row stops being a reservation and becomes a capture:
 *
 *   * ownership is read through the user-scoped client (404 otherwise),
 *   * the stored path must still be `{owner}/{capture}/source.*`,
 *   * Storage is asked what actually arrived (size and type) instead of trusting
 *     the client's numbers,
 *   * an oversize object is refused (`413`) and the row stays `pending`,
 *   * an object whose type conflicts with the row is refused (`415`).
 *
 * Duration is not re-probed: no `ffprobe` exists in this runtime, and the row
 * records `duration_source = 'client'` so the UI says "reported by your browser"
 * rather than implying Veritas measured it.
 */

import { NextRequest } from 'next/server'

import { logger } from '@/lib/logger'
import {
  capturePathMatches,
  isUuid,
  normalizeAudioMime,
  planVoiceCaptureFinalize,
  toVoiceCaptureDto,
  VOICE_CAPTURE_MAX_BYTES,
} from '@/lib/services/voice-capture'
import {
  getStoredCaptureObject,
  getVoiceCapture,
  requireVoiceCaptureUser,
  updateVoiceCapture,
} from '@/lib/services/voice-capture-server'

import { captureErrorResponse, captureJson } from '../../respond'

export const dynamic = 'force-dynamic'

interface CaptureRouteContext {
  params: Promise<{ id: string }>
}

const NOT_FOUND = { success: false, error: 'Capture not found.' } as const

export async function POST(_request: NextRequest, context: CaptureRouteContext) {
  const auth = await requireVoiceCaptureUser()
  if (!auth.ok) return captureJson({ success: false, error: auth.message }, { status: auth.status })

  const { id } = await context.params
  if (!isUuid(id)) return captureJson(NOT_FOUND, { status: 404 })

  try {
    const row = await getVoiceCapture(auth.client, auth.userId, id)
    if (!row) return captureJson(NOT_FOUND, { status: 404 })

    // Idempotent: a retried finalize must not be an error, and must not mint a
    // second object or overwrite the stored metadata.
    if (row.audio_status === 'present' && Number(row.audio_bytes) > 0) {
      return captureJson({ success: true, capture: toVoiceCaptureDto(row) })
    }

    const objectPath = row.audio_object_path
    if (!capturePathMatches(objectPath, auth.userId, id)) {
      logger.error('Refusing to finalize a capture with an unexpected object path.', {
        captureId: row.id,
      })
      return captureJson(
        { success: false, error: 'This capture\u2019s stored audio path failed its ownership check.' },
        { status: 500 },
      )
    }

    const stored = await getStoredCaptureObject(String(objectPath), auth.userId, id)
    if (!stored) {
      return captureJson(
        {
          success: false,
          error: 'No uploaded audio was found for this capture. Upload it, then finalize again.',
        },
        { status: 409 },
      )
    }

    if (stored.bytes > VOICE_CAPTURE_MAX_BYTES) {
      return captureJson(
        {
          success: false,
          error: `Audio may be at most ${VOICE_CAPTURE_MAX_BYTES} bytes. Nothing was finalized.`,
        },
        { status: 413 },
      )
    }

    const storedMime = normalizeAudioMime(stored.mime)
    if (stored.mime && !storedMime) {
      return captureJson(
        { success: false, error: 'The uploaded object is not an allowed audio type.' },
        { status: 415 },
      )
    }
    if (storedMime && storedMime !== row.audio_mime) {
      return captureJson(
        {
          success: false,
          error: 'The uploaded object\u2019s type does not match the type this capture reserved.',
        },
        { status: 415 },
      )
    }

    const updated = await updateVoiceCapture(
      auth.client,
      auth.userId,
      id,
      planVoiceCaptureFinalize(stored.bytes),
    )

    if (!updated) return captureJson(NOT_FOUND, { status: 404 })
    return captureJson({ success: true, capture: toVoiceCaptureDto(updated) })
  } catch (error) {
    return captureErrorResponse(error)
  }
}

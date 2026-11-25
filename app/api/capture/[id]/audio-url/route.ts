/**
 * /api/capture/[id]/audio-url
 *
 * Mints a 120-second signed playback URL for one capture. Three checks happen
 * before Storage is touched, in this order:
 *
 *   1. the caller is signed in;
 *   2. the row was read through the user-scoped client filtered by
 *      `user_id = auth.uid()`, so another user's id is indistinguishable from a
 *      nonexistent one (404);
 *   3. the stored path still matches `{owner}/{capture}/source.*` for THIS user
 *      and THIS capture (`capturePathMatches`).
 *
 * Only then does the service-role client mint the URL. The URL is a bearer
 * token, so it is never stored, never logged, and the response is
 * `private, no-store`.
 *
 * A FAILED MINT IS TWO DIFFERENT ANSWERS
 *
 *   `missing-object`  Storage said the object does not exist. This route then
 *                     moves the row `present` -> `missing` (conditional on
 *                     `audio_status = 'present'`, so repeated probes are
 *                     idempotent) and answers 410 with the missing copy. The
 *                     client refetches and stops offering Listen. The write
 *                     lives here, not inside a GET someone might treat as a
 *                     probe, and only the explicit playback request can
 *                     trigger it.
 *   `unavailable`     a 5xx, 401/403, timeout or unclassified answer. Status
 *                     503 is unchanged: the row stays `present` and the client
 *                     keeps its retry affordance.
 */

import { NextRequest } from 'next/server'

import { logger } from '@/lib/logger'
import {
  capturePathMatches,
  isUuid,
  VOICE_CAPTURE_PLAYBACK_TTL_SECONDS,
} from '@/lib/services/voice-capture'
import {
  getVoiceCapture,
  markCaptureAudioMissing,
  mintCapturePlaybackUrl,
  requireVoiceCaptureUser,
} from '@/lib/services/voice-capture-server'

import { captureErrorResponse, captureJson } from '../../respond'

export const dynamic = 'force-dynamic'

interface CaptureRouteContext {
  params: Promise<{ id: string }>
}

const NOT_FOUND = { success: false, error: 'Capture not found.' } as const

export async function GET(_request: NextRequest, context: CaptureRouteContext) {
  const auth = await requireVoiceCaptureUser()
  if (!auth.ok) return captureJson({ success: false, error: auth.message }, { status: auth.status })

  const { id } = await context.params
  if (!isUuid(id)) return captureJson(NOT_FOUND, { status: 404 })

  try {
    const row = await getVoiceCapture(auth.client, auth.userId, id)
    if (!row) return captureJson(NOT_FOUND, { status: 404 })

    if (row.audio_status !== 'present') {
      return captureJson(
        {
          success: false,
          audioStatus: row.audio_status === 'missing' ? 'missing' : 'pending',
          error:
            row.audio_status === 'missing'
              ? 'The audio for this capture is no longer stored. Your notation and gloss are unaffected.'
              : 'This capture has not finished uploading yet.',
        },
        { status: 409 },
      )
    }

    const objectPath = row.audio_object_path
    if (!capturePathMatches(objectPath, auth.userId, id)) {
      logger.error('Refusing to mint a URL for a capture with an unexpected object path.', {
        captureId: row.id,
      })
      return captureJson(
        { success: false, error: 'This capture\u2019s stored audio path failed its ownership check.' },
        { status: 500 },
      )
    }

    const minted = await mintCapturePlaybackUrl(
      String(objectPath),
      VOICE_CAPTURE_PLAYBACK_TTL_SECONDS,
    )

    if (!minted.ok) {
      // Only a definitive "no such object" may move the row. A 5xx, a 403, a
      // timeout or an unclassifiable answer keeps `present` and the retry
      // affordance, because the bytes may still be there.
      if (minted.reason === 'missing-object') {
        await markCaptureAudioMissing(auth.client, auth.userId, id)
        // 410 is distinct from the 404 "capture not found" and from the 503
        // transient answer, so the client can stop offering Listen and
        // refetch the row's honest state.
        return captureJson(
          {
            success: false,
            audioStatus: 'missing',
            missing: true,
            error:
              'The audio for this capture is no longer stored. Your notation and gloss are unaffected.',
          },
          { status: 410 },
        )
      }

      return captureJson(
        { success: false, error: 'The audio is temporarily unavailable. Try again shortly.' },
        { status: 503 },
      )
    }

    return captureJson({
      success: true,
      url: minted.url,
      expiresInSeconds: VOICE_CAPTURE_PLAYBACK_TTL_SECONDS,
    })
  } catch (error) {
    return captureErrorResponse(error)
  }
}

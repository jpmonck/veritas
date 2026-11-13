/**
 * /api/capture/[id]
 *
 * GET    - one capture's metadata and the user's own notation/gloss.
 * PATCH  - edit the title, the phonetic notation, the gloss, or the personal
 *          lexicon link. Clearing the notation leaves the audio untouched.
 * DELETE - delete the stored object first, then the row. If the object cannot
 *          be removed the row is kept and the caller gets an error, because a
 *          deleted row with surviving private audio is the one outcome this
 *          feature must never produce silently.
 *
 * `params` is a promise in Next 16 (see
 * node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md).
 * A capture that does not exist and one owned by somebody else are both 404, so
 * the route cannot be used to enumerate other users' capture ids.
 */

import { NextRequest } from 'next/server'

import { logger } from '@/lib/logger'
import {
  capturePathMatches,
  isUuid,
  planVoiceCapturePatch,
  toVoiceCaptureDto,
  VOICE_CAPTURE_PATCH_BODY_KEYS,
  VoiceCaptureValidationError,
} from '@/lib/services/voice-capture'
import {
  deleteVoiceCapture,
  getVoiceCapture,
  removeCaptureObject,
  requireVoiceCaptureUser,
  updateVoiceCapture,
} from '@/lib/services/voice-capture-server'

import { captureErrorResponse, captureJson, readCaptureBody } from '../respond'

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
    return captureJson({ success: true, capture: toVoiceCaptureDto(row) })
  } catch (error) {
    return captureErrorResponse(error)
  }
}

export async function PATCH(request: NextRequest, context: CaptureRouteContext) {
  const auth = await requireVoiceCaptureUser()
  if (!auth.ok) return captureJson({ success: false, error: auth.message }, { status: auth.status })

  const { id } = await context.params
  if (!isUuid(id)) return captureJson(NOT_FOUND, { status: 404 })

  const parsed = await readCaptureBody(request, VOICE_CAPTURE_PATCH_BODY_KEYS)
  if (!parsed.ok) return parsed.response

  let update
  try {
    const plan = planVoiceCapturePatch(parsed.body)
    update = plan.update
  } catch (error) {
    if (error instanceof VoiceCaptureValidationError) {
      return captureJson({ success: false, error: error.message }, { status: 400 })
    }
    return captureErrorResponse(error)
  }

  if (Object.keys(update).length === 0) {
    return captureJson(
      { success: false, error: 'Nothing to update. Send a title, phoneticText, annotation or personalLexiconEntryId.' },
      { status: 400 },
    )
  }

  try {
    const row = await updateVoiceCapture(auth.client, auth.userId, id, update)
    if (!row) return captureJson(NOT_FOUND, { status: 404 })
    return captureJson({ success: true, capture: toVoiceCaptureDto(row) })
  } catch (error) {
    return captureErrorResponse(error)
  }
}

export async function DELETE(_request: NextRequest, context: CaptureRouteContext) {
  const auth = await requireVoiceCaptureUser()
  if (!auth.ok) return captureJson({ success: false, error: auth.message }, { status: auth.status })

  const { id } = await context.params
  if (!isUuid(id)) return captureJson(NOT_FOUND, { status: 404 })

  try {
    const row = await getVoiceCapture(auth.client, auth.userId, id)
    if (!row) return captureJson(NOT_FOUND, { status: 404 })

    const objectPath = row.audio_object_path
    const hasObject = row.audio_status === 'present' || row.audio_status === 'pending'

    if (hasObject) {
      // The path shape is an invariant written by the create route. A row that
      // fails it is corruption, not a reason to delete a path we cannot verify.
      if (!capturePathMatches(objectPath, auth.userId, String(row.id))) {
        logger.error('Refusing to delete a capture object with an unexpected path.', {
          captureId: row.id,
        })
        return captureJson(
          {
            success: false,
            error: 'This capture\u2019s stored audio path failed its ownership check. Nothing was deleted.',
          },
          { status: 500 },
        )
      }

      const removal = await removeCaptureObject(String(objectPath))
      if (!removal.ok) {
        return captureJson({ success: false, error: removal.message }, { status: 502 })
      }
    }

    const deleted = await deleteVoiceCapture(auth.client, auth.userId, id)
    if (!deleted.ok) return captureJson(NOT_FOUND, { status: 404 })

    return captureJson({ success: true, deleted: true })
  } catch (error) {
    return captureErrorResponse(error)
  }
}

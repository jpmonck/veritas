/**
 * /api/capture
 *
 * GET  - the signed-in user's captures, newest first.
 * POST - create one capture and return a short-lived signed UPLOAD URL.
 *
 * The upload is direct-to-Storage on purpose: a ten-minute recording can exceed
 * the serverless request-body limit, so the route only reserves a server-chosen
 * path (`{user_id}/{capture_id}/source.{ext}`) and hands back a ticket for it.
 * The row starts as `pending`; `POST /api/capture/[id]/finalize` verifies that
 * something actually arrived before the UI offers playback.
 *
 * There is no anonymous path. A capture is private by construction.
 */

import { randomUUID } from 'crypto'

import { NextRequest } from 'next/server'

import {
  planVoiceCaptureCreate,
  toVoiceCaptureDto,
  VOICE_CAPTURE_CREATE_BODY_KEYS,
  type VoiceCaptureInsertRow,
} from '@/lib/services/voice-capture'
import {
  createCaptureUploadTicket,
  insertVoiceCapture,
  listVoiceCaptures,
  requireVoiceCaptureUser,
} from '@/lib/services/voice-capture-server'

import { captureErrorResponse, captureJson, readCaptureBody } from './respond'

export const dynamic = 'force-dynamic'

export async function GET() {
  const auth = await requireVoiceCaptureUser()
  if (!auth.ok) return captureJson({ success: false, error: auth.message }, { status: auth.status })

  try {
    const result = await listVoiceCaptures(auth.client, auth.userId)
    return captureJson({
      success: true,
      available: result.available,
      captures: result.rows.map(toVoiceCaptureDto),
      ...(result.available
        ? {}
        : { note: 'Voice capture is not installed on this database yet. No captures exist.' }),
    })
  } catch (error) {
    return captureErrorResponse(error)
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireVoiceCaptureUser()
  if (!auth.ok) return captureJson({ success: false, error: auth.message }, { status: auth.status })

  const parsed = await readCaptureBody(request, VOICE_CAPTURE_CREATE_BODY_KEYS)
  if (!parsed.ok) return parsed.response

  const captureId = randomUUID()

  let row: VoiceCaptureInsertRow
  try {
    // The owner is `auth.userId`. No field of the body can change it.
    row = planVoiceCaptureCreate(auth.userId, captureId, parsed.body)
  } catch (error) {
    return captureErrorResponse(error)
  }

  try {
    // Mint the ticket before the row exists: if Storage is not configured, the
    // caller gets 503 and no dangling `pending` row is created.
    const ticket = await createCaptureUploadTicket(row.audio_object_path)
    if (!ticket) {
      return captureJson(
        {
          success: false,
          error:
            'Private audio storage is not configured, so a recording cannot be stored. Nothing was saved.',
        },
        { status: 503 },
      )
    }

    const inserted = await insertVoiceCapture(auth.client, row)
    if (!inserted) {
      return captureJson(
        { success: false, error: 'The capture was not created.' },
        { status: 500 },
      )
    }

    return captureJson(
      {
        success: true,
        capture: toVoiceCaptureDto(inserted),
        upload: {
          path: ticket.path,
          token: ticket.token,
          signedUrl: ticket.signedUrl,
        },
        next: 'Upload the audio to the signed URL, then POST /api/capture/{id}/finalize.',
      },
      { status: 201 },
    )
  } catch (error) {
    return captureErrorResponse(error)
  }
}

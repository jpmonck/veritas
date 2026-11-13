import { NextResponse } from 'next/server'

import type { PersonalLexiconWriteFailureReason } from '@/lib/services/personal-lexicon'

const STATUS: Record<PersonalLexiconWriteFailureReason, number> = {
  'missing-table': 503,
  'missing-schema': 503,
  invalid: 400,
  conflict: 409,
  'not-found': 404,
  error: 500,
}

/**
 * One place maps the service's failure reasons to HTTP. A missing table is a
 * 503 with the migration path, never a 500: reads already degrade to core-only,
 * and a write fails for a reason the operator can fix.
 */
export function personalLexiconFailureResponse(result: {
  reason: PersonalLexiconWriteFailureReason
  message: string
}) {
  return NextResponse.json(
    { success: false, error: result.message, reason: result.reason },
    { status: STATUS[result.reason] },
  )
}

import { NextRequest, NextResponse } from 'next/server'

import { createServerSupabaseClient } from '@/lib/supabase/server'
import { WordStudyIdentityError } from '@/lib/word-study/identity'
import {
  deleteWordStudyEntry,
  getWordStudyEntry,
  listWordStudyEntries,
  patchWordStudyEntry,
  wordStudyCounts,
  WordStudyServiceError,
} from '@/lib/word-study/service'
import { resolveWordStudySession } from '@/lib/word-study/session'
import { isWordStudySort, type WordStudySort } from '@/lib/word-study/sort'
import {
  WordStudyDeleteSchema,
  WordStudyPatchSchema,
} from '@/lib/word-study/validation'

export const dynamic = 'force-dynamic'

/**
 * Every answer here is per-user and uncacheable. `private` keeps a shared
 * proxy from storing it, and `no-store` keeps the browser from replaying a
 * previous user's answer after a sign-out.
 */
function privateJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store, private',
      Vary: 'Cookie',
    },
  })
}

async function session() {
  const supabase = await createServerSupabaseClient()
  return resolveWordStudySession(supabase)
}

export async function GET(request: NextRequest) {
  const auth = await session()
  if (!auth.ok) return privateJson({ success: false, error: auth.error }, auth.status)

  const wordKey = request.nextUrl.searchParams.get('wordKey')
  if (wordKey) {
    if (wordKey.length > 400) {
      return privateJson({ success: false, error: 'That word key is not valid.' }, 400)
    }
    try {
      const entry = await getWordStudyEntry(auth.supabase, auth.user.id, wordKey)
      if (!entry) return privateJson({ success: false, error: 'That word is not in your study.' }, 404)
      return privateJson({ success: true, entry })
    } catch (error) {
      return privateJson(
        { success: false, error: error instanceof Error ? error.message : 'Could not read that word.' },
        500,
      )
    }
  }

  const requested = request.nextUrl.searchParams.get('sort') ?? 'alphabetical'
  if (!isWordStudySort(requested)) {
    return privateJson({ success: false, error: 'Unknown sort order.' }, 400)
  }
  const sort: WordStudySort = requested

  try {
    const entries = await listWordStudyEntries(auth.supabase, auth.user.id, sort)
    return privateJson({
      success: true,
      sort,
      entries,
      counts: wordStudyCounts(entries),
    })
  } catch (error) {
    return privateJson(
      {
        success: false,
        error:
          error instanceof Error ? error.message : 'Could not load your word study just now.',
      },
      500,
    )
  }
}

/**
 * Desired-state patch. The body names a word and, optionally, whether it is
 * starred and what its note is. `favourited` is not a toggle, so replaying the
 * same request is safe; the service keeps the original star date.
 */
export async function PATCH(request: NextRequest) {
  const auth = await session()
  if (!auth.ok) return privateJson({ success: false, error: auth.error }, auth.status)

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return privateJson({ success: false, error: 'Send a JSON word study change.' }, 400)
  }

  const parsed = WordStudyPatchSchema.safeParse(body)
  if (!parsed.success) {
    return privateJson(
      {
        success: false,
        error: 'Invalid word study change.',
        details: parsed.error.flatten(),
      },
      400,
    )
  }

  try {
    // The user id comes from the verified session. Nothing in `parsed.data`
    // can supply one: the schema is strict and has no user_id field.
    const entry = await patchWordStudyEntry(auth.supabase, auth.user.id, parsed.data)
    return privateJson({ success: true, entry })
  } catch (error) {
    if (error instanceof WordStudyIdentityError) {
      return privateJson({ success: false, error: error.message }, 400)
    }
    if (error instanceof WordStudyServiceError) {
      return privateJson({ success: false, error: error.message }, 500)
    }
    return privateJson(
      { success: false, error: error instanceof Error ? error.message : 'Could not save that word.' },
      500,
    )
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await session()
  if (!auth.ok) return privateJson({ success: false, error: auth.error }, auth.status)

  const queryKey = request.nextUrl.searchParams.get('wordKey')
  let payload: unknown = queryKey ? { wordKey: queryKey } : null
  if (!payload) {
    try {
      payload = await request.json()
    } catch {
      return privateJson({ success: false, error: 'Send the word to remove.' }, 400)
    }
  }

  const parsed = WordStudyDeleteSchema.safeParse(payload)
  if (!parsed.success) {
    return privateJson(
      { success: false, error: 'Invalid word to remove.', details: parsed.error.flatten() },
      400,
    )
  }

  try {
    await deleteWordStudyEntry(auth.supabase, auth.user.id, parsed.data.wordKey)
    return privateJson({ success: true })
  } catch (error) {
    return privateJson(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Could not remove that word.',
      },
      500,
    )
  }
}

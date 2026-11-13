import { NextRequest, NextResponse } from 'next/server'
import type { SupabaseClient, User } from '@supabase/supabase-js'

import { createServerSupabaseClient } from '@/lib/supabase/server'
import {
  fetchPersonalLexiconEntry,
  fetchPersonalLexiconRevisions,
} from '@/lib/services/personal-lexicon'

import { PersonalLexiconIdSchema } from '../../validation'

export const dynamic = 'force-dynamic'

// Next.js 16 passes dynamic params as a Promise (see route.md in
// node_modules/next/dist/docs).
type RouteContext = { params: Promise<{ id: string }> }

type AuthContext =
  | { supabase: SupabaseClient; user: User; response: null }
  | { supabase: SupabaseClient | null; user: null; response: NextResponse }

async function requireUser(): Promise<AuthContext> {
  const supabase = await createServerSupabaseClient()
  if (!supabase) {
    return {
      supabase: null,
      user: null,
      response: NextResponse.json(
        { success: false, error: 'Supabase is not configured' },
        { status: 500 },
      ),
    }
  }

  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) {
    return {
      supabase,
      user: null,
      response: NextResponse.json(
        { success: false, error: 'Sign in to use your personal lexicon.' },
        { status: 401 },
      ),
    }
  }

  return { supabase, user: data.user, response: null }
}

/**
 * The edit history of one of the caller's entries, newest first.
 *
 * Every read is scoped twice: `fetchPersonalLexiconEntry` proves the entry is
 * the caller's (a guessed id from another account answers 404, not a list), and
 * `fetchPersonalLexiconRevisions` filters by `user_id` as well, so even a
 * misconfigured client cannot return another user's history.
 *
 * A database without the phase-2 migration answers 200 with
 * `available: false` and no history: the entry itself still works, and the
 * reader must not break because history is not installed.
 */
export async function GET(_request: NextRequest, context: RouteContext) {
  const { supabase, user, response } = await requireUser()
  if (!supabase || !user) return response

  const id = PersonalLexiconIdSchema.safeParse((await context.params).id)
  if (!id.success) {
    return NextResponse.json(
      { success: false, error: 'That entry id is not valid.' },
      { status: 400 },
    )
  }

  try {
    const entry = await fetchPersonalLexiconEntry(supabase, user.id, id.data)
    if (!entry) {
      return NextResponse.json(
        { success: false, error: 'That personal lexicon entry is not yours or does not exist.' },
        { status: 404 },
      )
    }

    const { available, revisions } = await fetchPersonalLexiconRevisions(supabase, user.id, entry.id)
    return NextResponse.json({
      success: true,
      available,
      entryId: entry.id,
      revisions,
      ...(available
        ? {}
        : {
            note: 'Entry history is not installed; apply supabase/migrations/20261027110000_personal_lexicon_phase2.sql.',
          }),
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Could not load this entry\u2019s history.',
      },
      { status: 500 },
    )
  }
}

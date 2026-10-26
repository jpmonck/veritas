import { NextRequest, NextResponse } from 'next/server'
import type { SupabaseClient, User } from '@supabase/supabase-js'

import { createServerSupabaseClient } from '@/lib/supabase/server'
import {
  createPersonalLexiconEntry,
  fetchPersonalLexiconEntries,
} from '@/lib/services/personal-lexicon'

import { personalLexiconFailureResponse } from './respond'
import { CreatePersonalLexiconEntrySchema } from './validation'

export const dynamic = 'force-dynamic'

type AuthContext =
  | { supabase: SupabaseClient; user: User; response: null }
  | { supabase: SupabaseClient | null; user: null; response: NextResponse }

/**
 * Cookie-scoped session, same convention as app/api/chat/route.ts. RLS is the
 * enforcement layer; this only prevents an anonymous caller from doing work.
 */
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
 * List the signed-in user's entries. When the migration has not been applied
 * this is a successful, core-only response (`available: false`), not an error:
 * the reader keeps working with the authoritative lexicon.
 */
export async function GET() {
  const { supabase, user, response } = await requireUser()
  if (!supabase || !user) return response

  try {
    const { available, entries } = await fetchPersonalLexiconEntries(supabase, user.id)
    return NextResponse.json({
      success: true,
      available,
      entries,
      ...(available
        ? {}
        : {
            note: 'The personal lexicon is not installed; core lexicons are authoritative. Apply supabase/migrations/20261026120000_personal_lexicon.sql.',
          }),
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Could not load your personal lexicon.',
      },
      { status: 500 },
    )
  }
}

/**
 * Create (or idempotently re-add) one entry. The service upserts on the natural
 * key, so a retry after a dropped response updates the same row.
 */
export async function POST(request: NextRequest) {
  const { supabase, user, response } = await requireUser()
  if (!supabase || !user) return response

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, error: 'Send a JSON personal lexicon entry.' },
      { status: 400 },
    )
  }

  const parsed = CreatePersonalLexiconEntrySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: 'Invalid personal lexicon entry.', details: parsed.error.flatten() },
      { status: 400 },
    )
  }

  try {
    const result = await createPersonalLexiconEntry(supabase, user.id, parsed.data)
    if (!result.ok) return personalLexiconFailureResponse(result)
    return NextResponse.json({ success: true, entry: result.entry }, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Could not save your personal lexicon entry.',
      },
      { status: 500 },
    )
  }
}

import { NextRequest, NextResponse } from 'next/server'
import type { SupabaseClient, User } from '@supabase/supabase-js'

import { createServerSupabaseClient } from '@/lib/supabase/server'
import {
  deletePersonalLexiconEntry,
  updatePersonalLexiconEntry,
} from '@/lib/services/personal-lexicon'

import { personalLexiconFailureResponse } from '../respond'
import { PersonalLexiconIdSchema, UpdatePersonalLexiconEntrySchema } from '../validation'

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

/** Partial update, scoped by both `.eq('id')` and `.eq('user_id')`. */
export async function PATCH(request: NextRequest, context: RouteContext) {
  const { supabase, user, response } = await requireUser()
  if (!supabase || !user) return response

  const id = PersonalLexiconIdSchema.safeParse((await context.params).id)
  if (!id.success) {
    return NextResponse.json(
      { success: false, error: 'That entry id is not valid.' },
      { status: 400 },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, error: 'Send a JSON patch.' },
      { status: 400 },
    )
  }

  const parsed = UpdatePersonalLexiconEntrySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: 'Invalid personal lexicon patch.', details: parsed.error.flatten() },
      { status: 400 },
    )
  }

  try {
    const result = await updatePersonalLexiconEntry(supabase, user.id, id.data, parsed.data)
    if (!result.ok) return personalLexiconFailureResponse(result)
    return NextResponse.json({ success: true, entry: result.entry })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Could not update your personal lexicon entry.',
      },
      { status: 500 },
    )
  }
}

/** Delete one row; a foreign or absent id answers 404 rather than leaking it. */
export async function DELETE(_request: NextRequest, context: RouteContext) {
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
    const result = await deletePersonalLexiconEntry(supabase, user.id, id.data)
    if (!result.ok) return personalLexiconFailureResponse(result)
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Could not delete your personal lexicon entry.',
      },
      { status: 500 },
    )
  }
}

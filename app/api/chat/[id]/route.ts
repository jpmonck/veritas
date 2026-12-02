import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { readStudyConversation } from '@/lib/services/study-conversation'

export const dynamic = 'force-dynamic'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const supabase = await createServerSupabaseClient()
  if (!supabase) {
    return NextResponse.json({ success: false, error: 'Supabase is not configured' }, { status: 500 })
  }

  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) {
    return NextResponse.json({ success: false, error: 'Sign in to keep a study history.' }, { status: 401 })
  }

  // The page at `/study/[id]` calls the same reader, so a reloaded thread and a
  // thread fetched here are the same rows with the same interpretation. An id
  // that is malformed, absent or owned by somebody else is one outcome, so this
  // answers 404 in all three cases and never reveals which one it was.
  const read = await readStudyConversation(supabase, id, auth.user.id)

  if (read.outcome === 'error') {
    return NextResponse.json({ success: false, error: read.message }, { status: 500 })
  }
  if (read.outcome === 'missing') {
    return NextResponse.json({ success: false, error: 'Conversation not found.' }, { status: 404 })
  }

  return NextResponse.json({
    success: true,
    conversation: read.conversation,
    messages: read.messages,
  })
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const supabase = await createServerSupabaseClient()
  if (!supabase) {
    return NextResponse.json({ success: false, error: 'Supabase is not configured' }, { status: 500 })
  }

  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) {
    return NextResponse.json({ success: false, error: 'Sign in to keep a study history.' }, { status: 401 })
  }

  const { error } = await supabase
    .from('study_conversations')
    .delete()
    .eq('id', id)
    .eq('user_id', auth.user.id)

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

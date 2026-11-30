import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { interpretStudyPacket } from '@/lib/services/study-interpretation'
import type { StudyPacket } from '@/lib/services/study-context'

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

  const { data: conversation, error: conversationError } = await supabase
    .from('study_conversations')
    .select('id, title, mode, bible_version, updated_at')
    .eq('id', id)
    .eq('user_id', auth.user.id)
    .maybeSingle()

  if (conversationError) {
    return NextResponse.json({ success: false, error: conversationError.message }, { status: 500 })
  }
  if (!conversation) {
    return NextResponse.json({ success: false, error: 'Conversation not found.' }, { status: 404 })
  }

  const { data: messages, error: messagesError } = await supabase
    .from('study_messages')
    .select('id, role, content, packet, metadata, created_at')
    .eq('conversation_id', id)
    .eq('user_id', auth.user.id)
    .order('created_at', { ascending: true })

  if (messagesError) {
    return NextResponse.json({ success: false, error: messagesError.message }, { status: 500 })
  }

  // A stored packet still holds everything the reading needs, so nothing is
  // migrated or written a second time: the conversation is interpreted from
  // the packet each message already carries.
  const rows = (messages ?? []) as Array<{ role: string; packet?: unknown }>
  const withInterpretation = rows.map((row) =>
    row.role === 'assistant' && row.packet
      ? { ...row, interpretation: interpretStudyPacket(row.packet as StudyPacket) }
      : row,
  )

  return NextResponse.json({ success: true, conversation, messages: withInterpretation })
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

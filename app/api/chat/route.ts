import { NextRequest, NextResponse } from 'next/server'
import type { SupabaseClient, User } from '@supabase/supabase-js'
import { z } from 'zod'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import {
  STUDY_MODES,
  STUDY_VERSIONS,
  buildStudyPacket,
  packetEvidence,
  type EvidenceMode,
  type StudyMode,
  type StudyPacket,
  type StudyVersion,
} from '@/lib/services/study-context'
import { askDeepSeek } from '@/lib/services/study-chat'
import { askGeneral, generalTurnAnnotation } from '@/lib/services/general-chat'
import { verifyGeneralAnswer } from '@/lib/services/general-verification'
import { interpretStudyPacket } from '@/lib/services/study-interpretation'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const PostSchema = z.object({
  conversationId: z.string().uuid().nullish(),
  message: z.string().trim().min(1).max(4000),
  mode: z.enum(STUDY_MODES).default('general'),
  version: z.enum(STUDY_VERSIONS).default('ESV'),
})

function missingTable(message: string): boolean {
  return /study_conversations|study_messages|schema cache|does not exist/i.test(message)
}

type AuthContext =
  | { ok: true; supabase: SupabaseClient; user: User }
  | { ok: false; response: NextResponse }

async function requireUser(): Promise<AuthContext> {
  const supabase = await createServerSupabaseClient()
  if (!supabase) {
    return {
      ok: false,
      response: NextResponse.json({ success: false, error: 'Supabase is not configured' }, { status: 500 }),
    }
  }
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) {
    return {
      ok: false,
      response: NextResponse.json({ success: false, error: 'Sign in to keep a study history.' }, { status: 401 }),
    }
  }
  return { ok: true, supabase, user: data.user }
}

export async function GET(_req: NextRequest) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  const { supabase, user } = auth

  const { data, error: listError } = await supabase
    .from('study_conversations')
    .select('id, title, mode, bible_version, updated_at')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
    .limit(40)

  if (listError) {
    const status = missingTable(listError.message) ? 503 : 500
    return NextResponse.json(
      {
        success: false,
        error: missingTable(listError.message)
          ? 'Study history tables are not in Supabase yet. Apply supabase/migrations/20261017000000_study_conversations.sql.'
          : listError.message,
      },
      { status },
    )
  }

  return NextResponse.json({ success: true, conversations: data ?? [] })
}

export async function POST(req: NextRequest) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  const { supabase, user } = auth

  let body: z.infer<typeof PostSchema>
  try {
    body = PostSchema.parse(await req.json())
  } catch {
    return NextResponse.json({ success: false, error: 'Send a message, a mode, and a Bible version.' }, { status: 400 })
  }

  const mode = body.mode as StudyMode
  const version = body.version as StudyVersion
  let conversationId = body.conversationId
  let createdConversation = false
  let history: Array<{ role: 'user' | 'assistant'; content: string }> = []

  if (conversationId) {
    const { data: existing, error: existingError } = await supabase
      .from('study_conversations')
      .select('id')
      .eq('id', conversationId)
      .eq('user_id', user.id)
      .maybeSingle()

    if (existingError) {
      return NextResponse.json({ success: false, error: existingError.message }, { status: 500 })
    }
    if (!existing) {
      return NextResponse.json({ success: false, error: 'That conversation is not yours.' }, { status: 404 })
    }

    const { data: prior } = await supabase
      .from('study_messages')
      .select('role, content')
      .eq('conversation_id', conversationId)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(8)

    const priorRows = (prior ?? []) as Array<{ role: string; content: string }>
    history = priorRows
      .reverse()
      .filter((row) => row.role === 'user' || row.role === 'assistant')
      .map((row) => ({ role: row.role as 'user' | 'assistant', content: String(row.content) }))
  } else {
    const title = body.message.replace(/\s+/g, ' ').slice(0, 80)
    const { data: created, error: createError } = await supabase
      .from('study_conversations')
      .insert({
        user_id: user.id,
        title: title || 'New study',
        mode,
        bible_version: version,
      })
      .select('id')
      .single()

    if (createError || !created) {
      const message = createError?.message || 'Could not start a conversation'
      const status = missingTable(message) ? 503 : 500
      return NextResponse.json(
        {
          success: false,
          error: missingTable(message)
            ? 'Study history tables are not in Supabase yet. Apply supabase/migrations/20261017000000_study_conversations.sql.'
            : message,
        },
        { status },
      )
    }
    conversationId = created.id
    createdConversation = true
  }

  try {
    const earlier = history
      .filter((message) => message.role === 'user')
      .slice(-2)
      .map((message) => message.content)
      .join('\n')

    // The general mode is deliberately un-fed: it retrieves through tool calls
    // and stores no packet. The three packet-primed modes are unchanged.
    let packet: StudyPacket | null = null
    let answer: string
    let metadata: Record<string, unknown> = {}
    if (mode === 'general') {
      const general = await askGeneral({ question: body.message, version, history })
      answer = general.answer
      metadata = generalTurnAnnotation(general)
    } else {
      packet = await buildStudyPacket(body.message, version, earlier, { mode: mode as EvidenceMode })
      answer = await askDeepSeek({
        mode,
        question: body.message,
        packet,
        history,
      })
      // The same citation-honesty check general mode runs, over the packet's
      // own fields. It annotates; it never rewrites the reply.
      metadata = {
        verification: verifyGeneralAnswer(answer, packetEvidence(packet), body.message),
      }
    }

    const now = Date.now()
    const { data: saved, error: saveError } = await supabase
      .from('study_messages')
      .insert([
        {
          conversation_id: conversationId,
          user_id: user.id,
          role: 'user',
          content: body.message,
          metadata: {},
          created_at: new Date(now).toISOString(),
        },
        {
          conversation_id: conversationId,
          user_id: user.id,
          role: 'assistant',
          content: answer,
          packet,
          metadata,
          created_at: new Date(now + 1).toISOString(),
        },
      ])
      .select('id, role, content, packet, metadata, created_at')

    if (saveError || !saved) {
      throw new Error(saveError?.message || 'Could not save the turn')
    }

    await supabase
      .from('study_conversations')
      .update({
        mode,
        bible_version: version,
        updated_at: new Date().toISOString(),
      })
      .eq('id', conversationId)
      .eq('user_id', user.id)

    const savedRows = saved as Array<{ role: string; packet?: unknown }>
    const assistant = savedRows.find((row) => row.role === 'assistant')
    const storedPacket = (assistant?.packet ?? packet) as StudyPacket | null
    // The reading of the question is built from the packet that was actually
    // retrieved, beside the answer rather than inside it, and returned on the
    // assistant row so a stored turn and a fresh one render identically. A
    // general turn stores no packet, so it has no reading and no Sources line.
    const interpretation = storedPacket ? interpretStudyPacket(storedPacket) : null
    const messages = savedRows.map((row) =>
      row.role === 'assistant' ? { ...row, interpretation } : row,
    )
    return NextResponse.json({
      success: true,
      conversationId,
      messages,
      packet: storedPacket,
      interpretation,
    })
  } catch (err) {
    if (createdConversation && conversationId) {
      await supabase.from('study_conversations').delete().eq('id', conversationId).eq('user_id', user.id)
    }
    const message = err instanceof Error ? err.message : 'Study request failed'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

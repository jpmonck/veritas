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
import { askDeepSeek, askDeepSeekStream } from '@/lib/services/study-chat'
import { askGeneral, generalTurnAnnotation } from '@/lib/services/general-chat'
import { askExegete, exegesisTurnAnnotation, type ExegesisDepth } from '@/lib/services/exegesis'
import { verifyGeneralAnswer } from '@/lib/services/general-verification'
import {
  exegeteConstraintFallback,
  isModeConstraintViolation,
  modeStorageAnnotation,
  type ModeStorageFallback,
  type StoredModeOutcome,
} from '@/lib/services/study-mode-storage'
import { interpretStudyPacket } from '@/lib/services/study-interpretation'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const PostSchema = z.object({
  conversationId: z.string().uuid().nullish(),
  message: z.string().trim().min(1).max(4000),
  mode: z.enum(STUDY_MODES).default('general'),
  depth: z.enum(['standard', 'deep']).default('standard'),
  version: z.enum(STUDY_VERSIONS).default('ESV'),
  /**
   * Opt in to the event stream. A client that does not ask (or a proxy that
   * drops the header) gets exactly the JSON turn this route has always
   * returned, so the two doors share one implementation below.
   */
  stream: z.boolean().optional(),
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

type HistoryMessage = { role: 'user' | 'assistant'; content: string }

interface ConversationContext {
  conversationId: string
  history: HistoryMessage[]
  /** True when this turn created the conversation, so a failure can delete it. */
  createdConversation: boolean
  /**
   * The mode actually stored on the conversation row. Normally `mode`, but an
   * `exegete` turn falls back to `general` while the mode CHECK still rejects
   * the new value (`lib/services/study-mode-storage.ts`).
   */
  storedMode: StudyMode
  /**
   * Set only when the stored mode is not the requested one, so the annotation
   * can say so instead of relabelling silently.
   */
  modeFallback: ModeStorageFallback | null
}

function asStoredMode(value: unknown): StudyMode {
  return (STUDY_MODES as readonly string[]).includes(String(value)) ? (value as StudyMode) : 'general'
}

/**
 * Select the thread this turn belongs to, or create one. Split out of `POST`
 * because the streamed and single-shot doors take exactly the same steps here
 * and must not drift.
 */
async function prepareConversation(
  auth: { supabase: SupabaseClient; user: User },
  body: { conversationId?: string | null; message: string },
  mode: StudyMode,
  version: StudyVersion,
): Promise<{ ok: true; value: ConversationContext } | { ok: false; response: NextResponse }> {
  const { supabase, user } = auth
  const conversationId = body.conversationId
  let history: HistoryMessage[] = []

  if (conversationId) {
    const { data: existing, error: existingError } = await supabase
      .from('study_conversations')
      .select('id, mode')
      .eq('id', conversationId)
      .eq('user_id', user.id)
      .maybeSingle()

    if (existingError) {
      return { ok: false, response: NextResponse.json({ success: false, error: existingError.message }, { status: 500 }) }
    }
    if (!existing) {
      return {
        ok: false,
        response: NextResponse.json({ success: false, error: 'That conversation is not yours.' }, { status: 404 }),
      }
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

    return {
      ok: true,
      value: {
        conversationId,
        history,
        createdConversation: false,
        storedMode: asStoredMode((existing as { mode?: unknown }).mode),
        modeFallback: null,
      },
    }
  }

  const title = body.message.replace(/\s+/g, ' ').slice(0, 80)
  const insertConversation = (modeToStore: StudyMode) =>
    supabase
      .from('study_conversations')
      .insert({
        user_id: user.id,
        title: title || 'New study',
        mode: modeToStore,
        bible_version: version,
      })
      .select('id')
      .single()

  let attempt = await insertConversation(mode)
  let storedMode: StudyMode = mode
  let modeFallback: ModeStorageFallback | null = null

  // An exegete turn must still answer while the CHECK still names only the four
  // older modes. The conversation is stored as `general` and the fallback is
  // written into the turn's metadata, so storage never claims to have accepted
  // a mode it rejected and the reader is never refused until an operator runs
  // the migration.
  if ((attempt.error || !attempt.data) && mode === 'exegete' && isModeConstraintViolation(attempt.error)) {
    attempt = await insertConversation('general')
    storedMode = 'general'
    modeFallback = exegeteConstraintFallback().fallback
  }

  const created = attempt.data
  const createError = attempt.error
  if (createError || !created) {
    const message = createError?.message || 'Could not start a conversation'
    const status = missingTable(message) ? 503 : 500
    return {
      ok: false,
      response: NextResponse.json(
        {
          success: false,
          error: missingTable(message)
            ? 'Study history tables are not in Supabase yet. Apply supabase/migrations/20261017000000_study_conversations.sql.'
            : message,
        },
        { status },
      ),
    }
  }

  return {
    ok: true,
    value: { conversationId: created.id, history, createdConversation: true, storedMode, modeFallback },
  }
}

/**
 * For a thread that already exists, try to raise its stored mode to `exegete`.
 * The conversation row is what the history list heads, so a turn that answers
 * in exegete while the row still says `general` is the visible half of the
 * same lie the annotation exists to prevent. This is best-effort: a constraint
 * rejection is the expected pre-migration state and produces the labelled
 * fallback; any other failure keeps the current mode and says why.
 */
async function attemptExegeteMode(
  auth: { supabase: SupabaseClient; user: User },
  conversationId: string,
  current: StudyMode,
): Promise<StoredModeOutcome> {
  if (current === 'exegete') return { storedMode: 'exegete', fallback: null }
  const { error } = await auth.supabase
    .from('study_conversations')
    .update({ mode: 'exegete' })
    .eq('id', conversationId)
    .eq('user_id', auth.user.id)

  if (!error) return { storedMode: 'exegete', fallback: null }

  if (isModeConstraintViolation(error)) {
    // Restore the conversation to `general`, matching the annotated fallback,
    // so the row and the annotation cannot disagree.
    await auth.supabase
      .from('study_conversations')
      .update({ mode: 'general' })
      .eq('id', conversationId)
      .eq('user_id', auth.user.id)
    return exegeteConstraintFallback()
  }

  return {
    storedMode: current,
    fallback: { requestedMode: 'exegete', storedMode: current, reason: error.message },
  }
}

interface TurnOutcome {
  answer: string
  metadata: Record<string, unknown>
  packet: StudyPacket | null
}

/**
 * Retrieve and answer. This is the whole model side of a turn, and both doors
 * call it: the only difference a stream makes is that `onDelta` is present, so
 * the text the reader watches arrive is produced by the same prompt, packet
 * and token cap as the text a non-streaming client receives.
 */
async function runTurn(params: {
  mode: StudyMode
  depth: ExegesisDepth
  message: string
  version: StudyVersion
  history: HistoryMessage[]
  onDelta?: (text: string) => void
  signal?: AbortSignal
}): Promise<TurnOutcome> {
  const { mode, depth, message, version, history, onDelta, signal } = params

  if (mode === 'exegete') {
    // The evidence table is the answer, so the two answer calls (propose and
    // compose) are the model budget. `askExegete` returns the same stream
    // guarantees as general mode: only the prose lead/closing is streamed, and
    // `answer` is the exact string the sink emitted.
    const exegete = await askExegete({
      question: message,
      depth,
      version,
      history,
      ...(onDelta ? { onDelta } : {}),
      ...(signal ? { signal } : {}),
    })
    return { answer: exegete.answer, metadata: exegesisTurnAnnotation(exegete), packet: null }
  }

  if (mode === 'general') {
    // General mode retrieves before it answers; that loop is not streamed
    // because its rounds carry tool arguments, not reader-visible text. Only
    // the final assistant round is.
    let streamed = ''
    const sink = onDelta
      ? (text: string) => {
          streamed += text
          onDelta(text)
        }
      : undefined
    const general = await askGeneral({
      question: message,
      version,
      history,
      ...(sink ? { onFinalDelta: sink } : {}),
      ...(signal ? { signal } : {}),
    })
    // A turn the loop answered in its own final round never went through the
    // streaming request, so nothing was emitted. Send the finished text as one
    // delta: the reader still gets the bubble before the row round-trip, and
    // the client's buffer is the stored answer rather than an empty string.
    if (sink && streamed !== general.answer) {
      sink(general.answer.slice(streamed.length))
    }
    return {
      answer: general.answer,
      metadata: generalTurnAnnotation(general),
      packet: null,
    }
  }

  const earlier = history
    .filter((item) => item.role === 'user')
    .slice(-2)
    .map((item) => item.content)
    .join('\n')

  const packet = await buildStudyPacket(message, version, earlier, { mode: mode as EvidenceMode })

  const answer = onDelta
    ? await askDeepSeekStream({ mode, question: message, packet, history, onDelta, signal })
    : await askDeepSeek({ mode, question: message, packet, history })

  // The same citation-honesty check general mode runs, over the packet's own
  // fields. It annotates; it never rewrites the reply. `answer` here is the
  // exact string that was streamed and that is inserted below.
  return {
    answer,
    metadata: { verification: verifyGeneralAnswer(answer, packetEvidence(packet), message) },
    packet,
  }
}

interface PersistedTurn {
  messages: Array<Record<string, unknown>>
  packet: StudyPacket | null
  interpretation: ReturnType<typeof interpretStudyPacket> | null
}

/** Insert the two rows once, stamp the thread, and shape the reply payload. */
async function persistTurn(params: {
  supabase: SupabaseClient
  user: User
  conversationId: string
  question: string
  answer: string
  metadata: Record<string, unknown>
  packet: StudyPacket | null
  mode: StudyMode
  version: StudyVersion
  /** The mode `prepareConversation` actually stored on the row. */
  storedMode: StudyMode
  /** Set when that is not `mode`, so the annotation can say so. */
  modeFallback: ModeStorageFallback | null
  /** True when this turn created the thread; only then was the mode attempted. */
  createdConversation: boolean
}): Promise<PersistedTurn> {
  const {
    supabase,
    user,
    conversationId,
    question,
    answer,
    metadata,
    packet,
    mode,
    version,
    storedMode: initialStoredMode,
    modeFallback: initialFallback,
    createdConversation,
  } = params

  // An existing thread keeps its stored mode unless this turn can raise it.
  // The attempt happens before the insert so the row, the annotation and the
  // returned payload all name the same mode even if the update is refused.
  let storedMode = initialStoredMode
  let modeFallback = initialFallback
  if (mode === 'exegete' && !createdConversation && storedMode !== 'exegete') {
    const outcome = await attemptExegeteMode({ supabase, user }, conversationId, storedMode)
    storedMode = outcome.storedMode
    modeFallback = outcome.fallback
  }

  // The exegete annotation is stored under `exegesis`. Its `storage` block says
  // whether the row accepted the mode or fell back, so a stored turn never
  // claims a mode the database refused.
  const metadataForRow =
    mode === 'exegete'
      ? {
          ...metadata,
          exegesis: {
            ...((metadata.exegesis as Record<string, unknown> | undefined) ?? {}),
            storage: modeStorageAnnotation({ storedMode, fallback: modeFallback }),
          },
        }
      : metadata

  const now = Date.now()
  const { data: saved, error: saveError } = await supabase
    .from('study_messages')
    .insert([
      {
        conversation_id: conversationId,
        user_id: user.id,
        role: 'user',
        content: question,
        metadata: {},
        created_at: new Date(now).toISOString(),
      },
      {
        conversation_id: conversationId,
        user_id: user.id,
        role: 'assistant',
        content: answer,
        packet,
        metadata: metadataForRow,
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
      mode: storedMode,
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
  ) as Array<Record<string, unknown>>

  return { messages, packet: storedPacket, interpretation }
}

/**
 * A minimal SSE writer. `send` is a no-op after the reader has gone, so a
 * disconnect cannot throw inside the turn's cleanup; `close` is idempotent.
 */
function createEventStream() {
  const encoder = new TextEncoder()
  let closed = false
  let controller: ReadableStreamDefaultController<Uint8Array> | null = null

  const stream = new ReadableStream<Uint8Array>({
    start(next) {
      controller = next
    },
    cancel() {
      closed = true
    },
  })

  const send = (event: string, data: unknown) => {
    if (closed || !controller) return
    try {
      controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`))
    } catch {
      closed = true
    }
  }

  const close = () => {
    if (closed || !controller) return
    closed = true
    try {
      controller.close()
    } catch {
      // Already closed by the runtime because the reader disconnected.
    }
  }

  const response = new NextResponse(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      // Nginx and some proxies buffer text/event-stream by default; this asks
      // them not to. A proxy that buffers anyway delivers one late flush, which
      // the client still reads as a valid stream.
      'X-Accel-Buffering': 'no',
    },
  })

  return { response, send, close, isClosed: () => closed }
}

export async function GET() {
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
  const depth = body.depth as ExegesisDepth
  const version = body.version as StudyVersion

  const prepared = await prepareConversation(auth, body, mode, version)
  if (!prepared.ok) return prepared.response
  const { conversationId, history, createdConversation, storedMode, modeFallback } = prepared.value

  if (!body.stream) {
    try {
      const outcome = await runTurn({ mode, depth, message: body.message, version, history })
      const saved = await persistTurn({
        supabase,
        user,
        conversationId,
        question: body.message,
        answer: outcome.answer,
        metadata: outcome.metadata,
        packet: outcome.packet,
        mode,
        version,
        storedMode,
        modeFallback,
        createdConversation,
      })
      return NextResponse.json({
        success: true,
        conversationId,
        messages: saved.messages,
        packet: saved.packet,
        interpretation: saved.interpretation,
      })
    } catch (err) {
      if (createdConversation && conversationId) {
        await supabase.from('study_conversations').delete().eq('id', conversationId).eq('user_id', user.id)
      }
      const message = err instanceof Error ? err.message : 'Study request failed'
      return NextResponse.json({ success: false, error: message }, { status: 500 })
    }
  }

  const events = createEventStream()

  void (async () => {
    try {
      const outcome = await runTurn({
        mode,
        depth,
        message: body.message,
        version,
        history,
        onDelta: (text) => events.send('delta', { text }),
        signal: req.signal,
      })

      // A reader who left mid-stream gets no row at all. The turn is abandoned
      // rather than stored half-answered: a stored row means a finished,
      // verified turn everywhere the thread is read, and a partial row would
      // render as a complete one.
      if (req.signal.aborted) {
        throw new Error('The connection closed before the answer finished.')
      }

      const saved = await persistTurn({
        supabase,
        user,
        conversationId,
        question: body.message,
        answer: outcome.answer,
        metadata: outcome.metadata,
        packet: outcome.packet,
        mode,
        version,
        storedMode,
        modeFallback,
        createdConversation,
      })

      // The final event carries the row that was just inserted, so the client
      // replaces the text it watched arrive with the stored content. The
      // rendered answer and the verified answer are then the same string by
      // construction, even if a delta was lost on the way.
      events.send('final', {
        success: true,
        conversationId,
        messages: saved.messages,
        packet: saved.packet,
        interpretation: saved.interpretation,
      })
    } catch (err) {
      if (createdConversation && conversationId) {
        await supabase.from('study_conversations').delete().eq('id', conversationId).eq('user_id', user.id)
      }
      const message = err instanceof Error ? err.message : 'Study request failed'
      events.send('error', { success: false, error: message })
    } finally {
      events.close()
    }
  })()

  return events.response
}

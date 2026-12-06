import type { SupabaseClient } from '@supabase/supabase-js'

import type { StudyVerification } from '@/components/study-verification-summary'
import {
  interpretStudyPacket,
  type StudyInterpretation,
} from '@/lib/services/study-interpretation'
import type { StudyPacket } from '@/lib/services/study-context'
import type {
  ExegesisDepth,
  ExegesisDropped,
  ExegesisRepair,
  ExegesisRow,
  ExegesisTableVerificationSummary,
} from '@/lib/services/exegesis-verification'

/**
 * The evidence table stored under `metadata.exegesis` by the Exegete mode.
 * `storage` says whether the conversation row accepted the `exegete` mode or
 * fell back to `general` while the mode CHECK still lists only the four older
 * modes; a stored turn therefore never claims a mode the database refused.
 */
export interface StudyExegesisAnnotation {
  depth: ExegesisDepth
  rows: ExegesisRow[]
  dropped: ExegesisDropped[]
  repaired: ExegesisRepair[]
  verification: ExegesisTableVerificationSummary
  modelCalls: number
  proposed: number
  storage?: {
    requestedMode: 'exegete'
    storedMode: string
    fallback: boolean
    reason: string | null
  }
}

/**
 * Reading one stored Ask thread.
 *
 * `GET /api/chat/[id]` and the `/study/[id]` page need the same rows and must
 * agree on what a stored packet means: the reading of the question is
 * recomputed from the packet beside each assistant turn, exactly as the write
 * path returns it, so a reloaded thread and a fresh answer render the same
 * components.
 *
 * Ownership is checked twice on purpose. Row-level security already answers
 * `auth.uid() = user_id` on both tables (policies "Users read own study
 * conversations" and "Users read own study messages"), and the explicit
 * `.eq('user_id', …)` keeps a caller from depending on RLS alone. A missing row
 * and another reader's row are the same outcome — `missing` — so a route can
 * answer 404 without revealing that the id exists.
 */

/** The columns the thread list and the thread header read. */
export interface StudyConversationRow {
  id: string
  title: string
  mode: string
  bible_version: string
  updated_at: string
}

/**
 * The annotation the write path stores beside a general-mode answer. Kept in
 * one place so the stored shape and the rendered shape cannot drift.
 */
export interface StudyTurnMetadata {
  verification?: StudyVerification
  nextSteps?: Array<{ label: string; question: string }>
  retrieval?: {
    items?: number
    references?: string[]
    sources?: string[]
    rounds?: number
    toolCalls?: number
    degraded?: boolean
    characters?: number
  }
  /** Present on an Exegete turn; the table is a sibling of the prose, never inside it. */
  exegesis?: StudyExegesisAnnotation
}

/** One stored turn, plus the reading derived from its packet on read. */
export interface StudyMessageRow {
  id: string
  role: 'user' | 'assistant'
  content: string
  packet?: StudyPacket | null
  metadata?: StudyTurnMetadata | null
  created_at?: string
  interpretation?: StudyInterpretation | null
}

export type StudyConversationRead =
  | { outcome: 'found'; conversation: StudyConversationRow; messages: StudyMessageRow[] }
  | { outcome: 'missing' }
  | { outcome: 'error'; message: string }

/**
 * A uuid, because Postgres will reject a non-uuid comparison with a type error
 * rather than answering "no such row". Validating first turns a malformed
 * address into the same 404 an absent thread gets.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function readStudyConversation(
  supabase: SupabaseClient,
  conversationId: string,
  userId: string,
): Promise<StudyConversationRead> {
  if (!UUID.test(conversationId)) return { outcome: 'missing' }

  const { data: conversation, error: conversationError } = await supabase
    .from('study_conversations')
    .select('id, title, mode, bible_version, updated_at')
    .eq('id', conversationId)
    .eq('user_id', userId)
    .maybeSingle()

  if (conversationError) return { outcome: 'error', message: conversationError.message }
  if (!conversation) return { outcome: 'missing' }

  const { data: messages, error: messagesError } = await supabase
    .from('study_messages')
    .select('id, role, content, packet, metadata, created_at')
    .eq('conversation_id', conversationId)
    .eq('user_id', userId)
    .order('created_at', { ascending: true })

  if (messagesError) return { outcome: 'error', message: messagesError.message }

  const rows = (messages ?? []) as StudyMessageRow[]
  const withInterpretation = rows.map((row) =>
    row.role === 'assistant' && row.packet
      ? { ...row, interpretation: interpretStudyPacket(row.packet) }
      : row,
  )

  return {
    outcome: 'found',
    conversation: conversation as StudyConversationRow,
    messages: withInterpretation,
  }
}

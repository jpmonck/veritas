'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { AuthModal } from '@/components/auth-modal'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { STUDY_VERSIONS, type StudyVersion } from '@/lib/bible/versions'
import { VerificationSummary } from '@/components/study-verification-summary'
import { ExegeteEvidenceTable } from '@/components/exegete-evidence-table'
import type { StudyChip, StudyInterpretation } from '@/lib/services/study-interpretation'
import type {
  StudyConversationRow,
  StudyMessageRow,
  StudyTurnMetadata as TurnMetadata,
} from '@/lib/services/study-conversation'
import {
  studyConversationIdFromPath,
  studyConversationPath,
} from '@/lib/chat/study-address'
import { createChatStreamFeeder } from '@/lib/chat/stream-events'

type StudyMode = 'general' | 'study' | 'prepare' | 'language' | 'exegete'
type StudyApproach = 'study' | 'prepare' | 'language'
type PrimaryMode = 'general' | 'study' | 'exegete'
type ExegesisDepth = 'standard' | 'deep'

const MODE_VALUES: StudyMode[] = ['general', 'study', 'prepare', 'language', 'exegete']

/**
 * The primary choice is posture, not tooling: a pastoral answer or a study of
 * the text. `general` is the default for an ordinary reader. The three packet
 * modes live behind the Study side, because each is a way of working through
 * the text rather than a different audience.
 */
const PRIMARY_MODES: { id: PrimaryMode; label: string; description: string }[] = [
  {
    id: 'general',
    label: 'General',
    description: 'A pastoral answer in plain language, shaped by Scripture. No word lists unless you ask.',
  },
  {
    id: 'study',
    label: 'Study',
    description: 'Work through the text with evidence and citations. Choose an approach below.',
  },
  {
    id: 'exegete',
    label: 'Evidence table',
    description:
      'A checklist set beside the passages that state it: every verse read, every pairing and place labelled.',
  },
]

/**
 * The three evidence-dense modes, named for what the reader gets rather than
 * for the internal pipeline. `study` is a close reading, not "Lexical": the
 * passage, its words and its cross-references; `language` is the strictly
 * lexical one.
 */
const STUDY_APPROACHES: { id: StudyApproach; label: string; description: string }[] = [
  {
    id: 'study',
    label: 'Close reading',
    description: 'The passage, its key words and its cross-references, with citations.',
  },
  {
    id: 'prepare',
    label: 'Sermon prep',
    description:
      'Preaching prose: the passage’s claim, the words worth attention, one honest frame, and what not to claim.',
  },
  {
    id: 'language',
    label: 'Original language',
    description: 'Trace a wording to its Greek, Hebrew or Aramaic entry.',
  },
]

function displayModeLabel(mode: string): string {
  switch (mode) {
    case 'general':
      return 'General'
    case 'study':
      return 'Close reading'
    case 'prepare':
      return 'Sermon prep'
    case 'language':
      return 'Original language'
    case 'exegete':
      return 'Evidence table'
    default:
      return mode
  }
}

function isStudyMode(value: unknown): value is StudyMode {
  return typeof value === 'string' && (MODE_VALUES as string[]).includes(value)
}

function isStudyVersion(value: unknown): value is StudyVersion {
  return typeof value === 'string' && (STUDY_VERSIONS as readonly string[]).includes(value)
}

interface LexiconRow {
  language: string
  strongsNumber: string
  lemma: string
  transliteration: string
  gloss: string
  frequency?: number
}

interface StudyPacket {
  version: string
  passage: {
    reference: string
    text: string
    version: string
    verseVersions?: Array<{ reference: string; version: string; fallback: boolean }>
    aivFallbackVerses?: string[]
    mixedVersion?: true
  } | null
  lexicon: LexiconRow[]
  crossReferences: { reference: string; text: string; connectionType: string }[]
  note: string | null
}

interface TurnNextStep {
  label: string
  question: string
}

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  packet?: StudyPacket | null
  /**
   * How this question was read, built on the server from the packet beside the
   * answer. Stored turns carry it because the route recomputes it from the
   * packet in `study_messages`; nothing extra is persisted.
   */
  interpretation?: StudyInterpretation | null
  /**
   * The general-mode annotation stored beside the reply: the verifier's
   * verdict, the next turns the retrieval supports, and an index of what was
   * read. Absent on the packet modes.
   */
  metadata?: TurnMetadata | null
}

interface Conversation {
  id: string
  title: string
  mode: StudyMode
  bible_version: StudyVersion
  updated_at: string
}

/** The `final` event's payload: the row the server persisted this turn. */
interface StreamFinal {
  success: boolean
  conversationId: string
  messages: ChatMessage[]
  packet: StudyPacket | null
  interpretation: StudyInterpretation | null
}

/**
 * The id prefix of the bubble that grows while an answer streams. It is never
 * a stored id, so the thread can always tell "arriving" from "stored".
 */
const STREAMING_ID = 'streaming-'

const EXAMPLES: { mode: StudyMode; version: StudyVersion; text: string }[] = [
  {
    mode: 'general',
    version: 'ESV',
    text: 'I am exhausted and cannot switch off. What does Scripture say about rest?',
  },
  { mode: 'general', version: 'ESV', text: 'How do I forgive someone who hurt me?' },
  { mode: 'study', version: 'ESV', text: 'What does John 1:14 say about the Word becoming flesh?' },
  { mode: 'prepare', version: 'ESV', text: 'Help me prepare a Bible study on Romans 8:1 — its claim, not a finished sermon.' },
  { mode: 'language', version: 'ESV', text: 'Trace the Hebrew word hesed and show how it is used.' },
  {
    mode: 'exegete',
    version: 'AIV',
    text: 'What are all of the qualifications the Christ had to fulfil to be proven as the Messiah — and where and when did he do each one?',
  },
]

/**
 * A thread the server already loaded, handed to the client so reopening the
 * address renders the stored turns instead of asking the model again. The
 * shape is the read path's own (`readStudyConversation`), not a second copy.
 */
export interface StudyChatInitialConversation {
  conversation: StudyConversationRow
  messages: StudyMessageRow[]
}

/**
 * Put a thread in the address bar without asking Next to render it again: the
 * client already holds the rows. A shallow push means Back returns to whatever
 * the reader was looking at when the turn started, and the `popstate` effect
 * below turns that entry back into the right thread. `window` is guarded
 * because the same module is server-rendered.
 */
function syncAddress(path: string) {
  if (typeof window === 'undefined') return
  if (window.location.pathname === path) return
  window.history.pushState(null, '', path)
}

export function StudyChat({
  initialConversation,
}: {
  initialConversation?: StudyChatInitialConversation
}) {
  const { user, loading: authLoading } = useAuth()
  const searchParams = useSearchParams()
  const prefilled = useRef(false)
  const [mode, setMode] = useState<StudyMode>(
    initialConversation && isStudyMode(initialConversation.conversation.mode)
      ? initialConversation.conversation.mode
      : 'general',
  )
  const [modeNotice, setModeNotice] = useState<string | null>(null)
  const [depth, setDepth] = useState<ExegesisDepth>('standard')
  const [version, setVersion] = useState<StudyVersion>(
    initialConversation && isStudyVersion(initialConversation.conversation.bible_version)
      ? initialConversation.conversation.bible_version
      : 'ESV',
  )
  const [draft, setDraft] = useState('')
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [conversationId, setConversationId] = useState<string | null>(
    initialConversation?.conversation.id ?? null,
  )
  const [messages, setMessages] = useState<ChatMessage[]>(initialConversation?.messages ?? [])
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const threadRef = useRef<HTMLDivElement>(null)

  const loadConversations = useCallback(async () => {
    if (!user) {
      setConversations([])
      return
    }
    const response = await fetch('/api/chat')
    const data = await response.json()
    if (!response.ok) {
      if (response.status !== 401) setError(data.error || 'Could not load history')
      return
    }
    setConversations(data.conversations || [])
  }, [user])

  useEffect(() => {
    // `setError` runs in the promise's catch, after the load settles; it is not
    // a synchronous write in the effect body.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadConversations().catch(() => setError('Could not load history'))
  }, [loadConversations])

  useEffect(() => {
    if (prefilled.current) return
    prefilled.current = true
    // One-time prefill from the address: `prefilled.current` above makes this
    // effect run once, not on every search-params change.
    const q = searchParams.get('q')
    const requested = searchParams.get('mode')
    // A one-time prefill from the address. `prefilled.current` makes this effect
    // run once, so these are not cascading writes; the rule cannot see the ref.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (q) setDraft(q)
    if (isStudyMode(requested)) {
      setMode(requested)
    }
  }, [searchParams])

  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight })
  }, [messages, sending])

  const openConversation = useCallback(async (id: string) => {
    setError(null)
    setConversationId(id)
    const response = await fetch(`/api/chat/${id}`)
    const data = await response.json()
    if (!response.ok) {
      setError(data.error || 'Could not open that conversation')
      return
    }
    // A stored thread keeps the mode it was written in. `general` is new, so a
    // row written before it existed still lands on one of the three packet
    // modes; an unrecognised value falls back to the pastoral default rather
    // than putting the control in a state it cannot represent.
    setMode(isStudyMode(data.conversation.mode) ? data.conversation.mode : 'general')
    setVersion(
      isStudyVersion(data.conversation.bible_version) ? data.conversation.bible_version : 'ESV',
    )
    setMessages(data.messages || [])
    setModeNotice(null)
    syncAddress(studyConversationPath(id))
  }, [])

  // A shallow `pushState` changes the URL without rendering the route it names.
  // This keeps the thread in step with the address: Back to `/` clears the open
  // thread (the reader's draft stays), and Back/Forward to `/study/<id>`
  // reloads the thread the address names. `pushState` itself fires no event, so
  // this cannot loop with `syncAddress`.
  useEffect(() => {
    function onPopState() {
      const id = studyConversationIdFromPath(window.location.pathname)
      if (id) {
        if (id !== conversationId) void openConversation(id)
        return
      }
      if (conversationId) {
        setConversationId(null)
        setMessages([])
        setError(null)
        setModeNotice(null)
      }
    }

    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [conversationId, openConversation])

  function startNew() {
    setConversationId(null)
    setMessages([])
    setError(null)
    setDraft('')
    setModeNotice(null)
    syncAddress('/')
  }

  /**
   * Switching style starts a new conversation rather than re-labelling the
   * turns already stored. The stored rows keep the mode they were written in,
   * the past thread stays in the sidebar, and the reader is told plainly.
   */
  function selectMode(next: StudyMode) {
    if (sending || next === mode) return
    const hadThread = Boolean(conversationId) || messages.length > 0
    setMode(next)
    setModeNotice(hadThread ? `Started a new conversation in ${displayModeLabel(next)}.` : null)
    if (hadThread) {
      setConversationId(null)
      setMessages([])
      setError(null)
      // The composer keeps whatever the reader was typing: changing style
      // starts a new thread, but it should not throw away their words. The
      // address follows: it must not keep naming a thread the surface no
      // longer shows.
      syncAddress('/')
    }
  }

  function selectPrimary(next: PrimaryMode) {
    if (next === 'general') {
      selectMode('general')
      return
    }
    if (next === 'exegete') {
      selectMode('exegete')
      return
    }
    // Entering Study from General or Exegete starts at Close reading; an
    // approach already chosen is left selected.
    selectMode(mode === 'general' || mode === 'exegete' ? 'study' : mode)
  }

  async function removeConversation(id: string) {
    await fetch(`/api/chat/${id}`, { method: 'DELETE' })
    if (conversationId === id) startNew()
    await loadConversations()
  }

  async function send(text?: string) {
    const message = (text ?? draft).trim()
    if (!message || sending) return
    if (!user) {
      setAuthOpen(true)
      return
    }

    // Only a send from the composer may clear or restore the composer. A
    // direction chip asks its own question while the reader's half-written
    // draft stays exactly where it is.
    const fromComposer = text === undefined

    setSending(true)
    setError(null)
    if (fromComposer) setDraft('')
    const optimisticId = `pending-${Date.now()}`
    setMessages((current) => [...current, { id: optimisticId, role: 'user', content: message }])

    // A failed or abandoned turn leaves nothing behind: the reader's words go
    // back into the composer and both bubbles come out of the thread. This
    // mirrors the server, which persists no row for a turn that did not
    // finish.
    const fail = (failure: string) => {
      setMessages((current) =>
        current.filter((item) => item.id !== optimisticId && !item.id.startsWith(STREAMING_ID)),
      )
      if (fromComposer) setDraft(message)
      setError(failure)
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream, application/json',
        },
        body: JSON.stringify({
          ...(conversationId ? { conversationId } : {}),
          message,
          mode,
          version,
          ...(mode === 'exegete' ? { depth } : {}),
          stream: true,
        }),
      })
      const contentType = response.headers.get('content-type') || ''

      // Older server or a proxy that buffered and returned one document: the
      // turn is the JSON shape this route has always sent. Falling back here
      // is what keeps the reader working rather than showing a blank answer.
      if (!response.ok || !contentType.includes('text/event-stream') || !response.body) {
        const data = await response.json().catch(() => null)
        if (!response.ok || !data?.success) {
          if (response.status === 401) setAuthOpen(true)
          fail(data?.error || 'The question did not go through')
          return
        }
        setConversationId(data.conversationId)
        syncAddress(studyConversationPath(data.conversationId))
        setMessages((current) => [
          ...current.filter((item) => item.id !== optimisticId),
          ...(data.messages || []),
        ])
        await loadConversations()
        return
      }

      const streamingId = `${STREAMING_ID}${Date.now()}`
      setMessages((current) => [...current, { id: streamingId, role: 'assistant', content: '' }])

      // Deltas are appended as they arrive, but the final event replaces the
      // bubble with the row that was stored. The text the reader ends on is
      // therefore the text the server verified and persisted, even if a delta
      // was lost or reordered on the way.
      const outcome: { final: StreamFinal | null; error: string | null } = { final: null, error: null }
      const feed = createChatStreamFeeder((event) => {
        if (event.event === 'delta') {
          const piece = (event.data as { text?: unknown } | null)?.text
          if (typeof piece === 'string' && piece.length > 0) {
            setMessages((current) =>
              current.map((item) =>
                item.id === streamingId ? { ...item, content: item.content + piece } : item,
              ),
            )
          }
        } else if (event.event === 'final') {
          outcome.final = event.data as StreamFinal
        } else if (event.event === 'error') {
          const detail = (event.data as { error?: unknown } | null)?.error
          outcome.error = typeof detail === 'string' && detail ? detail : 'The answer did not finish. Ask again.'
        }
      })

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        feed(decoder.decode(value, { stream: true }))
      }

      if (outcome.error || !outcome.final) {
        fail(outcome.error || 'The answer did not finish. Ask again.')
        return
      }

      const data = outcome.final
      setConversationId(data.conversationId)
      syncAddress(studyConversationPath(data.conversationId))
      setMessages((current) => [
        ...current.filter((item) => item.id !== optimisticId && item.id !== streamingId),
        ...(data.messages || []),
      ])
      await loadConversations()
    } catch {
      fail('The question did not go through')
    } finally {
      setSending(false)
    }
  }

  function askAgain(question: string) {
    if (!question || sending) return
    void send(question)
  }

  const primaryMode: PrimaryMode =
    mode === 'general' ? 'general' : mode === 'exegete' ? 'exegete' : 'study'

  // The status line belongs to the wait before the first word. Once a streamed
  // answer has begun, the growing bubble is the status.
  const lastMessage = messages[messages.length - 1]
  const awaitingFirstToken =
    sending &&
    !(
      lastMessage?.role === 'assistant' &&
      lastMessage.id.startsWith(STREAMING_ID) &&
      lastMessage.content.length > 0
    )

  return (
    <div className="bg-background">
      <div className="mx-auto flex h-[calc(100vh-4rem)] max-w-6xl">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-border/60 md:flex">
          <div className="flex items-center justify-between px-4 py-3">
            <p className="text-sm font-medium">Your studies</p>
            <Button variant="ghost" size="sm" onClick={startNew}>
              New
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto px-2 pb-4">
            {!user && !authLoading && (
              <p className="px-2 text-sm text-muted-foreground">Sign in and each thread stays on your account.</p>
            )}
            {conversations.map((conversation) => (
              <div key={conversation.id} className="group flex items-start gap-1">
                <button
                  type="button"
                  onClick={() => openConversation(conversation.id)}
                  className={`min-w-0 flex-1 rounded-md px-2 py-2 text-left text-sm hover:bg-muted ${
                    conversation.id === conversationId ? 'bg-muted' : ''
                  }`}
                >
                  <span className="block truncate">{conversation.title}</span>
                  <span className="text-xs text-muted-foreground">{displayModeLabel(conversation.mode)}</span>
                </button>
                <button
                  type="button"
                  aria-label="Delete conversation"
                  onClick={() => removeConversation(conversation.id)}
                  className="mt-2 hidden px-1 text-xs text-muted-foreground group-hover:block"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col">
          {conversations.length > 0 && (
            <div className="flex gap-2 overflow-x-auto border-b border-border/60 px-4 py-2 md:hidden">
              <Button variant="ghost" size="sm" onClick={startNew}>
                New
              </Button>
              {conversations.map((conversation) => (
                <Button
                  key={conversation.id}
                  variant={conversation.id === conversationId ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => openConversation(conversation.id)}
                >
                  {conversation.title.slice(0, 28)}
                </Button>
              ))}
            </div>
          )}

          <header className="space-y-3 border-b border-border/60 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-2xl">Ask</h1>
              <div className="ml-auto flex items-center gap-2">
                <Select value={version} onValueChange={(value) => setVersion(value as StudyVersion)}>
                  <SelectTrigger className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STUDY_VERSIONS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {authLoading ? (
                  // Auth-neutral placeholder with the Button's own footprint.
                  // The session has not resolved yet, so neither "Sign in" nor
                  // the account menu is true; neither is shown until it does.
                  <span
                    aria-hidden="true"
                    data-auth-placeholder="true"
                    className="h-8 w-[68px] animate-pulse rounded-md bg-muted"
                  />
                ) : !user ? (
                  <Button size="sm" variant="outline" onClick={() => setAuthOpen(true)}>
                    Sign in
                  </Button>
                ) : null}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              A topic question is answered from the AIV. A named passage uses the edition you choose.
            </p>
            <fieldset className="space-y-2">
              <legend className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Answer style
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {PRIMARY_MODES.map((item) => {
                  const checked = primaryMode === item.id
                  return (
                    <label
                      key={item.id}
                      className={`flex items-start gap-2 rounded-lg border px-3 py-2 transition-colors ${
                        checked ? 'border-foreground/40 bg-muted/60' : 'border-border/60 hover:bg-muted/40'
                      } ${sending ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
                    >
                      <input
                        type="radio"
                        name="answer-style"
                        value={item.id}
                        checked={checked}
                        disabled={sending}
                        onChange={() => selectPrimary(item.id)}
                        aria-labelledby={`answer-style-${item.id}`}
                        aria-describedby={`answer-style-${item.id}-description`}
                        className="mt-1 h-4 w-4 shrink-0"
                      />
                      <span className="min-w-0">
                        <span id={`answer-style-${item.id}`} className="block text-sm font-medium">
                          {item.label}
                        </span>
                        <span
                          id={`answer-style-${item.id}-description`}
                          className="block text-xs text-muted-foreground"
                        >
                          {item.description}
                        </span>
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            {primaryMode === 'study' && (
              <fieldset className="space-y-2">
                <legend className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Study approach
                </legend>
                <div className="grid gap-2 sm:grid-cols-3">
                  {STUDY_APPROACHES.map((item) => {
                    const checked = mode === item.id
                    return (
                      <label
                        key={item.id}
                        className={`flex items-start gap-2 rounded-lg border px-3 py-2 transition-colors ${
                          checked ? 'border-foreground/40 bg-muted/60' : 'border-border/60 hover:bg-muted/40'
                        } ${sending ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
                      >
                        <input
                          type="radio"
                          name="study-approach"
                          value={item.id}
                          checked={checked}
                          disabled={sending}
                          onChange={() => selectMode(item.id)}
                          aria-labelledby={`study-approach-${item.id}`}
                          aria-describedby={`study-approach-${item.id}-description`}
                          className="mt-1 h-4 w-4 shrink-0"
                        />
                        <span className="min-w-0">
                          <span id={`study-approach-${item.id}`} className="block text-sm font-medium">
                            {item.label}
                          </span>
                          <span
                            id={`study-approach-${item.id}-description`}
                            className="block text-xs text-muted-foreground"
                          >
                            {item.description}
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            )}

            {primaryMode === 'exegete' && (
              <fieldset className="space-y-2">
                <legend className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Table depth
                </legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {(
                    [
                      {
                        id: 'standard' as const,
                        label: 'Standard',
                        description: 'Up to fifteen categories, one pass over the evidence.',
                      },
                      {
                        id: 'deep' as const,
                        label: 'Deep',
                        description: 'Up to thirty categories, a second proposal round to fill gaps.',
                      },
                    ]
                  ).map((item) => {
                    const checked = depth === item.id
                    return (
                      <label
                        key={item.id}
                        className={`flex items-start gap-2 rounded-lg border px-3 py-2 transition-colors ${
                          checked ? 'border-foreground/40 bg-muted/60' : 'border-border/60 hover:bg-muted/40'
                        } ${sending ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
                      >
                        <input
                          type="radio"
                          name="table-depth"
                          value={item.id}
                          checked={checked}
                          disabled={sending}
                          onChange={() => setDepth(item.id)}
                          aria-labelledby={`table-depth-${item.id}`}
                          aria-describedby={`table-depth-${item.id}-description`}
                          className="mt-1 h-4 w-4 shrink-0"
                        />
                        <span className="min-w-0">
                          <span id={`table-depth-${item.id}`} className="block text-sm font-medium">
                            {item.label}
                          </span>
                          <span
                            id={`table-depth-${item.id}-description`}
                            className="block text-xs text-muted-foreground"
                          >
                            {item.description}
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            )}

            <p className="text-xs text-muted-foreground">
              Changing style starts a new conversation. The current one stays in your studies.
            </p>
            {modeNotice && (
              <p role="status" aria-live="polite" className="text-xs text-muted-foreground">
                {modeNotice}
              </p>
            )}
          </header>

          <div ref={threadRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.length === 0 && (
              <div className="mx-auto max-w-2xl space-y-3 pt-8">
                {EXAMPLES.map((example) => (
                  <button
                    key={example.text}
                    type="button"
                    onClick={() => {
                      setMode(example.mode)
                      setVersion(example.version)
                      setDraft(example.text)
                    }}
                    className="block w-full rounded-lg border border-border/60 px-4 py-3 text-left text-sm hover:bg-muted"
                  >
                    <span className="mb-1 block text-xs uppercase tracking-wide text-muted-foreground">
                      {displayModeLabel(example.mode)}
                    </span>
                    {example.text}
                  </button>
                ))}
              </div>
            )}

            {messages.map((message) => (
              <article key={message.id} className={message.role === 'user' ? 'ml-auto max-w-2xl' : 'max-w-2xl'}>
                {message.role === 'assistant' && message.interpretation && (
                  <Understood
                    headingId={`understood-${message.id}`}
                    interpretation={message.interpretation}
                    onAsk={askAgain}
                    disabled={sending}
                  />
                )}
                {message.role === 'assistant' && (
                  <VerificationSummary
                    verification={message.metadata?.verification}
                    degraded={message.metadata?.retrieval?.degraded}
                  />
                )}
                <div
                  className={`whitespace-pre-wrap rounded-lg px-4 py-3 text-sm leading-relaxed ${
                    message.role === 'user' ? 'bg-muted' : 'border border-border/60'
                  }`}
                >
                  {message.content}
                </div>
                {message.role === 'assistant' && message.metadata?.exegesis && (
                  <ExegeteEvidenceTable annotation={message.metadata.exegesis} />
                )}
                {message.role === 'assistant' && message.interpretation && (
                  <Directions
                    headingId={`directions-${message.id}`}
                    chips={message.interpretation.chips}
                    onAsk={askAgain}
                    disabled={sending}
                  />
                )}
                {message.role === 'assistant' && message.packet && (
                  <Sources packet={message.packet} />
                )}
                {message.role === 'assistant' && (message.metadata?.nextSteps?.length ?? 0) > 0 && (
                  <NextSteps
                    headingId={`next-steps-${message.id}`}
                    steps={message.metadata?.nextSteps ?? []}
                    onAsk={askAgain}
                    disabled={sending}
                  />
                )}
              </article>
            ))}
            {awaitingFirstToken && (
              <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
                {mode === 'general'
                  ? 'Looking through Scripture…'
                  : mode === 'exegete'
                    ? 'Reading the passages and checking each row…'
                    : 'Reading the passage and the lexicon…'}
              </p>
            )}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </div>

          <form
            className="border-t border-border/60 p-4"
            onSubmit={(event) => {
              event.preventDefault()
              send()
            }}
          >
            <Textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  send()
                }
              }}
              aria-label="Ask about a passage, a word, or a conversation you need to prepare"
              placeholder="Ask about a passage, a word, or a conversation you need to prepare."
              className="min-h-[80px]"
            />
            <div className="mt-2 flex justify-end">
              <Button type="submit" disabled={sending || !draft.trim()}>
                {sending ? 'Asking…' : 'Ask'}
              </Button>
            </div>
          </form>
        </section>
      </div>
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  )
}

function Understood({
  headingId,
  interpretation,
  onAsk,
  disabled,
}: {
  headingId: string
  interpretation: StudyInterpretation
  onAsk: (question: string) => void
  disabled: boolean
}) {
  return (
    <section
      aria-labelledby={headingId}
      className="mb-2 rounded-lg border border-dashed border-border/60 px-3 py-2"
    >
      <p id={headingId} className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {interpretation.shape === 'phrase' ? 'Reading about' : 'Reading this as'}
      </p>
      {interpretation.parts.length === 0 ? (
        <p className="mt-1 text-sm text-muted-foreground">{interpretation.statement}</p>
      ) : (
        <ul className="mt-1 flex flex-wrap items-center gap-1.5 text-sm">
          {interpretation.parts.map((part) => (
            <UnderstoodPart key={part.id} part={part} onAsk={onAsk} disabled={disabled} />
          ))}
        </ul>
      )}
    </section>
  )
}

function UnderstoodPart({
  part,
  onAsk,
  disabled,
}: {
  part: StudyInterpretation['parts'][number]
  onAsk: (question: string) => void
  disabled: boolean
}) {
  // The link and the dismiss control are siblings inside the chip, never one
  // inside the other: a link that is also a button is one control to a mouse
  // and two to a keyboard.
  const removeQuery = part.removeQuery
  return (
    <li className="inline-flex items-center gap-1 rounded-full border border-border/60 px-2 py-0.5">
      {part.href ? (
        <Link
          href={part.href}
          className="underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/45"
        >
          {part.label}
        </Link>
      ) : (
        <span>{part.label}</span>
      )}
      {part.detail ? (
        <>
          {' '}
          <span className="text-xs text-muted-foreground">
            {part.detail}
            {part.detail === 'unverified' ? (
              <>
                {' '}
                <span className="sr-only">not traced to what was read</span>
              </>
            ) : null}
          </span>
        </>
      ) : null}
      {removeQuery ? (
        <button
          type="button"
          onClick={() => onAsk(removeQuery)}
          disabled={disabled}
          aria-label={`Ask again without ${part.label}`}
          className="ml-0.5 rounded-full px-1 text-xs leading-none text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/45 disabled:opacity-50"
        >
          <span aria-hidden="true">×</span>
        </button>
      ) : null}
    </li>
  )
}

function Directions({
  headingId,
  chips,
  onAsk,
  disabled,
}: {
  headingId: string
  chips: StudyChip[]
  onAsk: (question: string) => void
  disabled: boolean
}) {
  // No packet-evidenced next turn means no section at all, not an empty
  // placeholder that suggests one exists.
  if (chips.length === 0) return null
  return (
    <section aria-labelledby={headingId} className="mt-2 px-1">
      <p id={headingId} className="text-[11px] uppercase tracking-wide text-muted-foreground">
        Go next
      </p>
      <ul className="mt-1 flex flex-wrap gap-1.5">
        {chips.map((chip, index) => (
          <li key={`${chip.direction.kind}-${index}`}>
            <button
              type="button"
              onClick={() => onAsk(chip.question)}
              disabled={disabled}
              className="rounded-full border border-border/60 px-2.5 py-1 text-left text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/45 disabled:opacity-50"
            >
              {chip.label}
              {chip.verified === false ? (
                <>
                  {' '}
                  <span className="text-xs text-muted-foreground">
                    unverified{' '}
                    <span className="sr-only">not traced to what was read</span>
                  </span>
                </>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * A verse-search note is written for the model ("These are the verses in
 * Scripture that match for resurrection."). The reading above the answer
 * already names the subject in the reader's voice, so the note is not printed
 * again under the sources: one statement, the chip's. Any other note is
 * reader-facing and is shown unchanged.
 */
function readerThread(note: string): string | null {
  if (/^These are the verses in /.test(note)) return null
  return note
}

function Sources({ packet }: { packet: StudyPacket }) {
  const lexicon = packet.lexicon?.slice(0, 8) ?? []
  const refs = packet.crossReferences?.slice(0, 4) ?? []
  const thread = packet.note ? readerThread(packet.note) : null
  if (!packet.passage && lexicon.length === 0 && !thread) return null

  return (
    <div className="mt-2 space-y-1 px-1 text-xs text-muted-foreground">
      {packet.passage && (
        <p>
          {packet.passage.reference} ({packet.passage.version}
          {packet.passage.aivFallbackVerses?.length
            ? `; AIV for ${packet.passage.aivFallbackVerses.join(', ')}`
            : ''}
          )
        </p>
      )}
      {thread && <p>{thread}</p>}
      {lexicon.length > 0 && (
        <ul className="space-y-0.5">
          {lexicon.map((row) => (
            <li key={`${row.language}-${row.strongsNumber}-${row.lemma}`}>
              {row.language} {row.lemma}
              {row.transliteration ? ` (${row.transliteration})` : ''}
              {row.strongsNumber ? (
                <>
                  {' '}
                  <Link href={`/lexicon/${encodeURIComponent(row.strongsNumber)}`} className="underline-offset-2 hover:underline">
                    {row.strongsNumber}
                  </Link>
                </>
              ) : null}
              : {row.gloss}
              {typeof row.frequency === 'number' && row.frequency > 0
                ? ` · ${row.frequency.toLocaleString('en-US')} occurrences in the source lexicon`
                : ''}
            </li>
          ))}
        </ul>
      )}
      {refs.length > 0 && <p>Also linked: {refs.map((ref) => ref.reference).join(', ')}</p>}
    </div>
  )
}

function NextSteps({
  headingId,
  steps,
  onAsk,
  disabled,
}: {
  headingId: string
  steps: TurnNextStep[]
  onAsk: (question: string) => void
  disabled: boolean
}) {
  if (steps.length === 0) return null
  return (
    <section aria-labelledby={headingId} className="mt-2 px-1">
      <p id={headingId} className="text-[11px] uppercase tracking-wide text-muted-foreground">
        Where to go next
      </p>
      <ul className="mt-1 flex flex-wrap gap-1.5">
        {steps.map((step) => (
          <li key={step.question}>
            <button
              type="button"
              onClick={() => onAsk(step.question)}
              disabled={disabled}
              className="rounded-full border border-border/60 px-2.5 py-1 text-left text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/45 disabled:opacity-50"
            >
              {step.label}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

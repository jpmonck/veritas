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
import type { StudyChip, StudyInterpretation } from '@/lib/services/study-interpretation'

type StudyMode = 'study' | 'prepare' | 'language'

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
  passage: { reference: string; text: string; version: string } | null
  lexicon: LexiconRow[]
  crossReferences: { reference: string; text: string; connectionType: string }[]
  note: string | null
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
}

interface Conversation {
  id: string
  title: string
  mode: StudyMode
  bible_version: StudyVersion
  updated_at: string
}

const MODES: { id: StudyMode; label: string; hint: string }[] = [
  { id: 'study', label: 'Study', hint: 'A biblical question, answered from the text and the lexicon.' },
  { id: 'prepare', label: 'Prepare', hint: 'A scaffold for a sermon, study, devotional, or pastoral conversation.' },
  { id: 'language', label: 'Language', hint: 'Trace a wording to its Greek, Hebrew, or Aramaic entry.' },
]

const EXAMPLES: { mode: StudyMode; version: StudyVersion; text: string }[] = [
  { mode: 'study', version: 'ESV', text: 'What does John 1:14 say about the Word becoming flesh?' },
  { mode: 'prepare', version: 'ESV', text: 'I need a scaffold for a Bible study on Romans 8:1, not a finished sermon.' },
  { mode: 'language', version: 'ESV', text: 'Trace the Hebrew word hesed and show how it is used.' },
]

export function StudyChat() {
  const { user, loading: authLoading } = useAuth()
  const searchParams = useSearchParams()
  const prefilled = useRef(false)
  const [mode, setMode] = useState<StudyMode>('study')
  const [version, setVersion] = useState<StudyVersion>('ESV')
  const [draft, setDraft] = useState('')
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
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
    loadConversations().catch(() => setError('Could not load history'))
  }, [loadConversations])

  useEffect(() => {
    if (prefilled.current) return
    prefilled.current = true
    const q = searchParams.get('q')
    const requested = searchParams.get('mode')
    if (q) setDraft(q)
    if (requested === 'study' || requested === 'prepare' || requested === 'language') {
      setMode(requested)
    }
  }, [searchParams])

  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight })
  }, [messages, sending])

  async function openConversation(id: string) {
    setError(null)
    setConversationId(id)
    const response = await fetch(`/api/chat/${id}`)
    const data = await response.json()
    if (!response.ok) {
      setError(data.error || 'Could not open that conversation')
      return
    }
    setMode(data.conversation.mode)
    setVersion(data.conversation.bible_version)
    setMessages(data.messages || [])
  }

  function startNew() {
    setConversationId(null)
    setMessages([])
    setError(null)
    setDraft('')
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

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(conversationId ? { conversationId } : {}),
          message,
          mode,
          version,
        }),
      })
      const data = await response.json()
      if (!response.ok) {
        setMessages((current) => current.filter((item) => item.id !== optimisticId))
        if (fromComposer) setDraft(message)
        if (response.status === 401) setAuthOpen(true)
        setError(data.error || 'The question did not go through')
        return
      }
      setConversationId(data.conversationId)
      setMessages((current) => [
        ...current.filter((item) => item.id !== optimisticId),
        ...(data.messages || []),
      ])
      await loadConversations()
    } catch {
      setMessages((current) => current.filter((item) => item.id !== optimisticId))
      if (fromComposer) setDraft(message)
      setError('The question did not go through')
    } finally {
      setSending(false)
    }
  }

  function askAgain(question: string) {
    if (!question || sending) return
    void send(question)
  }

  const activeHint = MODES.find((item) => item.id === mode)?.hint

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
                  <span className="text-xs capitalize text-muted-foreground">{conversation.mode}</span>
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
                {!user && (
                  <Button size="sm" variant="outline" onClick={() => setAuthOpen(true)}>
                    Sign in
                  </Button>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {MODES.map((item) => (
                <Button
                  key={item.id}
                  type="button"
                  size="sm"
                  variant={mode === item.id ? 'default' : 'outline'}
                  onClick={() => setMode(item.id)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">{activeHint}</p>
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
                      {example.mode}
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
                <div
                  className={`whitespace-pre-wrap rounded-lg px-4 py-3 text-sm leading-relaxed ${
                    message.role === 'user' ? 'bg-muted' : 'border border-border/60'
                  }`}
                >
                  {message.content}
                </div>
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
              </article>
            ))}
            {sending && (
              <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
                Reading the passage and the lexicon…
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
        Understood as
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
      {part.detail ? <span className="text-xs text-muted-foreground">{part.detail}</span> : null}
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
                <span className="ml-1 text-xs text-muted-foreground">unverified</span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Sources({ packet }: { packet: StudyPacket }) {
  const lexicon = packet.lexicon?.slice(0, 8) ?? []
  const refs = packet.crossReferences?.slice(0, 4) ?? []
  if (!packet.passage && lexicon.length === 0 && !packet.note) return null

  return (
    <div className="mt-2 space-y-1 px-1 text-xs text-muted-foreground">
      {packet.passage && (
        <p>
          {packet.passage.reference} ({packet.passage.version})
        </p>
      )}
      {packet.note && <p>{packet.note}</p>}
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

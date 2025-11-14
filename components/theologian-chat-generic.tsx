'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { renderMarkdown } from '@/lib/utils/markdown'
import { ExportResearch } from '@/components/export-research'
import { ExportErrorBoundary } from '@/components/error-boundary-wrapper'

interface Message {
  role: 'user' | 'theologian'
  content: string
}

interface Props {
  theologian: 'augustine' | 'calvin' | 'luther' | 'aquinas' | 'athanasius' | 'origen'
  passage?: string
}

const theologianNames = {
  augustine: 'Augustine',
  calvin: 'Calvin',
  luther: 'Luther',
  aquinas: 'Aquinas',
  athanasius: 'Athanasius',
  origen: 'Origen',
}

export function TheologianChatGeneric({ theologian, passage }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [liveReply, setLiveReply] = useState<string | null>(null)
  const [contextBlocks, setContextBlocks] = useState<Array<{ title: string; content: string }>>([])

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault()
    const content = input.trim()
    if (!content) return

    setMessages((prev) => [...prev, { role: 'user', content }])
    setInput('')
    setLoading(true)
    setError(null)
    setStatusMessage(null)
    setLiveReply(null)
    setContextBlocks([])

    try {
      const response = await fetch(`/api/theologian/${theologian}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: content, passage }),
      })
      if (!response.ok) {
        const payload = await response.json().catch(() => null)
        const message =
          payload?.message || payload?.error || `HTTP ${response.status} ${response.statusText}`
        throw new Error(message)
      }

      if (!response.body) {
        throw new Error('Streaming response not available')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let finalText = ''

      const handlePayload = (payload: any) => {
        switch (payload.event) {
          case 'status':
            setStatusMessage(typeof payload.message === 'string' ? payload.message : null)
            break
          case 'context':
            if (Array.isArray(payload.blocks)) {
              setContextBlocks(payload.blocks)
            }
            break
          case 'delta': {
            const chunk = typeof payload.content === 'string' ? payload.content.trim() : ''
            if (chunk) {
              finalText = finalText ? `${finalText}\n\n${chunk}` : chunk
              setLiveReply(finalText)
            }
            break
          }
          case 'error':
            throw new Error(
              typeof payload.message === 'string'
                ? payload.message
                : 'Failed to generate response',
            )
          case 'done':
            break
          default:
            break
        }
      }

      while (true) {
        const { value, done } = await reader.read()
        if (value) {
          buffer += decoder.decode(value, { stream: true })
          let newlineIndex: number
          while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
            const raw = buffer.slice(0, newlineIndex).trim()
            buffer = buffer.slice(newlineIndex + 1)
            if (!raw) continue

            let payload: any
            try {
              payload = JSON.parse(raw)
            } catch (parseError) {
              console.warn('Invalid theologian stream chunk:', raw, parseError)
              continue
            }

            handlePayload(payload)
          }
        }
        if (done) break
      }

      if (buffer.trim()) {
        try {
          const payload = JSON.parse(buffer.trim())
          handlePayload(payload)
        } catch (parseError) {
          console.warn('Invalid theologian trailing chunk:', buffer, parseError)
        }
      }

      if (finalText.trim()) {
        setMessages((prev) => [...prev, { role: 'theologian', content: finalText.trim() }])
      } else {
        setError('No response generated.')
      }
      setLiveReply(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to chat')
    } finally {
      setLoading(false)
      setStatusMessage(null)
    }
  }

  const theologianName = theologianNames[theologian]

  // Prepare export data
  const exportData = {
    query: `Conversation with ${theologianName}`,
    analysis: messages.map(m => `${m.role === 'user' ? 'You' : theologianName}: ${m.content}`).join('\n\n'),
    theologian: theologianName,
    timestamp: new Date().toISOString(),
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="font-serif text-accent">Chat with {theologianName}</CardTitle>
          {messages.length > 0 && (
            <ExportErrorBoundary>
              <ExportResearch
                data={exportData}
                title={`Conversation with ${theologianName}`}
              />
            </ExportErrorBoundary>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {contextBlocks.length > 0 && (
            <div className="space-y-2 rounded-md border border-border bg-muted/40 p-3 text-sm">
              <p className="font-semibold text-foreground">Context</p>
              <div className="space-y-2">
                {contextBlocks.map((block, idx) => (
                  <div key={`${block.title}-${idx}`} className="space-y-1">
                    <p className="font-medium text-foreground">{block.title}</p>
                    <p className="whitespace-pre-wrap text-muted-foreground">{block.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {statusMessage && (
            <p className="text-xs text-muted-foreground">{statusMessage}</p>
          )}

          <ScrollArea className="h-[360px] p-2 border rounded-md bg-card">
            <div className="space-y-3">
              {messages.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Ask {theologianName} about a passage or doctrine.
                </p>
              )}
              {messages.map((m, idx) => (
                <div key={idx} className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    {m.role === 'user' ? 'You' : theologianName}
                  </p>
                  <div
                    className={
                      m.role === 'user'
                        ? 'bg-muted p-3 rounded-md'
                        : 'bg-accent/10 p-3 rounded-md'
                    }
                  >
                    {m.role === 'theologian' ? (
                      <div
                        className="prose prose-sm dark:prose-invert max-w-none text-sm leading-relaxed"
                        dangerouslySetInnerHTML={{
                          __html: renderMarkdown(m.content),
                        }}
                      />
                    ) : (
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">
                        {m.content}
                      </p>
                    )}
                  </div>
                </div>
              ))}
              {liveReply && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">{theologianName} (draft)</p>
                  <div className="bg-accent/10 p-3 rounded-md">
                    <div
                      className="prose prose-sm dark:prose-invert max-w-none text-sm leading-relaxed"
                      dangerouslySetInnerHTML={{
                        __html: renderMarkdown(liveReply),
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <form onSubmit={send} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask ${theologianName}...`}
              disabled={loading}
            />
            <Button type="submit" disabled={loading || !input.trim()}>
              {loading ? 'Thinking…' : 'Send'}
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  )
}

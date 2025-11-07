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

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault()
    const content = input.trim()
    if (!content) return

    const next = [...messages, { role: 'user', content }]
    setMessages(next)
    setInput('')
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/theologian/${theologian}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: content, passage }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to chat')
      }
      setMessages([...next, { role: 'theologian', content: data.reply }])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to chat')
    } finally {
      setLoading(false)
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

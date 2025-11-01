'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { renderMarkdown } from '@/lib/utils/markdown'
import { Search, BookOpen, Loader2 } from 'lucide-react'

interface Props {
  initialConcept?: string
}

export function ConceptTracer({ initialConcept = '' }: Props) {
  const [concept, setConcept] = useState(initialConcept)
  const [analysis, setAnalysis] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [elapsedTime, setElapsedTime] = useState(0)

  const handleTrace = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!concept.trim()) return

    setLoading(true)
    setError(null)
    setAnalysis(null)
    setElapsedTime(0)
    const startTime = Date.now()

    // Update timer every second while loading
    const timerInterval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)

    try {
      const response = await fetch('/api/research/concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concept: concept.trim() }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to trace concept')
      }

      if (data.success && data.analysis) {
        setAnalysis(data.analysis)
      }
    } catch (err) {
      console.error('Concept tracer error:', err)
      setError(err instanceof Error ? err.message : 'Failed to trace concept')
    } finally {
      clearInterval(timerInterval)
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleTrace} className="flex flex-col md:flex-row gap-3">
        <Input
          value={concept}
          onChange={(e) => setConcept(e.target.value)}
          placeholder="Enter concept (e.g., grace, salvation, covenant, faith)"
          className="flex-1"
          disabled={loading}
        />
        <Button type="submit" disabled={loading || !concept.trim()}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Tracing...
            </>
          ) : (
            <>
              <Search className="mr-2 h-4 w-4" />
              Trace Concept
            </>
          )}
        </Button>
      </form>

      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive text-sm">{error}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-accent">
            <BookOpen className="h-5 w-5" />
            Concept Tracer: {concept || 'Untitled'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px] pr-3">
            {loading ? (
              <div className="text-center py-12 space-y-3">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-accent" />
                <p className="text-muted-foreground text-sm">
                  Tracing concept across Scripture...
                </p>
                {elapsedTime > 0 && (
                  <p className="text-xs text-muted-foreground font-mono">
                    {elapsedTime}s elapsed
                  </p>
                )}
              </div>
            ) : analysis ? (
              <div
                className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(analysis) }}
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                Enter a concept above and click "Trace Concept" to see how it
                appears across Scripture. Try concepts like: grace, salvation,
                covenant, faith, love, redemption, holiness, or justice.
              </p>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}

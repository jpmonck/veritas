import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { renderMarkdown } from '@/lib/utils/markdown'
import { Layers } from 'lucide-react'

interface Props {
  passage?: string
}

export default function SystematicAnalysisPanel({ passage: initialPassage = '' }: Props) {
  const [passage, setPassage] = useState(initialPassage)
  const [focus, setFocus] = useState<'themes' | 'categories' | 'doctrinal' | 'all'>('all')
  const [analysis, setAnalysis] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [elapsedTime, setElapsedTime] = useState(0)

  const handleAnalyze = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!passage.trim()) return

    setLoading(true)
    setError(null)
    setElapsedTime(0)
    const startTime = Date.now()

    // Update timer every second while loading
    const timerInterval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)

    try {
      const response = await fetch('/api/research/systematic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passage, focus }),
      })

      const data = await response.json()
      if (!response.ok) {
        let errorMsg = data.error || 'Failed to perform systematic analysis';
        if (response.status === 500) {
          errorMsg = 'Server error during analysis. Please try again in a moment.';
        } else if (response.status === 503) {
          errorMsg = 'Analysis service temporarily unavailable. Please try again later.';
        } else if (response.status === 429) {
          errorMsg = 'Too many requests. Please wait a moment before analyzing again.';
        }
        throw new Error(errorMsg);
      }

      setAnalysis(data.analysis || '')
    } catch (err) {
      const errorMsg = err instanceof Error 
        ? err.message 
        : 'Failed to perform systematic analysis';
      setError(errorMsg)
    } finally {
      clearInterval(timerInterval)
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleAnalyze} className="flex flex-col md:flex-row gap-3">
        <Input
          value={passage}
          onChange={(e) => setPassage(e.target.value)}
          placeholder="Enter passage (e.g., John 1:14, Romans 8:28)"
          className="flex-1"
          disabled={loading}
        />
        <div className="flex gap-2">
          <select
            className="border rounded-md px-3 py-2 text-sm bg-background"
            value={focus}
            onChange={(e) => setFocus(e.target.value as any)}
            disabled={loading}
          >
            <option value="all">All</option>
            <option value="themes">Themes</option>
            <option value="categories">Categories</option>
            <option value="doctrinal">Doctrinal</option>
          </select>
          <Button type="submit" disabled={loading || !passage.trim()}>
            {loading ? 'Analyzing...' : 'Analyze'}
          </Button>
        </div>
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
            <Layers className="h-5 w-5" />
            Systematic Connections
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[420px] pr-3">
            {loading ? (
              <div className="text-center py-12 space-y-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto"></div>
                <p className="text-muted-foreground text-sm">
                  Performing systematic analysis...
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
              <p className="text-sm text-muted-foreground">Enter a passage and click Analyze to see systematic connections.</p>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}

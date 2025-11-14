'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { renderMarkdown } from '@/lib/utils/markdown'
import { Search, BookOpen, Loader2, Languages, Layers } from 'lucide-react'
import type { ConceptMapResult } from '@/lib/services/concept-mapper-service'

interface Props {
  initialConcept?: string
}

export function ConceptTracer({ initialConcept = '' }: Props) {
  const [concept, setConcept] = useState(initialConcept)
  const [analysis, setAnalysis] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [conceptMap, setConceptMap] = useState<ConceptMapResult | null>(null)
  const [mapLoading, setMapLoading] = useState(false)
  const [mapError, setMapError] = useState<string | null>(null)

  const handleTrace = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!concept.trim()) return

    setLoading(true)
    setMapLoading(true)
    setError(null)
    setMapError(null)
    setAnalysis(null)
    setConceptMap(null)
    setElapsedTime(0)
    const startTime = Date.now()

    // Update timer every second while loading
    const timerInterval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)

    try {
      const trimmedConcept = concept.trim()

      // Fetch lexical concept map first
      try {
        const mapResponse = await fetch('/api/research/concept-map', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ concept: trimmedConcept }),
        })

        const mapData = await mapResponse.json()

        if (!mapResponse.ok) {
          throw new Error(mapData.error || 'Failed to build concept map')
        }

        if (mapData.success && mapData.conceptMap) {
          setConceptMap(mapData.conceptMap as ConceptMapResult)
        } else {
          setConceptMap(null)
        }
      } catch (mapErr) {
        console.error('Concept map error:', mapErr)
        setMapError(mapErr instanceof Error ? mapErr.message : 'Failed to build concept map')
      } finally {
        setMapLoading(false)
      }

      // Fetch AI-driven analysis
      const response = await fetch('/api/research/concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concept: trimmedConcept }),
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

  const renderConceptMap = () => {
    if (mapLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-10 space-y-2 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
          <p className="text-sm">Analyzing cross-testament usage...</p>
        </div>
      )
    }

    if (mapError) {
      return <p className="text-sm text-destructive">{mapError}</p>
    }

    if (!conceptMap || conceptMap.totalWords === 0) {
      return (
        <p className="text-sm text-muted-foreground">
          No lexical matches were found for “{concept}”. Try a broader concept name or alternative wording.
        </p>
      )
    }

    return (
      <div className="space-y-6">
        {conceptMap.matchedDomains.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Matched Semantic Domains</p>
            <div className="flex flex-wrap gap-2">
              {conceptMap.matchedDomains.map((domain) => (
                <Badge key={domain} variant="outline" className="text-xs font-medium">
                  {domain}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {conceptMap.languages.map(({ language, words, totalOccurrences, totalWords }, index) => (
          <div key={language} className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Languages className="h-4 w-4 text-accent" />
                <h4 className="text-sm font-semibold capitalize">{language} ({totalWords} words)</h4>
              </div>
              <Badge variant="secondary" className="text-xs">
                {totalOccurrences} sample occurrences
              </Badge>
            </div>

            <div className="space-y-3">
              {words.map((word) => (
                <Card key={word.id} className="border-muted">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div>
                        <div className="text-base font-semibold text-foreground">
                          {word.lemma}
                          <span className="ml-2 text-xs uppercase tracking-wide text-muted-foreground">
                            {word.strongsNumber}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {word.transliteration ? `${word.transliteration} · ` : ''}
                          {word.definition}
                        </p>
                      </div>
                      {typeof word.frequency === 'number' && word.frequency > 0 && (
                        <Badge variant="outline" className="text-xs">
                          Frequency: {word.frequency}
                        </Badge>
                      )}
                    </div>

                    {word.semanticDomains.length > 0 && (
                      <div className="flex flex-wrap gap-2 text-xs">
                        {word.semanticDomains.map((domain) => (
                          <Badge key={domain} variant="outline">
                            {domain}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {Object.keys(word.books).length > 0 && (
                      <div className="text-xs text-muted-foreground">
                        <span className="font-semibold">Books: </span>
                        {Object.entries(word.books)
                          .map(([book, count]) => `${book} (${count})`)
                          .join(', ')}
                      </div>
                    )}

                    {word.occurrences.length > 0 && (
                      <div className="space-y-2 text-sm">
                        <p className="text-xs font-semibold uppercase text-muted-foreground">Sample Occurrences</p>
                        <div className="space-y-2">
                          {word.occurrences.map((occurrence, idx) => (
                            <div key={`${occurrence.passage}-${idx}`} className="rounded border border-border p-2">
                              <div className="flex items-center justify-between text-xs font-medium text-foreground">
                                <span>{occurrence.passage}</span>
                                {occurrence.form && (
                                  <span className="italic text-muted-foreground">{occurrence.form}</span>
                                )}
                              </div>
                              {occurrence.verseText && (
                                <p className="mt-1 text-xs text-muted-foreground">{occurrence.verseText}</p>
                              )}
                              {occurrence.contextWindow && !occurrence.verseText && (
                                <p className="mt-1 text-xs italic text-muted-foreground">
                                  {occurrence.contextWindow}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}

              {words.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  No lexical entries found for this concept in the {language} corpus.
                </p>
              )}
            </div>

            {index < conceptMap.languages.length - 1 && <Separator className="my-4" />}
          </div>
        ))}
      </div>
    )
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

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-accent">
            <Layers className="h-5 w-5" />
            Cross-Testament Concept Map
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[420px] pr-3">
            {renderConceptMap()}
          </ScrollArea>
        </CardContent>
      </Card>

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

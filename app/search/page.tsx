'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { InteractiveResultsPanel } from '@/components/interactive-results-panel'
import { ExegeticalAnalysisPanel } from '@/components/exegetical-analysis-panel'
import SystematicAnalysisPanel from '@/components/systematic-analysis-panel'
import { HistoricalTimeline } from '@/components/historical-timeline'
import TheologianChat from '@/components/theologian-chat'
import { TheologianChatGeneric } from '@/components/theologian-chat-generic'
import CrossReferenceGraphEnhanced from '@/components/cross-reference-graph-enhanced'
import { ConceptTracer } from '@/components/concept-tracer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { ResearchContext } from '@/lib/schemas/theological'
import { extractVerseFromQuery } from '@/lib/utils/verse-parser'
import { renderMarkdown } from '@/lib/utils/markdown'
import { searchHistory } from '@/lib/utils/search-history'

function SearchPageContent() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  const [results, setResults] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const verseRef = query ? extractVerseFromQuery(query) : null

  useEffect(() => {
    if (!query) {
      setLoading(false)
      return
    }

    const fetchResults = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await fetch('/api/research', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query }),
        })
        
        const data = await response.json()
        
        if (!response.ok) {
          const errorMessage = data.error || `Failed to fetch results: ${response.status}`
          
          // Provide helpful error messages based on status
          if (response.status === 500) {
            throw new Error('Server error. Please try again in a moment.')
          } else if (response.status === 503) {
            throw new Error('Service temporarily unavailable. Please try again later.')
          } else if (response.status === 429) {
            throw new Error('Too many requests. Please wait a moment before searching again.')
          }
          
          throw new Error(errorMessage)
        }
        
        // Save successful search to history
        if (data.success) {
          searchHistory.add(query, verseRef?.formatted)
        }
        
        setResults(data)
      } catch (error) {
        console.error('Failed to fetch results:', error)
        const errorMessage = error instanceof Error 
          ? error.message 
          : 'Failed to load research results. Please try again.'
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    fetchResults()
  }, [query])

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
          <p className="text-muted-foreground">Loading research results...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-serif mb-2">
            Research Results: <span className="text-accent">{query}</span>
          </h1>
          {verseRef && (
            <p className="text-muted-foreground mb-4">
              Verse detected: <span className="font-medium">{verseRef.formatted}</span>
            </p>
          )}
          {results?.response && (
            <div className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Research Assistant Response</CardTitle>
                </CardHeader>
                <CardContent>
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(results.response) }}
                  />
                </CardContent>
              </Card>
            </div>
          )}
        </div>
        
        <Tabs defaultValue="results" className="w-full">
          <TabsList className="grid w-full grid-cols-8 lg:flex lg:flex-wrap">
            <TabsTrigger value="results">Interactive Results</TabsTrigger>
            <TabsTrigger value="concept">Concept Tracer</TabsTrigger>
            <TabsTrigger value="exegesis">Deep Exegesis</TabsTrigger>
            <TabsTrigger value="historical">Historical Harmony</TabsTrigger>
            <TabsTrigger value="systematic">Systematic Connections</TabsTrigger>
            <TabsTrigger value="crossrefs">Cross-Refs Graph</TabsTrigger>
            <TabsTrigger value="theologians">Theologians</TabsTrigger>
          </TabsList>
          
          <TabsContent value="results" className="mt-6">
            <InteractiveResultsPanel 
              initialQuery={query} 
              verseReference={verseRef?.formatted || results?.verseReference?.formatted}
            />
          </TabsContent>

          <TabsContent value="concept" className="mt-6">
            <ConceptTracer initialConcept={verseRef ? undefined : query} />
          </TabsContent>
          
          <TabsContent value="exegesis" className="mt-6">
            <ExegeticalAnalysisPanel 
              passage={verseRef?.formatted || query}
            />
          </TabsContent>
          
          <TabsContent value="historical" className="mt-6">
            <HistoricalTimeline 
              passage={verseRef?.formatted || query}
            />
          </TabsContent>

          <TabsContent value="systematic" className="mt-6">
            <SystematicAnalysisPanel passage={verseRef?.formatted || query} />
          </TabsContent>

              <TabsContent value="crossrefs" className="mt-6">
                <CrossReferenceGraphEnhanced seedReference={verseRef?.formatted || ''} />
              </TabsContent>

              <TabsContent value="theologians" className="mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <TheologianChat passage={verseRef?.formatted || undefined} />
                  <TheologianChatGeneric theologian="calvin" passage={verseRef?.formatted || undefined} />
                  <TheologianChatGeneric theologian="luther" passage={verseRef?.formatted || undefined} />
                  <TheologianChatGeneric theologian="aquinas" passage={verseRef?.formatted || undefined} />
                  <TheologianChatGeneric theologian="athanasius" passage={verseRef?.formatted || undefined} />
                  <TheologianChatGeneric theologian="origen" passage={verseRef?.formatted || undefined} />
                </div>
              </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
          <p className="text-muted-foreground">Loading search...</p>
        </div>
      </main>
    }>
      <SearchPageContent />
    </Suspense>
  )
}

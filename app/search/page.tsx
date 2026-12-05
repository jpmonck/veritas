'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { InteractiveResultsPanel } from '@/components/interactive-results-panel'
import { ExegeticalAnalysisPanel } from '@/components/exegetical-analysis-panel'
import SystematicAnalysisPanel from '@/components/systematic-analysis-panel'
import { HistoricalTimeline } from '@/components/historical-timeline'
import TheologianChat from '@/components/theologian-chat'
import { TheologianChatGeneric } from '@/components/theologian-chat-generic'
import CrossReferenceGraphEnhanced from '@/components/cross-reference-graph-enhanced'
import { ConceptTracer } from '@/components/concept-tracer'
import { SermonGenerator } from '@/components/sermon-generator'
import { DevotionalGenerator } from '@/components/devotional-generator'
import { ContentGenerator } from '@/components/content-generator'
import { BlogGenerator } from '@/components/blog-generator'
import { PodcastGenerator } from '@/components/podcast-generator'
import { EmailGenerator } from '@/components/email-generator'
import { SocialGenerator } from '@/components/social-generator'
import { WeeklyContentBundle } from '@/components/weekly-content-bundle'
import { CrisisResponseGenerator } from '@/components/crisis-response-generator'
import { EmailSeriesGenerator } from '@/components/email-series-generator'
import { ContentCalendarGenerator } from '@/components/content-calendar-generator'
import { NewsletterBuilder } from '@/components/newsletter-builder'
import { AcademicTools } from '@/components/academic-tools'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { ResearchContext } from '@/lib/schemas/theological'
import { extractVerseFromQuery } from '@/lib/utils/verse-parser'
import { renderMarkdown } from '@/lib/utils/markdown'
import { searchHistory } from '@/lib/utils/search-history'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { Suspense as BreadcrumbsSuspense } from 'react'
import Link from 'next/link'
import { SemanticMapIntegrated } from '@/components/semantic-bible-map-integrated'
import { BiblicalGeographyMap } from '@/components/biblical-geography-map'
import { MapErrorBoundary } from '@/components/error-boundary-wrapper'
import { SearchErrorBoundary } from '@/components/error-boundary-wrapper'
import { TheologianErrorBoundary } from '@/components/error-boundary-wrapper'
import { OnboardingTour } from '@/components/onboarding-tour'
import { SearchLexiconPointer } from '@/components/search-lexicon-pointer'
import { searchOnboardingTour } from '@/lib/onboarding-tours'

type Category = 'study' | 'explore' | 'create'

// Tab organization by navigation category. The values are deliberately widened
// to `readonly string[]`: with `as const` the lookup below yields a union of
// three different literal tuples, and `.includes(tabParam)` on that union
// infers the argument type as `never`.
const TAB_CATEGORIES: Record<Category, readonly string[]> = {
  study: ['results', 'exegesis', 'historical', 'systematic', 'crossrefs', 'concept', 'semantic-map', 'geography'],
  explore: ['systematic', 'concept', 'geography', 'results'],
  create: ['sermon', 'blog', 'podcast', 'email', 'social', 'devotional', 'weekly', 'crisis', 'email-series', 'calendar', 'newsletter', 'content', 'academic'],
}

const CATEGORY_ALIASES: Record<string, Category> = {
  research: 'study',
  content: 'create',
  theologians: 'explore',
  tools: 'explore',
}

const CATEGORY_BUTTONS: { key: Category; label: string; defaultTab: string }[] = [
  { key: 'study', label: 'Study', defaultTab: 'results' },
  { key: 'explore', label: 'Explore', defaultTab: 'systematic' },
  { key: 'create', label: 'Create', defaultTab: 'sermon' },
]

function isCategory(value: string | null): value is Category {
  return value !== null && Object.prototype.hasOwnProperty.call(TAB_CATEGORIES, value)
}

function getCategoryForTab(tab: string): Category {
  for (const [category, tabs] of Object.entries(TAB_CATEGORIES)) {
    if (tabs.includes(tab)) {
      return category as Category
    }
  }
  return 'study'
}

function SearchPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  const tabParam = searchParams.get('tab') || 'results'
  const rawCategory = searchParams.get('category')
  const normalizedCategory =
    (rawCategory && (CATEGORY_ALIASES[rawCategory] ?? (isCategory(rawCategory) ? rawCategory : undefined))) || undefined
  const [results, setResults] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const verseRef = query ? extractVerseFromQuery(query) : null
  
  // Get tabs for current category
  const currentCategory = normalizedCategory || getCategoryForTab(tabParam)
  const availableTabs = TAB_CATEGORIES[currentCategory] || TAB_CATEGORIES.study
  const activeTab = availableTabs.includes(tabParam) ? tabParam : availableTabs[0] || 'results'

  useEffect(() => {
    if (currentCategory === 'create') {
      router.replace(`/create?tab=${activeTab}`)
      return
    }
    if (!query) {
      setLoading(false)
      setError(null)
      return
    }

    // `/api/research` runs the research agent, which makes external model and
    // provider calls and has been measured at 34.7s for a single query. The
    // page no longer waits for it before rendering, but the request still
    // needs a ceiling so a stuck gateway cannot leave it open forever.
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 90_000)
    let cancelled = false

    const fetchResults = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await fetch('/api/research', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query }),
          signal: controller.signal,
        })
        
        const data = await response.json()

        if (cancelled) return
        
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
        if (cancelled) return
        console.error('Failed to fetch results:', error)
        const errorMessage = error instanceof DOMException && error.name === 'AbortError'
          ? 'The research assistant took too long. Please try a narrower query.'
          : error instanceof Error
            ? error.message
            : 'Failed to load research results. Please try again.'
        setError(errorMessage)
      } finally {
        clearTimeout(timeoutId)
        if (!cancelled) setLoading(false)
      }
    }

    fetchResults()

    return () => {
      cancelled = true
      clearTimeout(timeoutId)
      controller.abort()
    }
  }, [query, currentCategory, activeTab, router])

  if (currentCategory === 'create') {
    return <main className="min-h-screen bg-background" />
  }

  return (
    <div className="bg-background">
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          {query ? (
            <>
              <h1 className="text-4xl font-serif mb-2">
                Research Results: <span className="text-accent">{query}</span>
              </h1>
              {verseRef && (
                <p className="text-muted-foreground mb-4">
                  Verse detected: <span className="font-medium">{verseRef.formatted}</span>
                </p>
              )}
            </>
          ) : (
            <>
              <h1 className="text-4xl font-serif mb-2">Search Scripture</h1>
              <p className="text-muted-foreground mb-4">
                Enter a passage, word, or question to begin.
              </p>
            </>
          )}
          {/* A single typed word points at its lexicon entry. Multi-word
              queries render nothing here, so a passage search is unchanged. */}
          {query ? <SearchLexiconPointer query={query} /> : null}
          {query && loading && (
            <div className="mt-4">
              <Card>
                <CardContent className="flex items-center gap-3 py-6">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-accent"></div>
                  <p className="text-muted-foreground">
                    The research assistant is composing an answer. This can take up to a
                    minute; the rest of the page is ready to use meanwhile.
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
          {query && error && (
            <div className="mt-4">
              <Card className="max-w-xl">
                <CardHeader>
                  <CardTitle>Error</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-destructive">{error}</p>
                </CardContent>
              </Card>
            </div>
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
        
        <BreadcrumbsSuspense fallback={null}>
          <Breadcrumbs />
        </BreadcrumbsSuspense>
        
        {/* Category tabs - show which category you're in */}
        <div className="mb-4 border-b border-border/40">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {CATEGORY_BUTTONS.map(({ key, label, defaultTab }) => (
              <button
                key={key}
                onClick={() => {
                  if (key === 'create') {
                    router.push(`/create?tab=${defaultTab}`)
                    return
                  }
                  const url = new URL(window.location.href)
                  url.searchParams.set('category', key)
                  url.searchParams.set('tab', defaultTab)
                  window.location.href = url.toString()
                }}
                className={`px-4 py-2 text-sm font-medium whitespace-nowrap rounded-t-lg transition-colors ${
                  currentCategory === key
                    ? 'text-accent border-b-2 border-accent bg-accent/5'
                    : 'text-muted-foreground hover:text-accent'
                }`}
              >
                {label}
              </button>
            ))}
            <Link
              href="/community"
              className="px-4 py-2 text-sm font-medium whitespace-nowrap rounded-t-lg transition-colors text-muted-foreground hover:text-accent hover:bg-accent/5"
            >
              Community
            </Link>
          </div>
        </div>
        
        <Tabs defaultValue={activeTab} key={`${currentCategory}-${activeTab}`} className="w-full mt-6">
          <TabsList className="grid w-full grid-cols-3 md:grid-cols-4 lg:flex lg:flex-wrap">
            {availableTabs.includes('results') && <TabsTrigger value="results">Results</TabsTrigger>}
            {availableTabs.includes('exegesis') && <TabsTrigger value="exegesis" data-tour-target="exegesis">Exegesis</TabsTrigger>}
            {availableTabs.includes('historical') && <TabsTrigger value="historical">Historical</TabsTrigger>}
            {availableTabs.includes('systematic') && <TabsTrigger value="systematic">Systematic</TabsTrigger>}
            {availableTabs.includes('crossrefs') && <TabsTrigger value="crossrefs">Cross-Refs</TabsTrigger>}
            {availableTabs.includes('concept') && <TabsTrigger value="concept">Concept</TabsTrigger>}
            {availableTabs.includes('semantic-map') && <TabsTrigger value="semantic-map">Semantic Map</TabsTrigger>}
            {availableTabs.includes('geography') && <TabsTrigger value="geography">Geography</TabsTrigger>}
            {availableTabs.includes('sermon') && <TabsTrigger value="sermon">Sermon</TabsTrigger>}
            {availableTabs.includes('blog') && <TabsTrigger value="blog">Blog</TabsTrigger>}
            {availableTabs.includes('podcast') && <TabsTrigger value="podcast">Podcast</TabsTrigger>}
            {availableTabs.includes('email') && <TabsTrigger value="email">Email</TabsTrigger>}
            {availableTabs.includes('social') && <TabsTrigger value="social">Social</TabsTrigger>}
            {availableTabs.includes('devotional') && <TabsTrigger value="devotional">Devotional</TabsTrigger>}
            {availableTabs.includes('weekly') && <TabsTrigger value="weekly">Weekly</TabsTrigger>}
            {availableTabs.includes('crisis') && <TabsTrigger value="crisis">Crisis</TabsTrigger>}
            {availableTabs.includes('email-series') && <TabsTrigger value="email-series">Email Series</TabsTrigger>}
            {availableTabs.includes('calendar') && <TabsTrigger value="calendar">Calendar</TabsTrigger>}
            {availableTabs.includes('newsletter') && <TabsTrigger value="newsletter">Newsletter</TabsTrigger>}
            {availableTabs.includes('content') && <TabsTrigger value="content">Sermon→Content</TabsTrigger>}
            {availableTabs.includes('academic') && <TabsTrigger value="academic">Academic</TabsTrigger>}
            {availableTabs.includes('theologians') && <TabsTrigger value="theologians" data-tour-target="theologians">Theologians</TabsTrigger>}
          </TabsList>
          
              <TabsContent value="results" className="mt-6">
                <SearchErrorBoundary>
                  <InteractiveResultsPanel
                    initialQuery={query}
                    verseReference={verseRef?.formatted || results?.verseReference?.formatted}
                  />
                </SearchErrorBoundary>
              </TabsContent>

              <TabsContent value="content" className="mt-6">
                <ContentGenerator />
              </TabsContent>

              <TabsContent value="weekly" className="mt-6">
                <WeeklyContentBundle />
              </TabsContent>

              <TabsContent value="crisis" className="mt-6">
                <CrisisResponseGenerator />
              </TabsContent>

              <TabsContent value="email-series" className="mt-6">
                <EmailSeriesGenerator />
              </TabsContent>

              <TabsContent value="calendar" className="mt-6">
                <ContentCalendarGenerator />
              </TabsContent>

              <TabsContent value="newsletter" className="mt-6">
                <NewsletterBuilder />
              </TabsContent>

              <TabsContent value="academic" className="mt-6">
                <AcademicTools />
              </TabsContent>

              <TabsContent value="blog" className="mt-6">
                <BlogGenerator />
              </TabsContent>

              <TabsContent value="podcast" className="mt-6">
                <PodcastGenerator />
              </TabsContent>

              <TabsContent value="email" className="mt-6">
                <EmailGenerator />
              </TabsContent>

              <TabsContent value="social" className="mt-6">
                <SocialGenerator />
              </TabsContent>

              <TabsContent value="sermon" className="mt-6">
                <SermonGenerator />
              </TabsContent>

              <TabsContent value="devotional" className="mt-6">
                <DevotionalGenerator />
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

              <TabsContent value="crossrefs" className="mt-6 space-y-6">
                <CrossReferenceGraphEnhanced seedReference={verseRef?.formatted || ''} />
              </TabsContent>

              <TabsContent value="semantic-map" className="mt-6">
                <MapErrorBoundary>
                  <SemanticMapIntegrated 
                    passage={verseRef?.formatted || query}
                    theme="logos"
                  />
                </MapErrorBoundary>
              </TabsContent>

              <TabsContent value="geography" className="mt-6">
                <MapErrorBoundary>
                  <BiblicalGeographyMap 
                    book={verseRef?.book || undefined}
                    passage={verseRef?.formatted || query}
                    showBoundaries={true}
                    showEvents={true}
                  />
                </MapErrorBoundary>
              </TabsContent>

              <TabsContent value="theologians" className="mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <TheologianErrorBoundary>
                    <TheologianChat passage={verseRef?.formatted || undefined} />
                  </TheologianErrorBoundary>
                  <TheologianErrorBoundary>
                    <TheologianChatGeneric theologian="calvin" passage={verseRef?.formatted || undefined} />
                  </TheologianErrorBoundary>
                  <TheologianErrorBoundary>
                    <TheologianChatGeneric theologian="luther" passage={verseRef?.formatted || undefined} />
                  </TheologianErrorBoundary>
                  <TheologianErrorBoundary>
                    <TheologianChatGeneric theologian="aquinas" passage={verseRef?.formatted || undefined} />
                  </TheologianErrorBoundary>
                  <TheologianErrorBoundary>
                    <TheologianChatGeneric theologian="athanasius" passage={verseRef?.formatted || undefined} />
                  </TheologianErrorBoundary>
                  <TheologianErrorBoundary>
                    <TheologianChatGeneric theologian="origen" passage={verseRef?.formatted || undefined} />
                  </TheologianErrorBoundary>
                </div>
              </TabsContent>
        </Tabs>
      </div>

      {/* Onboarding Tour */}
      <OnboardingTour
        tourId={searchOnboardingTour.id}
        steps={searchOnboardingTour.steps}
        onComplete={() => {
          // Tour completed
        }}
      />
    </div>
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

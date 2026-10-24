'use client'

import { Suspense, useState, useEffect, useRef, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Loader2, Search, BookOpen, TrendingUp } from 'lucide-react'
import Link from 'next/link'

interface GreekWord {
  strongs_number: string
  lemma: string
  transliteration: string
  definition: string
  part_of_speech: string
  semantic_domain: string[]
  frequency: number
}

interface WordSearchCriteria {
  query: string
  domain: string
  minFrequency: string
  partOfSpeech: string
}

function buildSearchParams({ query, domain, minFrequency, partOfSpeech }: WordSearchCriteria) {
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  if (domain) params.set('domain', domain)
  if (minFrequency) params.set('minFrequency', minFrequency)
  if (partOfSpeech) params.set('partOfSpeech', partOfSpeech)
  return params
}

export default function WordsSearchPage() {
  return (
    <Suspense
      fallback={(
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Loading lexicon search…</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Preparing translation resources.</p>
            </CardContent>
          </Card>
        </div>
      )}
    >
      <WordsSearchPageContent />
    </Suspense>
  )
}

function WordsSearchPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [domain, setDomain] = useState(searchParams.get('domain') || '')
  const [minFrequency, setMinFrequency] = useState(searchParams.get('minFrequency') || '0')
  const [partOfSpeech, setPartOfSpeech] = useState(searchParams.get('partOfSpeech') || '')
  const [words, setWords] = useState<GreekWord[]>([])
  const [domains, setDomains] = useState<{ domain: string; count: number }[]>([])
  const [loading, setLoading] = useState(false)
  const [domainsLoading, setDomainsLoading] = useState(true)

  // Read the URL as strings: the `searchParams` object itself can get a new
  // identity on every render, so depending on it would loop the effect below.
  const qParam = searchParams.get('q') || ''
  const domainParam = searchParams.get('domain') || ''
  const minFrequencyParam = searchParams.get('minFrequency') || ''
  const partOfSpeechParam = searchParams.get('partOfSpeech') || ''
  // Key of the last request, so a URL update pushed by the form does not fetch
  // the same results a second time.
  const lastSearchKey = useRef<string | null>(null)

  // Fetch semantic domains on mount
  useEffect(() => {
    const fetchDomains = async () => {
      try {
        const response = await fetch('/api/words/semantic-domains')
        const data = await response.json()
        if (data.domains) {
          setDomains(data.domains)
        }
      } catch (error) {
        console.error('Error fetching domains:', error)
      } finally {
        setDomainsLoading(false)
      }
    }

    fetchDomains()
  }, [])

  // Search words
  const loadWords = useCallback(async (criteria: WordSearchCriteria) => {
    const params = buildSearchParams(criteria)
    const key = params.toString()
    lastSearchKey.current = key
    setLoading(true)
    try {
      const response = await fetch(`/api/words/search?${key}`)
      const data = await response.json()

      if (data.words) {
        setWords(data.words)
        return key
      }
      return null
    } catch (error) {
      console.error('Error searching words:', error)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const searchWords = async () => {
    const key = await loadWords({ query, domain, minFrequency, partOfSpeech })
    if (key !== null) {
      // Update URL
      router.push(`/words?${key}`)
    }
  }

  // Search on Enter key
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      searchWords()
    }
  }

  // Auto-search when the URL's search parameters change (including client-side
  // navigations such as `?q=one` -> `?q=two`, which re-render without
  // remounting this component).
  useEffect(() => {
    const criteria = {
      query: qParam,
      domain: domainParam,
      minFrequency: minFrequencyParam,
      partOfSpeech: partOfSpeechParam,
    }
    if (!criteria.query && !criteria.domain && !criteria.partOfSpeech) return

    const key = buildSearchParams(criteria).toString()
    // The form already fetched these results before pushing the URL.
    if (lastSearchKey.current === key) return

    void loadWords(criteria)
  }, [qParam, domainParam, minFrequencyParam, partOfSpeechParam, loadWords])

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Greek Lexicon</h1>
        <p className="text-muted-foreground">
          Search and explore 5,625+ Greek words from the New Testament
        </p>
      </div>

      {/* Search Panel */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Advanced Search</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Text Search */}
            <div className="space-y-2">
              <Label htmlFor="query">Search (Lemma, Transliteration, Definition, Strong's)</Label>
              <div className="flex gap-2">
                <Input
                  id="query"
                  placeholder="e.g., agape, love, G26..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyPress={handleKeyPress}
                />
                <Button onClick={searchWords} disabled={loading}>
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* Semantic Domain */}
            <div className="space-y-2">
              <Label htmlFor="domain">Semantic Domain</Label>
              <Select value={domain} onValueChange={setDomain}>
                <SelectTrigger id="domain">
                  <SelectValue placeholder="All domains" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All domains</SelectItem>
                  {domainsLoading ? (
                    <SelectItem value="loading" disabled>Loading...</SelectItem>
                  ) : (
                    domains.map((d) => (
                      <SelectItem key={d.domain} value={d.domain}>
                        {d.domain} ({d.count})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Part of Speech */}
            <div className="space-y-2">
              <Label htmlFor="partOfSpeech">Part of Speech</Label>
              <Select value={partOfSpeech} onValueChange={setPartOfSpeech}>
                <SelectTrigger id="partOfSpeech">
                  <SelectValue placeholder="All parts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All parts</SelectItem>
                  <SelectItem value="noun">Noun</SelectItem>
                  <SelectItem value="verb">Verb</SelectItem>
                  <SelectItem value="adjective">Adjective</SelectItem>
                  <SelectItem value="adverb">Adverb</SelectItem>
                  <SelectItem value="preposition">Preposition</SelectItem>
                  <SelectItem value="conjunction">Conjunction</SelectItem>
                  <SelectItem value="particle">Particle</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Minimum Frequency */}
            <div className="space-y-2">
              <Label htmlFor="minFrequency">Minimum Frequency</Label>
              <Input
                id="minFrequency"
                type="number"
                min="0"
                value={minFrequency}
                onChange={(e) => setMinFrequency(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>

          <Button onClick={searchWords} disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Searching...
              </>
            ) : (
              <>
                <Search className="h-4 w-4 mr-2" />
                Search Words
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {words.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">
              Results ({words.length})
            </h2>
          </div>

          <div className="grid gap-4">
            {words.map((word) => (
              <Link
                key={word.strongs_number}
                href={`/words/${word.strongs_number}`}
              >
                <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-xl font-semibold">{word.lemma}</h3>
                          <Badge variant="outline">{word.strongs_number}</Badge>
                          {word.transliteration && (
                            <Badge variant="secondary">{word.transliteration}</Badge>
                          )}
                          {word.part_of_speech && (
                            <Badge>{word.part_of_speech}</Badge>
                          )}
                        </div>
                        <p className="text-muted-foreground mb-3">{word.definition}</p>
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1">
                            <TrendingUp className="h-4 w-4" />
                            <span>{word.frequency} occurrences</span>
                          </div>
                          {word.semantic_domain && word.semantic_domain.length > 0 && (
                            <div className="flex items-center gap-1">
                              <BookOpen className="h-4 w-4" />
                              <span>{word.semantic_domain.join(', ')}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {!loading && words.length === 0 && query && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              No words found. Try adjusting your search criteria.
            </p>
          </CardContent>
        </Card>
      )}

      {!query && !domain && !partOfSpeech && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">
                Enter a search query or use filters to find Greek words
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery('agape')
                    setTimeout(searchWords, 100)
                  }}
                >
                  Try: agape
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery('pistis')
                    setTimeout(searchWords, 100)
                  }}
                >
                  Try: pistis
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setPartOfSpeech('verb')
                    setTimeout(searchWords, 100)
                  }}
                >
                  Browse: Verbs
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}


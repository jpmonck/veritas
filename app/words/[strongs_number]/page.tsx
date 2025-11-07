'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, BookOpen, TrendingUp, Link2, BarChart3, Users, Search } from 'lucide-react'
import Link from 'next/link'

interface GreekWord {
  id: string
  strongs_number: string
  lemma: string
  transliteration: string
  phonetic: string
  definition: string
  part_of_speech: string
  gender: string
  grammatical_case: string
  grammatical_number: string
  tense: string
  voice: string
  mood: string
  person: string
  semantic_domain: string[]
  frequency: number
  cognates: string[]
  lxx_usage: any
  nt_usage: any
}

interface WordOccurrence {
  id: string
  passage: string
  book: string
  chapter: number
  verse: number
  form: string
  context_window: string
}

export default function WordProfilePage() {
  const params = useParams()
  const router = useRouter()
  const strongsNumber = params?.strongs_number as string
  const [word, setWord] = useState<GreekWord | null>(null)
  const [occurrences, setOccurrences] = useState<WordOccurrence[]>([])
  const [similarWords, setSimilarWords] = useState<any[]>([])
  const [cognates, setCognates] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!strongsNumber) return

    const fetchWord = async () => {
      setLoading(true)
      setError(null)
      
      try {
        const response = await fetch(`/api/words/${strongsNumber}`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch word')
        }

        setWord(data.word)
        setOccurrences(data.occurrences || [])
        setSimilarWords(data.similarWords || [])
        setCognates(data.cognates || [])
      } catch (err: any) {
        setError(err.message || 'Failed to load word')
      } finally {
        setLoading(false)
      }
    }

    fetchWord()
  }, [strongsNumber])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            <p className="text-muted-foreground">Loading word profile...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !word) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <p className="text-destructive">{error || 'Word not found'}</p>
              <Button onClick={() => router.push('/words')} variant="outline">
                Back to Search
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Calculate usage statistics
  const bookDistribution: { [key: string]: number } = {}
  occurrences.forEach((occ) => {
    bookDistribution[occ.book] = (bookDistribution[occ.book] || 0) + 1
  })

  const topBooks = Object.entries(bookDistribution)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => router.push('/words')}
          className="mb-4"
        >
          ← Back to Search
        </Button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">
              {word.lemma}
            </h1>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline">{word.strongs_number}</Badge>
              {word.transliteration && (
                <Badge variant="secondary">{word.transliteration}</Badge>
              )}
              {word.part_of_speech && (
                <Badge>{word.part_of_speech}</Badge>
              )}
              <Badge variant="outline">
                {word.frequency} occurrences
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="usage">Usage Statistics</TabsTrigger>
          <TabsTrigger value="occurrences">Occurrences</TabsTrigger>
          <TabsTrigger value="relationships">Relationships</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Definition</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg">{word.definition}</p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Lexicography */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Lexicography
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {word.phonetic && (
                  <div>
                    <span className="text-sm text-muted-foreground">Pronunciation: </span>
                    <span className="font-mono">{word.phonetic}</span>
                  </div>
                )}
                {word.part_of_speech && (
                  <div>
                    <span className="text-sm text-muted-foreground">Part of Speech: </span>
                    <span>{word.part_of_speech}</span>
                  </div>
                )}
                {word.gender && (
                  <div>
                    <span className="text-sm text-muted-foreground">Gender: </span>
                    <span>{word.gender}</span>
                  </div>
                )}
                {word.tense && (
                  <div>
                    <span className="text-sm text-muted-foreground">Tense: </span>
                    <span>{word.tense}</span>
                  </div>
                )}
                {word.voice && (
                  <div>
                    <span className="text-sm text-muted-foreground">Voice: </span>
                    <span>{word.voice}</span>
                  </div>
                )}
                {word.mood && (
                  <div>
                    <span className="text-sm text-muted-foreground">Mood: </span>
                    <span>{word.mood}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Semantic Domains */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Semantic Domains
                </CardTitle>
              </CardHeader>
              <CardContent>
                {word.semantic_domain && word.semantic_domain.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {word.semantic_domain.map((domain) => (
                      <Badge key={domain} variant="secondary">
                        {domain}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No semantic domains assigned</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Usage Summary */}
          {word.nt_usage && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  New Testament Usage
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {word.nt_usage.books && (
                    <div>
                      <span className="text-sm text-muted-foreground">Books: </span>
                      <span>{Object.keys(word.nt_usage.books).length}</span>
                    </div>
                  )}
                  {word.nt_usage.total && (
                    <div>
                      <span className="text-sm text-muted-foreground">Total occurrences: </span>
                      <span>{word.nt_usage.total}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Usage Statistics Tab */}
        <TabsContent value="usage" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Book Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topBooks.length > 0 ? (
                <div className="space-y-3">
                  {topBooks.map(([book, count]) => (
                    <div key={book} className="flex items-center justify-between">
                      <span className="font-medium capitalize">{book}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-32 bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full"
                            style={{
                              width: `${(count / word.frequency) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="text-sm text-muted-foreground w-12 text-right">
                          {count}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No usage data available</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Frequency Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div>
                  <span className="text-sm text-muted-foreground">Total occurrences: </span>
                  <span className="font-semibold">{word.frequency}</span>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Books: </span>
                  <span>{Object.keys(bookDistribution).length}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Occurrences Tab */}
        <TabsContent value="occurrences" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>
                Biblical Occurrences ({occurrences.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {occurrences.length > 0 ? (
                <div className="space-y-2 max-h-[600px] overflow-y-auto">
                  {occurrences.map((occ) => (
                    <div
                      key={occ.id}
                      className="p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <Link
                          href={`/search?q=${occ.passage}`}
                          className="font-semibold hover:underline"
                        >
                          {occ.passage}
                        </Link>
                        {occ.form && (
                          <Badge variant="outline" className="ml-2">
                            {occ.form}
                          </Badge>
                        )}
                      </div>
                      {occ.context_window && (
                        <p className="text-sm text-muted-foreground">
                          {occ.context_window}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No occurrences found</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Relationships Tab */}
        <TabsContent value="relationships" className="space-y-4">
          {/* Similar Words */}
          {similarWords.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Similar Words (Same Semantic Domain)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {similarWords.map((similar) => (
                    <Link
                      key={similar.strongs_number}
                      href={`/words/${similar.strongs_number}`}
                      className="block p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold">{similar.lemma}</div>
                          <div className="text-sm text-muted-foreground">
                            {similar.definition}
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline">{similar.strongs_number}</Badge>
                          <div className="text-xs text-muted-foreground mt-1">
                            {similar.frequency} occurrences
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Cognates */}
          {cognates.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link2 className="h-5 w-5" />
                  Cognates (Related Words)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {cognates.map((cognate) => (
                    <Link
                      key={cognate.strongs_number}
                      href={`/words/${cognate.strongs_number}`}
                      className="block p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold">{cognate.lemma}</div>
                          <div className="text-sm text-muted-foreground">
                            {cognate.definition}
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline">{cognate.strongs_number}</Badge>
                          <div className="text-xs text-muted-foreground mt-1">
                            {cognate.frequency} occurrences
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {similarWords.length === 0 && cognates.length === 0 && (
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground text-center">
                  No related words found
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}


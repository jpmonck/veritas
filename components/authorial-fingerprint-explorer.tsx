'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Loader2, Sparkles, BarChart3, ListTree, RefreshCw } from 'lucide-react'
import type { AuthorDefinition } from '@/lib/constants/author-profiles'
import { AUTHOR_DEFINITIONS } from '@/lib/constants/author-profiles'

interface FingerprintSummary {
  tokenCount: number
  uniqueLemmas: number
  hapaxCount: number
  lexicalDensity: number
  averageSignificance: number
  topClauseDomains: string[]
  topPhraseFunctions: string[]
  topContextTags: string[]
  topMorphCodes: string[]
}

interface FingerprintRow {
  book: string
  language: string
  metrics: {
    tokenCount: number
    uniqueLemmas: number
    hapaxCount: number
    lexicalDensity: number
    averageSignificance: number
    clauseDomains?: string[]
    phraseFunctions?: string[]
    semanticTags?: string[]
    contextTags?: string[]
    morphCodes?: string[]
  }
}

interface AuthorProfileResponse {
  author: string
  displayName: string
  books: string[]
  era: string
  tradition: string
  summary: FingerprintSummary
  byLanguage: Record<string, FingerprintSummary>
  perBook: FingerprintRow[]
}

interface ApiResponse {
  success: boolean
  profile?: AuthorProfileResponse
  comparisons?: AuthorProfileResponse[]
  availableAuthors: Array<Pick<AuthorDefinition, 'author' | 'displayName' | 'books' | 'era' | 'tradition'>>
}

const LANG_LABELS: Record<string, string> = {
  hebrew: 'Hebrew',
  aramaic: 'Aramaic',
  greek: 'Greek',
}

const formatPercent = (value: number): string => `${Math.round(value * 100)}%`

const SummaryCard = ({
  title,
  summary,
}: {
  title: string
  summary: FingerprintSummary
}) => (
  <Card className="border-border/60 bg-card/40">
    <CardHeader className="pb-3">
      <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent className="grid gap-3 md:grid-cols-2">
      <div>
        <p className="text-xs uppercase text-muted-foreground">Token Count</p>
        <p className="text-base font-semibold">{summary.tokenCount.toLocaleString('en-US')}</p>
      </div>
      <div>
        <p className="text-xs uppercase text-muted-foreground">Unique Lemmas</p>
        <p className="text-base font-semibold">{summary.uniqueLemmas.toLocaleString('en-US')}</p>
      </div>
      <div>
        <p className="text-xs uppercase text-muted-foreground">Hapax Legomena</p>
        <p className="text-base font-semibold">{summary.hapaxCount.toLocaleString('en-US')}</p>
      </div>
      <div>
        <p className="text-xs uppercase text-muted-foreground">Lexical Density</p>
        <p className="text-base font-semibold">{formatPercent(summary.lexicalDensity)}</p>
      </div>
      <div>
        <p className="text-xs uppercase text-muted-foreground">Average Significance</p>
        <p className="text-base font-semibold">
          {summary.averageSignificance ? summary.averageSignificance.toFixed(3) : '—'}
        </p>
      </div>
    </CardContent>
  </Card>
)

const ArrayBadgeList = ({ title, values }: { title: string; values: string[] }) => {
  if (!values || values.length === 0) return null
  return (
    <div className="space-y-2">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{title}</p>
      <div className="flex flex-wrap gap-2">
        {values.map((value) => (
          <Badge key={value} variant="outline" className="text-xs">
            {value}
          </Badge>
        ))}
      </div>
    </div>
  )
}

export function AuthorialFingerprintExplorer() {
  const [primaryAuthor, setPrimaryAuthor] = useState<string>('Paul')
  const [comparisonAuthor, setComparisonAuthor] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [profile, setProfile] = useState<AuthorProfileResponse | null>(null)
  const [comparison, setComparison] = useState<AuthorProfileResponse | null>(null)

  const authorOptions = useMemo(
    () =>
      AUTHOR_DEFINITIONS.map((item) => ({
        value: item.author,
        label: `${item.displayName} • ${item.era}`,
      })),
    [],
  )

  const loadProfile = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/research/authorial/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: primaryAuthor,
          compareAuthors: comparisonAuthor ? [comparisonAuthor] : [],
        }),
      })

      const data: ApiResponse = await response.json()

      if (!response.ok || !data.success || !data.profile) {
        throw new Error((data as any).error || 'Unable to compute authorial fingerprint.')
      }

      setProfile(data.profile)
      setComparison(data.comparisons && data.comparisons.length > 0 ? data.comparisons[0] : null)
    } catch (err: any) {
      console.error('Authorial fingerprint error:', err)
      setError(err.message || 'Authorial analysis failed.')
      setProfile(null)
      setComparison(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProfile().catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleCompareReset = () => {
    setComparisonAuthor(null)
    setComparison(null)
  }

  const renderBookCard = (row: FingerprintRow) => (
    <Card key={`${row.book}-${row.language}`} className="border-border/40 bg-muted/20">
      <CardHeader className="space-y-1">
        <CardTitle className="text-base font-semibold">{row.book}</CardTitle>
        <CardDescription className="text-xs uppercase tracking-wide text-muted-foreground">
          {LANG_LABELS[row.language] ?? row.language}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="grid gap-2 md:grid-cols-2">
          <div>
            <p className="text-xs uppercase text-muted-foreground">Tokens</p>
            <p className="font-semibold">{row.metrics.tokenCount.toLocaleString('en-US')}</p>
          </div>
          <div>
            <p className="text-xs uppercase text-muted-foreground">Unique Lemmas</p>
            <p className="font-semibold">{row.metrics.uniqueLemmas.toLocaleString('en-US')}</p>
          </div>
          <div>
            <p className="text-xs uppercase text-muted-foreground">Hapax Legomena</p>
            <p className="font-semibold">{row.metrics.hapaxCount.toLocaleString('en-US')}</p>
          </div>
          <div>
            <p className="text-xs uppercase text-muted-foreground">Lexical Density</p>
            <p className="font-semibold">{formatPercent(row.metrics.lexicalDensity)}</p>
          </div>
        </div>
        <ArrayBadgeList title="Clause Domains" values={row.metrics.clauseDomains || []} />
        <ArrayBadgeList title="Phrase Functions" values={row.metrics.phraseFunctions || []} />
        <ArrayBadgeList title="Semantic Tags" values={row.metrics.semanticTags || []} />
        <ArrayBadgeList title="Context Tags" values={row.metrics.contextTags || []} />
        <ArrayBadgeList title="Morphology Codes" values={row.metrics.morphCodes || []} />
      </CardContent>
    </Card>
  )

  return (
    <Card className="border-border/60 bg-card/30">
      <CardHeader>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg font-semibold text-accent">
              <Sparkles className="h-4 w-4" />
              Authorial Fingerprint Explorer
            </CardTitle>
            <CardDescription>
              Compare lexical and discourse signatures across biblical authors.
            </CardDescription>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Select value={primaryAuthor} onValueChange={setPrimaryAuthor} disabled={loading}>
              <SelectTrigger className="min-w-[220px]">
                <SelectValue placeholder="Select primary author" />
              </SelectTrigger>
              <SelectContent>
                {authorOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={comparisonAuthor ?? ''}
              onValueChange={(value) => setComparisonAuthor(value || null)}
              disabled={loading}
            >
              <SelectTrigger className="min-w-[220px]">
                <SelectValue placeholder="Compare with… (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">No comparison</SelectItem>
                {authorOptions
                  .filter((option) => option.value !== primaryAuthor)
                  .map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCompareReset}
              disabled={!comparisonAuthor || loading}
            >
              Clear comparison
            </Button>
            <Button onClick={loadProfile} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing…
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh
                </>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-8">
        {error && (
          <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        {profile && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-foreground">{profile.displayName}</h3>
              <p className="text-sm text-muted-foreground">
                {profile.tradition === 'OT' ? 'Old Testament' : 'New Testament'} • {profile.era}
              </p>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Corpus: {profile.books.join(', ')}
              </p>
            </div>

            <SummaryCard title="Composite Signature" summary={profile.summary} />

            <div className="grid gap-4 md:grid-cols-3">
              {Object.entries(profile.byLanguage).map(([language, summary]) => (
                <SummaryCard
                  key={language}
                  title={`${LANG_LABELS[language] ?? language}`}
                  summary={summary}
                />
              ))}
            </div>

            <div className="space-y-3">
              <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                <BarChart3 className="h-4 w-4" />
                Per-Book Signals
              </h4>
              <div className="grid gap-4 lg:grid-cols-2">{profile.perBook.map(renderBookCard)}</div>
            </div>
          </div>
        )}

        {comparison && (
          <>
            <Separator />
            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-foreground">{comparison.displayName}</h3>
                <p className="text-sm text-muted-foreground">
                  {comparison.tradition === 'OT' ? 'Old Testament' : 'New Testament'} •{' '}
                  {comparison.era}
                </p>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Corpus: {comparison.books.join(', ')}
                </p>
              </div>

              <SummaryCard title="Comparison Summary" summary={comparison.summary} />

              <div className="grid gap-4 md:grid-cols-3">
                {Object.entries(comparison.byLanguage).map(([language, summary]) => (
                  <SummaryCard
                    key={language}
                    title={`${LANG_LABELS[language] ?? language}`}
                    summary={summary}
                  />
                ))}
              </div>

              <div className="space-y-3">
                <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  <ListTree className="h-4 w-4" />
                  Comparison Books
                </h4>
                <div className="grid gap-4 lg:grid-cols-2">
                  {comparison.perBook.map(renderBookCard)}
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}



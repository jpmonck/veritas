'use client'

import { useEffect, useState } from 'react'
import { fetchBhsaDiscourseByStrongs, BHSADiscourseOccurrence } from '@/lib/services/bhsa-discourse-service'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'

interface BHSADiscourseExplorerProps {
  strongsNumber: string
  limit?: number
}

export function BHSADiscourseExplorer({ strongsNumber, limit = 12 }: BHSADiscourseExplorerProps) {
  const [occurrences, setOccurrences] = useState<BHSADiscourseOccurrence[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!strongsNumber) return

    let isMounted = true
    async function loadDiscourse() {
      try {
        setLoading(true)
        setError(null)
        const data = await fetchBhsaDiscourseByStrongs(strongsNumber, { limit })
        if (isMounted) {
          setOccurrences(data)
        }
      } catch (err) {
        console.error('BHSA discourse fetch failed:', err)
        if (isMounted) {
          setError('Unable to load BHSA discourse data')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadDiscourse()
    return () => {
      isMounted = false
    }
  }, [strongsNumber, limit])

  return (
    <Card className="mt-4 border-accent/40">
      <CardHeader className="pb-3 bg-accent/10">
        <CardTitle className="text-base font-semibold text-foreground">BHSA Discourse Explorer</CardTitle>
        <p className="text-xs text-muted-foreground">
          Clause domains, relations, and phrase functions for Strong&rsquo;s {strongsNumber}
        </p>
      </CardHeader>
      <CardContent className="pt-4">
        {loading ? (
          <div className="flex items-center justify-center py-6">
            <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-accent"></div>
          </div>
        ) : error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : occurrences.length === 0 ? (
          <p className="text-sm text-muted-foreground">No BHSA discourse data available for this lemma.</p>
        ) : (
          <ScrollArea className="max-h-64 pr-2">
            <div className="space-y-3">
              {occurrences.map((occurrence) => (
                <OccurrenceCard key={occurrence.id} occurrence={occurrence} />
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}

function OccurrenceCard({ occurrence }: { occurrence: BHSADiscourseOccurrence }) {
  return (
    <div className="rounded-lg border border-border bg-card/60 p-3">
      <div className="flex items-center justify-between text-sm font-medium text-foreground">
        <span>{occurrence.passage}</span>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs uppercase tracking-wide">
            {occurrence.language === 'aramaic' ? 'Aramaic' : 'Hebrew'}
          </Badge>
          {occurrence.origin === 'backfill' ? (
            // The word is stored in `hebrew_occurrences`, not the Aramaic
            // table. "Table" matters: most backfilled rows are Aramaic words
            // whose lexicon entry lives in the Hebrew table.
            <Badge variant="secondary" className="text-xs">
              borrowed from Hebrew table
            </Badge>
          ) : null}
          <span className="text-xs text-muted-foreground">{occurrence.form}</span>
        </div>
      </div>

      {occurrence.contextWindow && (
        <p className="mt-2 text-xs italic text-muted-foreground">{occurrence.contextWindow}</p>
      )}

      <TagRow label="Clause Domains" values={occurrence.clauseDomains} tone="primary" />
      <TagRow label="Clause Relations" values={occurrence.clauseRelations} tone="secondary" />
      <TagRow label="Phrase Functions" values={occurrence.phraseFunctions} tone="accent" />
    </div>
  )
}

function TagRow({
  label,
  values,
  tone,
}: {
  label: string
  values: string[]
  tone: 'primary' | 'secondary' | 'accent'
}) {
  if (!values || values.length === 0) return null

  const toneClasses: Record<typeof tone, string> = {
    primary: 'bg-primary/10 text-primary border-primary/30',
    secondary: 'bg-muted text-muted-foreground border-border/60',
    accent: 'bg-accent/20 text-accent border-accent/30',
  }

  return (
    <div className="mt-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="mt-1 flex flex-wrap gap-2">
        {values.map((value) => (
          <span key={value} className={`rounded-full px-2 py-1 text-xs font-medium border ${toneClasses[tone]}`}>
            {value}
          </span>
        ))}
      </div>
    </div>
  )
}


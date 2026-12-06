'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

import { OriginalLanguageText } from '@/components/original-language'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { isSingleWordQuery, bareStrongsNumber } from '@/lib/lexicon/query'
import { scriptProps } from '@/lib/script-language'
import { lexiconEntryHref } from '@/lib/seo/lexicon-href'
import type { LexiconLanguage } from '@/lib/services/lexicon-catalog'
import type { WordPointerMatch } from '@/lib/services/lexicon-word-pointer'

/**
 * A typed word points at its lexicon entry.
 *
 * The search page is a client surface whose Results panel is a passage reader,
 * so a single-word query used to leave the reader with the panel's empty state.
 * This component makes one request to `/api/lexicon/word` when — and only when
 * — the URL query is a single whitespace-free token. A passage, a phrase or a
 * question renders nothing, so the existing page is untouched for them.
 *
 * The pointer is intentionally small: at most three matches, each labelled with
 * its language and linked through `lexiconEntryHref`. It never claims the
 * research assistant read the entry or that the word occurs in a verse.
 */

const LANGUAGE_LABELS: Record<LexiconLanguage, string> = {
  greek: 'Greek',
  hebrew: 'Hebrew',
  aramaic: 'Aramaic',
  latin: 'Latin',
}

interface PointerState {
  matches: WordPointerMatch[]
  searched: LexiconLanguage[]
  failed: LexiconLanguage[]
}

/**
 * The gate. A multi-word query returns `null` before any state or effect, so
 * the DOM for a passage search is exactly what it was.
 */
export function SearchLexiconPointer({ query }: { query: string }) {
  const single = query.trim()
  if (!isSingleWordQuery(single)) return null
  // The key resets the read and the rendered result when the URL query
  // changes, so a previous word's matches can never flash under a new word.
  return <SearchLexiconPointerLive key={single} query={single} />
}

function SearchLexiconPointerLive({ query }: { query: string }) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pointer, setPointer] = useState<PointerState | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const response = await fetch(`/api/lexicon/word?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        })
        const data = await response.json().catch(() => null)
        if (!response.ok || !data?.success) {
          throw new Error(
            typeof data?.error === 'string' && data.error
              ? data.error
              : 'The lexicon could not be read.',
          )
        }
        if (cancelled) return
        setPointer({
          matches: Array.isArray(data.matches) ? data.matches : [],
          searched: Array.isArray(data.searched) ? data.searched : [],
          failed: Array.isArray(data.failed) ? data.failed : [],
        })
      } catch (failure) {
        if (cancelled) return
        if (failure instanceof DOMException && failure.name === 'AbortError') return
        setError(failure instanceof Error ? failure.message : 'The lexicon could not be read.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
      controller.abort()
    }
  }, [query])

  return (
    <SearchLexiconPointerView
      query={query}
      loading={loading}
      error={error}
      matches={pointer?.matches ?? []}
      searched={pointer?.searched ?? []}
      failed={pointer?.failed ?? []}
    />
  )
}

export interface SearchLexiconPointerViewProps {
  query: string
  loading: boolean
  error: string | null
  matches: WordPointerMatch[]
  searched: LexiconLanguage[]
  failed: LexiconLanguage[]
}

/**
 * Presentational half, exported so the copy and the hrefs are testable without
 * a browser or a network.
 */
export function SearchLexiconPointerView({
  query,
  loading,
  error,
  matches,
  searched,
  failed,
}: SearchLexiconPointerViewProps) {
  if (loading) {
    return (
      <p className="mt-4 text-sm text-muted-foreground" role="status">
        Looking up &ldquo;{query}&rdquo; in the lexicon&hellip;
      </p>
    )
  }

  // A failed read is not a miss. Say which one happened.
  if (error) {
    return (
      <Card className="mt-4 max-w-3xl">
        <CardContent className="pt-2 text-sm leading-relaxed text-muted-foreground">
          The lexicon could not be read just now, so &ldquo;{query}&rdquo; was not checked.{' '}
          <Link href="/lexicon" className="underline">
            Open the lexicon
          </Link>
          .
        </CardContent>
      </Card>
    )
  }

  if (matches.length > 0) {
    // A bare number names a word in each numbering that has one, and those are
    // different words. Say that instead of "the lexicon has these words", which
    // would leave the reader guessing which one is meant.
    const numeral = bareStrongsNumber(query)
    return (
      <Card className="mt-4 max-w-3xl">
        <CardHeader className="pb-2">
          <CardTitle className="font-serif text-base text-accent">In the lexicon</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p className="text-muted-foreground">
            {matches.length === 1
              ? 'The lexicon has this word.'
              : numeral
                ? numeralNotice(numeral, matches)
                : 'The lexicon has these words.'}
          </p>
          <ul className="divide-y divide-border/60">
            {matches.map((word) => (
              <li key={`${word.language}-${word.strongsNumber}`} className="py-3 first:pt-0 last:pb-0">
                <Link
                  href={lexiconEntryHref(word.strongsNumber, word.language)}
                  className="block hover:text-accent"
                >
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span
                      className="font-serif text-xl leading-none"
                      {...scriptProps(word.language, { direction: true })}
                    >
                      {word.lemma}
                    </span>
                    <span className="text-xs uppercase tracking-wide text-muted-foreground">
                      {LANGUAGE_LABELS[word.language]}
                    </span>
                    {/* Latin has no Strong's number; its id (L####) is an
                        address, not a numeral a reader should quote. */}
                    {word.language !== 'latin' && word.strongsNumber ? (
                      <span className="font-mono text-xs text-muted-foreground">
                        {word.strongsNumber}
                      </span>
                    ) : null}
                    {word.transliteration ? (
                      <span className="text-xs text-muted-foreground">{word.transliteration}</span>
                    ) : null}
                  </div>
                  <div className="mt-1 text-sm leading-relaxed">
                    <WordGloss word={word} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          {failed.length > 0 ? (
            <p className="text-xs text-muted-foreground">{failedNotice(failed)}</p>
          ) : null}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="mt-4 max-w-3xl">
      <CardHeader className="pb-2">
        <CardTitle className="font-serif text-base text-accent">In the lexicon</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <p className="text-muted-foreground leading-relaxed">
          {missNotice(query, searched, failed)}
        </p>
        <form action="/lexicon" method="get" className="flex flex-wrap items-center gap-3">
          <input type="hidden" name="q" value={query} />
          <Button type="submit" size="sm" variant="outline">
            Search the lexicon for &ldquo;{query}&rdquo;
          </Button>
          <Link href="/lexicon" className="text-xs text-muted-foreground underline">
            Browse the lexicon
          </Link>
        </form>
        {failed.length > 0 ? (
          <p className="text-xs text-muted-foreground">{failedNotice(failed)}</p>
        ) : null}
      </CardContent>
    </Card>
  )
}

/**
 * The gloss the entry actually carries: the stored Veritas definition, or,
 * for an uncurated Latin form, the Whitaker's Words reading. Nothing is
 * invented and no Strong's number is printed.
 */
function WordGloss({ word }: { word: WordPointerMatch }) {
  if (word.language === 'latin' && word.curated === false) {
    if (!word.latin) {
      return (
        <span className="text-muted-foreground">
          Uncurated Clementine Vulgate form &middot; no published definition is imported for this
          form.
        </span>
      )
    }
    const detail = [
      word.latin.lemma ? word.latin.lemma : '',
      word.latin.parse ? word.latin.parse : '',
    ].filter(Boolean)
    return (
      <span className="block space-y-1">
        <span className="block">
          <OriginalLanguageText text={clip(word.latin.gloss, 180)} />
          <span className="ml-1 text-xs text-muted-foreground">&mdash; Whitaker&rsquo;s Words</span>
        </span>
        <span className="block text-xs text-muted-foreground">
          Uncurated Clementine Vulgate form &middot; no Veritas gloss
          {detail.length > 0 ? ` · ${detail.join(' · ')}` : ''}
        </span>
      </span>
    )
  }

  if (word.definition) {
    return <OriginalLanguageText text={clip(word.definition, 180)} />
  }
  return (
    <span className="text-muted-foreground">
      No published definition is imported for this word.
    </span>
  )
}

function missNotice(
  query: string,
  searched: LexiconLanguage[],
  failed: LexiconLanguage[],
): string {
  if (searched.length > 0 && failed.length === 0) {
    if (searched.length === 1) {
      return `No ${LANGUAGE_LABELS[searched[0]]} entry matched “${query}”.`
    }
    return `No lexicon entry in ${formatLanguages(searched)} matched “${query}”.`
  }
  if (searched.length > 0 && searched.length === failed.length) {
    return `No lexicon catalogue could be read, so “${query}” was not checked.`
  }
  return `No lexicon entry matched “${query}” in the languages that could be read.`
}

function failedNotice(failed: LexiconLanguage[]): string {
  if (failed.length === 1) {
    return `The ${LANGUAGE_LABELS[failed[0]]} catalogue could not be read, so its entries are not shown.`
  }
  return `The ${formatLanguages(failed)} catalogues could not be read, so their entries are not shown.`
}

function formatList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

function formatLanguages(languages: LexiconLanguage[]): string {
  return formatList(languages.map((language) => LANGUAGE_LABELS[language]))
}

/**
 * Why a bare number returned more than one entry. Strong's counts each
 * language separately, so the same numeral names different words; naming both
 * the number and the language is what makes that visible rather than looking
 * like a duplicate.
 */
function numeralNotice(numeral: string, matches: WordPointerMatch[]): string {
  const parts = matches.map((match) => `${match.strongsNumber} in ${LANGUAGE_LABELS[match.language]}`)
  return `“${numeral}” is a Strong’s number, and more than one numbering has a word under it here: ${formatList(parts)}. They are different entries, so every one is shown.`
}

function clip(text: string, max: number): string {
  const trimmed = text.replace(/\s+/g, ' ').trim()
  return trimmed.length <= max ? trimmed : `${trimmed.slice(0, max)}…`
}

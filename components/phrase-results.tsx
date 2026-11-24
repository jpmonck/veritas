'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import type { PhraseSearchResult, PhraseVerse } from '@/lib/services/phrase-search'
import { passagePath, resolvePassageBook } from '@/lib/bible/passage-route'

/**
 * The verse result set for a multi-word query.
 *
 * A phrase is consecutive tokens in `hebrew_occurrences` / `greek_occurrences`,
 * so this block answers a different question from the entry list underneath it
 * and says so. Nothing here is a lexicon entry: every line is a stated verse,
 * cited through the versification tables (`hebrewStoredVerseCitation` /
 * `greekStoredVerseCitation`), and a hit the tables cannot confirm never
 * reaches this component.
 *
 * The query is the only input. Wording of the zero states — including the note
 * that `rosh hashanah` is not a Tanakh phrase — is produced by the service from
 * the corpus itself, not assembled here.
 */
const PAGE = 20

export function PhraseResults({ query }: { query: string }) {
  const [result, setResult] = useState<PhraseSearchResult | null>(null)
  const [hits, setHits] = useState<PhraseVerse[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(
    async (offset: number) => {
      setLoading(true)
      setError(null)
      try {
        const search = new URLSearchParams({ q: query, limit: String(PAGE), offset: String(offset) })
        const response = await fetch(`/api/lexicon/phrase?${search.toString()}`)
        const data = await response.json()
        if (!response.ok || !data.success) {
          setError(data.error || 'The phrase could not be searched')
          setHits([])
          setResult(null)
          return
        }
        const next = data as PhraseSearchResult
        setResult(next)
        // A page with nothing to show (a zero, a suppressed name, an unresolved
        // word) replaces the list; it is never appended to.
        if (offset > 0 && next.zeroOnly) return
        setHits((current) => {
          if (offset === 0) return next.hits
          const seen = new Set(current.map((hit) => `${hit.language}-${hit.citation}`))
          return [...current, ...next.hits.filter((hit) => !seen.has(`${hit.language}-${hit.citation}`))]
        })
      } catch {
        setError('The phrase could not be searched')
        setHits([])
        setResult(null)
      } finally {
        setLoading(false)
      }
    },
    [query],
  )

  useEffect(() => {
    load(0)
  }, [load])

  if (error) {
    return (
      <section className="mt-6 rounded-lg border border-border/60 bg-muted/20 px-4 py-3">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Phrase search</p>
        <p className="mt-1 text-sm text-destructive">{error}</p>
      </section>
    )
  }

  if (!result) {
    return (
      <section className="mt-6 rounded-lg border border-border/60 bg-muted/20 px-4 py-3">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Phrase search</p>
        <p className="mt-1 text-sm text-muted-foreground">Looking for the words next to each other…</p>
      </section>
    )
  }

  const found = result.intent === 'phrase' && hits.length > 0
  // The number the database counted across the whole window. Never `hits.length`
  // and never `matchedVerses`, which is now the same count but was once the page
  // length; `totalVerses` is the field with that meaning and no other history.
  const total = result.totalVerses
  const heading = found
    ? `${total} ${total === 1 ? 'verse contains' : 'verses contain'} this phrase`
    : result.zero?.title ?? 'No verse contains this phrase'
  const paging = found && total > hits.length

  return (
    <section className="mt-6 rounded-lg border border-border/60 bg-muted/20 px-4 py-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">Phrase search · consecutive tokens only</p>
      <h2 className="mt-1 font-serif text-2xl leading-tight">{heading}</h2>
      {paging ? (
        <p className="mt-1 text-xs text-muted-foreground">
          Showing 1–{hits.length} of {total}.
        </p>
      ) : null}

      {result.components.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs">
          {result.components.map((component) => {
            const top = component.candidates[0]
            const rtl = component.script !== 'latin'
            return (
              <li key={`${component.raw}-${component.numbers[0] ?? ''}`} className="rounded border border-border/60 px-2 py-1">
                <span className="text-muted-foreground">{component.raw}</span>
                {component.article ? <span className="text-muted-foreground"> + article</span> : null}
                <span className="mx-1 text-muted-foreground">→</span>
                {top ? (
                  <span className="font-serif text-base" dir={rtl ? 'rtl' : 'ltr'} lang={rtl ? 'he' : 'en'}>
                    {top.lemma}
                  </span>
                ) : null}
                <span className="ml-1 text-muted-foreground">{component.numbers.slice(0, 3).join(', ')}</span>
              </li>
            )
          })}
        </ul>
      ) : null}

      {result.dropped.length > 0 ? (
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Written inside a neighbouring token, so not a word of its own:{' '}
          {result.dropped.map((item) => item.raw).join(', ')}. The text fuses these — the article into
          הַ/כִּפֻּרִים, the conjunction into וְ/אֵל — so they are not gaps in the phrase.
        </p>
      ) : null}

      {result.zero ? <ZeroState result={result} /> : null}

      {hits.length > 0 ? (
        <ol className="mt-3 divide-y divide-border/60 border-y border-border/60">
          {hits.map((hit) => (
            <PhraseHit key={`${hit.language}-${hit.citation}`} hit={hit} />
          ))}
        </ol>
      ) : null}

      {result.wider && result.wider.totalVerses > 0 ? (
        <WiderClass wider={result.wider} />
      ) : null}

      {result.notes.length > 0 ? (
        <ul className="mt-3 space-y-1">
          {result.notes.map((note) => (
            <li key={note} className="text-xs leading-relaxed text-muted-foreground">
              {note}
            </li>
          ))}
        </ul>
      ) : null}

      {result.hasMore ? (
        <div className="mt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => load(result.nextOffset)}
          >
            {loading ? 'Reading…' : 'More verses'}
          </Button>
        </div>
      ) : null}
    </section>
  )
}

/**
 * Verses that match only a band that MENTIONS a word — never part of the count
 * above.
 *
 * The number here is the database's count for that wider reading, so it is a
 * count of something that was actually searched. The block exists because the
 * count above it used to include these verses: “the lord is my light” said 66
 * when 4 contain the phrase, and the other 62 were verses where an entry's
 * outline happens to mention “light”. Saying so, with the band and examples, is
 * the honest version of that number — not deleting it.
 */
function WiderClass({ wider }: { wider: NonNullable<PhraseSearchResult['wider']> }) {
  return (
    <div className="mt-4 rounded-md border border-dashed border-border/60 px-3 py-3">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
        Read wider — not counted above
      </p>
      <p className="mt-1 text-xs leading-relaxed">{wider.note}</p>
      <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
        {wider.words.map((word) => (
          <li key={`${word.raw}-${word.entry}`}>
            <span className="font-medium text-foreground">{word.raw}</span> → {word.entry} ·{' '}
            {word.region.replace('_', ' ')} (band {word.tier}) · {word.numbers.length}{' '}
            {word.numbers.length === 1 ? 'entry' : 'entries'}
          </li>
        ))}
      </ul>
      {wider.readings && wider.readings.length > 0 ? (
        <div className="mt-3">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
            One verse per reading the class rests on
          </p>
          <ul className="mt-1 space-y-1 text-xs text-muted-foreground">
            {wider.readings.map((reading) => (
              <li key={`${reading.raw}-${reading.entry}`}>
                <span className="font-medium text-foreground">{reading.raw}</span> → {reading.entry} ·{' '}
                {reading.wording} (band {reading.tier}) — {reading.example.citation}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {wider.examples.length > 0 ? (
        <>
          <p className="mt-2 text-[11px] uppercase tracking-wide text-muted-foreground">
            Examples of that wider reading
          </p>
          <ol className="mt-1 divide-y divide-border/60 border-y border-border/60">
            {wider.examples.map((hit) => (
              <PhraseHit key={`wider-${hit.language}-${hit.citation}`} hit={hit} />
            ))}
          </ol>
        </>
      ) : null}
    </div>
  )
}

function PhraseHit({ hit }: { hit: PhraseVerse }) {
  const rtl = hit.language === 'hebrew'
  // The stored book name is a display name ("1 Samuel"), so it resolves through
  // the canon table to the chapter page's own address. A hit whose book the
  // canon does not name is shown as text rather than linked: `/word/read?book=…`
  // canonicalises to `/word/read`, so a query link would only add a URL nothing
  // can index.
  const book = resolvePassageBook(hit.book)
  const href = book ? passagePath(book, hit.chapter) : null
  return (
    <li className="py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        {href ? (
          <Link
            href={href}
            className="text-sm font-medium underline-offset-4 hover:underline"
          >
            {hit.citation}
          </Link>
        ) : (
          <span className="text-sm font-medium">{hit.citation}</span>
        )}
        <span className="text-xs text-muted-foreground">
          {hit.language === 'hebrew' ? 'Masoretic text' : 'Greek New Testament'}
        </span>
      </div>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-2 font-serif text-lg leading-snug" dir={rtl ? 'rtl' : 'ltr'} lang={rtl ? 'he' : 'grc'}>
        {hit.tokens.map((token) => (
          <span key={token.position} className="inline-flex flex-col">
            <span>{token.form}</span>
            <span className="text-[10px] text-muted-foreground" dir="ltr">
              {[token.strongs, token.code].filter(Boolean).join(' · ')}
            </span>
          </span>
        ))}
      </p>
      {hit.context && hit.context.length > 0 ? (
        <p
          className="mt-1 font-serif text-sm leading-relaxed text-muted-foreground"
          dir={rtl ? 'rtl' : 'ltr'}
          lang={rtl ? 'he' : 'grc'}
        >
          {hit.context.map((token) => (
            <span
              key={token.position}
              className={token.matched ? 'mx-0.5 font-semibold text-foreground' : 'mx-0.5'}
            >
              {token.form}
            </span>
          ))}
        </p>
      ) : null}
    </li>
  )
}

function ZeroState({ result }: { result: PhraseSearchResult }) {
  const zero = result.zero
  if (!zero) return null
  return (
    <div className="mt-3 rounded-md border border-border/60 bg-background/60 px-3 py-3">
      <p className="text-sm leading-relaxed">{zero.body}</p>

      {zero.unresolved && zero.unresolved.length > 0 ? (
        <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
          {zero.unresolved.map((item) => (
            <li key={item.raw}>
              <span className="font-medium text-foreground">{item.raw}</span> — {item.reason}
            </li>
          ))}
        </ul>
      ) : null}

      {zero.terms && zero.terms.length > 0 ? (
        <div className="mt-3">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
            Different phrases the Tanakh does use
          </p>
          <ul className="mt-1 space-y-2">
            {zero.terms.map((term) => (
              <li key={term.phrase}>
                <span className="font-serif text-base" dir="rtl" lang="he">
                  {term.hebrew}
                </span>
                <span className="ml-2 text-xs text-muted-foreground">
                  {term.phrase} — {term.gloss}
                </span>
                <ul className="mt-1 text-xs text-muted-foreground">
                  {term.verses.map((verse) => (
                    <li key={verse.citation}>
                      {verse.citation}
                      <span className="ml-2 font-serif" dir="rtl" lang="he">
                        {verse.form}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {zero.occurrences ? (
        <div className="mt-3">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
            {zero.occurrences.label}
          </p>
          <ul className="mt-1 text-xs text-muted-foreground">
            {zero.occurrences.verses.map((verse) => (
              <li key={verse.citation}>
                {verse.citation}
                <span
                  className="ml-2 font-serif text-sm"
                  dir={/[\u0590-\u05FF]/.test(verse.form) ? 'rtl' : 'ltr'}
                >
                  {verse.form}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {zero.literal ? (
        <div className="mt-3 rounded-md border border-dashed border-border/60 px-3 py-2">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
            The words you typed do occur together, but not as this name
          </p>
          <ul className="mt-1 text-xs">
            {zero.literal.examples.map((verse) => (
              <li key={verse.citation}>
                {verse.citation}
                <span className="ml-2 font-serif text-sm" dir="rtl" lang="he">
                  {verse.form}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{zero.literal.note}</p>
        </div>
      ) : null}
    </div>
  )
}

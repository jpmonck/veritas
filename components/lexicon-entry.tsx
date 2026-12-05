'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { GlossLayerBadge } from '@/components/personal-lexicon/gloss-layer-badge'
import { LexiconFieldProvenance } from '@/components/personal-lexicon/lexicon-field-badges'
import { PersonalSplitSenses } from '@/components/personal-lexicon/personal-split-senses'
import { CorpusSynthesisSection } from '@/components/lexicon-corpus-synthesis'
import { CorpusStatsSection, ReferenceWorksSection } from '@/components/lexicon-reference-works'
import { LexiconUntranslatedNote } from '@/components/lexicon-untranslated-note'
import { OriginalLanguageText } from '@/components/original-language'
import { passagePath, resolvePassageBook } from '@/lib/bible/passage-route'
import type { LatinFormAnalysis } from '@/lib/latin/lemmas'
import { scriptProps, scriptTag } from '@/lib/script-language'
import { lexiconHubHref } from '@/lib/seo/lexicon-href'
import type { LexiconGlossLayer } from '@/lib/services/lexicon-catalog'
import type {
  LexiconCorpusStats,
  LexiconReferenceGroup,
  LexiconWordAnalysis,
} from '@/lib/services/lexicon-reference'
import type {
  PersonalLexiconOverrideField,
  ResolvedLexiconField,
  ResolvedLexiconSense,
} from '@/lib/services/personal-lexicon'

/**
 * The detail payload adds phase-2 keys beside the phase-1 layer. `fields` is
 * one entry per overridable field (personal or inherited), `senses` is the
 * ordered split. Both are optional so an older API answer still renders.
 */
type PersonalDetailLayer = LexiconGlossLayer & {
  fields?: ResolvedLexiconField[]
  senses?: ResolvedLexiconSense[]
}

interface LexiconOccurrence {
  passage: string
  form: string
  forms?: string[]
  contextWindow: string
  words?: { form: string; phonetic: string }[]
  english?: string
  englishVersion?: string
  /** The server's parse of `passage`; absent on an older API answer. */
  book?: string
  chapter?: number | null
  verse?: number | null
}

interface OccurrenceVerse {
  chapter: number
  verse: number
  passage: string
  forms: string[]
  count: number
}

interface OccurrenceBook {
  book: string
  count: number
  verses: OccurrenceVerse[]
}

export interface LexiconDetail {
  language: string
  strongsNumber: string
  lemma: string
  transliteration: string
  phonetic: string
  definition: string
  /** Set only when the personal layer answered; the core is kept separately. */
  personal?: PersonalDetailLayer
  partOfSpeech: string
  frequency: number
  semanticDomain: string[]
  grammar: { label: string; value: string }[]
  cognates: string[]
  /** Latin only: true for a curated record, false for an attested form. */
  curated?: boolean
  /** Latin only: Whitaker's Words readings for an uncurated form. */
  latin?: LatinFormAnalysis
  occurrences: LexiconOccurrence[]
  occurrenceBooks: OccurrenceBook[]
  /**
   * Attested text from imported works, grouped by source. Absent on an API
   * answer from before the import; `undefined` and `[]` both render the honest
   * empty state.
   */
  references?: LexiconReferenceGroup[]
  /** Arithmetic over our own tokens. `null` means "could not compute". */
  corpus?: LexiconCorpusStats | null
  /**
   * Per-language collocation and concentration, computed from the same stored
   * tokens. Absent on an older API answer; an empty array renders the honest
   * empty state.
   */
  analysis?: LexiconWordAnalysis[]
}

function sameWrittenForm(left: string, right: string): boolean {
  const bare = (value: string) => value.normalize('NFD').replace(/\p{P}/gu, '').trim()
  return Boolean(right) && bare(left) === bare(right)
}

function markedForm(word: string, occurrence: LexiconOccurrence): boolean {
  const forms = occurrence.forms && occurrence.forms.length > 0 ? occurrence.forms : [occurrence.form]
  return forms.some((form) => sameWrittenForm(word, form))
}

export function LexiconEntry({
  strongs,
  language,
  initialEntry,
}: {
  strongs: string
  language?: string
  /**
   * The entry the server already rendered: headword, gloss, reference works
   * and corpus arithmetic, without the occurrence index. Supplying it means
   * the first paint is real lexicography instead of "Opening the entry…", and
   * a crawler that does not run this script still sees the page. The effect
   * below still runs and replaces it with the full read (personal gloss layer
   * and occurrence index included).
   */
  initialEntry?: LexiconDetail | null
}) {
  const [entry, setEntry] = useState<LexiconDetail | null>(initialEntry ?? null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const languageQuery = language ? `?language=${encodeURIComponent(language)}` : ''
        const response = await fetch(`/api/lexicon/${encodeURIComponent(strongs)}${languageQuery}`, { cache: 'no-store' })
        const data = await response.json()
        if (cancelled) return
        if (!response.ok) {
          setError(data.error || 'That word is not in the lexicon.')
          setEntry(null)
          return
        }
        setEntry(data.entry)
      } catch {
        if (!cancelled) setError('The lexicon could not be read')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [strongs, language])

  if (loading && !entry) {
    return <p className="pt-8 text-sm text-muted-foreground">Opening the entry…</p>
  }

  if (!entry) {
    return (
      <div className="pt-8">
        <p className="text-sm text-destructive">{error || 'That word is not in the lexicon.'}</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/lexicon">Back to the lexicon</Link>
        </Button>
      </div>
    )
  }

  // A sparse override changes one field and inherits the rest. `fields` carries
  // the value to display for every overridable field, so the header shows the
  // user's transliteration/part of speech without inventing the others. When no
  // override applies the array is absent and these fall back to core.
  const overridden = (field: PersonalLexiconOverrideField): string =>
    entry.personal?.fields?.find((item) => item.field === field)?.value ?? ''
  const transliteration = overridden('transliteration') || entry.transliteration
  const partOfSpeech = overridden('part_of_speech') || entry.partOfSpeech
  const sound = [transliteration, entry.phonetic ? `/${entry.phonetic}/` : ''].filter(Boolean).join(' · ')
  const ask = `Trace ${transliteration || entry.lemma} (${entry.strongsNumber}) in the lexicon.`
  const rightToLeft = scriptTag(entry.language)?.dir === 'rtl'
  // The headword is original-language text on a page whose document language is
  // English, so without a tag a screen reader reads Hebrew or Greek in an
  // English voice. The tag comes from the entry's own language through the one
  // shared mapping; `{}` leaves an unknown language alone.
  const lemmaScript = scriptProps(entry.language, { direction: true })

  // A split returns ordered senses, not one merged definition. The catalog put
  // the first sense in `definition`; rendering `senses` keeps the rest and
  // their core citations visible. A plain gloss override has one sense too, so
  // the same list is correct for both.
  const personalSenses = (entry.personal?.senses ?? []).filter(
    (sense) => sense.layer === 'personal',
  )

  return (
    <article>
      <Link
        href={lexiconHubHref(entry.language)}
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← {entry.language} lexicon
      </Link>
      <header className="mt-4 border-b border-border/60 pb-6">
        <div className="flex items-baseline justify-between gap-4">
          <h1
            {...lemmaScript}
            className="font-serif text-5xl leading-none"
          >
            {entry.lemma}
          </h1>
          <p className="text-sm text-muted-foreground">
            {entry.language === 'latin'
              ? entry.curated === false
                ? `Clementine form ${entry.strongsNumber}`
                : `Latin entry ${entry.strongsNumber}`
              : entry.strongsNumber}
          </p>
        </div>
        {/* An attested form's transliteration is its own spelling, so printing
            both would say `laudem` twice under one headword. */}
        {sound && sound !== entry.lemma && (
          <p className="mt-3 text-lg text-muted-foreground">{sound}</p>
        )}
        <p className="mt-2 text-sm text-muted-foreground">
          {[
            partOfSpeech,
            entry.frequency
              ? `${entry.frequency.toLocaleString('en-US')} occurrences in ${
                  entry.language === 'latin' ? 'the Clementine Vulgate' : 'the source lexicon'
                }`
              : '',
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {entry.personal?.fields && entry.personal.fields.length > 0 && (
          <LexiconFieldProvenance
            fields={entry.personal.fields}
            hideCore
            className="mt-3 text-sm"
          />
        )}
      </header>

      {entry.definition ? (
        <section className="mt-6 max-w-3xl">
          <h2 className="text-xs uppercase tracking-wide text-muted-foreground">Gloss</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2 whitespace-pre-wrap text-base leading-relaxed">
            {entry.personal && (
              <GlossLayerBadge
                resolution={{
                  layer: entry.personal.layer,
                  suppressedCoreGlosses: entry.personal.suppressedSenses,
                }}
              />
            )}
            {personalSenses.length > 0 ? (
              <PersonalSplitSenses senses={personalSenses} />
            ) : (
              <span>
                <OriginalLanguageText text={entry.definition} />
              </span>
            )}
          </div>
        </section>
      ) : null}

      {entry.latin && entry.latin.readings.length > 0 ? (
        <WhitakerReadings analysis={entry.latin} />
      ) : entry.latin ? (
        <section className="mt-6 max-w-3xl">
          <h2 className="text-xs uppercase tracking-wide text-muted-foreground">Gloss</h2>
          <p className="mt-2 border-l-2 border-border/70 pl-3 text-sm leading-relaxed text-muted-foreground">
            No published definition is imported for this Clementine form, and Whitaker&rsquo;s Words
            does not read the spelling, so the page records where the form is attested and does not
            supply a gloss.
          </p>
        </section>
      ) : null}

      {(entry.references ?? []).length > 0 ? (
        <LexiconUntranslatedNote works={(entry.references ?? []).map((group) => group.source.title)} />
      ) : null}
      <ReferenceWorksSection
        groups={entry.references ?? []}
        strongs={entry.strongsNumber}
        latinCurated={entry.language === 'latin' ? entry.curated : undefined}
      />
      <CorpusStatsSection
        stats={entry.corpus ?? null}
        strongs={entry.strongsNumber}
        latin={entry.language === 'latin'}
      />
      {/* Corpus synthesis is distributional arithmetic over Strong's-linked
          tokens. Latin has no Strong's number, so the section can only ever be
          its own empty state here; it is not rendered rather than shown blank. */}
      {entry.language !== 'latin' ? (
        <CorpusSynthesisSection analyses={entry.analysis ?? []} />
      ) : null}

      {entry.grammar.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xs uppercase tracking-wide text-muted-foreground">Form</h2>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            {entry.grammar.map((item) => (
              <div key={item.label} className="border-b border-border/40 pb-2">
                <dt className="text-xs text-muted-foreground">{item.label}</dt>
                <dd className="text-sm">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {entry.semanticDomain.length > 0 && (
        <p className="mt-6 text-sm text-muted-foreground">Domains: {entry.semanticDomain.join(', ')}</p>
      )}

      {entry.cognates.length > 0 && (
        <p className="mt-2 text-sm">
          Related:{' '}
          {entry.cognates.map((cognate, index) => (
            <span key={cognate}>
              {/^([GHA])\d+$/i.test(cognate) ? (
                <Link href={`/lexicon/${encodeURIComponent(cognate.toUpperCase())}`} className="underline-offset-2 hover:underline">
                  {cognate}
                </Link>
              ) : (
                <OriginalLanguageText text={cognate} />
              )}
              {index < entry.cognates.length - 1 ? ', ' : ''}
            </span>
          ))}
        </p>
      )}

      {/*
        A pre-filled question, not a document. It is submitted as a GET form
        rather than rendered as an `<a href>`: `/study?q=…` canonicalises to
        `/`, so a link here minted one crawlable URL per entry (14,362 of them)
        that could never earn an index — the largest single source of the
        "Discovered — currently not indexed" queue measured on 2026-11-24. A
        form keeps the click working with no JavaScript and emits no URL for a
        crawler to follow.
      */}
      <form action="/study" method="get" className="mt-8">
        <input type="hidden" name="mode" value="language" />
        <input type="hidden" name="q" value={ask} />
        <Button type="submit">Ask about this word</Button>
      </form>

      {entry.occurrenceBooks?.length ? (
        <OccurrenceIndex strongs={entry.strongsNumber} language={entry.language} books={entry.occurrenceBooks} rightToLeft={rightToLeft} />
      ) : entry.occurrences.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-xs uppercase tracking-wide text-muted-foreground">In the text</h2>
          <ul className="mt-3 divide-y divide-border/60 border-y border-border/60">
            {entry.occurrences.map((occurrence, index) => (
              <li key={`${occurrence.passage}-${index}`}>
                <VerseReading occurrence={occurrence} language={entry.language} rightToLeft={rightToLeft} />
              </li>
            ))}
          </ul>
          {/* A curated record's `frequency` counts the headword, not this one
              form, so "1 of 731" would compare two different things. Only an
              uncurated form's count is its own. */}
          {entry.language === 'latin' &&
          entry.curated === false &&
          entry.frequency > entry.occurrences.length ? (
            <p className="mt-2 text-xs text-muted-foreground">
              {`Showing ${entry.occurrences.length} of the ${entry.frequency.toLocaleString('en-US')} recorded occurrences; the record keeps a sample of the verses where this form is read.`}
            </p>
          ) : null}
        </section>
      ) : null}
    </article>
  )
}

/**
 * The dictionary readings for an uncurated Clementine form.
 *
 * Whitaker's Words is the only gloss source for a form outside the 40 curated
 * records, so the source sentence is the payload's, not a string typed here.
 * A reading reached by removing a prefix, filling a syncope or stripping an
 * enclitic is marked as an inference, exactly as the hover card marks it.
 */
function WhitakerReadings({ analysis }: { analysis: LatinFormAnalysis }) {
  return (
    <section className="mt-6 max-w-3xl">
      <h2 className="text-xs uppercase tracking-wide text-muted-foreground">Whitaker&rsquo;s Words</h2>
      <ul className="mt-3 divide-y divide-border/60 border-y border-border/60">
        {analysis.readings.map((reading, index) => (
          <li key={`${reading.lemma}-${reading.parse}-${index}`} className="py-3">
            <p className="font-serif text-lg leading-snug">{reading.lemma}</p>
            <p className="mt-0.5 text-xs uppercase tracking-wide text-muted-foreground">
              {[reading.partOfSpeech, reading.parse].filter(Boolean).join(' · ')}
            </p>
            <p className="mt-1 text-sm leading-relaxed">{reading.gloss}</p>
            {reading.via !== 'direct' ? (
              <p className="mt-1 text-[11px] leading-relaxed text-amber-800">{viaNote(reading.via)}</p>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
        {analysis.attribution}{' '}
        <a
          href={analysis.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-foreground"
        >
          Source
        </a>
        {' · '}Latin has no Strong&rsquo;s number.
      </p>
    </section>
  )
}

function viaNote(via: string): string {
  if (via === 'syncope') {
    return 'Read as a syncopated perfect: the stem’s v is dropped in this form.'
  }
  if (via === 'prefix') {
    return 'Reached by removing a prefix, which is the reading Whitaker’s Words calls right about 75% of the time.'
  }
  return 'This form carries an attached particle or suffix; the entry is for the word it is attached to.'
}

function VerseReading({
  occurrence,
  language,
  rightToLeft,
}: {
  occurrence: LexiconOccurrence
  language: string
  rightToLeft: boolean
}) {
  const words =
    occurrence.words && occurrence.words.length > 0
      ? occurrence.words
      : occurrence.contextWindow.split(/\s+/).filter(Boolean).map((form) => ({ form, phonetic: '' }))
  const forms = occurrence.forms && occurrence.forms.length > 1 ? occurrence.forms : []
  // The stored form and every word of the verse are original-language text; the
  // transliteration beside them is Latin script and is not tagged.
  const script = scriptProps(language)
  const book = occurrence.book ? resolvePassageBook(occurrence.book) : null
  const href =
    book && occurrence.chapter && occurrence.verse
      ? `${passagePath(book, occurrence.chapter)}#v${occurrence.verse}`
      : null

  return (
    <div className="py-4">
      <p className="text-sm">
        {href ? (
          <Link href={href} className="font-medium underline-offset-4 hover:underline">
            {occurrence.passage}
          </Link>
        ) : (
          <span className="font-medium">{occurrence.passage || 'Passage'}</span>
        )}
        {occurrence.form ? (
          <span className="ml-2 font-serif" {...script}>
            {forms.length > 0 ? forms.join(' · ') : occurrence.form}
          </span>
        ) : null}
      </p>
      {words.length > 0 && (
        <ol
          className={`mt-2 flex list-none flex-wrap gap-x-4 gap-y-3 ${rightToLeft ? 'justify-end' : ''}`}
          dir={rightToLeft ? 'rtl' : 'ltr'}
        >
          {words.map((word, wordIndex) => (
            <li
              key={`${word.form}-${wordIndex}`}
              className={`flex flex-col ${rightToLeft ? 'items-end' : 'items-start'} ${
                markedForm(word.form, occurrence) ? 'rounded-sm bg-muted px-1.5 py-0.5' : ''
              }`}
            >
              <span className="font-serif text-base leading-snug" {...script}>{word.form}</span>
              {word.phonetic ? (
                <span className="text-[11px] tracking-wide text-muted-foreground" dir="ltr">
                  /{word.phonetic}/
                </span>
              ) : null}
            </li>
          ))}
        </ol>
      )}
      {occurrence.english ? (
        <p className="mt-2 max-w-3xl text-sm leading-relaxed" dir="ltr">
          <span className="mr-2 text-[11px] uppercase tracking-wide text-muted-foreground">
            {occurrence.englishVersion || 'English'}
          </span>
          {occurrence.english}
        </p>
      ) : null}
    </div>
  )
}

function OccurrenceIndex({
  strongs,
  language,
  books,
  rightToLeft,
}: {
  strongs: string
  language: string
  books: OccurrenceBook[]
  rightToLeft: boolean
}) {
  const [open, setOpen] = useState<string | null>(null)
  const [reading, setReading] = useState<LexiconOccurrence | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  const places = books.reduce((sum, book) => sum + book.count, 0)

  useEffect(() => {
    if (open) panel.current?.scrollIntoView({ block: 'center' })
  }, [open, reading])

  async function choose(book: OccurrenceBook, verse: OccurrenceVerse) {
    const key = verse.passage
    if (open === key) {
      setOpen(null)
      setReading(null)
      setStatus(null)
      return
    }
    setOpen(key)
    setReading(null)
    setStatus('Opening the verse…')
    try {
      const params = new URLSearchParams({
        book: book.book,
        chapter: String(verse.chapter),
        verse: String(verse.verse),
        language,
      })
      const response = await fetch(`/api/lexicon/${encodeURIComponent(strongs)}/verse?${params}`, { cache: 'no-store' })
      const data = await response.json()
      if (!response.ok) {
        setStatus(data.error || 'That verse could not be opened.')
        return
      }
      setReading(data.occurrence)
      setStatus(null)
    } catch {
      setStatus('That verse could not be opened.')
    }
  }

  return (
    <section className="mt-10">
      <h2 className="text-xs uppercase tracking-wide text-muted-foreground">In the text</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {`${places.toLocaleString('en-US')} places across ${
          books.length === 1 ? '1 book' : `${books.length} books`
        }. Choose a verse to read it.`}
      </p>
      {open && (
        <div ref={panel} className="mt-4 border-y border-border/60">
          {reading ? <VerseReading occurrence={reading} language={language} rightToLeft={rightToLeft} /> : <p className="py-4 text-sm text-muted-foreground">{status}</p>}
        </div>
      )}
      <div className="mt-6 space-y-6">
        {books.map((book) => (
          <section key={book.book}>
            <h3 className="text-sm">
              <span className="font-medium">{book.book}</span>
              <span className="ml-2 text-muted-foreground">{book.count.toLocaleString('en-US')}</span>
            </h3>
            <div className="mt-2 flex flex-wrap gap-1">
              {book.verses.map((verse) => {
                const selected = open === verse.passage
                return (
                  <button
                    key={verse.passage}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => choose(book, verse)}
                    className={`rounded-sm px-1.5 py-0.5 text-sm tabular-nums hover:bg-muted ${selected ? 'bg-muted font-medium' : 'text-muted-foreground'}`}
                  >
                    {verse.chapter}:{verse.verse}
                    {verse.count > 1 ? <span className="ml-1 text-[11px]">×{verse.count}</span> : null}
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </section>
  )
}

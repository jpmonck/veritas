'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import type { ChapterLexiconVerse, ChapterLexiconWord } from '@/lib/services/chapter-lexicon'
import type { HebrewMorphemeReading } from '@/lib/schemas/theological'
import {
  resolveLexicalGloss,
  type LexicalGlossResolution,
  type PersonalLexiconEntry,
} from '@/lib/services/personal-lexicon'
import { GlossLayerBadge } from './personal-lexicon/gloss-layer-badge'
import { originalLanguageNotice } from './edition-notice'
import { useI18n } from '@/components/i18n-provider'
import { localisedBookName } from '@/lib/bible/book-names'
import { formatMessage } from '@/lib/bible/edition-copy'
import { TextBaseProvenance } from './text-base-provenance'

interface EnglishVerse {
  verse: number
  text: string
}

function isEcho(head: string, next: string): boolean {
  const a = head.toLowerCase()
  const b = next.toLowerCase()
  if (!b) return false
  if (a.split('/').includes(b)) return true
  const normalize = (word: string) => word.replace(/our/g, 'or')
  const na = normalize(a)
  const nb = normalize(b)
  if (na === nb) return true
  // Short echoes such as "not no", and spelling variants such as
  // "honour"/"honor", where the second word opens the same head.
  return Math.min(na.length, nb.length) <= 3 && (na.startsWith(nb) || nb.startsWith(na))
}

/**
 * The gloss arrives from the lexicon API already cut to the headword's first
 * six words. This is the last line of defence before the text reaches the
 * page: it strips apparatus the cut can still drag along ("Variants: …",
 * "Aramaic of …"), folds a repeated headword ("king king") to one word, and
 * refuses to render an unclosed parenthesis or a dangling article.
 *
 * Nothing here clips or elides — the whole gloss the record holds is rendered,
 * and the full definition is still one click away on the word's lexicon entry.
 */
export function readerGloss(value: string): string {
  let text = value.replace(/\s+/g, ' ').trim()
  if (!text) return ''

  text = text
    .replace(/\s*§.*$/, '')
    .replace(/\s+(?:Aramaic|Hebrew)\s+(?:of|equivalent)\b.*$/i, '')
    .replace(/\s+(?:Variants|Strong's Definition|Usage|BDB):.*$/i, '')
    .replace(/\s+(?:Aramaic|Hebrew)[.…]*\s*$/, '')
    .trim()

  // Numbered senses ("year 1) year 1a) ...") repeat the headword.
  text = text.replace(/\s+\d+[a-z]?\).*$/i, '').trim()

  // The upstream cut can stop inside "(the"; never show an open parenthesis.
  const open = text.lastIndexOf('(')
  if (open >= 0 && !text.slice(open).includes(')')) {
    text = text.slice(0, open).trim()
  }

  // Alternates stay: "to say, speak, command, promise, think" is the gloss,
  // and cutting at the first comma would drop the senses the reader needs.

  const head = text.split(/\s+/)[0]
  const rest = text.slice(head.length).trim()
  const next = rest.split(/\s+/)[0]?.replace(/[.!?,;:)\]]+$/, '') || ''
  if (next && isEcho(head, next)) return head

  // Grammar apparatus before the headword ("(P'al) to be gone").
  const paren = text.indexOf('(')
  if (paren > 0) text = text.slice(0, paren).trim()

  // A word cut can leave a dangling article or preposition.
  text = text
    .replace(/\s+\b(?:a|an|the|of|to|in|at|on|by|for|with|from|and|or|as|that|which)\b[.,;:]?$/i, '')
    .trim()
  // "Nebuchadnezzar A man living at the" -> "Nebuchadnezzar".
  text = text.replace(/^(.+?)\s+(?:A|An|The)\s+.*$/, '$1').trim()

  return text.replace(/[\s,;:]+$/, '')
}

export function scriptFor(language: ChapterLexiconWord['language']) {
  if (language === 'hebrew') {
    return { className: 'font-[family-name:var(--font-hebrew)]', lang: 'he', dir: 'rtl' as const }
  }
  if (language === 'aramaic') {
    // Aramaic in these corpora is written in the Hebrew square script, so it
    // uses the same face; the language tag is what lets a screen reader pick
    // an Aramaic voice instead of guessing from the script.
    return { className: 'font-[family-name:var(--font-hebrew)]', lang: 'arc', dir: 'rtl' as const }
  }
  if (language === 'greek') {
    return { className: 'font-[family-name:var(--font-script)]', lang: 'grc', dir: 'ltr' as const }
  }
  return { className: 'font-[family-name:var(--font-script)]', lang: 'la', dir: 'ltr' as const }
}

function morphemeMarker(
  morpheme: HebrewMorphemeReading,
  t: (key: string, fallback?: string) => string,
): string | null {
  // The state is the classifier's verdict. Never soften it into a gloss: an
  // absent entry and an undetermined reading are different absences, and the
  // reader is told which one this is.
  if (morpheme.state === 'no_lexicon_entry') {
    return t('reader.lexicon.noEntry', 'no lexicon entry')
  }
  if (morpheme.state === 'unresolved') {
    return t('reader.lexicon.undetermined', 'reading undetermined')
  }
  return null
}

function MorphemeList({
  morphemes,
  language,
}: {
  morphemes: readonly HebrewMorphemeReading[]
  language: ChapterLexiconWord['language']
}) {
  const script = scriptFor(language)
  const { t } = useI18n()
  return (
    <ol
      className="mt-1 flex list-none flex-wrap items-baseline gap-x-2 gap-y-0.5"
      dir={script.dir}
    >
      {morphemes.map((morpheme) => {
        const marker = morphemeMarker(morpheme, t)
        // A linked component's text is the joined lexicon row, already cut to
        // the head sense by `withMorphemeGloss` on the route. Nothing here
        // re-parses it: a second truncation rule is how the apparatus tail
        // reached this line in the first place.
        const gloss = marker ? '' : (morpheme.definition ?? '').trim()
        return (
          <li key={morpheme.index} className="flex items-baseline gap-1" title={morpheme.role}>
            <span className={`${script.className} text-sm leading-snug`} lang={script.lang} dir={script.dir}>
              {morpheme.surface}
            </span>
            {marker ? (
              <span
                className="text-[10px] italic leading-snug text-amber-700 dark:text-amber-500"
                dir="ltr"
                lang="en"
              >
                {marker}
              </span>
            ) : gloss ? (
              <span className="max-w-[9rem] text-[10px] leading-snug text-muted-foreground" dir="auto" lang="en">
                {gloss}
              </span>
            ) : (
              // Linked but no definition survived the join: say so rather than
              // leave an unexplained blank that reads like a gloss.
              <span className="text-[10px] italic leading-snug text-muted-foreground" dir="ltr">
                {t('reader.lexicon.noGloss', 'no gloss stored')}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function WordChip({
  word,
  personal,
}: {
  word: ChapterLexiconWord
  personal?: LexicalGlossResolution
}) {
  const script = scriptFor(word.language)
  const { t } = useI18n()
  // A personal gloss is the user's own words, so it is shown verbatim: the
  // reader-side clean-up below exists to trim core apparatus, not to rewrite
  // what the user wrote. Core text keeps the existing treatment.
  const gloss =
    personal?.layer === 'personal'
      ? personal.gloss
      : personal?.layer === 'suppression'
        ? ''
        : readerGloss(personal ? personal.gloss : word.gloss)
  const body = (
    <>
      <span className={`${script.className} text-base leading-snug`} lang={script.lang} dir={script.dir}>
        {word.form}
      </span>
      {word.phonetic ? (
        <span className="text-[11px] tracking-wide text-muted-foreground" dir="ltr">
          /{word.phonetic}/
        </span>
      ) : null}
      {gloss ? (
        // The chip sits in an RTL list, so an undeclared direction would let
        // the row reorder the English gloss (trailing punctuation jumping to
        // the left). `auto` takes the direction of the gloss's own first
        // strong character: left for the English definitions the lexicon
        // stores, right if one ever opens with a Hebrew form. Same reasoning
        // as the check answers in components/language-course/lesson-checks.tsx.
        <span className="max-w-[9rem] text-[11px] leading-snug text-muted-foreground" dir="auto" lang="en">
          {gloss}
        </span>
      ) : null}
      {!personal && gloss && word.glossSource === 'tbesg' ? (
        // The gloss is the curated reference work's entry for this number, not a
        // head read out of the stored definition. Cite it rather than letting
        // two sources look like one.
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground" dir="ltr">
          {t('reader.word.glossSource.tbesg', 'TBESG')}
        </span>
      ) : null}
      {word.morphemes && word.morphemes.length > 0 ? (
        <MorphemeList morphemes={word.morphemes} language={word.language} />
      ) : null}
      {word.origin === 'backfill' ? (
        // The word exists in `hebrew_occurrences`, not in the Aramaic table.
        // "Table" matters: most backfilled rows are Aramaic words whose lexicon
        // entry lives in the Hebrew table, not Hebrew-language words.
        <span className="mt-0.5 text-[10px] uppercase tracking-wide text-muted-foreground" dir="ltr">
          {t('reader.lexicon.backfill', 'borrowed from Hebrew table')}
        </span>
      ) : null}
      {personal ? <GlossLayerBadge resolution={personal} className="mt-0.5" /> : null}
    </>
  )
  const className = word.morphemes?.length
    ? 'flex max-w-[16rem] flex-col items-start'
    : 'flex max-w-[10rem] flex-col items-start'
  if (!word.strongsNumber) return <span className={className}>{body}</span>
  return (
    <Link
      href={`/lexicon/${encodeURIComponent(word.strongsNumber)}?language=${word.language}`}
      className={`${className} rounded-sm hover:bg-muted`}
    >
      {body}
    </Link>
  )
}

export function ChapterLexicon({
  book,
  chapter,
  english,
}: {
  book: string
  chapter: number
  english: EnglishVerse[]
}) {
  const { t } = useI18n()
  // The identifier drives the request; the label is what the reader reads.
  const bookLabel = localisedBookName(book, t)
  const [verses, setVerses] = useState<ChapterLexiconVerse[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  /**
   * The signed-in reader's personal entries, or an empty list when they are
   * anonymous / the personal table is not installed. Kept separate from the
   * chapter read so a personal-layer failure can never blank the core lexicon.
   */
  const [personalEntries, setPersonalEntries] = useState<PersonalLexiconEntry[]>([])

  useEffect(() => {
    let cancelled = false
    async function loadPersonal() {
      try {
        const response = await fetch('/api/personal-lexicon')
        // 401 for an anonymous reader, 503 when the migration is not applied:
        // both mean "core only", and neither is an error for this reader.
        if (!response.ok) return
        const data = await response.json()
        if (cancelled) return
        if (data?.available && Array.isArray(data.entries)) {
          setPersonalEntries(data.entries as PersonalLexiconEntry[])
        }
      } catch {
        // Offline or blocked: the authoritative vocabulary still renders.
      }
    }
    loadPersonal()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const response = await fetch(
          `/api/bible/chapter-lexicon?book=${encodeURIComponent(book)}&chapter=${chapter}`,
        )
        const data = await response.json()
        if (cancelled) return
        if (!response.ok) {
          setError(data.error || t('reader.lexicon.error', 'The lexicon for this chapter could not be read.'))
          setVerses([])
          return
        }
        setVerses(data.chapter?.verses || [])
      } catch {
        if (!cancelled) setError(t('reader.lexicon.error', 'The lexicon for this chapter could not be read.'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [book, chapter])

  const englishByVerse = new Map(english.map((verse) => [verse.verse, verse.text]))
  const ordered = verses.some((verse) => verse.ordered)
  const loose = verses.some((verse) => !verse.ordered)
  const hasMorphemes = verses.some((verse) =>
    verse.words.some((word) => (word.morphemes?.length ?? 0) > 0),
  )

  /**
   * Per-word personal resolution, using the same pure resolver the services
   * use. A `word.personal` supplied by the API (when the chapter route passes a
   * viewer) wins, so this component never re-decides a layer the server already
   * reported. With no personal entries the map stays empty and every chip
   * renders exactly as before.
   */
  const glossOverlays = useMemo(() => {
    const overlays = new Map<ChapterLexiconWord, LexicalGlossResolution>()
    for (const verse of verses) {
      for (const word of verse.words) {
        if (word.personal) {
          overlays.set(word, word.personal)
          continue
        }
        if (personalEntries.length === 0) continue
        const resolution = resolveLexicalGloss(
          {
            form: word.form,
            strongsNumber: word.strongsNumber,
            lemma: word.lemma,
            language: word.language,
            gloss: word.gloss,
          },
          personalEntries,
        )
        if (
          resolution.personalEntryIds.length > 0 ||
          resolution.suppressionEntryIds.length > 0
        ) {
          overlays.set(word, resolution)
        }
      }
    }
    return overlays
  }, [verses, personalEntries])

  return (
    <section className="rounded-xl border border-border/70 bg-card p-6">
      <h2 className="font-serif text-2xl">{t('reader.lexicon.title', 'Original language')}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {formatMessage(
          t(
            'reader.lexicon.intro',
            'Words stored for {reference}, with the lexicon gloss and pronunciation. Select a word to open its entry.',
          ),
          { reference: `${bookLabel} ${chapter}` },
        )}{' '}
        {ordered && loose
          ? t('reader.lexicon.intro.ordered', 'A running line appears where the text order is stored.')
          : ''}
      </p>
      {hasMorphemes ? (
        <p className="mt-2 max-w-3xl text-xs leading-relaxed text-muted-foreground">
          {formatMessage(
            t(
              'reader.lexicon.morphemes',
              'A fused form is shown as the parts the source stores. A part with {noEntry} or {undetermined} is marked rather than glossed.',
            ),
            {
              noEntry: t('reader.lexicon.noEntry', 'no lexicon entry'),
              undetermined: t('reader.lexicon.undetermined', 'reading undetermined'),
            },
          )}
        </p>
      ) : null}
      {glossOverlays.size > 0 ? (
        <p className="mt-2 max-w-3xl text-xs leading-relaxed text-muted-foreground">
          {formatMessage(
            t(
              'reader.lexicon.personal',
              'Glosses marked {yourGloss} come from your personal lexicon. A {hidden} marker names a core sense you suppressed for your own view. A personal gloss and a core gloss are never merged into one line.',
            ),
            {
              yourGloss: t('reader.gloss.yours', 'Your gloss'),
              hidden: t('reader.gloss.hiddenMarker', 'hidden by you'),
            },
          )}
        </p>
      ) : null}

      {loading ? (
        <p className="mt-6 text-sm text-muted-foreground">
          {t('reader.lexicon.loading', 'Reading the lexicon…')}
        </p>
      ) : null}
      {error ? <p className="mt-6 text-sm text-destructive">{error}</p> : null}
      {!loading && !error && verses.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          {t('reader.lexicon.empty', 'No lexicon words are stored for this chapter.')}
        </p>
      ) : null}

      {verses.length > 0 ? (
        <ol className="mt-4 divide-y divide-border/60 border-y border-border/60">
          {verses.map((verse) => {
            const rightToLeft = verse.language === 'hebrew' || verse.language === 'aramaic'
            const englishText = englishByVerse.get(verse.verse)
            return (
              <li key={verse.verse} className="py-4">
                <p className="text-sm" dir="ltr">
                  <span className="font-medium" dir="auto">
                    {bookLabel} {chapter}:{verse.verse}
                  </span>
                  <TextBaseProvenance
                    textBase={verse.textBase}
                    language={verse.language}
                    className="ml-2 align-middle"
                  />
                </p>
                {verse.textBase === 'tr' ? (
                  <p className="mt-1 max-w-3xl text-xs leading-relaxed text-muted-foreground" dir="ltr" lang="en">
                    {originalLanguageNotice(verse.textBase)}
                  </p>
                ) : null}
                {englishText ? (
                  <p className="mt-1 max-w-3xl text-sm leading-relaxed" dir="ltr" lang="en">
                    {englishText}
                  </p>
                ) : null}
                <ol
                  className={`mt-3 flex list-none flex-wrap gap-x-4 gap-y-3 ${rightToLeft && verse.ordered ? 'justify-end' : ''}`}
                  dir={rightToLeft && verse.ordered ? 'rtl' : 'ltr'}
                >
                  {verse.words.map((word, index) => (
                    <li key={`${word.form}-${word.strongsNumber}-${index}`} dir={rightToLeft ? 'rtl' : 'ltr'}>
                      <WordChip word={word} personal={glossOverlays.get(word)} />
                    </li>
                  ))}
                </ol>
              </li>
            )
          })}
        </ol>
      ) : null}
    </section>
  )
}

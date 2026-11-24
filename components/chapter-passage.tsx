'use client'

/**
 * The interactive layer of a chapter passage page.
 *
 * It is a thin client shell over server-rendered scripture: the verse text,
 * the verse numbers and every source form are in the HTML before this file's
 * JavaScript runs, because Next renders client components on the server first.
 * The browser only adds the meaning card and the focus/roving-tab behaviour.
 *
 * The source line is the reader's own `SourceLanguageLine`, exported rather
 * than copied, so a coverage gap, a blocked Textus Receptus verse and the
 * "no running line" note read exactly as they do in `/word/read`. The meaning
 * card is the reader's `WordMeaningPopover`, which portals itself and reads one
 * verse's detail from the existing read-only route on hover.
 */
import Link from 'next/link'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { SourceLanguageLine } from '@/components/source-language-line'
import {
  ChapterVerificationSummary,
  VerseVerificationMarker,
  type VerseVerificationState,
} from '@/components/chapter-verification'
import {
  WORD_MEANING_POPOVER_ID,
  WordMeaningPopover,
  type WordMeaningSelection,
} from '@/components/word-meaning-popover'
import { wordMeaningAnchorId } from '@/lib/bible/word-meaning-position'
import type { ChapterKeyWord } from '@/lib/bible/chapter-words'
import type { AivDuplicate } from '@/lib/bible/passage-aiv'
import type { PassageVerse } from '@/lib/bible/passage-verses'
import type { VerseUnit } from '@/lib/bible/verse-unit'
import type { CachedChapterStatus, CachedChapterVerse } from '@/lib/services/aiv-cache'
import type { PassageNeighbour, PassageVerification } from '@/lib/services/chapter-passage'

/** Same grace the reader gives a reader travelling from a word to its link. */
const HOVER_GRACE_MS = 220

export interface ChapterPassageViewProps {
  bookName: string
  chapter: number
  verses: PassageVerse[]
  aiv: CachedChapterVerse[]
  /** Stored verification grades for the verses whose rows carry one. */
  verification: PassageVerification[]
  aivStatus: CachedChapterStatus
  aivWithheld: number[]
  aivDuplicates: AivDuplicate[]
  keyWords: ChapterKeyWord[]
  previous: PassageNeighbour | null
  next: PassageNeighbour | null
  /** Version whose single-verse detail the hover card should read. */
  version: string
}

/**
 * A short, factual note when the stored source spans more than one English
 * verse. The page cannot split the stored tokens (the corpus has no intra-verse
 * alignment), so it says what the source line actually contains instead of
 * implying a one-to-one verse mapping.
 */
function sourceMappingNote(unit: VerseUnit, chapter: number): string | null {
  if (!unit.mapping?.combined && !unit.mapping?.partial) return null
  const label = (coordinate: { chapter: number; verse: number }) =>
    coordinate.chapter === chapter
      ? String(coordinate.verse)
      : `${coordinate.chapter}:${coordinate.verse}`
  const stored = unit.stored.map(label)
  if (unit.mapping.combined) {
    return `The stored source prints verse${stored.length === 1 ? '' : 's'} ${stored.join(' and ')} as one verse; English editions split it, so the source line above is the stored whole.`
  }
  return `The stored source prints this verse together with its neighbour (verses ${stored.join(', ')}). The English rendering is split, so the source line can repeat text on the adjacent verse.`
}

export function ChapterPassageView({
  bookName,
  chapter,
  verses,
  aiv,
  verification,
  aivStatus,
  aivWithheld,
  aivDuplicates,
  keyWords,
  previous,
  next,
  version,
}: ChapterPassageViewProps) {
  const [wordMeaning, setWordMeaning] = useState<WordMeaningSelection | null>(null)
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const cancelDismiss = useCallback(() => {
    if (dismissTimer.current !== null) {
      clearTimeout(dismissTimer.current)
      dismissTimer.current = null
    }
  }, [])

  const dismiss = useCallback(() => {
    cancelDismiss()
    setWordMeaning(null)
  }, [cancelDismiss])

  const scheduleDismiss = useCallback(() => {
    cancelDismiss()
    dismissTimer.current = setTimeout(() => {
      dismissTimer.current = null
      setWordMeaning(null)
    }, HOVER_GRACE_MS)
  }, [cancelDismiss])

  useEffect(() => cancelDismiss, [cancelDismiss])

  useEffect(() => {
    if (!wordMeaning) return
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      // If focus had moved into the card (its lexicon link or study star),
      // unmounting it would drop focus to the document. Put the reader back on
      // the word that opened it instead.
      const active = document.activeElement
      if (active instanceof Element && active.closest('[data-word-meaning-popover]')) {
        const anchor = document.querySelector<HTMLElement>(
          `[data-word-meaning-anchor="${wordMeaningAnchorId(wordMeaning.reference, wordMeaning.token.index)}"]`,
        )
        anchor?.focus()
      }
      setWordMeaning(null)
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [wordMeaning])

  const aivByVerse = useMemo(() => {
    const map = new Map<number, string>()
    for (const row of aiv) map.set(row.verse, row.text)
    return map
  }, [aiv])
  const withheld = useMemo(() => new Set(aivWithheld), [aivWithheld])
  const duplicateOf = useMemo(() => {
    const map = new Map<number, number>()
    for (const entry of aivDuplicates) map.set(entry.verse, entry.sameAs)
    return map
  }, [aivDuplicates])
  const verificationByVerse = useMemo(() => {
    const map = new Map<number, VerseVerificationState>()
    for (const entry of verification) map.set(entry.verse, entry.grade)
    return map
  }, [verification])
  // The whole-chapter statement is computed from the verses this page prints,
  // so an omitted slot or a verse with no cache row cannot silently leave the
  // count. A verse the cache never served is `no-report`, not verified.
  const verificationStates = useMemo(
    () =>
      verses.map(({ verse }) => ({
        verse,
        state: verificationByVerse.get(verse) ?? ('no-report' as const),
      })),
    [verses, verificationByVerse],
  )

  const readerHref = `/word/read?book=${encodeURIComponent(bookName)}&chapter=${chapter}`

  return (
    <div className="space-y-8">
      <ChapterVerificationSummary states={verificationStates} status={aivStatus} />
      {aivStatus === 'read-failed' ? (
        <p className="rounded-md border border-amber-300/60 bg-amber-50/60 px-3 py-2 text-xs leading-snug text-amber-900">
          The cached English rendering could not be read just now, so only the stored source
          text is shown. Nothing was generated to fill the gap.
        </p>
      ) : null}
      {aivStatus === 'unconfigured' ? (
        <p className="rounded-md border border-border/60 px-3 py-2 text-xs leading-snug text-muted-foreground">
          The cached English rendering is not configured for this deployment, so only the stored
          source text is shown. Nothing was generated to fill the gap.
        </p>
      ) : null}

      <div className="space-y-6">
        {verses.map(({ verse, unit }) => {
          const english = aivByVerse.get(verse)
          const notice = unit.source.textBase?.notice ?? null
          const mappingNote = sourceMappingNote(unit, chapter)
          return (
            <article
              key={verse}
              id={`v${verse}`}
              className="scroll-mt-24 border-t border-border/60 pt-4 first:border-t-0 first:pt-0"
            >
              <div className="flex gap-3">
                <div className="relative mt-0.5 h-6 min-w-6 shrink-0">
                  <a
                    href={`#v${verse}`}
                    aria-label={`Verse ${verse}`}
                    className="block h-6 min-w-6 rounded-sm text-center text-xs font-semibold tabular-nums text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/45"
                  >
                    {verse}
                  </a>
                  {/* The mark sits in the layout's existing 12px gap, so a
                      marked verse and an unmarked one share the same box. */}
                  {aivStatus === 'ok' ? (
                    <VerseVerificationMarker
                      state={verificationByVerse.get(verse) ?? 'no-report'}
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  {english ? (
                    <p lang="en" className="text-[15px] leading-relaxed text-foreground">
                      {english}
                    </p>
                  ) : duplicateOf.has(verse) ? (
                    <p className="text-[13px] italic leading-relaxed text-muted-foreground">
                      The cached AIV row for this verse is identical to verse{' '}
                      {duplicateOf.get(verse)}&apos;s: the stored source prints the two as one
                      verse, and the cache holds one rendering for the pair. It is shown at verse{' '}
                      {duplicateOf.get(verse)} and not repeated here; nothing was generated to
                      split it.
                    </p>
                  ) : aivStatus === 'ok' ? (
                    <p className="text-[13px] italic leading-relaxed text-muted-foreground">
                      {withheld.has(verse)
                        ? 'A cached AIV rendering for this verse is stored but withheld: the row failed the repository’s serving check. The source layer below is the stored text; nothing was generated.'
                        : 'No cached AIV rendering is stored for this verse. The source layer below is the stored text; nothing was generated.'}
                    </p>
                  ) : null}
                  {mappingNote ? (
                    <p className="text-[11px] leading-snug text-muted-foreground">{mappingNote}</p>
                  ) : null}
                  {notice ? (
                    <p className="text-[11px] leading-snug text-muted-foreground">{notice}</p>
                  ) : null}
                  <SourceLanguageLine
                    unit={unit}
                    selectedAnchorId={
                      wordMeaning
                        ? wordMeaningAnchorId(wordMeaning.reference, wordMeaning.token.index)
                        : null
                    }
                    popoverId={WORD_MEANING_POPOVER_ID}
                    onSelectToken={(token, reference) => {
                      cancelDismiss()
                      setWordMeaning({ token, reference })
                    }}
                    onDismiss={dismiss}
                    onHoverStart={cancelDismiss}
                    onHoverEnd={scheduleDismiss}
                  />
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {keyWords.length > 0 ? (
        <section aria-labelledby="chapter-key-words" className="rounded-lg border border-border/60 p-5">
          <h2 id="chapter-key-words" className="text-sm font-semibold text-foreground">
            Key words in {bookName} {chapter}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            The chapter&apos;s most frequent numbers in the original-language corpus. Each one opens
            its lexicon entry, which lists the verses where it occurs.
          </p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {keyWords.map((word) => (
              <li key={word.strongs} className="min-w-0">
                <Link
                  href={`/lexicon/${encodeURIComponent(word.strongs)}${
                    word.language === 'aramaic' ? '?language=aramaic' : ''
                  }`}
                  className="group flex flex-wrap items-baseline gap-x-2 gap-y-1 rounded-md px-1 py-0.5 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/45"
                >
                  <span className="font-mono text-xs text-muted-foreground">{word.strongs}</span>
                  {word.form ? (
                    <span className="text-sm text-foreground">{word.form}</span>
                  ) : null}
                  {word.gloss ? (
                    <span className="text-xs text-muted-foreground">{word.gloss}</span>
                  ) : null}
                  <span className="text-[11px] tabular-nums text-muted-foreground/80">
                    {word.tokens}× in {word.verses} {word.verses === 1 ? 'verse' : 'verses'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <nav aria-label="Chapter navigation" className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-5 text-sm">
        {previous ? (
          <Link
            href={`/read/${previous.slug}/${previous.chapter}`}
            className="inline-flex min-h-11 items-center rounded-md border border-border px-3 py-2 text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/45"
            rel="prev"
          >
            ← {previous.label}
          </Link>
        ) : (
          <span aria-hidden="true" />
        )}
        {/*
          A control, not an address. `/word/read?book=…&chapter=…` canonicalises
          to `/word/read`, so rendering it as an `<a href>` gave every one of the
          1,190 chapter pages a second URL for Google to discover and never
          index. A GET form performs the same navigation, works with no
          JavaScript, and emits no crawlable href.
        */}
        <form action={readerHref.split('?')[0]} method="get" className="contents">
          <input type="hidden" name="book" value={bookName} />
          <input type="hidden" name="chapter" value={String(chapter)} />
          <button
            type="submit"
            className="cursor-pointer text-muted-foreground underline-offset-4 hover:underline"
          >
            Open {bookName} {chapter} in the reader
          </button>
        </form>
        {next ? (
          <Link
            href={`/read/${next.slug}/${next.chapter}`}
            className="inline-flex min-h-11 items-center rounded-md border border-border px-3 py-2 text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/45"
            rel="next"
          >
            {next.label} →
          </Link>
        ) : (
          <span aria-hidden="true" />
        )}
      </nav>

      <WordMeaningPopover
        selection={wordMeaning}
        version={version}
        onDismiss={dismiss}
        onHoverRestart={cancelDismiss}
        onHoverEnd={scheduleDismiss}
      />
    </div>
  )
}

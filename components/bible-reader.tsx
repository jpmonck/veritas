'use client'

import {
  useState,
  useEffect,
  useRef,
  useMemo,
  Fragment,
  useCallback,
  memo,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { AlertTriangle, Book, ChevronLeft, ChevronRight, Loader2, RefreshCcw, ShieldCheck, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { ChapterLexicon, scriptFor } from './chapter-lexicon'
import { WordMeaningPopover, type WordMeaningSelection } from './word-meaning-popover'
import { LatinVerseLive } from './latin-hover-live'
import type { LatinHover } from '@/lib/latin/lemmas'
import { wordMeaningAnchorId } from '@/lib/bible/word-meaning-position'
import {
  ReaderPersonalGlosses,
  type ReaderPersonalGlossWord,
} from '@/components/personal-lexicon/reader-personal-glosses'
import { logger } from '@/lib/logger'
import { usePreferredUiLanguage } from '@/hooks/use-preferred-ui-language'
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import { CommentaryPanel } from '@/components/commentary-panel'
import { VerificationLedgerNote, VerificationAnnotationsView } from '@/components/verification-ledger'
import { TranslationQualityReportNote } from '@/components/translation-quality-report'
import { parseVerificationLedger } from '@/lib/verification/ledger'
import type { LedgerAnnotation, VerificationLedger } from '@/lib/verification/types'
import type { TranslationQualityReport } from '@/lib/types/translation-quality'
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { localisedBookName, testamentLabel } from '@/lib/bible/book-names'
import { canonicalBookKey } from '@/lib/bible/verse-text'
import { DEFAULT_BOOK, DEFAULT_CHAPTER, passageFromQuery } from '@/lib/bible/url-passage'
import { expectedVerseCount } from '@/lib/bible/chapter-verse-counts'
import { EditionPicker } from '@/components/edition-picker'
import {
  editionForCode,
  sourceLineVersionFor,
} from '@/lib/bible/versions'
import {
  FALLBACK_EDITION,
  preferredEditionForLocale,
  type EditionSource,
} from '@/lib/bible/edition-for-locale'
import { editionTypography } from '@/lib/bible/edition-typography'
import { parseServedCodes } from './edition-notice'
import {
  formatMessage,
  servedEditionNameLocalised,
  servedEditionNoticeFor,
  vulgatePsalmNotice,
  vulgatePsalmTitleSuffix,
} from '@/lib/bible/edition-copy'
import { vulgatePsalmIsRenumbered, vulgatePsalmPlan } from '@/lib/bible/vulgate-versification'
import { useI18n } from '@/components/i18n-provider'
import {
  editionSelectionProblem,
  type UnservedEditions,
} from '@/lib/bible/edition-availability'
import type { VerseUnit, SourceToken } from '@/lib/bible/verse-unit'
import {
  interlinearSearch,
  parseInterlinearValue,
  readStoredInterlinear,
  resolveInterlinearPreference,
  writeStoredInterlinear,
} from '@/lib/bible/interlinear-preference'

/** `localStorage` can throw on access itself in some privacy modes. */
function browserStorage(): Storage | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/**
 * The measured Vulgate plan for the chapter on screen, or null.
 *
 * Only DRA and VUL carry the Vulgate Psalter. The plan is keyed by the ENGLISH
 * chapter the reader selected, which is the only direction that survives the
 * merge/split psalms: Vulgate 113 alone cannot say whether the reader meant
 * English 114 or 115.
 */
function vulgatePsalmFor(book: string, chapter: number, translation: string) {
  if (translation !== 'DRA' && translation !== 'VUL') return null
  if (canonicalBookKey(book) !== 'psalms') return null
  return vulgatePsalmPlan(chapter, translation === 'VUL' ? 'VUL' : 'DRA')
}

interface WordStudyNote {
  word?: string
  transliteration?: string
  definition?: string
  contextualMeaning?: string
  semanticDomains?: string[]
  significance?: string
  // The verse's own language, supplied by /api/translation/ai. The `word`
  // field is named "original_greek_word" in the prompt but holds Hebrew,
  // Aramaic or Greek, and the string alone cannot tell Aramaic from Hebrew.
  // Older cached payloads have no language, so the renderer leaves them
  // unadorned rather than guessing from the code points.
  language?: 'greek' | 'hebrew' | 'aramaic'
}

interface VerseDisplay {
  verse: number
  text: string
  insights?: string[]
  wordStudies?: WordStudyNote[]
  /**
   * What the verifier actually settled. There is no confidence percentage: a
   * number would imply calibration the project cannot support.
   */
  verification?: VerificationLedger
  /**
   * The reader's own glosses for this verse's original-language words, when the
   * chapter response carried an overlay. Absent for anonymous readers, so their
   * markup is byte-identical to before this feature existed.
   */
  personalWords?: ReaderPersonalGlossWord[]
  /**
   * The Latin lemma card's payload, when the edition being read is Latin and
   * `LATIN_LEMMA_HOVER` served it. The chapter route computes it because the
   * Whitaker index is read from disk; the reader only renders it. Absent with
   * the flag off, so the verse is the same single text node it was.
   */
  latinHover?: LatinHover
}

type QualityStatus = 'idle' | 'loading' | 'ready' | 'error'

interface QualityStateEntry {
  status: QualityStatus
  report?: TranslationQualityReport
  error?: string
  cached?: boolean
}

interface HighlightToken {
  start: number
  end: number
  display: string
  study: WordStudyNote
}

function VerseSkeleton() {
  return (
    <div className="flex gap-3 animate-pulse">
      <div className="w-12 flex-shrink-0">
        <div className="h-4 w-8 rounded bg-gray-200" />
      </div>
      <div className="flex-1 space-y-2">
        <div className="h-3 w-full rounded bg-gray-200" />
        <div className="h-3 w-11/12 rounded bg-gray-200" />
        <div className="h-3 w-9/12 rounded bg-gray-200" />
      </div>
    </div>
  )
}

function KeyCap({ children }: { children: ReactNode }) {
  return (
    <span className="golden-chip font-mono text-[0.65rem] font-semibold uppercase tracking-wide shadow-sm">
      {children}
    </span>
  )
}

function extractCandidateWords(study: WordStudyNote): string[] {
  const sources = [study.definition, study.contextualMeaning, study.significance]
  const terms = new Set<string>()

  sources.forEach((source) => {
    if (!source) return
    const matches = source.match(/[A-Za-z]+/g)
    if (!matches) return
    matches
      .filter((word) => word.length >= 3)
      .forEach((word) => terms.add(word.toLowerCase()))
  })

  return Array.from(terms)
}

function escapeRegExp(input: string) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function computeHighlights(text: string, studies: WordStudyNote[]): HighlightToken[] {
  const lowerText = text.toLowerCase()
  const highlights: HighlightToken[] = []
  const occupied: Array<{ start: number; end: number }> = []

  studies.forEach((study) => {
    const candidates = extractCandidateWords(study)
    for (const candidate of candidates) {
      const pattern = new RegExp(`\\b${escapeRegExp(candidate)}\\b`, 'gi')
      let match: RegExpExecArray | null
      while ((match = pattern.exec(text)) !== null) {
        const start = match.index
        const end = start + match[0].length
        const overlaps = occupied.some((range) => !(end <= range.start || start >= range.end))
        if (!overlaps) {
          const display = text.slice(start, end)
          highlights.push({ start, end, display, study })
          occupied.push({ start, end })
          return
        }
      }
    }
  })

  return highlights.sort((a, b) => a.start - b.start)
}

function renderWordStudies(
  text: string,
  studies?: WordStudyNote[],
  annotations: readonly LedgerAnnotation[] = [],
  t?: (key: string, defaultText?: string) => string,
) {
  if (!studies || studies.length === 0) {
    return text
  }

  const highlights = computeHighlights(text, studies)
  if (highlights.length === 0) {
    return text
  }

  const segments: React.ReactNode[] = []
  let cursor = 0

  highlights.forEach((highlight, idx) => {
    if (cursor < highlight.start) {
      segments.push(<Fragment key={`text-${idx}`}>{text.slice(cursor, highlight.start)}</Fragment>)
    }

    const studyIndex = studies ? studies.indexOf(highlight.study) : -1
    const studyAnnotations =
      t && studyIndex >= 0
        ? annotations.filter((annotation) =>
            annotation.field.startsWith(`wordStudies[${studyIndex}]`),
          )
        : []
    // The API tags the study with the verse's own language. `word` can be
    // Hebrew, Aramaic or Greek despite its "original_greek_word" field name,
    // so the face, direction and BCP-47 tag all come from scriptFor(); the
    // same helper the lexicon uses. An untagged study (an older cached
    // payload) is left as it is rather than guessed from the code points.
    const headword =
      highlight.study.word || highlight.study.transliteration || highlight.display
    // Only the word and the matched verse text are original-language runs;
    // the transliteration fallback is Latin and stays in the body face.
    const headwordIsTransliteration =
      !highlight.study.word && Boolean(highlight.study.transliteration)
    const script =
      !headwordIsTransliteration && highlight.study.language
        ? scriptFor(highlight.study.language)
        : null

    segments.push(
      <Tooltip key={`highlight-${idx}`}>
        <TooltipTrigger asChild>
          <span
            tabIndex={0}
            className="golden-text font-semibold cursor-pointer border-b border-[#e6cc83]/60 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/35 hover:shadow-[0_0_12px_rgba(212,175,55,0.32)] transition-all"
          >
            {highlight.display}
          </span>
        </TooltipTrigger>
        <TooltipContent className="max-w-[calc(100vw-2rem)] space-y-2 md:max-w-md">
          {t && studyAnnotations.length > 0 ? (
            <VerificationAnnotationsView annotations={studyAnnotations} t={t} className="space-y-1" />
          ) : null}
          <div>
            <p
              className={`font-semibold text-accent${script ? ` ${script.className}` : ''}`}
              lang={script?.lang}
              dir={script?.dir ?? (headwordIsTransliteration ? 'ltr' : undefined)}
            >
              {headword}
            </p>
            {highlight.study.transliteration && highlight.study.word && (
              // A transliteration is Latin script and must not inherit the
              // direction of the original-language run above it.
              <p className="text-xs text-muted-foreground" dir="ltr">
                Transliteration: {highlight.study.transliteration}
              </p>
            )}
          </div>
          {highlight.study.definition && (
            // `auto` takes the direction from the field's own first strong
            // character, so the English prose cannot be reordered by a
            // neighbouring RTL run. Same reason as the lexicon glosses.
            <p className="text-sm" dir="auto" lang="en">
              <span className="font-medium">Definition:</span> {highlight.study.definition}
            </p>
          )}
          {highlight.study.contextualMeaning && (
            <p className="text-sm" dir="auto" lang="en">
              <span className="font-medium">Context:</span> {highlight.study.contextualMeaning}
            </p>
          )}
          {highlight.study.semanticDomains && highlight.study.semanticDomains.length > 0 && (
            <p className="text-sm" dir="auto" lang="en">
              <span className="font-medium">Domains:</span> {highlight.study.semanticDomains.join(', ')}
            </p>
          )}
          {highlight.study.significance && (
            <p className="text-sm" dir="auto" lang="en">
              <span className="font-medium">Significance:</span> {highlight.study.significance}
            </p>
          )}
        </TooltipContent>
      </Tooltip>
    )

    cursor = highlight.end
  })

  if (cursor < text.length) {
    segments.push(<Fragment key="text-end">{text.slice(cursor)}</Fragment>)
  }

  return <span className="leading-relaxed text-brand-gold-dark">{segments}</span>
}

function deepMerge(base: any, override: any) {
  if (Array.isArray(base) && Array.isArray(override)) {
    return override.length > 0 ? override : base
  }
  if (base && typeof base === 'object' && override && typeof override === 'object') {
    const result: Record<string, any> = { ...base }
    for (const key of Object.keys(override)) {
      result[key] = deepMerge(base[key], override[key])
    }
    return result
  }
  return override ?? base
}

function extractJsonLike(value: string) {
  const start = value.indexOf('{')
  const end = value.lastIndexOf('}')
  if (start === -1 || end === -1 || end <= start) return null
  const candidate = value.slice(start, end + 1)
  try {
    return JSON.parse(candidate)
  } catch {
    try {
      const normalized = candidate
        .replace(/(['\s])([A-Za-z0-9_]+)['\s]*:/g, '"$2":')
        .replace(/'/g, '"')
      return JSON.parse(normalized)
    } catch {
      return null
    }
  }
}

function attemptParseJson(value: unknown) {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    try {
      return JSON.parse(trimmed)
    } catch {
      const loose = extractJsonLike(trimmed)
      return loose ?? value
    }
  }
  const loose = extractJsonLike(trimmed)
  return loose ?? value
}

function normalizeAiPayload(raw: any) {
  let data = raw

  const parsedOnce = attemptParseJson(data)
  if (parsedOnce && typeof parsedOnce === 'object') {
    data = deepMerge(data, parsedOnce)
  }

  if (typeof data.translation === 'string') {
    const parsedTranslation = attemptParseJson(data.translation)
    if (parsedTranslation && typeof parsedTranslation === 'object') {
      data = deepMerge(data, parsedTranslation)
    }
  }

  if (data.translation && typeof data.translation === 'object') {
    data.translation = data.translation.translation ?? data.translation.text ?? ''
  }

  if (typeof data.insights === 'string') {
    const parsedInsights = attemptParseJson(data.insights)
    if (Array.isArray(parsedInsights)) {
      data.insights = parsedInsights
    }
  }

  if (typeof data.wordStudies === 'string') {
    const parsedStudies = attemptParseJson(data.wordStudies)
    if (Array.isArray(parsedStudies)) {
      data.wordStudies = parsedStudies
    }
  }

  if (Array.isArray(data.wordStudies)) {
    data.wordStudies = data.wordStudies.map((study: any) => {
      if (study && typeof study === 'object') {
        return study
      }
      return { definition: String(study) }
    })
  }

  if (typeof data.text === 'string' && !data.translation) {
    data.translation = data.text
  }

  const verification = parseVerificationLedger(data.verification) ?? undefined

  return {
    translationText: typeof data.translation === 'string' ? data.translation : '',
    insights: Array.isArray(data.insights) ? data.insights : undefined,
    wordStudies: Array.isArray(data.wordStudies) ? data.wordStudies : undefined,
    verification,
  }
}

interface BibleReaderProps {
  translation: string
  /**
   * The raw `?book=` value. `undefined` means the URL names no book, which is
   * a weaker statement than "the reader should be in John": the reader keeps
   * the passage it is showing, so an edition change that rewrites the query
   * string cannot throw the reader back to the default book.
   */
  initialBook?: string
  /** The raw `?chapter=` value; `undefined` when the URL names no chapter. */
  initialChapter?: number
  /**
   * The raw `?interlinear=` value. `null`/absent means "no URL opinion": the
   * reader then consults its stored preference and finally defaults to ON.
   */
  initialInterlinear?: string | null
  /**
   * Hard-gated editions this deployment has no provider key for, computed on
   * the server from the environment. The picker hides them and the reader
   * refuses them before making a request, so a missing key can never be
   * presented as an ordinary, working edition.
   */
  unservedEditions?: UnservedEditions
  /**
   * Where `translation` came from, decided by `resolveReaderEdition` on the
   * server. `'url'` means the reader explicitly asked for this edition and it
   * must never be replaced by a locale default; `'locale'` means the edition is
   * the interface language's own and follows a language change; `'fallback'`
   * is the pre-existing English default, which this feature leaves alone.
   */
  initialEditionSource?: EditionSource
}

const BOOKS = BIBLE_BOOKS

/**
 * The missing verses, in the reader's language.
 *
 * This is a fragment of `edition.notice.incomplete`, so the number list is the
 * only thing this function decides; the sentence around it is localised by the
 * catalogue. The numbers themselves are numerals in every locale this app
 * ships, so no digit translation is involved.
 */
function formatMissingVerses(missing: number[], t: (key: string, fallback?: string) => string): string {
  if (missing.length === 0) return t('reader.missing.some', 'some verses')
  if (missing.length === 1) {
    return formatMessage(t('reader.missing.one', 'verse {verse}'), { verse: missing[0]! })
  }
  const contiguous = missing.every((verse, index) => index === 0 || verse === missing[index - 1]! + 1)
  if (contiguous) {
    return formatMessage(t('reader.missing.range', 'verses {from}–{to}'), {
      from: missing[0]!,
      to: missing[missing.length - 1]!,
    })
  }
  return formatMessage(t('reader.missing.list', 'verses {list}'), { list: missing.join(', ') })
}

/**
 * Why a partial source line is withheld, in the reader's words.
 *
 * The raw coverage reason is a developer's diagnosis; the reader only needs to
 * know that the line is not the verse. The stored word count is shown because
 * it is measured, not inferred, and it tells the reader how much is there.
 */
function sourceIncompleteNote(
  unit: VerseUnit,
  t: (key: string, fallback?: string) => string,
): string {
  // A blocked textual tradition is not an empty verse. Matthew 17:21 has Greek
  // in the Textus Receptus, so saying "no source text is stored" would be
  // false; the text-base notice states exactly what was withheld and why.
  const blocked = unit.source.textBase?.blocked ? unit.source.textBase.notice : null
  if (blocked) return blocked

  const stored = unit.source.coverage.stored
  const withCount = (key: string, fallback: string) =>
    formatMessage(t(key, fallback), { stored })
  switch (unit.source.coverage.reason) {
    case 'empty':
      return t('reader.source.empty', 'No source text is stored for this verse.')
    case 'truncated':
      return withCount(
        'reader.source.truncated',
        'Source text incomplete for this verse: the stored words stop before the verse does ({stored} stored). No running line is shown.',
      )
    case 'gap':
    case 'not-first':
      return withCount(
        'reader.source.gap',
        'Source text incomplete for this verse: the stored positions are not contiguous ({stored} stored). No running line is shown.',
      )
    case 'duplicate':
      return withCount(
        'reader.source.duplicate',
        'Source text incomplete for this verse: two stored words share a position ({stored} stored). No running line is shown.',
      )
    case 'unpositioned':
      return withCount(
        'reader.source.unpositioned',
        'Source text incomplete for this verse: the stored words have no positions ({stored} stored). No running line is shown.',
      )
    default:
      return t(
        'reader.source.incomplete',
        'Source text incomplete for this verse. No running line is shown.',
      )
  }
}

const WORD_MEANING_HOVER_DELAY_MS = 200

/**
 * How long a hover-opened card survives after the pointer leaves its word.
 *
 * The card itself is transparent to the pointer (so it cannot steal the hover
 * that opened it), which means the only way to reach its link is to travel
 * there. This is that travel time: leave the word and the card stays put;
 * reach the link and the reader cancels the dismissal. Short enough that a card
 * never outlives the reader's attention, long enough for a short diagonal.
 */
const WORD_MEANING_HOVER_GRACE_MS = 220

/**
 * One stored source word.
 *
 * It is a button, not a link: selecting a word opens the meaning card anchored
 * to this word, and the card owns the link to the full entry. The native
 * `title` tooltip is gone with it — one word, one meaning surface.
 *
 * Hover waits 200ms before opening, so sweeping across a line does not strobe;
 * focus (keyboard) and click/tap open immediately. `tabIndex` is the roving
 * value supplied by the line, so a verse contributes exactly one tab stop.
 *
 * Hover is tracked with pointer events rather than mouse events so a touch tap
 * cannot schedule a hover dismissal of the card it just opened.
 */
function SourceTokenView({
  token,
  anchorId,
  tabIndex,
  onSelect,
  onDismiss,
  onHoverStart,
  onHoverEnd,
  onKeyDown,
  buttonRef,
}: {
  token: SourceToken
  anchorId: string
  tabIndex: number
  onSelect: () => void
  onDismiss: () => void
  onHoverStart: () => void
  onHoverEnd: () => void
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void
  buttonRef: (node: HTMLButtonElement | null) => void
}) {
  // A token with no classified language is rendered without a script claim
  // rather than borrowing the verse's or defaulting to Hebrew.
  const script = token.language
    ? scriptFor(token.language)
    : { className: '', lang: undefined, dir: 'auto' as const }
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const cancelPendingHover = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current)
      timer.current = null
    }
  }, [])

  useEffect(() => cancelPendingHover, [cancelPendingHover])

  return (
    <button
      ref={buttonRef}
      type="button"
      data-reader-token
      data-word-meaning-anchor={anchorId}
      tabIndex={tabIndex}
      dir={script.dir}
      lang={script.lang}
      onPointerEnter={(event) => {
        // A tap is a click, not a hover; only a pointing device opens on dwell.
        if (event.pointerType === 'touch') return
        onHoverStart()
        cancelPendingHover()
        timer.current = setTimeout(() => {
          timer.current = null
          onSelect()
        }, WORD_MEANING_HOVER_DELAY_MS)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'touch') return
        cancelPendingHover()
        onHoverEnd()
      }}
      onFocus={() => {
        cancelPendingHover()
        onSelect()
      }}
      onBlur={(event) => {
        const next = event.relatedTarget
        if (next instanceof Element && next.closest('[data-reader-token], [data-word-meaning-popover]')) {
          return
        }
        onDismiss()
      }}
      onClick={() => {
        cancelPendingHover()
        onSelect()
      }}
      onKeyDown={onKeyDown}
      className={`rounded-sm px-0.5 ${script.className} text-[0.95rem] leading-snug transition-colors motion-reduce:transition-none hover:bg-muted focus-visible:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/45`}
    >
      {token.form}
    </button>
  )
}

/**
 * The source-language line for one verse.
 *
 * It renders the stored tokens only when the coverage check says they are the
 * whole verse. A gap, a truncation, or a missing position becomes an explicit
 * note instead of a forged running text, and the note never pretends the words
 * that are present are the verse. There is no attempt to align these tokens to
 * English words: the corpus stores no such alignment.
 *
 * Tab order: a Psalm has 176 verses and one interlinear line per verse. Making
 * every token a tab stop would add thousands of stops between the reader and
 * the rest of the page, so each line is one roving stop: the first token is
 * tabbable and Left/Right (respecting the line's direction) move within the
 * verse, Home/End jump to its ends. Tab then leaves the verse for the next
 * one. With the interlinear line off there are no stops at all.
 */
const SourceLanguageLine = memo(function SourceLanguageLine({
  unit,
  onSelectToken,
  onDismiss,
  onHoverStart,
  onHoverEnd,
}: {
  unit?: VerseUnit
  onSelectToken: (token: SourceToken, reference: string) => void
  onDismiss: () => void
  onHoverStart: () => void
  onHoverEnd: () => void
}) {
  const tokens = unit?.source.tokens ?? []
  const [activeIndex, setActiveIndex] = useState(0)
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])
  // Each line is its own component, so it reads the translator directly rather
  // than taking it as a prop that would re-render every verse when the UI
  // language changes.
  const { t } = useI18n()

  useEffect(() => {
    setActiveIndex(0)
  }, [unit?.reference])

  if (!unit) return null

  if (tokens.length === 0 || !unit.source.coverage.complete) {
    return (
      <p className="text-[11px] italic leading-snug text-muted-foreground">
        {sourceIncompleteNote(unit, t)}
      </p>
    )
  }

  // Only a classified language may set the direction. `unknown` takes
  // `dir="auto"` rather than borrowing the Hebrew right-to-left default.
  const rightToLeft =
    unit.source.language === 'hebrew' ||
    unit.source.language === 'aramaic' ||
    unit.source.language === 'mixed'
  const rovingIndex = Math.min(activeIndex, tokens.length - 1)

  const focusToken = (index: number) => {
    const next = Math.max(0, Math.min(tokens.length - 1, index))
    setActiveIndex(next)
    buttonRefs.current[next]?.focus()
  }

  const handleTokenKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let next: number | null = null
    if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = tokens.length - 1
    else if (event.key === 'ArrowRight') next = index + (rightToLeft ? -1 : 1)
    else if (event.key === 'ArrowLeft') next = index + (rightToLeft ? 1 : -1)

    if (next === null) return
    // Stop the reader's chapter navigation from also seeing the arrow key.
    event.preventDefault()
    focusToken(next)
  }

  return (
    <div
      className={`flex flex-wrap items-baseline gap-x-2 gap-y-0.5 ${
        rightToLeft ? 'justify-end' : ''
      }`}
      dir={unit.source.language === 'unknown' ? 'auto' : rightToLeft ? 'rtl' : 'ltr'}
      role="group"
      data-interlinear-tokens
      aria-label={formatMessage(
        t(
          'reader.source.aria',
          'Source text for {reference}. Hover, tap, or focus a word for its lexicon entry.',
        ),
        { reference: unit.reference },
      )}
    >
      {tokens.map((token, index) => (
        <SourceTokenView
          key={`${token.index}-${token.form}`}
          token={token}
          anchorId={wordMeaningAnchorId(unit.reference, token.index)}
          tabIndex={index === rovingIndex ? 0 : -1}
          onSelect={() => {
            setActiveIndex(index)
            onSelectToken(token, unit.reference)
          }}
          onDismiss={onDismiss}
          onHoverStart={onHoverStart}
          onHoverEnd={onHoverEnd}
          onKeyDown={(event) => handleTokenKeyDown(event, index)}
          buttonRef={(node) => {
            buttonRefs.current[index] = node
          }}
        />
      ))}
    </div>
  )
})

export function BibleReader({
  translation: initialTranslation,
  initialBook: urlBook,
  initialChapter: urlChapter,
  initialInterlinear = null,
  unservedEditions = {},
  initialEditionSource = 'fallback',
}: BibleReaderProps) {
  const requestedInitial = (initialTranslation || 'ESV').trim() || 'ESV'
  const [selectedBook, setSelectedBook] = useState(urlBook ?? DEFAULT_BOOK)
  const [selectedChapter, setSelectedChapter] = useState(urlChapter ?? DEFAULT_CHAPTER)
  const [translation, setTranslation] = useState(requestedInitial)
  /**
   * Whether the edition on screen is still the locale's default.
   *
   * An explicit `?translation=` is a choice the reader made and is final: no
   * language change may replace it. Everything else follows the interface
   * language, which is the point of the default.
   */
  const [followsLocale, setFollowsLocale] = useState(initialEditionSource !== 'url')
  const [verses, setVerses] = useState<VerseDisplay[]>([])
  const [loading, setLoading] = useState(false)
  const [chapterNotice, setChapterNotice] = useState<string | null>(null)
  // Vulgate psalm superscriptions that occupy a verse of their own. They are
  // carried by the route because English numbering renames that verse.
  const [superscriptions, setSuperscriptions] = useState<
    Array<{ chapter: number; verse: number; text: string }>
  >([])
  /**
   * The address bar wins.
   *
   * `useState` reads its argument once, so a client navigation to this route
   * (a link, or a history move the router intercepts) hands new search params
   * to a component that is already mounted and nothing would apply them: the
   * reader would keep showing John 3 while the URL said Genesis 1. The rule
   * itself lives in `passageFromQuery`, which returns null when the URL names
   * no passage — an edition change rewrites the query string with only the
   * parameters that were already there, and that must not reset the chapter.
   *
   * This effect runs above the chapter request but cannot double-fetch: the
   * request's dependencies are the selected passage, which this render has not
   * changed yet, so it fires once — on the re-render this state update causes.
   */
  useEffect(() => {
    const requested = passageFromQuery({ book: urlBook, chapter: urlChapter })
    if (!requested) return
    if (requested.book !== null) setSelectedBook(requested.book)
    if (requested.chapter !== null) setSelectedChapter(requested.chapter)
  }, [urlBook, urlChapter])
  // Notices are produced inside async chapter loads, so they read the current
  // translator through a ref. Putting `t` in a dependency array would re-run the
  // chapter request when the reader switches UI language — the request must not
  // depend on the chrome.
  const { t, locale } = useI18n()
  const translateRef = useRef(t)
  useEffect(() => {
    translateRef.current = t
  }, [t])
  /**
   * A refusal to serve the selected edition is derived, never stored.
   *
   * It is a pure function of the requested code and the deployment's
   * environment, so deriving it on every render keeps it in the reader's
   * language when the UI language changes. The *load* error is state, because
   * it comes from a response.
   */
  const selectionProblem = editionSelectionProblem(translation, unservedEditions, t)
  const [loadError, setLoadError] = useState<string | null>(null)
  const error = loadError ?? selectionProblem
  /**
   * The edition this interface language would open with.
   *
   * English answers `null` on purpose: English readers already had a default
   * and this feature does not change it. A mapped edition that this
   * deployment cannot serve (a key was removed, the table changed) also
   * answers `null` rather than a different text.
   */
  const localeDefaultEdition = useMemo(
    () => preferredEditionForLocale(locale, unservedEditions),
    [locale, unservedEditions],
  )
  /**
   * Follow a language change made while the reader is already open.
   *
   * `LanguageSwitcher` refreshes the server page, and that page resolves the
   * new default — but `useState` read its argument once, so the mounted reader
   * would keep the old edition. Applying it here is what makes "the default
   * edition is the interface language" true for a reader who changes language
   * on this page rather than before opening it.
   *
   * It is skipped for an explicit choice. A reader who picked WEB asked for a
   * text; a language change must not take it away.
   */
  useEffect(() => {
    if (!followsLocale) return
    const next = localeDefaultEdition ?? FALLBACK_EDITION
    if (next === translation) return
    setTranslation(next)
    setVerses([])
    setChapterNotice(null)
    setLoadError(null)
  }, [followsLocale, localeDefaultEdition, translation])
  const router = useRouter()
  const pathname = usePathname()
  const edition = editionForCode(translation)
  // The Psalter's dual numbering is a fact about the edition, not a provider
  // response. It is computed from the measured table so the title can show
  // both numbers before the chapter arrives.
  const vulgatePsalm = useMemo(
    () => vulgatePsalmFor(selectedBook, selectedChapter, translation),
    [selectedBook, selectedChapter, translation],
  )
  // The verse line's face, direction and BCP-47 tag. Latin keeps its serif
  // italic (a different language, not a different function); Han text gets the
  // script-specific family so Traditional glyph forms win over Japanese ones.
  const verseTypography = useMemo(() => {
    const base = editionTypography(translation)
    return edition?.language === 'la'
      ? { ...base, className: 'font-serif italic leading-relaxed' }
      : base
  }, [translation, edition?.language])
  // The source line is edition-independent. VUL, AIV, WEB and ESV all read the
  // same critical-text rows with English versification; only KJV opts in to
  // Textus Receptus rows for the verses the critical text omits.
  const sourceLineVersion = sourceLineVersionFor(translation)
  const sourceLineEnabled = Boolean(edition && !edition.unavailable)
  /**
   * Interlinear preference. The URL is explicit, storage is remembered, ON is
   * the pre-control default. `resolved` starts false only when the URL says
   * nothing, so the chapter-unit request cannot start before storage has been
   * consulted — turning the line off therefore costs zero source requests.
   */
  const [interlinearEnabled, setInterlinearEnabled] = useState(() =>
    resolveInterlinearPreference({ param: initialInterlinear }),
  )
  const [interlinearResolved, setInterlinearResolved] = useState(
    () => parseInterlinearValue(initialInterlinear) !== null,
  )
  /** The word whose meaning strip is open, if any. */
  const [wordMeaning, setWordMeaning] = useState<WordMeaningSelection | null>(null)
  /**
   * Source-language lines keyed by English verse number. Loaded once per
   * chapter from `/api/bible/chapter-unit`; an empty map (a failed request, an
   * older deployment, an unsupported book) simply renders no source line and
   * leaves the English reading exactly as it was.
   */
  const [sourceUnits, setSourceUnits] = useState<Record<number, VerseUnit>>({})
  const [aiMode, setAiMode] = useState<'auto' | 'lexicon'>('auto')
  const [qualityMap, setQualityMap] = useState<Record<number, QualityStateEntry>>({})
  const { language: uiLanguage, loading: uiLanguageLoading } = usePreferredUiLanguage()
  const abortControllerRef = useRef<AbortController | null>(null)

  const currentBook = BOOKS.find(b => b.name === selectedBook)
  const chapters = currentBook ? Array.from({ length: currentBook.chapters }, (_, i) => i + 1) : []
  // Display only: `selectedBook` is the canonical identifier that the URL, the
  // chapter APIs and the commentary reference all carry. Only the label a
  // reader sees is localised, so `?book=Genesis` keeps working in every locale.
  const selectedBookLabel = localisedBookName(selectedBook, t)

  const commentaryReference = useMemo(() => {
    if (!verses || verses.length === 0) {
      return null
    }
    const sorted = [...verses].sort((a, b) => a.verse - b.verse)
    const start = sorted[0]?.verse
    const end = sorted[sorted.length - 1]?.verse
    if (!start) {
      return null
    }
    const normalizedBook = selectedBook.trim().replace(/\s+/g, ' ')
    if (end && end !== start) {
      return `${normalizedBook} ${selectedChapter}:${start}-${end}`
    }
    return `${normalizedBook} ${selectedChapter}:${start}`
  }, [verses, selectedBook, selectedChapter])

  useEffect(() => {
    if (interlinearResolved) return
    const stored = readStoredInterlinear(browserStorage())
    setInterlinearEnabled(resolveInterlinearPreference({ param: initialInterlinear, stored }))
    setInterlinearResolved(true)
  }, [initialInterlinear, interlinearResolved])

  // Only AIV's generated text depends on the UI language. Listing the
  // preference unconditionally made this effect run twice on first load: the
  // stored language resolves from `loading: true` to `loading: false`, the
  // second run called `loadChapter()`, and `loadChapter()` aborted the request
  // the first run had just started. Traditional editions were paying a second
  // `POST /api/bible/verse` for a value they never read.
  const aivLanguage = translation === 'AIV' ? uiLanguage : null
  const aivLanguageLoading = translation === 'AIV' ? uiLanguageLoading : false

  useEffect(() => {
    if (translation === 'AIV' && aivLanguageLoading) {
      return
    }
    setVerses([]) // Clear previous verses when changing
    setChapterNotice(null)
    setSuperscriptions([])
    setWordMeaning(null)
    loadChapter()
  }, [
    selectedBook,
    selectedChapter,
    translation,
    aiMode,
    aivLanguage,
    aivLanguageLoading,
  ])

  useEffect(() => {
    setQualityMap({})
  }, [selectedBook, selectedChapter, translation, aiMode])

  /**
   * One request per chapter, never one per verse. The payload carries source
   * tokens only; the English chapter still comes from the reader's existing
   * request. A failure here is not an error state: there is simply no source
   * line, which is the pre-feature rendering.
   *
   * The request is gated on the resolved preference: with the line OFF there
   * is nothing to render, so no bytes are fetched. `ChapterLexicon` has its own
   * `/api/bible/chapter-lexicon` read and does not share this request, so this
   * gate cannot break it.
   */
  useEffect(() => {
    setSourceUnits({})
    if (!selectedBook || !selectedChapter || !sourceLineEnabled || !interlinearResolved || !interlinearEnabled) {
      return
    }

    const controller = new AbortController()
    const params = new URLSearchParams({
      book: selectedBook,
      chapter: String(selectedChapter),
      // Fixed to the source-reading code, not the English edition: switching
      // VUL or AIV on must not renumber or block the original-language line.
      version: sourceLineVersion,
    })

    fetch(`/api/bible/chapter-unit?${params.toString()}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) return null
        const data = await response.json()
        return data?.success && Array.isArray(data.units) ? (data.units as VerseUnit[]) : null
      })
      .then((units) => {
        if (controller.signal.aborted || !units) return
        const byVerse: Record<number, VerseUnit> = {}
        for (const unit of units) {
          const match = unit?.reference?.match(/:(\d+)$/)
          const verseNumber = match ? Number(match[1]) : NaN
          if (Number.isInteger(verseNumber) && verseNumber > 0) {
            byVerse[verseNumber] = unit
          }
        }
        setSourceUnits(byVerse)
      })
      .catch(() => {
        // Progressive enhancement only. The English reading is authoritative.
      })

    return () => controller.abort()
  }, [
    selectedBook,
    selectedChapter,
    sourceLineVersion,
    sourceLineEnabled,
    interlinearEnabled,
    interlinearResolved,
  ])

  /**
   * Change the English edition and put it in the URL.
   *
   * The query string is the persistence layer: a reload, a bookmark and a
   * shared link all keep the choice, and the server-rendered page reads it back
   * through `initialTranslation`. `scroll: false` keeps the reader where it is.
   *
   * This is also what ends the locale default: `?translation=` is an explicit
   * choice from here on, so a later language change must not undo it. The
   * `?version=` alias is dropped so the URL has one spelling of the choice.
   */
  const changeTranslation = useCallback(
    (code: string) => {
      setTranslation(code)
      setFollowsLocale(false)
      setVerses([])
      setChapterNotice(null)
      setLoadError(null)
      if (typeof window === 'undefined') return
      const params = new URLSearchParams(window.location.search)
      params.delete('version')
      params.set('translation', code)
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [pathname, router, unservedEditions],
  )

  /**
   * Turn the source line ON/OFF.
   *
   * Both persistence layers are written on every toggle: `localStorage` for the
   * next bare visit, and `?interlinear=on|off` for this URL and any shared link.
   * Every other parameter is preserved, so `translation=VUL` keeps resolving.
   */
  const toggleInterlinear = useCallback(() => {
    const next = !interlinearEnabled
    setInterlinearEnabled(next)
    setInterlinearResolved(true)
    writeStoredInterlinear(browserStorage(), next)
    if (!next) setWordMeaning(null)
    if (typeof window === 'undefined') return
    router.replace(`${pathname}?${interlinearSearch(window.location.search, next)}`, {
      scroll: false,
    })
  }, [interlinearEnabled, pathname, router])

  /**
   * Select a token for the meaning card. Selecting the same token again keeps
   * the existing object, so re-hovering an open word does not re-render the
   * chapter or refetch the verse.
   */
  const selectSourceToken = useCallback((token: SourceToken, reference: string) => {
    setWordMeaning((previous) => {
      if (
        previous &&
        previous.reference === reference &&
        previous.token.index === token.index &&
        previous.token.form === token.form &&
        previous.token.strongs === token.strongs
      ) {
        return previous
      }
      return { token, reference }
    })
  }, [])

  /**
   * The hover grace timer.
   *
   * A hover-opened card is anchored to its word and transparent to the pointer,
   * so it cannot hold itself open; the only reason to wait before closing is
   * that the link to the full entry has to be reachable. Leaving the word arms
   * this timer, reaching the link cancels it. The timer is also cleared by
   * every other dismissal, so a pending close can never fire into a newer
   * selection.
   */
  const hoverDismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const cancelHoverDismiss = useCallback(() => {
    if (hoverDismissTimer.current !== null) {
      clearTimeout(hoverDismissTimer.current)
      hoverDismissTimer.current = null
    }
  }, [])

  const dismissWordMeaning = useCallback(() => {
    cancelHoverDismiss()
    setWordMeaning(null)
  }, [cancelHoverDismiss])

  const scheduleHoverDismiss = useCallback(() => {
    cancelHoverDismiss()
    hoverDismissTimer.current = setTimeout(() => {
      hoverDismissTimer.current = null
      setWordMeaning(null)
    }, WORD_MEANING_HOVER_GRACE_MS)
  }, [cancelHoverDismiss])

  // A pending close must not outlive the reader.
  useEffect(() => cancelHoverDismiss, [cancelHoverDismiss])

  // Escape dismisses the card. It does not move chapter focus, and the reader's
  // arrow-key chapter navigation is untouched.
  useEffect(() => {
    if (!wordMeaning) return
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setWordMeaning(null)
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [wordMeaning])

  const loadChapter = async () => {
    const requestedEdition = editionForCode(translation)
    if (!requestedEdition || requestedEdition.unavailable) {
      // Never substitute another edition for a code that cannot be served.
      // The error names the code and the reason; the picker stays available.
      abortControllerRef.current?.abort()
      abortControllerRef.current = null
      setLoading(false)
      setVerses([])
      setChapterNotice(null)
      setLoadError(null)
      return
    }

    if (translation === 'AIV' && uiLanguageLoading) {
      setLoading(true)
      return
    }

    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller

    setLoading(true)
    setLoadError(null)
    setVerses([])

    try {
      if (translation === 'AIV') {
        await loadAITranslation(controller)
      } else {
        await loadTraditionalTranslation(controller)
      }
    } catch (err: any) {
      if (abortControllerRef.current !== controller) {
        return
      }
      logger.error('Error loading chapter', err)
      const errorMessage =
        err?.message || translateRef.current('reader.error.loadChapter', 'Failed to load chapter. Please try again.')
      setLoadError(errorMessage)
      console.error('Chapter load error:', err)
    } finally {
      if (abortControllerRef.current === controller) {
        setLoading(false)
      }
    }
  }

  const assessQuality = async (verseData: VerseDisplay, options?: { force?: boolean }) => {
    const verseNumber = verseData.verse
    const previous = qualityMap[verseNumber]
    setQualityMap((prev) => ({
      ...prev,
      [verseNumber]: {
        status: 'loading',
        report: previous?.report,
        cached: previous?.cached,
      },
    }))

    try {
      const normalizedBook = selectedBook.trim().replace(/\s+/g, ' ')
      const passage = `${normalizedBook} ${selectedChapter}:${verseNumber}`
      const inferredSource =
        currentBook?.testament === 'new'
          ? 'greek'
          : (currentBook?.testament === 'old' ? 'hebrew' : 'greek')

      const response = await fetch('/api/translation/quality', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: passage,
          sourceLanguage: inferredSource,
          uiLanguage: uiLanguage || 'en',
          translationStyle: 'theological',
          generationMode: aiMode,
          translation: verseData.text,
          insights: verseData.insights,
          wordStudies: verseData.wordStudies,
          force: options?.force ?? false,
        }),
      })

      const payload = await response.json().catch(() => ({}))

      if (!response.ok || !payload?.success) {
        const message = payload?.error || `Quality assessment failed for ${passage}`
        throw new Error(message)
      }

      setQualityMap((prev) => ({
        ...prev,
        [verseNumber]: {
          status: 'ready',
          report: payload.report as TranslationQualityReport,
          cached: payload.cached ?? false,
        },
      }))
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : translateRef.current('reader.error.quality', 'Unable to run translation quality assessment.')
      logger.error('Quality assessment error', err)
      setQualityMap((prev) => ({
        ...prev,
        [verseNumber]: {
          status: 'error',
          error: message,
        },
      }))
    }
  }

  const renderQualityWidget = (verseData: VerseDisplay) => {
    if (translation !== 'AIV') {
      return null
    }

    const entry = qualityMap[verseData.verse]

    if (!entry || entry.status === 'idle') {
      return (
        <button
          onClick={() => assessQuality(verseData)}
          className="text-xs text-purple-700 hover:underline focus:outline-none"
        >
          {t('reader.quality.assess', 'Assess translation quality')}
        </button>
      )
    }

    if (entry.status === 'loading') {
      return (
        <div className="flex items-center gap-2 text-xs text-purple-800">
          <Loader2 className="h-3 w-3 animate-spin" />
          <span>{t('reader.quality.evaluating', 'Evaluating translation quality…')}</span>
        </div>
      )
    }

    if (entry.status === 'error') {
      return (
        <div className="flex flex-wrap items-center gap-2 text-xs text-red-700">
          <span className="inline-flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" />
            {entry.error || t('reader.quality.failed', 'Quality assessment failed.')}
          </span>
          <button
            onClick={() => assessQuality(verseData, { force: true })}
            className="text-xs font-semibold text-red-700 hover:underline"
          >
            {t('reader.quality.retry', 'Retry')}
          </button>
        </div>
      )
    }

    if (entry.status === 'ready' && entry.report) {
      const report = entry.report

      return (
        <div className="rounded-lg border border-purple-200 bg-purple-50/80 p-3 shadow-inner">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-purple-900">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{t('reader.quality.title', 'Translation quality')}</span>
              {entry.cached && (
                <span className="text-xs font-medium text-purple-600">
                  {t('reader.quality.cached', 'cached')}
                </span>
              )}
            </div>
            <button
              onClick={() => assessQuality(verseData, { force: true })}
              className="inline-flex items-center gap-1 text-xs font-medium text-purple-700 hover:underline focus:outline-none"
            >
              <RefreshCcw className="h-3 w-3" aria-hidden="true" />
              {t('reader.quality.rerun', 'Re-run')}
            </button>
          </div>
          {/* No score is rendered here: there is no oracle for translation
              fidelity. The note reports computed signals with their limits and
              labels the model prose as opinion. */}
          <TranslationQualityReportNote report={report} />
        </div>
      )
    }

    return null
  }

  const loadAITranslation = async (controller: AbortController) => {
    if (controller.signal.aborted) return
    setChapterNotice(null)

    const loadedVerses: VerseDisplay[] = []
    const batchSize = 2 // Smaller batches for better UX
    let consecutiveErrors = 0
    const maxConsecutiveErrors = 3
    // Stop at the English canon's last verse instead of probing one past it.
    // The old `verse <= 200` loop always requested a non-existent verse at the
    // end of every chapter (e.g. Jonah 2:11 in a 10-verse chapter).
    const expectedVerses = expectedVerseCount(canonicalBookKey(selectedBook), selectedChapter, 'WEB')
    const lastVerse = expectedVerses ?? 200

    for (let verse = 1; verse <= lastVerse; verse++) {
      if (controller.signal.aborted) {
        break
      }

      const requestController = new AbortController()
      const timeoutId = setTimeout(() => requestController.abort(), 30000)
      const abortHandler = () => requestController.abort()
      controller.signal.addEventListener('abort', abortHandler, { once: false })

      try {
        // Normalize book name for API (remove extra spaces, handle capitalization)
        const normalizedBook = selectedBook.trim().replace(/\s+/g, ' ')
        const passage = `${normalizedBook} ${selectedChapter}:${verse}`

        const response = await fetch('/api/translation/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            passage,
            sourceLanguage: currentBook?.testament === 'new' ? 'greek' : 'hebrew',
            translationStyle: 'theological',
            mode: aiMode,
            context: {
              uiLanguage,
            },
          }),
          signal: requestController.signal,
        })

        if (controller.signal.aborted) {
          break
        }

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))

          if (response.status === 404) {
            const errorMessage = typeof errorData.message === 'string' ? errorData.message : ''
            const endOfChapter = /only has \d+ verses|does not exist/i.test(errorMessage)
            if (
              loadedVerses.length > 0 &&
              abortControllerRef.current === controller &&
              !endOfChapter
            ) {
              // A 404 at verse 1 is reported by the empty-chapter error below.
              // A 404 after some verses loaded means original-language data is
              // missing mid-chapter; say so instead of presenting a short
              // chapter as the whole chapter.
              setChapterNotice(
                formatMessage(
                  translateRef.current(
                    'reader.error.aivIncomplete',
                    'This AIV chapter is incomplete: verse {verse} could not be loaded ({reason}). The verses shown are genuine; missing text has not been invented.',
                  ),
                  {
                    verse,
                    reason: errorMessage || errorData.error || 'text unavailable',
                  },
                ),
              )
            }
            if (loadedVerses.length === 0 && abortControllerRef.current === controller) {
              console.warn(`No verses found for ${passage}`)
            }
            break
          }

          console.warn(`API error for verse ${verse}:`, response.status, errorData.error || errorData.message || 'Unknown error')

          consecutiveErrors++
          if (consecutiveErrors >= maxConsecutiveErrors) {
            console.error(`Too many consecutive errors, stopping at verse ${verse}`)
            break
          }
          continue
        }

        const data = await response.json()

        if (controller.signal.aborted) {
          break
        }

        const normalizedPayload = normalizeAiPayload(data)
        const verseRecord: VerseDisplay = {
          verse,
          text: normalizedPayload.translationText || data.translation || data.text || '',
          insights: normalizedPayload.insights,
          wordStudies: normalizedPayload.wordStudies,
          verification: normalizedPayload.verification,
        }

        if (data.success && normalizedPayload.translationText) {
          loadedVerses.push(verseRecord)
          consecutiveErrors = 0
          if (abortControllerRef.current === controller) {
            setVerses([...loadedVerses])
          }
        } else if (data.error || (!data.success && !normalizedPayload.translationText)) {
          const errorMsg = data.error || data.message || 'Unknown error'

          if (loadedVerses.length > 0 && errorMsg.includes('original language')) {
            continue
          }

          if (loadedVerses.length === 0 || !errorMsg.includes('original language')) {
            console.warn(`API returned error for verse ${verse}:`, errorMsg)
          }

          consecutiveErrors++
          if (consecutiveErrors >= maxConsecutiveErrors) {
            if (loadedVerses.length > 0) {
              break
            } else {
              console.error(`Failed to load any verses`)
              break
            }
          }
        } else if (normalizedPayload.translationText) {
          loadedVerses.push(verseRecord)
          consecutiveErrors = 0
          if (abortControllerRef.current === controller) {
            setVerses([...loadedVerses])
          }
        } else {
          break
        }

        if (verse % batchSize === 0 && verse < lastVerse) {
          await new Promise(resolve => setTimeout(resolve, 300))
        }
      } catch (error: any) {
        if (controller.signal.aborted || error.name === 'AbortError') {
          break
        }

        if (abortControllerRef.current === controller && error.name !== 'AbortError' && loadedVerses.length === 0) {
          console.error(`Error loading verse ${verse}:`, error)
          logger.error(`Error loading verse ${verse}`, error)
        }

        consecutiveErrors++

        if (loadedVerses.length > 0 && consecutiveErrors >= maxConsecutiveErrors) {
          break
        }

        if (verse === 1 && (error.name === 'AbortError' || error.name === 'TypeError')) {
          throw new Error(
            formatMessage(
              translateRef.current(
                'reader.error.aiTranslation',
                'Failed to load AI translation: {message}',
              ),
              { message: error.message },
            ),
          )
        }
      } finally {
        clearTimeout(timeoutId)
        controller.signal.removeEventListener('abort', abortHandler)
      }
    }

    if (abortControllerRef.current !== controller || controller.signal.aborted) {
      return
    }

    if (loadedVerses.length === 0) {
      throw new Error(
        formatMessage(
          translateRef.current(
            'reader.error.noVerses',
            'No verses could be loaded for {reference}. The original-language text may be unavailable for this passage, the translation service may be temporarily unavailable, or the reference may be invalid. Try another passage or use a traditional translation.',
          ),
          { reference: `${selectedBook} ${selectedChapter}` },
        ),
      )
    }

    setVerses(loadedVerses)
  }

  const loadTraditionalTranslation = async (controller: AbortController) => {
    if (controller.signal.aborted) return
    setChapterNotice(null)

    const requestController = new AbortController()
    const timeoutId = setTimeout(() => requestController.abort(), 30000)
    const abortHandler = () => requestController.abort()
    controller.signal.addEventListener('abort', abortHandler, { once: false })

    try {
      const reference = `${selectedBook} ${selectedChapter}`

      const response = await fetch('/api/bible/verse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference,
          version: translation,
        }),
        signal: requestController.signal,
      })

      if (controller.signal.aborted) return

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        const errorMsg =
          errorData.error ||
          errorData.message ||
          formatMessage(
            translateRef.current('reader.error.loadEdition', 'Failed to load {code} translation'),
            { code: translation },
          )
        console.error('API Error:', response.status, errorMsg)
        throw new Error(errorMsg)
      }

      const data = await response.json()

      if (controller.signal.aborted) return

      if (data.success && data.verses && Array.isArray(data.verses)) {
        if (abortControllerRef.current === controller) {
          // The chapter route attaches these only when the request had a signed
          // in viewer whose personal lexicon answered at least one word. With no
          // overlay the map stays empty and every verse keeps its old shape.
          const personalByVerse = new Map<number, ReaderPersonalGlossWord[]>(
            (Array.isArray(data.personalGlosses?.verses) ? data.personalGlosses.verses : [])
              .filter(
                (entry: any) =>
                  Number.isInteger(entry?.verse) &&
                  Array.isArray(entry?.words) &&
                  entry.words.length > 0,
              )
              .map((entry: any) => [
                entry.verse as number,
                entry.words as ReaderPersonalGlossWord[],
              ]),
          )
          setVerses(
            data.verses
              .sort((a: any, b: any) => a.verse - b.verse)
              .map((entry: any) => ({
                verse: entry.verse,
                text: entry.text,
                ...(personalByVerse.has(entry.verse)
                  ? { personalWords: personalByVerse.get(entry.verse) }
                  : {}),
                // The Vulgate chapter carries the lemma card's payload only
                // when the flag is on server-side. Guarding the shape here
                // keeps a malformed response from breaking the verse.
                ...(entry.latinHover && Array.isArray(entry.latinHover.segments)
                  ? { latinHover: entry.latinHover as LatinHover }
                  : {}),
              }))
          )
          // A Vulgate psalm can carry its superscription in a verse of its
          // own (DRA Psalm 9:1 is "Unto the end, for the hidden things of the
          // Son"). Under English numbering that verse is not verse 1, so the
          // route hands the title over separately; dropping it would silently
          // lose text the edition prints.
          setSuperscriptions(Array.isArray(data.titles) ? data.titles : [])
          // The numbering disclosure is a fact about the edition, so it is
          // shown whether or not the provider served every verse. It goes
          // first: a reader should learn that "Psalms 23" is Vulgate 22 before
          // reading a word of the text.
          const numberingPlan = vulgatePsalmFor(selectedBook, selectedChapter, translation)
          const numberingNotice = numberingPlan
            ? vulgatePsalmNotice(numberingPlan, selectedBook, translateRef.current)
            : null
          const withNumbering = (notice: string | null) =>
            [numberingNotice, notice].filter(Boolean).join(' ') || null

          // The API distinguishes a complete chapter from one where a verse
          // could not be loaded. Never present a short chapter as complete.
          if (data.complete === false) {
            const missing = Array.isArray(data.missing) ? data.missing : []
            setChapterNotice(
              withNumbering(
                formatMessage(
                  translateRef.current(
                    'edition.notice.incomplete',
                    'This chapter is incomplete: {missing} could not be loaded from {served}. The verses shown are genuine; missing text has not been invented.',
                  ),
                  {
                    missing: formatMissingVerses(missing, translateRef.current),
                    served:
                      servedEditionNameLocalised(
                        parseServedCodes(data.version),
                        translateRef.current,
                      ) || translation,
                  },
                ),
              ),
            )
          } else {
            // A complete chapter can still contain a different translation:
            // when ESV/NASB/KJV/CSB fails, the provider chain serves WEB.
            // Naming the served edition keeps the selector's label honest.
            // `servedEditionNotice` returns null when the requested edition was
            // served, which clears any notice left by a previous chapter.
            setChapterNotice(
              withNumbering(
                servedEditionNoticeFor(
                  data.version,
                  translation,
                  'chapter',
                  translateRef.current,
                ),
              ),
            )
          }
        }
      } else if (data.success && data.verse) {
        if (abortControllerRef.current === controller) {
          setVerses([{ verse: 1, text: data.verse.text }])
          // The single-verse branch carries its provenance on `verse.version`
          // (e.g. `CSB*`). Discarding it would show WEB text under a CSB label
          // with none of the disclosure the chapter path gives.
          setChapterNotice(
            servedEditionNoticeFor(data.verse.version, translation, 'verse', translateRef.current)
          )
        }
      } else {
        throw new Error(`No verses found in response: ${JSON.stringify(data).substring(0, 200)}`)
      }
    } catch (error: any) {
      if (controller.signal.aborted || error.name === 'AbortError') {
        return
      }
      console.error('Error loading traditional translation', error)
      logger.error('Error loading traditional translation', error)
      throw error
    } finally {
      clearTimeout(timeoutId)
      controller.signal.removeEventListener('abort', abortHandler)
    }
  }

  const nextChapter = useCallback(() => {
    if (selectedChapter < (currentBook?.chapters ?? selectedChapter)) {
      setSelectedChapter((chapter) => chapter + 1)
      setVerses([])
    } else {
      const currentIndex = BOOKS.findIndex(b => b.name === selectedBook)
      if (currentIndex < BOOKS.length - 1) {
        setSelectedBook(BOOKS[currentIndex + 1].name)
        setSelectedChapter(1)
        setVerses([])
      }
    }
  }, [currentBook?.chapters, selectedBook, selectedChapter])

  const prevChapter = useCallback(() => {
    if (selectedChapter > 1) {
      setSelectedChapter((chapter) => chapter - 1)
      setVerses([])
    } else {
      const currentIndex = BOOKS.findIndex(b => b.name === selectedBook)
      if (currentIndex > 0) {
        const prevBook = BOOKS[currentIndex - 1]
        setSelectedBook(prevBook.name)
        setSelectedChapter(prevBook.chapters)
        setVerses([])
      }
    }
  }, [selectedBook, selectedChapter])

  const oldTestamentBooks = BOOKS.filter(b => b.testament === 'old')
  const newTestamentBooks = BOOKS.filter(b => b.testament === 'new')

  useEffect(() => {
    const handleKeyboardNavigation = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      // A token consumed the arrow key for roving focus (it calls
      // preventDefault), and chapter navigation must not fight that.
      if (event.defaultPrevented) {
        return
      }

      const target = event.target as HTMLElement | null
      if (target) {
        const tagName = target.tagName.toLowerCase()
        if (target.isContentEditable || ['input', 'textarea', 'select'].includes(tagName)) {
          return
        }
        if (target instanceof Element && target.closest('[data-interlinear-tokens]')) {
          return
        }
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        prevChapter()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        nextChapter()
      }
    }

    window.addEventListener('keydown', handleKeyboardNavigation)
    return () => {
      window.removeEventListener('keydown', handleKeyboardNavigation)
    }
  }, [nextChapter, prevChapter])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Sidebar - Book & Chapter Selector */}
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Book className="h-5 w-5" />
            {t('reader.nav.title', 'Navigation')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Translation Selector — driven by the one edition table. */}
            <EditionPicker
              value={translation}
              onChange={changeTranslation}
              unserved={unservedEditions}
              localeDefault={followsLocale ? localeDefaultEdition : null}
            />

            {/* Book Selector. The option VALUE is the canonical Latin name and
                must stay that way: it is what `?book=` carries and what every
                chapter request receives. Only the visible label is localised. */}
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">
                {t('reader.book.label', 'Book')}
              </label>
              <select
                value={selectedBook}
                onChange={(e) => {
                  setSelectedBook(e.target.value)
                  setSelectedChapter(1)
                  setVerses([])
                }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-burgundy focus:border-transparent"
              >
                <optgroup label={testamentLabel('old', t)}>
                  {oldTestamentBooks.map(book => (
                    <option key={book.name} value={book.name}>
                      {localisedBookName(book.name, t)}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={testamentLabel('new', t)}>
                  {newTestamentBooks.map(book => (
                    <option key={book.name} value={book.name}>
                      {localisedBookName(book.name, t)}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Chapter Selector */}
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">
                {t('reader.chapter.label', 'Chapter')}
              </label>
              <div className="grid grid-cols-5 gap-2">
                {chapters.map(chapter => (
                  <button
                    key={chapter}
                    onClick={() => {
                      setSelectedChapter(chapter)
                      setVerses([])
                    }}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      selectedChapter === chapter
                        ? 'bg-accent text-accent-foreground font-semibold shadow-md ring-2 ring-accent/50'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-800'
                    }`}
                  >
                    {chapter}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Reader */}
      <Card className="lg:col-span-3">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-serif">
              {selectedBookLabel} {selectedChapter}
              {vulgatePsalm && vulgatePsalmIsRenumbered(vulgatePsalm.englishChapter) && (
                <span className="ml-2 align-middle text-base font-normal text-gray-600">
                  {vulgatePsalmTitleSuffix(vulgatePsalm, t)}
                </span>
              )}
              {translation === 'AIV' && (
                <span className="ml-3 bg-purple-100 text-purple-800 px-2 py-1 rounded text-sm">
                  {t('reader.aiv.badge', 'AIV - Artificial Intelligence Version')}{' '}
                  <span className="italic text-purple-700">
                    {t('reader.aiv.badge.note', 'machine-generated · not a published edition')}
                  </span>
                </span>
              )}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={prevChapter}
                disabled={selectedChapter === 1 && BOOKS.findIndex(b => b.name === selectedBook) === 0}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={nextChapter}
                disabled={selectedChapter === currentBook?.chapters && BOOKS.findIndex(b => b.name === selectedBook) === BOOKS.length - 1}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          {translation === 'AIV' && (
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1 block">
                  {t('reader.aiv.mode.label', 'AIV mode')}
                </label>
                <select
                  value={aiMode}
                  onChange={(event) => setAiMode(event.target.value as 'auto' | 'lexicon')}
                  className="w-full sm:w-72 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-400 focus:border-transparent text-sm"
                >
                  <option value="auto">
                    {t('reader.aiv.mode.auto', 'Auto (Occurrences + Lexicon)')}
                  </option>
                  <option value="lexicon">
                    {t('reader.aiv.mode.lexicon', 'Lexicon-Only (Instant)')}
                  </option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  {aiMode === 'lexicon'
                    ? t(
                        'reader.aiv.mode.help.lexicon',
                        'Uses the curated Greek lexicon even if occurrences are still loading.',
                      )
                    : t(
                        'reader.aiv.mode.help.auto',
                        'Prefers enriched occurrences when available, then falls back to the lexicon.',
                      )}
                </p>
              </div>
              <div className="glass-gold rounded-lg p-3 shadow-lg">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#7a5618]">
                  <Sparkles className="h-4 w-4 text-[#f8e6a6]" />
                  {t('reader.aiv.highlights', 'Lexical highlights')}
                </div>
                <p className="mt-1 text-xs text-[#7a5618]">
                  {formatMessage(
                    t(
                      'reader.aiv.highlights.help',
                      'Gold underlined words carry lexical notes. Focus a highlight with {tab}, then press {enter} or {space} to open the tooltip.',
                    ),
                    { tab: 'Tab', enter: 'Enter', space: 'Space' },
                  )}
                </p>
                <div className="mt-2 flex flex-wrap gap-3 text-[0.7rem] text-[#d4af37]">
                  <span className="flex items-center gap-1">
                    <KeyCap>←</KeyCap>
                    <KeyCap>→</KeyCap>
                    <span className="text-[#7a5618]">
                      {t('reader.aiv.keys.chapters', 'Navigate chapters')}
                    </span>
                  </span>
                  <span className="flex items-center gap-1">
                    <KeyCap>Shift</KeyCap>
                    <KeyCap>Tab</KeyCap>
                    <span className="text-[#7a5618]">
                      {t('reader.aiv.keys.cycle', 'Cycle highlights backward')}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {loading && verses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-burgundy mb-4" />
              <p className="text-gray-600">
                {translation === 'AIV' 
                  ? t('reader.loading.aiv', 'Generating AI translation from source...')
                  : t('reader.loading.chapter', 'Loading chapter...')}
              </p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800">{error}</p>
            </div>
          ) : (
            <div>
              {chapterNotice && (
                <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{chapterNotice}</p>
                </div>
              )}
              {superscriptions.map((title) => (
                <p
                  key={`${title.chapter}:${title.verse}`}
                  data-testid="superscription"
                  className="mb-3 text-sm italic text-muted-foreground"
                >
                  {title.text}
                </p>
              ))}
              {/* The control is always available, so the line can be turned on
                  before the source request has finished. Turning it off stops
                  the request as well as the rendering. */}
              <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-border/60 pb-2">
                <Switch
                  id="interlinear-toggle"
                  checked={interlinearEnabled}
                  onCheckedChange={toggleInterlinear}
                  aria-label={t('reader.interlinear.aria', 'Show interlinear source line')}
                />
                <label htmlFor="interlinear-toggle" className="text-xs font-medium text-foreground">
                  {t('reader.interlinear.label', 'Interlinear source line')}
                </label>
                <span className="text-[11px] leading-snug text-muted-foreground">
                  {interlinearEnabled
                    ? t(
                        'reader.interlinear.hint.on',
                        'Hover, tap, or focus a source word to read its stored lexicon entry.',
                      )
                    : t('reader.interlinear.hint.off', 'Off. The reading is unchanged.')}
                </span>
              </div>
              {/* One caption for the whole chapter. The source lines are
                  aligned to their verse, not to individual English words; the
                  corpus stores no word alignment, so nothing may imply one. */}
              {interlinearEnabled && Object.keys(sourceUnits).length > 0 && (
                <p className="mb-3 text-[11px] leading-relaxed text-muted-foreground">
                  {t(
                    'reader.interlinear.caption',
                    'Source-language lines show the stored Greek, Hebrew or Aramaic for each verse. They are aligned to the verse, not word-by-word to the English.',
                  )}
                </p>
              )}
              {/* The verse viewport. It is the clip the meaning card must stay
                  inside: a token scrolled out of this box takes its card with
                  it. The extra 100px is the space the docked strip used to
                  reserve below (5.5rem of card plus its 0.75rem gap), now
                  returned to the verse column because the card floats. */}
              <ScrollArea data-reader-verse-viewport className="h-[700px] pr-4">
                <TooltipProvider delayDuration={150}>
                <div className="space-y-4">
                  {verses.map((verseData, index) => {
                    const hasInsights = verseData.insights && verseData.insights.length > 0
                    const verseNumber = (
                      <span
                        className="font-semibold text-burgundy text-sm min-w-[3rem] inline-flex items-center justify-end"
                      >
                        {verseData.verse}
                      </span>
                    )

                    const tooltipContent = (
                      <div className="max-w-md space-y-2">
                        {hasInsights && (
                          <div className="flex items-center justify-between">
                            <p className="font-semibold text-accent">
                              {t('reader.insights.title', 'Insights')}
                            </p>
                          </div>
                        )}
                        {hasInsights ? (
                          <ul className="list-disc pl-4 space-y-1">
                            {verseData.insights!.map((insight, idx) => {
                              const insightAnnotations = (verseData.verification?.annotations ?? []).filter(
                                (annotation) => annotation.field === `insights[${idx}]`,
                              )
                              return (
                                <li key={idx} className="text-sm text-muted-foreground">
                                  {insight}
                                  {insightAnnotations.length > 0 ? (
                                    <VerificationAnnotationsView
                                      annotations={insightAnnotations}
                                      t={t}
                                      className="mt-1 list-none space-y-1 pl-0"
                                    />
                                  ) : null}
                                </li>
                              )
                            })}
                          </ul>
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            {t(
                              'reader.insights.none',
                              'No additional insights provided for this verse.',
                            )}
                          </p>
                        )}
                      </div>
                    )

                    return (
                      <div key={index} className="flex gap-3">
                        {hasInsights ? (
                          <Tooltip>
                            <TooltipTrigger asChild>{verseNumber}</TooltipTrigger>
                            <TooltipContent>{tooltipContent}</TooltipContent>
                          </Tooltip>
                        ) : (
                          verseNumber
                        )}

                        <div className="flex-1 space-y-2">
                          {/* The stored source line sits above the English,
                              never interleaved with it: alignment is at the
                              verse level and the caption says so once. */}
                          {interlinearEnabled && (
                            <SourceLanguageLine
                              unit={sourceUnits[verseData.verse]}
                              onSelectToken={selectSourceToken}
                              onDismiss={dismissWordMeaning}
                              onHoverStart={cancelHoverDismiss}
                              onHoverEnd={scheduleHoverDismiss}
                            />
                          )}
                          {/* The verse line is the translation's language and
                              typeface, not the page's: VUL is Latin and must
                              not be announced with an English voice, and its
                              serif italic separates it from the English
                              editions without implying a different function. */}
                          <div
                            lang={verseTypography.lang}
                            dir={verseTypography.dir}
                            className={verseTypography.className}
                          >
                            {/* A Latin edition gets the same lemma card as the
                                translate page, from the payload the chapter
                                route attached. With the flag off the route adds
                                no field and this is the plain verse text it
                                always was. */}
                            {verseData.latinHover ? (
                              <LatinVerseLive hover={verseData.latinHover} t={t} />
                            ) : (
                              renderWordStudies(
                                verseData.text,
                                verseData.wordStudies,
                                verseData.verification?.annotations,
                                t,
                              )
                            )}
                          </div>
                          {/* Only the signed-in reader's own glosses arrive
                              here; anonymous chapters render nothing extra. */}
                          <ReaderPersonalGlosses words={verseData.personalWords} />
                          {translation === 'AIV' && (
                            <VerificationLedgerNote ledger={verseData.verification} />
                          )}
                          {renderQualityWidget(verseData)}
                        </div>
                      </div>
                    )
                  })}
                </div>
                </TooltipProvider>
              </ScrollArea>
              {/* The meaning card is portalled to the document and positioned
                  from the hovered token's rect, so it can sit beside the word
                  the reader is looking at without reserving any layout space
                  here (the verse viewport above reclaimed it) and without
                  pushing the page around when it opens. Rendered only while
                  the source line is on: with it off there is nothing to anchor
                  to and no card. */}
              {interlinearEnabled && (
                <WordMeaningPopover
                  selection={wordMeaning}
                  version={sourceLineVersion}
                  onDismiss={dismissWordMeaning}
                  onHoverRestart={cancelHoverDismiss}
                  onHoverEnd={scheduleHoverDismiss}
                />
              )}
              {/* Attribution travels with the text that was actually served.
                  For NASB/CSB that is the WEB stand-in, so the footer credits
                  WEB and says the requested edition's text is not served. */}
              {verses.length > 0 && edition && (
                <div className="mt-4 space-y-1 border-t border-border/60 pt-3 text-[11px] leading-relaxed text-muted-foreground">
                  {!edition.served && (
                    <p>
                      {formatMessage(
                        t(
                          'reader.attribution.notServed',
                          '{code} text is not served by this app; the verses above are the edition named below.',
                        ),
                        { code: edition.code },
                      )}
                    </p>
                  )}
                  {/* The attribution itself is a licence statement in English
                      and stays that way; only the reader's own sentence above
                      is localised. */}
                  <p lang="en" dir="ltr">
                    {edition.attribution}
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {loading && translation === 'AIV' && verses.length === 0 && (
        <div className="lg:col-span-3 space-y-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <VerseSkeleton key={`verse-skeleton-${index}`} />
          ))}
        </div>
      )}

      <div className="lg:col-span-4">
        <CommentaryPanel
          reference={commentaryReference}
          scope={verses.length > 1 ? 'pericope' : 'verse'}
          disabled={loading || !commentaryReference}
        />
      </div>

      <div className="lg:col-span-4">
        <ChapterLexicon
          book={selectedBook}
          chapter={selectedChapter}
          english={verses.map((verse) => ({ verse: verse.verse, text: verse.text }))}
        />
      </div>
    </div>
  )
}


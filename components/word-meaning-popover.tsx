'use client'

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { Info } from 'lucide-react'
import type { SourceToken, VerseUnit } from '@/lib/bible/verse-unit'
import {
  tokenHasStableWordStudyIdentity,
  tokenWordStudyIdentity,
} from '@/lib/bible/word-study-token'
import type { WordStudyEntry } from '@/lib/word-study/entry'
import { useAuth } from '@/contexts/auth-context'
import { fetchWordStudyEntry } from '@/components/word-study/api'
import { WordStudyStarButton } from '@/components/word-study/word-study-star-button'
import {
  WORD_MEANING_FUSED_NO_ENTRY,
  WORD_MEANING_NO_GLOSS,
  WORD_MEANING_NO_STRONGS,
  matchSourceToken,
  morphemeNotice,
  wordMeaningReading,
} from '@/lib/bible/word-meaning'
import {
  WORD_MEANING_MARGIN_PX,
  anchorOutOfView,
  placeWordMeaning,
  wordMeaningAnchorId,
  type PopoverPlacement,
} from '@/lib/bible/word-meaning-position'
import { scriptFor } from './chapter-lexicon'
import { naturalCardHeight } from './word-meaning-measure'
import { formatMessage } from '@/lib/bible/edition-copy'
import { useI18n } from '@/components/i18n-provider'
import { localisedBookName, type BookNameTranslate } from '@/lib/bible/book-names'

/**
 * One token the reader has selected, and the verse it belongs to.
 *
 * The reference is the display reference (`Genesis 1:1`), which is what the
 * single-verse route expects; it resolves its own stored coordinate, so an
 * English-versification verse still reads the right source row.
 */
export interface WordMeaningSelection {
  token: SourceToken
  reference: string
}

interface VerseUnitState {
  /** The reference the state describes, so a stale verse is never shown. */
  reference: string | null
  status: 'idle' | 'loading' | 'ready' | 'error'
  unit: VerseUnit | null
}

/**
 * The reference as the reader should read it.
 *
 * The `reference` the popover is given is the API's key — canonical Latin book
 * name plus chapter and verse — and it also names the DOM anchor the card is
 * positioned against. Only this copy is localised: `Genesis 1:1` becomes
 * 創世記 1:1 for a `zh-Hant` reader, while every request and anchor keeps the
 * Latin form.
 */
function displayReference(reference: string, t: BookNameTranslate): string {
  const match = /^(.*\S)\s+(\d+):(\d+)$/.exec(reference)
  if (!match) return reference
  return `${localisedBookName(match[1], t)} ${match[2]}:${match[3]}`
}

const IDLE: VerseUnitState = { reference: null, status: 'idle', unit: null }

/**
 * The one meaning card a page can have open. Token triggers name it with
 * `aria-controls` while they are expanded; keeping the id stable is what makes
 * that reference resolve.
 */
export const WORD_MEANING_POPOVER_ID = 'word-meaning-card'

/** The scroll container whose edges the anchor must stay inside. */
const VERSE_VIEWPORT_SELECTOR = '[data-reader-verse-viewport]'

/**
 * Lazily read one verse's full source record.
 *
 * The chapter payload is deliberately small: it truncates every gloss to six
 * words and drops lemma and transliteration. This read uses the existing
 * `/api/bible/verse-unit` route (the same `VerseUnit` contract, one request per
 * verse) to recover the lemma, the transliteration and — for a fused Hebrew
 * form — its stored components. It deliberately does not replace the chapter's
 * head gloss with the raw `definition`, which carries the lexicon's apparatus.
 * It is also not the `/api/lexicon/[strongs]` route because that route also
 * hydrates a word's occurrence index (potentially thousands of per-verse refs),
 * which is the wrong payload for a hover. Full entries stay one click away on
 * `/lexicon/[strongs]`, where that index belongs.
 *
 * Results are cached per verse for the life of the reader. Failures are not
 * cached, so a later hover can retry.
 */
function useVerseUnitDetail(reference: string | null, version: string): VerseUnitState {
  const cache = useRef(new Map<string, Promise<VerseUnit | null>>())
  const [state, setState] = useState<VerseUnitState>(IDLE)

  useEffect(() => {
    if (!reference) {
      setState(IDLE)
      return
    }

    let cancelled = false
    setState({ reference, status: 'loading', unit: null })

    const key = `${version}\u0000${reference}`
    let request = cache.current.get(key)
    if (!request) {
      const params = new URLSearchParams({ reference, version })
      request = fetch(`/api/bible/verse-unit?${params.toString()}`)
        .then(async (response) => {
          if (!response.ok) return null
          const data = await response.json().catch(() => null)
          return data?.success && data.unit ? (data.unit as VerseUnit) : null
        })
        .catch(() => null)
      cache.current.set(key, request)
    }

    request.then((unit) => {
      if (!unit) cache.current.delete(key)
      if (cancelled) return
      setState(unit ? { reference, status: 'ready', unit } : { reference, status: 'error', unit: null })
    })

    return () => {
      cancelled = true
    }
  }, [reference, version])

  return state
}

/**
 * How many stored tokens carry this Strong's number.
 *
 * The card already holds a gloss, a lemma and a morphology, but not this: the
 * count is arithmetic over the whole corpus, and the lexicon page gets it from
 * `lexicon_corpus_summary`. The card asks the same source, once per word, and
 * only when it has no gloss to show — the one case where the count is the
 * reader's only quantitative answer. `null` means "not read", never "zero".
 */
function useOccurrenceCount(strongs: string | null, enabled: boolean): number | null {
  const cache = useRef(new Map<string, Promise<number | null>>())
  const [state, setState] = useState<{ strongs: string | null; count: number | null }>({
    strongs: null,
    count: null,
  })

  useEffect(() => {
    if (!strongs || !enabled) {
      setState({ strongs: null, count: null })
      return
    }
    let cancelled = false
    let request = cache.current.get(strongs)
    if (!request) {
      request = fetch(`/api/lexicon/${encodeURIComponent(strongs)}/stats`)
        .then(async (response) => {
          if (!response.ok) return null
          const data = await response.json().catch(() => null)
          const total = data?.stats?.totalTokens
          return typeof total === 'number' && Number.isFinite(total) ? total : null
        })
        .catch(() => null)
      cache.current.set(strongs, request)
      // A null may be a failed read; only a number is a stable answer.
      request.then((count) => {
        if (count === null) cache.current.delete(strongs)
      })
    }
    request.then((count) => {
      if (!cancelled) setState({ strongs, count })
    })
    return () => {
      cancelled = true
    }
  }, [strongs, enabled])

  return state.strongs === strongs ? state.count : null
}

interface WordStudyEntryState {
  /** The key the state describes, so a stale word is never shown. */
  wordKey: string | null
  entry: WordStudyEntry | null
  /** False until the per-user answer (or the signed-out verdict) is known. */
  ready: boolean
}

const WORD_STUDY_UNREADY: WordStudyEntryState = { wordKey: null, entry: null, ready: false }

/**
 * Read the signed-in reader's saved state for one word key.
 *
 * One read per key for the life of the reader; a later hover of the same word
 * reuses it. The answer is desired state, not a toggle, so a star click is
 * reconciled by the entry the patch returns (`remember`) rather than by
 * guessing locally. Failures are not cached, so a network blip does not pin a
 * word to "not starred" for the session.
 *
 * A signed-out reader never asks: the route is private, and the star's own
 * component turns the click into a sign-in prompt. `ready` is true there so
 * the honest affordance is shown immediately rather than a spinner forever.
 */
function useWordStudyEntry(wordKey: string | null): WordStudyEntryState & {
  remember: (entry: WordStudyEntry | null) => void
} {
  const { user, loading } = useAuth()
  const cache = useRef(new Map<string, Promise<WordStudyEntry | null>>())
  const [state, setState] = useState<WordStudyEntryState>(WORD_STUDY_UNREADY)

  useEffect(() => {
    if (!wordKey) {
      setState(WORD_STUDY_UNREADY)
      return
    }
    if (loading) {
      setState({ wordKey, entry: null, ready: false })
      return
    }
    if (!user) {
      setState({ wordKey, entry: null, ready: true })
      return
    }

    let cancelled = false
    setState((previous) =>
      previous.wordKey === wordKey && previous.ready
        ? previous
        : { wordKey, entry: null, ready: false },
    )

    let request = cache.current.get(wordKey)
    if (!request) {
      request = fetchWordStudyEntry(wordKey).catch(() => null)
      cache.current.set(wordKey, request)
      // A null may be "not saved" or "could not read"; only the former is a
      // stable answer, so a failed read must not stay cached.
      request.then((entry) => {
        if (!entry) cache.current.delete(wordKey)
      })
    }

    request.then((entry) => {
      if (cancelled) return
      if (entry) cache.current.set(wordKey, Promise.resolve(entry))
      setState({ wordKey, entry, ready: true })
    })

    return () => {
      cancelled = true
    }
  }, [wordKey, loading, user])

  const remember = useCallback((entry: WordStudyEntry | null) => {
    setState((previous) => {
      if (!previous.wordKey) return previous
      cache.current.set(previous.wordKey, Promise.resolve(entry))
      return { wordKey: previous.wordKey, entry, ready: true }
    })
  }, [])

  return { ...state, remember }
}

function languageLabel(
  language: SourceToken['language'],
  t: (key: string, fallback?: string) => string,
): string {
  if (language === 'hebrew') return t('reader.language.hebrew', 'Hebrew')
  if (language === 'aramaic') return t('reader.language.aramaic', 'Aramaic')
  if (language === 'greek') return t('reader.language.greek', 'Greek')
  return t('reader.language.unclassified', 'Language not classified')
}

function stripScript(language: SourceToken['language']) {
  return language
    ? scriptFor(language)
    : { className: '', lang: undefined, dir: 'auto' as const }
}

function samePlacement(a: PopoverPlacement | null, b: PopoverPlacement): boolean {
  return (
    a !== null &&
    a.side === b.side &&
    a.top === b.top &&
    a.left === b.left &&
    a.width === b.width &&
    a.maxHeight === b.maxHeight
  )
}

/** Only a real pointing device hovers; a tap's synthetic leave must not dismiss. */
function isHoverPointer(event: { pointerType: string }): boolean {
  return event.pointerType !== 'touch'
}

/**
 * The meaning card, anchored to the word that opened it.
 *
 * It is a floating surface rather than a docked strip: the reader asked for the
 * entry to appear where they are looking. The occlusion that made a naive
 * bubble wrong is handled by placement — one gap under the token's own line
 * (so the following word, which is to the left on a Hebrew line, is never
 * covered), a flip above when the space below is short, and a horizontal clamp
 * into the viewport — all decided by `placeWordMeaning`, which is pure and
 * tested.
 *
 * `pointerEvents: 'none'` on the card is what makes it impossible for the card
 * to steal the hover that opened it: the pointer is still hit-tested against
 * the token underneath, so no enter/leave pair is ever manufactured and the
 * open/close cannot oscillate. The interactive elements (the link to the full
 * entry and the private word-study star) re-enable pointer events for
 * themselves, and the reader holds a ~220ms grace timer between the token and
 * those targets so the pointer can travel there. The timer cannot flicker
 * because re-opening always requires a fresh 200ms dwell on a token: a
 * dismissal can never cause an immediate re-open.
 *
 * Every field comes from the stored lexicon. There is no AI/AIV input here and
 * no fallback gloss: absent data is named (see `lib/bible/word-meaning.ts`).
 */
export function WordMeaningPopover({
  selection,
  version,
  onDismiss,
  onHoverRestart,
  onHoverEnd,
}: {
  selection: WordMeaningSelection | null
  version: string
  onDismiss: () => void
  /** Cancel a pending hover dismissal (the pointer reached the card's link). */
  onHoverRestart: () => void
  /** Schedule the hover dismissal (the pointer left the token or the link). */
  onHoverEnd: () => void
}) {
  const { t } = useI18n()
  const detailState = useVerseUnitDetail(selection?.reference ?? null, version)
  const detail =
    selection && detailState.reference === selection.reference
      ? matchSourceToken(detailState.unit, selection.token)
      : null
  const status =
    selection && detailState.reference === selection.reference ? detailState.status : 'idle'

  const cardRef = useRef<HTMLDivElement | null>(null)
  const [placement, setPlacement] = useState<PopoverPlacement | null>(null)

  const anchorId = selection
    ? wordMeaningAnchorId(selection.reference, selection.token.index)
    : null

  /**
   * Read the anchor's live rect and decide the card's position.
   *
   * The anchor is looked up by `data-` value rather than held as a node: the
   * verse re-renders as its detail arrives, and a card that kept a stale node
   * would sit beside nothing. A missing token — chapter changed, line turned
   * off, verse re-rendered away — dismisses instead of leaving a card floating
   * over unrelated text.
   */
  const measure = useCallback(() => {
    if (!anchorId) return
    const anchor = document.querySelector(`[data-word-meaning-anchor="${anchorId}"]`)
    const card = cardRef.current
    if (!anchor || !card) {
      onDismiss()
      return
    }

    const rect = anchor.getBoundingClientRect()
    const clipElement = anchor.closest(VERSE_VIEWPORT_SELECTOR)
    const clip = clipElement
      ? clipElement.getBoundingClientRect()
      : { top: 0, left: 0, bottom: window.innerHeight, right: window.innerWidth }

    // A token scrolled out of the verse viewport (or the window) has no meaning
    // surface: the card goes with it rather than hovering over other verses.
    if (anchorOutOfView(rect, clip)) {
      onDismiss()
      return
    }

    const next = placeWordMeaning({
      anchor: { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
      // The card's own clamp is not its height: measure past it.
      card: { width: card.offsetWidth, height: naturalCardHeight(card) },
      // `clientWidth` excludes the classic scrollbar, so the clamp keeps the
      // card clear of it on a narrow desktop window too.
      viewport: {
        width: document.documentElement.clientWidth || window.innerWidth,
        height: window.innerHeight,
      },
    })
    setPlacement((previous) => (samePlacement(previous, next) ? previous : next))
  }, [anchorId, onDismiss])

  // Position before paint: the card is rendered hidden until a placement
  // exists, so it never flashes at the origin or over the previous token.
  useLayoutEffect(() => {
    if (!selection) {
      setPlacement(null)
      return
    }
    measure()
  }, [selection, status, measure])

  // Content arriving (the lazy verse read) changes the height, which can change
  // the side. Re-measure whenever the card itself resizes.
  useEffect(() => {
    const card = cardRef.current
    if (!card || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => measure())
    observer.observe(card)
    return () => observer.disconnect()
  }, [measure, selection])

  // Follow the page and the verse column. Scroll does not bubble, so the
  // listener is in the capture phase; every scroller in the page is covered.
  useEffect(() => {
    if (!selection) return
    let frame: number | null = null
    const schedule = () => {
      if (frame !== null) return
      frame = window.requestAnimationFrame(() => {
        frame = null
        measure()
      })
    }
    window.addEventListener('scroll', schedule, true)
    window.addEventListener('resize', schedule)
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule, true)
      window.removeEventListener('resize', schedule)
    }
  }, [selection, measure])

  // A tap/click anywhere outside the card and outside a token dismisses it.
  // Token clicks re-select on their own click handler, so ignoring tokens here
  // keeps the gesture deterministic.
  useEffect(() => {
    if (!selection) return
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Element)) return
      if (target.closest('[data-reader-token]') || target.closest('[data-word-meaning-popover]')) return
      onDismiss()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [selection, onDismiss])

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget
    if (next instanceof Element && next.closest('[data-word-meaning-popover], [data-reader-token]')) {
      return
    }
    onDismiss()
  }

  if (!selection) return null

  // Server rendering has no card to anchor; the portal only ever opens after a
  // pointer, focus or tap event, so `document` exists here.
  if (typeof document === 'undefined') return null

  return createPortal(
    <div
      ref={cardRef}
      id={WORD_MEANING_POPOVER_ID}
      data-word-meaning-popover
      data-side={placement?.side ?? 'below'}
      role="region"
      aria-label={t('reader.word.aria', 'Word meaning')}
      aria-live="polite"
      aria-atomic="true"
      onBlur={handleBlur}
      style={{
        position: 'fixed',
        top: placement ? placement.top : 0,
        left: placement ? placement.left : -9999,
        // Matches the clamp's margin, so a measured width is already a legal
        // width and the two never disagree on a narrow viewport.
        maxWidth: `calc(100vw - ${WORD_MEANING_MARGIN_PX * 2}px)`,
        maxHeight: placement ? placement.maxHeight : undefined,
        visibility: placement ? 'visible' : 'hidden',
        // The card can never intercept the hover that opened it. The link
        // inside re-enables pointer events for itself (see below).
        pointerEvents: 'none',
      }}
      className="z-50 w-max overflow-y-auto overscroll-contain rounded-xl border border-border/70 bg-card/95 px-3 py-2 shadow-xl supports-[backdrop-filter]:bg-card/90 supports-[backdrop-filter]:backdrop-blur animate-in fade-in-0 motion-reduce:animate-none"
    >
      <ActiveWord
        selection={selection}
        detail={detail}
        status={status}
        onHoverRestart={onHoverRestart}
        onHoverEnd={onHoverEnd}
      />
    </div>,
    document.body,
  )
}

/**
 * The private study control inside the meaning card.
 *
 * It is the second pointer target in the card, and it follows the same rule as
 * the lexicon link: the card itself is `pointer-events: none` so it cannot
 * capture the hover that opened it, and this row opts back in for itself while
 * reusing the reader's grace timer on enter/leave. Reaching it is therefore
 * possible without inventing a second hover mechanism, and moving onto it
 * cancels the pending dismissal exactly as the link does.
 *
 * The star is offered for every keyable word — with or without a lexicon
 * entry, with or without a Strong's number. The key is never assembled here:
 * `tokenWordStudyIdentity` derives it from the same `resolveWordStudyIdentity`
 * the lexicon page uses. While a bare form's fused-ness is still being read,
 * the row holds its height instead of rendering a key that might change.
 */
function WordStudyControl({
  token,
  detail,
  status,
  onHoverRestart,
  onHoverEnd,
}: {
  token: SourceToken
  detail: SourceToken | null
  status: VerseUnitState['status']
  onHoverRestart: () => void
  onHoverEnd: () => void
}) {
  const { t } = useI18n()
  const resolved = tokenWordStudyIdentity(token, detail)
  const study = useWordStudyEntry(resolved?.identity.wordKey ?? null)
  // A Strong's word (or a token that already carries components) needs no
  // lazy read. A bare form does, because the read is what decides between a
  // `form:` and a `fused:` key.
  const pending = !resolved && !tokenHasStableWordStudyIdentity(token) && status !== 'error'

  return (
    <div
      data-word-study-control
      dir="ltr"
      // Matches the star button's own 44 px height, so the row does not resize
      // the card when the lazy read lands and the button appears.
      className="mt-2 flex min-h-11 flex-wrap items-center gap-2 border-t border-border/60 pt-2"
      // The card body is transparent to the pointer (see above); this row is
      // the second thing that must stay clickable.
      style={{ pointerEvents: 'auto' }}
      onPointerEnter={(event) => {
        if (isHoverPointer(event)) onHoverRestart()
      }}
      onPointerLeave={(event) => {
        if (isHoverPointer(event)) onHoverEnd()
      }}
      onPointerDown={() => onHoverRestart()}
    >
      {resolved && study.ready ? (
        <WordStudyStarButton
          key={resolved.identity.wordKey}
          word={resolved.input}
          initialFavourited={Boolean(study.entry?.favouritedAt)}
          onChanged={(entry) => study.remember(entry)}
        />
      ) : pending || (resolved && !study.ready) ? (
        // No spinner and no disabled star: the row keeps its height and the
        // screen reader hears the honest reason for the wait.
        <span className="sr-only">
          {t('reader.word.study.reading', 'Reading your private study state…')}
        </span>
      ) : (
        <p className="text-[11px] leading-snug text-muted-foreground">
          {status === 'error'
            ? t(
                'reader.word.study.error',
                'The stored word record could not be read, so this word cannot be saved to your study just now.',
              )
            : t(
                'reader.word.study.unstable',
                'This word cannot be saved to your study because the stored record does not identify it precisely enough.',
              )}
        </p>
      )}
    </div>
  )
}

function ActiveWord({
  selection,
  detail,
  status,
  onHoverRestart,
  onHoverEnd,
}: {
  selection: WordMeaningSelection
  detail: SourceToken | null
  status: VerseUnitState['status']
  onHoverRestart: () => void
  onHoverEnd: () => void
}) {
  const { t } = useI18n()
  const { token, reference } = selection
  const script = stripScript(token.language ?? detail?.language)
  const reading = wordMeaningReading(token, detail)
  const lemma = (detail?.lemma ?? token.lemma ?? '').trim()
  const transliteration = (detail?.transliteration ?? token.transliteration ?? '').trim()
  const strongs = (detail?.strongs ?? token.strongs ?? '').trim()
  const morph = (detail?.morph ?? token.morph ?? '').trim()
  const morphemes = detail?.morphemes ?? token.morphemes ?? []
  // A gloss from the curated reference work is cited by name; the card never
  // presents a second source's text as if it were the stored head.
  const glossSource = token.glossSource ?? detail?.glossSource ?? null
  // The chapter payload's `gloss` is cut to six words for the chip list. The
  // card reads the record's whole head sense instead: a six-word cut can stop
  // mid-phrase ("a brother (literally or figuratively) near"), and a card that
  // reads like a machine error is worse than one line taller.
  const glossText = reading.gloss
    ? ((token.fullGloss ?? detail?.fullGloss ?? '').trim() || reading.gloss)
    : null
  const occurrenceCount = useOccurrenceCount(
    strongs || null,
    reading.noticeKey === 'noGloss',
  )
  const lexiconHref = strongs
    ? `/lexicon/${encodeURIComponent(strongs)}${
        token.language ? `?language=${token.language}` : ''
      }`
    : null
  const showUnreadable = status === 'error' && reading.hasStrongs

  /**
   * The lexicon link and the word-study control are the only pointer targets
   * in the card. Entering either keeps the card alive; leaving hands the
   * decision back to the reader's grace timer. A touch tap fires a synthetic
   * leave, so only a pointing device is considered.
   */
  const linkHandlers = {
    onPointerEnter: (event: ReactPointerEvent<HTMLAnchorElement>) => {
      if (isHoverPointer(event)) onHoverRestart()
    },
    onPointerLeave: (event: ReactPointerEvent<HTMLAnchorElement>) => {
      if (isHoverPointer(event)) onHoverEnd()
    },
    onPointerDown: () => onHoverRestart(),
  }

  return (
    <div className="space-y-1.5" dir="ltr">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span
          className={`${script.className} text-xl leading-tight`}
          lang={script.lang}
          dir={script.dir}
        >
          {token.form}
        </span>
        {lemma && lemma !== token.form ? (
          <span className="flex items-baseline gap-1">
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
              {t('reader.word.lemma', 'Lemma')}
            </span>
            <span className={`${script.className} text-base leading-snug`} lang={script.lang} dir={script.dir}>
              {lemma}
            </span>
          </span>
        ) : null}
        {transliteration ? (
          <span className="text-xs text-muted-foreground" dir="ltr">
            /{transliteration}/
          </span>
        ) : null}
        {strongs ? (
          <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground" dir="ltr">
            {strongs}
          </span>
        ) : (
          <span className="text-[11px] italic text-amber-700" dir="ltr">
            {t('reader.word.noStrongs', 'no Strong’s number recorded')}
          </span>
        )}
        {morph ? (
          <span className="font-mono text-[11px] text-muted-foreground" dir="ltr">
            {morph}
          </span>
        ) : null}
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground" dir="ltr">
          {languageLabel(token.language ?? detail?.language, t)}
        </span>
        <span className="ml-auto text-[10px] uppercase tracking-wide text-muted-foreground" dir="auto">
          {displayReference(reference, t)}
        </span>
      </div>

      {/* Directly under the word's identity, and before the potentially long
          gloss and component list: the card is height-clamped to its anchor, so
          a control at the bottom could be scrolled out of the reachable area
          (the card itself cannot receive the wheel). */}
      <WordStudyControl
        token={token}
        detail={detail}
        status={status}
        onHoverRestart={onHoverRestart}
        onHoverEnd={onHoverEnd}
      />

      {glossText ? (
        <p className="max-w-4xl text-sm leading-relaxed text-foreground" dir="auto" lang="en">
          {glossText}
          {glossSource === 'tbesg' ? (
            <span
              className="ml-1.5 align-baseline text-[10px] uppercase tracking-wide text-muted-foreground"
              dir="ltr"
              title="TBESG — Translators Brief lexicon of Extended Strong’s for Greek (STEPBible, after Abbott-Smith)"
            >
              {t('reader.word.glossSource.tbesg', 'TBESG')}
            </span>
          ) : null}
        </p>
      ) : null}

      {reading.notice ? (
        <p className="flex max-w-4xl items-start gap-1.5 text-xs leading-snug text-amber-800" dir="auto">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {reading.noticeKey === 'noStrongs'
              ? t('reader.word.noStrongsNotice', WORD_MEANING_NO_STRONGS)
              : reading.noticeKey === 'fusedNoEntry'
                ? t('reader.word.fusedNoEntry', WORD_MEANING_FUSED_NO_ENTRY)
                : reading.noticeKey === 'noGloss'
                  ? t('reader.word.noGloss', WORD_MEANING_NO_GLOSS)
                  : reading.notice}
          </span>
        </p>
      ) : null}

      {/* The card is never a dead end. When the record genuinely holds no gloss,
          the count below is the reader's quantitative answer, and the header
          already carries the lemma, the pronunciation and the morphology. A
          failed count shows nothing rather than a zero. */}
      {reading.noticeKey === 'noGloss' && occurrenceCount !== null ? (
        <p className="text-[11px] leading-snug text-muted-foreground" dir="ltr">
          {formatMessage(t('reader.word.occurrences', '{count} stored occurrences in the corpus'), {
            count: occurrenceCount.toLocaleString('en-US'),
          })}
        </p>
      ) : null}

      {status === 'loading' ? (
        <p className="text-[11px] italic leading-snug text-muted-foreground" dir="ltr">
          {t('reader.word.reading', 'Reading the stored word record…')}
        </p>
      ) : null}

      {showUnreadable ? (
        <p className="text-[11px] leading-snug text-muted-foreground" dir="ltr">
          {t(
            'reader.word.unreadable',
            'The full lexicon entry could not be read just now. The stored gloss above is unchanged.',
          )}
        </p>
      ) : null}

      {morphemes.length > 0 ? (
        <ol className="flex list-none flex-wrap items-baseline gap-x-3 gap-y-1" dir={script.dir}>
          {morphemes.map((morpheme) => {
            const marker = morphemeNotice(morpheme.state)
            // The route already cut this to the head sense
            // (`withMorphemeGloss`). It is rendered as stored: a second
            // truncation here is what turned the bet prefix into
            // "in/on/with Prefix beth: in, among".
            const definition = marker ? '' : (morpheme.definition ?? '').trim()
            return (
              <li key={morpheme.index} className="flex items-baseline gap-1">
                <span className={`${script.className} text-sm leading-snug`} lang={script.lang} dir={script.dir}>
                  {morpheme.surface}
                </span>
                {marker ? (
                  <span className="text-[10px] italic leading-snug text-amber-700" dir="ltr">
                    {morpheme.state === 'no_lexicon_entry'
                      ? t('reader.lexicon.noEntry', 'no lexicon entry')
                      : t('reader.lexicon.undetermined', 'reading undetermined')}
                  </span>
                ) : definition ? (
                  <span className="max-w-[11rem] text-[10px] leading-snug text-muted-foreground" dir="auto" lang="en">
                    {definition}
                  </span>
                ) : (
                  <span className="text-[10px] italic leading-snug text-muted-foreground" dir="ltr">
                    {t('reader.lexicon.noGloss', 'no gloss stored')}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      ) : null}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground" dir="ltr">
        <span>{t('reader.word.footer', 'Lexicon record only; no machine-generated text.')}</span>
        {reading.gloss && !reading.notice ? (
          <span className="italic">
            {t('reader.word.truncated', 'stored gloss, six-word chapter scope')}
          </span>
        ) : null}
        {lexiconHref ? (
          <Link
            href={lexiconHref}
            // The card body is transparent to the pointer; the one thing the
            // reader must be able to click opts back in.
            className="pointer-events-auto font-medium text-accent underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/45"
            {...linkHandlers}
          >
            {t('reader.word.open', 'Open the full lexicon entry →')}
          </Link>
        ) : null}
      </div>
    </div>
  )
}

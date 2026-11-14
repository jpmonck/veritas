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
import { truncateGloss } from '@/lib/bible/verse-unit'
import {
  WORD_MEANING_MORPHEME_NO_GLOSS,
  WORD_MEANING_READING,
  WORD_MEANING_TRUNCATED,
  WORD_MEANING_UNREADABLE,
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
import { scriptFor, readerGloss } from './chapter-lexicon'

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

const IDLE: VerseUnitState = { reference: null, status: 'idle', unit: null }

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

function languageLabel(language: SourceToken['language']): string {
  if (language === 'hebrew') return 'Hebrew'
  if (language === 'aramaic') return 'Aramaic'
  if (language === 'greek') return 'Greek'
  return 'Language not classified'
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
 * open/close cannot oscillate. The one interactive element (the link to the
 * full entry) re-enables pointer events for itself, and the reader holds a
 * ~220ms grace timer between the token and that link so the pointer can travel
 * there. The timer cannot flicker because re-opening always requires a fresh
 * 200ms dwell on a token: a dismissal can never cause an immediate re-open.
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
      card: { width: card.offsetWidth, height: card.offsetHeight },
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
      data-word-meaning-popover
      data-side={placement?.side ?? 'below'}
      role="region"
      aria-label="Word meaning"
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
  const { token, reference } = selection
  const script = stripScript(token.language ?? detail?.language)
  const reading = wordMeaningReading(token, detail)
  const lemma = (detail?.lemma ?? token.lemma ?? '').trim()
  const transliteration = (detail?.transliteration ?? token.transliteration ?? '').trim()
  const strongs = (detail?.strongs ?? token.strongs ?? '').trim()
  const morph = (detail?.morph ?? token.morph ?? '').trim()
  const morphemes = detail?.morphemes ?? token.morphemes ?? []
  const lexiconHref = strongs
    ? `/lexicon/${encodeURIComponent(strongs)}${
        token.language ? `?language=${token.language}` : ''
      }`
    : null
  const showUnreadable = status === 'error' && reading.hasStrongs

  /**
   * The link is the only pointer target in the card. Entering it keeps the card
   * alive; leaving it hands the decision back to the reader's grace timer. A
   * touch tap fires a synthetic leave, so only a pointing device is considered.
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
    <div className="space-y-1.5" dir="ltr" lang="en">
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
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground">Lemma</span>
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
          <span className="text-[11px] italic text-amber-700" dir="ltr" lang="en">
            no Strong’s number recorded
          </span>
        )}
        {morph ? (
          <span className="font-mono text-[11px] text-muted-foreground" dir="ltr">
            {morph}
          </span>
        ) : null}
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground" dir="ltr">
          {languageLabel(token.language ?? detail?.language)}
        </span>
        <span className="ml-auto text-[10px] uppercase tracking-wide text-muted-foreground" dir="ltr">
          {reference}
        </span>
      </div>

      {reading.gloss ? (
        <p className="max-w-4xl text-sm leading-relaxed text-foreground" dir="auto" lang="en">
          {reading.gloss}
        </p>
      ) : null}

      {reading.notice ? (
        <p className="flex max-w-4xl items-start gap-1.5 text-xs leading-snug text-amber-800" dir="ltr" lang="en">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{reading.notice}</span>
        </p>
      ) : null}

      {status === 'loading' ? (
        <p className="text-[11px] italic leading-snug text-muted-foreground" dir="ltr" lang="en">
          {WORD_MEANING_READING}
        </p>
      ) : null}

      {showUnreadable ? (
        <p className="text-[11px] leading-snug text-muted-foreground" dir="ltr" lang="en">
          {WORD_MEANING_UNREADABLE}
        </p>
      ) : null}

      {morphemes.length > 0 ? (
        <ol className="flex list-none flex-wrap items-baseline gap-x-3 gap-y-1" dir={script.dir}>
          {morphemes.map((morpheme) => {
            const marker = morphemeNotice(morpheme.state)
            const definition = marker ? '' : (morpheme.definition ?? '').trim()
            return (
              <li key={morpheme.index} className="flex items-baseline gap-1" title={definition || undefined}>
                <span className={`${script.className} text-sm leading-snug`} lang={script.lang} dir={script.dir}>
                  {morpheme.surface}
                </span>
                {marker ? (
                  <span className="text-[10px] italic leading-snug text-amber-700" dir="ltr" lang="en">
                    {marker}
                  </span>
                ) : definition ? (
                  <span className="max-w-[11rem] text-[10px] leading-snug text-muted-foreground" dir="auto" lang="en">
                    {truncateGloss(readerGloss(definition), 10)}
                  </span>
                ) : (
                  <span className="text-[10px] italic leading-snug text-muted-foreground" dir="ltr" lang="en">
                    {WORD_MEANING_MORPHEME_NO_GLOSS}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      ) : null}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground" dir="ltr" lang="en">
        <span>Lexicon record only; no machine-generated text.</span>
        {reading.gloss && !reading.notice ? <span className="italic">{WORD_MEANING_TRUNCATED}</span> : null}
        {lexiconHref ? (
          <Link
            href={lexiconHref}
            // The card body is transparent to the pointer; the one thing the
            // reader must be able to click opts back in.
            className="pointer-events-auto font-medium text-accent underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/45"
            {...linkHandlers}
          >
            Open the full lexicon entry →
          </Link>
        ) : null}
      </div>
    </div>
  )
}

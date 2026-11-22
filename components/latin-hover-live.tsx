'use client'

/**
 * The Latin lemma card on the reader's scrolling verse column.
 *
 * The translate page can anchor its card with CSS because its source line is
 * an ordinary page paragraph. The reader's verses live inside a fixed-height
 * `ScrollArea`, whose viewport is `overflow: hidden` on the horizontal axis and
 * `scroll` on the vertical one: a CSS-anchored card opened above the first
 * line, or beside a word at the right edge, is cut off entirely. That is not a
 * data problem and not a reason for a second card — it is a placement problem.
 *
 * So the content is the shared `LatinCardBody`, the geometry is the reader's
 * existing `placeWordMeaning` (below by default, flip above, clamp to the
 * window), and only the box is portalled to `document.body`, exactly as
 * `WordMeaningPopover` already does for the Greek and Hebrew tokens. Nothing
 * here fetches, generates or paraphrases: the payload came with the chapter.
 */
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { createPortal } from 'react-dom'
import type { LatinHover } from '@/lib/latin/lemmas'
import {
  anchorOutOfView,
  placeWordMeaning,
  WORD_MEANING_MARGIN_PX,
  type PopoverPlacement,
} from '@/lib/bible/word-meaning-position'
import { LATIN_CARD_CLASSES, LatinCardBody, type LatinTranslate } from './latin-hover'
import { naturalCardHeight } from './word-meaning-measure'

/** The scroll container whose edges the anchor must stay inside. */
const VERSE_VIEWPORT_SELECTOR = '[data-reader-verse-viewport]'

export function LatinVerseLive({ hover, t }: { hover: LatinHover; t: LatinTranslate }) {
  const idPrefix = useId()
  /** The segment index whose card is open, if any. */
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  /** The roving tab stop, as a position in the readable-word list. */
  const [activeIndex, setActiveIndex] = useState(0)

  const cardRef = useRef<HTMLDivElement | null>(null)
  const [placement, setPlacement] = useState<PopoverPlacement | null>(null)

  const readable = hover.segments
    .map((segment, index) => ({ segment, index }))
    .filter(({ segment }) => (segment.readings ?? []).length > 0)
  const openEntry = openIndex === null ? null : readable.find(({ index }) => index === openIndex)
  const tooltipId = `${idPrefix}-card`
  const anchorId = (index: number) => `${idPrefix}-${index}`

  const close = useCallback(() => setOpenIndex(null), [])

  /**
   * Read the anchor's live rect and decide the card's position.
   *
   * The anchor is looked up by its `data-` value rather than held as a node: a
   * chapter re-render replaces the word, and a card holding a stale node would
   * sit beside nothing. A word scrolled out of the verse viewport dismisses the
   * card instead of leaving it over unrelated text.
   */
  const measure = useCallback(() => {
    if (openIndex === null) return
    const anchor = document.querySelector<HTMLElement>(
      `[data-latin-anchor="${anchorId(openIndex)}"]`,
    )
    const card = cardRef.current
    if (!anchor || !card) {
      close()
      return
    }

    const rect = anchor.getBoundingClientRect()
    const clipElement = anchor.closest(VERSE_VIEWPORT_SELECTOR)
    const clip = clipElement
      ? clipElement.getBoundingClientRect()
      : { top: 0, left: 0, bottom: window.innerHeight, right: window.innerWidth }

    if (anchorOutOfView(rect, clip)) {
      close()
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
    setPlacement((previous) =>
      previous &&
      previous.side === next.side &&
      previous.top === next.top &&
      previous.left === next.left &&
      previous.width === next.width &&
      previous.maxHeight === next.maxHeight
        ? previous
        : next,
    )
  }, [openIndex, close])

  // Position before paint: the card renders hidden until a placement exists,
  // so it never flashes at the origin or over the previously hovered word.
  useLayoutEffect(() => {
    if (openIndex === null) {
      setPlacement(null)
      return
    }
    measure()
  }, [openIndex, measure])

  useEffect(() => {
    const card = cardRef.current
    if (!card || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => measure())
    observer.observe(card)
    return () => observer.disconnect()
  }, [measure, openIndex])

  // Follow the verse column while the card is open. Scroll does not bubble, so
  // the listener is in the capture phase; every scroller in the page is covered.
  useEffect(() => {
    if (openIndex === null) return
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
  }, [openIndex, measure])

  const rovingPosition = Math.min(activeIndex, Math.max(0, readable.length - 1))

  const focusWord = (position: number) => {
    const next = Math.max(0, Math.min(readable.length - 1, position))
    const entry = readable[next]
    if (!entry) return
    setActiveIndex(next)
    document
      .querySelector<HTMLElement>(`[data-latin-anchor="${anchorId(entry.index)}"]`)
      ?.focus()
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLElement>, position: number) => {
    let next: number | null = null
    if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = readable.length - 1
    else if (event.key === 'ArrowRight') next = position + 1
    else if (event.key === 'ArrowLeft') next = position - 1
    else if (event.key === 'Escape') {
      close()
      return
    }
    if (next === null) return
    // Stop the reader's chapter navigation from also seeing the arrow key.
    event.preventDefault()
    focusWord(next)
  }

  return (
    <>
      {hover.segments.map((segment, index) => {
        if (!segment.readings || segment.readings.length === 0) {
          return <span key={index}>{segment.text}</span>
        }
        const position = readable.findIndex(({ index: candidate }) => candidate === index)
        const isOpen = openIndex === index
        return (
          <span
            key={index}
            data-latin-word
            data-latin-anchor={anchorId(index)}
            tabIndex={position === rovingPosition ? 0 : -1}
            aria-describedby={isOpen ? tooltipId : undefined}
            onPointerEnter={(event) => {
              // A tap is a click, not a hover; only a pointing device opens on
              // dwell, matching the translate page's card.
              if (event.pointerType === 'touch') return
              setActiveIndex(position)
              setOpenIndex(index)
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === 'touch') return
              setOpenIndex((current) => (current === index ? null : current))
            }}
            onFocus={() => {
              setActiveIndex(position)
              setOpenIndex(index)
            }}
            onBlur={(event) => {
              const next = event.relatedTarget
              if (next instanceof Element && next.closest('[data-latin-word]')) return
              setOpenIndex((current) => (current === index ? null : current))
            }}
            onClick={() => {
              setActiveIndex(position)
              setOpenIndex(index)
            }}
            onKeyDown={(event) => handleKeyDown(event, position)}
            className="cursor-help rounded-sm underline decoration-gray-400 decoration-dotted underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy"
          >
            {segment.text}
          </span>
        )
      })}

      {openEntry &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={cardRef}
            id={tooltipId}
            role="tooltip"
            data-latin-hover-card
            style={{
              position: 'fixed',
              top: placement ? placement.top : 0,
              left: placement ? placement.left : -9999,
              // Matches the clamp's margin, so a measured width is already a
              // legal width and the two never disagree on a narrow window.
              maxWidth: `calc(100vw - ${WORD_MEANING_MARGIN_PX * 2}px)`,
              maxHeight: placement ? placement.maxHeight : undefined,
              visibility: placement ? 'visible' : 'hidden',
              // The card can never intercept the hover that opened it.
              pointerEvents: 'none',
            }}
            className={`z-50 w-72 overflow-y-auto overscroll-contain ${LATIN_CARD_CLASSES}`}
          >
            <LatinCardBody
              readings={openEntry.segment.readings ?? []}
              citation={hover.source}
              t={t}
            />
          </div>,
          document.body,
        )}
    </>
  )
}

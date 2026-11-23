'use client'

/**
 * The stored source line for one verse.
 *
 * This lived inside `components/bible-reader.tsx`. It was lifted out unchanged
 * when the chapter passage route reused it: importing the reader would have
 * pulled the whole reader shell (edition picker, commentary, verification
 * ledger, Vulgate hover) into a passage page that needs none of it. The markup,
 * the 200 ms hover dwell, the roving tab stop and every notice string are the
 * reader's own; the reader imports this file, so there is still one engine.
 */
import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'

import { scriptFor } from '@/components/chapter-lexicon'
import { useI18n } from '@/components/i18n-provider'
import { formatMessage } from '@/lib/bible/edition-copy'
import type { SourceToken, VerseUnit } from '@/lib/bible/verse-unit'
import { wordMeaningAnchorId } from '@/lib/bible/word-meaning-position'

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
  expanded,
  controlsId,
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
  /** This token opened the meaning card that is currently open. */
  expanded: boolean
  /** The card it controls, while that card is mounted. */
  controlsId: string | undefined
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
      aria-expanded={expanded}
      aria-controls={controlsId}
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
export const SourceLanguageLine = memo(function SourceLanguageLine({
  unit,
  selectedAnchorId = null,
  popoverId,
  onSelectToken,
  onDismiss,
  onHoverStart,
  onHoverEnd,
}: {
  unit?: VerseUnit
  /** The anchor of the token whose meaning card is open, if any. */
  selectedAnchorId?: string | null
  /** The id of that card, so the trigger can name what it controls. */
  popoverId?: string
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
      {tokens.map((token, index) => {
        const tokenAnchorId = wordMeaningAnchorId(unit.reference, token.index)
        const expanded = selectedAnchorId === tokenAnchorId
        return (
        <SourceTokenView
          key={`${token.index}-${token.form}`}
          token={token}
          anchorId={tokenAnchorId}
          tabIndex={index === rovingIndex ? 0 : -1}
          expanded={expanded}
          controlsId={expanded ? popoverId : undefined}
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
        )
      })}
    </div>
  )
})

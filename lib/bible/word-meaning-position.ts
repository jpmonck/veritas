/**
 * Where the word-meaning popover sits, in viewport coordinates.
 *
 * The card is anchored to the rect of the word the reader is hovering, tapping
 * or focusing — not docked to the bottom of the reader. Three rules make that
 * safe, and all of them are arithmetic on rectangles so the tests can pin them
 * without a DOM:
 *
 *   1. BELOW the token by default, horizontally centred on it. The card starts
 *      `gap` pixels under the token's own line box, so it can never cover the
 *      word that follows on that line — the failure mode that made a naive
 *      bubble wrong on an RTL line, where "the next word" is to the left.
 *   2. FLIP ABOVE when the space below cannot hold the card.
 *   3. CLAMP horizontally into the viewport. This is deliberately physical
 *      (left/right, not start/end): a Hebrew token at the right edge of an RTL
 *      line and a Greek token at the left edge are the same problem, and both
 *      must stay clear of the scrollbar rather than be pushed off-screen.
 *
 * The component measures the token and the card and passes the numbers in;
 * nothing here reads the DOM.
 */

/** Vertical distance between the token's box and the card. */
export const WORD_MEANING_GAP_PX = 10

/** Smallest distance the card keeps from every viewport edge, scrollbar included. */
export const WORD_MEANING_MARGIN_PX = 12

/** A viewport rectangle in the units `getBoundingClientRect` returns. */
export interface AnchorRect {
  top: number
  left: number
  width: number
  height: number
}

/** The card's measured (natural) size. */
export interface CardSize {
  width: number
  height: number
}

export interface ViewportSize {
  width: number
  height: number
}

/** A rectangle already carrying its far edges, as `DOMRect` does. */
export interface BoxRect {
  top: number
  bottom: number
  left: number
  right: number
}

export interface PopoverPlacement {
  /** Which side of the token the card was placed on. */
  side: 'below' | 'above'
  top: number
  left: number
  /** The card's width after the viewport clamp. */
  width: number
  /**
   * The tallest the card may render before it would leave the chosen side.
   * Equal to the card's own height whenever it fits, so the caller can apply
   * it unconditionally.
   */
  maxHeight: number
}

/**
 * Place the card relative to one token.
 *
 * When neither side can hold the whole card, the roomier side wins and
 * `maxHeight` reports how much of it is visible; the card is never pushed to a
 * position that is off-screen on both axes.
 */
export function placeWordMeaning(input: {
  anchor: AnchorRect
  card: CardSize
  viewport: ViewportSize
  gap?: number
  margin?: number
}): PopoverPlacement {
  const gap = input.gap ?? WORD_MEANING_GAP_PX
  const margin = input.margin ?? WORD_MEANING_MARGIN_PX
  const { anchor, card, viewport } = input

  // Horizontal: centre on the token, then clamp. `maxWidth` keeps the card
  // inside a narrow viewport instead of letting it force a horizontal scroll.
  const maxWidth = Math.max(0, viewport.width - margin * 2)
  const width = Math.min(card.width, maxWidth)
  const centre = anchor.left + anchor.width / 2
  const rightmostLeft = Math.max(margin, viewport.width - margin - width)
  const left = Math.min(Math.max(centre - width / 2, margin), rightmostLeft)

  // Vertical: below by default; above when below cannot hold the card; the
  // roomier side when neither can.
  const belowTop = anchor.top + anchor.height + gap
  const spaceBelow = viewport.height - margin - belowTop
  const spaceAbove = anchor.top - gap - margin

  let side: 'below' | 'above'
  if (card.height <= spaceBelow) side = 'below'
  else if (card.height <= spaceAbove) side = 'above'
  else side = spaceBelow >= spaceAbove ? 'below' : 'above'

  const space = side === 'below' ? spaceBelow : spaceAbove
  const maxHeight = Math.max(0, Math.min(card.height, space))
  const height = Math.min(card.height, maxHeight)
  const rawTop = side === 'below' ? belowTop : anchor.top - gap - height
  const bottommostTop = Math.max(margin, viewport.height - margin - height)
  const top = Math.min(Math.max(rawTop, margin), bottommostTop)

  return { side, top, left, width, maxHeight }
}

/**
 * True when the anchor has been scrolled out of the box it must stay visible
 * in — the verse viewport for a token, so a card cannot outlive its word by
 * floating over unrelated verses.
 */
export function anchorOutOfView(anchor: AnchorRect, clip: BoxRect): boolean {
  const bottom = anchor.top + anchor.height
  const right = anchor.left + anchor.width
  return (
    bottom <= clip.top ||
    anchor.top >= clip.bottom ||
    right <= clip.left ||
    anchor.left >= clip.right
  )
}

/**
 * The `data-` value that ties a rendered token to the card anchored to it.
 *
 * A reference plus the stored word position is unique within a chapter, and it
 * is re-resolvable: the popover looks the token up again on every scroll or
 * resize instead of holding a DOM node that may have been re-rendered.
 */
export function wordMeaningAnchorId(reference: string, tokenIndex: number): string {
  return `${reference}:${tokenIndex}`
}

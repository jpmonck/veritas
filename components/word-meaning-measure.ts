/**
 * The natural height of a card that may be height-clamped.
 *
 * Both meaning cards apply the previous placement's `maxHeight` as an inline
 * style and then re-measure themselves after content arrives (`ResizeObserver`).
 * Reading `offsetHeight` while that clamp is set measures the clamped box, not
 * the content: the first, short "reading the record" height becomes a ceiling
 * the loaded card can never grow past. On a 375×667 phone that ceiling is about
 * 154px, so the gloss and the link at the card's foot stayed cut off even when
 * the viewport above the token had room for the whole card.
 *
 * Clearing the inline clamp for the read and restoring it immediately measures
 * the content instead. It is a synchronous style read/write before the next
 * paint, so nothing flashes; the placement math then decides the clamp again.
 */
export function naturalCardHeight(card: HTMLElement): number {
  const previous = card.style.maxHeight
  card.style.maxHeight = 'none'
  const height = card.offsetHeight
  card.style.maxHeight = previous
  return height
}

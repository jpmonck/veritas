/**
 * A native scroll-driven reading-progress rule.
 *
 * The bar is CSS only (`animation-timeline: scroll(root block)` in
 * `app/globals.css`): no client component, no scroll listener, no layout read.
 * Browsers without scroll-driven animations never show it, and
 * `prefers-reduced-motion` removes it entirely, so it is decoration that
 * cannot cost a reader anything.
 */
export function ReadingProgress() {
  return (
    <div className="reading-progress print-hide" aria-hidden="true">
      <div className="reading-progress-bar" />
    </div>
  )
}

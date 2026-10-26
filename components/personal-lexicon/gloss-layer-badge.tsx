/**
 * Reader-facing attribution for a personal-lexicon gloss.
 *
 * The rules this encodes:
 *
 *   - A word whose displayed gloss is the user's own says so ("Your gloss").
 *   - A word whose core sense the user hid is never silently swapped: either
 *     the surviving core gloss still shows and a "1 hidden" marker says this
 *     user hid a sense, or — when everything was hidden and no personal gloss
 *     replaced it — the marker is the only content ("Hidden by you").
 *   - A core gloss that the personal layer did not touch renders no badge at
 *     all, so the reader looks exactly as it did before the overlay existed.
 *
 * Presentational only, like components/text-base-provenance.tsx: no `'use
 * client'`, no data access, safe in either kind of component. The long
 * explanation lives in `title`/`aria-label` rather than a paragraph.
 */

import type { LexicalGlossResolution } from '@/lib/services/personal-lexicon'

export type GlossLayer = LexicalGlossResolution['layer']

/** The short label a reader sees next to the gloss, or null for core text. */
export function glossLayerLabel(
  layer: GlossLayer,
  hiddenCount = 0,
): string | null {
  if (layer === 'personal') {
    return hiddenCount > 0 ? `Your gloss · ${hiddenCount} hidden` : 'Your gloss'
  }
  if (hiddenCount > 0) {
    return layer === 'suppression'
      ? `Hidden by you (${hiddenCount})`
      : `${hiddenCount} hidden by you`
  }
  return null
}

/** The longer explanation, including what the reader is not being shown. */
export function glossLayerDetail(
  layer: GlossLayer,
  hiddenSenses: readonly string[] = [],
): string {
  const hidden =
    hiddenSenses.length > 0
      ? ` You hid ${hiddenSenses.length} core sense${hiddenSenses.length === 1 ? '' : 's'}: ${hiddenSenses.join('; ')}.`
      : ''
  if (layer === 'personal') {
    return `This gloss is yours. The authoritative lexicon still exists and was not changed.${hidden}`
  }
  if (layer === 'suppression') {
    return `Every core sense of this word is hidden in your view. Nothing here comes from the core lexicon.${hidden}`
  }
  return `This gloss comes from the authoritative lexicon.${hidden}`
}

export function GlossLayerBadge({
  resolution,
  className = '',
}: {
  resolution: Pick<LexicalGlossResolution, 'layer' | 'suppressedCoreGlosses'>
  className?: string
}) {
  const hidden = resolution.suppressedCoreGlosses
  const label = glossLayerLabel(resolution.layer, hidden.length)
  if (!label) return null

  const personal = resolution.layer === 'personal'
  const detail = glossLayerDetail(resolution.layer, hidden)
  // A personal gloss is the user's own words, so it is tinted; a hidden-sense
  // marker is a warning about what is absent, so it stays muted with a border
  // that is easier to notice than the core chip.
  const tone = personal
    ? 'border-primary/50 bg-primary/10 text-foreground'
    : 'border-amber-500/60 bg-amber-500/10 text-amber-900 dark:text-amber-200'

  return (
    <span
      className={`inline-flex items-center rounded-full border px-1.5 py-0 text-[10px] font-medium ${tone} ${className}`}
      title={detail}
      aria-label={`Gloss source: ${label}. ${detail}`}
      lang="en"
      dir="ltr"
    >
      <span aria-hidden="true">{label}</span>
    </span>
  )
}

/**
 * The ordered senses of a personal split, plus the core sense each cites.
 *
 * A split is not a single replacement gloss: it is N senses with a user-chosen
 * order and a lineage back to the core sense each came from. Rendering only the
 * first one (which is what the catalog's single `definition` string holds)
 * would silently discard the rest, so the lexicon page renders this list when
 * the resolver reported split/gloss senses.
 *
 * Presentational only, like the field provenance: no `'use client'`, no data
 * access, safe in either kind of component.
 */
import type { ResolvedLexiconSense } from '@/lib/services/personal-lexicon'

export function PersonalSplitSenses({
  senses,
  className = '',
}: {
  senses?: readonly ResolvedLexiconSense[]
  className?: string
}) {
  const shown = (senses ?? []).filter(
    (sense) => sense.layer === 'personal' && sense.text.trim().length > 0,
  )
  if (shown.length === 0) return null

  return (
    <ol className={`w-full list-decimal space-y-2 pl-5 ${className}`} data-personal-senses="">
      {shown.map((sense, index) => (
        <li
          key={`${sense.entryId ?? 'personal'}-${sense.position ?? index}-${index}`}
          className="leading-relaxed"
          data-sense-position={sense.position ?? index}
        >
          <span>{sense.text}</span>
          {sense.derivedFrom?.text && sense.derivedFrom.text !== sense.text && (
            <span className="ml-2 text-xs text-muted-foreground">
              from core: {sense.derivedFrom.text}
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}

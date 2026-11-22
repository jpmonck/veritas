import type { ReactNode } from 'react'

import { scriptRuns } from '@/lib/script-language'

/**
 * Stored text rendered with every Hebrew or Greek run declared to assistive
 * technology.
 *
 * The lexicon prints text Veritas did not write — imported BDB, TBESG,
 * Gesenius, TBESH and Strong's bodies, plus its own definitions — and that text
 * mixes English prose with Greek and Hebrew citations. The document is English,
 * so without a tag a screen reader pronounces `λόγος` and `דָּבָר` in an English
 * voice in the middle of an English sentence.
 *
 * Only the run is wrapped: the English stays outside any `lang`, and no
 * element is added around a string that has no original-language character, so
 * a Spanish/English gloss renders exactly the markup it did before. `dir` is
 * deliberately not set — an inline RTL claim reorders the punctuation that
 * follows the run, which is a layout change and not a language claim.
 *
 * Presentational only: no `'use client'`, no data access, safe in either kind
 * of component. The tag mapping and the run boundaries live in
 * `lib/script-language.ts` so a new surface cannot invent its own.
 */
export function OriginalLanguageText({
  text,
  className,
  language,
}: {
  text: string
  className?: string
  /**
   * The language of the entry this text belongs to, when the caller knows it.
   * Only refines the square script (`aramaic` over the `he` default); pass it
   * for the entry's own word, not for gloss prose that may quote a cognate.
   */
  language?: string | null
}): ReactNode {
  const runs = scriptRuns(text, language)
  if (!runs.some((run) => run.tag)) return text

  // One run: keep it to a single span, so a caller that already styled the
  // text keeps the same element shape and only gains the attribute.
  if (runs.length === 1) {
    const [run] = runs
    return (
      <span className={className} lang={run.tag?.lang}>
        {run.text}
      </span>
    )
  }

  const children = runs.map((run, index) =>
    run.tag ? (
      <span key={index} lang={run.tag.lang}>
        {run.text}
      </span>
    ) : (
      run.text
    ),
  )

  if (!className) return children
  return <span className={className}>{children}</span>
}

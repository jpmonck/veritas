/**
 * The signed-in reader's own glosses on a verse's original-language words.
 *
 * Rendered under the verse text in components/bible-reader.tsx, from the
 * `personalGlosses` the chapter route attaches to its response. Only words the
 * personal layer actually answered reach this component, so an anonymous
 * reader (or a signed-in one with no matching rows) renders nothing at all.
 *
 * The conventions are the ones components/chapter-lexicon.tsx established:
 *
 *   - A personal gloss is shown verbatim next to the word, with
 *     `GlossLayerBadge` saying "Your gloss".
 *   - A suppression has no gloss text of its own. It is rendered as the word
 *     plus the badge ("Hidden by you"), never as the core sense: a hidden sense
 *     must be absent-with-a-marker, never silently swapped.
 *   - No word from the core layer is passed in, so this strip cannot repaint a
 *     word the user did not touch.
 *
 * Presentational only: no data access, no `'use client'` needed (the reader is
 * already a client component).
 */

import { scriptFor } from '@/components/chapter-lexicon'
import type { LexicalGlossResolution } from '@/lib/services/personal-lexicon'
import { GlossLayerBadge } from './gloss-layer-badge'

export interface ReaderPersonalGlossWord {
  form: string
  transliteration?: string
  strongsNumber?: string
  language: 'greek' | 'hebrew' | 'aramaic'
  /** The layer's text; empty for a suppression, whose badge is the content. */
  gloss: string
  layer: LexicalGlossResolution['layer']
  suppressedCoreGlosses: string[]
}

export function ReaderPersonalGlosses({
  words,
}: {
  words?: readonly ReaderPersonalGlossWord[]
}) {
  if (!words || words.length === 0) return null

  return (
    <div
      className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5"
      dir="ltr"
      lang="en"
      data-personal-glosses=""
    >
      {words.map((word, index) => {
        const script = scriptFor(word.language)
        const showTransliteration =
          Boolean(word.transliteration) && word.transliteration !== word.form
        return (
          <span
            key={`${word.form}-${word.strongsNumber ?? index}`}
            className="inline-flex flex-wrap items-baseline gap-1 rounded-md border border-border/60 bg-muted/40 px-1.5 py-0.5 text-xs"
          >
            <span className={`${script.className} text-sm leading-snug`} lang={script.lang} dir={script.dir}>
              {word.form}
            </span>
            {showTransliteration ? (
              <span className="text-[10px] tracking-wide text-muted-foreground" dir="ltr">
                /{word.transliteration}/
              </span>
            ) : null}
            {word.gloss ? (
              // A personal gloss is the user's own words, so it is shown as it
              // was written (no readerGloss clean-up, no merge with core).
              <span
                className="max-w-[14rem] leading-snug text-muted-foreground"
                dir="auto"
                lang="en"
                data-personal-gloss=""
              >
                {word.gloss}
              </span>
            ) : null}
            <GlossLayerBadge
              resolution={{
                layer: word.layer,
                suppressedCoreGlosses: word.suppressedCoreGlosses,
              }}
            />
          </span>
        )
      })}
    </div>
  )
}

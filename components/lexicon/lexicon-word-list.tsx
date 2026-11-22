import { OriginalLanguageText } from '@/components/original-language'
import { hasOriginalScript } from '@/lib/script-language'
import { cn } from '@/lib/utils'

/**
 * One row of a lexicon list: lemma, transliteration, gloss and its number.
 *
 * Shared by the 500-entry windows, the paginated frequency pages and the short
 * frequency head on `/lexicon`, so the three surfaces cannot drift apart in
 * markup, language tagging or mobile wrapping.
 *
 * Plain `<a href>`, never `next/link`: a 500-link document would otherwise
 * schedule 500 router prefetches, and a crawler must see exactly what a reader
 * sees with no hydration. The row styling lives on the `<ul>` as descendant
 * variants rather than on every `<li>` and `<span>`: a repeated `class` string
 * is carried twice per row — once in the HTML and once in the RSC payload — so
 * 500 copies is dead weight in one response and again over the wire.
 *
 * The lemma keeps `lang` and `dir` (f0675f5): the script tag is what makes a
 * screen reader pronounce the word in the right voice, and `dir` is only safe
 * because it sits on a run displayed on its own. The gloss stays a sibling
 * `<span>` because it is muted while the transliteration between it and the
 * lemma is not; the transliteration has no element of its own on purpose.
 */
export interface LexiconWordRow {
  strongsNumber: string
  lemma: string
  transliteration: string
  gloss: string
  frequency: number
  href: string
  lang: string
  dir: 'ltr' | 'rtl'
}

/**
 * Row styling, applied once per list instead of once per row.
 *
 * `[&_a>span:first-of-type]` is the lemma and `[&_a>span+span]` is the gloss
 * wrapper (an adjacent sibling, so it matches only when a gloss is present):
 * neither selector can touch the language spans that `OriginalLanguageText`
 * nests inside the gloss.
 */
const LIST_CLASS =
  'mt-6 grid gap-x-8 sm:grid-cols-2 [&>li]:border-b [&>li]:border-border/40 [&>li]:py-1 [&>li]:text-sm sm:[&>li]:truncate [&_a:hover]:underline [&_a>span:first-of-type]:font-serif [&_a>span+span]:text-muted-foreground [&_small]:ml-2 [&_small]:whitespace-nowrap [&_small]:text-xs [&_small]:tabular-nums [&_small]:text-muted-foreground'

export function LexiconWordList({
  entries,
  className,
}: {
  entries: readonly LexiconWordRow[]
  className?: string
}) {
  return (
    <ul className={cn(LIST_CLASS, className)}>
      {entries.map((entry) => (
        <li key={entry.strongsNumber}>
          <a href={entry.href}>
            <span lang={entry.lang} dir={entry.dir}>
              {entry.lemma || entry.strongsNumber}
            </span>
            {entry.transliteration ? ` ${entry.transliteration}` : ''}
            {entry.gloss ? (
              <span>
                {hasOriginalScript(entry.gloss) ? (
                  <>
                    {' — '}
                    <OriginalLanguageText text={entry.gloss} />
                  </>
                ) : (
                  ` — ${entry.gloss}`
                )}
              </span>
            ) : null}
            {/* One text node, not `{id}{' · '}{count}`: adjacent expression
                children each need a `<!-- -->` separator in the HTML and a
                second array slot in the RSC payload. */}
            <small>
              {`${entry.strongsNumber}${entry.frequency > 0 ? ` · ${entry.frequency.toLocaleString('en-US')}×` : ''}`}
            </small>
          </a>
        </li>
      ))}
    </ul>
  )
}

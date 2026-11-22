import type { LexiconIndexGroup } from '@/lib/seo/lexicon-index'
import { OriginalLanguageText } from '@/components/original-language'
import { hasOriginalScript } from '@/lib/script-language'

/**
 * The server-rendered index of the lexicon's most frequent words.
 *
 * These are plain `<a href>` elements, not `next/link`. The index carries ~1,500
 * links and Link prefetches every one that enters the viewport, so a reader who
 * scrolled the page would trigger ~1,500 router prefetch requests for pages
 * they never asked for. A plain anchor also renders exactly what a crawler
 * fetches, with nothing left for hydration to add.
 *
 * The per-row styling lives on the `<ul>` as descendant variants rather than on
 * every `<li>`: the classes would otherwise be repeated 1,500 times, and the
 * RSC payload the page ships carries the same markup a second time.
 */
export function LexiconIndex({ groups }: { groups: LexiconIndexGroup[] }) {
  if (groups.length === 0) return null
  const total = groups.reduce((sum, group) => sum + group.entries.length, 0)

  return (
    <section id="word-index" className="border-t border-border/60 bg-background pb-16">
      <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
        <h2 className="font-serif text-3xl">Word index</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {total.toLocaleString('en-US')} entries, the most frequent words in each language first. Every link
          below is a real HTML link to the word&rsquo;s page and needs no JavaScript; the rest of the corpus is
          listed in the sitemap.
        </p>

        {groups.map((group) => (
          <div key={group.language} className="mt-8">
            <h3 className="font-serif text-2xl">{group.label}</h3>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground">{group.note}</p>
            <ul className="mt-3 grid gap-x-8 sm:grid-cols-2 [&>li]:border-b [&>li]:border-border/40 [&>li]:py-1 [&>li]:text-sm sm:[&>li]:truncate [&_a:hover]:underline [&_small]:ml-2 [&_small]:whitespace-nowrap [&_small]:text-xs [&_small]:tabular-nums [&_small]:text-muted-foreground">
              {group.entries.map((entry) => (
                <li key={`${group.language}-${entry.strongsNumber}`}>
                  <a href={entry.href}>
                    <span className="font-serif" lang={entry.lang} dir={entry.dir}>
                      {entry.lemma}
                    </span>
                    {entry.transliteration ? ` ${entry.transliteration}` : ''}
                    {entry.gloss ? (
                      hasOriginalScript(entry.gloss) ? (
                        <span className="text-muted-foreground">
                          {' — '}
                          <OriginalLanguageText text={entry.gloss} />
                        </span>
                      ) : (
                        <span className="text-muted-foreground">{` — ${entry.gloss}`}</span>
                      )
                    ) : null}
                    <small>
                      {`${entry.strongsNumber} · ${entry.frequency.toLocaleString('en-US')}×`}
                    </small>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

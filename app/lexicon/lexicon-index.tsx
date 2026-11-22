import { LexiconWordList } from '@/components/lexicon/lexicon-word-list'
import { LEXICON_INDEX_HEAD, frequencyPath, type LexiconIndexGroup } from '@/lib/seo/lexicon-index'

/**
 * The head of the frequency list on `/lexicon`: the twelve most frequent words
 * in each language, and a link to that language's complete ranked list.
 *
 * This section used to render all 1,540 rows. That was ~1.1 MB of HTML, and the
 * RSC payload carried the same tree again, so `/lexicon` — the entry point to
 * 14,462 pages — was the heaviest document on the site. The windows already
 * enumerate every entry in Strong's order, so the index does not need a second
 * full listing to stay reachable; the complete frequency ranking now lives on
 * `/lexicon/frequency/<language>`, 250 links a page.
 *
 * The prose is careful about what this is: a head, not the whole index. The
 * full corpus stays reachable through the 40 window links below and through
 * every entry being in the sitemap.
 */
export function LexiconIndex({ groups }: { groups: LexiconIndexGroup[] }) {
  if (groups.length === 0) return null

  return (
    <section id="word-index" className="border-t border-border/60 bg-background pb-16">
      <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
        <h2 className="font-serif text-3xl">Word index</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          The most frequent words in each language, highest first — the first {LEXICON_INDEX_HEAD} of
          each list here, with the rest one click away on its own pages, 250 links at a time. Every
          entry in the corpus is also listed in Strong&rsquo;s order under{' '}
          <a href="#browse-all" className="text-foreground underline-offset-4 hover:underline">
            browse every entry
          </a>
          .
        </p>

        {groups.map((group) => (
          <div key={group.language} className="mt-8">
            <h3 className="font-serif text-2xl">{group.label}</h3>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground">{group.note}</p>
            <LexiconWordList entries={group.entries.slice(0, LEXICON_INDEX_HEAD)} className="mt-3" />
            <p className="mt-3 text-sm">
              <a
                href={frequencyPath(group.language)}
                className="text-foreground underline-offset-4 hover:underline"
              >
                All {group.entries.length} {group.label} words, by frequency →
              </a>
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

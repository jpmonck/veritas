import Link from 'next/link'

import { OriginalLanguageText } from '@/components/original-language'
import type { LexiconRelations, RelatedLexiconEntry } from '@/lib/seo/lexicon-related'
import { hasOriginalScript } from '@/lib/script-language'

/**
 * The related-entry block on a lexicon page.
 *
 * Both lists are stated relations from stored data, never inferred roots: the
 * cognate list only holds an entry whose stored lemma is one of this entry's
 * recorded cognates, and the shared-verse list only holds numbers the census
 * stores in the same verse. The sample size is printed so a reader is not told
 * a co-occurrence figure the read did not measure.
 */
export function LexiconRelated({ relations }: { relations: LexiconRelations | null }) {
  if (!relations) return null
  const { cognates, sharedVerse, sampledVerses, incomplete } = relations
  if (cognates.length === 0 && sharedVerse.length === 0) {
    if (!incomplete) return null
    return (
      <section aria-labelledby="lexicon-related" className="mt-10 border-t border-border/60 pt-6">
        <h2 id="lexicon-related" className="text-lg font-semibold text-foreground">
          Related entries
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The related-entry index could not be read just now, so nothing is being claimed either way.
        </p>
      </section>
    )
  }

  return (
    <section aria-labelledby="lexicon-related" className="mt-10 border-t border-border/60 pt-6">
      <h2 id="lexicon-related" className="text-lg font-semibold text-foreground">
        Related entries
      </h2>

      {cognates.length > 0 ? (
        <div className="mt-4">
          <h3 className="text-sm font-medium text-foreground">Cognate forms recorded with this entry</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Linked only where the stored lemma of another entry spells the recorded cognate exactly.
          </p>
          <RelatedList entries={cognates} />
        </div>
      ) : null}

      {sharedVerse.length > 0 ? (
        <div className="mt-6">
          <h3 className="text-sm font-medium text-foreground">Words stored in the same verses</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Sampled from the first {sampledVerses.length} verse{sampledVerses.length === 1 ? '' : 's'} listed
            above{sampledVerses.length > 0 ? ` (${sampledVerses.join(', ')})` : ''}, ranked by how many of
            them each word shares. This is a sample, not a corpus-wide collocation figure.
          </p>
          <RelatedList entries={sharedVerse} sampledVerses={sampledVerses.length} />
        </div>
      ) : null}

      {incomplete ? (
        <p className="mt-4 text-xs text-muted-foreground">
          One of the related-entry reads failed, so this list may be incomplete.
        </p>
      ) : null}
    </section>
  )
}

function RelatedList({
  entries,
  sampledVerses,
}: {
  entries: RelatedLexiconEntry[]
  sampledVerses?: number
}) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm">
      {entries.map((entry) => (
        <li key={entry.strongsNumber}>
          <Link href={entry.href} className="text-foreground underline-offset-4 hover:underline">
            <OriginalLanguageText text={entry.lemma || entry.strongsNumber} />
          </Link>
          {entry.transliteration ? (
            <span className="ml-1 text-muted-foreground">{entry.transliteration}</span>
          ) : null}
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
          <small className="ml-1 whitespace-nowrap text-xs tabular-nums text-muted-foreground">
            {entry.strongsNumber}
            {sampledVerses && entry.sharedVerses > 0
              ? ` · ${entry.sharedVerses} of ${sampledVerses} verses`
              : ''}
          </small>
        </li>
      ))}
    </ul>
  )
}

import { LexiconEntry, type LexiconDetail } from '@/components/lexicon-entry'
import { LexiconPassages } from '@/components/lexicon-passages'
import { LexiconRelated } from '@/components/lexicon/lexicon-related'
import { LexiconTrail } from '@/components/lexicon/lexicon-trail'
import { LexiconStudyPanel } from '@/components/word-study/lexicon-study-panel'
import { loadLexiconPassages } from '@/lib/services/lexicon-passages'
import type { LexiconPageData } from '@/lib/seo/lexicon'
import { loadLexiconRelations } from '@/lib/seo/lexicon-related'
import { entryBreadcrumbTrail } from '@/lib/seo/lexicon-ranges'
import { lexiconBreadcrumbJsonLd, lexiconJsonLd } from '@/lib/seo/lexicon'

/**
 * The lexicon entry document, shared by the plain and language-qualified
 * routes.
 *
 * `/lexicon/[strongs]` and `/lexicon/aramaic/[strongs]` render the same
 * document; only the row the page reads and the canonical it declares differ.
 * Keeping one renderer means the Aramaic reading cannot drift from the plain
 * entry — the two differ in the occurrence table they read, not in the page.
 */
export async function LexiconEntryView({
  id,
  hint,
  canonical,
  data,
}: {
  /** The normalized Strong's id, and the `[strongs]` segment the page read. */
  id: string
  /** The `?language=` hint for the client read; `aramaic` on the Aramaic page. */
  hint?: string
  /** The self-consistent canonical path this page declares. */
  canonical: string
  /** The summary the route already read; `lexiconPageData` is request-cached. */
  data: LexiconPageData
}) {
  // What the server can render: the whole entry except the occurrence index,
  // which is paged verse text and stays in the client read.
  const initialEntry: LexiconDetail = {
    ...data.entry,
    references: data.references,
    corpus: data.corpus,
  }

  // The indexable half of the occurrence index: a bounded, server-rendered
  // list of verse links. The client entry still hydrates the full index; this
  // block is what a crawler (and a reader without JavaScript) can follow.
  //
  // Latin is exempt: `lexicon_corpus_tokens` is keyed by Strong's number, and
  // Latin has none, so the read can only return an empty index whose empty
  // state would contradict the entry's own Clementine occurrences. The entry
  // renders those occurrences (with reader links) itself.
  const passages =
    data.entry.language === 'latin'
      ? null
      : await loadLexiconPassages({
          strongs: id,
          language: data.entry.language,
          strongsNumber: data.entry.strongsNumber,
          totalTokens: data.corpus?.totalTokens ?? null,
          totalVerses: data.corpus?.totalVerses ?? null,
        })

  // Relations the stored data states, not inferred roots: the entry's recorded
  // cognate spellings resolved to entries, and the other numbers stored in the
  // first three verses this page already lists. The read is cached for a day.
  const relations = await loadLexiconRelations({
    strongsNumber: data.entry.strongsNumber,
    language: data.entry.language,
    cognates: data.entry.cognates,
    verses: passages?.verses ?? [],
  })

  // The same crumbs the visible trail renders, so the BreadcrumbList and the
  // page agree: Home → Lexicon → language → range → word.
  const trail = entryBreadcrumbTrail(data.entry.language, data.entry.strongsNumber)

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <script
        type="application/ld+json"
        // The two blocks are one script: a DefinedTerm and the trail that leads
        // to it. `<` is escaped because a lemma or a definition is stored text,
        // not a string this file controls.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            lexiconJsonLd(data.entry, canonical),
            lexiconBreadcrumbJsonLd(data.entry, canonical, trail),
          ]).replace(/</g, '\\u003c'),
        }}
      />
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <LexiconTrail
          language={data.entry.language}
          strongsNumber={data.entry.strongsNumber}
          lemma={data.entry.lemma}
        />
        <LexiconEntry strongs={id} language={hint} initialEntry={initialEntry} />
        <LexiconPassages index={passages} />
        <LexiconRelated relations={relations} />
        {/*
          Additive and deliberately outside the entry article: a private study
          panel is not lexicography, and keeping it out of components/lexicon-entry.tsx
          also avoids colliding with the in-flight work on that file.
        */}
        <LexiconStudyPanel strongs={id} language={hint} />
      </div>
    </div>
  )
}

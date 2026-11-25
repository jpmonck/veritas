/**
 * Pure href builders for the lexicon.
 *
 * Kept in its own module, with no imports, because two client components
 * (`components/lexicon-browser.tsx`, `components/chapter-lexicon.tsx`) render
 * entry links. `lib/seo/lexicon.ts` imports the Supabase-backed catalog for
 * metadata, and importing it from a client component would pull the server
 * read into the browser bundle.
 *
 * Nothing here emits a query string. Measured 2026-11-24 (Search Console,
 * `www.veritasapp.au`): 15,459 URLs sat in "Discovered — currently not
 * indexed" while the sitemap advertised 28,167, and ~12,700 of the gap were
 * query-string variants this module's callers emitted as links — one
 * `/study?q=…` and one `/lexicon/<id>?language=…` per entry. A `?` that
 * reappears here re-opens that queue, so the language switch is a path
 * segment.
 */

/**
 * The real address of an entry, including the language segment that selects
 * it.
 *
 * The segment only matters for Aramaic. Aramaic rows are filed under the
 * Hebrew numbering, so `/lexicon/H1005` opens the Hebrew row and only
 * `/lexicon/aramaic/H1005` reaches the Aramaic one. Greek, Hebrew and Latin
 * rows are the only row under their number, so they need no segment.
 *
 * The Aramaic page renders the same word (639 of the 641 Aramaic rows carry a
 * lemma and definition identical to the Hebrew row under the same number) and
 * declares `/lexicon/H####` as its canonical, because one word should have one
 * indexable address. `app/lexicon/[strongs]/page.tsx` permanently redirects
 * the old `?language=aramaic` spelling here.
 */
export function lexiconPath(strongs: string, language?: string): string {
  const id = encodeURIComponent(strongs)
  return language === 'aramaic'
    ? `/lexicon/aramaic/${id}`
    : `/lexicon/${id}`
}

/**
 * The href a page should emit when it links an entry it did not open itself.
 *
 * Only Aramaic names a different row than the plain URL does, so only Aramaic
 * takes the segment. `lib/seo/lexicon-href.test.ts` pins the absence of every
 * other hint.
 */
export function lexiconEntryHref(strongsNumber: string, language?: string): string {
  return lexiconPath(strongsNumber, language === 'aramaic' ? 'aramaic' : undefined)
}

/**
 * The browse hub an entry belongs to.
 *
 * Aramaic has no hub of its own (its rows are filed under the Hebrew
 * numbering, and the Aramaic reading canonicalises to the plain entry), so an
 * Aramaic entry's trail leads to the Hebrew hub — which is what the page's own
 * breadcrumb says. Linking `/lexicon?language=aramaic` instead gave every
 * entry page one more query-string URL to discover.
 */
export function lexiconHubHref(language?: string): string {
  if (language === 'greek') return '/lexicon/greek'
  if (language === 'latin') return '/lexicon/latin'
  return '/lexicon/hebrew'
}

/**
 * The address of one corpus analysis view.
 *
 * `/lexicon/analysis` is the Hebrew view and stays the page's own canonical
 * address, because it is the one already advertised and linked. Aramaic and
 * Greek are different figures over different corpora, so they are documents of
 * their own rather than a filter on the Hebrew page: they take a path segment,
 * declare themselves canonical, and join the sitemap. The old
 * `?language=…` spelling is permanently redirected to these paths, and
 * `/lexicon/analysis/hebrew` is redirected to the bare page so one view keeps
 * one address.
 */
export function analysisPath(language?: string): string {
  return language === 'aramaic' || language === 'greek'
    ? `/lexicon/analysis/${language}`
    : '/lexicon/analysis'
}

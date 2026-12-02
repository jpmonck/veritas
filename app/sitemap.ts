import type { MetadataRoute } from 'next'

import {
  DOC_PATHS,
  LIBRARY_ROUTES,
  STATIC_ROUTES,
  educationRoutes,
  lexiconBrowseRoutes,
  lexiconRoutes,
  libraryCorpusRoutes,
  librarySectionRoutes,
  type SitemapRoute,
} from '@/lib/seo/sitemap-sources'
import { chapterRoutes } from '@/lib/seo/chapter-sitemap'
import { lexiconFrequencyRoutes } from '@/lib/seo/lexicon-index'
import { siteUrl } from '@/lib/site'

/**
 * A single sitemap, regenerated at most once a day.
 *
 * The corpus counts are 5,599 Greek + 8,723 Hebrew words (the 641 Aramaic rows
 * reuse Hebrew numbers, and their `/lexicon/aramaic/…` reading canonicalises to
 * the plain entry, so they add no unique URL), plus 40 curated Latin entries,
 * 3,096 lessons, the historical works' 6,224 printed book openings, chapters
 * and articles (3,738 of them the Summa's and 683 the City of God's, which
 * merged Dods Vol. I and Vol. II on 2026-11-23) and ~48 editorial pages. That
 * is comfortably below Google's 50,000-URL / 50 MB per-file limit, so
 * `generateSitemaps` sharding would add complexity without buying anything.
 *
 * `revalidate` makes the generated XML an ISR route: the Supabase read happens
 * on the build/regeneration pass, not on every crawler request.
 */
export const revalidate = 86400

/** Google's ceiling, with headroom so the file is never invalid. */
const MAX_URLS_PER_SITEMAP = 50_000
const URL_BUDGET = MAX_URLS_PER_SITEMAP - 1_000

function toEntry(route: SitemapRoute): MetadataRoute.Sitemap[number] {
  return {
    url: siteUrl(route.path),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
    // Only real dates: a blog post's publication date, or the `updated_at` of
    // the row a page renders (lexicon entries, historical units and their work
    // and author pages). Nothing is stamped with the render time — a `lastmod`
    // that moves on every request teaches a crawler to ignore the field.
    ...(route.lastModified ? { lastModified: route.lastModified } : {}),
  }
}

// Corpus reads are the sitemap's I/O. The lexicon list is memoised for the
// life of the render so a rebuild of the XML does not re-page 15k rows.
let lexiconRoutesPromise: Promise<SitemapRoute[]> | null = null
let lexiconRoutesCache: SitemapRoute[] | null = null

async function resolveLexiconRoutes(): Promise<SitemapRoute[]> {
  if (lexiconRoutesCache) return lexiconRoutesCache
  if (!lexiconRoutesPromise) lexiconRoutesPromise = lexiconRoutes()
  lexiconRoutesCache = await lexiconRoutesPromise
  return lexiconRoutesCache
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: MetadataRoute.Sitemap = [
    ...STATIC_ROUTES.map(toEntry),
    ...DOC_PATHS.map((pathname) =>
      toEntry({ path: pathname, changeFrequency: 'monthly', priority: 0.5 }),
    ),
    ...educationRoutes().map(toEntry),
    // The lexicon browse hubs and range pages. Without these, the 14,362
    // entry URLs have no crawlable parent and most are sitemap-only.
    ...(await lexiconBrowseRoutes()).map(toEntry),
    // The ranked frequency list. It is indexable and linked from `/lexicon`,
    // so it is served either way; naming it keeps the sitemap complete. A read
    // failure propagates: a sitemap that silently loses a source is worse than
    // one that is not regenerated, and a static route keeps serving the last
    // complete copy when a regeneration throws.
    ...(await lexiconFrequencyRoutes()).map(toEntry),
    // The chapter passage pages. Without these the reader's richest content
    // still has no indexable address; see docs/audits/2026-11-21-indexing.md.
    ...chapterRoutes().map(toEntry),
    // The library index and its era shelves, plus one URL per work and per
    // author. Without the work URLs the full-text pages have no sitemap entry.
    ...LIBRARY_ROUTES.map(toEntry),
    ...(await libraryCorpusRoutes()).map(toEntry),
    // A work whose source prints parts, questions and articles contributes one
    // URL per printed unit; the chunks of the works that were never re-sliced
    // stay out, because a chunk boundary is the importer's, not the text's.
    ...(await librarySectionRoutes()).map(toEntry),
  ]

  for (const route of await resolveLexiconRoutes()) {
    routes.push(toEntry(route))
  }

  // A duplicate `loc` makes a sitemap invalid. Keep the first entry, which is
  // the highest-priority one because static routes are added first.
  const seen = new Set<string>()
  const unique = routes.filter((route) => {
    if (seen.has(route.url)) return false
    seen.add(route.url)
    return true
  })

  if (unique.length > URL_BUDGET) {
    console.warn(
      `sitemap: ${unique.length} URLs is over the ${MAX_URLS_PER_SITEMAP} limit; ` +
        `truncating to ${URL_BUDGET}. Split with generateSitemaps.`,
    )
    return unique.slice(0, URL_BUDGET)
  }

  return unique
}

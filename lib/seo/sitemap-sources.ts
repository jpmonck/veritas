import type { SupabaseClient } from '@supabase/supabase-js'
import { seoCorpusClient } from '@/lib/seo/corpus-client'
import { LANGUAGE_COURSES, lessonPath } from '@/lib/language-courses'
import { ERA_ORDER } from '@/lib/library/eras'
import { authorPath, eraPath, sectionPath, slugify, workPath } from '@/lib/library/paths'
import { DOCS_SLUGS } from '@/lib/seo'
import { lexiconBrowsePaths } from '@/lib/seo/lexicon-ranges'
import { tolerateSitemapSourceFailure } from '@/lib/seo/sitemap-offline'
import { curatedLatinIds } from '@/lib/services/latin-lexicon'
import { normalizeStrongsId } from '@/lib/services/strongs'

/**
 * Content inventory for app/sitemap.ts.
 *
 * The lexicon corpus lives in Supabase, so it is fetched once when the sitemap
 * is generated (build time) and then cached by the sitemap route's revalidate
 * window. The rest of the site is static/typed data and is free.
 */

type ChangeFrequency =
  | 'always'
  | 'hourly'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'never'

export type SitemapRoute = {
  path: string
  changeFrequency: ChangeFrequency
  priority: number
  /** Supplied only where a real publication date exists. */
  lastModified?: string
}

/**
 * Public pages that are neither lexicon entries nor language lessons.
 *
 * Deliberately absent:
 * - `/study` — the same chat as `/`, canonicalised there.
 * - `/words` and `/words/[strongs_number]` — the Greek-only predecessor of
 *   `/lexicon`, canonicalised there.
 * - `/word` — a translation chooser; the header links to `/word/read`.
 * - `/api-access*` — removed: it advertised an API key programme that does not
 *   exist (no key issuance or verification anywhere in the codebase).
 * - `/search/cosmic` — its corpus has no rows, so an empty result page is not
 *   advertised to crawlers until it can answer.
 * - `/capture` and `/settings` — account-scoped.
 * - `/community/discussion/*`, `/community/group/*` — user-generated and not
 *   enumerable.
 * - `/admin/*`, `/api/*`.
 */
export const STATIC_ROUTES: SitemapRoute[] = [
  { path: '/', changeFrequency: 'monthly', priority: 1 },
  // The education section's only index. It answered 404 until 2026-11-21 while
  // every course home and lesson was advertised, so the section had no crawlable
  // parent. It links all five course surfaces, each of which now lists every
  // lesson it owns.
  { path: '/education', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/lexicon', changeFrequency: 'monthly', priority: 0.9 },
  // The analysis page is a reader surface in its own right (deterministic
  // collocation over the whole corpus) and it was the one lexicon sub-route
  // missing from the sitemap.
  { path: '/lexicon/analysis', changeFrequency: 'monthly', priority: 0.7 },
  // The Aramaic and Greek analysis documents. They used to be `?language=…`
  // variants of the page above, which canonicalised to it, so their figures
  // could be discovered but never indexed as themselves. `/lexicon/analysis` is
  // the Hebrew view and keeps the bare address already advertised;
  // `/lexicon/analysis/hebrew` redirects here, so it is not a sitemap URL.
  { path: '/lexicon/analysis/aramaic', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/lexicon/analysis/greek', changeFrequency: 'monthly', priority: 0.6 },
  // The index of the 1,189 chapter pages. They were advertised per URL but
  // nothing listed them, so a crawl reached the first one only at depth 5
  // (measured 2026-11-24). `/read` is their parent: 66 books, each with its
  // chapter numbers, every link an address the sitemap already advertises.
  { path: '/read', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/word/read', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/translate', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/create', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/for-pastors', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/for-students', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/research-guides', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/research-guides/grammatical-historical', changeFrequency: 'yearly', priority: 0.6 },
  { path: '/research-guides/historical-timeline', changeFrequency: 'yearly', priority: 0.6 },
  { path: '/research-guides/intertextual-analysis', changeFrequency: 'yearly', priority: 0.6 },
  { path: '/research-guides/word-studies', changeFrequency: 'yearly', priority: 0.6 },
  { path: '/documentation', changeFrequency: 'monthly', priority: 0.6 },
  // Provenance: which lexicon each entry comes from, and under what licence.
  // It is the page that makes the corpus claims checkable, which is the
  // property this site is actually selling.
  { path: '/credits', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/contributing', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/community', changeFrequency: 'weekly', priority: 0.5 },
  { path: '/search', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/search/semantic', changeFrequency: 'monthly', priority: 0.3 },
  // The index both posts link back to; it answered 404 until 2026-11-23.
  { path: '/blog', changeFrequency: 'yearly', priority: 0.6 },
  {
    path: '/blog/why-original-languages',
    changeFrequency: 'yearly',
    priority: 0.6,
    lastModified: '2026-11-26',
  },
  {
    path: '/blog/ai-theological-integrity',
    changeFrequency: 'yearly',
    priority: 0.6,
    lastModified: '2026-11-26',
  },
  { path: '/education/systematic-theology', changeFrequency: 'monthly', priority: 0.6 },
]

/**
 * The `/docs` guides that declare `robots: { index: false, follow: true }`.
 *
 * Both describe features the app does not ship. Their page.tsx says so, and
 * keeps them out of the index while leaving them reachable from
 * `/documentation`. Advertising them in the sitemap is a contradiction Google
 * reports back as "Excluded by 'noindex' tag", so they are filtered out here.
 * `tests/seo/sitemap.test.ts` pins the filter; the two page files remain the
 * declaration of intent.
 */
export const NOINDEX_DOC_PATHS: readonly string[] = [
  '/docs/comparative-theology',
  '/docs/theological-debate',
]

/**
 * The library's own surfaces: the index and its four era shelves.
 *
 * These are static and always answer. The per-work and per-author routes are
 * derived from the corpus (`libraryCorpusRoutes` below) so the sitemap cannot
 * advertise a work the database no longer holds, nor miss one a concurrent
 * import added. Authors are advertised at their canonical reader address
 * (`/scholar/historical-texts/<author>`), the same namespace as their works;
 * the older `/explore/authors/<author>` addresses redirect there.
 */
export const LIBRARY_ROUTES: SitemapRoute[] = [
  { path: '/explore', changeFrequency: 'monthly', priority: 0.8 },
  // The scholar landing page names both halves of the shelf (the historical
  // reader and the library) and is where `/explore` sends a reader who wants
  // primary sources. It was self-canonical, answered 200 and was reachable in
  // two clicks, but no sitemap entry named it — the only live static page the
  // 2026-11-24 indexation audit found outside the sitemap.
  { path: '/scholar', changeFrequency: 'monthly', priority: 0.6 },
  // The listing the works themselves were advertised under before `/explore`
  // existed: 65 works by era, each with a blurb, and its canonical is itself.
  // `/explore` links it as "Browse the same works as a library, shelf by
  // shelf", so leaving it out gave every child a crawlable page but the parent
  // none — the same orphaned-index shape `/education` and `/blog` had.
  { path: '/scholar/historical-texts', changeFrequency: 'monthly', priority: 0.7 },
  ...ERA_ORDER.map(
    (era): SitemapRoute => ({
      path: eraPath(era),
      changeFrequency: 'monthly',
      priority: 0.6,
    }),
  ),
]

type HistoricalPair = {
  author: string
  title: string
  /**
   * The row's `updated_at`. The work and author URLs take the newest stamp of
   * their own rows, so the sitemap can state a real modification date instead
   * of the render time — a request-time `lastmod` teaches a crawler that the
   * dates mean nothing.
   */
  updatedAt?: string | null
}

/** A W3C date (`YYYY-MM-DD`) for a stored timestamp, or `null` when unusable. */
function isoDay(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim() === '') return null
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return null
  return parsed.toISOString().slice(0, 10)
}

/** The later of two W3C dates. */
function laterDay(current: string | null, candidate: string | null): string | null {
  if (!candidate) return current
  if (!current) return candidate
  return candidate > current ? candidate : current
}

/**
 * Work and author URLs for one `(author, work title)` pair per work.
 *
 * Pure so the route shape can be tested without a database. It dedupes: a work
 * contributes one URL, and an author contributes one URL however many works
 * they wrote. Empty slugs are skipped rather than emitted as `/…//`.
 *
 * Authors share the reader namespace with their works, so a single derivation
 * keeps both namespaces complete: a newly imported author is advertised the
 * moment their first row is readable.
 */
export function libraryRoutesForPairs(pairs: readonly HistoricalPair[]): SitemapRoute[] {
  // Two passes: the newest stamp per work and per author, then the same
  // interleaved order the sitemap has always emitted (work, then its author).
  const workLast = new Map<string, string | null>()
  const authorLast = new Map<string, string | null>()
  for (const pair of pairs) {
    const authorSlug = slugify(pair.author)
    const workSlug = slugify(pair.title)
    if (!authorSlug || !workSlug) continue
    const stamp = isoDay(pair.updatedAt)
    const workKey = `${authorSlug}\u001f${workSlug}`
    workLast.set(workKey, laterDay(workLast.get(workKey) ?? null, stamp))
    authorLast.set(authorSlug, laterDay(authorLast.get(authorSlug) ?? null, stamp))
  }

  const routes: SitemapRoute[] = []
  const works = new Set<string>()
  const authors = new Set<string>()

  for (const pair of pairs) {
    const authorSlug = slugify(pair.author)
    const workSlug = slugify(pair.title)
    if (!authorSlug || !workSlug) continue

    const workKey = `${authorSlug}\u001f${workSlug}`
    if (!works.has(workKey)) {
      works.add(workKey)
      const stamp = workLast.get(workKey) ?? null
      routes.push({
        path: workPath(authorSlug, workSlug),
        changeFrequency: 'yearly',
        priority: 0.5,
        ...(stamp ? { lastModified: stamp } : {}),
      })
    }

    if (!authors.has(authorSlug)) {
      authors.add(authorSlug)
      const stamp = authorLast.get(authorSlug) ?? null
      routes.push({
        path: authorPath(authorSlug),
        changeFrequency: 'yearly',
        priority: 0.4,
        ...(stamp ? { lastModified: stamp } : {}),
      })
    }
  }

  return routes
}

/** One readable row of `historical_texts`, as the section sitemap reads it. */
export type HistoricalSectionRow = {
  author: string | null
  work_title: string | null
  book_number: number | null
  chapter_number: number | null
  section_number: number | null
  /** The row's own modification time; absent in older callers and fixtures. */
  updated_at?: string | null
}

function ordinal(value: number | null): number | null {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null
}

/**
 * The printed units of every work whose source was sliced into chapters.
 *
 * A work qualifies when it has at least one row with a real `chapter_number` or
 * `section_number`: a flat import leaves every chapter at 0 (its `book_number`
 * is a chunk ordinal, not a printed book), so it contributes nothing here and
 * keeps the "one work URL, no chunk URLs" treatment. For a qualifying work
 * every row is a real page — a book opening (`/book/0`), a chapter
 * (`/book/chapter`) or an article (`/book/chapter/article`) — and each row's
 * address is exactly the path the page's own canonical names.
 *
 * The two-level works (City of God, Confessions, On Christian Doctrine, the
 * Trinity, the homilies, Newman, …) contribute their book/chapter pages; the
 * Summa contributes 3,738 rows (5 + 613 + 3,120).
 */
export function librarySectionRoutesForRows(
  rows: readonly HistoricalSectionRow[],
): SitemapRoute[] {
  type WorkUnits = {
    authorSlug: string
    workSlug: string
    hasUnits: boolean
    paths: Map<string, string | null>
  }
  const works = new Map<string, WorkUnits>()

  for (const row of rows) {
    const author = String(row.author ?? '').trim()
    const title = String(row.work_title ?? '').trim()
    const bookNumber = ordinal(row.book_number)
    const chapterNumber = ordinal(row.chapter_number)
    const sectionNumber = ordinal(row.section_number)
    if (!author || !title || bookNumber === null || chapterNumber === null || sectionNumber === null) {
      continue
    }
    const authorSlug = slugify(author)
    const workSlug = slugify(title)
    if (!authorSlug || !workSlug) continue

    const key = `${authorSlug}\u001f${workSlug}`
    const work = works.get(key) ?? {
      authorSlug,
      workSlug,
      hasUnits: false,
      paths: new Map<string, string | null>(),
    }
    if (chapterNumber > 0 || sectionNumber > 0) work.hasUnits = true
    const path = sectionPath(authorSlug, workSlug, bookNumber, chapterNumber, sectionNumber)
    work.paths.set(path, laterDay(work.paths.get(path) ?? null, isoDay(row.updated_at)))
    works.set(key, work)
  }

  const routes: SitemapRoute[] = []
  for (const work of works.values()) {
    if (!work.hasUnits) continue
    for (const path of [...work.paths.keys()].sort()) {
      const stamp = work.paths.get(path) ?? null
      routes.push({
        path,
        changeFrequency: 'yearly',
        priority: 0.4,
        ...(stamp ? { lastModified: stamp } : {}),
      })
    }
  }
  return routes
}

/**
 * A corpus read that fails must not shorten the sitemap.
 *
 * Every reader below used to `return []` on a PostgREST error, so a transient
 * failure at build time published a valid-looking document that was silently
 * missing a whole source — 121 work/author URLs, or all 10,278 section URLs —
 * with nothing but a `console.warn`. Measured 2026-12-03: the frequency source
 * was dropped this way by a render that had no Next data cache, and the
 * resulting 29,148 `<loc>` looked like a corpus change on a tree whose real
 * count is 29,156. The sitemap's contract is that its count equals the derived
 * terms, so the only honest outcomes are a complete document or no
 * regeneration; a static route keeps serving its last complete copy when a
 * regeneration throws.
 *
 * CI's offline build sets `SITEMAP_OFFLINE_BUILD=1` (see
 * `lib/seo/sitemap-offline.ts`): under that explicit flag the failure is
 * logged and the caller omits the source, because the CI artifact is a
 * discarded smoke test. Every other build still throws here.
 */
function readFailure(source: string, message: string): never {
  throw new Error(`Sitemap: could not read ${source}: ${message}`)
}

/**
 * The corpus half of the library sitemap.
 *
 * `historical_texts` is read with the same anonymous client the lexicon uses,
 * so the sitemap does not depend on a request-scoped cookie client. Rows are
 * paged because PostgREST caps a response at the project's max-rows setting.
 * The 99 pre-provenance duplicate rows are excluded exactly as the reader
 * excludes them.
 */
export async function libraryCorpusRoutes(): Promise<SitemapRoute[]> {
  const client = seoCorpusClient()
  if (!client) {
    console.warn('Sitemap: Supabase is not configured; library work URLs were skipped.')
    return []
  }

  const pairs: HistoricalPair[] = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await client
      .from('historical_texts')
      .select('author, work_title, updated_at')
      .not('import_key', 'is', null)
      .order('author')
      .order('work_title')
      .order('id')
      .range(from, from + PAGE_SIZE - 1)

    if (error) {
      if (tolerateSitemapSourceFailure('historical_texts (works)', error.message)) return []
      readFailure('historical_texts (works)', error.message)
    }
    if (!data || data.length === 0) break

    for (const row of data as Array<{ author: string | null; work_title: string | null; updated_at?: string | null }>) {
      const author = String(row.author ?? '').trim()
      const title = String(row.work_title ?? '').trim()
      if (author && title) pairs.push({ author, title, updatedAt: row.updated_at ?? null })
    }

    if (data.length < PAGE_SIZE) break
  }

  return libraryRoutesForPairs(pairs)
}

/**
 * The article-level half of the library sitemap.
 *
 * Read with the same predicates the reader applies: `import_key` is set (the
 * pre-provenance duplicates are not pages) and `prose_length` is null or
 * positive (a stored appendix row is not a section and would 404). The rows are
 * paged because PostgREST caps a response at the project's max-rows setting.
 * The table holds ~4,000 rows today; only the Summa's 3,738 become URLs, and
 * the derivation is in `librarySectionRoutesForRows` so it is testable without
 * a database.
 */
export async function librarySectionRoutes(): Promise<SitemapRoute[]> {
  const client = seoCorpusClient()
  if (!client) {
    console.warn('Sitemap: Supabase is not configured; historical section URLs were skipped.')
    return []
  }

  const rows: HistoricalSectionRow[] = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await client
      .from('historical_texts')
      .select('author, work_title, book_number, chapter_number, section_number, updated_at')
      .not('import_key', 'is', null)
      // The reader's READABLE_PROSE predicate, repeated here because lib/ must
      // not import from app/. A row with prose_length = 0 is stored appendix.
      .or('prose_length.is.null,prose_length.gt.0')
      .order('author')
      .order('work_title')
      .order('book_number')
      .order('chapter_number')
      .order('section_number')
      .order('id')
      .range(from, from + PAGE_SIZE - 1)

    if (error) {
      if (tolerateSitemapSourceFailure('historical_texts (sections)', error.message)) return []
      readFailure('historical_texts (sections)', error.message)
    }
    if (!data || data.length === 0) break

    for (const row of data as HistoricalSectionRow[]) rows.push(row)

    if (data.length < PAGE_SIZE) break
  }

  return librarySectionRoutesForRows(rows)
}

/**
 * /docs/* has no index route; each guide is its own page.tsx. The slug list is
 * shared with the docs pages' own metadata (lib/seo.ts) so the sitemap cannot
 * advertise a guide that no longer exists.
 */
export const DOC_PATHS = DOCS_SLUGS.map((slug) => `/docs/${slug}`).filter(
  (pathname) => !NOINDEX_DOC_PATHS.includes(pathname),
)

/** Course homes can change as lessons are added; a finished lesson does not. */
export function educationRoutes(): SitemapRoute[] {
  const routes: SitemapRoute[] = []

  for (const course of LANGUAGE_COURSES) {
    routes.push({
      path: lessonPath(course.id),
      changeFrequency: 'monthly',
      priority: 0.7,
    })
    for (const lesson of course.lessons) {
      routes.push({
        path: lessonPath(course.id, lesson.slug),
        changeFrequency: 'yearly',
        priority: 0.5,
      })
    }
  }

  return routes
}

const PAGE_SIZE = 1000

/** A Strong's id is a letter plus digits. */
const STRONGS_ID = /^[GH]\d+$/

async function lexiconTableIds(
  client: SupabaseClient,
  table: 'greek_words' | 'hebrew_words',
): Promise<Array<{ id: string; updatedAt: string | null }>> {
  const ids: Array<{ id: string; updatedAt: string | null }> = []

  // PostgREST caps a response at 1000 rows by default, so page explicitly.
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await client
      .from(table)
      .select('strongs_number, updated_at')
      .order('strongs_number', { ascending: true })
      .range(from, from + PAGE_SIZE - 1)

    if (error) {
      if (tolerateSitemapSourceFailure(table, error.message)) return []
      readFailure(table, error.message)
    }
    if (!data || data.length === 0) break

    for (const row of data as Array<{ strongs_number: string | null; updated_at?: string | null }>) {
      const id = normalizeStrongsId(String(row.strongs_number ?? ''))
      // A number must be a letter plus digits. Anything else has no entry
      // page — the bare `H` row that this guard was written for was deleted on
      // 2026-11-23 as a duplicate of H8674, but a future import can reintroduce
      // a malformed number and it must not become a `/lexicon/…` URL.
      if (STRONGS_ID.test(id)) ids.push({ id, updatedAt: row.updated_at ?? null })
    }

    if (data.length < PAGE_SIZE) break
  }

  return ids
}

/**
 * Curated Latin entries only.
 *
 * latin-clementine.json holds 46,255 Vulgate forms. The 46,215 uncurated forms
 * are servable and searchable as of 2026-12-05, but they carry no curated
 * gloss; listing them would nearly quadruple the sitemap with thin pages and
 * re-open the crawl-budget problem AGENTS.md documents. Their entry pages
 * declare `noindex, follow`, and only the 40 curated entries are advertised.
 */
function latinLexiconIds(): string[] {
  try {
    return curatedLatinIds()
      .map((id) => normalizeStrongsId(id))
      .filter((id) => /^L\d+$/.test(id))
  } catch (error) {
    console.warn('Sitemap: curated Latin lexicon unavailable:', error)
    return []
  }
}

/**
 * The lexicon browse indexes.
 *
 * Three language hubs and one page per 500-number window: the complete link
 * graph the sitemap-only entry tail was missing. They are read from the same
 * ids the entry list uses, so a range page advertised here cannot be a window
 * the corpus does not have. No `lastmod`: a range page's content changes only
 * when an import runs, and there is no date for that.
 */
export async function lexiconBrowseRoutes(): Promise<SitemapRoute[]> {
  const paths = await lexiconBrowsePaths()
  return paths.map((path) => ({
    path,
    changeFrequency: path.split('/').length === 3 ? 'monthly' : 'yearly',
    priority: path.split('/').length === 3 ? 0.5 : 0.4,
  }))
}

/**
 * Canonical lexicon detail URLs, with the entry row's own modification date.
 *
 * Aramaic words are filed under the Hebrew numbering and `/lexicon/H####`
 * resolves to the Hebrew entry first. `/lexicon/aramaic/H####` serves the
 * Aramaic reading and declares the plain entry as its canonical (measured
 * 2026-11-25: 639 of 641 rows are the same lemma and definition, and the
 * remainder differ only in pointing), so the 641 Aramaic rows add no unique
 * canonical URL and are intentionally not appended here.
 *
 * `lastModified` is `greek_words`/`hebrew_words.updated_at`, which the imports
 * write on every row they touch (measured 2026-11-24: 8,723 Hebrew rows span
 * 2025-11-07 to 2026-11-17, 5,599 Greek rows 2026-10-17 to 2026-11-21). It is
 * the row's real age, not the render time, so a crawler can trust it.
 */
export async function lexiconRoutes(): Promise<SitemapRoute[]> {
  const client = seoCorpusClient()
  if (!client) {
    console.warn('Sitemap: Supabase is not configured; lexicon URLs were skipped.')
    return []
  }

  const byId = new Map<string, string | null>()

  for (const table of ['greek_words', 'hebrew_words'] as const) {
    for (const entry of await lexiconTableIds(client, table)) {
      byId.set(entry.id, laterDay(byId.get(entry.id) ?? null, isoDay(entry.updatedAt)))
    }
  }

  for (const id of latinLexiconIds()) byId.set(normalizeStrongsId(id), null)

  return [...byId.entries()].map(([id, last]) => ({
    path: `/lexicon/${encodeURIComponent(id)}`,
    changeFrequency: 'yearly' as const,
    priority: 0.5,
    ...(last ? { lastModified: last } : {}),
  }))
}

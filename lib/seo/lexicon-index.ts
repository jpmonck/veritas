import { unstable_cache } from 'next/cache'
import type { SupabaseClient } from '@supabase/supabase-js'
import { seoCorpusClient } from '@/lib/seo/corpus-client'

import { headGloss, lexiconPath } from '@/lib/seo/lexicon'
import type { SitemapRoute } from '@/lib/seo/sitemap-sources'
import { curatedLatinIds, getLatinLexiconEntry } from '@/lib/services/latin-lexicon'
import { normalizeStrongsId } from '@/lib/services/strongs'

/**
 * The crawlable entry index served on `/lexicon`.
 *
 * Why this exists
 * ---------------
 * The sitemap lists 14,362 `/lexicon/[strongs]` URLs, but a sitemap is a
 * discovery hint, not crawl demand. A page nothing links to is fetched late, if
 * at all, and the long tail sits at "Crawled — currently not indexed". This
 * module reads the entries a reader is most likely to want — the most frequent
 * words in each language — so `/lexicon` can serve real `<a href>` links to
 * them in the first HTML response, with no JavaScript.
 *
 * What is linked, and what is not
 * -------------------------------
 * Only rows the entry page can actually serve are returned:
 *
 *  · the id must be the canonical key a `/lexicon/<id>` URL is resolved with
 *    (`normalizeStrongsId`). A row stored under a non-canonical id —
 *    `hebrew_words` holds one bare `H` row — would 404 there, so it is skipped
 *    rather than linked. A link to a missing entry is worse than no link.
 *  · rows with no recorded frequency are excluded: the list claims to be
 *    ordered by frequency, so a zero cannot appear in it.
 *  · Aramaic is linked with its `/lexicon/aramaic/<id>` path. All 641 Aramaic
 *    rows are filed under the Hebrew numbering and every one of those numbers
 *    also exists in `hebrew_words`, so a plain `/lexicon/H####` URL opens the
 *    Hebrew row; the language path opens the Aramaic reading. That page
 *    declares the plain entry as its canonical (the two rows are the same word
 *    for 639 of 641 numbers), so the sitemap advertises the plain entry only.
 *  · Latin is NOT ranked against the Strong's tables. It has no Strong's
 *    numbers and no morphology; its 40 curated headwords come from the same
 *    local Clementine Vulgate file the browser and the sitemap use.
 *
 * The bound is deliberate. The whole corpus stays reachable through the
 * sitemap; this index links each language's most frequent words because 14k
 * links in one document would be a slow page and would dilute, not concentrate,
 * the crawl demand it exists to create.
 */

export const LEXICON_INDEX_LIMIT = 500

/**
 * How many rows each language keeps on `/lexicon` itself.
 *
 * The page is the entry point to 14,362 entries and the largest listing on the
 * site; 1,540 rows made it ~1.1 MB plus the RSC copy. Twelve per language is
 * enough to show what the index is and link the rest.
 */
export const LEXICON_INDEX_HEAD = 12

export type LexiconIndexLanguage = 'hebrew' | 'greek' | 'aramaic' | 'latin'

export interface LexiconIndexEntry {
  strongsNumber: string
  lemma: string
  transliteration: string
  /** The head gloss, cut to a link-sized budget; empty when the row has none. */
  gloss: string
  frequency: number
  /** The canonical entry URL, including the Aramaic language hint. */
  href: string
  /** BCP 47 tag for the lemma's script, so the browser picks the right font. */
  lang: string
  dir: 'ltr' | 'rtl'
}

export interface LexiconIndexGroup {
  language: LexiconIndexLanguage
  label: string
  /** One sentence saying what this list covers and, for Aramaic/Latin, what it is not. */
  note: string
  entries: LexiconIndexEntry[]
}

export type StrongsLanguage = Exclude<LexiconIndexLanguage, 'latin'>

const TABLES: Record<StrongsLanguage, string> = {
  hebrew: 'hebrew_words',
  greek: 'greek_words',
  aramaic: 'aramaic_words',
}

const LABELS: Record<LexiconIndexLanguage, string> = {
  hebrew: 'Hebrew',
  greek: 'Greek',
  aramaic: 'Aramaic',
  latin: 'Latin',
}

const SCRIPT: Record<LexiconIndexLanguage, { lang: string; dir: 'ltr' | 'rtl' }> = {
  hebrew: { lang: 'he', dir: 'rtl' },
  aramaic: { lang: 'arc', dir: 'rtl' },
  greek: { lang: 'grc', dir: 'ltr' },
  latin: { lang: 'la', dir: 'ltr' },
}

const CANONICAL_STRONGS = /^[HG]\d+$/

export interface WordRow {
  strongs_number: string | null
  lemma: string | null
  transliteration: string | null
  definition: string | null
  frequency: number | null
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function entryFor(
  language: LexiconIndexLanguage,
  fields: Omit<LexiconIndexEntry, 'href' | 'lang' | 'dir'>,
): LexiconIndexEntry {
  return {
    ...fields,
    href: lexiconPath(fields.strongsNumber, language === 'aramaic' ? 'aramaic' : undefined),
    ...SCRIPT[language],
  }
}

/**
 * The rows an index group may link, in the order they were read.
 *
 * Exported so the "never link an id the entry page cannot resolve" rule is
 * testable without a database. The entry page looks a row up with
 * `normalizeStrongsId`, so a row stored under any other spelling would 404:
 * `hebrew_words` holds one bare `H` row, and an id with a leading zero would
 * resolve to a different key than the one stored.
 */
export function strongsIndexEntries(
  language: StrongsLanguage,
  rows: readonly WordRow[],
): LexiconIndexEntry[] {
  const entries: LexiconIndexEntry[] = []
  const seen = new Set<string>()

  for (const row of rows) {
    const stored = text(row.strongs_number)
    const id = normalizeStrongsId(stored)
    if (!CANONICAL_STRONGS.test(id) || id !== stored) continue
    if (seen.has(id)) continue

    const frequency = typeof row.frequency === 'number' ? row.frequency : 0
    if (frequency <= 0) continue
    seen.add(id)

    entries.push(
      entryFor(language, {
        strongsNumber: id,
        lemma: text(row.lemma),
        transliteration: text(row.transliteration),
        gloss: headGloss(text(row.definition), 44),
        frequency,
      }),
    )
  }

  return entries
}

async function readStrongsGroup(
  client: SupabaseClient,
  language: StrongsLanguage,
  limit: number,
): Promise<LexiconIndexGroup | null> {
  const { data, error } = await client
    .from(TABLES[language])
    .select('strongs_number, lemma, transliteration, definition, frequency')
    .gt('frequency', 0)
    .order('frequency', { ascending: false })
    .order('strongs_number', { ascending: true })
    .limit(limit)

  if (error) {
    console.warn(`Lexicon index: could not read ${TABLES[language]}:`, error.message)
    return null
  }

  const entries = strongsIndexEntries(language, (data ?? []) as WordRow[])

  const label = LABELS[language]
  const note =
    language === 'aramaic'
      ? `The ${entries.length} most frequent Aramaic words, highest first. Aramaic shares the Hebrew numbering, so these links use /lexicon/aramaic/<number> to open the Aramaic reading rather than the Hebrew row filed under the same number.`
      : `The ${entries.length} most frequent ${label} words in the corpus, highest first, by the occurrence count recorded with each entry.`

  return { language, label, note, entries }
}

/**
 * The 40 curated Latin headwords, ordered by their recorded Vulgate count.
 *
 * They are deliberately not mixed into a frequency ranking with the three
 * Strong's languages: the ids are `L####`, the counts are the Vulgate corpus's
 * own, and there is no Strong's number or morphology behind any of them.
 */
function readLatinGroup(limit: number): LexiconIndexGroup {
  const entries: LexiconIndexEntry[] = []
  for (const id of curatedLatinIds()) {
    const entry = getLatinLexiconEntry(id)
    if (!entry) continue
    entries.push(
      entryFor('latin', {
        strongsNumber: entry.strongsNumber,
        lemma: entry.lemma,
        transliteration: entry.transliteration,
        gloss: headGloss(entry.definition, 44),
        frequency: entry.frequency,
      }),
    )
  }

  entries.sort(
    (left, right) =>
      right.frequency - left.frequency ||
      left.lemma.localeCompare(right.lemma) ||
      left.strongsNumber.localeCompare(right.strongsNumber),
  )
  const shown = entries.slice(0, limit)

  return {
    language: 'latin',
    label: LABELS.latin,
    note: `All ${shown.length} curated Latin headwords from the Clementine Vulgate, ordered by their recorded Vulgate occurrences. Latin has no Strong's numbers and no morphology, so these entries are not part of the Strong's index.`,
    entries: shown,
  }
}

async function readIndex(limit: number): Promise<LexiconIndexGroup[]> {
  const client = seoCorpusClient()
  const groups: LexiconIndexGroup[] = []

  if (client) {
    const results = await Promise.all([
      readStrongsGroup(client, 'hebrew', limit),
      readStrongsGroup(client, 'greek', limit),
      readStrongsGroup(client, 'aramaic', limit),
    ])
    for (const group of results) {
      if (group && group.entries.length > 0) groups.push(group)
    }
  } else {
    console.warn('Lexicon index: Supabase is not configured; the entry index was skipped.')
  }

  const latin = readLatinGroup(limit)
  if (latin.entries.length > 0) groups.push(latin)

  return groups
}

/**
 * The reads are cached in Next's data cache, not just in this process: the root
 * layout reads the UI-language cookie, so every page renders per request and a
 * module-level cache would be rebuilt by each cold instance. Ten minutes bounds
 * how long a cached empty read from a transient outage could last, while entry
 * ids and counts only move when an import runs.
 *
 * The cached function reads no request data (no cookies, no headers), which is
 * the condition `unstable_cache` requires.
 */
const cachedIndex = unstable_cache(readIndex, ['lexicon-frequency-index'], {
  revalidate: 600,
  tags: ['lexicon-index'],
})

/**
 * `unstable_cache` needs Next's incremental cache and throws this invariant
 * when there is none. `/sitemap.xml` derives its frequency URLs from this list
 * (`lexiconFrequencyRoutes`), so a render outside a build — a script measuring
 * the sitemap, a test, a static export — used to lose all eight of them and
 * still look like a successful render. Measured 2026-12-03: a bare `tsx`
 * render served 29,148 `<loc>`, the production route 29,156, and the eight
 * difference was exactly this throw swallowed by `app/sitemap.ts`.
 */
function isMissingIncrementalCache(error: unknown): boolean {
  return error instanceof Error && error.message.includes('incrementalCache missing')
}

/**
 * The index groups, Hebrew first. A language whose read fails is omitted
 * rather than rendered as an empty claim (see `readStrongsGroup`), and a total
 * failure returns `[]` so the page renders exactly as it did before the index
 * existed.
 *
 * A missing Next data cache is not a read failure: the same capped reads
 * answer it, so the list is computed uncached instead of vanishing. Every
 * other error keeps propagating, because a page or sitemap that silently
 * drops a language is the failure this guard exists to prevent.
 */
export async function loadLexiconIndex(
  limit: number = LEXICON_INDEX_LIMIT,
): Promise<LexiconIndexGroup[]> {
  try {
    return await cachedIndex(limit)
  } catch (error) {
    if (isMissingIncrementalCache(error)) return readIndex(limit)
    throw error
  }
}

/* ------------------------------------------------------------------ *
 * The paginated frequency index
 * ------------------------------------------------------------------ */

/**
 * The complete frequency list used to be rendered on `/lexicon` itself: 1,540
 * rows, ~1.1 MB of HTML plus the RSC copy of the same tree. It now lives on its
 * own paginated children so the index page can stay a light hub: 3 language
 * links, 40 window links and a short head of each language's frequency list.
 *
 * Pagination is per language, at 250 links a page, so one document carries at
 * most a quarter of what `/lexicon` used to. The windows already enumerate
 * every entry, so moving this list costs no reachability (see
 * `docs/audits/2026-11-22-lexicon-weight.md`).
 *
 * Page 1 is the bare language path — `/lexicon/frequency/hebrew` — and pages 2+
 * are `/lexicon/frequency/hebrew/2`. One URL per page, no duplicate spelling.
 */
export const LEXICON_FREQUENCY_PATH = '/lexicon/frequency'

export const LEXICON_FREQUENCY_PAGE_SIZE = 250

export const FREQUENCY_LANGUAGE_ORDER: readonly LexiconIndexLanguage[] = [
  'hebrew',
  'greek',
  'aramaic',
  'latin',
]

export interface LexiconFrequencyPage {
  language: LexiconIndexLanguage
  label: string
  note: string
  /** 1-based page number. */
  page: number
  pages: number
  /** Rows in this language's whole list (bounded by `LEXICON_INDEX_LIMIT`). */
  total: number
  /** Global rank of the page's first row, 1-based. */
  from: number
  /** Global rank of the page's last row, 1-based. */
  to: number
  entries: LexiconIndexEntry[]
}

export interface LexiconFrequencySummary {
  language: LexiconIndexLanguage
  label: string
  note: string
  count: number
  pages: number
  path: string
}

export function isFrequencyLanguage(value: string): value is LexiconIndexLanguage {
  return (FREQUENCY_LANGUAGE_ORDER as readonly string[]).includes(value)
}

export function frequencyPageCount(
  total: number,
  size: number = LEXICON_FREQUENCY_PAGE_SIZE,
): number {
  if (!Number.isFinite(total) || total <= 0 || size <= 0) return 0
  return Math.ceil(total / size)
}

/** `/lexicon/frequency/<language>` — page 1 of that language's list. */
export function frequencyPath(language: LexiconIndexLanguage): string {
  return `${LEXICON_FREQUENCY_PATH}/${language}`
}

/** The canonical URL for a page: page 1 has no numeric suffix. */
export function frequencyPagePath(
  language: LexiconIndexLanguage,
  page: number,
): string {
  const base = frequencyPath(language)
  return page <= 1 ? base : `${base}/${page}`
}

/**
 * One page of one language's frequency list, or `null` when the page number is
 * outside the list. Pure, so the arithmetic is testable without a database.
 */
export function frequencyPageOf(
  group: LexiconIndexGroup,
  page: number,
  size: number = LEXICON_FREQUENCY_PAGE_SIZE,
): LexiconFrequencyPage | null {
  const pages = frequencyPageCount(group.entries.length, size)
  if (!Number.isSafeInteger(page) || page < 1 || page > pages) return null
  const start = (page - 1) * size
  const entries = group.entries.slice(start, start + size)
  if (entries.length === 0) return null
  return {
    language: group.language,
    label: group.label,
    note: group.note,
    page,
    pages,
    total: group.entries.length,
    from: start + 1,
    to: start + entries.length,
    entries,
  }
}

/** The language cards on `/lexicon/frequency`. */
export function frequencySummaries(groups: readonly LexiconIndexGroup[]): LexiconFrequencySummary[] {
  const order = (language: LexiconIndexLanguage) => FREQUENCY_LANGUAGE_ORDER.indexOf(language)
  return [...groups]
    .sort((left, right) => order(left.language) - order(right.language))
    .map((group) => ({
      language: group.language,
      label: group.label,
      note: group.note,
      count: group.entries.length,
      pages: frequencyPageCount(group.entries.length),
      path: frequencyPath(group.language),
    }))
}

/** One language's whole frequency list, or `null` when the read failed. */
export async function loadFrequencyGroup(
  language: LexiconIndexLanguage,
): Promise<LexiconIndexGroup | null> {
  const groups = await loadLexiconIndex(LEXICON_INDEX_LIMIT)
  return groups.find((group) => group.language === language) ?? null
}

export type FrequencyResolution =
  | { kind: 'invalid' }
  | { kind: 'unavailable' }
  | { kind: 'ok'; page: LexiconFrequencyPage }

/**
 * Resolve a `/lexicon/frequency/<language>[/<page>]` URL.
 *
 * Three outcomes the route must tell apart, matching `resolveBrowseRange`: a
 * page number the list does not have is a 404; a failed read is a 200
 * "unavailable" page, because the list may exist and a 404 would read as the
 * section being deleted; a leading zero or non-integer (`/2.5`, `/02`) is
 * invalid, so page 1 can never become a second URL for the same document.
 */
export async function resolveFrequencyPage(
  language: string,
  page = 1,
  size: number = LEXICON_FREQUENCY_PAGE_SIZE,
): Promise<FrequencyResolution> {
  if (!isFrequencyLanguage(language)) return { kind: 'invalid' }
  if (!Number.isSafeInteger(page) || page < 1) return { kind: 'invalid' }

  const group = await loadFrequencyGroup(language)
  if (!group) return { kind: 'unavailable' }

  const resolved = frequencyPageOf(group, page, size)
  if (!resolved) return { kind: 'invalid' }
  return { kind: 'ok', page: resolved }
}

/** Title and description for a frequency page, kept here so the route is thin. */
export function frequencyPageTitle(page: LexiconFrequencyPage): string {
  return `${page.label} words ${page.from}\u2013${page.to} of ${page.total}, by frequency | Veritas`
}

/**
 * The frequency list's own URLs, for the sitemap.
 *
 * These pages are indexable, server-rendered, and linked from `/lexicon` — but
 * they were left out of the sitemap on the argument that every row they list is
 * already advertised as an entry. A page that answers 200, carries its own
 * title and is linked from a crawled page is discovered whether or not the
 * sitemap names it, so withholding it only meant it arrived as an unlisted
 * extra. Naming the nine URLs (hub, four first pages, four second pages) makes
 * the sitemap describe the surface the site actually serves.
 */
export async function lexiconFrequencyRoutes(): Promise<SitemapRoute[]> {
  const routes: SitemapRoute[] = [
    { path: LEXICON_FREQUENCY_PATH, changeFrequency: 'monthly', priority: 0.4 },
  ]
  const groups = await loadLexiconIndex(LEXICON_INDEX_LIMIT)
  for (const group of groups) {
    for (let page = 1; page <= frequencyPageCount(group.entries.length); page += 1) {
      routes.push({
        path: frequencyPagePath(group.language, page),
        changeFrequency: 'monthly',
        priority: 0.3,
      })
    }
  }
  return routes
}

export function frequencyPageDescription(page: LexiconFrequencyPage): string {
  return `The ${page.label} words ranked ${page.from} to ${page.to} of ${page.total} by how often they occur in the corpus, each a real link to its entry with definition, reference works and verses.`
}

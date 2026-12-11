import { unstable_cache } from 'next/cache'
import { seoCorpusClient } from '@/lib/seo/corpus-client'

import { headGloss, lexiconPath } from '@/lib/seo/lexicon'
import { tolerateSitemapSourceFailure } from '@/lib/seo/sitemap-offline'
import {
  curatedLatinIds,
  getLatinLexiconEntry,
  isCuratedLatinId,
} from '@/lib/services/latin-lexicon'
import { normalizeStrongsId } from '@/lib/services/strongs'

/**
 * The crawlable, complete index of the lexicon.
 *
 * Why this exists
 * ---------------
 * The sitemap advertises 14,362 `/lexicon/[strongs]` URLs, and `/lexicon`
 * links 1,551 of them — the most frequent words in each language. Everything
 * else was reachable only from the sitemap, which is a discovery hint, not
 * crawl demand: the shape that stays "Discovered — currently not indexed".
 * This module enumerates the **whole** corpus in real server-rendered
 * `<a href>` links, split into Strong's-number ranges so no single document
 * carries more than 500 links.
 *
 * The unit of navigation is a fixed numeric window (`LEXICON_RANGE_SIZE`). The
 * windows are derived from the rows the entry page can actually serve, so the
 * index cannot advertise a number that resolves to a 404, and a range page can
 * never be empty: a window that holds no entry is not emitted.
 *
 * Aramaic has no separate index. All 641 Aramaic rows are filed under the
 * Hebrew numbering and every one of those numbers also exists in
 * `hebrew_words`, so `/lexicon/H####` is the sitemap URL and the plain page is
 * what a crawler should index. Aramaic entries are reached through the Hebrew
 * ranges, and the hub says so.
 *
 * The Aramaic reading has a real path of its own (`/lexicon/aramaic/H####`,
 * the replacement for the old `?language=aramaic` spelling), and that page
 * declares `/lexicon/H####` as its canonical: measured 2026-11-25, 639 of the
 * 641 Aramaic rows are word-for-word the Hebrew row under the same number, so
 * two indexable addresses for one word would be duplicate content. Nothing
 * here needs to know about the Aramaic path — the Hebrew windows link the
 * canonical entry, which is what the sitemap advertises.
 *
 * Cache shape
 * -----------
 * Two cached reads, both deliberately small: the id list for a language
 * (~60 KB of one column) and one window's 500 link rows (~100 KB). Caching a
 * whole language's rows in one entry would put a few megabytes into one cache
 * item, above the size the data cache reliably stores, and a failed cache write
 * would make every range request re-read the whole table.
 */

/** Links per range page. 500 keeps a document near 100 KB rather than 1 MB. */
export const LEXICON_RANGE_SIZE = 500

export const LEXICON_BROWSE_ORDER = ['hebrew', 'greek', 'latin'] as const

export type LexiconBrowseLanguage = (typeof LEXICON_BROWSE_ORDER)[number]

export type LexiconScript = { lang: string; dir: 'ltr' | 'rtl' }

export interface LexiconBrowseEntry {
  strongsNumber: string
  lemma: string
  transliteration: string
  gloss: string
  frequency: number
  href: string
  lang: string
  dir: 'ltr' | 'rtl'
}

export interface LexiconRange {
  /** Numeric lower bound, also the URL segment: `/lexicon/hebrew/501`. */
  key: number
  from: number
  to: number
  count: number
  path: string
  /** Display label, e.g. `H501–H1000`. */
  label: string
}

export interface LexiconBrowseSummary {
  language: LexiconBrowseLanguage
  label: string
  /** Link text that stays truthful for an Aramaic entry filed under H. */
  trailLabel: string
  letter: 'H' | 'G' | 'L'
  path: string
  count: number
  ranges: LexiconRange[]
  note: string
}

interface LanguageDefinition {
  table: 'hebrew_words' | 'greek_words' | null
  script: LexiconScript
  note: string
}

const LANGUAGES: Record<LexiconBrowseLanguage, LanguageDefinition> = {
  hebrew: {
    table: 'hebrew_words',
    script: { lang: 'he', dir: 'rtl' },
    note: 'Every H-numbered entry, in Strong\u2019s order. Aramaic words are filed under the same numbering, so they appear here too; a number that exists in both opens its Hebrew entry unless a page asks for the Aramaic one.',
  },
  greek: {
    table: 'greek_words',
    script: { lang: 'grc', dir: 'ltr' },
    note: 'Every G-numbered entry, in Strong\u2019s order. The lemma, transliteration and gloss are stored with each entry; the reference works are on the entry page.',
  },
  latin: {
    table: null,
    script: { lang: 'la', dir: 'ltr' },
    note: 'The forty curated Latin headwords Veritas has defined, from the Clementine Vulgate. Latin has no Strong\u2019s numbers and no morphology, so they are a separate set, not part of the Greek or Hebrew numbering. Every other attested Clementine form can be opened from search or by its /lexicon/L#### address; those pages carry the corpus\u2019s own occurrence count and Whitaker\u2019s Words where it reads the form, and are not listed here.',
  },
}

const LABELS: Record<LexiconBrowseLanguage, { label: string; trailLabel: string; letter: 'H' | 'G' | 'L' }> = {
  hebrew: { label: 'Hebrew and Aramaic', trailLabel: 'Hebrew', letter: 'H' },
  greek: { label: 'Greek', trailLabel: 'Greek', letter: 'G' },
  latin: { label: 'Latin', trailLabel: 'Latin', letter: 'L' },
}

const CANONICAL_STRONGS = /^[HGL]\d+$/
const CANONICAL_STRONGS_NO_LATIN = /^[HG]\d+$/

/** The numeric part of a Strong's id, or `null` when it has none. */
export function strongsOrdinal(id: string): number | null {
  const match = /^([HGL])(\d+)$/.exec(id.trim().toUpperCase())
  if (!match) return null
  const value = Number(match[2])
  return Number.isFinite(value) && value > 0 ? value : null
}

/** The range a number belongs to: the lower bound of its fixed window. */
export function rangeKeyFor(strongs: string): number | null {
  const ordinal = strongsOrdinal(strongs)
  if (ordinal === null) return null
  return Math.floor((ordinal - 1) / LEXICON_RANGE_SIZE) * LEXICON_RANGE_SIZE + 1
}

/** The fixed window end that names a Strong's-numbered range. */
function fixedRangeEnd(key: number): number {
  return key + LEXICON_RANGE_SIZE - 1
}

/**
 * The highest Latin id the curated set actually puts in a window.
 *
 * Hebrew and Greek windows are *names* for Strong's fixed, sparse and external
 * numbering: `H501–H1000` says which numbers the window covers, not that 500
 * entries exist. Latin ids are assigned densely by this repo from `L0001`, so
 * its window must state a bound that is real. Before this, the one Latin
 * window was labelled `L0001–L0500` while holding 40 entries. The curated file
 * is local and already loaded by every Latin page, so the label costs no read.
 */
function latinRangeEnd(key: number): number {
  let end = key
  for (const id of curatedLatinIds()) {
    const ordinal = strongsOrdinal(id)
    if (ordinal === null) continue
    if (ordinal >= key && ordinal < key + LEXICON_RANGE_SIZE) end = Math.max(end, ordinal)
  }
  return end
}

/**
 * `rangeLabel('H', 501)` is `H501–H1000`; `rangeLabel('L', 1)` is the curated
 * set's own bound (`L0001–L0040`), never a window size the set does not fill.
 * `lastOrdinal` lets a caller with the window's ids at hand pass the real end.
 */
export function rangeLabel(letter: 'H' | 'G' | 'L', key: number, lastOrdinal?: number): string {
  const pad = (value: number) => (letter === 'L' ? String(value).padStart(4, '0') : String(value))
  const end = letter === 'L' ? Math.max(key, lastOrdinal ?? latinRangeEnd(key)) : fixedRangeEnd(key)
  return `${letter}${pad(key)}\u2013${letter}${pad(end)}`
}

export function browseLanguagePath(language: LexiconBrowseLanguage): string {
  return `/lexicon/${language}`
}

export function browseRangePath(language: LexiconBrowseLanguage, key: number): string {
  return `${browseLanguagePath(language)}/${key}`
}

/** The hub for an entry's numbering. Aramaic uses the Hebrew set. */
export function browseLanguageForEntry(language: string): LexiconBrowseLanguage {
  if (language === 'greek') return 'greek'
  if (language === 'latin') return 'latin'
  return 'hebrew'
}

export function browseTrailLabel(language: string): string {
  if (language === 'aramaic') return 'Aramaic'
  return LABELS[browseLanguageForEntry(language)].trailLabel
}

export interface BrowseCrumb {
  name: string
  path: string
}

/**
 * The crumbs between `/lexicon` and a word: its language hub and its range.
 *
 * Returned as data so the visible trail and the BreadcrumbList JSON-LD are
 * built from one function and cannot disagree about the path a crawler sees.
 * A number with no ordinal yields the hub alone.
 */
export function entryBreadcrumbTrail(language: string, strongsNumber: string): BrowseCrumb[] {
  const hub = browseLanguageForEntry(language)
  const key = rangeKeyFor(strongsNumber)
  const trail: BrowseCrumb[] = [{ name: browseTrailLabel(language), path: browseLanguagePath(hub) }]
  if (key !== null) {
    // The Latin windows list the curated 40 only. An uncurated Clementine form
    // may have a servable entry page, but `/lexicon/latin/11001` is not a
    // window the hub publishes, so the page's trail stops at the hub instead
    // of linking a path that 404s.
    if (language === 'latin' && !isCuratedLatinId(strongsNumber)) return trail
    trail.push({ name: rangeLabel(browseLanguageLetter(hub), key), path: browseRangePath(hub, key) })
  }
  return trail
}

/** The Strong's letter a browse language is numbered with. */
export function browseLanguageLetter(language: LexiconBrowseLanguage): 'H' | 'G' | 'L' {
  return LABELS[language].letter
}

export function isLexiconBrowseLanguage(value: string): value is LexiconBrowseLanguage {
  return (LEXICON_BROWSE_ORDER as readonly string[]).includes(value)
}

type RawWordRow = {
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
  language: LexiconBrowseLanguage,
  fields: Omit<LexiconBrowseEntry, 'href' | 'lang' | 'dir'>,
): LexiconBrowseEntry {
  return {
    ...fields,
    href: lexiconPath(fields.strongsNumber),
    ...LANGUAGES[language].script,
  }
}

/**
 * The rows a browse list may link.
 *
 * The only rule is that `/lexicon/<id>` must resolve: the id has to be the key
 * `normalizeStrongsId` produces and the row has to be stored under it. Unlike
 * the frequency index, a zero frequency is kept — these 400 zero-frequency rows
 * are advertised in the sitemap and are exactly the entries the browse index
 * exists to reach.
 */
export function strongsBrowseEntries(
  language: Exclude<LexiconBrowseLanguage, 'latin'>,
  rows: readonly RawWordRow[],
): LexiconBrowseEntry[] {
  const entries: LexiconBrowseEntry[] = []
  const seen = new Set<string>()

  for (const row of rows) {
    const stored = text(row.strongs_number)
    const id = normalizeStrongsId(stored)
    if (!CANONICAL_STRONGS_NO_LATIN.test(id) || id !== stored) continue
    if (seen.has(id)) continue
    seen.add(id)

    entries.push(
      entryFor(language, {
        strongsNumber: id,
        lemma: text(row.lemma),
        transliteration: text(row.transliteration),
        gloss: headGloss(text(row.definition), 44),
        frequency: typeof row.frequency === 'number' ? row.frequency : 0,
      }),
    )
  }

  return sortEntries(entries)
}

/** Numeric Strong's order; a text sort would put G1000 before G2. */
function sortEntries(entries: LexiconBrowseEntry[]): LexiconBrowseEntry[] {
  return entries.sort(
    (left, right) =>
      (strongsOrdinal(left.strongsNumber) ?? 0) - (strongsOrdinal(right.strongsNumber) ?? 0) ||
      left.strongsNumber.localeCompare(right.strongsNumber),
  )
}

/**
 * Fold an ordered entry list into non-empty fixed windows.
 *
 * Pure and exported so the range arithmetic (every entry in exactly one range,
 * every range non-empty, no gap at a window edge) is testable without a
 * database.
 */
export function buildLexiconRanges(
  language: LexiconBrowseLanguage,
  ids: readonly string[],
): LexiconRange[] {
  const counts = new Map<number, number>()
  const lastOrdinals = new Map<number, number>()
  for (const id of ids) {
    const key = rangeKeyFor(id)
    if (key === null) continue
    counts.set(key, (counts.get(key) ?? 0) + 1)
    if (language !== 'latin') continue
    const ordinal = strongsOrdinal(id)
    if (ordinal !== null) lastOrdinals.set(key, Math.max(lastOrdinals.get(key) ?? key, ordinal))
  }

  const letter = LABELS[language].letter
  return [...counts.entries()]
    .sort((left, right) => left[0] - right[0])
    .map(([key, count]) => {
      // Latin's window end is the highest curated ordinal in it; a Strong's
      // window keeps its fixed numeric bound, which is a name, not a count.
      const last = language === 'latin' ? lastOrdinals.get(key) ?? key : undefined
      return {
        key,
        from: key,
        to: language === 'latin' ? last ?? key : fixedRangeEnd(key),
        count,
        path: browseRangePath(language, key),
        label: rangeLabel(letter, key, last),
      }
    })
}

/**
 * The curated Latin rows.
 *
 * `curatedLatinIds()` is the same 40 ids the sitemap advertises, and the local
 * file is the same one the entry page reads, so a link here cannot miss.
 */
export function latinBrowseEntries(): LexiconBrowseEntry[] {
  const entries: LexiconBrowseEntry[] = []
  const seen = new Set<string>()

  for (const raw of curatedLatinIds()) {
    const id = normalizeStrongsId(raw)
    if (!CANONICAL_STRONGS.test(id) || seen.has(id)) continue
    const entry = getLatinLexiconEntry(id)
    if (!entry) continue
    seen.add(id)
    entries.push(
      entryFor('latin', {
        strongsNumber: id,
        lemma: entry.lemma,
        transliteration: entry.transliteration,
        gloss: headGloss(entry.definition, 44),
        frequency: entry.frequency,
      }),
    )
  }

  return sortEntries(entries)
}

function summaryFromIds(
  language: LexiconBrowseLanguage,
  ids: readonly string[],
): LexiconBrowseSummary {
  return {
    language,
    label: LABELS[language].label,
    trailLabel: LABELS[language].trailLabel,
    letter: LABELS[language].letter,
    path: browseLanguagePath(language),
    count: ids.length,
    ranges: buildLexiconRanges(language, ids),
    note: LANGUAGES[language].note,
  }
}

/** PostgREST caps a response at 1,000 rows, so the read pages explicitly. */
const PAGE_SIZE = 1_000
/** Ids per `.in()` query, so the request URL stays short. */
const ID_CHUNK = 200

/**
 * Every id a language can serve, in numeric order.
 *
 * One column per row: `/lexicon`, the hubs and the sitemap need the range map,
 * not 14,000 lemmas. This is also the list a range page uses to decide which
 * rows to read, so a range cannot contain a number that is not served.
 */
export async function readLexiconBrowseIds(
  language: LexiconBrowseLanguage,
): Promise<string[] | null> {
  if (language === 'latin') {
    return latinBrowseEntries().map((entry) => entry.strongsNumber)
  }

  const client = seoCorpusClient()
  if (!client) {
    console.warn('Lexicon browse: Supabase is not configured; the browse index was skipped.')
    return null
  }
  const table = LANGUAGES[language].table
  if (!table) return null

  const ids: string[] = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await client
      .from(table)
      .select('strongs_number')
      .order('strongs_number', { ascending: true })
      .range(from, from + PAGE_SIZE - 1)

    if (error) {
      console.warn(`Lexicon browse: could not read ${table}:`, error.message)
      return null
    }
    if (!data || data.length === 0) break

    for (const row of data as Array<{ strongs_number: string | null }>) {
      const stored = text(row.strongs_number)
      const id = normalizeStrongsId(stored)
      if (CANONICAL_STRONGS_NO_LATIN.test(id) && id === stored) ids.push(id)
    }

    if (data.length < PAGE_SIZE) break
  }

  return ids.sort(
    (left, right) => (strongsOrdinal(left) ?? 0) - (strongsOrdinal(right) ?? 0),
  )
}

/**
 * One window's link rows.
 *
 * `idsKey` is the window's ids joined by commas, so the cache key is the exact
 * window: an id set that changes on import gets a fresh read, and the value
 * stays at ≤ 500 link rows rather than a whole language.
 */
async function readRangeRows(
  language: LexiconBrowseLanguage,
  key: number,
  idsKey: string,
): Promise<LexiconBrowseEntry[] | null> {
  const ids = idsKey ? idsKey.split(',') : []
  if (ids.length === 0) return []

  if (language === 'latin') {
    return latinBrowseEntries().filter((entry) => rangeKeyFor(entry.strongsNumber) === key)
  }

  const client = seoCorpusClient()
  if (!client) return null
  const table = LANGUAGES[language].table
  if (!table) return null

  const rows: RawWordRow[] = []
  for (let start = 0; start < ids.length; start += ID_CHUNK) {
    const chunk = ids.slice(start, start + ID_CHUNK)
    const { data, error } = await client
      .from(table)
      .select('strongs_number, lemma, transliteration, definition, frequency')
      .in('strongs_number', chunk)

    if (error) {
      console.warn(`Lexicon browse: could not read ${table} ${key}:`, error.message)
      return null
    }
    rows.push(...((data ?? []) as RawWordRow[]))
  }

  return strongsBrowseEntries(language, rows).filter((entry) => ids.includes(entry.strongsNumber))
}

const cachedIds = unstable_cache(readLexiconBrowseIds, ['lexicon-browse-ids'], {
  revalidate: 86_400,
  tags: ['lexicon-browse'],
})

const cachedRangeRows = unstable_cache(readRangeRows, ['lexicon-browse-range'], {
  revalidate: 86_400,
  tags: ['lexicon-browse'],
})

/**
 * Every language's range map, in page order. A language whose read failed is
 * omitted rather than rendered as an empty section.
 */
export async function loadLexiconBrowseSummaries(): Promise<LexiconBrowseSummary[]> {
  const results = await Promise.all(LEXICON_BROWSE_ORDER.map((language) => loadLexiconBrowseSummary(language)))
  return results.filter((summary): summary is LexiconBrowseSummary => summary !== null)
}

/** One language's range map, or `null` when the read failed. */
export async function loadLexiconBrowseSummary(
  language: LexiconBrowseLanguage,
): Promise<LexiconBrowseSummary | null> {
  const ids = await cachedIds(language)
  if (!ids) return null
  return summaryFromIds(language, ids)
}

export interface LexiconRangePageData {
  summary: LexiconBrowseSummary
  range: LexiconRange
  entries: LexiconBrowseEntry[]
}

/**
 * One range page's data.
 *
 * A `null` return is a read failure and must not become a 404 — the range may
 * exist. A `range: null` inside a non-null result means the read succeeded and
 * the key is not a window the corpus has, which is a genuine 404.
 */
export async function loadLexiconRange(
  language: LexiconBrowseLanguage,
  key: number,
): Promise<{ summary: LexiconBrowseSummary; range: LexiconRange | null; entries: LexiconBrowseEntry[] } | null> {
  const ids = await cachedIds(language)
  if (!ids) return null

  const summary = summaryFromIds(language, ids)
  const range = summary.ranges.find((item) => item.key === key) ?? null
  if (!range) return { summary, range: null, entries: [] }

  const windowIds = ids.filter((id) => rangeKeyFor(id) === key)
  const entries = await cachedRangeRows(language, key, windowIds.join(','))
  if (!entries) return null

  return { summary, range, entries }
}

/** Title and description for a language hub, kept here so the route is thin. */
export function browseHubTitle(summary: LexiconBrowseSummary): string {
  if (summary.language === 'latin') {
    return `Latin lexicon: the ${summary.count.toLocaleString('en-US')} curated entries | Veritas`
  }
  return `${summary.label} lexicon: all ${summary.count.toLocaleString('en-US')} entries by Strong\u2019s number | Veritas`
}

export function browseHubDescription(summary: LexiconBrowseSummary): string {
  if (summary.language === 'latin') {
    return `The ${summary.count.toLocaleString('en-US')} curated Latin entries in the Veritas lexicon, listed in curated order across ${summary.ranges.length} range${summary.ranges.length === 1 ? '' : 's'}. Each range page links its entries directly, with no JavaScript needed; other attested Clementine forms are looked up by spelling and are not listed here.`
  }
  return `Every ${summary.label} entry in the Veritas lexicon, ${summary.count.toLocaleString('en-US')} in all, listed in Strong\u2019s-number order across ${summary.ranges.length} ranges. Each range page links its entries directly, with no JavaScript needed.`
}

export function browseRangeTitle(summary: LexiconBrowseSummary, range: LexiconRange): string {
  return `${summary.label} lexicon ${range.label}: ${range.count.toLocaleString('en-US')} entries | Veritas`
}

export function browseRangeDescription(summary: LexiconBrowseSummary, range: LexiconRange): string {
  const body =
    summary.language === 'latin'
      ? 'each linking to its definition and its Clementine Vulgate occurrences'
      : 'each linking to its definition, reference works and occurrence verses'
  return `${range.label}: ${range.count.toLocaleString('en-US')} of the ${summary.count.toLocaleString('en-US')} ${summary.label} entries, ${body}.`
}

export type BrowseRangeResolution =
  | { kind: 'invalid' }
  | { kind: 'unavailable' }
  | { kind: 'ok'; summary: LexiconBrowseSummary; range: LexiconRange; entries: LexiconBrowseEntry[] }

/**
 * Resolve a `[range]` URL segment for a route.
 *
 * Three outcomes the pages must tell apart: a key the corpus does not have is a
 * 404; a failed read is a 200 "unavailable" page, because the range may exist
 * and a 404 would tell a crawler the index was deleted; a leading zero or a
 * non-integer is invalid, so `/lexicon/hebrew/0501` can never become a second
 * URL for `/lexicon/hebrew/501`.
 */
export async function resolveBrowseRange(
  language: LexiconBrowseLanguage,
  rawRange: string,
): Promise<BrowseRangeResolution> {
  if (!/^[1-9]\d*$/.test(rawRange)) return { kind: 'invalid' }
  const key = Number(rawRange)
  if (!Number.isSafeInteger(key)) return { kind: 'invalid' }

  const data = await loadLexiconRange(language, key)
  if (!data) return { kind: 'unavailable' }
  if (!data.range) return { kind: 'invalid' }

  return { kind: 'ok', summary: data.summary, range: data.range, entries: data.entries }
}

/** All hub and range paths, for the sitemap. */
export async function lexiconBrowsePaths(): Promise<string[]> {
  const paths: string[] = []
  for (const language of LEXICON_BROWSE_ORDER) {
    paths.push(browseLanguagePath(language))
    const ids = await readLexiconBrowseIds(language)
    // This list is sitemap-only, and a language that loses its ids would lose
    // every one of its window URLs (19 for Hebrew, 20 for Greek) with no
    // signal. The page-facing `loadLexiconBrowseSummary` keeps the softer
    // "omit the language" behaviour; the sitemap must be complete or absent.
    // The lone exception is the CI offline build, whose discarded artifact
    // cannot read the corpus; see `lib/seo/sitemap-offline.ts`.
    if (!ids) {
      if (tolerateSitemapSourceFailure(`the ${language} lexicon ids`, 'the browse read returned no ids')) {
        continue
      }
      throw new Error(`Sitemap: could not read the ${language} lexicon ids`)
    }
    for (const range of buildLexiconRanges(language, ids)) paths.push(range.path)
  }
  return paths
}

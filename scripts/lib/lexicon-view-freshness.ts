/**
 * Pure helpers for the `lexicon_word_verses` freshness check.
 *
 * WHY THIS MODULE EXISTS
 *
 * `public.lexicon_word_verses` is a materialised view over
 * `lexicon_corpus_tokens`. Nothing refreshes it automatically, and two
 * different pages read it:
 *
 *   - `/lexicon/analysis` reads the view through `lexicon_cluster_seeds`,
 *     `lexicon_concentration_outliers` and `lexicon_corpus_verses`.
 *   - `/lexicon/[strongs]` reads the LIVE view `lexicon_corpus_tokens`
 *     through `lexicon_corpus_summary`.
 *
 * If the snapshot lags the corpus, the same Strong's number answers two
 * different counts on two pages a reader can open side by side. The full
 * comparison is SQL (see `FULL_DIFF_SQL`); these helpers parse the one place
 * the analysis page publishes per-number counts so a credential-free canary
 * can compare the two public surfaces.
 *
 * The parsers are deliberately narrow. They find the concentration-outlier
 * table by its headers and read its cells; a layout change must make the
 * check report that it is blind, never silently pass.
 */
import { load } from 'cheerio'

/** One row of the analysis page's concentration-outlier table. */
export interface PublishedCount {
  strongs: string
  tokens: number
  verses: number
}

/** The two counts `/lexicon/<strongs>` prints for its entry. */
export interface EntryCount {
  tokens: number
  verses: number
}

export interface CountMismatch {
  strongs: string
  field: 'tokens' | 'verses'
  /** What `/lexicon/analysis` published (the materialised view). */
  published: number
  /** What `/lexicon/<strongs>` printed (the live corpus). */
  live: number
}

const CANONICAL_STRONGS = /^[HGA]\d{1,5}$/

function count(text: string): number | null {
  const cleaned = text.replace(/,/g, '').trim()
  if (!/^\d+$/.test(cleaned)) return null
  const value = Number(cleaned)
  return Number.isSafeInteger(value) ? value : null
}

/**
 * Read every per-number row the analysis page publishes.
 *
 * The table is selected by its headers (`Number`, `Tokens`, `Verses`,
 * `Books`), not by position, because the page renders several panels and a
 * section added above this one must not shift the reading.
 */
export function parseAnalysisOutliers(html: string): PublishedCount[] {
  const $ = load(html)
  const tables = $('table').toArray()

  for (const table of tables) {
    const headers = $(table)
      .find('thead th')
      .toArray()
      .map((cell) => $(cell).text().trim())
    if (!headers.includes('Tokens') || !headers.includes('Verses')) continue
    if (!headers.includes('Books')) continue

    const rows: PublishedCount[] = []
    for (const row of $(table).find('tbody tr').toArray()) {
      const cells = $(row).find('td').toArray()
      if (cells.length < 3) continue
      const strongs = $(cells[0]).find('a').first().text().trim().toUpperCase()
      if (!CANONICAL_STRONGS.test(strongs)) continue
      const tokens = count($(cells[1]).text())
      const verses = count($(cells[2]).text())
      if (tokens === null || verses === null) continue
      rows.push({ strongs, tokens, verses })
    }
    if (rows.length > 0) return rows
  }

  return []
}

/**
 * Read the Tokens and Verses counters from an entry page.
 *
 * `lexicon_corpus_summary` returns these numbers from the live view, so this
 * is the corpus-side half of the comparison. A page that does not print both
 * counters returns `null` — the caller must treat that as a failed check, not
 * as agreement.
 */
export function parseEntryCounts(html: string): EntryCount | null {
  const $ = load(html)

  const read = (label: string): number | null => {
    const term = $('dt')
      .filter((_, node) => $(node).text().trim() === label)
      .first()
    if (term.length === 0) return null
    return count(term.next('dd').text())
  }

  const tokens = read('Tokens')
  const verses = read('Verses')
  if (tokens === null || verses === null) return null
  return { tokens, verses }
}

/** Every field in which the published and live counts disagree. */
export function compareCounts(published: PublishedCount, live: EntryCount): CountMismatch[] {
  const mismatches: CountMismatch[] = []
  if (published.tokens !== live.tokens) {
    mismatches.push({
      strongs: published.strongs,
      field: 'tokens',
      published: published.tokens,
      live: live.tokens,
    })
  }
  if (published.verses !== live.verses) {
    mismatches.push({
      strongs: published.strongs,
      field: 'verses',
      published: published.verses,
      live: live.verses,
    })
  }
  return mismatches
}

/**
 * The full comparison, for a caller that can read both relations.
 *
 * One statement, because the two sides must be read from the same instant: a
 * corpus import landing between two separate queries would manufacture a
 * difference that never existed. `EXCEPT` is exact and both directions, so a
 * moved token or a changed count is caught; `by_number` turns the row diff
 * into the Strong's-number list a human needs.
 *
 * Cost on the 2026-11-22 corpus: 441,652 live tokens and 375,541 view rows,
 * a hash aggregate under a second on the production instance.
 */
export const FULL_DIFF_SQL = `with mv as (
  select language, strongs_number, book, chapter, verse, tokens
  from public.lexicon_word_verses
),
live as (
  select language, strongs_number, book, chapter, verse, count(*)::int as tokens
  from public.lexicon_corpus_tokens
  group by 1, 2, 3, 4, 5
),
diff as (
  (select * from mv except select * from live)
  union all
  (select * from live except select * from mv)
),
by_number as (
  select language, strongs_number, count(*)::int as differing_rows
  from diff
  group by 1, 2
)
select
  (select count(*) from mv) as mv_rows,
  (select coalesce(sum(tokens), 0)::bigint from mv) as mv_tokens,
  (select count(*) from live) as live_rows,
  (select coalesce(sum(tokens), 0)::bigint from live) as live_tokens,
  (select count(*) from diff) as differing_rows,
  (select count(*) from by_number) as differing_numbers,
  (select coalesce(json_agg(x order by x.differing_rows desc), '[]'::json)
     from (select * from by_number limit 10) x) as offenders;`

export interface DatabaseDiff {
  mvRows: number
  mvTokens: number
  liveRows: number
  liveTokens: number
  differingRows: number
  differingNumbers: number
  offenders: { language: string; strongs_number: string; differing_rows: number }[]
}

/** Normalise the `pg` row the query above returns. */
export function toDatabaseDiff(row: Record<string, unknown>): DatabaseDiff {
  const number = (value: unknown): number => {
    const parsed = typeof value === 'string' ? Number(value) : value
    return typeof parsed === 'number' && Number.isFinite(parsed) ? parsed : 0
  }
  const rawOffenders = Array.isArray(row.offenders) ? row.offenders : []
  return {
    mvRows: number(row.mv_rows),
    mvTokens: number(row.mv_tokens),
    liveRows: number(row.live_rows),
    liveTokens: number(row.live_tokens),
    differingRows: number(row.differing_rows),
    differingNumbers: number(row.differing_numbers),
    offenders: rawOffenders
      .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
      .map((item) => ({
        language: typeof item.language === 'string' ? item.language : '',
        strongs_number: typeof item.strongs_number === 'string' ? item.strongs_number : '',
        differing_rows: number(item.differing_rows),
      })),
  }
}

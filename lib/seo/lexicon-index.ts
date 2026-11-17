import { unstable_cache } from 'next/cache'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { headGloss, lexiconPath } from '@/lib/seo/lexicon'
import { curatedLatinIds, getLatinLexiconEntry } from '@/lib/services/latin-lexicon'
import { normalizeStrongsId } from '@/lib/services/strongs'

/**
 * The crawlable entry index served on `/lexicon`.
 *
 * Why this exists
 * ---------------
 * The sitemap lists 14,462 `/lexicon/[strongs]` URLs, but a sitemap is a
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
 *  · Aramaic is linked with its `?language=aramaic` hint. All 674 Aramaic rows
 *    are filed under the Hebrew numbering and every one of those numbers also
 *    exists in `hebrew_words`, so a plain `/lexicon/H####` URL opens the Hebrew
 *    entry. The hinted URL is the one the entry page canonicalises these to.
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

function corpus(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false } })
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
      ? `The ${entries.length} most frequent Aramaic words, highest first. Aramaic shares the Hebrew numbering, so these links carry ?language=aramaic to open the Aramaic entry rather than the Hebrew one filed under the same number.`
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
  const client = corpus()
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
 * The index groups, Hebrew first. Fails soft: a language whose read fails is
 * omitted rather than rendered as an empty claim, and a total failure returns
 * `[]` so the page renders exactly as it did before the index existed.
 */
export async function loadLexiconIndex(
  limit: number = LEXICON_INDEX_LIMIT,
): Promise<LexiconIndexGroup[]> {
  return cachedIndex(limit)
}

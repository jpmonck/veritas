import { unstable_cache } from 'next/cache'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { englishToHebrewVerse } from '@/lib/bible/hebrew-versification'
import { englishToGreekVerse } from '@/lib/bible/greek-versification'
import { headGloss, lexiconPath } from '@/lib/seo/lexicon'
import { normalizeStrongsId } from '@/lib/services/strongs'

/**
 * Related entries on a lexicon page.
 *
 * Two relations are shown, and only when the stored data states them:
 *
 *  · **Cognate** — the entry's own `cognates` array holds headword spellings
 *    (lemmas), not Strong's numbers. A lemma is shown as a link only when it is
 *    the stored lemma of exactly-resolvable entry rows in the same table, which
 *    is an exact spelling claim, not a guessed root. The 7 Hebrew rows whose
 *    cognates are already numbers are skipped here; the entry component has
 *    always linked those, and this block must not duplicate the anchor.
 *  · **Shared verse** — the first three verses the page already lists are
 *    re-read in `lexicon_word_verses`, and the other numbers stored in those
 *    same verses are ranked by how many of the three they share. The sample is
 *    stated on the page; nothing claims a full corpus co-occurrence figure.
 *
 * A third relation the brief mentions — collocation over the whole corpus —
 * is not used. `lexicon_collocations()` takes ~2.2 s per word on the live
 * database, and 14,462 entry pages cannot each pay that on first crawl. The
 * sampled shared-verse read is 0.5 ms per verse on the same server because it
 * uses the `(language, book, chapter, verse)` index; caching 14,000 slow calls
 * would not make them cheap, only hidden.
 *
 * The read is cached for 24 hours per entry (and per sampled-verse set). The
 * relation changes only when the corpus does.
 */

export interface RelationVerse {
  book: string
  chapter: number
  verse: number
  /** Display reference, e.g. `Psalms 30:10`. */
  passage: string
}

export interface RelatedLexiconEntry {
  strongsNumber: string
  lemma: string
  transliteration: string
  gloss: string
  href: string
  /** Sampled verses shared with the entry. `0` for a cognate. */
  sharedVerses: number
}

export interface LexiconRelations {
  cognates: RelatedLexiconEntry[]
  sharedVerse: RelatedLexiconEntry[]
  /** Display references the shared-verse read sampled, in page order. */
  sampledVerses: string[]
  /** True when a read failed: the page says so rather than claiming none. */
  incomplete: boolean
}

type Table = 'hebrew_words' | 'greek_words' | 'aramaic_words'

const TABLES: Partial<Record<string, Table>> = {
  hebrew: 'hebrew_words',
  greek: 'greek_words',
  aramaic: 'aramaic_words',
}

const CANONICAL_STRONGS = /^[HG]\d+$/
const COGNATE_LIMIT = 6
const SHARED_VERSE_LIMIT = 6
const COGNATE_READ_LIMIT = 12
const SHARED_VERSE_SAMPLE = 3

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function corpus(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false } })
}

/**
 * The stored coordinate for an English reference, or `null` when the measured
 * table has no faithful stored verse to read. The shared-verse census keeps the
 * corpus numbering (`lexicon_word_verses`), so a Psalm whose English 30:10 is
 * stored 30:11 must be looked up as 30:11 — the same conversion the passage
 * block uses in the other direction.
 */
export function storedVerseFor(
  language: string,
  book: string,
  chapter: number,
  verse: number,
): { chapter: number; verse: number } | null {
  if (!book || chapter < 1 || verse < 1) return null
  const shown =
    language === 'greek'
      ? englishToGreekVerse(book, chapter, verse)
      : englishToHebrewVerse(book, chapter, verse)
  if (shown.unresolved) return null
  if (shown.chapter < 1 || shown.verse < 1) return null
  return { chapter: shown.chapter, verse: shown.verse }
}

/**
 * Rank the other numbers stored in the sampled verses by how many of the
 * sampled verses they share. Pure, so the ordering and the self-exclusion are
 * testable without a database.
 */
export function foldSharedVersePartners(
  rows: readonly { strongs_number: string; verse: string }[],
  self: string,
  limit = SHARED_VERSE_LIMIT,
): { strongsNumber: string; sharedVerses: number }[] {
  const versesByNumber = new Map<string, Set<string>>()
  for (const row of rows) {
    const id = normalizeStrongsId(row.strongs_number)
    if (!CANONICAL_STRONGS.test(id) || id === self) continue
    const verses = versesByNumber.get(id)
    if (verses) verses.add(row.verse)
    else versesByNumber.set(id, new Set([row.verse]))
  }

  return [...versesByNumber.entries()]
    .map(([strongsNumber, verses]) => ({ strongsNumber, sharedVerses: verses.size }))
    .sort(
      (left, right) =>
        right.sharedVerses - left.sharedVerses ||
        (Number(left.strongsNumber.slice(1)) || 0) - (Number(right.strongsNumber.slice(1)) || 0) ||
        left.strongsNumber.localeCompare(right.strongsNumber),
    )
    .slice(0, limit)
}

type EntryRow = {
  strongs_number: string | null
  lemma: string | null
  transliteration: string | null
  definition: string | null
}

function relatedEntry(row: EntryRow, sharedVerses: number): RelatedLexiconEntry | null {
  const id = normalizeStrongsId(text(row.strongs_number))
  if (!CANONICAL_STRONGS.test(id)) return null
  return {
    strongsNumber: id,
    lemma: text(row.lemma),
    transliteration: text(row.transliteration),
    gloss: headGloss(text(row.definition), 44),
    // The plain `/lexicon/<id>` URL is the sitemap's canonical entry, so a
    // relation never advertises a `?language=` near-duplicate.
    href: lexiconPath(id),
    sharedVerses,
  }
}

async function resolveCognates(
  client: SupabaseClient,
  table: Table,
  self: string,
  lemmas: readonly string[],
): Promise<{ entries: RelatedLexiconEntry[]; failed: boolean }> {
  // A cognate stored as a number is already linked by the entry header. This
  // block only resolves the lemma spellings the header renders as plain text.
  const wanted = [
    ...new Set(
      lemmas
        .map((lemma) => lemma.trim())
        .filter((lemma) => lemma.length > 0 && !/^[HGAL]\d+$/i.test(lemma)),
    ),
  ].slice(0, COGNATE_READ_LIMIT)
  if (wanted.length === 0) return { entries: [], failed: false }

  const { data, error } = await client
    .from(table)
    .select('strongs_number, lemma, transliteration, definition')
    .in('lemma', wanted)

  if (error) {
    console.warn(`Lexicon relations: could not resolve cognates in ${table}:`, error.message)
    return { entries: [], failed: true }
  }

  const seen = new Set<string>([self])
  const entries: RelatedLexiconEntry[] = []
  for (const row of (data ?? []) as EntryRow[]) {
    const entry = relatedEntry(row, 0)
    if (!entry || seen.has(entry.strongsNumber)) continue
    // Only a stored lemma that is one of the entry's own cognates.
    if (!wanted.includes(text(row.lemma))) continue
    seen.add(entry.strongsNumber)
    entries.push(entry)
    if (entries.length >= COGNATE_LIMIT) break
  }
  return { entries, failed: false }
}

async function readSharedVerseRows(
  client: SupabaseClient,
  language: string,
  verses: readonly RelationVerse[],
): Promise<{ rows: { strongs_number: string; verse: string }[]; failed: boolean }> {
  const rows: { strongs_number: string; verse: string }[] = []
  let failed = false

  const samples = verses.slice(0, SHARED_VERSE_SAMPLE)
  const results = await Promise.all(
    samples.map(async (verse) => {
      const stored = storedVerseFor(language, verse.book, verse.chapter, verse.verse)
      if (!stored) return { verse, ids: [] as string[], failed: false }

      const { data, error } = await client
        .from('lexicon_word_verses')
        .select('strongs_number')
        .eq('language', language)
        .eq('book', verse.book)
        .eq('chapter', stored.chapter)
        .eq('verse', stored.verse)

      if (error) {
        console.warn(`Lexicon relations: could not read ${language} ${verse.passage}:`, error.message)
        return { verse, ids: [], failed: true }
      }
      return {
        verse,
        ids: ((data ?? []) as Array<{ strongs_number: string | null }>).map((row) =>
          text(row.strongs_number),
        ),
        failed: false,
      }
    }),
  )

  for (const result of results) {
    if (result.failed) failed = true
    for (const id of result.ids) rows.push({ strongs_number: id, verse: result.verse.passage })
  }
  return { rows, failed }
}

async function readRelations(
  strongsNumber: string,
  language: string,
  cognateKey: string,
  verseKey: string,
): Promise<LexiconRelations> {
  const empty: LexiconRelations = {
    cognates: [],
    sharedVerse: [],
    sampledVerses: [],
    incomplete: false,
  }

  const table = TABLES[language]
  if (!table) return empty

  const client = corpus()
  if (!client) return { ...empty, incomplete: true }

  const self = normalizeStrongsId(strongsNumber)
  const lemmas = cognateKey ? cognateKey.split('\u0000') : []
  const verses = verseKey
    ? verseKey.split('\u0001').flatMap((item) => {
        const [book, chapter, verse, passage] = item.split('\u0000')
        const chapterNumber = Number(chapter)
        const verseNumber = Number(verse)
        if (!book || !Number.isFinite(chapterNumber) || !Number.isFinite(verseNumber)) return []
        return [{ book, chapter: chapterNumber, verse: verseNumber, passage: passage || `${book} ${chapter}:${verse}` }]
      })
    : []

  const [cognates, shared] = await Promise.all([
    resolveCognates(client, table, self, lemmas),
    readSharedVerseRows(client, language, verses),
  ])

  const cognateIds = new Set(cognates.entries.map((entry) => entry.strongsNumber))
  const partners = foldSharedVersePartners(shared.rows, self).filter(
    (partner) => !cognateIds.has(partner.strongsNumber),
  )

  let sharedEntries: RelatedLexiconEntry[] = []
  if (partners.length > 0) {
    const { data, error } = await client
      .from(table)
      .select('strongs_number, lemma, transliteration, definition')
      .in(
        'strongs_number',
        partners.map((partner) => partner.strongsNumber),
      )

    if (error) {
      console.warn(`Lexicon relations: could not read shared-verse entries in ${table}:`, error.message)
    } else {
      const byNumber = new Map(
        ((data ?? []) as EntryRow[])
          .map((row) => relatedEntry(row, 0))
          .filter((entry): entry is RelatedLexiconEntry => entry !== null)
          .map((entry) => [entry.strongsNumber, entry]),
      )
      sharedEntries = partners
        .map((partner) => {
          const entry = byNumber.get(partner.strongsNumber)
          return entry ? { ...entry, sharedVerses: partner.sharedVerses } : null
        })
        .filter((entry): entry is RelatedLexiconEntry => entry !== null)
    }
  }

  return {
    cognates: cognates.entries,
    sharedVerse: sharedEntries,
    sampledVerses: verses.slice(0, SHARED_VERSE_SAMPLE).map((verse) => verse.passage),
    incomplete: cognates.failed || shared.failed,
  }
}

const cachedRelations = unstable_cache(readRelations, ['lexicon-relations'], {
  revalidate: 86_400,
  tags: ['lexicon-relations'],
})

/**
 * The relations for one entry. `cognates` and `verses` come from the page's
 * own reads, so no extra entry read is paid to build the key; the cache key is
 * the exact input, so a different verse sample cannot reuse another entry's
 * answer.
 */
export async function loadLexiconRelations(input: {
  strongsNumber: string
  language: string
  cognates: readonly string[]
  verses: readonly RelationVerse[]
}): Promise<LexiconRelations | null> {
  if (!TABLES[input.language]) return null

  const cognateKey = input.cognates.slice(0, COGNATE_READ_LIMIT).join('\u0000')
  const verseKey = input.verses
    .slice(0, SHARED_VERSE_SAMPLE)
    .map((verse) => `${verse.book}\u0000${verse.chapter}\u0000${verse.verse}\u0000${verse.passage}`)
    .join('\u0001')

  return cachedRelations(input.strongsNumber, input.language, cognateKey, verseKey)
}

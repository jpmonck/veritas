/**
 * The sixteen KJV-only verses, derived from STEPBible TAGNT's Textus Receptus
 * column.
 *
 * TAGNT's word stream is a union of the critical (NA27/28) and traditional
 * editions, with the Nestle reading preferred wherever two editions print a
 * different word at the same position. A verse that no critical edition prints
 * therefore consists entirely of non-Nestle tokens. There are exactly sixteen
 * such verses in the corpus, and they are exactly the verses the KJV prints
 * and the critical text omits. Every one of their 206 tokens is attested by
 * TAGNT's `TR` edition, which its own legend defines as "the Greek of the KJV
 * or Textus Receptus based on Scrivener 1894".
 *
 * This module is the single derivation for both writers:
 *
 *   - `scripts/load-stepbible-greek.ts` tags a whole-verse non-Nestle stream
 *     `text_base = 'tr'` during a full reload (so a reload cannot lose the
 *     provenance), and
 *   - `scripts/extract-textus-receptus.ts` emits the SQL payload that fills
 *     those verses in a database that was loaded before the column existed.
 *
 * The expected verse set and token counts are asserted, not inferred: if
 * upstream TAGNT starts or stops attesting a whole verse from the TR, the
 * derivation fails and a person decides what the new provenance is. Nothing
 * here is hand-typed Greek.
 *
 * SOURCE / LICENCE
 *   STEPBible TAGNT (Translators Amalgamated Greek New Testament),
 *   data created by STEPBible.org based on work at Tyndale House Cambridge,
 *   CC BY 4.0. Fetched from
 *   github.com/STEPBible/STEPBible-Data/master/Translators Amalgamated OT+NT
 *   (the same URL and cache the repo's Greek loader uses; the files are not
 *   committed). Retrieved 2026-10-25.
 */

/** The subset of a parsed TAGNT token this derivation needs. */
export interface TagntToken {
  book: string
  chapter: number
  verse: number
  position: number
  form: string
  strongs: string
  lemma: string
  morph: string
  /** Every edition that prints this headword at this position. */
  editions: readonly string[]
  /** True when a Nestle/NA edition attests this token (the loader's preference). */
  nestle?: boolean
}

export interface TrVerseRef {
  book: string
  chapter: number
  verse: number
  /** Token count in TAGNT; asserted, not guessed. */
  tokens: number
}

export interface TrVerse extends TrVerseRef {
  reference: string
  /** Tokens in position order, positions 1..N. */
  words: TagntToken[]
  /** The verse as one Greek line, the same shape the loader stores. */
  text: string
}

/**
 * The sixteen verses, in canon order. This is also the scope of the import:
 * no verse outside this list is written by the TR payload.
 */
export const TR_ONLY_VERSES: readonly TrVerseRef[] = [
  { book: 'Matthew', chapter: 17, verse: 21, tokens: 12 },
  { book: 'Matthew', chapter: 18, verse: 11, tokens: 9 },
  { book: 'Matthew', chapter: 23, verse: 14, tokens: 21 },
  { book: 'Mark', chapter: 7, verse: 16, tokens: 6 },
  { book: 'Mark', chapter: 9, verse: 44, tokens: 11 },
  { book: 'Mark', chapter: 9, verse: 46, tokens: 11 },
  { book: 'Mark', chapter: 11, verse: 26, tokens: 17 },
  { book: 'Mark', chapter: 15, verse: 28, tokens: 10 },
  { book: 'Luke', chapter: 17, verse: 36, tokens: 9 },
  { book: 'Luke', chapter: 23, verse: 17, tokens: 8 },
  { book: 'John', chapter: 5, verse: 4, tokens: 27 },
  { book: 'Acts', chapter: 8, verse: 37, tokens: 23 },
  { book: 'Acts', chapter: 15, verse: 34, tokens: 6 },
  { book: 'Acts', chapter: 24, verse: 7, tokens: 13 },
  { book: 'Acts', chapter: 28, verse: 29, tokens: 12 },
  { book: 'Romans', chapter: 16, verse: 24, tokens: 11 },
]

export const TR_TOTAL_TOKENS = TR_ONLY_VERSES.reduce((sum, verse) => sum + verse.tokens, 0)

export const TR_SOURCE = {
  name: 'STEPBible TAGNT (Translators Amalgamated Greek New Testament)',
  url: 'https://github.com/STEPBible/STEPBible-Data/tree/master/Translators%20Amalgamated%20OT%2BNT',
  edition: 'TR (Scrivener 1894)',
  licence: 'CC BY 4.0 (STEPBible.org, based on work at Tyndale House Cambridge)',
  retrieved: '2026-10-25',
  files: [
    'TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
    'TAGNT Act-Rev - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
  ],
} as const

export function trVerseKey(book: string, chapter: number, verse: number): string {
  return `${book} ${chapter}:${verse}`
}

export function trVerseRefKey(ref: Pick<TrVerseRef, 'book' | 'chapter' | 'verse'>): string {
  return trVerseKey(ref.book, ref.chapter, ref.verse)
}

/**
 * A verse is TR-only when no token in it is Nestle-attested. Callers pass the
 * tokens *after* `resolveCollisions`: the loader keeps one token per position,
 * preferring Nestle, so this is the same judgment the loader makes.
 */
export function isTrOnlyVerseStream(tokens: readonly TagntToken[]): boolean {
  return tokens.length > 0 && tokens.every((token) => token.nestle === false)
}

function groupByVerse(tokens: readonly TagntToken[]): Map<string, TagntToken[]> {
  const grouped = new Map<string, TagntToken[]>()
  for (const token of tokens) {
    const key = trVerseKey(token.book, token.chapter, token.verse)
    const list = grouped.get(key) ?? []
    list.push(token)
    grouped.set(key, list)
  }
  return grouped
}

function describe(ref: TrVerseRef): string {
  return trVerseRefKey(ref)
}

/**
 * Derive the sixteen verses from a full TAGNT token stream.
 *
 * Throws instead of returning a partial result: a missing verse, a verse whose
 * stream is now partly critical, a token not attested by `TR`, a position gap
 * or a duplicate all mean the provenance claim below is no longer true.
 */
export function extractTextusReceptusVerses(tokens: readonly TagntToken[]): TrVerse[] {
  const grouped = groupByVerse(tokens)
  const found: string[] = []
  for (const [key, verseTokens] of grouped) {
    if (isTrOnlyVerseStream(verseTokens)) found.push(key)
  }

  const expected = new Set(TR_ONLY_VERSES.map(describe))
  const actual = new Set(found)
  const missing = [...expected].filter((key) => !actual.has(key))
  const added = [...actual].filter((key) => !expected.has(key))
  if (missing.length || added.length) {
    throw new Error(
      'The whole-verse Textus Receptus set changed. ' +
        `Missing: ${missing.join(', ') || 'none'}. Unexpected: ${added.join(', ') || 'none'}. ` +
        'Review the TAGNT update and decide the provenance of each verse before importing anything.',
    )
  }

  const verses: TrVerse[] = []
  for (const ref of TR_ONLY_VERSES) {
    const key = describe(ref)
    const verseTokens = [...(grouped.get(key) ?? [])].sort((a, b) => a.position - b.position)
    if (verseTokens.length !== ref.tokens) {
      throw new Error(`${key}: expected ${ref.tokens} TR tokens, found ${verseTokens.length}`)
    }
    const positions = verseTokens.map((token) => token.position)
    positions.forEach((position, index) => {
      if (position !== index + 1) {
        throw new Error(
          `${key}: positions must be a contiguous 1..${ref.tokens} run; found ${positions.join(',')}`,
        )
      }
    })
    for (const token of verseTokens) {
      if (!token.editions.includes('TR')) {
        throw new Error(
          `${key} position ${token.position}: not attested by TAGNT's TR edition ` +
            `(${token.editions.join('+') || 'no editions'})`,
        )
      }
      if (!token.form.trim() || !token.strongs.trim()) {
        throw new Error(`${key} position ${token.position}: empty form or Strong's number`)
      }
    }
    verses.push({
      ...ref,
      reference: key,
      words: verseTokens,
      text: verseTokens.map((token) => token.form).join(' '),
    })
  }
  return verses
}

function sqlString(value: string): string {
  return `'${value.replace(/'/g, "''")}'`
}

function sqlNullable(value: string | null): string {
  return value == null ? 'null' : sqlString(value)
}

/**
 * The row payload, as SQL `values` tuples, one per token.
 *
 * `greek_word_id` is resolved from `greek_words.strongs_number`, the same link
 * the loader makes, so the payload cannot drift from the lexicon. A Strong's
 * number absent from the lexicon yields NULL rather than a fabricated link;
 * `extractTextusReceptusVerses` has already checked the form is non-empty.
 */
export function trInsertSql(verses: readonly TrVerse[]): string {
  const rows: string[] = []
  for (const verse of verses) {
    for (const token of verse.words) {
      rows.push(
        `  ((select id from greek_words where strongs_number = ${sqlString(token.strongs)}), ` +
          `${sqlString(verse.reference)}, ${sqlString(token.book)}, ${token.chapter}, ${token.verse}, ` +
          `${sqlString(token.form)}, ${token.position}, ${sqlString(token.strongs)}, ` +
          `${sqlNullable(token.morph || null)}, ${sqlString(token.form)}, ${sqlString(verse.text)}, 'tr')`,
      )
    }
  }
  return [
    'insert into greek_occurrences',
    '  (greek_word_id, passage, book, chapter, verse, form, position, strongs_number,',
    '   morphological_code, verse_text, context_window, text_base)',
    'values',
    rows.join(',\n'),
    'on conflict (book, chapter, verse, position) do nothing;',
  ].join('\n')
}

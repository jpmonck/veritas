/**
 * How complete the stored lexicon data actually is.
 *
 * The repo carried an undocumented claim that "only 30% of lexicon data is
 * complete" and deferred word-based cross-references on that basis. A number
 * that nobody can reproduce is not a measurement; this module is the
 * measurement.
 *
 * WHAT IS COUNTED, PER OCCURRENCE CORPUS
 *
 * - `totalRows`: every stored occurrence row.
 * - `rowsWithStrongsNumber`: a Strong's number is reachable for the row, either
 *   from the occurrence's own `strongs_number` column (Greek and Aramaic) or
 *   from the linked lexicon entry (all three). An empty string is not a number.
 * - `rowsWithDefinition`: the linked lexicon entry has a *real* definition,
 *   not NULL/empty and not a placeholder such as `—` or `?`. A grammar note in
 *   brackets (`[Obj.]`) alone is not a gloss.
 * - `rowsWithPosition`: the table's positioned word index
 *   (`position` for Greek, `word_index` for Hebrew/Aramaic) is an integer >= 1.
 * - `versesNotContiguous`: verses whose positioned rows are not exactly a
 *   1..N run. A verse is non-contiguous when any row is unpositioned, when two
 *   rows share a position, or when the distinct positions are not 1..N.
 *
 * The distinction between "there is a lexicon link" and "the lexicon entry has
 * a real definition" is deliberate. A foreign key that resolves to a row with
 * no gloss is not lexicon coverage; counting it would inflate the number the
 * old 30% claim was about.
 *
 * WHAT CANNOT BE MEASURED OFFLINE
 *
 * None of these are corpus derivations. They are counts of rows that only
 * exist in the database, so there is no honest offline number. The tests use a
 * fixture reader; the CLI says loudly when it has no database instead of
 * estimating.
 */

import { classifySplit, splitFusedForm } from './hebrew-morphemes'

export type LexiconCorpusName = 'greek_occurrences' | 'hebrew_occurrences' | 'aramaic_occurrences'

export type LexiconLanguage = 'greek' | 'hebrew' | 'aramaic'

export interface LexiconCorpus {
  table: LexiconCorpusName
  language: LexiconLanguage
  /** The lexicon table the occurrence's foreign key resolves against. */
  lexiconTable: 'greek_words' | 'hebrew_words' | 'aramaic_words'
  /** Column on the occurrence table that references the lexicon. */
  foreignKeyColumn: 'greek_word_id' | 'hebrew_word_id' | 'aramaic_word_id'
  /** The positioned word index. Greek is the trap: `position`, not `word_index`. */
  positionColumn: 'position' | 'word_index'
  /** An occurrence-level Strong's column, where the table carries one. */
  occurrenceStrongsColumn: 'strongs_number' | null
}

export const LEXICON_CORPORA: readonly LexiconCorpus[] = [
  {
    table: 'greek_occurrences',
    language: 'greek',
    lexiconTable: 'greek_words',
    foreignKeyColumn: 'greek_word_id',
    positionColumn: 'position',
    occurrenceStrongsColumn: 'strongs_number',
  },
  {
    table: 'hebrew_occurrences',
    language: 'hebrew',
    lexiconTable: 'hebrew_words',
    foreignKeyColumn: 'hebrew_word_id',
    positionColumn: 'word_index',
    occurrenceStrongsColumn: null,
  },
  {
    table: 'aramaic_occurrences',
    language: 'aramaic',
    lexiconTable: 'aramaic_words',
    foreignKeyColumn: 'aramaic_word_id',
    positionColumn: 'word_index',
    occurrenceStrongsColumn: 'strongs_number',
  },
]

/** One occurrence row projected to the columns the measurement needs. */
export interface LexiconOccurrenceRow {
  book: string
  chapter: number
  verse: number
  position: number | null
  /** Null when the row has no lexicon link. */
  lexiconId: string | null
  /** The occurrence table's own Strong's number, when it has one. */
  occurrenceStrongs: string | null
  /**
   * The stored surface form and morphology, when the reader selected them.
   * They are what lets an unlinked Hebrew row be classified honestly instead
   * of being reported as one undifferentiated "no link" number.
   */
  form?: string | null
  morphologicalCode?: string | null
}

/** One lexicon entry, reduced to the fields that decide coverage. */
export interface LexiconEntryRow {
  id: string
  strongsNumber: string | null
  definition: string | null
}

/** A paged source of the two row populations. Implemented over pg or REST. */
export interface LexiconCompletenessReader {
  occurrenceRows(corpus: LexiconCorpus): Promise<LexiconOccurrenceRow[]>
  lexiconEntries(corpus: LexiconCorpus): Promise<LexiconEntryRow[]>
}

export interface CorpusCompleteness {
  table: LexiconCorpusName
  language: LexiconLanguage
  totalRows: number
  rowsWithStrongsNumber: number
  rowsWithDefinition: number
  /** Rows whose linked entry has any non-empty definition, real or not. */
  rowsWithAnyDefinition: number
  rowsWithPosition: number
  verses: number
  versesWithUnpositionedRows: number
  /** Verses whose positioned rows are not exactly 1..N. */
  versesNotContiguous: number
  rowsWithoutLexiconLink: number
  /**
   * The unlinked rows, split by what their source shape means. These are the
   * distinction the raw `rowsWithoutLexiconLink` count cannot make:
   *
   * - `rowsMorphemeLinked`: every morpheme of a fused form resolves to a real
   *   lexicon row. The row still has no single `hebrew_word_id`, but it is not
   *   a missing word.
   * - `rowsExplicitNoEntry`: the form is bound morphology the lexicon does not
   *   number, and no component of it has an entry (the lone Aramaic
   *   direct-object marker). This is a genuine "no entry".
   * - `rowsPartiallyLinked`: at least one component resolves and the rest are
   *   morphemes the series has no row for (the Aramaic direct-object marker).
   *   The word reads through its parts; it is not a gap and not fully closed.
   * - `rowsUnresolved`: the source shape looks lexical, or a form/morphology
   *   walk disagreed. This is a possible import gap and must not be reported
   *   as "no entry".
   * - `rowsUnclassified`: the reader did not supply form/morphology, or the
   *   row is not the Hebrew corpus. No conclusion is drawn.
   */
  rowsMorphemeLinked: number
  rowsExplicitNoEntry: number
  rowsPartiallyLinked: number
  rowsUnresolved: number
  rowsUnclassified: number
  /** The lexicon table's own population, for context (not an occurrence count). */
  lexiconEntries: number
  lexiconEntriesWithStrongsNumber: number
  lexiconEntriesWithDefinition: number
  /** A few examples, so a failing count is actionable without a second run. */
  nonContiguousExamples: string[]
}

/**
 * Placeholder values that are a refusal to gloss, not a gloss. Kept identical
 * to `scripts/check-glosses.ts` so the two gates cannot disagree about what an
 * empty gloss is.
 */
const PLACEHOLDER = new Set(['', '-', '—', '–', '?', '??', '???', 'n/a', 'na', 'tbd', '...', '…'])

const LATIN_LETTERS = /[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u024F\u1E00-\u1EFF]/g

/**
 * Is this a real definition rather than an absent or placeholder one?
 *
 * TAGNT and the Hebrew lexicons put the headword gloss first, but some rows
 * carry only a bracketed grammar note (`[Obj.]`, `[?]`) or an apparatus line.
 * Those are not a definition a reader can use, so they are excluded. A
 * definition with at least one Latin-alphabet word after bracketed notes are
 * removed passes; this is intentionally conservative rather than clever.
 */
export function hasRealDefinition(value: unknown): boolean {
  if (typeof value !== 'string') return false
  const text = value.replace(/\s+/g, ' ').trim()
  if (!text || PLACEHOLDER.has(text.toLowerCase())) return false
  // Remove bracketed grammar notes and apparatus labels, then require an
  // English/Latin word. A definition that is only "[Obj.]" leaves nothing.
  const withoutNotes = text
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\b(?:Strong's Definition|BDB|Source|Usage|Variants|Derivation)\s*:/gi, ' ')
    .replace(/\[object Object\]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!withoutNotes || PLACEHOLDER.has(withoutNotes.toLowerCase())) return false
  // At least two Latin letters: rejects lone punctuation and single letters
  // left over from an apparatus marker, without requiring a full sentence.
  return (withoutNotes.match(LATIN_LETTERS) ?? []).length >= 2
}

function nonEmpty(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function usablePosition(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1
}

function verseKey(book: string, chapter: number, verse: number): string {
  return `${book} ${chapter}:${verse}`
}

/**
 * The pure measurement. The reader hands over the two populations; every count
 * below is derived here, so the pg path, the REST path and the fixture test
 * cannot disagree.
 */
export function summarizeLexiconCompleteness(
  corpus: LexiconCorpus,
  occurrences: readonly LexiconOccurrenceRow[],
  entries: readonly LexiconEntryRow[],
): CorpusCompleteness {
  const lexicon = new Map<string, LexiconEntryRow>()
  for (const entry of entries) lexicon.set(entry.id, entry)

  const idByStrongs = new Map<string, string>()
  for (const entry of entries) {
    if (entry.strongsNumber) idByStrongs.set(entry.strongsNumber, entry.id)
  }

  let rowsWithStrongsNumber = 0
  let rowsWithDefinition = 0
  let rowsWithAnyDefinition = 0
  let rowsWithPosition = 0
  let rowsWithoutLexiconLink = 0
  let rowsMorphemeLinked = 0
  let rowsExplicitNoEntry = 0
  let rowsPartiallyLinked = 0
  let rowsUnresolved = 0
  let rowsUnclassified = 0

  const byVerse = new Map<string, LexiconOccurrenceRow[]>()
  for (const occurrence of occurrences) {
    const linked = occurrence.lexiconId ? lexicon.get(occurrence.lexiconId) : undefined
    const strongs =
      nonEmpty(occurrence.occurrenceStrongs) ?? nonEmpty(linked?.strongsNumber)
    if (strongs) rowsWithStrongsNumber += 1
    const definition = nonEmpty(linked?.definition)
    if (definition) rowsWithAnyDefinition += 1
    if (hasRealDefinition(linked?.definition)) rowsWithDefinition += 1
    if (usablePosition(occurrence.position)) rowsWithPosition += 1
    if (!linked) rowsWithoutLexiconLink += 1

    // A missing direct link is not automatically missing data. Classify the
    // source shape when the reader supplied it; the corpus's language decides
    // whether a lexicon number is even expected for the component.
    if (corpus.language === 'hebrew' && occurrence.lexiconId === null) {
      const form = nonEmpty(occurrence.form)
      const morph = nonEmpty(occurrence.morphologicalCode)
      if (form && morph) {
        const split = splitFusedForm(form, morph)
        const language = morph.startsWith('A') ? 'aramaic' : 'hebrew'
        const classified = classifySplit(split, {
          language,
          resolve: (strongsNumber) => idByStrongs.get(strongsNumber) ?? null,
        })
        if (classified.state === 'morpheme_linked') rowsMorphemeLinked += 1
        else if (classified.state === 'no_lexicon_entry') rowsExplicitNoEntry += 1
        else if (classified.state === 'partially_linked') rowsPartiallyLinked += 1
        else rowsUnresolved += 1
      } else {
        rowsUnclassified += 1
      }
    } else if (corpus.language === 'hebrew' && !linked) {
      rowsUnclassified += 1
    }

    const key = verseKey(occurrence.book, occurrence.chapter, occurrence.verse)
    const rows = byVerse.get(key)
    if (rows) rows.push(occurrence)
    else byVerse.set(key, [occurrence])
  }

  let versesWithUnpositionedRows = 0
  let versesNotContiguous = 0
  const nonContiguousExamples: string[] = []

  for (const [key, rows] of byVerse) {
    const hasUnpositioned = rows.some((row) => !usablePosition(row.position))
    if (hasUnpositioned) versesWithUnpositionedRows += 1

    // A contiguous run is exactly the rows holding positions 1..N, one row
    // each. Any unpositioned row breaks it: the reader cannot place that word.
    const positions = rows
      .map((row) => row.position)
      .filter(usablePosition)
      .sort((left, right) => left - right)
    const distinct = new Set(positions)
    const contiguous =
      !hasUnpositioned &&
      distinct.size === positions.length &&
      distinct.size === rows.length &&
      positions.every((position, index) => position === index + 1)
    if (!contiguous) {
      versesNotContiguous += 1
      if (nonContiguousExamples.length < 8) nonContiguousExamples.push(key)
    }
  }

  const lexiconEntriesWithStrongsNumber = entries.filter((entry) =>
    Boolean(nonEmpty(entry.strongsNumber)),
  ).length
  const lexiconEntriesWithDefinition = entries.filter((entry) =>
    hasRealDefinition(entry.definition),
  ).length

  return {
    table: corpus.table,
    language: corpus.language,
    totalRows: occurrences.length,
    rowsWithStrongsNumber,
    rowsWithDefinition,
    rowsWithAnyDefinition,
    rowsWithPosition,
    verses: byVerse.size,
    versesWithUnpositionedRows,
    versesNotContiguous,
    rowsWithoutLexiconLink,
    rowsMorphemeLinked,
    rowsExplicitNoEntry,
    rowsPartiallyLinked,
    rowsUnresolved,
    rowsUnclassified,
    lexiconEntries: entries.length,
    lexiconEntriesWithStrongsNumber,
    lexiconEntriesWithDefinition,
    nonContiguousExamples,
  }
}

/** Read both populations from a reader, then measure them with one function. */
export async function measureLexiconCompleteness(
  reader: LexiconCompletenessReader,
  corpus: LexiconCorpus,
): Promise<CorpusCompleteness> {
  const [occurrences, entries] = await Promise.all([
    reader.occurrenceRows(corpus),
    reader.lexiconEntries(corpus),
  ])
  return summarizeLexiconCompleteness(corpus, occurrences, entries)
}

/** Percent with one decimal, or an explicit `unavailable` when the denominator is 0. */
export function percent(count: number, total: number): string {
  if (total <= 0) return 'n/a'
  return `${((count / total) * 100).toFixed(1)}%`
}

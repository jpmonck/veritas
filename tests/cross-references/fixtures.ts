/**
 * Row builders for the lexical cross-reference tests.
 *
 * They model the columns the live corpus actually has:
 *   - greek/aramaic occurrences carry `strongs_number` and a position column
 *     (`position` for Greek, `word_index` for Aramaic);
 *   - hebrew occurrences have NO `strongs_number`; the only link is
 *     `hebrew_word_id`, which is NULL for the 5,951 unlinked rows.
 */
import type { FakeRow } from './fake-supabase'

export function greekWord(
  strongsNumber: string,
  overrides: Partial<FakeRow> = {},
): FakeRow {
  return {
    id: `g-${strongsNumber}`,
    strongs_number: strongsNumber,
    lemma: 'λόγος',
    transliteration: 'logos',
    definition: 'word, speech, reason',
    frequency: 330,
    ...overrides,
  }
}

export function hebrewWord(
  strongsNumber: string,
  overrides: Partial<FakeRow> = {},
): FakeRow {
  return {
    id: `h-${strongsNumber}`,
    strongs_number: strongsNumber,
    lemma: 'רֵאשִׁית',
    transliteration: 'reshith',
    definition: 'beginning',
    frequency: 51,
    ...overrides,
  }
}

export function aramaicWord(
  strongsNumber: string,
  overrides: Partial<FakeRow> = {},
): FakeRow {
  return {
    id: `a-${strongsNumber}`,
    strongs_number: strongsNumber,
    lemma: 'מֶלֶךְ',
    transliteration: 'melek',
    definition: 'king',
    frequency: 180,
    ...overrides,
  }
}

export function greekOccurrence(
  book: string,
  chapter: number,
  verse: number,
  position: number,
  strongsNumber: string,
): FakeRow {
  return {
    book,
    chapter,
    verse,
    position,
    strongs_number: strongsNumber,
    greek_word_id: `g-${strongsNumber}`,
  }
}

export function hebrewOccurrence(
  book: string,
  chapter: number,
  verse: number,
  wordIndex: number,
  hebrewWordId: string | null,
): FakeRow {
  return {
    book,
    chapter,
    verse,
    word_index: wordIndex,
    hebrew_word_id: hebrewWordId,
  }
}

export function aramaicOccurrence(
  book: string,
  chapter: number,
  verse: number,
  wordIndex: number,
  strongsNumber: string,
): FakeRow {
  return {
    book,
    chapter,
    verse,
    word_index: wordIndex,
    strongs_number: strongsNumber,
    aramaic_word_id: `a-${strongsNumber}`,
  }
}

/** One occurrence per verse, `count` verses starting at `firstVerse`. */
export function hebrewVerses(
  book: string,
  chapter: number,
  count: number,
  hebrewWordId: string,
  firstVerse = 1,
): FakeRow[] {
  return Array.from({ length: count }, (_, index) =>
    hebrewOccurrence(book, chapter, firstVerse + index, 1, hebrewWordId),
  )
}

export function greekVerses(
  book: string,
  chapter: number,
  count: number,
  strongsNumber: string,
  firstVerse = 1,
): FakeRow[] {
  return Array.from({ length: count }, (_, index) =>
    greekOccurrence(book, chapter, firstVerse + index, 1, strongsNumber),
  )
}

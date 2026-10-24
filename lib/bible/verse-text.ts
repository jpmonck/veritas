/**
 * Shared guard for verse text returned by BibleDataService and the verse API.
 *
 * Upstream providers (and former fallback code) can hand back status strings
 * such as "Translation unavailable for John 19:23." while the payload still
 * looks like a verse. Callers must never render those strings, cache them, or
 * feed them to an AI prompt as if they were scripture.
 */

import { normalizeBookName } from '@/utils/book-helpers'

export interface VerseTextLike {
  text?: unknown
  version?: unknown
}

const PLACEHOLDER_PATTERNS = [
  /^translation unavailable\b/i,
  /^verse text unavailable\b/i,
  /^no (?:verse|scripture) text (?:is )?available\b/i,
  /^unable to retrieve verse text\b/i,
  /^verse not found\b/i,
  // The retired AITranslationService mock wrote these strings into the fields a
  // reader sees as translation/source text. They are status copy, not a verse.
  /^ai translation not yet available\b/i,
  /^original (?:language )?text not available\b/i,
  /^transliteration not available\b/i,
  /^provisional .*rendering of .*: this seed text\b/i,
  /^⟪.*(?:source text|placeholder).*⟫$/i,
  /^transliteration scaffold for .*\(seeded for downstream tooling\)/i,
]

export function verseText(value: VerseTextLike | null | undefined): string {
  return typeof value?.text === 'string' ? value.text.trim() : ''
}

export function isPlaceholderVerseText(value: unknown): boolean {
  if (typeof value !== 'string') return false
  const text = value.trim()
  // An empty string is not scripture either, but only whole-string status
  // messages are treated as placeholders, so a verse that merely mentions
  // these words is never rejected.
  if (!text) return true
  return PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(text))
}

export function isUsableVerse<T extends VerseTextLike>(
  verse: T | null | undefined,
): verse is T & { text: string } {
  if (!verse) return false
  const version = typeof verse.version === 'string' ? verse.version.trim().toUpperCase() : ''
  if (version === 'FALLBACK') return false
  const text = verseText(verse)
  if (!text) return false
  return !isPlaceholderVerseText(text)
}

const CANONICAL_BOOKS = [
  'genesis', 'exodus', 'leviticus', 'numbers', 'deuteronomy', 'joshua', 'judges',
  'ruth', '1 samuel', '2 samuel', '1 kings', '2 kings', '1 chronicles',
  '2 chronicles', 'ezra', 'nehemiah', 'esther', 'job', 'psalms', 'proverbs',
  'ecclesiastes', 'song of solomon', 'isaiah', 'jeremiah', 'lamentations',
  'ezekiel', 'daniel', 'hosea', 'joel', 'amos', 'obadiah', 'jonah', 'micah',
  'nahum', 'habakkuk', 'zephaniah', 'haggai', 'zechariah', 'malachi', 'matthew',
  'mark', 'luke', 'john', 'acts', 'romans', '1 corinthians', '2 corinthians',
  'galatians', 'ephesians', 'philippians', 'colossians', '1 thessalonians',
  '2 thessalonians', '1 timothy', '2 timothy', 'titus', 'philemon', 'hebrews',
  'james', '1 peter', '2 peter', '1 john', '2 john', '3 john', 'jude',
  'revelation',
]

// Abbreviations that are not prefixes of the canonical name (so the prefix
// match below cannot resolve them) plus traditional alternative book names.
const BOOK_ALIASES: Record<string, string> = {
  jn: 'john',
  jhn: 'john',
  mt: 'matthew',
  mk: 'mark',
  lk: 'luke',
  gn: 'genesis',
  ge: 'genesis',
  ex: 'exodus',
  exod: 'exodus',
  dt: 'deuteronomy',
  deut: 'deuteronomy',
  canticles: 'song of solomon',
  'song of songs': 'song of solomon',
  'song of solomon': 'song of solomon',
  'revelation of john': 'revelation',
}

const SINGLE_CHAPTER_BOOKS = new Set(['obadiah', 'philemon', '2 john', '3 john', 'jude'])

/**
 * Reduce a book name to one canonical key so that abbreviations, roman
 * numerals, and traditional names compare equal (Jn/John, I Corinthians/
 * 1 Corinthians, Canticles/Song of Solomon, Psalm/Psalms).
 */
export function canonicalBookKey(value: string): string {
  let name = normalizeBookName(value)
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/\s+/g, ' ')
    .trim()

  // I/II/III and first/second/third prefixes become 1/2/3.
  name = name
    .replace(/^iii\s+/, '3 ')
    .replace(/^ii\s+/, '2 ')
    .replace(/^i\s+/, '1 ')
    .replace(/^first\s+/, '1 ')
    .replace(/^second\s+/, '2 ')
    .replace(/^third\s+/, '3 ')

  const alias = BOOK_ALIASES[name]
  if (alias) return alias
  if (CANONICAL_BOOKS.includes(name)) return name

  const split = name.match(/^([123])\s+(.+)$/)
  const ordinal = split?.[1] ?? ''
  const base = (split?.[2] ?? name).replace(/\s+/g, '')
  if (!base) return name

  const matches = CANONICAL_BOOKS.filter((book) => {
    const parts = book.match(/^([123])\s+(.+)$/)
    const bookOrdinal = parts?.[1] ?? ''
    const bookBase = (parts?.[2] ?? book).toLowerCase().replace(/\s+/g, '')
    return bookOrdinal === ordinal && (bookBase === base || bookBase.startsWith(base) || base.startsWith(bookBase))
  })

  return matches.length === 1 ? matches[0]! : name
}

interface ParsedReference {
  book: string
  chapter: number
  verse: number | null
  chapterEnd: number | null
  verseEnd: number | null
}

function parseReference(value: string): ParsedReference | null {
  const match = value.trim().match(/^(.+?)\s+(\d+)(?::(\d+))?(?:\s*[-\u2013\u2014]\s*(\d+))?$/)
  if (!match) return null

  const book = canonicalBookKey(match[1] ?? '')
  if (!book) return null

  const first = Number(match[2])
  const rangeEnd = match[4] !== undefined ? Number(match[4]) : null

  if (match[3] !== undefined) {
    return { book, chapter: first, verse: Number(match[3]), chapterEnd: null, verseEnd: rangeEnd }
  }

  // Obadiah, Philemon, 2/3 John and Jude have one chapter, and providers omit
  // the chapter in their canonical form ("3 John 2" means chapter 1, verse 2).
  if (SINGLE_CHAPTER_BOOKS.has(book)) {
    return { book, chapter: 1, verse: first, chapterEnd: null, verseEnd: rangeEnd }
  }

  return { book, chapter: first, verse: null, chapterEnd: rangeEnd, verseEnd: null }
}

/**
 * Guard against providers that silently resolve a missing reference to a
 * neighbouring verse or chapter (the ESV API does this, for example:
 * John 19:999 becomes John 19:42 and John 99 becomes John 21).
 *
 * Unrecognised formats are allowed through so providers can still handle
 * references this helper does not understand.
 */
export function referenceMatchesCanonical(requested: string, canonical: string): boolean {
  if (!canonical.trim()) return true

  const wanted = parseReference(requested)
  const got = parseReference(canonical)
  if (!wanted || !got) return true
  if (wanted.book !== got.book || wanted.chapter !== got.chapter) return false

  if (wanted.verse !== null) {
    if (got.verse === null || wanted.verse !== got.verse) return false
    return wanted.verseEnd === got.verseEnd
  }

  // A chapter request must not be narrowed to a single verse or widened to a
  // different chapter range.
  if (got.verse !== null) return false
  return wanted.chapterEnd === got.chapterEnd
}

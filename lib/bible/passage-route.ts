/**
 * Canonical URLs for the chapter-level passage pages.
 *
 * The reader has always been one URL (`/word/read?book=…&chapter=…`), so no
 * chapter had an address a crawler could index and no verse had a link target.
 * These routes are the additive address scheme:
 *
 *     /read/genesis/1
 *     /read/1-samuel/2
 *     /read/song-of-songs/1
 *
 * The slug is the book's display name, lowercased, with every run of
 * non-alphanumerics folded to a single hyphen. That is derived from the same
 * `BIBLE_BOOKS` list the reader names books from, so the two surfaces cannot
 * drift.
 *
 * This module is intentionally pure: it imports only the canon constant and
 * the book-name normaliser. `lib/services/verse-unit.ts` builds a Supabase
 * client at module scope, so importing it here would make the slug table
 * unloadable in a test or in any environment without database credentials.
 */
import { BIBLE_BOOKS, type BibleBook } from '@/lib/constants/books'
import { normalizeBookName } from '@/utils/book-helpers'

/** The URL slug for a book name, e.g. `1 Samuel` → `1-samuel`. */
export function bookSlug(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** The canonical slug for a canon book. */
export function passageSlug(book: Pick<BibleBook, 'name'>): string {
  return bookSlug(book.name)
}

/** `/read/<book>/<chapter>`, the one address for a chapter page. */
export function passagePath(book: Pick<BibleBook, 'name'>, chapter: number): string {
  return `/read/${passageSlug(book)}/${chapter}`
}

/**
 * Spellings that are real names for a canon book but not its `BIBLE_BOOKS`
 * display name. The reader already accepts these through
 * `normalizeBookName`; the synonym table is here so a hand-typed URL lands on
 * the same page instead of a 404.
 */
const BOOK_SYNONYMS: Readonly<Record<string, string>> = {
  'song of solomon': 'Song of Songs',
  canticles: 'Song of Songs',
  'song of songs': 'Song of Songs',
  'revelation of john': 'Revelation',
  'the revelation': 'Revelation',
}

const SLUG_TO_BOOK = new Map<string, BibleBook>(
  BIBLE_BOOKS.map((book) => [passageSlug(book), book]),
)

/**
 * The canon book a path segment names, or `null`.
 *
 * Accepts the canonical slug (`1-samuel`), the display name (`1 Samuel`), a
 * compact spelling (`1samuel`) and the known synonyms. Matching is
 * case-insensitive and tolerant of separators so a shared link with an
 * underscore still lands on the page.
 */
export function resolvePassageBook(segment: string): BibleBook | null {
  let raw = segment
  try {
    raw = decodeURIComponent(segment)
  } catch {
    // A malformed escape is not a book; fall through with the raw value.
  }
  const cleaned = raw.trim().replace(/_/g, '-').replace(/\s+/g, '-')
  if (!cleaned) return null

  const direct = SLUG_TO_BOOK.get(bookSlug(cleaned))
  if (direct) return direct

  const words = cleaned.replace(/-/g, ' ').trim()
  const normalized = normalizeBookName(words)
  const byName = BIBLE_BOOKS.find(
    (book) => book.name.toLowerCase() === normalized.toLowerCase(),
  )
  if (byName) return byName

  const synonym = BOOK_SYNONYMS[words.toLowerCase()]
  return synonym ? (BIBLE_BOOKS.find((book) => book.name === synonym) ?? null) : null
}

export interface PassageCoordinate {
  book: BibleBook
  chapter: number
}

/** Every chapter in canon order, the order prev/next walks. */
export function canonicalChapterSequence(): PassageCoordinate[] {
  const sequence: PassageCoordinate[] = []
  for (const book of BIBLE_BOOKS) {
    for (let chapter = 1; chapter <= book.chapters; chapter += 1) {
      sequence.push({ book, chapter })
    }
  }
  return sequence
}

/**
 * The chapters either side of this one, walking the whole canon.
 *
 * Genesis 1 has no previous chapter and Revelation 22 has no next; every other
 * chapter has both. Crossing a book boundary is a normal chapter step, not a
 * special case, so the page can offer "Numbers 36" from "Deuteronomy 1".
 */
export function passageNeighbours(
  book: Pick<BibleBook, 'name'>,
  chapter: number,
): { previous: PassageCoordinate | null; next: PassageCoordinate | null } {
  const sequence = canonicalChapterSequence()
  const index = sequence.findIndex(
    (entry) => entry.book.name === book.name && entry.chapter === chapter,
  )
  if (index < 0) return { previous: null, next: null }
  return {
    previous: index > 0 ? sequence[index - 1] : null,
    next: index + 1 < sequence.length ? sequence[index + 1] : null,
  }
}

/** `Genesis 1` — the label a page and a link use. */
export function passageLabel(book: Pick<BibleBook, 'name'>, chapter: number): string {
  return `${book.name} ${chapter}`
}

/**
 * The book's own name as the AI cache keys it.
 *
 * `cached_translations.reference` is written by the translation route with
 * `normalizeBookName(book)`, which is not the corpus spelling for one book:
 * "Song of Songs" is stored as "Song Of Songs". Every cache lookup in the
 * passage loader goes through this function so a read cannot miss a row that
 * the writer stored under the normalised spelling.
 */
export function cacheBookName(book: Pick<BibleBook, 'name'>): string {
  return normalizeBookName(book.name)
}

/**
 * The canon's display names, per locale.
 *
 * Two things are deliberately kept apart:
 *
 *   - the **identifier** — the canonical Latin name in `BIBLE_BOOKS`
 *     (`Genesis`, `1 Samuel`, `Song of Songs`), which is what `?book=` carries,
 *     what the chapter APIs receive, and what `canonicalBookKey` folds;
 *   - the **display label** — what the book select, the chapter title and the
 *     original-language panel show.
 *
 * Only the second is localised. A reader in `zh-Hant` sees 創世記 in the
 * picker while the URL stays `?book=Genesis`, so every existing deep link,
 * bookmark and API call keeps resolving. Nothing in this module ever returns a
 * localised string for use as an identifier.
 *
 * The names are not transliterations. Each non-English set was taken from the
 * edition this app actually serves for that language, so the book select and
 * the chapter text agree:
 *
 *   - `zh-Hant` from CUVT (helloao `cmn_cuv`, 新標點和合本),
 *   - `zh` from CUVS (`cmn_cu1`, 新标点和合本),
 *   - `fr` from LSG (`fra_lsg`, Louis Segond 1910),
 *   - `es` from RV1909 (`spa_r09`, Reina Valera 1909).
 *
 * `tests/bible/book-names.test.ts` pins the 66-per-locale count, the absence of
 * duplicates, and the absence of an English fallback outside `en`.
 */
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { canonicalBookKey } from '@/lib/bible/verse-text'

/** The shape `useI18n().t` and `loadMessages`-backed helpers already share. */
export type BookNameTranslate = (key: string, defaultText?: string) => string

/** Canonical key -> canonical Latin display name (the `en` catalogue's value). */
const CANONICAL_NAME_BY_KEY: ReadonlyMap<string, string> = new Map(
  BIBLE_BOOKS.map((book) => [canonicalBookKey(book.name), book.name]),
)

/**
 * The message key for one book's display name.
 *
 * Keys are the canonical key with its spaces removed (`1 samuel` ->
 * `book.1samuel`), so the key is stable across locales and cannot collide with
 * a translation of the name itself.
 */
export function bookNameKey(book: string): string {
  return `book.${canonicalBookKey(book).replace(/\s+/g, '')}`
}

/** Every book's message key, in canonical order. */
export const BOOK_NAME_KEYS: readonly string[] = BIBLE_BOOKS.map((book) => bookNameKey(book.name))

/** True only for an identifier the reader accepts in `?book=`. Never localised. */
export function isCanonicalBookName(value: string): boolean {
  return BIBLE_BOOKS.some((book) => book.name === value)
}

/**
 * The localised display name for a canonical book identifier.
 *
 * An identifier this canon does not contain is returned unchanged rather than
 * guessed at, and a missing catalogue entry falls back to the canonical Latin
 * name — the same rule `useI18n().t` applies everywhere else.
 */
export function localisedBookName(book: string, t: BookNameTranslate): string {
  const key = canonicalBookKey(book)
  const fallback = CANONICAL_NAME_BY_KEY.get(key) ?? book
  return t(bookNameKey(book), fallback)
}

/**
 * The optgroup heading for one testament.
 *
 * `old`/`new` are the identifiers the book table already uses; the label is
 * display only.
 */
export function testamentLabel(
  testament: 'old' | 'new',
  t: BookNameTranslate,
): string {
  return testament === 'old'
    ? t('testament.old', 'Old Testament')
    : t('testament.new', 'New Testament')
}

import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  BOOK_NAME_KEYS,
  bookNameKey,
  isCanonicalBookName,
  localisedBookName,
  testamentLabel,
} from '@/lib/bible/book-names'
import { BIBLE_BOOKS } from '@/lib/constants/books'

/**
 * The book select is localised, the identifiers behind it are not.
 *
 * These tests pin the two halves separately: 66 display names per locale with
 * no English fallback outside `en`, and an identifier space that stays the
 * canonical Latin of `BIBLE_BOOKS` so `?book=Genesis` keeps resolving.
 */

const LOCALES = ['en', 'es', 'fr', 'zh', 'zh-Hant'] as const
type Locale = (typeof LOCALES)[number]

type Catalogue = Record<string, string>

function catalogue(locale: Locale): Catalogue {
  return JSON.parse(
    readFileSync(join(process.cwd(), `locales/${locale}/books.json`), 'utf8'),
  ) as Catalogue
}

/**
 * Books whose established name in that language is spelled exactly as English.
 *
 * These are not fallbacks: a French reader genuinely reads "Job" and "Daniel",
 * a Spanish reader genuinely reads "1 Samuel" and "Nahum". Anything *not*
 * listed here that matches English is a missing translation, and the assertion
 * below is written to catch exactly that.
 */
const SAME_AS_ENGLISH: Record<Exclude<Locale, 'en' | 'zh' | 'zh-Hant'>, readonly string[]> = {
  es: ['book.1samuel', 'book.2samuel', 'book.job', 'book.daniel', 'book.joel', 'book.nahum'],
  fr: [
    'book.ruth',
    'book.1samuel',
    'book.2samuel',
    'book.esther',
    'book.job',
    'book.lamentations',
    'book.daniel',
    'book.amos',
    'book.nahum',
    'book.jude',
  ],
}

const HAN = /[\u3400-\u4dbf\u4e00-\u9fff]/

describe('book names: coverage', () => {
  it('the canon is 66 books in a fixed order', () => {
    expect(BIBLE_BOOKS).toHaveLength(66)
    expect(new Set(BIBLE_BOOKS.map((book) => book.name)).size).toBe(66)
  })

  it('every key is derived from the canonical Latin identifier', () => {
    expect(BOOK_NAME_KEYS).toHaveLength(66)
    expect(new Set(BOOK_NAME_KEYS).size).toBe(66)
    // Keys are ASCII: a localised name can never become a key by accident.
    for (const key of BOOK_NAME_KEYS) expect(key).toMatch(/^book\.[a-z0-9]+$/)
  })

  it.each(LOCALES)('%s has exactly the 66 keys the canon needs', (locale) => {
    const entries = catalogue(locale)
    const bookKeys = Object.keys(entries)
      .filter((key) => key.startsWith('book.'))
      .sort()
    expect(bookKeys).toEqual([...BOOK_NAME_KEYS].sort())
  })

  it.each(LOCALES)('%s has no duplicate display name', (locale) => {
    const entries = catalogue(locale)
    const names = BOOK_NAME_KEYS.map((key) => entries[key])
    expect(new Set(names).size).toBe(names.length)
  })

  it.each(LOCALES)('%s has no empty display name', (locale) => {
    const entries = catalogue(locale)
    for (const key of BOOK_NAME_KEYS) {
      expect(entries[key], `${locale} ${key}`).toBeTruthy()
      expect(entries[key].trim(), `${locale} ${key}`).not.toBe('')
    }
  })
})

describe('book names: no English leakage', () => {
  it.each(['zh', 'zh-Hant'] as const)('%s is written in Han characters', (locale) => {
    const entries = catalogue(locale)
    const english = catalogue('en')
    for (const key of BOOK_NAME_KEYS) {
      expect(entries[key], `${locale} ${key}`).toMatch(HAN)
      expect(entries[key], `${locale} ${key}`).not.toBe(english[key])
    }
  })

  it('zh (Simplified) and zh-Hant (Traditional) are not copies', () => {
    const simplified = catalogue('zh')
    const traditional = catalogue('zh-Hant')
    // The canon uses 約/约, 亞/亚, 歷/历, 啟/启, 羅/罗, 傳/传, 詩/诗, 馬/马 …
    // Most pairs are genuinely distinct; the four that coincide are named here
    // so a future bulk copy-paste of one into the other fails loudly.
    // The four books whose names are spelt identically in both scripts.
    const identical = BOOK_NAME_KEYS.filter((key) => simplified[key] === traditional[key])
    expect(identical.sort()).toEqual(
      [
        'book.proverbs',
        'book.songofsolomon',
        'book.lamentations',
        'book.luke',
      ].sort(),
    )
    // Everything else must differ: 創/创, 亞/亚, 歷/历, 啟/启, 羅/罗, 傳/传 …
    expect(BOOK_NAME_KEYS.length - identical.length).toBe(62)
  })

  it.each(['es', 'fr'] as const)('%s translates every name that has a distinct spelling', (locale) => {
    const entries = catalogue(locale)
    const english = catalogue('en')
    const allowed = new Set(SAME_AS_ENGLISH[locale])
    for (const key of BOOK_NAME_KEYS) {
      if (allowed.has(key)) continue
      expect(entries[key], `${locale} ${key} fell back to English`).not.toBe(english[key])
    }
  })

  it.each(LOCALES)('%s localises the testament optgroup labels', (locale) => {
    const entries = catalogue(locale)
    expect(entries['testament.old']).toBeTruthy()
    expect(entries['testament.new']).toBeTruthy()
    expect(entries['testament.old']).not.toBe(entries['testament.new'])
    if (locale === 'en') return
    expect(entries['testament.old']).not.toBe('Old Testament')
    expect(entries['testament.new']).not.toBe('New Testament')
  })
})

describe('book names: the identifiers stay canonical Latin', () => {
  it('every BIBLE_BOOKS identifier is accepted in ?book=', () => {
    for (const book of BIBLE_BOOKS) {
      expect(isCanonicalBookName(book.name)).toBe(true)
      expect(book.name).toMatch(/^[0-9A-Za-z ]+$/)
    }
  })

  it('Han labels never enter the identifier space', () => {
    // `en`'s labels *are* the identifiers, and French/Spanish share a handful of
    // Latin spellings with English (Job, Daniel, Ruth) — those still address the
    // same book. A Han label must never resolve, because a `?book=` built from
    // one would 404.
    for (const locale of ['zh', 'zh-Hant'] as const) {
      const entries = catalogue(locale)
      for (const key of BOOK_NAME_KEYS) {
        expect(isCanonicalBookName(entries[key]), `${locale} ${key}`).toBe(false)
      }
    }
  })

  it.each(LOCALES)('%s resolves an identifier to a display label without changing it', (locale) => {
    const entries = catalogue(locale)
    const t = (key: string, fallback?: string) => entries[key] ?? fallback ?? key
    for (const book of BIBLE_BOOKS) {
      expect(localisedBookName(book.name, t)).toBe(entries[bookNameKey(book.name)])
    }
  })

  it('falls back to the canonical Latin name when a key is missing', () => {
    const empty = (_key: string, fallback?: string) => fallback ?? ''
    expect(localisedBookName('Genesis', empty)).toBe('Genesis')
    expect(localisedBookName('1 Samuel', empty)).toBe('1 Samuel')
    expect(localisedBookName('Song of Songs', empty)).toBe('Song of Songs')
    expect(testamentLabel('old', empty)).toBe('Old Testament')
    expect(testamentLabel('new', empty)).toBe('New Testament')
  })

  it('an unknown identifier is returned unchanged rather than guessed at', () => {
    const entries = catalogue('zh-Hant')
    const t = (key: string, fallback?: string) => entries[key] ?? fallback ?? key
    expect(localisedBookName('Gospel of Thomas', t)).toBe('Gospel of Thomas')
  })

  it('the select submits the identifier, not the label', () => {
    const source = readFileSync(join(process.cwd(), 'components/bible-reader.tsx'), 'utf8')
    expect(source).toContain('<option key={book.name} value={book.name}>')
    expect(source).not.toMatch(/value=\{localisedBookName/)
    expect(source).not.toMatch(/value=\{selectedBookLabel\}/)
  })
})

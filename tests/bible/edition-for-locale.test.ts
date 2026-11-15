import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'
import {
  EXPLICIT_EDITION_PARAMS,
  FALLBACK_EDITION,
  PREFERRED_EDITION_BY_LOCALE,
  explicitEditionCode,
  isLocaleDefaultEligible,
  preferredEditionForLocale,
  resolveReaderEdition,
} from '@/lib/bible/edition-for-locale'
import { BIBLE_EDITIONS, editionForCode, type BibleEdition } from '@/lib/bible/versions'
import { SUPPORTED_LOCALES, normalizeLocale } from '@/lib/i18n'

/**
 * The reader's default edition, per interface language.
 *
 * The gap being pinned: Veritas already served four published, public-domain,
 * chapter-cost editions for the non-English interfaces, but a French reader
 * with a French interface was still given the English default. These tests
 * hold the two halves of the fix apart from each other:
 *
 * 1. the mapping — every supported locale has a decision, and the two Chinese
 *    script choices never cross (the wrong glyph set is a wrong text);
 * 2. the precedence — an explicit edition always wins, and a locale default
 *    never becomes a lock.
 *
 * Nothing here reaches the network, the DOM or the database.
 */

const editions = BIBLE_EDITIONS as readonly BibleEdition[]

const LOCALES = ['en', 'es', 'fr', 'zh', 'zh-Hant'] as const

describe('the locale mapping', () => {
  it('decides for every supported interface locale', () => {
    // The key type is `Record<SupportedLocale, …>`, so this failing to compile
    // is the point: a new locale cannot silently inherit English.
    expect(Object.keys(PREFERRED_EDITION_BY_LOCALE).sort()).toEqual([...SUPPORTED_LOCALES].sort())
  })

  it('maps the four non-English interfaces to their own published edition', () => {
    expect(preferredEditionForLocale('fr')).toBe('LSG')
    expect(preferredEditionForLocale('es')).toBe('RV1909')
    expect(preferredEditionForLocale('zh')).toBe('CUVS')
    expect(preferredEditionForLocale('zh-Hant')).toBe('CUVT')
  })

  it('leaves English alone', () => {
    expect(preferredEditionForLocale('en')).toBeNull()
    expect(resolveReaderEdition({ locale: 'en' })).toEqual({
      code: FALLBACK_EDITION,
      source: 'fallback',
    })
  })

  it('answers null for a locale this app does not have a decision for', () => {
    for (const locale of [null, undefined, '', '   ', 'klingon', 'de', 'ja', 'pt-BR', 'XX']) {
      expect(preferredEditionForLocale(locale), String(locale)).toBeNull()
    }
  })

  it('folds region and script subtags the same way the locale switcher does', () => {
    // `normalizeLocale` is the one place that decision is made; this module
    // must not hold a second table.
    expect(preferredEditionForLocale('zh-TW')).toBe('CUVT')
    expect(preferredEditionForLocale('zh-HK')).toBe('CUVT')
    expect(preferredEditionForLocale('zh-CN')).toBe('CUVS')
    expect(preferredEditionForLocale('zh-SG')).toBe('CUVS')
    expect(preferredEditionForLocale('zh-Hans')).toBe('CUVS')
    expect(normalizeLocale('zh-MO')).toBe('zh-Hant')
  })
})

describe('Simplified and Traditional are different texts', () => {
  it('never lets zh resolve to the Traditional edition, or zh-Hant to the Simplified', () => {
    expect(preferredEditionForLocale('zh')).not.toBe('CUVT')
    expect(preferredEditionForLocale('zh-Hant')).not.toBe('CUVS')
  })

  it('names editions whose own script matches the locale', () => {
    expect(editionForCode('CUVS')?.language).toBe('zh-Hans')
    expect(editionForCode('CUVT')?.language).toBe('zh-Hant')
    expect(editionForCode(preferredEditionForLocale('zh'))?.language).toBe('zh-Hans')
    expect(editionForCode(preferredEditionForLocale('zh-Hant'))?.language).toBe('zh-Hant')
  })
})

describe('every mapped code is checked against the edition table', () => {
  const mapped = Object.values(PREFERRED_EDITION_BY_LOCALE).filter(
    (code): code is NonNullable<typeof code> => code !== null,
  )

  it('maps only codes that exist', () => {
    expect(mapped.length).toBeGreaterThan(0)
    for (const code of mapped) {
      expect(editionForCode(code), code).not.toBeNull()
      expect(editions.map((edition) => edition.code)).toContain(code)
    }
  })

  it('maps only published editions that actually serve their own text', () => {
    for (const code of mapped) {
      const edition = editionForCode(code)
      expect(edition?.served, code).toBe(true)
      expect(edition?.unavailable, code).toBeUndefined()
      expect(edition?.hardRequiresKey, code).toBeUndefined()
      expect(edition?.aiGenerated, code).toBeUndefined()
    }
  })

  it('refuses a substituted, key-gated or machine-generated edition', () => {
    for (const code of ['NASB', 'CSB', 'NIV', 'NLT', 'AIV', 'NRSVue', 'NOT-A-CODE']) {
      expect(isLocaleDefaultEligible(editionForCode(code)), code).toBe(false)
      expect(preferredEditionForLocale('fr'), 'sanity').not.toBe(code)
    }
  })

  it('never defaults anyone to the machine-generated edition', () => {
    expect(mapped).not.toContain('AIV')
    for (const locale of SUPPORTED_LOCALES) {
      expect(preferredEditionForLocale(locale)).not.toBe('AIV')
    }
  })
})

describe('availability is checked, not assumed', () => {
  it('gives up the preference when this deployment cannot serve the edition', () => {
    expect(preferredEditionForLocale('fr', { LSG: 'no provider key' })).toBeNull()
    expect(preferredEditionForLocale('zh', { CUVS: 'no provider key' })).toBeNull()
    expect(
      resolveReaderEdition({ locale: 'fr', unserved: { LSG: 'no provider key' } }),
    ).toEqual({ code: FALLBACK_EDITION, source: 'fallback' })
  })

  it('falls back to no preference rather than to a different edition', () => {
    // The failure mode this forbids: the French default degrades to whatever
    // edition happens to be first in the table instead of to `null`.
    expect(preferredEditionForLocale('fr', { LSG: 'gone' })).not.toBe('ESV')
    expect(preferredEditionForLocale('fr', { LSG: 'gone' })).toBeNull()
  })
})

describe('precedence', () => {
  it('lets an explicit ?translation= beat the locale default', () => {
    expect(
      resolveReaderEdition({ params: { translation: 'WEB' }, locale: 'fr' }),
    ).toEqual({ code: 'WEB', source: 'url' })
  })

  it('lets the ?version= alias — the edition API’s spelling — do the same', () => {
    expect(EXPLICIT_EDITION_PARAMS).toContain('version')
    expect(
      resolveReaderEdition({ params: { version: 'KJV' }, locale: 'es' }),
    ).toEqual({ code: 'KJV', source: 'url' })
  })

  it('prefers ?translation= when both spellings are present', () => {
    expect(
      resolveReaderEdition({ params: { translation: 'WEB', version: 'KJV' }, locale: 'fr' }),
    ).toEqual({ code: 'WEB', source: 'url' })
    // An empty `?translation=` makes no claim, so the alias is still read.
    expect(
      resolveReaderEdition({ params: { translation: '', version: 'KJV' }, locale: 'fr' }),
    ).toEqual({ code: 'KJV', source: 'url' })
  })

  it('canonicalises the pre-rename AISRC code instead of inventing an alias layer', () => {
    expect(explicitEditionCode('AISRC')).toBe('AIV')
    expect(explicitEditionCode('  lsg ')).toBe('LSG')
    expect(explicitEditionCode('  ')).toBeNull()
    expect(explicitEditionCode(null)).toBeNull()
  })

  it('keeps an unknown explicit code explicit so the reader can refuse it by name', () => {
    expect(explicitEditionCode('NOT-A-TRANSLATION')).toBe('NOT-A-TRANSLATION')
    expect(
      resolveReaderEdition({ params: { translation: 'NOT-A-TRANSLATION' }, locale: 'fr' }),
    ).toEqual({ code: 'NOT-A-TRANSLATION', source: 'url' })
  })

  it('a persisted choice survives a locale change (the important one)', () => {
    // The reader's persisted choice IS `?translation=` in the URL: the server
    // page reads it back on every render, and `LanguageSwitcher` refreshes the
    // page rather than rebuilding the URL. So a reader who deliberately picked
    // WEB in a French interface, then switched the interface to Spanish, must
    // still get WEB — not RV1909.
    const persisted = { translation: 'WEB' }
    expect(resolveReaderEdition({ params: persisted, locale: 'fr' }).code).toBe('WEB')
    expect(resolveReaderEdition({ params: persisted, locale: 'es' }).code).toBe('WEB')
    expect(resolveReaderEdition({ params: persisted, locale: 'zh-Hant' }).code).toBe('WEB')
    expect(resolveReaderEdition({ params: persisted, locale: 'en' }).code).toBe('WEB')
  })

  it('falls back to the locale default only when nothing explicit is present', () => {
    expect(resolveReaderEdition({ params: {}, locale: 'fr' })).toEqual({
      code: 'LSG',
      source: 'locale',
    })
    expect(resolveReaderEdition({ params: { book: 'Genesis', chapter: '1' }, locale: 'zh' })).toEqual(
      { code: 'CUVS', source: 'locale' },
    )
    expect(resolveReaderEdition({ locale: 'klingon' })).toEqual({
      code: FALLBACK_EDITION,
      source: 'fallback',
    })
  })

  it('reports where the edition came from, so the reader can say why', () => {
    expect(resolveReaderEdition({ locale: 'fr' }).source).toBe('locale')
    expect(resolveReaderEdition({ locale: 'en' }).source).toBe('fallback')
    expect(resolveReaderEdition({ params: { translation: 'LSG' }, locale: 'en' }).source).toBe('url')
  })
})

/**
 * The wiring claims that cannot be reached from a pure function.
 *
 * The reader persists a choice by rewriting `?translation=` and by stopping the
 * locale follow; both live in the client component. Reading its source is the
 * cheapest guard that neither half is dropped in a refactor — the same
 * technique `tests/components/lexicon-untranslated-note.test.ts` uses.
 */
describe('the reader’s wiring', () => {
  const readerSource = readFileSync(join(process.cwd(), 'components/bible-reader.tsx'), 'utf8')

  it('persists a pick as ?translation= and stops following the locale', () => {
    expect(readerSource).toContain("params.set('translation', code)")
    expect(readerSource).toContain('setFollowsLocale(false)')
  })

  it('never writes the locale default into the URL, so a default stays a default', () => {
    // The only writer of the parameter is the reader's own pick. If the default
    // were written back, a French reader's link would lock LSG for a Spanish
    // reader and the default would become a choice.
    const writes = readerSource.match(/params\.set\('translation'/g) ?? []
    expect(writes).toHaveLength(1)
  })

  it('shows the locale default beside the picker', () => {
    expect(readerSource).toContain('localeDefault={followsLocale ? localeDefaultEdition : null}')
    const picker = readFileSync(join(process.cwd(), 'components/edition-picker.tsx'), 'utf8')
    expect(picker).toContain("edition.note.localeDefault")
  })
})

/**
 * The note under the picker, in all five locales.
 *
 * An English sentence in a French reader is the defect this whole change is
 * about, one layer out: the reader would be told, in a language they did not
 * choose, why the text switched to their language.
 */
describe.each(LOCALES)('locale-default note: %s', (locale) => {
  const load = () =>
    JSON.parse(
      readFileSync(join(process.cwd(), 'locales', locale, 'editions.json'), 'utf8'),
    ) as Record<string, string>

  it('exists and keeps both placeholders', () => {
    const value = load()['edition.note.localeDefault']
    expect(typeof value).toBe('string')
    expect(value).toContain('{code}')
    expect(value).toContain('{language}')
  })

  it('is not an empty string and not a raw key', () => {
    const value = load()['edition.note.localeDefault']
    expect(value.trim().length).toBeGreaterThan(0)
    expect(value).not.toMatch(/^[a-z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9]+)+$/)
  })
})

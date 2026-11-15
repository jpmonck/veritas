/**
 * One locale decision, and the cache key that depends on it.
 *
 * The defect pinned here: `detectUiLanguage` truncated the tag at the first
 * hyphen, so a `zh-Hant` request was filed under `zh` — the *Simplified* key.
 * `cached_translations` has a unique index on
 * `(reference, source_language, ui_language, translation_style,
 * generation_mode)`, so a Traditional reader and a Simplified reader upserted
 * the same row and overwrote each other. Both halves are guarded: the fold in
 * `lib/i18n.ts`, and the cache-key derivation that must use it whole.
 */
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CACHE_LOCALE,
  SUPPORTED_LOCALES,
  localeForCacheKey,
  normalizeLocale,
  type SupportedLocale,
} from '@/lib/i18n'
import { preferredEditionForLocale } from '@/lib/bible/edition-for-locale'

/** The five columns the cache's unique index is built from. */
function cacheKey(localeTag: string, reference = 'Genesis 1:1') {
  return {
    reference,
    source_language: 'hebrew',
    ui_language: localeForCacheKey(localeTag),
    translation_style: 'theological',
    generation_mode: 'auto',
  }
}

/** One row per behaviour that must hold, not per string. */
const FOLD: ReadonlyArray<readonly [string, SupportedLocale]> = [
  // Traditional: the script subtag or a Traditional region, never `zh`.
  ['zh-Hant', 'zh-Hant'],
  ['zh-TW', 'zh-Hant'],
  ['zh-HK', 'zh-Hant'],
  ['zh-MO', 'zh-Hant'],
  ['zh-Hant-HK', 'zh-Hant'],
  ['zh-Hant-TW', 'zh-Hant'],
  ['ZH-hAnT', 'zh-Hant'],
  ['zh-hant', 'zh-Hant'],
  // Simplified: bare `zh` is the existing Simplified locale, not Traditional.
  ['zh', 'zh'],
  ['zh-CN', 'zh'],
  ['zh-SG', 'zh'],
  ['zh-MY', 'zh'],
  ['zh-Hans', 'zh'],
  ['zh-Hans-CN', 'zh'],
  ['zh-Hans-SG', 'zh'],
  // A script subtag is explicit and outranks a contradictory region.
  ['zh-Hant-CN', 'zh-Hant'],
  ['zh-Hans-TW', 'zh'],
  // No script distinction: any trailing subtag folds to the primary.
  ['en', 'en'],
  ['en-US', 'en'],
  ['fr', 'fr'],
  ['fr-CA', 'fr'],
  ['es', 'es'],
  ['es-419', 'es'],
]

describe('the canonical locale fold', () => {
  it('keeps Traditional and Simplified apart while folding regions', () => {
    for (const [tag, expected] of FOLD) {
      expect(normalizeLocale(tag), tag).toBe(expected)
    }
  })

  it('never lets one tag reach another locale through a substring', () => {
    // The old bug in one line: truncating `zh-Hant` produced `zh`. Truncation
    // must never be a way to get a key, so every Traditional tag resolves to
    // Traditional and every Simplified tag to Simplified, with no crossover.
    const traditional = FOLD.filter(([, canonical]) => canonical === 'zh-Hant')
    const simplified = FOLD.filter(([, canonical]) => canonical === 'zh')
    expect(traditional.length).toBeGreaterThan(0)
    expect(simplified.length).toBeGreaterThan(0)
    for (const [tag] of traditional) expect(localeForCacheKey(tag), tag).not.toBe('zh')
    for (const [tag] of simplified) expect(localeForCacheKey(tag), tag).not.toBe('zh-Hant')
  })

  it('is total for junk, empty and mixed-case input', () => {
    const junk: Array<string | null | undefined> = [
      null,
      undefined,
      '',
      '   ',
      'xx',
      'de-DE',
      'ja',
      '123',
      '-',
      'zh-',
      'zh--hant',
      'zh_',
      'hant',
      'ZH-HANT-',
    ]
    for (const tag of junk) {
      expect(() => normalizeLocale(tag), String(tag)).not.toThrow()
      expect(() => localeForCacheKey(tag), String(tag)).not.toThrow()
      const key = localeForCacheKey(tag)
      expect(key, String(tag)).toBeDefined()
      expect(typeof key, String(tag)).toBe('string')
      expect([...SUPPORTED_LOCALES], String(tag)).toContain(key)
    }
  })

  it('defaults an unknown tag to a locale that is neither Chinese script', () => {
    expect(localeForCacheKey('de-DE')).toBe(DEFAULT_CACHE_LOCALE)
    expect(localeForCacheKey('klingon')).toBe('en')
    expect(DEFAULT_CACHE_LOCALE).not.toBe('zh')
    expect(DEFAULT_CACHE_LOCALE).not.toBe('zh-Hant')
  })

  it('agrees with normalizeLocale wherever normalizeLocale answers', () => {
    for (const [tag] of FOLD) {
      const canonical = normalizeLocale(tag)
      expect(canonical, tag).not.toBeNull()
      expect(localeForCacheKey(tag), tag).toBe(canonical)
    }
  })

  it('only ever produces a supported locale', () => {
    const produced = new Set(FOLD.map(([tag]) => localeForCacheKey(tag)))
    for (const locale of produced) expect([...SUPPORTED_LOCALES]).toContain(locale)
    // The point of the fix: both Chinese scripts are reachable and distinct.
    expect(produced.has('zh')).toBe(true)
    expect(produced.has('zh-Hant')).toBe(true)
  })
})

describe('the cache key', () => {
  it('is different for zh-Hant and zh on the same verse', () => {
    const traditional = cacheKey('zh-Hant')
    const simplified = cacheKey('zh')
    // The key inputs differ, not merely the strings that produced them: the
    // whole tuple must differ in exactly the dimension the bug collapsed.
    expect(traditional).not.toEqual(simplified)
    expect(traditional.reference).toBe(simplified.reference)
    expect(traditional.source_language).toBe(simplified.source_language)
    expect(traditional.translation_style).toBe(simplified.translation_style)
    expect(traditional.generation_mode).toBe(simplified.generation_mode)
    expect(traditional.ui_language).toBe('zh-Hant')
    expect(simplified.ui_language).toBe('zh')
  })

  it('keeps every Traditional region and script spelling on one key', () => {
    for (const tag of ['zh-Hant', 'zh-TW', 'zh-HK', 'zh-MO', 'zh-Hant-HK']) {
      expect(cacheKey(tag).ui_language, tag).toBe('zh-Hant')
    }
    for (const tag of ['zh', 'zh-CN', 'zh-SG', 'zh-Hans', 'zh-Hans-CN']) {
      expect(cacheKey(tag).ui_language, tag).toBe('zh')
    }
  })

  it('never lets a Traditional key collide with a Simplified one', () => {
    const keyToScript = new Map<string, SupportedLocale>()
    for (const [tag, expected] of FOLD) {
      const key = cacheKey(tag).ui_language
      const previous = keyToScript.get(key)
      // Every tag that maps to the same key must belong to the same script;
      // one key can never be reached by both the `zh` and `zh-Hant` families.
      if (previous) expect(previous, tag).toBe(expected)
      keyToScript.set(key, expected)
    }
    expect(keyToScript.has('zh')).toBe(true)
    expect(keyToScript.has('zh-Hant')).toBe(true)
    expect(keyToScript.get('zh')).not.toBe(keyToScript.get('zh-Hant'))
  })
})

describe('the edition mapping still follows the fold', () => {
  it('keeps zh on CUVS and zh-Hant on CUVT', () => {
    expect(preferredEditionForLocale('zh')).toBe('CUVS')
    expect(preferredEditionForLocale('zh-Hant')).toBe('CUVT')
  })

  it('keeps Traditional regions on CUVT and Simplified regions on CUVS', () => {
    for (const tag of ['zh-TW', 'zh-HK', 'zh-MO', 'zh-Hant-HK']) {
      expect(preferredEditionForLocale(tag), tag).toBe('CUVT')
    }
    for (const tag of ['zh-CN', 'zh-SG', 'zh-Hans']) {
      expect(preferredEditionForLocale(tag), tag).toBe('CUVS')
    }
  })
})

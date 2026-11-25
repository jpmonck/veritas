import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * The lexicon's "presented untranslated" note, in all five locales.
 *
 * The reference lexica are deliberately not machine-translated. That decision
 * is only honest if the page says so in the reader's own language: an English
 * note under a French page is the same defect as an English entry, one layer
 * out. The note must also never read as a failure to load, which is why the
 * copy is pinned here as "kept deliberately, not because a translation is
 * missing" rather than a generic placeholder.
 *
 * Work codes (`BDB`, `TBESH`, `Gesenius`, `TBESG`, `Strong's`) are identities
 * and stay untranslated in every locale.
 */

const LOCALES = ['en', 'es', 'fr', 'zh', 'zh-Hant'] as const
type Locale = (typeof LOCALES)[number]

type Catalogue = Record<string, string>

function load(locale: Locale): Catalogue {
  return JSON.parse(
    readFileSync(join(process.cwd(), `locales/${locale}/components.json`), 'utf8'),
  ) as Catalogue
}

const NOTE_KEYS = [
  'lexicon.untranslated.badge',
  'lexicon.untranslated.body',
  'lexicon.untranslated.works',
] as const

/** A value that is itself a dotted key path is a render of a raw key. */
const RAW_KEY = /^[a-z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9]+)+$/
const PLACEHOLDER = /\{([a-zA-Z]+)\}/g

function placeholders(value: string): string[] {
  return [...value.matchAll(PLACEHOLDER)].map((match) => match[1]).sort()
}

const noteSource = readFileSync(
  join(process.cwd(), 'components/lexicon-untranslated-note.tsx'),
  'utf8',
)

describe.each(LOCALES)('lexicon note: %s', (locale) => {
  it('has all three keys', () => {
    const entries = load(locale)
    const missing = NOTE_KEYS.filter((key) => !(key in entries))
    expect(missing, `missing from ${locale}/components.json`).toEqual([])
  })

  it('has no empty or key-shaped value', () => {
    const entries = load(locale)
    for (const key of NOTE_KEYS) {
      const value = entries[key]
      expect(value, `${locale} ${key}`).toBeTruthy()
      expect(value.trim(), `${locale} ${key}`).not.toBe('')
      expect(value, `${locale} ${key} renders a raw key`).not.toMatch(RAW_KEY)
      expect(value, `${locale} ${key} is the bare key`).not.toBe(key)
    }
  })

  it('names the imported works without translating their codes', () => {
    const entries = load(locale)
    for (const code of ['BDB', 'TBESH', 'Gesenius', 'TBESG', 'Strong’s']) {
      expect(entries['lexicon.untranslated.body'], `${locale} dropped ${code}`).toContain(code)
    }
  })
})

describe.each(LOCALES.filter((locale) => locale !== 'en'))(
  'lexicon note: %s is not English',
  (locale) => {
    it('translates every phrase, including the badge', () => {
      const entries = load(locale)
      const english = load('en')
      const untranslated = NOTE_KEYS.filter((key) => entries[key] === english[key])
      expect(untranslated, `${locale} falls back to English`).toEqual([])
    })

    it('keeps the {works} placeholder the entry page substitutes', () => {
      const entries = load(locale)
      expect(placeholders(entries['lexicon.untranslated.works'])).toEqual(['works'])
    })
  },
)

describe('lexicon note: the two Han locales are genuinely distinct', () => {
  it('Traditional is not a copy of Simplified', () => {
    const simplified = load('zh')
    const traditional = load('zh-Hant')
    for (const key of NOTE_KEYS) {
      expect(traditional[key], `${key} is Simplified`).not.toBe(simplified[key])
    }
    expect(simplified['lexicon.untranslated.badge']).toBe('原文呈现')
    expect(traditional['lexicon.untranslated.badge']).toBe('原文呈現')
  })
})

describe('lexicon note: every lexicon surface renders it once', () => {
  it('the component reads the catalogue with a fallback for each key', () => {
    for (const key of NOTE_KEYS) {
      expect(noteSource, `no t('${key}')`).toContain(`'${key}'`)
    }
    expect(noteSource).toContain("'use client'")
    expect(noteSource).toContain('useOptionalI18n')
  })

  it('is mounted on the browser, the entry page and the analysis document', () => {
    // The analysis note lives in `analysis-body.tsx`, which renders both
    // `/lexicon/analysis` and `/lexicon/analysis/[language]`; the two addresses
    // share one mount so they cannot drift.
    const surfaces = [
      'components/lexicon-browser.tsx',
      'components/lexicon-entry.tsx',
      'app/lexicon/analysis/analysis-body.tsx',
    ]
    for (const file of surfaces) {
      const surface = readFileSync(join(process.cwd(), file), 'utf8')
      expect(surface, `${file} does not render the note`).toContain('<LexiconUntranslatedNote')
    }
  })
})

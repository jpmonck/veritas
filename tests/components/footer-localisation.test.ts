import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { unavailableReasonText } from '@/lib/bible/edition-availability'
import { editionForCode } from '@/lib/bible/versions'

/**
 * The site footer, in all five locales.
 *
 * The footer renders on EVERY route, so an English footer is an English site no
 * matter how well the page above it is translated. These assertions are a list
 * of keys rather than a snapshot: a snapshot of the English fallback would pass
 * while a locale silently rendered English, which is the failure this pins.
 *
 * The proper nouns are the one thing a translation must not touch: `MIT`, the
 * `MIT License` name, `GitHub` and the copyright holder are identities, not
 * prose.
 */

const LOCALES = ['en', 'es', 'fr', 'zh', 'zh-Hant'] as const
type Locale = (typeof LOCALES)[number]

type Catalogue = Record<string, string>

function load(locale: Locale, namespace: string): Catalogue {
  return JSON.parse(
    readFileSync(join(process.cwd(), `locales/${locale}/${namespace}.json`), 'utf8'),
  ) as Catalogue
}

const FEATURE_IDS = [
  'originalLanguage',
  'historicalTheology',
  'systematicTheology',
  'crossReference',
  'scholarlyCommentary',
  'translations',
] as const

/** The keys of the footer's "Read the corpus" column, which the component builds from a table. */
const CORPUS_IDS = [
  'lexicon',
  'lexiconHebrew',
  'lexiconGreek',
  'bible',
  'reader',
  'education',
  'library',
  'historicalTexts',
  'credits',
] as const

/** Every key `components/trust-footer.tsx` asks the catalogue for. */
const FOOTER_KEYS = [
  'footer.tagline',
  ...FEATURE_IDS.flatMap((id) => [`footer.feature.${id}`, `footer.feature.${id}.tip`]),
  'footer.resources',
  'footer.link.documentation',
  'footer.link.researchGuides',
  'footer.link.scholarlyPapers',
  'footer.community',
  'footer.corpus',
  ...CORPUS_IDS.map((id) => `footer.link.${id}`),
  'footer.link.forScholars',
  'footer.link.forPastors',
  'footer.link.forStudents',
  'footer.link.contributing',
  'footer.motto',
  'footer.licence',
  'footer.link.source',
  'footer.link.contribute',
] as const

/** A value that is itself a dotted key path is a render of a raw key. */
const RAW_KEY = /^[a-z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9]+)+$/
const PLACEHOLDER = /\{([a-zA-Z]+)\}/g

function placeholders(value: string): string[] {
  return [...value.matchAll(PLACEHOLDER)].map((match) => match[1]).sort()
}

/**
 * The one key that may legitimately equal its English value: the French word
 * for "Documentation" is "Documentation". Anything else coinciding is an
 * untranslated string.
 */
const MAY_EQUAL_ENGLISH: Partial<Record<Locale, readonly string[]>> = {
  fr: ['footer.link.documentation'],
}

describe.each(LOCALES)('footer: %s', (locale) => {
  it('has every key the component asks for', () => {
    const entries = load(locale, 'footer')
    const missing = FOOTER_KEYS.filter((key) => !(key in entries))
    expect(missing, `missing from ${locale}/footer.json`).toEqual([])
  })

  it('has no empty, key-shaped or extra value', () => {
    const entries = load(locale, 'footer')
    for (const key of FOOTER_KEYS) {
      const value = entries[key]
      expect(value, `${locale} ${key}`).toBeTruthy()
      expect(value.trim(), `${locale} ${key}`).not.toBe('')
      expect(value, `${locale} ${key} renders a raw key`).not.toMatch(RAW_KEY)
      expect(value, `${locale} ${key} is the bare key`).not.toBe(key)
    }
    // A stray key is copy nobody renders, and it hides drift from review.
    expect(Object.keys(entries).sort()).toEqual([...FOOTER_KEYS].sort())
  })

  it('keeps the proper nouns untranslated', () => {
    const entries = load(locale, 'footer')
    expect(entries['footer.licence']).toContain('MIT License')
    expect(entries['footer.licence']).toContain('jpmonck')
    expect(entries['footer.link.source']).toContain('GitHub')
    // Edition and translation codes are identities too.
    for (const code of ['ESV', 'KJV', 'WEB', 'NASB', 'CSB', 'NRSVue', 'API.Bible']) {
      expect(entries['footer.feature.translations.tip'], `${locale} dropped ${code}`).toContain(code)
    }
  })
})

describe.each(LOCALES.filter((locale) => locale !== 'en'))('footer: %s is translated', (locale) => {
  it('every string is in the locale’s own words', () => {
    const entries = load(locale, 'footer')
    const english = load('en', 'footer')
    const allowed = MAY_EQUAL_ENGLISH[locale] ?? []
    const untranslated = FOOTER_KEYS.filter(
      (key) => entries[key] === english[key] && !allowed.includes(key),
    )
    expect(untranslated).toEqual([])
  })

  it('keeps every placeholder the English copy uses', () => {
    const entries = load(locale, 'footer')
    const english = load('en', 'footer')
    for (const key of FOOTER_KEYS) {
      expect(placeholders(entries[key]), `${locale} ${key}`).toEqual(
        placeholders(english[key] ?? ''),
      )
    }
  })
})

describe('footer: the two Han locales are genuinely distinct', () => {
  it('Traditional is not a copy of Simplified', () => {
    const simplified = load('zh', 'footer')
    const traditional = load('zh-Hant', 'footer')
    const identical = FOOTER_KEYS.filter((key) => simplified[key] === traditional[key])
    // A handful of strings are naturally identical across the scripts, but a
    // wholesale copy would mean the second locale was never written.
    expect(identical.length).toBeLessThan(FOOTER_KEYS.length / 3)
    for (const key of ['footer.tagline', 'footer.motto', 'footer.resources'] as const) {
      expect(traditional[key], `${key} is Simplified`).not.toBe(simplified[key])
    }
    expect(traditional['footer.tagline']).toContain('開放原始碼')
    expect(simplified['footer.tagline']).toContain('开放源代码')
  })
})

describe('footer: the component renders the catalogue, never literals', () => {
  const source = readFileSync(join(process.cwd(), 'components/trust-footer.tsx'), 'utf8')

  it('asks the catalogue for every footer string', () => {
    // The feature chips are built from an id table, so their keys are a
    // template; the rest are literals.
    for (const id of FEATURE_IDS) {
      expect(source, `trust-footer.tsx has no ${id} chip`).toContain(`id: '${id}'`)
    }
    expect(source).toContain('t(`footer.feature.${feature.id}`')
    expect(source).toContain('t(`footer.feature.${feature.id}.tip`')
    for (const link of ['documentation', 'researchGuides', 'scholarlyPapers', 'forScholars', 'forPastors', 'forStudents', 'contributing']) {
      expect(source, `trust-footer.tsx has no ${link} link`).toContain(`key: '${link}'`)
    }
    // The corpus column is the crawlable path into the lexicon, the chapter
    // index and the library; a renamed key here would silently retitle a link.
    for (const link of CORPUS_IDS) {
      expect(source, `trust-footer.tsx has no ${link} link`).toContain(`key: '${link}'`)
    }
    expect(source).toContain('t(`footer.link.${link.key}`')
    for (const key of [
      'footer.tagline',
      'footer.resources',
      'footer.community',
      'footer.corpus',
      'footer.motto',
      'footer.licence',
      'footer.link.source',
      'footer.link.contribute',
    ] as const) {
      expect(source, `trust-footer.tsx never asks for ${key}`).toContain(`'${key}'`)
    }
  })

  it('passes a fallback for every t() call', () => {
    const bare = [...source.matchAll(/\bt\(\s*(['"])([^'"]+)\1\s*\)/g)].map((match) => match[2])
    expect(bare, 'trust-footer.tsx calls t() without a fallback').toEqual([])
  })

  it('is a client component, so the reader’s locale reaches it', () => {
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).toContain('useI18n()')
  })
})

/**
 * The NRSVue reason is a licensing fact that used to leak English into every
 * locale below the picker. The fact stays in the table; its RENDERING is
 * localised, and no locale may invent a different reason.
 */
describe('the NRSVue licence reason is rendered in the reader’s language', () => {
  const english = 'No API.Bible licence for the NRSVue is attached to this deployment, so the text cannot load.'

  it.each(LOCALES)('%s carries the reason with the proper nouns intact', (locale) => {
    const entries = load(locale, 'editions')
    const reason = entries['edition.unavailableReason.NRSVue']
    expect(reason, `${locale} has no NRSVue reason`).toBeTruthy()
    expect(reason).toContain('NRSVue')
    expect(reason).toContain('API.Bible')
    if (locale !== 'en') expect(reason, `${locale} is still English`).not.toBe(english)
  })

  it('renders the localised reason when a catalogue is supplied', () => {
    const nrsvue = editionForCode('NRSVue')!
    const messages = load('zh-Hant', 'editions')
    const t = (key: string, fallback?: string) => messages[key] ?? fallback ?? key
    expect(unavailableReasonText(nrsvue, t)).toBe(messages['edition.unavailableReason.NRSVue'])
  })

  it('quotes the fact verbatim when there is no catalogue', () => {
    // The API error body and the environment check have no locale: they must
    // keep the English fact a reader can match against a log.
    const nrsvue = editionForCode('NRSVue')!
    expect(unavailableReasonText(nrsvue)).toBe(nrsvue.unavailable)
  })

  it('leaves an environment reason alone, because it is a runtime fact', () => {
    const esv = editionForCode('ESV')!
    const t = () => 'LOCALISED'
    expect(unavailableReasonText(esv, t)).toBe('')
  })
})

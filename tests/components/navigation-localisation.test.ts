import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * The navbar's 24 items, in all five locales.
 *
 * `components/navigation.tsx` localised its four category headings but rendered
 * each item's name and description as a literal, so a Spanish reader saw
 * "Estudio" over eight English links. These assertions are an explicit list of
 * keys rather than a snapshot: a snapshot of the English fallback would pass
 * while every locale silently rendered English.
 *
 * The second half pins the thing a strings change must not break. `item.name`
 * was the React key for each row; `item.key` is now the identity and the label
 * is display only. Every href in the structure is asserted verbatim, because a
 * link that moves is worse than a link in the wrong language.
 */

const LOCALES = ['en', 'es', 'fr', 'zh', 'zh-Hant'] as const
type Locale = (typeof LOCALES)[number]

type Catalogue = Record<string, string>

function load(locale: Locale, namespace: string): Catalogue {
  return JSON.parse(
    readFileSync(join(process.cwd(), `locales/${locale}/${namespace}.json`), 'utf8'),
  ) as Catalogue
}

const NAV_ITEM_KEYS = [
  'lexicon',
  'wordStudy',
  'bibleReader',
  'translate',
  'learnGreek',
  'learnHebrew',
  'learnAramaic',
  'learnLatin',
  'library',
  'ask',
  'systematicTheology',
  'conceptTracer',
  'geography',
  'sermon',
  'devotional',
  'content',
  'blog',
  'newsletter',
  'crisis',
  'academic',
  'communityHub',
  'studyGroups',
  'recentDiscussions',
  'events',
] as const

/** 24 item names + 24 descriptions = the 48 strings the navbar used to hardcode. */
const NAV_KEYS = NAV_ITEM_KEYS.flatMap((key) => [`nav.${key}.name`, `nav.${key}.description`])

/** The Create group's keys are `CREATE_NAV` tool ids, not literal `name:` rows. */
const CREATE_ITEM_KEYS = [
  'sermon',
  'devotional',
  'content',
  'blog',
  'newsletter',
  'crisis',
  'academic',
] as const

const NON_CREATE_HREFS = [
  '/lexicon',
  '/word-study',
  '/word/read',
  '/translate',
  '/education/greek',
  '/education/hebrew',
  '/education/aramaic',
  '/education/latin',
  '/explore',
  '/',
  '/search',
  '/community',
  '/community#study-groups',
  '/community#trending',
  '/community#events',
] as const

/**
 * The Explore search views are state on `/search`, not addresses; the path
 * stays clean and `itemHref` applies these on click. Pinned verbatim so a
 * strings change cannot silently move or drop a view.
 */
const EXPLORE_SEARCH_QUERY = [
  'query: { category: "explore", tab: "systematic" }',
  'query: { category: "explore", tab: "concept" }',
  'query: { category: "explore", tab: "geography" }',
] as const

/** A value that is itself a dotted key path is a render of a raw key. */
const RAW_KEY = /^[a-z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9]+)+$/

const source = readFileSync(join(process.cwd(), 'components/navigation.tsx'), 'utf8')

describe('navbar items: the key list', () => {
  it('is the 24 items the component declares', () => {
    const declared = [...source.matchAll(/^\s*\{ key: "([a-zA-Z]+)", name:/gm)].map(
      (match) => match[1],
    )
    // The Create group is built from CREATE_NAV, so it has no literal `name:`
    // row; its keys are the tool ids and are listed above.
    expect(declared).toEqual(NAV_ITEM_KEYS.filter((key) => !CREATE_ITEM_KEYS.includes(key as never)))
  })
})

describe.each(LOCALES)('navbar items: %s', (locale) => {
  it('has every one of the 48 keys', () => {
    const entries = load(locale, 'common')
    const missing = NAV_KEYS.filter((key) => !(key in entries))
    expect(missing, `missing from ${locale}/common.json`).toEqual([])
  })

  it('has no empty and no key-shaped value', () => {
    const entries = load(locale, 'common')
    for (const key of NAV_KEYS) {
      const value = entries[key]
      expect(value, `${locale} ${key}`).toBeTruthy()
      expect(value.trim(), `${locale} ${key}`).not.toBe('')
      expect(value, `${locale} ${key} renders a raw key`).not.toMatch(RAW_KEY)
      expect(value, `${locale} ${key} is the bare key`).not.toBe(key)
    }
  })
})

describe.each(LOCALES.filter((locale) => locale !== 'en'))(
  'navbar items: %s is translated',
  (locale) => {
    it('differs from the English label on every item', () => {
      const entries = load(locale, 'common')
      const english = load('en', 'common')
      const untranslated = NAV_KEYS.filter((key) => entries[key] === english[key])
      expect(untranslated, `${locale} still shows English`).toEqual([])
    })
  },
)

describe('navbar items: the two Han locales are genuinely distinct', () => {
  it('Traditional is not a copy of Simplified', () => {
    const simplified = load('zh', 'common')
    const traditional = load('zh-Hant', 'common')
    const identical = NAV_KEYS.filter((key) => simplified[key] === traditional[key])
    // "地理" and "社群中心" are naturally identical across the scripts; a
    // wholesale copy would mean the second locale was never written.
    expect(identical.length).toBeLessThan(NAV_KEYS.length / 3)
    expect(simplified['nav.bibleReader.name']).toBe('圣经阅读器')
    expect(traditional['nav.bibleReader.name']).toBe('聖經閱讀器')
    expect(traditional['nav.recentDiscussions.description']).toContain('發')
    expect(simplified['nav.recentDiscussions.description']).toContain('发')
  })
})

/**
 * Latin is served by the lexicon (the Clementine Vulgate corpus) beside Greek,
 * Hebrew and Aramaic, and the Study menu offers a course for each. A
 * description that names only the three older languages reads as though Latin
 * is not there, which is exactly how it was reported.
 */
const LATIN_IN_DESCRIPTION: Record<Locale, string> = {
  en: 'Latin',
  es: 'latin',
  fr: 'latin',
  zh: '拉丁',
  'zh-Hant': '拉丁',
}

describe.each(LOCALES)('navbar items: %s names Latin in the lexicon description', (locale) => {
  it('does not enumerate only three languages', () => {
    const entries = load(locale, 'common')
    expect(entries['nav.lexicon.description']).toContain(LATIN_IN_DESCRIPTION[locale])
  })
})

describe('navbar items: the English fallback matches the catalogue', () => {
  it('names Latin in the description literal the component carries', () => {
    expect(source).toContain('Greek, Hebrew, Aramaic, and Latin words, sounds, and glosses')
  })
})

describe('navbar items: identity is separate from the display label', () => {
  it('keys React rows by the identifier, never by the translated text', () => {
    expect(source).not.toContain('key={item.name}')
    // Two viewports (desktop dropdown, mobile menu) × two row shapes (a link
    // for an address, a button for a control whose state is applied on click).
    expect(source.match(/key=\{item\.key\}/g)).toHaveLength(4)
  })

  it('builds the catalogue key from the identifier and shows it with a fallback', () => {
    expect(source).toContain('t(`nav.${item.key}.name`, item.name)')
    expect(source).toContain('t(`nav.${item.key}.description`, item.description)')
    // The English literals survive as the fallback; they are no longer rendered
    // on their own.
    expect(source).not.toMatch(/\{item\.name\}/)
    expect(source).not.toMatch(/\{item\.description\}/)
  })

  it('keeps every href verbatim, and derives none from a translation', () => {
    for (const href of NON_CREATE_HREFS) {
      expect(source, `navigation.tsx lost ${href}`).toContain(`href: "${href}"`)
    }
    for (const query of EXPLORE_SEARCH_QUERY) {
      expect(source, `navigation.tsx lost ${query}`).toContain(query)
    }
    // The Create group's id is unchanged; it is query state on `/create`, and
    // `itemHref` builds the URL on click rather than in the catalogue.
    expect(source).toContain('href: "/create"')
    expect(source).toContain('query: { tab: tool.id }')
    // No href carries a query, and none is produced by a `t()` call.
    expect(source).not.toMatch(/href:\s*[`"'][^`"']*\?/)
    expect(source).not.toMatch(/href:\s*t\(/)
    expect(source).not.toMatch(/`\$\{t\(/)
  })

  it('still localises the menu button label', () => {
    // The label reflects the button's action, so both states are localised.
    expect(source).toContain('t("nav.openMenu", "Open menu")')
    expect(source).toContain('t("nav.closeMenu", "Close menu")')
  })
})

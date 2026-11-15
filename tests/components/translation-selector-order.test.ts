/**
 * Published editions lead the chooser; the machine rendering follows.
 *
 * AIV is a machine rendering, not a published edition. The page used to open
 * with it as a full-width hero card above the grid of published editions, which
 * put a machine's words ahead of LSG, CUVT and the rest. Order is an editorial
 * claim, so it is asserted on rendered markup rather than on the source: the
 * published edition's name must appear before AIV's, in every locale.
 *
 * The attribution is permanent and English in every locale, so it must stay
 * present and keep its `lang="en"` marking: a French page that renders an
 * English legal notice untagged is the same defect one layer out.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { TranslationSelectorView } from '@/components/translation-selector'
import { BIBLE_EDITIONS, type BibleEdition } from '@/lib/bible/versions'

const LOCALES = ['en', 'es', 'fr', 'zh', 'zh-Hant'] as const
type Locale = (typeof LOCALES)[number]

type Catalogue = Record<string, string>

function load(locale: Locale, namespace: 'components' | 'editions'): Catalogue {
  return JSON.parse(
    readFileSync(join(process.cwd(), `locales/${locale}/${namespace}.json`), 'utf8'),
  ) as Catalogue
}

/** The picker reads both namespaces; the provider merges them. */
function translator(locale: Locale) {
  const entries = { ...load(locale, 'components'), ...load(locale, 'editions') }
  return (key: string, fallback?: string) => entries[key] ?? fallback ?? key
}

function render(locale: Locale): string {
  return renderToStaticMarkup(
    createElement(TranslationSelectorView, { t: translator(locale) }),
  )
}

const editions = BIBLE_EDITIONS as readonly BibleEdition[]
const aiv = editions.find((edition) => edition.code === 'AIV')
const lsg = editions.find((edition) => edition.code === 'LSG')
const cuvt = editions.find((edition) => edition.code === 'CUVT')

if (!aiv || !lsg || !cuvt) throw new Error('LSG, CUVT and AIV must all exist')

/** Position of a string, failing the test rather than comparing -1. */
function position(html: string, needle: string): number {
  // React escapes apostrophes on text nodes; the catalogue's French copy has
  // one ("n'est"), so search for the escaped form it actually renders.
  const rendered = needle.replace(/&/g, '&amp;').replace(/'/g, '&#x27;')
  const index = html.indexOf(rendered)
  expect(index, `${needle} is not rendered`).toBeGreaterThan(-1)
  return index
}

describe.each(LOCALES)('translation picker: %s', (locale) => {
  const html = render(locale)

  it('renders the published editions first', () => {
    const heading = position(html, load(locale, 'editions')['edition.selector.publishedHeading'])
    const publishedFrench = position(html, lsg.name)
    const publishedChinese = position(html, cuvt.name)
    const machine = position(html, aiv.name)

    expect(heading).toBeLessThan(publishedFrench)
    expect(heading).toBeLessThan(publishedChinese)
    expect(publishedFrench, 'AIV precedes LSG').toBeLessThan(machine)
    expect(publishedChinese, 'AIV precedes CUVT').toBeLessThan(machine)
  })

  it('presents AIV as a labelled secondary option, not a hero', () => {
    const machine = position(html, aiv.name)
    const badge = load(locale, 'editions')['edition.machineBadge']
    const notPublished = load(locale, 'editions')['edition.notPublished']
    // Both labels sit inside the machine section, after the published grid.
    expect(position(html, badge)).toBeLessThan(machine)
    expect(position(html, notPublished)).toBeLessThan(machine)
    expect(html).toContain('data-testid="machine-generated-edition"')
    expect(html).toContain('border-dashed')
  })

  it('keeps AIV selectable, so the picker still offers it', () => {
    expect(position(html, load(locale, 'editions')['edition.selector.use'])).toBeGreaterThan(-1)
  })

  it('keeps the machine attribution, marked as English', () => {
    expect(html).toContain(aiv.attribution)
    const escaped = aiv.attribution.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    expect(html, 'attribution is not marked lang="en"').toMatch(
      new RegExp(`<p[^>]*lang="en"[^>]*>${escaped}</p>`),
    )
  })
})

describe('translation picker: the published heading is a real translation', () => {
  const keys = ['edition.selector.publishedHeading'] as const

  it.each(LOCALES)('%s has the heading', (locale) => {
    const entries = load(locale, 'editions')
    for (const key of keys) {
      expect(entries[key], `${locale} ${key}`).toBeTruthy()
      expect(entries[key]).not.toMatch(/^[a-z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9]+)+$/)
    }
  })

  it.each(LOCALES.filter((locale) => locale !== 'en'))('%s does not use the English heading', (locale) => {
    expect(load(locale, 'editions')['edition.selector.publishedHeading']).not.toBe(
      load('en', 'editions')['edition.selector.publishedHeading'],
    )
  })
})

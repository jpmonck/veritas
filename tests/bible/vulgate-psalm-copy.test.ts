/**
 * The dual numbering is only honest if it reaches the screen. These tests pin
 * the reader-facing sentences and the five localisations, not just the table.
 */
import { describe, expect, it } from 'vitest'
import {
  editionNoteCopy,
  vulgatePsalmNotice,
  vulgatePsalmSourceText,
  vulgatePsalmTitleSuffix,
  type EditionTranslate,
} from '@/lib/bible/edition-copy'
import { vulgatePsalmPlan } from '@/lib/bible/vulgate-versification'
import { editionForCode } from '@/lib/bible/versions'

/** Use the message file's own sentence, falling back to the English default. */
const fallbackT: EditionTranslate = (_key, fallback) => fallback ?? _key

function plan(psalm: number, edition: 'DRA' | 'VUL' = 'DRA') {
  const value = vulgatePsalmPlan(psalm, edition)
  if (!value) throw new Error(`no plan for ${psalm}`)
  return value
}

describe('Vulgate psalm copy', () => {
  it('shows both numbers beside the title', () => {
    expect(vulgatePsalmTitleSuffix(plan(23), fallbackT)).toBe('(Vulgate 22)')
    expect(vulgatePsalmTitleSuffix(plan(24), fallbackT)).toBe('(Vulgate 23)')
  })

  it('names split chapters with their verse range', () => {
    expect(vulgatePsalmTitleSuffix(plan(114), fallbackT)).toBe('(Vulgate 113:1–8)')
    expect(vulgatePsalmTitleSuffix(plan(115), fallbackT)).toBe('(Vulgate 113:9–26)')
    expect(vulgatePsalmTitleSuffix(plan(9), fallbackT)).toBe('(Vulgate 9:1–21)')
    expect(vulgatePsalmTitleSuffix(plan(10), fallbackT)).toBe('(Vulgate 9:22–39)')
  })

  it('names joined chapters with both numbers', () => {
    expect(vulgatePsalmTitleSuffix(plan(116), fallbackT)).toBe('(Vulgate 114 & 115)')
    expect(vulgatePsalmTitleSuffix(plan(147), fallbackT)).toBe('(Vulgate 146 & 147)')
  })

  it('does not add a caveat when the chapter number is the same', () => {
    expect(vulgatePsalmNotice(plan(1), 'Psalms', fallbackT)).toBeNull()
    expect(vulgatePsalmNotice(plan(148), 'Psalms', fallbackT)).toBeNull()
  })

  it('states which psalms are the same under both numbers', () => {
    const notice = vulgatePsalmNotice(plan(23), 'Psalms', fallbackT)
    expect(notice).toContain('Psalms 23')
    expect(notice).toContain('Vulgate 22')
    expect(notice).toContain('The verses below')
  })

  it('formats source ranges with the translation separator', () => {
    expect(vulgatePsalmSourceText(plan(116), fallbackT)).toBe('114 & 115')
    expect(
      vulgatePsalmSourceText(plan(116), (key, fallback) =>
        key === 'edition.versification.separator' ? '、' : (fallback ?? key),
      ),
    ).toBe('114、115')
  })

  it('adds the Psalter caveat to the picker note for both Vulgate editions', () => {
    for (const code of ['DRA', 'VUL']) {
      const edition = editionForCode(code)
      const note = editionNoteCopy(edition!, undefined, fallbackT)
      expect(note?.text).toContain('Vulgate Psalter')
    }
  })

  it('does not add the caveat to a Protestant edition', () => {
    for (const code of ['CUVT', 'CUVS', 'LSG', 'RV1909']) {
      const edition = editionForCode(code)
      const note = editionNoteCopy(edition!, undefined, fallbackT)
      expect(note?.text ?? '').not.toContain('Vulgate Psalter')
    }
  })
})

describe('localised caveat copy', () => {
  const locales = ['en', 'es', 'fr', 'zh', 'zh-Hant'] as const
  const keys = [
    'edition.versification.separator',
    'edition.versification.range',
    'edition.versification.vulgate.label',
    'edition.versification.vulgate.titleSuffix',
    'edition.versification.vulgate.notice',
    'edition.note.vulgatePsalter',
  ]

  it.each(locales)('%s has every versification key', async (locale) => {
    const editions = (await import(`../../locales/${locale}/editions.json`)).default as Record<
      string,
      string
    >
    for (const key of keys) {
      expect(editions[key], `${locale} is missing ${key}`).toBeTruthy()
    }
    expect(editions['edition.versification.vulgate.notice']).toContain('{book}')
    expect(editions['edition.versification.vulgate.notice']).toContain('{psalm}')
    expect(editions['edition.versification.vulgate.notice']).toContain('{label}')
  })

  it('uses the localised notice in a non-English locale', async () => {
    const messages = (await import('../../locales/zh-Hant/editions.json')).default as Record<
      string,
      string
    >
    const t: EditionTranslate = (key, fallback) => messages[key] ?? fallback ?? key
    expect(vulgatePsalmTitleSuffix(plan(23), t)).toBe('（武加大譯本 22）')
    expect(vulgatePsalmNotice(plan(23), 'Psalms', t)).toContain('武加大譯本 22')
  })
})

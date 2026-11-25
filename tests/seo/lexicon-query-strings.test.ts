import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * The six files that re-open the query-string queue if a `?` returns.
 *
 * Measured 2026-11-24: ~12,700 URLs Google knew but the sitemap did not were
 * query-string variants emitted by these components — `/study?q=…` from an
 * entry page and `/lexicon/<id>?language=…` from the browser, chapter lexicon
 * and chapter key words. The 2026-11-24 pass removed them, and `AGENTS.md`
 * names these files as the ones to check. A test that only checked the href
 * builder would miss an inline template literal, so this reads the emitted
 * `href` attributes directly.
 */
const EMITTING_FILES = [
  'components/lexicon-entry.tsx',
  'components/chapter-passage.tsx',
  'components/phrase-results.tsx',
  'components/lexicon-browser.tsx',
  'components/chapter-lexicon.tsx',
  'lib/seo/lexicon-href.ts',
] as const

function source(file: string): string {
  return readFileSync(join(process.cwd(), file), 'utf8')
}

describe('no emitted href is a query string', () => {
  it.each(EMITTING_FILES)('%s', (file) => {
    const text = source(file)
    for (const match of text.matchAll(/href=\{([^}]*)\}/g)) {
      expect(match[1], `${file} emits ${match[0]}`).not.toContain('?')
    }
    for (const match of text.matchAll(/href="([^"]*)"/g)) {
      expect(match[1], `${file} emits ${match[0]}`).not.toContain('?')
    }
  })

  it('has no `?language=` interpolation anywhere in the builder', () => {
    // The comments in this module name the old spelling; only executable code
    // matters, so look for the interpolated form the components used.
    expect(source('lib/seo/lexicon-href.ts')).not.toContain('?language=${')
  })

  it('routes every linked entry through the builder', () => {
    // An inline `/lexicon/${…}` template can drift from the rule; the builder
    // cannot. These three render entry lists from stored rows.
    expect(source('components/chapter-passage.tsx')).toContain(
      'lexiconEntryHref(word.strongs, word.language)',
    )
    expect(source('components/lexicon-browser.tsx')).toContain(
      'lexiconEntryHref(word.strongsNumber, word.language)',
    )
    expect(source('components/chapter-lexicon.tsx')).toContain(
      'lexiconEntryHref(word.strongsNumber, word.language)',
    )
    expect(source('lib/services/heard-word-search.ts')).toContain(
      'lexiconEntryHref(strongsNumber, language)',
    )
  })

  it('keeps the Aramaic course data on the path form', () => {
    // The courses are static lesson data, not a component: 471 stored
    // `href: '/lexicon/H####?language=aramaic'` strings were the bulk of the
    // 641 discovered URLs. Read every module so a new lesson cannot reintroduce
    // one.
    const dir = join(process.cwd(), 'lib/language-courses')
    const offenders = readdirSync(dir)
      .filter((file) => file.endsWith('.ts'))
      .filter((file) => readFileSync(join(dir, file), 'utf8').includes('?language='))
    expect(offenders).toEqual([])
  })
})

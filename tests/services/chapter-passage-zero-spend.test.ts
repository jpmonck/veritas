/**
 * The chapter route's $0 guarantee, as a source-level guard.
 *
 * The route reads `cached_translations` and the corpus; it must never reach a
 * generation endpoint. A unit test cannot prove an indirect call is absent as
 * strongly as it can prove the spending vocabulary is absent from the files
 * that make up the route, and this test fails if a future edit imports the
 * translation route, an SDK, or a regeneration header into it.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const ROOT = process.cwd()

function source(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8')
}

const ROUTE_FILES = [
  'lib/services/aiv-cache.ts',
  'lib/services/chapter-passage.ts',
  'lib/bible/passage-verses.ts',
  'lib/bible/passage-aiv.ts',
  'components/chapter-passage.tsx',
  'components/source-language-line.tsx',
  'app/read/[book]/[chapter]/page.tsx',
  'app/api/translation/aiv-chapter/route.ts',
]

describe('chapter route spend guard', () => {
  it('does not name a generation endpoint, SDK or regeneration header', () => {
    for (const file of ROUTE_FILES) {
      const text = source(file)
      for (const forbidden of [
        /\/api\/translation/i,
        /x-aiv-regenerate/i,
        /AIV_REGENERATE/,
        /\bopenai\b/i,
        /\banthropic\b/i,
        /generativelanguage/i,
      ]) {
        expect(text, `${file} matches ${forbidden}`).not.toMatch(forbidden)
      }
    }
  })

  it('keeps the cache module select-only', () => {
    const text = source('lib/services/aiv-cache.ts')
    expect(text).toMatch(/\.select\(/)
    // `.delete()` with no argument is a PostgREST builder call; a Map's
    // `withheld.delete(verse)` takes one and is not a write.
    for (const write of [/\.insert\(/, /\.update\(/, /\.delete\(\)/, /\.upsert\(/]) {
      expect(text, `aiv-cache.ts contains ${write}`).not.toMatch(write)
    }
  })

  it('does not route the page through the mutable translation service', () => {
    const page = source('app/read/[book]/[chapter]/page.tsx')
    expect(page).not.toMatch(/translation\/ai/)
    expect(page).not.toMatch(/regenerate/i)
    expect(page).toMatch(/loadChapterPassage/)
  })
})

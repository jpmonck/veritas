import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  aramaicHintRedirect,
  aramaicPathFallback,
  entryCanonical,
} from '@/lib/seo/lexicon-entry-route'
import { lexiconPath } from '@/lib/seo/lexicon-href'

/**
 * The Aramaic reading's address, measured 2026-11-25.
 *
 * 641 Aramaic rows were reachable only as `/lexicon/H####?language=aramaic` —
 * the largest query-string class left after the 2026-11-24 pass. The fix is a
 * real path, and these assertions pin the two directions of travel:
 *
 *  · a `?language=aramaic` request for a word that has an Aramaic row must
 *    permanently move to `/lexicon/aramaic/H####`, so the 641 already-
 *    discovered URLs consolidate instead of 404ing;
 *  · that page must declare `/lexicon/H####` as its canonical, so one word has
 *    one indexable address.
 *
 * They are pure: the pages read the row and delegate the decision here.
 */
describe('aramaicHintRedirect', () => {
  it('moves the query spelling to the real path', () => {
    expect(aramaicHintRedirect('H1005', 'aramaic', 'aramaic')).toBe('/lexicon/aramaic/H1005')
  })

  it('leaves a hint that selected nothing in place', () => {
    // H430 has no Aramaic row; the plain URL already serves the Hebrew entry
    // and must keep answering 200 rather than bounce through a page that would
    // send it straight back.
    expect(aramaicHintRedirect('H430', 'aramaic', 'hebrew')).toBeNull()
    expect(aramaicHintRedirect('G2316', 'aramaic', 'greek')).toBeNull()
  })

  it('does nothing without the hint', () => {
    expect(aramaicHintRedirect('H1005', undefined, 'aramaic')).toBeNull()
    expect(aramaicHintRedirect('H1005', 'hebrew', 'hebrew')).toBeNull()
  })
})

describe('entryCanonical', () => {
  it('is the plain entry, which is what both addresses declare', () => {
    expect(entryCanonical('H1005')).toBe('/lexicon/H1005')
    // The page that serves the Aramaic reading builds its canonical through
    // the same function, so the two tags cannot disagree.
    expect(entryCanonical('H1005')).toBe(lexiconPath('H1005'))
  })

  it('is self-consistent: the Aramaic path does not canonicalise to itself', () => {
    const aramaicPath = aramaicHintRedirect('H1005', 'aramaic', 'aramaic')
    expect(aramaicPath).not.toBe(entryCanonical('H1005'))
    expect(aramaicPath).not.toContain('?')
  })
})

describe('aramaicPathFallback', () => {
  it('sends a number with no Aramaic row to its real entry', () => {
    expect(aramaicPathFallback('hebrew', 'H430')).toBe('/lexicon/H430')
    expect(aramaicPathFallback('hebrew', 'H430')).not.toContain('?')
  })

  it('renders in place when the read selected the Aramaic row', () => {
    expect(aramaicPathFallback('aramaic', 'H1005')).toBeNull()
  })
})

describe('the two addresses declare the same canonical', () => {
  it('builds it through entryCanonical on both routes', () => {
    const read = (file: string) => readFileSync(join(process.cwd(), file), 'utf8')
    const plain = read('app/lexicon/[strongs]/page.tsx')
    const aramaic = read('app/lexicon/aramaic/[strongs]/page.tsx')
    // Neither route passes a language to the canonical builder, so a
    // `?language=aramaic` canonical cannot reappear on either page.
    expect(plain).toContain('canonical={entryCanonical(')
    expect(aramaic).toContain('canonical={entryCanonical(')
    expect(plain).not.toContain("lexiconPath(id, 'aramaic')")
    expect(aramaic).not.toContain("lexiconPath(id, 'aramaic')")
  })
})

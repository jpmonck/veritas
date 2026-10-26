import { describe, expect, it } from 'vitest'

import {
  IMPORT_KEY_VERSION,
  buildImportKey,
  canonicalKeyMaterial,
  charRangeLocator,
  chunkLocator,
  contentHash,
  deriveCcelId,
  deriveEdition,
  normalizeKeyPart,
  volumeKey,
} from '@/scripts/lib/ccel/keys'

const base = {
  author: 'Augustine of Hippo',
  workTitle: 'Confessions',
  sourceEdition: 'Project Gutenberg eBook #3296',
  locator: chunkLocator(6),
}

describe('natural key', () => {
  it('is stable for identical inputs', () => {
    expect(buildImportKey(base)).toBe(buildImportKey({ ...base }))
    expect(buildImportKey(base)).toMatch(new RegExp(`^${IMPORT_KEY_VERSION}:[0-9a-f]{64}$`))
  })

  it('normalizes author/title/edition casing and whitespace', () => {
    const noisy = {
      author: '  augustine   OF hippo ',
      workTitle: 'confessions',
      sourceEdition: 'project gutenberg ebook #3296',
      locator: chunkLocator(6),
    }
    expect(buildImportKey(noisy)).toBe(buildImportKey(base))
    expect(normalizeKeyPart('  A\t B\n')).toBe('a b')
  })

  it('changes when the edition or locator changes', () => {
    expect(buildImportKey({ ...base, sourceEdition: 'CCEL: ccel.org/ccel/augustine/confessions' })).not.toBe(
      buildImportKey(base),
    )
    expect(buildImportKey({ ...base, locator: chunkLocator(7) })).not.toBe(buildImportKey(base))
  })

  it('exposes the canonical material for debugging', () => {
    expect(canonicalKeyMaterial(base)).toContain('augustine of hippo')
    expect(canonicalKeyMaterial(base)).toContain('chunk:0007')
  })

  it('zero-pads chunk ordinals so ordering is numeric', () => {
    expect(chunkLocator(0)).toBe('chunk:0001')
    expect(chunkLocator(9)).toBe('chunk:0010')
    expect(chunkLocator(999)).toBe('chunk:1000')
    expect(() => chunkLocator(-1)).toThrow()
  })

  it('formats char ranges for provenance', () => {
    expect(charRangeLocator(0, 19999)).toBe('chars:0-19999')
  })

  it('hashes content deterministically across line-ending differences', () => {
    expect(contentHash('a\r\nb')).toBe(contentHash('a\nb'))
    expect(contentHash('a')).not.toBe(contentHash('b'))
  })
})

describe('edition derivation', () => {
  it('derives a Gutenberg edition from the ebook number', () => {
    expect(deriveEdition('gutenberg', 'https://www.gutenberg.org/files/3296/3296-0.txt')).toBe(
      'Project Gutenberg eBook #3296',
    )
  })

  it('derives a canonical CCEL edition and ccel_id', () => {
    expect(deriveEdition('ccel', 'https://www.ccel.org/ccel/augustine/confessions.html')).toBe(
      'CCEL: ccel.org/ccel/augustine/confessions',
    )
    expect(
      deriveCcelId({
        kind: 'ccel',
        url: 'https://www.ccel.org/ccel/augustine/confessions',
        edition: 'CCEL: ccel.org/ccel/augustine/confessions',
      }),
    ).toBe('confessions')
  })

  it('returns null ccel_id for non-CCEL sources', () => {
    expect(deriveCcelId({ kind: 'gutenberg', url: 'https://gutenberg.org/1', edition: 'x' })).toBeNull()
  })
})

describe('volume key', () => {
  it('normalizes author/title', () => {
    expect(volumeKey('Augustine of Hippo', 'Confessions')).toBe(volumeKey(' augustine of hippo ', 'CONFESSIONS'))
  })
})

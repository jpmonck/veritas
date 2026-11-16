/**
 * `metadata.sourceTextHash`: which source text a cached AIV row was built from.
 *
 * The defect this pins: the 2026-11-15 Greek `original_text` repair rewrote
 * 6,522 rows in place, and nothing in a row recorded that the translation
 * beside it had been generated from different bytes. The stamp is the durable
 * record; a row without one is `legacy`, and a stamp that no longer matches the
 * stored text is `superseded` — neither is an error.
 */
import { describe, expect, it } from 'vitest'

import {
  aivSourceTextProvenance,
  aivSourceTextStamp,
  sourceTextHash,
} from '@/lib/aiv/source-text'

const JOHN_10_23 = 'καὶ περιεπάτει ὁ Ἰησοῦς ἐν τῷ ἱερῷ ἐν τῇ στοᾷ τοῦ Σολομῶνος'
const OLD_FRAGMENT = 'καὶ Ἰησοῦς ἐν στοᾷ ἱερῷ περιεπάτει Σολομῶνος ⸀τοῦ'

describe('sourceTextHash', () => {
  it('is a stable 64-character lowercase hex digest', () => {
    expect(sourceTextHash(JOHN_10_23)).toMatch(/^[0-9a-f]{64}$/)
    expect(sourceTextHash(JOHN_10_23)).toBe(sourceTextHash(JOHN_10_23))
  })

  it('distinguishes the repaired text from the fragment it replaced', () => {
    // The whole point: the same four lexical heads, a different source.
    expect(sourceTextHash(JOHN_10_23)).not.toBe(sourceTextHash(OLD_FRAGMENT))
  })

  it('hashes the exact bytes, not a normalised form', () => {
    // The model saw the spacing and the critical-sign marker; a hash that
    // folded them would call two different prompts the same source.
    expect(sourceTextHash('καὶ ⸀τοῦ')).not.toBe(sourceTextHash('καὶ τοῦ'))
    expect(sourceTextHash('καὶ τοῦ')).not.toBe(sourceTextHash('καὶ  τοῦ'))
    expect(sourceTextHash('')).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    )
  })
})

describe('aivSourceTextStamp', () => {
  it('names the exact source it was given', () => {
    expect(aivSourceTextStamp(JOHN_10_23)).toEqual({ sourceTextHash: sourceTextHash(JOHN_10_23) })
  })
})

describe('aivSourceTextProvenance', () => {
  it('validates a row written from this very text', () => {
    const metadata = { fallback: false, ...aivSourceTextStamp(JOHN_10_23) }
    expect(aivSourceTextProvenance(metadata, JOHN_10_23)).toEqual({
      status: 'current',
      hash: sourceTextHash(JOHN_10_23),
    })
  })

  it('reads a row written before the stamp as legacy, not as an error', () => {
    // 29,372 English rows predate the stamp. They must keep reading normally.
    expect(aivSourceTextProvenance({ fallback: false }, JOHN_10_23)).toEqual({
      status: 'legacy',
      hash: null,
      current: null,
    })
    expect(aivSourceTextProvenance(null, JOHN_10_23).status).toBe('legacy')
    expect(aivSourceTextProvenance({ metadata: {} }, JOHN_10_23).status).toBe('legacy')
  })

  it('does not trust a malformed stamp', () => {
    for (const bad of ['', 'abc', 'A'.repeat(64), 'z'.repeat(64), 42, null, {}]) {
      expect(aivSourceTextProvenance({ sourceTextHash: bad }, JOHN_10_23)).toEqual({
        status: 'legacy',
        hash: null,
        current: null,
      })
    }
  })

  it('marks the row a source repair left behind as superseded', () => {
    // The translation was generated from the fragment; the stored text has
    // since been repaired. The row is still attributable — it names its
    // source — but it is no longer the text being served beside it.
    const metadata = { fallback: false, ...aivSourceTextStamp(OLD_FRAGMENT) }
    expect(aivSourceTextProvenance(metadata, JOHN_10_23)).toEqual({
      status: 'superseded',
      hash: sourceTextHash(OLD_FRAGMENT),
      current: sourceTextHash(JOHN_10_23),
    })
  })

  it('reads a stamped row whose text was emptied as superseded, not current', () => {
    const metadata = aivSourceTextStamp(JOHN_10_23)
    expect(aivSourceTextProvenance(metadata, null).status).toBe('superseded')
  })
})

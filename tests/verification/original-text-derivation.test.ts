/**
 * The cached source-text re-derive helper (`lib/verification/original-text.ts`).
 *
 * Defect under test: `cached_translations.original_text` was written while the
 * Greek table kept one row per Strong's (and before positions existed), so
 * 12,258 rows serve a short — 6,171 of them reordered — verse. The helper may
 * only correct a row when the oracle proves the whole verse and every stored
 * token belongs to it; anything else must be reported and left alone.
 */
import { describe, expect, it } from 'vitest'

import {
  ORIGINAL_TEXT_DERIVATION_VERSION,
  foldOriginalTextToken,
  originalTextDerivationIsCurrent,
  originalTextDerivationMarker,
  readOriginalTextDerivation,
  rederiveOriginalText,
} from '@/lib/verification'
import type { VerseToken } from '@/lib/verification'

function token(form: string, position: number, transliteration?: string): VerseToken {
  return { form, position, transliteration: transliteration ?? `t${position}` }
}

const CORINTHIANS: VerseToken[] = [
  token('οὐ', 1, 'ou'),
  token('γὰρ', 2, 'gar'),
  token('ἀπέστειλέν', 3, 'apesteilen'),
  token('με', 4, 'me'),
  token('Χριστὸς', 5, 'Christos'),
  token('βαπτίζειν', 6, 'baptizein'),
  token('ἀλλ᾽', 7, 'alla'),
  token('εὐαγγελίζεσθαι', 8, 'euangelizesthai'),
  token('οὐκ', 9, 'ouk'),
  token('ἐν', 10, 'en'),
  token('σοφίᾳ', 11, 'sophia'),
  token('λόγου', 12, 'logou'),
  token('ἵνα', 13, 'hina'),
  token('μὴ', 14, 'me'),
  token('κενωθῇ', 15, 'kenothe'),
  token('ὁ', 16, 'ho'),
  token('σταυρὸς', 17, 'stauros'),
  token('τοῦ', 18, 'tou'),
  token('Χριστοῦ', 19, 'Christou'),
]

function evidence(tokens: VerseToken[], combined = false) {
  return { tokens, ...(combined ? { combined: true as const } : {}) }
}

describe('rederiveOriginalText', () => {
  it('reports a match without changing the stored bytes when only accents or markers differ', () => {
    // The stored field carries a critical-sign marker and a different accent;
    // folding makes them the same text, and cosmetics must not be rewritten.
    const stored = '⸀οὐ γὰρ ἀπεστειλέν με Χριστὸς βαπτίζειν ἀλλ’ εὐαγγελίζεσθαι οὐκ ἐν σοφίᾳ λόγου ἵνα μὴ κενωθῇ ὁ σταυρὸς τοῦ Χριστοῦ'

    const result = rederiveOriginalText({
      storedText: stored,
      storedTransliteration: 'stored transliteration',
      evidence: evidence(CORINTHIANS),
      language: 'greek',
      at: '2026-10-25T00:00:00.000Z',
    })

    expect(result.marker.verdict).toBe('match')
    expect(result.changed).toBe(false)
    expect(result.originalText).toBe(stored)
    expect(result.transliteration).toBe('stored transliteration')
    expect(result.marker.version).toBe(ORIGINAL_TEXT_DERIVATION_VERSION)
    expect(result.marker.storedTokens).toBe(19)
    expect(result.marker.oracleTokens).toBe(19)
  })

  it('restores an in-order fragment to the full verse', () => {
    // Aramaic-style fragment: the stored field lost positions 4 and 9.
    const tokens = [
      token('a', 1),
      token('b', 2),
      token('c', 3),
      token('d', 4),
      token('e', 5),
    ]

    const result = rederiveOriginalText({
      storedText: 'a b c e',
      storedTransliteration: 'a b c e',
      evidence: evidence(tokens),
      language: 'aramaic',
    })

    expect(result.marker.verdict).toBe('restored')
    expect(result.changed).toBe(true)
    expect(result.originalText).toBe('a b c d e')
    expect(result.transliteration).toBe('t1 t2 t3 t4 t5')
  })

  it('reorders a deduplicated Greek subset, the 1 Corinthians 1:17 shape', () => {
    // Cached live: the verse's tokens, one per Strong's, in heap order. The
    // elided form `ἀλλ᾽` folds with itself, so the row is provably a reorder.
    const stored =
      'εὐαγγελίζεσθαι οὐκ σοφίᾳ Χριστοῦ κενωθῇ γὰρ λόγου ἐν ἀπέστειλέν ἵνα με μὴ ἀλλ᾽ σταυρὸς βαπτίζειν τοῦ'

    const result = rederiveOriginalText({
      storedText: stored,
      storedTransliteration: 'x',
      evidence: evidence(CORINTHIANS),
      language: 'greek',
    })

    expect(result.marker.verdict).toBe('reordered')
    expect(result.changed).toBe(true)
    expect(result.originalText).toBe(CORINTHIANS.map((item) => item.form).join(' '))
    expect(result.originalText.startsWith('οὐ γὰρ ἀπέστειλέν')).toBe(true)
  })

  it('skips the live 1 Corinthians 1:17 row because ἀλλὰ is not ἀλλ᾽ to the folder', () => {
    // The audit's `no_match` bucket: one orthographic variant makes the row
    // unprovable. Deleting or guessing that token would be worse than leaving
    // the row for a human, so it is reported and skipped.
    const stored =
      'εὐαγγελίζεσθαι οὐκ σοφίᾳ Χριστοῦ κενωθῇ γὰρ λόγου ἐν ἀπέστειλέν ἵνα με μὴ ἀλλὰ σταυρὸς βαπτίζειν τοῦ'

    const result = rederiveOriginalText({
      storedText: stored,
      storedTransliteration: 'x',
      evidence: evidence(CORINTHIANS),
      language: 'greek',
    })

    expect(result.marker.verdict).toBe('unverifiable')
    expect(result.changed).toBe(false)
    expect(result.originalText).toBe(stored)
  })

  it('treats an equal-length permutation as a reorder, not a different verse', () => {
    const tokens = [token('α', 1), token('β', 2), token('γ', 3)]

    const result = rederiveOriginalText({
      storedText: 'γ α β',
      storedTransliteration: '',
      evidence: evidence(tokens),
      language: 'greek',
    })

    expect(result.marker.verdict).toBe('reordered')
    expect(result.originalText).toBe('α β γ')
  })

  it('skips a stored token that is not in the verse instead of deleting it', () => {
    const result = rederiveOriginalText({
      storedText: 'οὐ γὰρ ἀλλότριον',
      storedTransliteration: '',
      evidence: evidence(CORINTHIANS),
      language: 'greek',
    })

    expect(result.marker.verdict).toBe('unverifiable')
    expect(result.changed).toBe(false)
    expect(result.originalText).toBe('οὐ γὰρ ἀλλότριον')
    expect(result.detail).toContain('not present')
  })

  it('never shortens a stored text that is longer than the oracle', () => {
    // A joined English verse (3 John 1:14 prints stored 1:14 + 1:15) is longer
    // than the single stored verse the oracle can prove.
    const result = rederiveOriginalText({
      storedText: 'ἐλπίζω δὲ εἰρήνη σοι',
      storedTransliteration: '',
      evidence: evidence([token('ἐλπίζω', 1), token('δὲ', 2)]),
      language: 'greek',
    })

    expect(result.marker.verdict).toBe('unverifiable')
    expect(result.changed).toBe(false)
    expect(result.originalText).toBe('ἐλπίζω δὲ εἰρήνη σοι')
  })

  it('refuses evidence whose positions have a hole', () => {
    const result = rederiveOriginalText({
      storedText: 'α',
      storedTransliteration: '',
      evidence: evidence([token('α', 1), token('γ', 3)]),
      language: 'greek',
    })

    expect(result.marker.verdict).toBe('unverifiable')
    expect(result.detail).toContain('contiguous')
    expect(result.changed).toBe(false)
  })

  it('refuses evidence with synthetic positions (an unpositioned table)', () => {
    // `tokensFromRows` falls back to the array index when a row has no
    // position, so the sequence starts at 0. That cannot prove a verse.
    const result = rederiveOriginalText({
      storedText: 'α',
      storedTransliteration: '',
      evidence: evidence([
        { form: 'α', position: 0 },
        { form: 'β', position: 1 },
      ]),
      language: 'greek',
    })

    expect(result.marker.verdict).toBe('unverifiable')
    expect(result.changed).toBe(false)
  })

  it('skips a combined verse, where the oracle only read one stored verse', () => {
    const result = rederiveOriginalText({
      storedText: 'ἐλπίζω',
      storedTransliteration: '',
      evidence: evidence([token('ἐλπίζω', 1), token('δὲ', 2)], true),
      language: 'greek',
    })

    expect(result.marker.verdict).toBe('unverifiable')
    expect(result.detail).toContain('more than one stored verse')
    expect(result.changed).toBe(false)
  })

  it('reports an unavailable oracle without inventing a correction', () => {
    const result = rederiveOriginalText({
      storedText: 'α β',
      storedTransliteration: 'a b',
      evidence: null,
      language: 'hebrew',
    })

    expect(result.marker.verdict).toBe('unavailable')
    expect(result.changed).toBe(false)
    expect(result.originalText).toBe('α β')
  })

  it('refuses evidence with a form that has no comparable letters', () => {
    const result = rederiveOriginalText({
      storedText: 'α',
      storedTransliteration: '',
      evidence: evidence([token('⸀', 1), token('α', 2)]),
      language: 'greek',
    })

    expect(result.marker.verdict).toBe('unverifiable')
    expect(result.changed).toBe(false)
  })

  it('falls back to the injected transliterator when a lexicon entry is missing', () => {
    const result = rederiveOriginalText({
      storedText: 'α',
      storedTransliteration: 'old',
      evidence: evidence([
        token('α', 1, 'a'),
        { form: 'β', position: 2, transliteration: '' },
      ]),
      language: 'greek',
      transliterate: (text) => `computed:${text}`,
    })

    expect(result.marker.verdict).toBe('restored')
    expect(result.transliteration).toBe('computed:α β')
  })
})

describe('foldOriginalTextToken', () => {
  it('folds Greek accents, final sigma, case and punctuation', () => {
    expect(foldOriginalTextToken('Χριστοῦ.', 'greek')).toBe('χριστου')
    expect(foldOriginalTextToken('ἀλλ᾽', 'greek')).toBe('αλλ')
    expect(foldOriginalTextToken('λόγος', 'greek')).toBe('λογοσ')
  })

  it('folds Hebrew niqqud and cantillation', () => {
    expect(foldOriginalTextToken('בְּרֵאשִׁית', 'hebrew')).toBe(foldOriginalTextToken('בראשית', 'hebrew'))
  })

  it('keeps Greek final sigma and medial sigma comparable', () => {
    expect(foldOriginalTextToken('σοφία', 'greek')).not.toBe(foldOriginalTextToken('σοφός', 'greek'))
    expect(foldOriginalTextToken('σοφός', 'greek')).toBe(foldOriginalTextToken('σοφόσ', 'greek'))
  })
})

describe('derivation markers', () => {
  it('accepts a marker written by the current rules', () => {
    const marker = originalTextDerivationMarker('match', 19, 19, '2026-10-25T00:00:00.000Z')
    expect(originalTextDerivationIsCurrent({ originalTextDerivation: marker })).toBe(true)
  })

  it('rejects a marker written by another derivation version', () => {
    const marker = originalTextDerivationMarker('match', 19, 19, '2026-10-25T00:00:00.000Z')
    const stale = { ...marker, version: ORIGINAL_TEXT_DERIVATION_VERSION - 1 }
    expect(originalTextDerivationIsCurrent({ originalTextDerivation: stale })).toBe(false)
  })

  it('rejects metadata that is not a marker', () => {
    expect(readOriginalTextDerivation(null)).toBeNull()
    expect(readOriginalTextDerivation({ verification: {} })).toBeNull()
    expect(readOriginalTextDerivation({ originalTextDerivation: { version: 1 } })).toBeNull()
  })
})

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
  originalTextDerivationDescribesText,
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

  it('reports duplicated verse words as a mismatch, the live Genesis 1:1 shape', () => {
    // Live row: the seven tokens of Genesis 1:1 with `אֱלֹהִים אֱלֹהִים`
    // appended, under English that ends "—the LORD God" (Genesis 2:4). The
    // surplus is the verse's own word written twice, which no oracle omission
    // can produce, so the count difference is decidable: this is a mismatch.
    const tokens = [
      token('בְּ/רֵאשִׁ֖ית', 1, 'be/reshit'),
      token('בָּרָ֣א', 2, 'bara'),
      token('אֱלֹהִ֑ים', 3, 'elohim'),
      token('אֵ֥ת', 4, 'et'),
      token('הַ/שָּׁמַ֖יִם', 5, 'ha/shamayim'),
      token('וְ/אֵ֥ת', 6, 've/et'),
      token('הָ/אָֽרֶץ', 7, 'ha/aretz'),
    ]
    const stored =
      'בְּ/רֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים אֵ֥ת הַ/שָּׁמַ֖יִם וְ/אֵ֥ת הָ/אָֽרֶץ אֱלֹהִים אֱלֹהִים'

    const result = rederiveOriginalText({
      storedText: stored,
      storedTransliteration: 'reshit bara elohim et shamayim et erets YHWH elohim',
      evidence: evidence(tokens),
      language: 'hebrew',
      at: '2026-11-18T00:00:00.000Z',
    })

    expect(result.marker.verdict).toBe('mismatch')
    expect(result.marker.storedTokens).toBe(9)
    expect(result.marker.oracleTokens).toBe(7)
    expect(result.changed).toBe(true)
    // The corrected field is the verse, in order, with its own transliteration
    // — never the stored transliteration that still names YHWH.
    expect(result.originalText).toBe(tokens.map((item) => item.form).join(' '))
    expect(result.transliteration).toBe('be/reshit bara elohim et ha/shamayim ve/et ha/aretz')
    expect(result.detail).toContain('repeats')
  })

  it('leaves a longer stored text alone when its surplus is unseen vocabulary', () => {
    // The same count difference as Genesis 1:1, but the extra words are not in
    // the oracle. They may be a row the oracle table lost, so rule 1 holds.
    const result = rederiveOriginalText({
      storedText: 'α β γ δ',
      storedTransliteration: '',
      evidence: evidence([token('α', 1), token('β', 2)]),
      language: 'greek',
    })

    expect(result.marker.verdict).toBe('unverifiable')
    expect(result.changed).toBe(false)
    expect(result.originalText).toBe('α β γ δ')
  })

  it('leaves equal-count damage unverifiable rather than guessing, the Deuteronomy 6:4 shape', () => {
    // Live row: stored `שְׁמַ֖` and `אֶחָֽ` lost their final letters. Equal
    // token counts make this indistinguishable from an orthographic variant
    // the folder does not know, so it is reported, not rewritten.
    const result = rederiveOriginalText({
      storedText: 'שְׁמַ֖ יִשְׂרָאֵ֑ל יְהוָ֥ה אֱלֹהֵ֖י/נוּ יְהוָ֥ה אֶחָֽ',
      storedTransliteration: 'shama yisrael YHWH elohim YHWH e.chad',
      evidence: evidence([
        token('שְׁמַ֖ע', 1),
        token('יִשְׂרָאֵ֑ל', 2),
        token('יְהוָ֥ה', 3),
        token('אֱלֹהֵ֖י/נוּ', 4),
        token('יְהוָ֥ה', 5),
        token('אֶחָֽד', 6),
      ]),
      language: 'hebrew',
    })

    expect(result.marker.verdict).toBe('unverifiable')
    expect(result.changed).toBe(false)
  })

  it('keeps the benign clitic class a restoration, not a mismatch', () => {
    // The 3,930 `restored` rows have an oracle LONGER than the stored text.
    // The mismatch branch cannot be reached from them, which is what keeps the
    // change off that audited class.
    const result = rederiveOriginalText({
      storedText: 'אֱלֹהֵי',
      storedTransliteration: '',
      evidence: evidence([token('אֱלֹהֵי', 1), token('/נוּ', 2)]),
      language: 'hebrew',
    })

    expect(result.marker.verdict).toBe('restored')
    expect(result.marker.storedTokens).toBe(1)
    expect(result.marker.oracleTokens).toBe(2)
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

  it('treats a marker as describing its text only when the count agrees', () => {
    const metadata = {
      originalTextDerivation: originalTextDerivationMarker('match', 3, 3, '2026-10-25T00:00:00.000Z'),
    }
    expect(originalTextDerivationDescribesText(metadata, 'α β γ')).toBe(true)
    expect(originalTextDerivationDescribesText(metadata, 'α β')).toBe(false)
  })

  it('expects a rewriting verdict to leave the oracle token count on disk', () => {
    // `restored`/`reordered`/`mismatch` write the oracle sequence, so the field
    // must hold `oracleTokens` however many the row started with. This is what
    // keeps the 3,930 benign clitic rows describable while the three stale
    // `unverifiable` rows are not.
    const restored = {
      originalTextDerivation: originalTextDerivationMarker('restored', 8, 9, '2026-11-17T00:00:00.000Z'),
    }
    expect(originalTextDerivationDescribesText(restored, 'α β γ δ ε ζ η θ ι')).toBe(true)
    expect(originalTextDerivationDescribesText(restored, 'α β γ δ ε ζ η θ')).toBe(false)

    const unverifiable = {
      originalTextDerivation: originalTextDerivationMarker('unverifiable', 9, 7, '2026-11-17T00:00:00.000Z'),
    }
    expect(originalTextDerivationDescribesText(unverifiable, 'α β γ δ ε ζ η θ ι')).toBe(true)
    expect(originalTextDerivationDescribesText(unverifiable, 'α β γ δ ε ζ η')).toBe(false)
  })
})

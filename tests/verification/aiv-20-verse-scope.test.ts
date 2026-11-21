/**
 * `aiv-20`: the spelled-out other-verse scope.
 *
 * `OTHER_VERSE_AFTER` accepted the abbreviated `in v.8`, `v.8`, `vv.8-9` and
 * `following in verse 8`, but not `in verse 8` after the span. The 2026-11-22
 * stale-regrade pass found three rows where that gap measured a claim against
 * the study verse: Psalms 80:11 (`contradicted`), Amos 7:12 and Galatians 1:5
 * (`partially_verified`).
 *
 * The marker only *withholds* a claim. It does not compare forms, is never
 * consulted by `verify.ts`, and a form that survives extraction is still
 * checked exactly, so the protected wrong-form invariants in
 * `aiv-16-frames.test.ts` and `aiv-19-lemma.test.ts` still contradict.
 *
 * The negatives pin the boundary the brief requires: a bare `verse 8`, a bare
 * number, and a sentence that merely contains the word "verse" are not scope
 * markers. Without them the frame could silence real assertions on many rows.
 */
import { describe, expect, it } from 'vitest'

import { extractAivClaims } from '@/lib/verification/extract'
import type { Claim, Language } from '@/lib/verification/types'

function extract(insight: string, reference: string, language: Language, verseForms: string[]) {
  return extractAivClaims(
    { translation: '', insights: [insight], wordStudies: [] },
    { reference, language, verseForms, promptLexicalLimit: 8 },
  )
}

function formsOf(claims: Claim[]): string[] {
  return claims.map((claim) => (claim as Extract<Claim, { kind: 'lexical' }>).form ?? '')
}

function lexicalOf(
  insight: string,
  reference: string,
  verseForms: string[],
  language: Language = 'hebrew',
): string[] {
  return formsOf(extract(insight, reference, language, verseForms).claims.filter((claim) => claim.kind === 'lexical'))
}

function quoteTexts(
  contextualMeaning: string,
  reference: string,
  language: Language,
  verseForms: string[],
): string[] {
  const outcome = extractAivClaims(
    {
      translation: '',
      insights: [],
      wordStudies: [{ word: '', language, contextualMeaning }],
    },
    { reference, language, verseForms, promptLexicalLimit: 8 },
  )
  return outcome.claims.filter((claim) => claim.kind === 'quote').map((claim) => claim.quote)
}

describe('aiv-20 — "in verse N" scopes the claim away from the study verse', () => {
  it('withholds the vine named "in verse 8" (Psalms 80:11)', () => {
    expect(
      lexicalOf(
        "The use of 'she' (feminine singular) refers back to the vine (גֶּפֶן, géphen) in verse 8, personifying Israel as a woman/vine.",
        'Psalms 80:11',
        ['תְּשַׁלַּח'],
      ),
    ).toEqual([])
  })

  it('withholds a form named "in verses 8-9"', () => {
    expect(
      lexicalOf('The image of the vine (גֶּפֶן) in verses 8-9 describes Israel.', 'Psalms 80:11', ['תְּשַׁלַּח']),
    ).toEqual([])
    expect(
      lexicalOf('The image of the vine (גֶּפֶן) in verses 8–9 describes Israel.', 'Psalms 80:11', ['תְּשַׁלַּח']),
    ).toEqual([])
  })

  it('withholds a quotation scoped "in verse 4" (Galatians 1:5)', () => {
    expect(
      quoteTexts(
        "Dative singular masculine relative pronoun referring back to 'our God and Father' (τῷ θεῷ καὶ πατρὶ ἡμῶν) in verse 4; functions as the indirect object of δόξα.",
        'Galatians 1:5',
        'greek',
        ['ᾧ'],
      ),
    ).toEqual([])
  })

  it('keeps the same claim when the scope marker is absent', () => {
    expect(
      lexicalOf(
        "The use of 'she' (feminine singular) refers back to the vine (גֶּפֶן, géphen). It personifies Israel.",
        'Psalms 80:11',
        ['תְּשַׁלַּח'],
      ),
    ).toEqual(['גֶּפֶן'])
  })
})

describe('aiv-20 — the spelled-out marker cannot over-match', () => {
  it('does not scope on a bare "verse 8"', () => {
    expect(
      lexicalOf('The word (גֶּפֶן) is the vine of verse 8 in the psalm.', 'Psalms 80:11', ['תְּשַׁלַּח']),
    ).toEqual(['גֶּפֶן'])
  })

  it('does not scope on a bare number', () => {
    expect(lexicalOf('The vine (גֶּפֶן), 8 verses back, is Israel.', 'Psalms 80:11', ['תְּשַׁלַּח'])).toEqual([
      'גֶּפֶן',
    ])
  })

  it('does not scope on a sentence that merely contains the word "verse"', () => {
    expect(lexicalOf('The noun (גֶּפֶן) in this verse is the vine.', 'Psalms 80:11', ['תְּשַׁלַּח'])).toEqual([
      'גֶּפֶן',
    ])
    expect(lexicalOf('The vine (גֶּפֶן) in verse order follows the sea.', 'Psalms 80:11', ['תְּשַׁלַּח'])).toEqual([
      'גֶּפֶן',
    ])
  })

  it('keeps the abbreviated forms working', () => {
    expect(lexicalOf('The vine (גֶּפֶן) in v.8 is Israel.', 'Psalms 80:11', ['תְּשַׁלַּח'])).toEqual([])
  })
})

/**
 * `aiv-17`: three readings of the scope/absence frames that the 2026-11-18
 * triage of the 192 remaining `contradicted` rows exposed.
 *
 * Each is the same marker the aiv-11/13/14/16 frames already accept, written
 * shorter or in the plural:
 *
 *   - the absence frame accepted "is absent", "is not present" and "not in this
 *     verse", but not the model's bare aside "(not here)";
 *   - the verse-scope frame accepted "v.8" and "verse 8", but not "vv.17-19";
 *   - the verse-scope frame required the noun ("in the next verse"), so an
 *     elliptical "(μέν in this verse, δέ in the next)" was read as a claim
 *     about the study verse.
 *
 * All three only withhold a contradiction — none can make a claim `supported`.
 * The negative invariants are asserted by `aiv-16-frames.test.ts`, which still
 * runs: ἀγαπάω ≠ ἀγάπῃ, λέγω ≠ λόγος, τελώνης ≠ τελώνιον, τίθειται ≠ τέθειται
 * and Ephesians 3:20's ἐκ are untouched because no frame marker appears in
 * those prose fields.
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

function lexicalOf(insight: string, reference: string, verseForms: string[]) {
  return formsOf(extract(insight, reference, 'greek', verseForms).claims.filter((claim) => claim.kind === 'lexical'))
}

describe('aiv-17 — the shorter scope markers', () => {
  it('reads "(not here)" as the denial it is', () => {
    expect(
      lexicalOf(
        "Mark's characteristic use of εὐθύς (not here) and paratactic construction (καὶ... καὶ...) is evident.",
        'Mark 5:20',
        ['ἐθαύμαζον'],
      ),
    ).toEqual([])
  })

  it('reads "vv.17-19" as a scope to earlier verses', () => {
    expect(
      lexicalOf(
        'The man who planned for himself (ἑαυτῷ, vv.17-19) leaves everything to an unnamed other.',
        'Luke 12:20',
        ['τίνι', 'ἔσται'],
      ),
    ).toEqual([])
  })

  it('reads an elliptical "in the next" at a clause boundary as another verse', () => {
    expect(
      lexicalOf(
        'The verse employs a μέν...δέ construction (μέν in this verse, δέ in the next), setting up a contrast.',
        'Acts 13:36',
        ['Δαυὶδ'],
      ),
    ).toEqual([])
  })

  it('keeps a claim when the scope word continues into a clause ("in the next clause")', () => {
    expect(lexicalOf('The particle δέ in the next clause marks the contrast.', 'Acts 13:36', ['Δαυὶδ'])).toEqual([
      'δέ',
    ])
  })

  it('still asserts a word named plainly as present', () => {
    expect(lexicalOf('The imperfect ἐθαύμαζον depicts ongoing amazement.', 'Mark 5:20', ['ἐθαύμαζον'])).toEqual([
      'ἐθαύμαζον',
    ])
  })
})

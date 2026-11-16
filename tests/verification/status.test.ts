/**
 * The status rule (multilingual design §5).
 *
 * These tests exist because the stored corpus proved the old rule vacuous: all
 * 64 reports read `verified` while their own ledgers graded 16
 * `partially_verified` and 8 `contradicted`. `display` is emitted for any
 * non-empty prose payload and counted as settled, so `unverifiable` was
 * unreachable (design §1.4).
 *
 * The rule these pin:
 *  - a badge needs at least one settled **source-scope** claim;
 *  - the report may not outrank its own ledger;
 *  - a zero-claim payload is `unverifiable`, and a broken contract is not a
 *    payload the verifier should grade at all.
 */
import { describe, expect, it } from 'vitest'

import { AivPayloadContractError, reportIsCurrent, SOURCE_SCOPE, VERIFIER_VERSION, verifyAivTranslation } from '@/lib/verification'
import { claimClass } from '@/lib/verification/types'
import type { ClaimClass, NormalizedAivPayload, VerificationReport } from '@/lib/verification/types'

import { loadFixtures } from './harness'
import { RecordedOracle } from './oracle'

const oracle = new RecordedOracle()
const fixtures = loadFixtures()

function fixture(id: string) {
  const found = fixtures.find((entry) => entry.id === id)
  if (!found) throw new Error(`missing fixture ${id}`)
  return found
}

function referenceParts(reference: string): { book: string; chapter: number; verse: number } {
  const match = reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) throw new Error(`unparseable reference ${reference}`)
  return { book: match[1], chapter: Number(match[2]), verse: Number(match[3]) }
}

function clone(payload: NormalizedAivPayload): NormalizedAivPayload {
  return JSON.parse(JSON.stringify(payload)) as NormalizedAivPayload
}

async function run(
  id: string,
  payload?: NormalizedAivPayload,
  prior?: { stripped?: unknown; annotations?: unknown },
): Promise<Awaited<ReturnType<typeof verifyAivTranslation>>> {
  const base = fixture(id)
  const { book, chapter, verse } = referenceParts(base.reference)
  const evidence = await oracle.verse(book, chapter, verse, base.language)
  if (!evidence) throw new Error(`oracle has no recorded verse for ${id}`)
  const chapterLastVerse = await oracle.chapterLastVerse(book, chapter, base.language)
  return verifyAivTranslation({
    payload: payload ?? base.payload,
    reference: base.reference,
    language: base.language,
    tokens: evidence.tokens,
    chapterLastVerse,
    oracle,
    origin: 'cache-recheck',
    ...(prior ? { prior } : {}),
  })
}

describe('SOURCE_SCOPE', () => {
  it('holds exactly the classes that assert a fact about the source text', () => {
    expect([...SOURCE_SCOPE].sort()).toEqual(
      [
        'citation-existence',
        'quote-occurrence',
        'lexical-form',
        'lexical-strongs',
        'lexical-lemma',
        'lexical-transliteration',
        'morphology',
      ].sort(),
    )
  })

  it('excludes the target-prose fields, which no oracle settles', () => {
    const excluded: ClaimClass[] = ['display', 'sense']
    for (const cls of excluded) expect(SOURCE_SCOPE.has(cls), cls).toBe(false)
  })
})

describe('the report may not outrank its own ledger', () => {
  it('never reports verified when the ledger grades the payload contradicted', async () => {
    const outcome = await run('john-1-1-wrong-strongs')
    expect(outcome.report.ledger?.grade).toBe('contradicted')
    expect(outcome.report.status).not.toBe('verified')
    expect(outcome.report.status).toBe('contradicted')
    // `aiv-6`: the contradiction is annotated, not deleted from the prose.
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations).toHaveLength(1)
  })

  it('never reports verified when the ledger grades the payload partially_verified', async () => {
    const payload = clone(fixture('john-1-1-clean').payload)
    const studies = payload.wordStudies as Array<Record<string, unknown>>
    // A weak claim (transliteration) is contradicted and annotated, never
    // stripped, so the mismatch is the only reason for the grade.
    studies[0].transliteration = 'theos'
    const outcome = await run('john-1-1-clean', payload)
    expect(outcome.report.ledger?.grade).toBe('partially_verified')
    expect(outcome.report.status).not.toBe('verified')
    expect(outcome.report.status).toBe('partial')
  })

  it('reports verified only when the ledger itself grades verified', async () => {
    const outcome = await run('john-1-1-clean')
    expect(outcome.report.ledger?.grade).toBe('verified')
    expect(outcome.report.status).toBe('verified')
  })

  it('carries a stored removal into a stale re-check, as history and a live contradiction', async () => {
    // A row written under the old destructive policy has text missing that its
    // payload no longer contains a claim for. Re-checking that payload alone
    // would find nothing wrong and could earn the badge back, so the stored
    // record is carried: it stays in `stripped` as history and is re-asserted
    // as a historical annotation.
    const storedRecord = {
      claimId: 'wordStudies[0].word#lexical-strongs:0',
      field: 'wordStudies[0].word',
      class: 'lexical-strongs' as const,
      reason: 'contradicted',
      evidence: 'aiv-4: the source index gives G3056, not G2316',
      removed: 'λόγος (G2316)',
    }

    const bare = await run('john-1-1-clean')
    expect(bare.report.stripped).toEqual([])
    expect(bare.report.status).toBe('verified')

    const carried = await run('john-1-1-clean', undefined, { stripped: [storedRecord] })
    expect(carried.report.stripped).toEqual([storedRecord])
    expect(carried.report.annotations.some((record) => record.historical === true)).toBe(true)
    expect(carried.report.ledger?.grade).toBe('contradicted')
    expect(carried.report.status).toBe('contradicted')
    expect(carried.report.status).not.toBe('verified')
  })
})

describe('zero source-scope claims', () => {
  it('grades a payload whose only settled claim is display unverifiable', async () => {
    const outcome = await run('john-1-1-clean', {
      translation: 'In the beginning was the Word.',
      insights: [],
      wordStudies: [],
    })
    // The display claim exists and is settled — it is simply not evidence.
    const display = outcome.results.filter((result) => result.claim.kind === 'display')
    expect(display).toHaveLength(1)
    expect(display[0].verdict).toBe('supported')
    expect(outcome.report.ledger?.checked).toBe(0)
    expect(outcome.report.ledger?.grade).toBe('unverified')
    expect(outcome.report.status).toBe('unverifiable')
    expect(outcome.report.claimsEvaluated).toBe(1)
    expect(outcome.report.sourceClaimsEvaluated).toBe(0)
  })

  it('counts source-scope claims separately from the display claim', async () => {
    const outcome = await run('john-1-1-clean')
    const sourceScope = outcome.results.filter((result) => SOURCE_SCOPE.has(claimClass(result.claim)))
    expect(outcome.report.sourceClaimsEvaluated).toBe(sourceScope.length)
    expect(outcome.report.sourceClaimsEvaluated).toBeLessThan(outcome.report.claimsEvaluated ?? 0)
  })
})

describe('the claims contract (design §5.2)', () => {
  it('grades claims: [] unverifiable rather than verified, and it may be cached', async () => {
    const outcome = await run('john-1-1-clean', {
      translation: 'In the beginning was the Word.',
      insights: [],
      wordStudies: [],
      claims: [],
    })
    // An empty array is a legal declaration: the model declined to make a
    // checkable assertion. It is reported honestly, not treated as failure.
    expect(outcome.report.status).toBe('unverifiable')
    expect(outcome.report.ledger?.grade).toBe('unverified')
    expect(outcome.report.ledger?.checked).toBe(0)
    // No claims were consumed, so no "ignored claims" warning is emitted.
    expect(outcome.report.warnings).toEqual([])
  })

  it('fails closed when a v2 payload omits the claims key entirely', async () => {
    const base = fixture('john-1-1-clean')
    const { book, chapter, verse } = referenceParts(base.reference)
    const evidence = await oracle.verse(book, chapter, verse, base.language)
    await expect(
      verifyAivTranslation({
        payload: {
          translation: 'In the beginning was the Word.',
          insights: [],
          wordStudies: [],
          schema: 'aiv-claim-v2',
        },
        reference: base.reference,
        language: base.language,
        tokens: evidence!.tokens,
        chapterLastVerse: 51,
        oracle,
        origin: 'generated',
      }),
    ).rejects.toBeInstanceOf(AivPayloadContractError)
  })

  it('fails closed when a non-English payload declares no claims array', async () => {
    const base = fixture('john-1-1-clean')
    const { book, chapter, verse } = referenceParts(base.reference)
    const evidence = await oracle.verse(book, chapter, verse, base.language)
    await expect(
      verifyAivTranslation({
        payload: {
          translation: 'Au commencement était la Parole.',
          insights: [],
          wordStudies: [],
          outputLanguage: 'fr',
        },
        reference: base.reference,
        language: base.language,
        tokens: evidence!.tokens,
        chapterLastVerse: 51,
        oracle,
        origin: 'generated',
      }),
    ).rejects.toBeInstanceOf(AivPayloadContractError)
  })

  it('still accepts the legacy prose payload that every stored English row carries', async () => {
    // The v1 shape has no claims key at all and is valid for `en` only. This is
    // what keeps 29,355 stored English rows from becoming contract failures.
    const outcome = await run('john-1-1-clean')
    expect(outcome.report.status).toBe('verified')
    expect(outcome.report.warnings).toEqual([])
  })

  it('rejects an unknown declared schema instead of verifying it as prose', async () => {
    const base = fixture('john-1-1-clean')
    const { book, chapter, verse } = referenceParts(base.reference)
    const evidence = await oracle.verse(book, chapter, verse, base.language)
    await expect(
      verifyAivTranslation({
        payload: {
          translation: 'In the beginning was the Word.',
          claims: [],
          schema: 'aiv-claim-v3',
        },
        reference: base.reference,
        language: base.language,
        tokens: evidence!.tokens,
        chapterLastVerse: 51,
        oracle,
        origin: 'generated',
      }),
    ).rejects.toBeInstanceOf(AivPayloadContractError)
  })
})

describe('verifier version guard', () => {
  it('treats an aiv-1 report as stale, so a status written under the old rule is not reused', () => {
    const stored: VerificationReport = {
      verifierVersion: 'aiv-1',
      surface: 'aiv',
      origin: 'cache',
      reference: 'John 1:1',
      language: 'greek',
      status: 'verified',
      claimsEvaluated: 9,
      independent: 0,
      echo: 0,
      byClass: {},
      stripped: [],
      annotations: [],
      warnings: [],
    }
    expect(reportIsCurrent(stored)).toBe(false)
    // Named symbolically: a bump to `aiv-4` must not need this test edited.
    expect(reportIsCurrent({ ...stored, verifierVersion: VERIFIER_VERSION })).toBe(true)
  })
})

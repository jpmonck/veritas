/**
 * The verification ledger replaces the old "Confidence: N%" display.
 *
 * These tests pin the properties that make the replacement honest:
 *  - a fully checkable payload grades `verified`;
 *  - a contradiction grades `contradicted`;
 *  - an empty oracle (nothing checked) grades `unverified`, not
 *    `partially_verified` or `verified`;
 *  - a mixed payload grades `partially_verified`;
 *  - a legacy report without a ledger is derived from its stored counts;
 *  - structural `wordStudies` assertions are part of the denominator, and a
 *    wrong Strong's number is caught rather than silently accepted.
 *
 * The fixtures and the recorded oracle are the existing ones; this suite adds
 * no corpus of its own.
 */
import { describe, expect, it } from 'vitest'

import { verifyAivTranslation } from '@/lib/verification'
import { ledgerFromReport, reportWithLedger } from '@/lib/verification/ledger'
import type { NormalizedAivPayload, VerificationReport } from '@/lib/verification/types'

import { loadFixtures } from './harness'
import { RecordedOracle } from './oracle'

const oracle = new RecordedOracle()
const fixtures = loadFixtures()

function fixture(id: string) {
  const found = fixtures.find((entry) => entry.id === id)
  if (!found) throw new Error(`missing fixture ${id}`)
  return found
}

function clone(payload: NormalizedAivPayload): NormalizedAivPayload {
  return JSON.parse(JSON.stringify(payload)) as NormalizedAivPayload
}

function referenceParts(reference: string): { book: string; chapter: number; verse: number } {
  const match = reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) throw new Error(`unparseable reference ${reference}`)
  return { book: match[1], chapter: Number(match[2]), verse: Number(match[3]) }
}

async function run(
  id: string,
  options: { payload?: NormalizedAivPayload; tokens?: 'fixture' | 'empty'; oracle?: RecordedOracle | null } = {},
) {
  const base = fixture(id)
  const payload = options.payload ?? base.payload
  const { book, chapter, verse } = referenceParts(base.reference)
  const evidence = options.tokens === 'empty' ? null : await oracle.verse(book, chapter, verse, base.language)
  const chapterLastVerse = await oracle.chapterLastVerse(book, chapter, base.language)
  return verifyAivTranslation({
    payload,
    reference: base.reference,
    language: base.language,
    tokens: evidence?.tokens ?? [],
    chapterLastVerse,
    oracle: options.oracle === undefined ? oracle : options.oracle,
    origin: 'cache-recheck',
  })
}

describe('verification ledger grades', () => {
  it('grades a fully checkable payload verified', async () => {
    const outcome = await run('john-1-1-clean')
    const ledger = outcome.report.ledger
    expect(ledger).toBeDefined()
    expect(ledger!.grade).toBe('verified')
    // More than one sound category had to match, not just a display check.
    expect(ledger!.categories.originalText.matched).toBeGreaterThan(0)
    expect(ledger!.matched).toBe(ledger!.checked)
    expect(ledger!.unresolved).toBe(0)
    expect(ledger!.checked).toBeGreaterThanOrEqual(ledger!.minimumChecked)
  })

  it('grades a payload with an annotated contradiction contradicted', async () => {
    const outcome = await run('john-1-1-wrong-strongs')
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations.length).toBeGreaterThan(0)
    expect(outcome.report.ledger?.grade).toBe('contradicted')
  })

  it('grades an empty oracle unverified instead of partially_verified', async () => {
    const outcome = await run('john-1-1-clean', { tokens: 'empty', oracle: null })
    const ledger = outcome.report.ledger
    // Claims against an empty oracle are unresolved, so none is counted as
    // checked; the display check alone must not carry a success grade.
    expect(ledger?.checked).toBe(0)
    expect(ledger?.grade).toBe('unverified')
    expect(ledger?.grade).not.toBe('partially_verified')
  })

  it('grades a payload with nothing checkable unverified', async () => {
    const outcome = await run('john-1-1-clean', {
      payload: { translation: 'In the beginning was the Word.', insights: [] },
    })
    expect(outcome.report.ledger?.checked).toBe(0)
    expect(outcome.report.ledger?.grade).toBe('unverified')
  })

  it('grades a mixed payload partially_verified', async () => {
    const payload = clone(fixture('john-1-1-clean').payload)
    const studies = payload.wordStudies as Array<Record<string, unknown>>
    // One weak claim is contradicted and annotated, never stripped. Everything
    // else stays supported, so the mismatch is the only reason for the grade.
    studies[0].transliteration = 'theos'
    const outcome = await run('john-1-1-clean', { payload })
    const ledger = outcome.report.ledger
    expect(outcome.report.stripped).toEqual([])
    expect(ledger?.matched).toBeLessThan(ledger!.checked)
    expect(ledger?.grade).toBe('partially_verified')
  })
})

describe('legacy reports without a ledger', () => {
  it('derives counts from stored byClass data without fabricating any', async () => {
    const outcome = await run('john-1-1-clean')
    const stored = { ...outcome.report } as VerificationReport
    delete stored.ledger

    const ledger = ledgerFromReport(stored, outcome.payload)
    const senseCount = outcome.report.byClass.sense?.unverifiable ?? 0

    expect(ledger.grade).toBe('verified')
    expect(ledger.checked).toBe(outcome.report.ledger!.checked)
    expect(ledger.matched).toBe(outcome.report.ledger!.matched)
    expect(ledger.unverifiable.rendering).toBe(1)
    expect(ledger.unverifiable.insights).toBe(
      (outcome.payload.insights as string[] | undefined)?.length ?? 0,
    )
    expect(ledger.unverifiable.senses).toBe(senseCount)
  })

  it('keeps a stored ledger for a cache hit, so the grade matches a generation', async () => {
    const outcome = await run('john-1-1-clean')
    const stored = { ...outcome.report }
    const reused = reportWithLedger(stored, outcome.payload)
    expect(reused).toBe(stored)
    expect(reused.ledger?.grade).toBe('verified')
    expect(reused.ledger?.checked).toBe(outcome.report.ledger?.checked)
  })

  it('does not throw or invent counts when the stored report is empty', () => {
    const report: VerificationReport = {
      verifierVersion: 'aiv-1',
      surface: 'aiv',
      origin: 'cache',
      reference: 'John 1:1',
      language: 'greek',
      status: 'unverifiable',
      claimsEvaluated: 0,
      independent: 0,
      echo: 0,
      byClass: {},
      stripped: [],
      annotations: [],
      warnings: [],
    }
    const ledger = ledgerFromReport(report, { translation: 'In the beginning.', insights: [] })
    expect(ledger.grade).toBe('unverified')
    expect(ledger.checked).toBe(0)
    expect(ledger.matched).toBe(0)
    expect(ledger.unverifiable.senses).toBe(0)
  })
})

describe('structural word-study assertions', () => {
  it('counts a word-studies Strong\'s claim and catches a wrong number', async () => {
    const baseline = await run('genesis-1-1-clean')
    expect(baseline.report.ledger?.categories.strongs).toMatchObject({ checked: 1, matched: 1 })

    const withoutStrongs = clone(fixture('genesis-1-1-clean').payload)
    const studies = withoutStrongs.wordStudies as Array<Record<string, unknown>>
    delete studies[0].strongs
    const removed = await run('genesis-1-1-clean', { payload: withoutStrongs })
    expect(removed.report.ledger?.categories.strongs.checked).toBe(0)
    expect(removed.report.ledger!.checked).toBe(baseline.report.ledger!.checked - 1)

    const wrongStrongs = clone(fixture('genesis-1-1-clean').payload)
    const wrongStudies = wrongStrongs.wordStudies as Array<Record<string, unknown>>
    wrongStudies[0].strongs = 'H9999'
    const caught = await run('genesis-1-1-clean', { payload: wrongStrongs })
    expect(caught.report.ledger?.categories.strongs).toMatchObject({ checked: 1, matched: 0 })
    expect(caught.report.ledger?.grade).toBe('contradicted')
  })

  it('does not match an unbound Strong\'s number against an unrelated token', async () => {
    // John 1:1 contains G3056 (λόγος). A study that names no form must not be
    // credited with that number just because some token carries it. The number
    // is genuinely in the verse, so it is not false either: nothing is
    // stripped, but it is not counted as verified evidence.
    const outcome = await run('john-1-1-clean', {
      payload: {
        translation: 'In the beginning was the Word.',
        insights: [],
        wordStudies: [{ strongs: 'G3056', definition: 'word' }],
      },
    })
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.ledger?.categories.strongs.checked).toBe(0)
    expect(outcome.report.ledger?.categories.strongs.matched).toBe(0)
    expect(outcome.report.ledger?.unresolved).toBeGreaterThanOrEqual(1)
    expect(outcome.report.ledger?.grade).toBe('unverified')
  })

  it('still annotates an unbound Strong\'s number that occurs nowhere in the verse', async () => {
    // Before attribution was tightened this was contradicted and stripped. It
    // must stay contradicted: "absent from the verse" is settled, not unresolved.
    const payload: NormalizedAivPayload = {
      translation: 'In the beginning God created the heavens and the earth.',
      insights: [],
      wordStudies: [{ strongs: 'H9999', definition: 'to create' }],
    }
    const outcome = await run('genesis-1-1-clean', { payload })
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations).toHaveLength(1)
    expect(outcome.report.annotations[0].field).toBe('wordStudies[0].strongs')
    expect(outcome.payload.wordStudies).toHaveLength(1)
    expect(JSON.stringify(outcome.payload)).toBe(JSON.stringify(payload))
    expect(outcome.report.ledger?.categories.strongs).toMatchObject({ checked: 1, matched: 0 })
    expect(outcome.report.ledger?.grade).toBe('contradicted')
  })

  it('still annotates an unbound lemma that occurs nowhere in the verse', async () => {
    const payload: NormalizedAivPayload = {
      translation: 'In the beginning God created the heavens and the earth.',
      insights: [],
      wordStudies: [{ lemma: 'שָׁלוֹם', definition: 'peace' }],
    }
    const outcome = await run('genesis-1-1-clean', { payload })
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.annotations).toHaveLength(1)
    expect(outcome.report.annotations[0].field).toBe('wordStudies[0].lemma')
    expect(outcome.payload.wordStudies).toHaveLength(1)
    expect(outcome.report.ledger?.categories.lemma).toMatchObject({ checked: 1, matched: 0 })
    expect(outcome.report.ledger?.grade).toBe('contradicted')
  })

  it('keeps a present but unattributable lemma out of the matched count', async () => {
    // בָּרָא is the lemma of a token in Genesis 1:1, but the study names no form.
    const outcome = await run('genesis-1-1-clean', {
      payload: {
        translation: 'In the beginning God created the heavens and the earth.',
        insights: [],
        wordStudies: [{ lemma: 'בָּרָא', definition: 'to create' }],
      },
    })
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.ledger?.categories.lemma).toMatchObject({ checked: 0, matched: 0 })
    expect(outcome.report.ledger?.unresolved).toBeGreaterThanOrEqual(1)
    expect(outcome.report.ledger?.grade).toBe('unverified')
  })

  it('downgrades an otherwise verified payload when a study is unattributable', async () => {
    const payload = clone(fixture('john-1-1-clean').payload)
    const studies = payload.wordStudies as Array<Record<string, unknown>>
    studies.push({ strongs: 'G3056', definition: 'word' })
    const outcome = await run('john-1-1-clean', { payload })
    const baseline = await run('john-1-1-clean')

    // The number is present, so nothing is stripped and no new claim is
    // counted; only the grade changes, because something was left unsettled.
    expect(outcome.report.stripped).toEqual([])
    expect(outcome.report.ledger?.matched).toBe(baseline.report.ledger?.matched)
    expect(outcome.report.ledger?.checked).toBe(baseline.report.ledger?.checked)
    expect(outcome.report.ledger?.unresolved).toBeGreaterThan(0)
    expect(outcome.report.ledger?.grade).toBe('partially_verified')
  })
})

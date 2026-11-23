import { describe, expect, it } from 'vitest'

import { assertNoAppendixText, inspectForAppendix } from '@/scripts/lib/ccel/appendix-guard'
import { importWork, type HttpTextClient } from '@/scripts/lib/ccel/importer'
import { MemoryStore } from '@/scripts/lib/ccel/store'
import { ParseError, type WorkDefinition } from '@/scripts/lib/ccel/types'

const PROSE = [
  'Great art thou, O Lord, and greatly to be praised.',
  'Thou awakest us to delight in thy praise, for thou madest us for thyself.',
  'Our heart is restless until it repose in thee. Amen.',
].join(' ')

function work(overrides: Partial<WorkDefinition> = {}): WorkDefinition {
  return {
    author: 'Augustine of Hippo',
    authorDates: '354-430 AD',
    century: 4,
    era: 'early-church',
    title: 'Confessions',
    minExpectedChars: 40,
    publicDomain: true,
    publicDomainBasis: 'Author died before 1930; source publishes as public domain.',
    sources: [
      {
        kind: 'ccel',
        url: 'https://www.ccel.org/ccel/augustine/confessions',
        edition: 'CCEL: ccel.org/ccel/augustine/confessions',
      },
    ],
    ...overrides,
  }
}

function httpReturning(body: string): HttpTextClient {
  return {
    getText: async (url: string) => ({
      body,
      finalUrl: url,
      retrievedAt: '2026-10-26T00:00:00.000Z',
      attempts: 1,
    }),
  }
}

function ccelPage(content: string): string {
  return `<html><head><title>Confessions</title></head><body><div id="content">${content}</div></body></html>`
}

describe('inspectForAppendix', () => {
  it('flags a slice dominated by file:/// links', () => {
    const body = Array.from(
      { length: 40 },
      (_, i) => `${i + 1}. file:///ccel/a/aquinas/summa/cache/summa.html3#FP_Q${i}_A1`,
    ).join('\n')

    const evidence = inspectForAppendix(body)
    expect(evidence?.reason).toBe('url_dominated')
    expect(evidence?.urlCount).toBe(40)
  })

  it('flags a bare numbered pointer list', () => {
    const body = Array.from({ length: 120 }, (_, i) => `[${1000 + i}]1:${(i % 50) + 1}`).join(' ')

    const evidence = inspectForAppendix(body)
    expect(evidence?.reason).toBe('pointer_dominated')
    expect(evidence?.letterRatio).toBeLessThan(0.15)
  })

  it('flags a subject index of bracketed citations', () => {
    const body = Array.from(
      { length: 80 },
      (_, i) => `* lemma${i}: [${2000 + i}]${(i % 20) + 1} [${2100 + i}]${(i % 15) + 1}`,
    ).join('\n')

    const evidence = inspectForAppendix(body)
    expect(evidence?.reason).toBe('pointer_dominated')
    expect(evidence?.pointerTokens).toBeGreaterThanOrEqual(20)
  })

  it('flags an explicit Indexes heading in a chunk that also has prose', () => {
    const body = `${PROSE}\n${'_'.repeat(66)}\n\nIndexes\n${'_'.repeat(66)}\n\nIndex of Scripture References\n\nGenesis\n[8]1:5`

    const evidence = inspectForAppendix(body)
    expect(evidence?.reason).toBe('appendix_heading')
    expect(evidence?.heading).toBe('Indexes')
  })

  it('flags a References link list', () => {
    const body = `${PROSE}\n\nReferences\n\n1. file:///ccel/a/augustine/confessions/cache/confessions.html3#book1`

    expect(inspectForAppendix(body)?.reason).toBe('appendix_heading')
    expect(inspectForAppendix(body)?.heading).toBe('References')
  })

  it('flags a short block that is mostly links', () => {
    const body = [
      '1. file:///ccel/a/aquinas/summa/cache/summa.html3#FP_Q1',
      '2. file:///ccel/a/aquinas/summa/cache/summa.html3#FP_Q2',
      '3. file:///ccel/a/aquinas/summa/cache/summa.html3#FP_Q3',
    ].join('\n')

    expect(inspectForAppendix(body)?.reason).toBe('url_dominated')
  })

  it('flags a citation list where every line is a short numbered reference', () => {
    const body = Array.from({ length: 120 }, (_, i) => `${548 + i} Rom. viii. ${(i % 30) + 1}.`).join('\n\n')

    const evidence = inspectForAppendix(body)
    expect(evidence?.reason).toBe('numbered_citation')
    expect(evidence?.numberedLines).toBe(120)
  })

  it('allows ordinary prose with inline citations and a couple of URLs', () => {
    const body = `${PROSE} See Psalm 52:1 and Romans 1:21 [412]. The source is https://www.ccel.org/ccel/augustine/confessions.`

    expect(inspectForAppendix(body)).toBeNull()
  })

  it('allows patristic prose carrying many bracketed footnote markers', () => {
    const sentences = Array.from(
      { length: 60 },
      (_, i) => `The Spirit proceedeth from the Father and the Son [${1000 + i}], and the faith of the Church confesseth it.`,
    ).join(' ')

    expect(inspectForAppendix(sentences)).toBeNull()
  })

  it('allows a genuine Footnotes section inside a work', () => {
    const body = `${PROSE}\n\nFootnotes\n\n1 It is not uncommon, among persons of a certain class, to represent`

    expect(inspectForAppendix(body)).toBeNull()
  })

  it('allows verse-numbered commentary that is not a pointer list', () => {
    const verses = Array.from(
      { length: 60 },
      (_, i) => `${i + 1} For what the law could not do, God sending his own Son condemned sin in the flesh.`,
    ).join('\n')

    expect(inspectForAppendix(verses)).toBeNull()
  })

  it('allows a printed footnote block whose lines are labelled `[n]`', () => {
    // Dods prints each book's notes after its last chapter (`[446] Ps. xlv.`).
    const prose = Array.from(
      { length: 12 },
      (_, i) => `The prophet and the psalmist agree in this, and the city of God is one [${400 + i}].`,
    ).join(' ')
    const notes = Array.from(
      { length: 80 },
      (_, i) => `[${400 + i}] Ps. ${i + 1}. ${(i % 20) + 1}-${(i % 20) + 2}.`,
    ).join('\n')

    const evidence = inspectForAppendix(`${prose}\n\n${notes}`)
    expect(evidence).toBeNull()
  })

  it('flags an `INDEXES.` heading with the typesetter’s period', () => {
    const body = `${PROSE}\n\nINDEXES.\n\nI.--INDEX OF TEXTS OF SCRIPTURE.\n\nGenesis\n  i. 1,   i. 439`

    expect(inspectForAppendix(body)?.reason).toBe('appendix_heading')
    expect(inspectForAppendix(body)?.heading).toBe('INDEXES.')
  })

  it('ignores ratios on a very short slice', () => {
    expect(inspectForAppendix('See [1] and [2].')).toBeNull()
  })
})

describe('assertNoAppendixText', () => {
  it('throws a ParseError with the appendix code and the label', () => {
    const body = `${PROSE}\n${'_'.repeat(66)}\n\nIndexes\n`

    expect(() => assertNoAppendixText(body, 'Summa Theologica chunk:0760')).toThrowError(ParseError)
    try {
      assertNoAppendixText(body, 'Summa Theologica chunk:0760')
    } catch (error) {
      expect(error).toBeInstanceOf(ParseError)
      expect((error as ParseError).code).toBe('appendix_in_body')
      expect((error as ParseError).message).toContain('Summa Theologica chunk:0760')
    }
  })

  it('returns quietly for clean prose', () => {
    expect(() => assertNoAppendixText(PROSE, 'Confessions chunk:0001')).not.toThrow()
  })
})

describe('importWork appendix guard', () => {
  it('refuses a volume that carries an Indexes appendix and writes nothing', async () => {
    const appendix = Array.from(
      { length: 60 },
      (_, i) => `${i + 1}. file:///ccel/a/augustine/confessions/cache/confessions.html3#book${i}`,
    ).join('\n')
    const html = ccelPage(
      `<p>${PROSE.repeat(20)}</p><p>${'_'.repeat(66)}</p><p>Indexes</p><p>Index of Scripture References</p><pre>${appendix}</pre>`,
    )

    const store = new MemoryStore()
    const result = await importWork(work(), { http: httpReturning(html), store, log: () => {} })

    expect(result.status).toBe('failed')
    expect(result.errorCode).toBe('appendix_in_body')
    expect(store.count()).toBe(0)
    expect(store.upsertCalls).toBe(0)
  })

  it('still imports a clean page', async () => {
    const store = new MemoryStore()
    const result = await importWork(work(), {
      http: httpReturning(ccelPage(`<p>${PROSE}</p><p>${PROSE}</p>`)),
      store,
      log: () => {},
    })

    expect(result.status).toBe('imported')
    expect(store.count()).toBeGreaterThan(0)
  })
})

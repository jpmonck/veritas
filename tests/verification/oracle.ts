/**
 * Offline oracle for the eval harness.
 *
 * `npm test` runs with `fetch` disabled (`tests/setup.ts`), so the harness
 * replays a recorded snapshot of the production tables
 * (`tests/fixtures/runtime-oracle.json`) through the same `Oracle` interface
 * `SupabaseClaimOracle` implements at runtime. A verifier over an empty oracle
 * passes everything, which is the bug the repository already spent a day
 * fixing, so every entry point here asserts the snapshot is non-empty and
 * actually resolves the verses the fixtures cite.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { aramaicCourse } from '../../lib/language-courses/aramaic'
import { greekCourse } from '../../lib/language-courses/greek'
import { hebrewCourse } from '../../lib/language-courses/hebrew'
import { latinCourse } from '../../lib/language-courses/latin'
import type { Language, Oracle, VerseEvidence, VerseToken } from '../../lib/verification/types'
import { collectCourseLines } from '../../scripts/lib/course-lines'

export interface OracleSnapshot {
  schemaVersion: number
  recordedAt: string
  source: string
  tables: string[]
  note: string
  totals: { verses: number; tokens: number }
  verses: Record<
    string,
    { book: string; chapter: number; verse: number; language: Language; tokens: VerseToken[] }
  >
  chapters: Record<string, { language: Language; lastVerse: number }>
}

const SNAPSHOT_PATH = fileURLToPath(new URL('../fixtures/runtime-oracle.json', import.meta.url))

/** The gloss corpus the repository ships: `check:glosses` prints OK 15010. */
export const EXPECTED_CORPUS_FORMS = 15_010

let shippedCorpusCache: { total: number; byLanguage: Record<string, number> } | null = null

export function loadSnapshot(path = SNAPSHOT_PATH): OracleSnapshot {
  return JSON.parse(readFileSync(path, 'utf8')) as OracleSnapshot
}

export function verseKey(book: string, chapter: number, verse: number): string {
  return `${book} ${chapter}:${verse}`
}

/** Fails loudly rather than letting the suite pass vacuously. */
export function assertOracleNonEmpty(snapshot: OracleSnapshot): void {
  const keys = Object.keys(snapshot.verses)
  if (snapshot.schemaVersion !== 1) throw new Error(`oracle snapshot schema ${snapshot.schemaVersion}, expected 1`)
  if (keys.length === 0) throw new Error('oracle snapshot has zero verses')
  if (snapshot.totals.tokens === 0) throw new Error('oracle snapshot has zero tokens')
  for (const key of keys) {
    const verse = snapshot.verses[key]
    if (!verse.tokens || verse.tokens.length === 0) {
      throw new Error(`oracle snapshot verse ${key} has no tokens`)
    }
    if (!verse.tokens.some((token) => token.form && token.morph)) {
      throw new Error(`oracle snapshot verse ${key} has no form+morph rows`)
    }
  }
  if (Object.keys(snapshot.chapters).length === 0) throw new Error('oracle snapshot has no chapter counts')
  if (snapshot.totals.verses !== keys.length) {
    throw new Error(`oracle totals.verses=${snapshot.totals.verses} but ${keys.length} verses recorded`)
  }
  const tokens = keys.reduce((sum, key) => sum + snapshot.verses[key].tokens.length, 0)
  if (tokens !== snapshot.totals.tokens) {
    throw new Error(`oracle totals.tokens=${snapshot.totals.tokens} but ${tokens} recorded`)
  }
}

/**
 * The repository's lexical corpus — the thing `check:glosses` reports as
 * "OK 15010 glosses checked" — is what the verifier's notion of "this form
 * exists" ultimately rests on. Asserting only that the recorded occurrence
 * snapshot is non-empty would still pass with a truncated course corpus, so the
 * harness loads the shipped courses too. `npm test` has no network
 * (`tests/setup.ts`), and these modules are static data.
 */
export function assertShippedCorpus(): { total: number; byLanguage: Record<string, number> } {
  if (shippedCorpusCache) return shippedCorpusCache
  const courses = { greek: greekCourse, hebrew: hebrewCourse, aramaic: aramaicCourse, latin: latinCourse }
  const byLanguage: Record<string, number> = {}
  for (const [language, course] of Object.entries(courses)) {
    const lines = collectCourseLines(course)
    if (lines.length === 0) throw new Error(`shipped ${language} corpus is empty`)
    byLanguage[language] = lines.length
  }
  const total = Object.values(byLanguage).reduce((sum, n) => sum + n, 0)
  if (total !== EXPECTED_CORPUS_FORMS) {
    throw new Error(`shipped corpus has ${total} gloss lines, expected ${EXPECTED_CORPUS_FORMS}`)
  }
  shippedCorpusCache = { total, byLanguage }
  return shippedCorpusCache
}

export class RecordedOracle implements Oracle {
  private readonly snapshot: OracleSnapshot

  constructor(snapshot: OracleSnapshot = loadSnapshot()) {
    assertOracleNonEmpty(snapshot)
    this.snapshot = snapshot
  }

  async verse(book: string, chapter: number, verse: number, _language: Language): Promise<VerseEvidence | null> {
    const key = verseKey(book, chapter, verse)
    const record = this.snapshot.verses[key]
    if (!record) return null
    return {
      reference: key,
      book: record.book,
      chapter: record.chapter,
      verse: record.verse,
      language: record.language,
      tokens: record.tokens,
    } as VerseEvidence
  }

  async chapterLastVerse(book: string, chapter: number, _language: Language): Promise<number | null> {
    const record = this.snapshot.chapters[`${book} ${chapter}`]
    return record ? record.lastVerse : null
  }
}

export function recordedVerseKeys(): string[] {
  return Object.keys(loadSnapshot().verses)
}

import { existsSync, readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'

import { parseFile, resolveCollisions } from '../../scripts/load-stepbible-greek'
import { migrationSql } from '../../scripts/extract-textus-receptus'
import {
  TR_ONLY_VERSES,
  TR_SOURCE,
  TR_TOTAL_TOKENS,
  extractTextusReceptusVerses,
  trInsertSql,
} from '../../scripts/lib/textus-receptus'

const ROOT = new URL('../../', import.meta.url)
const MIGRATION = new URL(
  'supabase/migrations/20261025130000_greek_occurrences_text_base.sql',
  ROOT,
)

type TagntTokens = ReturnType<typeof resolveCollisions>

/**
 * The TAGNT files are gitignored (`/data/stepbible/` in `.gitignore`), CC BY
 * 4.0 and ~30 MB in total, so they are downloaded rather than committed. CI
 * fetches them before the suite; a local checkout may not have them.
 *
 * When they are absent this file is skipped, not failed: a skip in the report
 * is honest about what it verified, while a throw at import time is a dead
 * file that makes a local run look red for a missing download. To run it,
 * `npx tsx scripts/extract-textus-receptus.ts --check` downloads the corpus
 * and derives the sixteen verses.
 */
const MISSING_CORPUS = TR_SOURCE.files.filter(
  (name) => !existsSync(new URL(`data/stepbible/${name}`, ROOT)),
)
const HAVE_CORPUS = MISSING_CORPUS.length === 0

if (!HAVE_CORPUS) {
  console.warn(
    `Skipping the Textus Receptus drift tests: data/stepbible is missing ${MISSING_CORPUS.join(', ')}. ` +
      'Restore it with `npx tsx scripts/extract-textus-receptus.ts --check`, which downloads the two ' +
      'TAGNT files from STEPBible (about 30 MB, CC BY 4.0, gitignored). CI restores the same files before the suite.',
  )
}

let cachedTagntTokens: TagntTokens | null = null

/**
 * Parse the 29 MiB TAGNT corpus once per file.
 *
 * Parsing takes several seconds. It used to run again inside each test that
 * needed the tokens, which put the second parse over vitest's 5 s default and
 * failed this file intermittently (a timeout, not a payload mismatch). The
 * corpus is read-only for the whole run, so one parse serves every caller.
 */
function tagntTokens(): TagntTokens {
  if (cachedTagntTokens) return cachedTagntTokens
  const missing = TR_SOURCE.files.filter(
    (name) => !existsSync(new URL(`data/stepbible/${name}`, ROOT)),
  )
  if (missing.length > 0) {
    throw new Error(
      `TAGNT corpus missing (looked in data/stepbible): ${missing.join(', ')}. ` +
        'CI restores it before the gates; locally run `npx tsx scripts/extract-textus-receptus.ts --check`, which downloads it.',
    )
  }
  cachedTagntTokens = resolveCollisions(
    TR_SOURCE.files.flatMap((name) =>
      parseFile(readFileSync(new URL(`data/stepbible/${name}`, ROOT), 'utf8')).tokens,
    ),
  )
  return cachedTagntTokens
}

/**
 * Budget for a test whose first act may be that one parse. Generous on purpose:
 * this measures corpus I/O, not the code under test.
 */
const CORPUS_TIMEOUT_MS = 60_000

describe.skipIf(!HAVE_CORPUS)('the sixteen KJV-only verses, derived from TAGNT', () => {
  let tokens: TagntTokens
  let verses: ReturnType<typeof extractTextusReceptusVerses>

  beforeAll(() => {
    // Not a collection-time `const`: `describe.skipIf` still executes this
    // callback to discover its tests, so a parse here would throw at import on
    // a machine without the corpus — the dead file this skip exists to remove.
    tokens = tagntTokens()
    verses = extractTextusReceptusVerses(tokens)
  })

  it('is exactly the sixteen verses the critical text omits', () => {
    expect(verses.map((verse) => verse.reference)).toEqual(
      TR_ONLY_VERSES.map((verse) => `${verse.book} ${verse.chapter}:${verse.verse}`),
    )
    expect(verses.reduce((sum, verse) => sum + verse.words.length, 0)).toBe(TR_TOTAL_TOKENS)
  })

  it('stores a contiguous 1..N run per verse', () => {
    for (const verse of verses) {
      expect(verse.words.map((token) => token.position)).toEqual(
        Array.from({ length: verse.words.length }, (_, index) => index + 1),
      )
    }
  })

  it('is attested by TAGNT\'s TR edition, token by token', () => {
    for (const verse of verses) {
      for (const token of verse.words) {
        expect(token.editions, `${verse.reference} position ${token.position}`).toContain('TR')
        expect(token.form.length).toBeGreaterThan(0)
        expect(token.strongs).toMatch(/^G\d+$/)
      }
    }
  })

  it('refuses a stream where one verse gains a critical-text reading', () => {
    const tampered = tokens.map((token) =>
      token.book === 'Matthew' && token.chapter === 17 && token.verse === 21
        ? { ...token, nestle: true }
        : token,
    )
    expect(() => extractTextusReceptusVerses(tampered)).toThrow(/whole-verse Textus Receptus set changed/)
  })

  it('refuses a token that is not attested by TR', () => {
    const tampered = tokens.map((token) =>
      token.book === 'Acts' && token.chapter === 8 && token.verse === 37 && token.position === 1
        ? { ...token, editions: ['Byz'] }
        : token,
    )
    expect(() => extractTextusReceptusVerses(tampered)).toThrow(/not attested by TAGNT's TR edition/)
  })
})

describe.skipIf(!HAVE_CORPUS)('the committed migration payload', () => {
  it('is a byte-for-byte regeneration of the TAGNT derivation', () => {
    const tokens = tagntTokens()
    const verses = extractTextusReceptusVerses(tokens)
    expect(readFileSync(MIGRATION, 'utf8')).toBe(migrationSql(verses))
  }, CORPUS_TIMEOUT_MS)

  it('carries the provenance column and the guarded payload', () => {
    const sql = readFileSync(MIGRATION, 'utf8')
    expect(sql).toContain('add column if not exists text_base text not null default \'na\'')
    expect(sql).toContain("check (text_base in ('na', 'tr'))")
    expect(sql).toContain('insert into greek_occurrences')
    expect(sql).toContain("'tr')")
    // The payload is exactly the 206 derived rows.
    const rows = sql.split('\n').filter((line) => line.trimStart().startsWith('((select id from greek_words'))
    expect(rows).toHaveLength(TR_TOTAL_TOKENS)
    expect(trInsertSql(extractTextusReceptusVerses(tagntTokens()))).toContain(rows[0].trim())
  }, CORPUS_TIMEOUT_MS)
})

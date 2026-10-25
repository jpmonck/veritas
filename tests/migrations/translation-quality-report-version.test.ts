import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * Guard for the translation-quality score migration.
 *
 * The service enforces "version 2 never persists a blended score" by writing
 * NULL, and `tests/services/translation-quality-service.test.ts` guards the
 * payload. This file guards the database half: the constraint that makes the
 * same claim at rest, the comments that say the old columns are legacy, and the
 * absence of a data rewrite (legacy rows must not be silently reinterpreted).
 *
 * The suite has no PostgreSQL connection by design, so it asserts the SQL text
 * rather than its effect.
 */
const MIGRATION = '20261025120000_translation_quality_report_version.sql'

/** Remove line comments so prose cannot satisfy a SQL assertion. */
function sqlCode(): string {
  const sql = readFileSync(join(process.cwd(), 'supabase', 'migrations', MIGRATION), 'utf8')
  return sql.replace(/--[^\n]*/g, '')
}

const CODE = sqlCode()

describe('translation quality report version migration', () => {
  it('marks all five score columns as legacy', () => {
    for (const column of [
      'overall_score',
      'lexical_score',
      'discourse_score',
      'doctrinal_score',
      'readability_score',
    ]) {
      expect(CODE).toMatch(
        new RegExp(`comment on column translation_quality_reports\\.${column}`, 'i'),
      )
    }
  })

  it('requires every score column to be NULL once reportVersion is 2', () => {
    expect(CODE).toMatch(/qa_summary->>'reportVersion'/i)
    for (const column of [
      'overall_score',
      'lexical_score',
      'discourse_score',
      'doctrinal_score',
      'readability_score',
    ]) {
      expect(CODE).toMatch(new RegExp(`${column} is null`, 'i'))
    }
  })

  it('does not rewrite, backfill, delete or drop legacy rows', () => {
    expect(CODE).not.toMatch(/\bupdate\s+translation_quality_reports\b/i)
    expect(CODE).not.toMatch(/\bdelete\s+from\s+translation_quality_reports\b/i)
    expect(CODE).not.toMatch(/\bdrop\s+column\b/i)
    expect(CODE).not.toMatch(/\bset\s+overall_score\s*=/i)
  })

  it('can be re-applied without failing on the existing constraint', () => {
    expect(CODE).toMatch(/drop constraint if exists translation_quality_v2_has_no_blended_scores/i)
    expect(CODE).toMatch(/add constraint translation_quality_v2_has_no_blended_scores/i)
  })
})

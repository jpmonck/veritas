/**
 * Guard for the SECURITY DEFINER write-bypass migration.
 *
 * Enabling RLS on `biblical_places` would not stop an anonymous caller while
 * these functions are executable by PUBLIC: they run as their owner. The
 * assertions below pin the exact grant shape, so a regression that merely
 * revokes from `anon` but leaves the implicit PUBLIC grant is caught.
 *
 * There is no database in CI, so this is an assertion about the SQL text.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const FILE = join(
  process.cwd(),
  'supabase',
  'migrations',
  '20261113090000_close_definer_write_functions.sql',
)

/** Remove line comments so prose cannot satisfy a SQL assertion. */
const SQL = readFileSync(FILE, 'utf8').replace(/--[^\n]*/g, '')

const FUNCTIONS = [
  'insert_biblical_place',
  'update_biblical_place',
  'update_biblical_place_coordinates',
]

const SIGNATURES: Record<string, string> = {
  insert_biblical_place:
    'text, double precision, double precision, text[], text, text, text[], text, integer, integer, jsonb, text, text, text, jsonb',
  update_biblical_place:
    'uuid, text, double precision, double precision, text[], text, text, text[], text, integer, integer, jsonb, text, text, text, jsonb',
  update_biblical_place_coordinates: 'uuid, double precision, double precision',
}

/** Collapse whitespace so multi-line argument lists compare as one string. */
function normalize(value: string): string {
  return value.replace(/\s+/g, ' ').replace(/\s*,\s*/g, ',').trim()
}

describe('the definer write-function migration', () => {
  it('is transactional and re-runnable', () => {
    expect(SQL).toMatch(/^\s*begin;/i)
    expect(SQL).toMatch(/commit;\s*$/i)
  })

  it('revokes EXECUTE from PUBLIC, anon and authenticated on each function', () => {
    for (const name of FUNCTIONS) {
      const blocks = [
        ...SQL.matchAll(
          new RegExp(
            `revoke\\s+execute\\s+on\\s+function\\s+public\\.${name}\\s*\\(([^)]*)\\)\\s+from\\s+public\\s*,\\s*anon\\s*,\\s*authenticated\\s*;`,
            'gi',
          ),
        ),
      ]
      expect(blocks, name).toHaveLength(1)
      expect(normalize(blocks[0][1]), name).toBe(normalize(SIGNATURES[name]))
    }

    // No other grantee list is acceptable: `from anon` alone leaves =X/PUBLIC.
    const revokes = [...SQL.matchAll(/revoke\s+execute\s+on\s+function[\s\S]*?;/gi)]
    expect(revokes).toHaveLength(FUNCTIONS.length)
  })

  it('grants EXECUTE back only to service_role', () => {
    for (const name of FUNCTIONS) {
      const blocks = [
        ...SQL.matchAll(
          new RegExp(
            `grant\\s+execute\\s+on\\s+function\\s+public\\.${name}\\s*\\(([^)]*)\\)\\s+to\\s+service_role\\s*;`,
            'gi',
          ),
        ),
      ]
      expect(blocks, name).toHaveLength(1)
      expect(normalize(blocks[0][1]), name).toBe(normalize(SIGNATURES[name]))
    }

    const grants = [...SQL.matchAll(/grant\s+execute\s+on\s+function[\s\S]*?;/gi)]
    expect(grants).toHaveLength(FUNCTIONS.length)
  })

  it('pins search_path on each function', () => {
    for (const name of FUNCTIONS) {
      const blocks = [
        ...SQL.matchAll(
          new RegExp(
            `alter\\s+function\\s+public\\.${name}\\s*\\(([^)]*)\\)\\s+set\\s+search_path\\s*=\\s*public\\s*,\\s*pg_temp\\s*;`,
            'gi',
          ),
        ),
      ]
      expect(blocks, name).toHaveLength(1)
      expect(normalize(blocks[0][1]), name).toBe(normalize(SIGNATURES[name]))
    }
  })

  it('flips exactly the three expected views to security_invoker', () => {
    for (const view of [
      'commentary_feedback_summary',
      'hebrew_unpositioned_occurrences',
      'hebrew_verse_word_gaps',
    ]) {
      expect(SQL).toMatch(
        new RegExp(
          `alter\\s+view\\s+public\\.${view}\\s+set\\s*\\(\\s*security_invoker\\s*=\\s*true\\s*\\)\\s*;`,
          'i',
        ),
      )
    }

    const flips = [...SQL.matchAll(/alter\s+view[\s\S]*?;/gi)]
    expect(flips).toHaveLength(3)
  })

  it('verifies itself and raises rather than committing a half-applied state', () => {
    expect(SQL).toMatch(/do \$\$/i)
    expect(SQL).toMatch(/raise exception/i)
    expect(SQL).toMatch(/has_function_privilege\('anon'/i)
    expect(SQL).toMatch(/has_function_privilege\('authenticated'/i)
    expect(SQL).toMatch(/has_function_privilege\('service_role'/i)
    expect(SQL).toMatch(/search_path=/i)
    expect(SQL).toMatch(/security_invoker=true/i)
    // The verification must not silently pass when the function is missing.
    expect(SQL).toMatch(/to_regprocedure\(/i)
  })

  it('does not enable RLS on biblical_places in this batch', () => {
    expect(SQL).not.toMatch(/alter\s+table\s+public\.biblical_places\s+enable\s+row\s+level\s+security/i)
  })
})

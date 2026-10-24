/**
 * Guard for the Aramaic authorial-fingerprint SQL.
 *
 * `get_authorial_fingerprints` is a SQL function, so no TypeScript type or test
 * can see what it reads. The defect this guards against is structural:
 * aramaic_occurrences is a partial derivative of hebrew_occurrences (525
 * positions are missing), so any Aramaic count that reads it alone is short.
 * The function must build its Aramaic tokens from the union of the two tables,
 * resolve backfilled lemmas through hebrew_words, drop unpositioned rows on
 * both sides, and route the annotation subqueries through that same union.
 *
 * These assertions are purposefully about the SQL text, not its output: the
 * suite has no PostgreSQL connection by design. They run against the latest
 * migration that defines the function, so a future migration that reintroduces
 * a direct aramaic_occurrences read fails here instead of silently thinning
 * the Aramaic profile again.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const MIGRATIONS_DIR = join(process.cwd(), 'supabase', 'migrations')

interface FunctionDefinition {
  file: string
  body: string
}

/** Remove line comments so prose cannot satisfy a SQL assertion. */
function stripSqlComments(sql: string): string {
  return sql.replace(/--[^\n]*/g, '')
}

/**
 * Return the dollar-quoted body of the last `get_authorial_fingerprints`
 * definition in version order.
 */
function latestDefinition(): FunctionDefinition {
  const files = readdirSync(MIGRATIONS_DIR)
    .filter((file) => /^\d+_.+\.sql$/.test(file))
    .sort()

  let found: FunctionDefinition | null = null
  for (const file of files) {
    const sql = stripSqlComments(readFileSync(join(MIGRATIONS_DIR, file), 'utf8'))
    const start = sql.search(
      /create\s+(?:or\s+replace\s+)?function\s+get_authorial_fingerprints\s*\(/i,
    )
    if (start === -1) continue
    const open = sql.indexOf('$$', start)
    const close = open === -1 ? -1 : sql.indexOf('$$', open + 2)
    if (open === -1 || close === -1) {
      throw new Error(`${file}: get_authorial_fingerprints has no dollar-quoted body`)
    }
    found = { file, body: sql.slice(open + 2, close) }
  }

  if (!found) {
    throw new Error('no migration defines get_authorial_fingerprints')
  }
  return found
}

/** Extract a CTE body by name, balancing parentheses. */
function cteBody(body: string, name: string): string {
  const match = new RegExp(`\\b${name}\\s+as\\s*\\(`, 'i').exec(body)
  if (!match) {
    throw new Error(
      `no CTE named ${name}; the guard expects the Aramaic union CTE to keep its name`,
    )
  }

  const start = match.index + match[0].length
  let depth = 1
  for (let i = start; i < body.length; i++) {
    if (body[i] === '(') depth++
    else if (body[i] === ')') {
      depth--
      if (depth === 0) return body.slice(start, i)
    }
  }
  throw new Error(`CTE ${name} is not closed`)
}

function normalise(sql: string): string {
  return sql.replace(/\s+/g, ' ').trim().toLowerCase()
}

const definition = latestDefinition()
const body = normalise(definition.body)
const unionRaw = cteBody(definition.body, 'aramaic_union')
const union = normalise(unionRaw)
const unionStart = definition.body.indexOf(unionRaw)
const withoutUnion = normalise(
  definition.body.slice(0, unionStart) + definition.body.slice(unionStart + unionRaw.length),
)

describe('get_authorial_fingerprints Aramaic union', () => {
  it('defines Aramaic from both occurrence tables', () => {
    expect(union).toContain('from aramaic_occurrences')
    expect(union).toContain('from hebrew_occurrences')
    expect(union).toContain('union all')
  })

  it('joins each side to its own lexicon, not the other language catalog', () => {
    expect(union).toContain('left join aramaic_words')
    expect(union).toContain('left join hebrew_words')
  })

  it('drops unpositioned rows on both sides', () => {
    const filters = union.match(/word_index is not null/g) ?? []
    // Aramaic arm, Hebrew arm, and the "verse is covered" existence probe.
    expect(filters.length).toBeGreaterThanOrEqual(3)
  })

  it('gives the Aramaic row priority at a shared position', () => {
    expect(union).toMatch(/not exists \( select 1 from aramaic_occurrences/)
  })

  it('restricts backfill to verses the Aramaic table covers', () => {
    expect(union).toMatch(/exists \( select 1 from aramaic_occurrences/)
  })

  it('builds aramaic_base from the union, never from the table', () => {
    const base = normalise(cteBody(definition.body, 'aramaic_base'))
    expect(base).toContain('from aramaic_union')
    expect(base).not.toContain('from aramaic_occurrences')
  })

  it('never reads aramaic_occurrences outside the union', () => {
    expect(withoutUnion).not.toContain('from aramaic_occurrences')
  })

  it('routes every Aramaic annotation subquery through the union CTE', () => {
    expect((body.match(/from aramaic_base/g) ?? []).length).toBeGreaterThanOrEqual(8)
    expect(body).toContain('unnest(ab2.bhsa_clause_domains)')
    expect(body).toContain('unnest(ab2.bhsa_phrase_functions)')
    expect(body).toContain('unnest(ab2.semantic_tags)')
  })

  it('keeps the Hebrew positioned filter from 20261021170000', () => {
    const hebrew = normalise(cteBody(definition.body, 'hebrew_base'))
    expect(hebrew).toContain('from hebrew_occurrences')
    expect(hebrew).toContain('word_index is not null')
  })
})

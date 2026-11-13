/**
 * Guard for `20261113170000_semantic_bible_search_ambiguous_term.sql`.
 *
 * The defect this pins was not a permissions problem: the function is SECURITY
 * INVOKER and failed identically for `service_role`. Its theme-mapping block
 * aliased `unnest(query_terms) as term` next to `thematic_dictionary.term`, so
 * the join condition was ambiguous and every call raised 42702. The browser
 * caller logs that and falls back to embeddings, so the reader saw "No results
 * found" instead of an error.
 *
 * A second fault was hidden behind the first: `= any (select array_agg(...))`
 * compares a scalar with each *row* of the subquery, not with the elements of
 * the array, so the synonym test was a type error (`text = text[]`, 42883) as
 * soon as the ambiguity stopped masking it.
 *
 * There is no database in CI, so this is an assertion about the SQL text. Each
 * check below fails on the broken body, not merely on a missing file.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/** Remove line comments so the explanatory prose cannot satisfy an assertion. */
function readSql(): string {
  return readFileSync(
    join(
      process.cwd(),
      'supabase',
      'migrations',
      '20261113170000_semantic_bible_search_ambiguous_term.sql',
    ),
    'utf8',
  ).replace(/--[^\n]*/g, '')
}

const SQL = readSql()

/** The theme-mapping block: `thematic_terms := array( ... );` */
function themeMappingBlock(sql: string): string {
  const start = sql.indexOf('thematic_terms := array(')
  expect(start, 'thematic_terms assignment').toBeGreaterThan(-1)
  const end = sql.indexOf(');', start)
  expect(end, 'end of the thematic_terms assignment').toBeGreaterThan(start)
  return sql.slice(start, end)
}

describe('the semantic_bible_search alias fix', () => {
  it('replaces the function without changing its signature or result shape', () => {
    expect(SQL).toMatch(/create\s+or\s+replace\s+function\s+public\.semantic_bible_search\s*\(/i)
    expect(SQL).toMatch(/search_query\s+text/i)
    expect(SQL).toMatch(/search_mode\s+text\s+default\s+'thematic'/i)
    expect(SQL).toMatch(/max_results\s+integer\s+default\s+20/i)

    // Order matters for `return query`: a swapped column would change the
    // caller's row shape just as surely as a different type would.
    const returns = SQL.match(/returns\s+table\s*\(([\s\S]*?)\)\s*language/i)
    if (!returns) throw new Error('the migration has no RETURNS TABLE clause')
    const columns = [...returns[1].matchAll(/^\s*([a-z_]+)\s+[a-z[\]\s]+?,?\s*$/gim)].map(
      (match) => match[1],
    )
    expect(columns).toEqual([
      'passage',
      'text_content',
      'translation',
      'book',
      'chapter',
      'verse',
      'relevance_score',
      'matching_themes',
      'explanation',
    ])
  })

  it('is SECURITY INVOKER, so the RLS on the tables it reads still applies', () => {
    // Only the DDL is inspected here: the verification block names SECURITY
    // DEFINER because failing on it is good.
    const ddl = SQL.slice(0, SQL.indexOf('do $$'))
    expect(ddl).toMatch(/language\s+plpgsql\s+security\s+invoker/i)
    expect(ddl).not.toMatch(/security\s+definer/i)

    // A definer body would bypass the SELECT policies on
    // enhanced_biblical_texts and thematic_dictionary.
    expect(SQL).toMatch(/prosecdef/i)
    expect(SQL).toMatch(/is\s+distinct\s+from\s+false/i)
  })

  it('names the unnested query term something other than `term` in the theme join', () => {
    const block = themeMappingBlock(SQL)

    // The old body had `from unnest(query_terms) as term` here, which made
    // `lower(td.term) = term` ambiguous.
    expect(block).toMatch(/unnest\s*\(\s*query_terms\s*\)\s+as\s+query_term/i)
    expect(block).not.toMatch(/unnest\s*\(\s*query_terms\s*\)\s+as\s+term\b/i)

    // Both sides of the comparison must be unambiguous: the dictionary column
    // is qualified and the unnested value carries the non-colliding alias.
    expect(block).toMatch(/lower\s*\(\s*td\.term\s*\)\s*=\s*query_term/i)
    expect(block).toMatch(/join\s+thematic_dictionary\s+td/i)
  })

  it('matches a synonym with an exists predicate, not a scalar against array_agg', () => {
    const block = themeMappingBlock(SQL)

    // `query_term = any (select array_agg(...))` compared text with text[].
    expect(block).not.toMatch(/array_agg/i)
    expect(block).not.toMatch(/=\s*any\s*\(\s*select/i)
    expect(block).toMatch(
      /exists\s*\(\s*select\s+1\s+from\s+unnest\s*\(\s*td\.synonyms\s*\)\s+as\s+synonym\s+where\s+lower\s*\(\s*synonym\s*\)\s*=\s*query_term/i,
    )
  })

  it('leaves the scoring, filters and limit untouched', () => {
    // Only the theme-mapping block was rewritten. These are the expressions a
    // careless rewrite would drop.
    expect(SQL).toMatch(/ebt\.semantic_weight\s*\*\s*0\.5/i)
    expect(SQL).toMatch(/\*\s*10\.0/i)
    expect(SQL).toMatch(/\*\s*5\.0/i)
    expect(SQL).toMatch(/\*\s*8\.0/i)
    expect(SQL).toMatch(/\*\s*2\.0/i)
    expect(SQL).toMatch(/ebt\.thematic_tags\s*&&\s*thematic_terms/i)
    expect(SQL).toMatch(/ebt\.linguistic_features\s*&&\s*array\(/i)
    expect(SQL).toMatch(/ebt\.theological_concepts\s*&&\s*thematic_terms/i)
    expect(SQL).toMatch(/ebt\.text_content\s+ilike\s+any\(array\(/i)
    expect(SQL).toMatch(/order\s+by\s+relevance_score\s+desc\s+limit\s+max_results/i)
  })

  it('is transactional, re-runnable and fails loudly instead of committing a broken body', () => {
    expect(SQL).toMatch(/^\s*begin;/i)
    expect(SQL).toMatch(/commit;\s*$/i)
    expect(SQL).toMatch(/create\s+or\s+replace\s+function/i)
    expect(SQL).toMatch(/raise\s+exception/i)

    // The verification reads the live definition back rather than trusting the
    // text just executed.
    expect(SQL).toMatch(/pg_get_functiondef/i)
    expect(SQL).toMatch(
      /target\s+constant\s+text\s*:=\s*'public\.semantic_bible_search\(text,text,integer\)'/i,
    )
    expect(SQL).toMatch(/to_regprocedure\(target\)/i)
    expect(SQL).toMatch(/has_function_privilege\(role_name,\s*proc,\s*'EXECUTE'\)/i)
  })

  it('does not touch tables, policies or other functions', () => {
    expect(SQL).not.toMatch(/\b(alter|create|drop)\s+table\b/i)
    expect(SQL).not.toMatch(/\b(create|drop|alter)\s+policy\b/i)
    expect(SQL).not.toMatch(/\b(insert|update|delete|truncate)\s+into\b/i)
    expect(SQL).toMatch(/^\s*begin;\s*create\s+or\s+replace\s+function/i)
  })
})

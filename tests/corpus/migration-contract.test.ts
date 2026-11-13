import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

const MIGRATION = resolve(
  process.cwd(),
  'supabase/migrations/20261027100000_hebrew_lexicon_state_and_aramaic_union.sql',
)

const sql = readFileSync(MIGRATION, 'utf8')

/**
 * These are text contracts, not behaviour: they pin the intent of the SQL and
 * catch it drifting. They cannot prove the SQL parses or that the views return
 * the right run — `tests/corpus/migration-apply.test.ts` applies the real file
 * to a throwaway Postgres and asserts exactly that. Keep both: this one runs
 * everywhere, that one runs where the Postgres binaries exist.
 */
describe('20261027100000 migration contract', () => {
  it('is transactional and re-runnable', () => {
    expect(sql).toMatch(/^begin;$/m)
    expect(sql).toMatch(/^commit;$/m)
    expect(sql).toContain('create table if not exists public.hebrew_occurrence_morphemes')
    expect(sql).toContain('create or replace view public.hebrew_occurrence_lexicon_states')
    expect(sql).toContain('create or replace view public.aramaic_occurrence_union')
    expect(sql).toContain('create index if not exists')
  })

  it('preserves the occurrence row instead of renumbering or rewriting it', () => {
    // The whole point of the child table is that the parent row is untouched.
    expect(sql).not.toMatch(/update\s+public\.hebrew_occurrences/i)
    expect(sql).not.toMatch(/delete\s+from\s+public\.hebrew_occurrences/i)
    expect(sql).not.toMatch(/alter\s+table\s+public\.hebrew_occurrences/i)
  })

  it('records the three honest lexicon states, not just a boolean link', () => {
    expect(sql).toContain("state in ('linked', 'no_lexicon_entry', 'unresolved')")
    expect(sql).toContain("when ho.hebrew_word_id is not null then 'linked'")
    expect(sql).toContain("then 'unresolved'")
    expect(sql).toContain("then 'morpheme_linked'")
    expect(sql).toContain("when m.no_entry_morpheme_count = m.morpheme_count then 'no_lexicon_entry'")
    // A partial write or a mixed plan must never be reported as a resolved link.
    expect(sql).toContain("then 'unresolved'\n    when m.linked_morpheme_count = m.morpheme_count")
    expect(sql).toContain("when m.occurrence_id is null then 'unclassified'")
  })

  it('declares the union canonical and refuses to commit a hole in it', () => {
    expect(sql).toContain("'primary'::text as origin")
    expect(sql).toContain("'backfill'::text as origin")
    expect(sql).toContain('not exists (')
    expect(sql).toMatch(/raise exception[\s\S]*not a contiguous 1\.\.N run/i)
    expect(sql).toMatch(/raise exception[\s\S]*duplicate positions/i)
    expect(sql).toMatch(/comment on table public\.aramaic_occurrences is[\s\S]*PARTIAL DERIVATIVE/)
  })

  it('fails the migration rather than committing a half-applied schema', () => {
    expect(sql).toContain('problems text[] := array[]::text[]')
    expect(sql).toMatch(/if cardinality\(problems\) > 0 then\s+raise exception/)
    expect(sql).toContain('Nothing was committed')
  })

  it('ties the child rows to real parents and lets them die with the occurrence', () => {
    // A morpheme row is meaningless without its occurrence, but deleting a
    // lexicon word must not silently null out an audited link.
    expect(sql).toContain('references public.hebrew_occurrences(id) on delete cascade')
    expect(sql).toContain('references public.hebrew_words(id) on delete restrict')
  })

  it('backfills only positions the Aramaic table genuinely lacks', () => {
    // Both branches must be restricted to positioned rows, and the Hebrew
    // branch must anti-join on the exact shared position, not on the verse.
    expect(sql).toContain('where ao.word_index is not null')
    expect(sql).toContain('where ho.word_index is not null')
    expect(sql).toContain('and not exists (')
    expect(sql).toContain('ao.word_index = ho.word_index')
    expect(sql).toContain('join aramaic_verses av')
  })

  it('verifies every object and constraint it claims to create', () => {
    expect(sql).toContain("problems := problems || 'hebrew_occurrence_morphemes was not created'")
    expect(sql).toContain("'morpheme (occurrence_id, morpheme_index) uniqueness is not enforced'")
    expect(sql).toContain("'morpheme state check constraint is missing'")
    // The union must never lose a row relative to the standalone table.
    expect(sql).toContain('union_rows < standalone_rows')
  })

  it('grants read access only where the roles exist', () => {
    expect(sql).toContain("if exists (select 1 from pg_roles where rolname = 'anon') then")
    expect(sql).toContain("execute 'grant select on public.aramaic_occurrence_union to authenticated'")
  })
})

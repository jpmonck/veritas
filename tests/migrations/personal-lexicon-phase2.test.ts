/**
 * Guard for the phase-2 personal-lexicon migration.
 *
 * The service and the SQL have to agree on names, because the most common way
 * this ships broken is a column the TypeScript inserts into that the migration
 * never created, or a unique index PostgREST's `on_conflict` cannot infer.
 * There is no PostgreSQL connection here, so these are assertions about the SQL
 * text and the exported constants it must match.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  PERSONAL_LEXICON_OVERRIDE_FIELDS,
  PERSONAL_LEXICON_PHASE2_COLUMNS,
  PERSONAL_LEXICON_REVISION_COLUMNS,
  PERSONAL_LEXICON_SPLIT_SENSE_COLUMNS,
  PERSONAL_LEXICON_TARGETED_CONFLICT_TARGET,
} from '@/lib/services/personal-lexicon'

const FILE = join(
  process.cwd(),
  'supabase',
  'migrations',
  '20261027110000_personal_lexicon_phase2.sql',
)

/** Remove line comments so prose cannot satisfy (or trip) a SQL assertion. */
const SQL = readFileSync(FILE, 'utf8').replace(/--[^\n]*/g, '')

function indexColumns(name: string): string[] {
  const match = SQL.match(
    new RegExp(
      `create unique index if not exists ${name}\\s+on public\\.personal_lexicon_entries\\s*\\(([\\s\\S]*?)\\);`,
      'i',
    ),
  )
  return (match?.[1] ?? '')
    .split(',')
    .map((column) => column.trim())
    .filter(Boolean)
}

describe('the phase-2 personal lexicon migration', () => {
  it('is transactional and re-runnable', () => {
    expect(SQL).toMatch(/^\s*begin;/i)
    expect(SQL).toMatch(/commit;\s*$/i)
    expect(SQL).toMatch(/add column if not exists/i)
    expect(SQL).toMatch(/create table if not exists public\.personal_lexicon_split_senses/i)
    expect(SQL).toMatch(/create table if not exists public\.personal_lexicon_revisions/i)
    expect(SQL).toMatch(/create unique index if not exists/i)
    expect(SQL).not.toMatch(/create\s+unique\s+index\s+(?!if\s+not\s+exists)/i)

    // Every policy is dropped before it is recreated, so a re-run converges.
    const drops = [...SQL.matchAll(/drop policy if exists/gi)].length
    const creates = [...SQL.matchAll(/create policy/gi)].length
    expect(creates).toBeGreaterThan(0)
    expect(drops).toBe(creates)
  })

  it('adds exactly the phase-2 columns the service selects and writes', () => {
    for (const column of [
      'overridden_fields',
      'override_transliteration',
      'override_part_of_speech',
    ]) {
      expect(SQL).toMatch(new RegExp(`column if not exists ${column}\\b`, 'i'))
      expect(PERSONAL_LEXICON_PHASE2_COLUMNS).toContain(column)
    }
    // target_key exists for the unique index / ON CONFLICT inference; the
    // service never has to read it back, so it is not in the select list.
    expect(SQL).toMatch(/column if not exists target_key\b/i)
  })

  it('allows override and split on the existing row-kind check', () => {
    expect(SQL).toMatch(
      /constraint personal_lexicon_entries_row_kind_check\s+check \(row_kind in \('gloss', 'suppression', 'override', 'split'\)\)/i,
    )
  })

  it('derives target_key the same way the service derives its natural key', () => {
    // <row kind>:<core language>:S:<STRONGS> or ...:L:<lemma>, with only
    // immutable functions so it can be a stored generated column.
    expect(SQL).toMatch(/target_key text generated always as \(/i)
    expect(SQL).toMatch(/row_kind \|\| ':' \|\| coalesce\(language, ''\) \|\| ':'/i)
    expect(SQL).toMatch(/upper\(btrim\(strongs_number\)\)/i)
    expect(SQL).toMatch(/lower\(btrim\(coalesce\(lemma, ''\)\)\)/i)
    expect(SQL).toMatch(/\) stored;/i)

    // A targeted row must name a core language and a Strong's/Veritas key.
    expect(SQL).toMatch(/constraint personal_lexicon_entries_targeted_core_key/i)
    expect(SQL).toMatch(/language in \('greek', 'hebrew', 'aramaic', 'latin'\)/i)
  })

  it('makes (user_id, target_key) the inferred conflict target PostgREST uses', () => {
    expect(indexColumns('personal_lexicon_entries_target_key')).toEqual([
      'user_id',
      'target_key',
    ])
    expect(PERSONAL_LEXICON_TARGETED_CONFLICT_TARGET).toBe('user_id,target_key')

    // Non-partial on purpose: PostgreSQL cannot infer a partial index from a
    // bare ON CONFLICT column list. NULLS DISTINCT (the default) is what keeps
    // phase-1 rows, whose target_key is NULL, out of it.
    const targetIndex = SQL.match(
      /create unique index if not exists personal_lexicon_entries_target_key[\s\S]*?;/i,
    )?.[0]
    expect(targetIndex).toBeTruthy()
    expect(targetIndex).not.toMatch(/\bwhere\b/i)
    expect(SQL).toMatch(/comment on column public\.personal_lexicon_entries\.target_key/i)
  })

  it('constrains overrides to the three display fields with a value per declared field', () => {
    expect(PERSONAL_LEXICON_OVERRIDE_FIELDS).toEqual([
      'transliteration',
      'part_of_speech',
      'gloss',
    ])
    expect(SQL).toMatch(
      /overridden_fields <@ array\['transliteration', 'part_of_speech', 'gloss'\]::text\[\]/i,
    )
    expect(SQL).toMatch(
      /constraint personal_lexicon_entries_override_required\s+check \(row_kind <> 'override' or cardinality\(overridden_fields\) > 0\)/i,
    )
    expect(SQL).toMatch(
      /constraint personal_lexicon_entries_override_only\s+check \(row_kind = 'override' or cardinality\(overridden_fields\) = 0\)/i,
    )
    // Declared <=> has a value, in both directions.
    expect(SQL).toMatch(
      /\('transliteration' = any \(overridden_fields\)\)\s*=\s*\(override_transliteration is not null and btrim\(override_transliteration\) <> ''\)/i,
    )
    expect(SQL).toMatch(
      /\('part_of_speech' = any \(overridden_fields\)\)\s*=\s*\(override_part_of_speech is not null and btrim\(override_part_of_speech\) <> ''\)/i,
    )
    // The gloss column is only populated when the override names it.
    expect(SQL).toMatch(/when 'gloss' = any \(overridden_fields\) then gloss is not null/i)
    expect(SQL).toMatch(/else gloss is null/i)
  })

  it('stores split senses with stable positions, lineage and the service’s columns', () => {
    for (const column of PERSONAL_LEXICON_SPLIT_SENSE_COLUMNS.split(',').map((item) =>
      item.trim(),
    )) {
      expect(SQL, column).toMatch(new RegExp(`\\b${column}\\b`, 'i'))
    }

    expect(SQL).toMatch(/position integer not null/i)
    expect(SQL).toMatch(/gloss text not null/i)
    expect(SQL).toMatch(/core_sense_index integer/i)
    expect(SQL).toMatch(/core_sense_text text/i)
    expect(SQL).toMatch(
      /constraint personal_lexicon_split_senses_position_check\s+check \(position >= 0 and position < 24\)/i,
    )
    // Order is a key, not a hint: one sense per position per entry.
    expect(SQL).toMatch(
      /create unique index if not exists personal_lexicon_split_senses_position\s+on public\.personal_lexicon_split_senses \(entry_id, position\)/i,
    )
    expect(SQL).toMatch(
      /references public\.personal_lexicon_entries\(id\) on delete cascade/i,
    )
  })

  it('enables owner-only RLS on split senses, including an ownership check on write', () => {
    expect(SQL).toMatch(
      /alter table public\.personal_lexicon_split_senses enable row level security;/i,
    )
    for (const policy of [
      'Users read own split senses',
      'Users insert own split senses',
      'Users update own split senses',
      'Users delete own split senses',
    ]) {
      expect(SQL).toContain(`create policy "${policy}"`)
    }

    // Insert and update prove the parent entry is the caller's, so a guessed
    // entry id cannot attach senses to someone else's split.
    const insert = SQL.match(
      /create policy "Users insert own split senses"[\s\S]*?;/i,
    )?.[0]
    expect(insert).toMatch(/auth\.uid\(\) = user_id/i)
    expect(insert).toMatch(/entry\.id = entry_id and entry\.user_id = auth\.uid\(\)/i)

    const update = SQL.match(
      /create policy "Users update own split senses"[\s\S]*?;/i,
    )?.[0]
    expect(update).toMatch(/using \(auth\.uid\(\) = user_id\)/i)
    expect(update).toMatch(/with check \([\s\S]*entry\.id = entry_id and entry\.user_id = auth\.uid\(\)/i)
  })

  it('makes revisions append-only, with a trigger that snapshots the prior senses', () => {
    expect(SQL).toMatch(
      /alter table public\.personal_lexicon_revisions enable row level security;/i,
    )
    expect(SQL).toMatch(/create policy "Users read own personal lexicon revisions"/i)
    expect(SQL).toMatch(/create policy "Users append own personal lexicon revisions"/i)
    // No update/delete policy means no client can rewrite history.
    expect(SQL).not.toMatch(/create policy "[^"]*" on public\.personal_lexicon_revisions for (?:update|delete)/i)

    for (const column of PERSONAL_LEXICON_REVISION_COLUMNS.split(',').map((item) =>
      item.trim(),
    )) {
      expect(SQL, column).toMatch(new RegExp(`\\b${column}\\b`, 'i'))
    }

    expect(SQL).toMatch(/revision >= 1/i)
    expect(SQL).toMatch(/create unique index if not exists personal_lexicon_revisions_natural_key\s+on public\.personal_lexicon_revisions \(entry_id, revision\)/i)
    expect(SQL).toMatch(
      /create trigger personal_lexicon_entries_record_revision\s+after update on public\.personal_lexicon_entries/i,
    )
    expect(SQL).toMatch(/coalesce\(max\(revision\), 0\) \+ 1/i)
    expect(SQL).toMatch(/jsonb_agg\(to_jsonb\(sense\) order by sense\.position\)/i)
    // The previous gloss text is copied out of the snapshot for the list view.
    expect(SQL).toMatch(/old\.gloss/i)
  })

  it('replaces split senses atomically with the RPC the service calls', () => {
    expect(SQL).toMatch(
      /create or replace function public\.personal_lexicon_replace_split_senses\(\s*p_entry_id uuid,\s*p_senses jsonb\s*\)/i,
    )
    expect(SQL).toMatch(/security invoker/i)
    expect(SQL).toMatch(/owner_id uuid := auth\.uid\(\)/i)
    expect(SQL).toMatch(/entry\.id = p_entry_id and entry\.user_id = owner_id/i)
    expect(SQL).toMatch(/if target_kind <> 'split' then/i)
    expect(SQL).toMatch(/delete from public\.personal_lexicon_split_senses/i)
    expect(SQL).toMatch(/jsonb_array_elements\(p_senses\) with ordinality/i)
    // It refuses a foreign id and grants only the signed-in role.
    expect(SQL).toMatch(/errcode = '42501'/i)
    expect(SQL).toMatch(
      /revoke all on function public\.personal_lexicon_replace_split_senses\(uuid, jsonb\)\s+from public, anon;/i,
    )
    expect(SQL).toMatch(
      /grant execute on function public\.personal_lexicon_replace_split_senses\(uuid, jsonb\)\s+to authenticated;/i,
    )
  })

  it('verifies itself and aborts rather than committing half a schema', () => {
    expect(SQL).toMatch(/do \$\$/i)
    expect(SQL).toMatch(/missing text\[\]/i)
    expect(SQL).toMatch(/personal lexicon phase 2 is half-applied/i)
    expect(SQL).toMatch(/raise exception/i)
    for (const object of [
      'personal_lexicon_entries_target_key',
      'personal_lexicon_split_senses',
      'personal_lexicon_revisions',
      'personal_lexicon_entries_record_revision',
      'personal_lexicon_replace_split_senses',
    ]) {
      expect(SQL, object).toContain(object)
    }
  })

  it('never writes to a core lexicon table', () => {
    expect(SQL).not.toMatch(
      /references\s+(?:public\.)?(?:greek_words|hebrew_words|aramaic_words|greek_occurrences|hebrew_occurrences|aramaic_occurrences|latin_words)/i,
    )
    expect(SQL).not.toMatch(
      /(?:insert\s+into|update|delete\s+from)\s+(?:public\.)?(?:greek_words|hebrew_words|aramaic_words|greek_occurrences|hebrew_occurrences|aramaic_occurrences|latin_words)/i,
    )
  })
})

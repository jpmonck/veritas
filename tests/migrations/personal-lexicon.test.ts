/**
 * Guard for the personal-lexicon migration.
 *
 * The suite has no PostgreSQL connection by design, so these assertions are
 * about the SQL text: the table must be user-scoped, RLS must be enabled with
 * one explicit policy per verb bound to auth.uid(), the natural key must make
 * a re-add idempotent, and the overlay must never gain a foreign key or write
 * into a core lexicon table. A future edit that quietly opens a public read,
 * drops a policy, or reaches into greek_words/hebrew_words/aramaic_words fails
 * here instead of in production.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const FILE = join(
  process.cwd(),
  'supabase',
  'migrations',
  '20261026120000_personal_lexicon.sql',
)

/** Remove line comments so prose cannot satisfy (or trip) a SQL assertion. */
function sqlOnly(): string {
  return readFileSync(FILE, 'utf8').replace(/--[^\n]*/g, '')
}

const SQL = sqlOnly()

describe('the personal lexicon migration', () => {
  it('is re-runnable: every object is guarded and the trigger is dropped first', () => {
    expect(SQL).toMatch(/create table if not exists public\.personal_lexicon_entries/i)
    expect(SQL).toMatch(/create unique index if not exists/i)
    expect(SQL).not.toMatch(/create\s+unique\s+index\s+(?!if\s+not\s+exists)/i)
    expect(SQL).not.toMatch(/create\s+index\s+(?!if\s+not\s+exists)/i)
    expect(SQL).toMatch(/do \$\$/i)

    const drops = [...SQL.matchAll(/drop policy if exists/gi)].length
    const creates = [...SQL.matchAll(/create policy/gi)].length
    expect(creates).toBe(4)
    expect(drops).toBe(creates)

    const dropTrigger = SQL.search(
      /drop trigger if exists personal_lexicon_entries_touch_updated_at/i,
    )
    const createTrigger = SQL.search(
      /create trigger personal_lexicon_entries_touch_updated_at/i,
    )
    expect(dropTrigger).toBeGreaterThan(-1)
    expect(createTrigger).toBeGreaterThan(dropTrigger)
    expect([...SQL.matchAll(/create trigger/gi)]).toHaveLength(1)
  })

  it('scopes every row to an auth user and enables row level security', () => {
    expect(SQL).toMatch(
      /user_id uuid not null references auth\.users\(id\) on delete cascade/i,
    )
    expect(SQL).toMatch(
      /alter table public\.personal_lexicon_entries enable row level security;/i,
    )
  })

  it('has exactly one explicit select/insert/update/delete policy bound to auth.uid()', () => {
    const policies = new Map<string, string>()
    for (const match of SQL.matchAll(
      /create policy\s+"([^"]+)"\s+on\s+public\.personal_lexicon_entries\s+for\s+(select|insert|update|delete)([\s\S]*?);/gi,
    )) {
      policies.set(match[2].toLowerCase(), match[3])
    }

    expect([...policies.keys()].sort()).toEqual(['delete', 'insert', 'select', 'update'])

    for (const verb of ['select', 'delete']) {
      expect(policies.get(verb)).toMatch(/using\s*\(\s*auth\.uid\(\)\s*=\s*user_id\s*\)/i)
    }
    expect(policies.get('insert')).toMatch(
      /with check\s*\(\s*auth\.uid\(\)\s*=\s*user_id\s*\)/i,
    )
    expect(policies.get('update')).toMatch(
      /using\s*\(\s*auth\.uid\(\)\s*=\s*user_id\s*\)/i,
    )
    expect(policies.get('update')).toMatch(
      /with check\s*\(\s*auth\.uid\(\)\s*=\s*user_id\s*\)/i,
    )

    // No public read for personal data, anywhere.
    expect(SQL).not.toMatch(/using\s*\(\s*true\s*\)/i)
    expect(SQL).not.toMatch(/with check\s*\(\s*true\s*\)/i)
  })

  it('keeps the natural key stable across nullable parts', () => {
    expect(SQL).toMatch(
      /language_key text generated always as \(coalesce\(language, ''\)\) stored/i,
    )
    expect(SQL).toMatch(
      /strongs_key text generated always as \(coalesce\(nullif\(upper\(btrim\(strongs_number\)\), ''\), ''\)\) stored/i,
    )
    expect(SQL).toMatch(
      /lemma_key text generated always as \(coalesce\(nullif\(lower\(btrim\(lemma\)\), ''\), ''\)\) stored/i,
    )
    expect(SQL).toMatch(
      /suppressed_key text generated always as \([\s\S]*?coalesce\(nullif\(lower\(btrim\(suppressed_gloss\)\), ''\), ''\)[\s\S]*?\) stored/i,
    )

    const match = SQL.match(
      /create unique index if not exists personal_lexicon_entries_natural_key\s+on public\.personal_lexicon_entries\s*\(([\s\S]*?)\);/i,
    )
    const columns = (match?.[1] ?? '')
      .split(',')
      .map((column) => column.trim())
      .filter(Boolean)

    expect(columns).toEqual([
      'user_id',
      'normalized_form',
      'language_key',
      'strongs_key',
      'lemma_key',
      'row_kind',
      'suppressed_key',
    ])
  })

  it('stores the surface form, matching form, phonetic key, attribution and core link', () => {
    for (const column of [
      'surface_form text not null',
      'normalized_form text not null',
      "phonetic_key text not null default ''",
      'language text',
      'strongs_number text',
      'lemma text',
      'gloss text',
      "row_kind text not null default 'gloss'",
      'suppressed_gloss text',
    ]) {
      expect(SQL).toContain(column)
    }

    expect(SQL).toMatch(/language is null or language in \('greek', 'hebrew', 'aramaic', 'latin', 'english', 'other'\)/i)
    expect(SQL).toMatch(/row_kind in \('gloss', 'suppression'\)/i)
    expect(SQL).toMatch(
      /row_kind <> 'gloss' or \(gloss is not null and char_length\(btrim\(gloss\)\) > 0\)/i,
    )
    expect(SQL).toMatch(
      /row_kind <> 'suppression' or strongs_number is not null or lemma is not null/i,
    )
  })

  it('links to the core by value only and never writes to a core table', () => {
    expect(SQL).not.toMatch(
      /references\s+(?:public\.)?(?:greek_words|hebrew_words|aramaic_words|greek_occurrences|hebrew_occurrences|aramaic_occurrences|latin_words)/i,
    )
    expect(SQL).not.toMatch(
      /(?:insert\s+into|update|delete\s+from)\s+(?:public\.)?(?:greek_words|hebrew_words|aramaic_words|greek_occurrences|hebrew_occurrences|aramaic_occurrences|latin_words)/i,
    )
    // The only foreign key is the owning auth user.
    const references = [...SQL.matchAll(/references\s+([a-z_.]+)/gi)].map((match) =>
      match[1].toLowerCase(),
    )
    expect(references).toEqual(['auth.users'])
  })

  it('has no audio columns, blobs or base64 payloads', () => {
    expect(SQL).not.toMatch(/\b(?:audio|blob|bytea|base64)\b/i)
  })
})

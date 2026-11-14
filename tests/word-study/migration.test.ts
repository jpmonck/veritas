import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { WORD_STUDY_CONFLICT_TARGET } from '@/lib/word-study/service'

const SQL = readFileSync(
  join(process.cwd(), 'supabase', 'migrations', '20261114150000_word_study_entries.sql'),
  'utf8',
)

/** Strip line comments so a comment mentioning a policy cannot satisfy a test. */
const DDL = SQL.replace(/--[^\n]*/g, '')

describe('word study migration privacy contract', () => {
  it('enables row level security and has one owner-bound policy per operation', () => {
    expect(DDL).toMatch(/alter table public\.word_study_entries enable row level security/i)

    for (const operation of ['select', 'insert', 'update', 'delete']) {
      const policy = new RegExp(
        `create policy "[^"]+"\\s+on public\\.word_study_entries for ${operation}\\b[\\s\\S]*?;`,
        'i',
      )
      const match = DDL.match(policy)
      expect(match, `missing ${operation} policy`).not.toBeNull()
      expect(match?.[0]).toContain('auth.uid() = user_id')
    }

    // No public/anon read anywhere in the file.
    expect(DDL).not.toMatch(/using\s*\(\s*true\s*\)/i)
    expect(DDL).not.toMatch(/for select[\s\S]{0,80}to anon/i)
    expect(DDL).toMatch(/revoke all on table public\.word_study_entries from anon/i)
  })

  it('uses the same conflict target as the service upsert', () => {
    const index = DDL.match(
      /create unique index if not exists word_study_entries_natural_key\s+on public\.word_study_entries\s*\(([\s\S]*?)\);/i,
    )
    expect(index).not.toBeNull()
    const columns = (index?.[1] ?? '')
      .split(',')
      .map((column) => column.trim())
      .filter(Boolean)
      .join(',')
    expect(columns).toBe(WORD_STUDY_CONFLICT_TARGET)
  })

  it('refuses an empty row and over-long notes in the database, not only in the API', () => {
    expect(DDL).toMatch(
      /check \(favourited_at is not null or note_body is not null\)/i,
    )
    expect(DDL).toMatch(/char_length\(note_body\) <= 20000/i)
    expect(DDL).toMatch(/btrim\(note_body\) <> ''/i)
    expect(DDL).toMatch(/references auth\.users\(id\) on delete cascade/i)
  })

  it('keys every row by (user_id, word_key), so one user cannot overwrite another’s word', () => {
    expect(DDL).toMatch(
      /word_study_entries_natural_key\s+on public\.word_study_entries \(user_id, word_key\)/i,
    )
  })
})

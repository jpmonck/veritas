/**
 * SQL guarantees for owner-scoped sermon access.
 *
 * These assert the migration text, not the live catalog: the checkout has no
 * reachable database in CI. That is enough to catch the regression that
 * matters, which is the policies or the RLS switch quietly disappearing.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const sql = readFileSync(
  join(process.cwd(), 'supabase/migrations/20261026140000_sermon_runs_rls_and_audio_bucket.sql'),
  'utf8',
)

function policyBlocks(text: string, target: string): string[] {
  // Anchor the target to the policy header. Matching `create policy` loosely to
  // any later `on <target>` lets one policy swallow the next one's drop block.
  const pattern = new RegExp(
    `create policy\\s+"[^"]+"\\s+on\\s+${target}[\\s\\S]*?;`,
    'gi',
  )
  return text.match(pattern) ?? []
}

describe('sermon runs RLS migration', () => {
  it('enables row level security on sermon_runs', () => {
    expect(sql).toMatch(/alter table public\.sermon_runs enable row level security/i)
  })

  it('scopes every policy to auth.uid() = user_id', () => {
    const blocks = policyBlocks(sql, 'public\\.sermon_runs')
    expect(blocks).toHaveLength(4)

    for (const block of blocks) {
      expect(block).toMatch(/auth\.uid\(\)\s*=\s*user_id/i)
      expect(block).toMatch(/to authenticated/i)
    }

    // An update policy without a WITH CHECK could move a row to another owner.
    const update = blocks.find((block) => /for update/i.test(block))
    expect(update).toBeTruthy()
    expect(update).toMatch(/with check \(auth\.uid\(\) = user_id\)/i)
  })

  it('is re-runnable: every policy is dropped before it is created', () => {
    const names = (sql.match(/create policy\s+"([^"]+)"/gi) ?? []).map(
      (line) => line.match(/"([^"]+)"/)![1],
    )
    expect(names.length).toBeGreaterThan(0)

    for (const name of names) {
      expect(sql).toMatch(new RegExp(`drop policy if exists "${name}"`, 'i'))
    }
  })

  it('makes the sermon audio bucket private and idempotent', () => {
    expect(sql).toMatch(/update storage\.buckets[\s\S]*?set public = false/i)
    expect(sql).toMatch(/on conflict \(id\) do update[\s\S]*?public = false/i)
  })

  it('scopes storage access to the owner path segment', () => {
    const storagePolicies = policyBlocks(sql, 'storage\\.objects')
    expect(storagePolicies).toHaveLength(3)

    for (const block of storagePolicies) {
      expect(block).toMatch(/\(storage\.foldername\(name\)\)\[1\] = auth\.uid\(\)::text/)
      expect(block).toMatch(/bucket_id = 'sermon-audio'/)
    }
  })
})

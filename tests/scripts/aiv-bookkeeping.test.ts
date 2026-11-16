/**
 * Regression tests for the three bookkeeping failures of 2026-11-16.
 *
 * Each block pins a measured incident, not a hypothetical:
 *
 *  1. A transient `fetch failed` killed a batch and left a regenerated row
 *     unrecorded, so resume re-billed it (marker drift 18 vs 20).
 *  2. The ledger said $10.03 against ~$10.6 billed, because a row's tokens were
 *     overwritten per attempt and a duplicated invocation's calls were never
 *     counted.
 *  3. A preview script wrote 89 rows while "read-only", and the single-writer
 *     lock let a duplicate invocation through.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import {
  accumulateUsage,
  parseLedger,
  reconcileSpend,
  UsageLedger,
  type LedgerRecord,
} from '@/scripts/lib/aiv-usage'
import {
  assertReadOnly,
  ReadOnlyViolationError,
  readOnlyClient,
} from '@/scripts/lib/read-only-client'
import {
  backoffDelay,
  fileJournal,
  persistProgress,
  planResume,
  readJournal,
  type ResumeProgressEntry,
} from '@/scripts/lib/retrying-progress'
import { acquireLock, LockHeldError } from '@/scripts/lib/run-lock'

const dirs: string[] = []
function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'veritas-bookkeeping-'))
  dirs.push(dir)
  return dir
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true })
})

describe('progress writes survive a flaky database', () => {
  it('retries a transient failure and records the row', async () => {
    const calls: string[] = []
    const sleeps: number[] = []
    let failures = 2
    const write = async (entry: { id: string }) => {
      calls.push(entry.id)
      if (failures > 0) {
        failures -= 1
        throw new Error('fetch failed')
      }
    }
    const result = await persistProgress(write, { id: 'row-1' }, null, {
      sleep: async (ms) => {
        sleeps.push(ms)
      },
      random: () => 1,
      warn: () => {},
    })
    expect(result).toEqual({ recorded: 'table', attempts: 3 })
    expect(calls).toHaveLength(3)
    // Full jitter with random()=1: 250, 500 — bounded by maxDelayMs.
    expect(sleeps).toEqual([250, 500])
  })

  it('journals rather than throwing when the table stays unreachable', async () => {
    const dir = tempDir()
    const path = join(dir, 'progress.jsonl')
    const journal = fileJournal(path)
    let attempts = 0
    const result = await persistProgress(
      async () => {
        attempts += 1
        throw new Error('supabase is down')
      },
      { id: 'row-2', status: 'done' as const, attempts: 1 },
      journal,
      { sleep: async () => {}, warn: () => {} },
    )
    expect(result.recorded).toBe('journal')
    expect(attempts).toBe(6)
    // The billed row is on disk, so resume cannot consider it pending.
    const replayed = readJournal<{ id: string; status: string }>(path)
    expect(replayed.get('row-2')?.status).toBe('done')
    expect(readFileSync(path, 'utf8').trim().split('\n')).toHaveLength(1)
  })

  it('reclaims a journaled entry into the table on a later attempt', async () => {
    const dir = tempDir()
    const path = join(dir, 'progress.jsonl')
    let fail = true
    const write = async () => {
      if (fail) throw new Error('offline')
    }
    const first = await persistProgress(write, { id: 'row-3' }, fileJournal(path), {
      attempts: 2,
      sleep: async () => {},
      warn: () => {},
    })
    expect(first.recorded).toBe('journal')
    fail = false
    const second = await persistProgress(write, { id: 'row-3' }, fileJournal(path), {
      sleep: async () => {},
      warn: () => {},
    })
    expect(second.recorded).toBe('table')
  })

  it('uses exponential backoff bounded by the ceiling', () => {
    expect(backoffDelay(1, { baseDelayMs: 100, maxDelayMs: 1_000, random: () => 1 })).toBe(100)
    expect(backoffDelay(3, { baseDelayMs: 100, maxDelayMs: 1_000, random: () => 1 })).toBe(400)
    expect(backoffDelay(10, { baseDelayMs: 100, maxDelayMs: 1_000, random: () => 1 })).toBe(1_000)
    expect(backoffDelay(4, { baseDelayMs: 100, maxDelayMs: 1_000, random: () => 0 })).toBe(0)
  })
})

describe('resume reconciles against the cache, not the marker', () => {
  const base = {
    targetIds: ['done-and-current', 'done-but-stale', 'current-no-marker', 'failed-once', 'exhausted', 'never-started', 'already-whole'],
    alreadyWhole: new Set(['already-whole']),
    maxAttempts: 3,
  }
  const progress = new Map<string, ResumeProgressEntry>([
    ['done-and-current', { status: 'done', attempts: 1 }],
    ['done-but-stale', { status: 'done', attempts: 1 }],
    ['failed-once', { status: 'failed', attempts: 1 }],
    ['exhausted', { status: 'failed', attempts: 3 }],
  ])
  const current = new Set(['done-and-current', 'current-no-marker', 'already-whole'])

  it('adopts a regenerated row whose marker write was lost', () => {
    const plan = planResume({ ...base, progress, isCurrent: (id) => current.has(id) })
    expect(plan.adopted).toEqual(['current-no-marker'])
    expect(plan.pending).not.toContain('current-no-marker')
    expect(plan.pending).not.toContain('done-and-current')
  })

  it('re-queues a done marker whose cache no longer matches', () => {
    const plan = planResume({ ...base, progress, isCurrent: (id) => current.has(id) })
    expect(plan.staleDone).toEqual(['done-but-stale'])
    expect(plan.pending).toContain('done-but-stale')
  })

  it('retries a failed row only while attempts remain', () => {
    const plan = planResume({ ...base, progress, isCurrent: (id) => current.has(id) })
    expect(plan.pending).toContain('failed-once')
    expect(plan.pending).toContain('never-started')
    expect(plan.exhausted).toEqual(['exhausted'])
    expect(plan.pending).not.toContain('exhausted')
  })

  it('never re-bills a row that was already whole', () => {
    const plan = planResume({ ...base, progress, isCurrent: () => true })
    expect(plan.pending).toEqual([])
    // Whole rows are neither pending nor re-done: they were never damaged.
    expect(plan.done).not.toContain('already-whole')
  })
})

describe('spend counts calls, not rows', () => {
  it('accumulates tokens across attempts instead of overwriting them', () => {
    const afterFirst = accumulateUsage(
      { prompt_tokens: 0, completion_tokens: 0 },
      { prompt: 1_000, completion: 300 },
    )
    const afterRetry = accumulateUsage(
      { prompt_tokens: afterFirst.prompt, completion_tokens: afterFirst.completion },
      { prompt: 900, completion: 250 },
    )
    expect(afterRetry).toEqual({ prompt: 1_900, completion: 550 })
  })

  it('counts both calls of an overlapping invocation even when one progress write is lost', () => {
    const records: LedgerRecord[] = [
      { kind: 'call', run_id: 'a', at: '', id: 'row-1', attempt: 1, prompt: 1_000, completion: 300, ok: true },
      { kind: 'call', run_id: 'b', at: '', id: 'row-1', attempt: 1, prompt: 1_000, completion: 300, ok: true },
      { kind: 'call', run_id: 'a', at: '', id: 'row-2', attempt: 1, prompt: 500, completion: 100, ok: false },
    ]
    // The table remembers only one invocation for row-1 (last write wins).
    const progress = new Map([
      ['row-1', { prompt: 1_000, completion: 300 }],
      ['row-2', { prompt: 500, completion: 100 }],
    ])
    const spend = reconcileSpend(records, progress, { inputPerM: 0.27, outputPerM: 1.1 })
    expect(spend.callsRecorded).toBe(3)
    expect(spend.calls).toEqual({ prompt: 2_500, completion: 700 })
    expect(spend.unjournaled).toEqual({ prompt: 0, completion: 0 })
    expect(spend.total).toEqual({ prompt: 2_500, completion: 700 })
  })

  it('adds pre-journal history without double-counting journaled calls', () => {
    const records: LedgerRecord[] = [
      { kind: 'call', run_id: 'a', at: '', id: 'row-1', attempt: 2, prompt: 100, completion: 10, ok: true },
    ]
    // row-1's table entry covers attempt 1 (pre-journal) plus attempt 2.
    const progress = new Map([
      ['row-1', { prompt: 150, completion: 15 }],
      ['row-9', { prompt: 400, completion: 40 }],
    ])
    const spend = reconcileSpend(records, progress, { inputPerM: 0.27, outputPerM: 1.1 })
    expect(spend.calls).toEqual({ prompt: 100, completion: 10 })
    expect(spend.unjournaled).toEqual({ prompt: 450, completion: 45 })
    expect(spend.total).toEqual({ prompt: 550, completion: 55 })
  })

  it('writes one journal line per call and survives a truncated tail', () => {
    const dir = tempDir()
    const path = join(dir, 'usage.jsonl')
    const ledger = new UsageLedger({ path, runId: 'run-1', now: () => new Date('2026-11-16T00:00:00Z') })
    ledger.recordCall({ id: 'row-1', attempt: 1, usage: { prompt: 10, completion: 2 }, ok: false })
    ledger.recordCall({ id: 'row-1', attempt: 2, usage: { prompt: 12, completion: 3 }, ok: true })
    writeFileSync(path, `${readFileSync(path, 'utf8')}{"kind":"call","id":"row-`, 'utf8')
    const parsed = parseLedger(readFileSync(path, 'utf8'))
    expect(parsed).toHaveLength(2)
    const spend = ledger.spend(new Map(), { inputPerM: 1, outputPerM: 1 })
    expect(spend.total).toEqual({ prompt: 22, completion: 5 })
    expect(spend.callsRecorded).toBe(2)
  })
})

describe('the read-only client cannot write', () => {
  function fakeClient() {
    const calls: string[] = []
    const builder = {
      select: (_columns?: string) => builder,
      eq: (_column?: string, _value?: unknown) => builder,
      order: (_column?: string) => builder,
      range: async (_from?: number, _to?: number) => ({ data: [{ id: 'one' }], error: null }),
      insert: async () => {
        calls.push('insert')
        return { data: null, error: null }
      },
      update: async () => {
        calls.push('update')
        return { data: null, error: null }
      },
      upsert: async () => {
        calls.push('upsert')
        return { data: null, error: null }
      },
      delete: async () => {
        calls.push('delete')
        return { data: null, error: null }
      },
    }
    const client = {
      from: (table: string) => {
        calls.push(`from:${table}`)
        return builder
      },
      rpc: async () => {
        calls.push('rpc')
        return { data: null, error: null }
      },
    }
    return { client, calls }
  }

  it('forwards reads', async () => {
    const { client } = fakeClient()
    const db = readOnlyClient(client)
    const result = await db.from('cached_translations').select('id').eq('id', 'one').order('id').range(0, 1)
    expect(result).toEqual({ data: [{ id: 'one' }], error: null })
  })

  it('refuses every write verb before a request is built', async () => {
    const { client, calls } = fakeClient()
    const db = readOnlyClient(client) as never as {
      from: (table: string) => Record<string, (...args: unknown[]) => Promise<unknown>>
      rpc: () => Promise<unknown>
    }
    expect(() => db.from('cached_translations').update({ translation: 'x' })).toThrow(ReadOnlyViolationError)
    expect(() => db.from('cached_translations').upsert({ id: 'x' })).toThrow(ReadOnlyViolationError)
    expect(() => db.from('cached_translations').insert({ id: 'x' })).toThrow(ReadOnlyViolationError)
    expect(() => db.from('cached_translations').delete()).toThrow(ReadOnlyViolationError)
    expect(() => db.rpc()).toThrow(ReadOnlyViolationError)
    // The fake records a request only if the verb was actually reached; every
    // `from()` call is recorded, but no write verb was.
    expect(calls).toEqual(Array(4).fill('from:cached_translations'))
  })

  it('rejects an unwrapped client, so a future edit cannot silently drop the rail', () => {
    const { client } = fakeClient()
    expect(() => assertReadOnly(client)).toThrow(/read-only client/)
    expect(() => assertReadOnly(readOnlyClient(client))).not.toThrow()
  })
})

describe('the single-writer lock', () => {
  it('refuses a second holder', () => {
    const dir = tempDir()
    const path = join(dir, 'run.lock')
    const first = acquireLock({ path, pid: 111, isAlive: () => true, now: () => 1_000, warn: () => {} })
    expect(() => acquireLock({ path, pid: 222, isAlive: () => true, now: () => 1_000, warn: () => {} })).toThrow(
      LockHeldError,
    )
    first.release()
    const second = acquireLock({ path, pid: 333, isAlive: () => true, now: () => 1_000, warn: () => {} })
    second.release()
  })

  it('reclaims a lock whose holder is dead', () => {
    const dir = tempDir()
    const path = join(dir, 'run.lock')
    const first = acquireLock({ path, pid: 111, isAlive: () => false, now: () => 1_000, warn: () => {} })
    expect(first.record.pid).toBe(111)
    // The dead holder's record is reclaimed and a new holder takes over.
    const warnings: string[] = []
    const second = acquireLock({
      path,
      pid: 222,
      // pid 111 is gone; pid 222 (this process) is alive.
      isAlive: (pid) => pid === 222,
      now: () => 2_000,
      staleAfterMs: 10 * 60 * 1000,
      warn: (message) => warnings.push(message),
    })
    expect(second.record.pid).toBe(222)
    expect(warnings.join(' ')).toMatch(/reclaiming/)
    // The old handle must not delete the new holder's file.
    first.release()
    expect(JSON.parse(readFileSync(path, 'utf8')).pid).toBe(222)
    second.release()
  })

  it('treats an unreadable fresh lock as held, not as free', () => {
    const dir = tempDir()
    const path = join(dir, 'run.lock')
    writeFileSync(path, '', 'utf8')
    expect(() =>
      acquireLock({ path, pid: 222, isAlive: () => true, now: () => Date.now(), staleAfterMs: 60_000, warn: () => {} }),
    ).toThrow(LockHeldError)
  })

  it('does not let a pid-reused lock block forever', () => {
    const dir = tempDir()
    const path = join(dir, 'run.lock')
    acquireLock({ path, pid: 111, isAlive: () => true, now: () => 1_000, warn: () => {} })
    const warnings: string[] = []
    const handle = acquireLock({
      path,
      pid: 222,
      // A recycled pid is "alive" but the recorded start is a day old.
      isAlive: () => true,
      now: () => 1_000 + 25 * 60 * 60 * 1000,
      staleAfterMs: 24 * 60 * 60 * 1000,
      warn: (message) => warnings.push(message),
    })
    expect(handle.record.pid).toBe(222)
    expect(warnings.join(' ')).toMatch(/reclaiming/)
    handle.release()
  })
})

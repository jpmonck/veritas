/**
 * Bookkeeping that survives a flaky network.
 *
 * The defect this closes (2026-11-16): `writeProgress` made one attempt and
 * threw. A single transient `fetch failed` therefore killed a whole batch, and
 * because the row had already been regenerated and billed, resume considered it
 * pending and billed it again. Measured drift: the marker said 18 rows while
 * the cache held 20 regenerated rows.
 *
 * Two rules replace that:
 *
 *  1. **Writes retry.** Exponential backoff with full jitter, so a Supabase
 *     blip is absorbed instead of ending the run.
 *  2. **Resume reconciles against the cache, not the marker.** A row whose
 *     stored metadata already matches the target (`verifierVersion`,
 *     `sourceTextHash`, `promptVersion`, generated origin) is done whether or
 *     not a row was ever written to the marker table. The reverse is also
 *     true: a `done` marker over a row whose cache no longer matches is *not*
 *     done, because regenerating it would silently keep stale prose.
 *
 * When the table is unreachable past the retry budget, the entry is appended to
 * a local journal. Resume replays the journal first, so a write that could not
 * reach the database still cannot cause a second bill.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'

export interface ProgressWriteOptions {
  /** Total attempts, including the first. */
  attempts?: number
  baseDelayMs?: number
  maxDelayMs?: number
  sleep?: (ms: number) => Promise<void>
  random?: () => number
  /** Defaults to `console.warn`; kept injectable so tests stay silent. */
  warn?: (message: string) => void
}

export const DEFAULT_PROGRESS_ATTEMPTS = 6
export const DEFAULT_BASE_DELAY_MS = 250
export const DEFAULT_MAX_DELAY_MS = 8_000

/** Exponential backoff with full jitter: `random() * min(max, base * 2^n)`. */
export function backoffDelay(
  attempt: number,
  options: { baseDelayMs?: number; maxDelayMs?: number; random?: () => number } = {},
): number {
  const base = options.baseDelayMs ?? DEFAULT_BASE_DELAY_MS
  const max = options.maxDelayMs ?? DEFAULT_MAX_DELAY_MS
  const random = options.random ?? Math.random
  const ceiling = Math.min(max, base * 2 ** Math.max(0, attempt - 1))
  return Math.floor(random() * ceiling)
}

export type ProgressWriteResult =
  | { recorded: 'table'; attempts: number }
  | { recorded: 'journal'; attempts: number; error: Error }

export interface ProgressJournal {
  append: (entry: unknown) => void
}

export function fileJournal(path: string): ProgressJournal {
  return {
    append(entry: unknown) {
      mkdirSync(dirname(path), { recursive: true })
      appendFileSync(path, `${JSON.stringify(entry)}\n`, 'utf8')
    },
  }
}

/** Last entry per id wins, mirroring the table's upsert semantics. */
export function readJournal<T extends { id: string }>(path: string): Map<string, T> {
  const byId = new Map<string, T>()
  if (!existsSync(path)) return byId
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const trimmed = line.trim()
    if (trimmed.length === 0) continue
    try {
      const entry = JSON.parse(trimmed) as T
      if (entry && typeof entry.id === 'string') byId.set(entry.id, entry)
    } catch {
      // Truncated by a kill; the table is the fallback for that row.
    }
  }
  return byId
}

/**
 * Persist one progress row, retrying transient failures.
 *
 * Never throws: a bookkeeping failure must not abort a batch that has already
 * spent money. The entry lands in the journal instead, and `recorded` says
 * which rail carried it.
 */
export async function persistProgress<T extends { id: string }>(
  write: (entry: T) => Promise<void>,
  entry: T,
  journal: ProgressJournal | null,
  options: ProgressWriteOptions = {},
): Promise<ProgressWriteResult> {
  const attempts = options.attempts ?? DEFAULT_PROGRESS_ATTEMPTS
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)))
  const warn = options.warn ?? ((message: string) => console.warn(message))
  let lastError: Error | null = null
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await write(entry)
      return { recorded: 'table', attempts: attempt }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      if (attempt === attempts) break
      const delay = backoffDelay(attempt, options)
      warn(`progress write for ${entry.id} failed (${lastError.message}); retrying in ${delay}ms`)
      await sleep(delay)
    }
  }
  if (journal) journal.append(entry)
  return {
    recorded: 'journal',
    attempts,
    error: lastError ?? new Error('progress write failed'),
  }
}

export interface ResumeProgressEntry {
  status: 'done' | 'failed'
  attempts: number
}

export interface ResumePlanInput {
  targetIds: ReadonlyArray<string>
  progress: ReadonlyMap<string, ResumeProgressEntry>
  /** Rows already whole before the target list was written; never re-billed. */
  alreadyWhole: ReadonlySet<string>
  /** True when the stored row already carries the target generation. */
  isCurrent: (id: string) => boolean
  maxAttempts: number
}

export interface ResumePlan {
  pending: string[]
  /** Marked done in the table but no longer current in the cache. */
  staleDone: string[]
  /** Current in the cache with no done marker: adopted, not regenerated. */
  adopted: string[]
  done: string[]
  /** Failed rows that exhausted their retry budget. */
  exhausted: string[]
}

export function planResume(input: ResumePlanInput): ResumePlan {
  const pending: string[] = []
  const staleDone: string[] = []
  const adopted: string[] = []
  const done: string[] = []
  const exhausted: string[] = []
  for (const id of input.targetIds) {
    if (input.alreadyWhole.has(id)) continue
    const entry = input.progress.get(id)
    const current = input.isCurrent(id)
    if (entry?.status === 'done') {
      if (current) done.push(id)
      else {
        staleDone.push(id)
        pending.push(id)
      }
      continue
    }
    if (current) {
      adopted.push(id)
      done.push(id)
      continue
    }
    if (entry?.status === 'failed' && entry.attempts >= input.maxAttempts) {
      exhausted.push(id)
      continue
    }
    pending.push(id)
  }
  return { pending, staleDone, adopted, done, exhausted }
}

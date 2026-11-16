/**
 * Cost bookkeeping for the AIV regeneration scripts.
 *
 * The defect this exists to close (2026-11-16): the ledger said $10.03 while
 * the provider charged ~$10.6. Two mechanisms made the reported number a lower
 * bound rather than a measurement:
 *
 *  1. `prompt_tokens` was overwritten on every attempt, so a row that failed
 *     once and succeeded on the retry counted only the successful call.
 *  2. A duplicated invocation overlapped the first one before the single-writer
 *     lock noticed. Both processes billed tokens; whichever wrote the progress
 *     row last won, and the other's usage vanished.
 *
 * The rule here is therefore: **sum calls, not rows.** Every provider reply
 * that carries `usage` appends one line to an append-only journal. Rows are
 * only ever an aggregation of those calls, so a lost progress write cannot lose
 * the spend, and a retried row is counted twice because it was billed twice.
 *
 * Spend is reported as `journal + unjournaled progress`:
 *
 *     spend = Σ calls + Σ_id max(0, progress_tokens(id) − journal_tokens(id))
 *
 * The second term covers rows regenerated before the journal existed (or by an
 * older build of the script). It cannot double-count the first term, and it
 * cannot under-count a row whose progress row was lost after the call landed.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'

export interface Usage {
  prompt: number
  completion: number
}

export interface CallRecord {
  kind: 'call'
  /** One id per process invocation; makes overlapping runs distinguishable. */
  run_id: string
  at: string
  id: string
  attempt: number
  prompt: number
  completion: number
  /** False when the reply carried usage but the route reported failure. */
  ok: boolean
}

export interface ProgressRecord {
  kind: 'progress'
  id: string
  prompt: number
  completion: number
}

export type LedgerRecord = CallRecord | ProgressRecord

export function emptyUsage(): Usage {
  return { prompt: 0, completion: 0 }
}

export function addUsage(left: Usage, right: Usage): Usage {
  return { prompt: left.prompt + right.prompt, completion: left.completion + right.completion }
}

/**
 * Fold one attempt into the row's running totals. Deliberately additive: the
 * previous implementation assigned, which is exactly how a retry's tokens were
 * discarded.
 */
export function accumulateUsage(
  previous: { prompt_tokens: number | null; completion_tokens: number | null },
  attempt: Usage,
): Usage {
  return {
    prompt: (previous.prompt_tokens ?? 0) + attempt.prompt,
    completion: (previous.completion_tokens ?? 0) + attempt.completion,
  }
}

export function costOf(usage: Usage, price: { inputPerM: number; outputPerM: number }): number {
  return (usage.prompt / 1_000_000) * price.inputPerM + (usage.completion / 1_000_000) * price.outputPerM
}

export function parseLedger(text: string): LedgerRecord[] {
  const records: LedgerRecord[] = []
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    if (trimmed.length === 0) continue
    let parsed: unknown
    try {
      parsed = JSON.parse(trimmed)
    } catch {
      // A truncated last line after a kill is not a reason to refuse the run;
      // the calls it described are already billed and cannot be reconstructed,
      // so the loss is surfaced by the journal/progress comparison instead.
      continue
    }
    const record = parsed as Partial<LedgerRecord> & { kind?: unknown }
    if (record.kind === 'call' && typeof record.id === 'string') {
      records.push({
        kind: 'call',
        run_id: typeof record.run_id === 'string' ? record.run_id : 'unknown',
        at: typeof record.at === 'string' ? record.at : '',
        id: record.id,
        attempt: Number(record.attempt ?? 0),
        prompt: Number(record.prompt ?? 0),
        completion: Number(record.completion ?? 0),
        ok: record.ok !== false,
      })
    } else if (record.kind === 'progress' && typeof record.id === 'string') {
      records.push({
        kind: 'progress',
        id: record.id,
        prompt: Number(record.prompt ?? 0),
        completion: Number(record.completion ?? 0),
      })
    }
  }
  return records
}

export interface SpendReport {
  /** Tokens recorded call-by-call. */
  calls: Usage
  /** Progress tokens with no journal coverage (pre-journal history). */
  unjournaled: Usage
  total: Usage
  usd: number
  callsRecorded: number
  rowsWithJournal: number
}

/**
 * Reconcile the append-only journal with the progress table.
 *
 * `progress` is keyed by row id and carries the tokens the table remembers for
 * that row (summed across attempts by the caller). A row whose table entry is
 * smaller than its journal entries is not under-reported — the journal wins.
 */
export function reconcileSpend(
  records: ReadonlyArray<LedgerRecord>,
  progress: ReadonlyMap<string, Usage>,
  price: { inputPerM: number; outputPerM: number },
): SpendReport {
  const calls = emptyUsage()
  const perRow = new Map<string, Usage>()
  let callsRecorded = 0
  for (const record of records) {
    if (record.kind !== 'call') continue
    callsRecorded += 1
    calls.prompt += record.prompt
    calls.completion += record.completion
    perRow.set(record.id, addUsage(perRow.get(record.id) ?? emptyUsage(), record))
  }
  const unjournaled = emptyUsage()
  for (const [id, usage] of progress) {
    const journaled = perRow.get(id) ?? emptyUsage()
    unjournaled.prompt += Math.max(0, usage.prompt - journaled.prompt)
    unjournaled.completion += Math.max(0, usage.completion - journaled.completion)
  }
  const total = addUsage(calls, unjournaled)
  return {
    calls,
    unjournaled,
    total,
    usd: costOf(total, price),
    callsRecorded,
    rowsWithJournal: perRow.size,
  }
}

export interface UsageLedgerOptions {
  path: string
  runId: string
  /** Injected for tests; production writes real lines. */
  append?: (path: string, line: string) => void
  now?: () => Date
}

/**
 * Append-only journal of provider calls.
 *
 * One line per call, written synchronously after the reply is read. If the
 * process dies mid-run the calls already billed are already on disk.
 */
export class UsageLedger {
  readonly path: string
  readonly runId: string
  private readonly appendLine: (path: string, line: string) => void
  private readonly now: () => Date
  private records: LedgerRecord[]

  constructor(options: UsageLedgerOptions) {
    this.path = options.path
    this.runId = options.runId
    this.appendLine =
      options.append ??
      ((path, line) => {
        mkdirSync(dirname(path), { recursive: true })
        appendFileSync(path, line, 'utf8')
      })
    this.now = options.now ?? (() => new Date())
    this.records = existsSync(this.path) ? parseLedger(readFileSync(this.path, 'utf8')) : []
  }

  recordCall(entry: { id: string; attempt: number; usage: Usage; ok: boolean }): void {
    const record: CallRecord = {
      kind: 'call',
      run_id: this.runId,
      at: this.now().toISOString(),
      id: entry.id,
      attempt: entry.attempt,
      prompt: entry.usage.prompt,
      completion: entry.usage.completion,
      ok: entry.ok,
    }
    this.appendLine(this.path, `${JSON.stringify(record)}\n`)
    this.records.push(record)
  }

  recordsInMemory(): ReadonlyArray<LedgerRecord> {
    return this.records
  }

  spend(progress: ReadonlyMap<string, Usage>, price: { inputPerM: number; outputPerM: number }): SpendReport {
    const onDisk = existsSync(this.path) ? parseLedger(readFileSync(this.path, 'utf8')) : this.records
    return reconcileSpend(onDisk, progress, price)
  }
}

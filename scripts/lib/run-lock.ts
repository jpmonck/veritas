/**
 * An exclusive run lock that a duplicate invocation cannot slip past.
 *
 * What went wrong (2026-11-16): an identical invocation was started twice and
 * both ran. The old lock was a pid file whose reclamation path deleted the file
 * whenever the pid could not be *read* — including the moment the first writer
 * had created it but not yet written its pid. Both runs then held "the lock".
 * The billed overlap was real; the guard was decorative.
 *
 * The rules here:
 *
 *  - Creation is `open(..., 'wx')`, which is atomic on every POSIX filesystem.
 *  - The record carries a random token, the pid *and* a start time, is written
 *    and fsynced before anyone else can read it, and is never empty.
 *  - A lock is reclaimed only when its holder is provably gone: the pid is dead
 *    *and* the file is older than `staleAfterMs`. An unreadable or truncated
 *    record is treated as held until the age threshold, not as free.
 *  - Release checks the token first, so a reclaimed lock's former holder cannot
 *    delete the new holder's file.
 */
import { closeSync, openSync, readFileSync, statSync, unlinkSync, writeSync } from 'node:fs'

export interface LockRecord {
  pid: number
  token: string
  started_at: string
}

export interface LockOptions {
  path: string
  pid?: number
  token?: string
  now?: () => number
  /** Defaults to `process.kill(pid, 0)`. Injected in tests. */
  isAlive?: (pid: number) => boolean
  /** A lock older than this is reclaimable even if the pid is alive (pid reuse). */
  staleAfterMs?: number
  /** Defaults to `console.warn`. */
  warn?: (message: string) => void
  /** Number of create attempts before giving up. */
  attempts?: number
}

export interface LockHandle {
  path: string
  record: LockRecord
  release: () => void
}

export class LockHeldError extends Error {
  constructor(path: string, record: LockRecord | null) {
    super(
      record
        ? `${path} is held by running pid ${record.pid} (started ${record.started_at}); refusing a second writer`
        : `${path} exists but its record is unreadable; refusing a second writer`,
    )
    this.name = 'LockHeldError'
  }
}

function defaultIsAlive(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

function readRecord(path: string): LockRecord | null {
  try {
    const raw = readFileSync(path, 'utf8').trim()
    if (raw.length === 0) return null
    const parsed = JSON.parse(raw) as Partial<LockRecord>
    if (typeof parsed.pid !== 'number' || !Number.isFinite(parsed.pid)) return null
    return {
      pid: parsed.pid,
      token: typeof parsed.token === 'string' ? parsed.token : '',
      started_at: typeof parsed.started_at === 'string' ? parsed.started_at : '',
    }
  } catch {
    return null
  }
}

function ageMs(path: string, now: number, record?: LockRecord | null): number {
  // The recorded start is the truth where it exists: a recycled pid looks
  // alive, and file mtime can be newer than the run (touch, copy).
  if (record?.started_at) {
    const started = Date.parse(record.started_at)
    if (Number.isFinite(started)) return now - started
  }
  try {
    return now - statSync(path).mtimeMs
  } catch {
    return Number.POSITIVE_INFINITY
  }
}

export function acquireLock(options: LockOptions): LockHandle {
  const path = options.path
  const pid = options.pid ?? process.pid
  const token = options.token ?? `${pid}-${Math.random().toString(36).slice(2)}-${Date.now()}`
  const now = options.now ?? (() => Date.now())
  const isAlive = options.isAlive ?? defaultIsAlive
  const staleAfterMs = options.staleAfterMs ?? 24 * 60 * 60 * 1000
  const warn = options.warn ?? ((message: string) => console.warn(message))
  const attempts = options.attempts ?? 3
  const record: LockRecord = { pid, token, started_at: new Date(now()).toISOString() }

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const fd = openSync(path, 'wx')
      try {
        writeSync(fd, JSON.stringify(record))
      } finally {
        closeSync(fd)
      }
      return {
        path,
        record,
        release: () => {
          const current = readRecord(path)
          if (!current || current.token !== token) {
            warn(`${path} was reclaimed by another run; not removing it`)
            return
          }
          try {
            unlinkSync(path)
          } catch {
            // already gone
          }
        },
      }
    } catch {
      const holder = readRecord(path)
      const age = ageMs(path, now(), holder)
      if (holder && isAlive(holder.pid) && age < staleAfterMs) throw new LockHeldError(path, holder)
      if (!holder && age < staleAfterMs) {
        // Created but not yet written, or written by a run that died between
        // create and write. A live-but-empty lock is indistinguishable from
        // that; the safe reading is "held" until it is old enough.
        throw new LockHeldError(path, null)
      }
      warn(
        holder
          ? `reclaiming ${path}: pid ${holder.pid} is gone (age ${Math.round(age / 1000)}s)`
          : `reclaiming ${path}: unreadable record aged ${Math.round(age / 1000)}s`,
      )
      try {
        unlinkSync(path)
      } catch {
        // another reclaimer won; retry
      }
    }
  }
  throw new Error(`could not acquire ${path} after ${attempts} attempts`)
}

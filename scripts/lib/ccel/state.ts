/**
 * Resumability ledger.
 *
 * A full batch is hours of scraping. The ledger records which volumes completed
 * successfully, so a re-run resumes instead of starting over. It is written
 * atomically after each volume (temp file + rename). A malformed ledger is a hard
 * error rather than being silently discarded: clobbering it could cause hours of
 * duplicate work.
 *
 * Default location is `.ccel-import-state.json` in the working directory. It is
 * runtime state, not source; add it to .gitignore in your environment.
 */

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

import { ImportError } from './types'

export const STATE_VERSION = 1

export interface VolumeState {
  status: 'complete' | 'failed'
  attemptedAt: string
  completedAt?: string
  sourceEdition: string
  sourceUrl: string
  importKeys: string[]
  rowCount: number
  error?: string
}

export interface ImportState {
  version: typeof STATE_VERSION
  updatedAt: string
  volumes: Record<string, VolumeState>
}

export function emptyImportState(now: Date = new Date()): ImportState {
  return { version: STATE_VERSION, updatedAt: now.toISOString(), volumes: {} }
}

export function loadImportState(path: string, now: Date = new Date()): ImportState {
  if (!existsSync(path)) return emptyImportState(now)

  let parsed: unknown
  try {
    parsed = JSON.parse(readFileSync(path, 'utf8'))
  } catch (error) {
    throw new ImportError('invalid_state', `could not read import state at ${path}: ${(error as Error).message}`)
  }

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    (parsed as { version?: unknown }).version !== STATE_VERSION ||
    typeof (parsed as { volumes?: unknown }).volumes !== 'object'
  ) {
    throw new ImportError(
      'invalid_state',
      `import state at ${path} is not version ${STATE_VERSION}; move it aside or pass --reset-state`,
    )
  }

  return parsed as ImportState
}

export function saveImportState(path: string, state: ImportState): void {
  const directory = dirname(path)
  if (directory && directory !== '.') mkdirSync(directory, { recursive: true })

  const temporary = `${path}.tmp-${process.pid}`
  writeFileSync(temporary, `${JSON.stringify(state, null, 2)}\n`, 'utf8')
  renameSync(temporary, path)
}

export function isVolumeComplete(state: ImportState, volumeId: string, sourceEdition: string): boolean {
  const entry = state.volumes[volumeId]
  return Boolean(
    entry && entry.status === 'complete' && entry.sourceEdition === sourceEdition && entry.importKeys.length > 0,
  )
}

import type { WordStudyEntry } from '@/lib/word-study/entry'
import type { WordStudyWordInput } from '@/lib/word-study/identity'
import type { WordStudySort } from '@/lib/word-study/sort'

export interface WordStudyCounts {
  total: number
  favourites: number
  notes: number
}

export class WordStudyApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'WordStudyApiError'
    this.status = status
  }
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  try {
    return (await response.json()) as Record<string, unknown>
  } catch {
    return {}
  }
}

export async function fetchWordStudy(
  sort: WordStudySort,
): Promise<{ entries: WordStudyEntry[]; counts: WordStudyCounts }> {
  const response = await fetch(`/api/word-study?sort=${encodeURIComponent(sort)}`, {
    cache: 'no-store',
    credentials: 'same-origin',
  })
  const body = await readJson(response)
  if (!response.ok || body.success !== true) {
    throw new WordStudyApiError(
      typeof body.error === 'string' ? body.error : 'Could not load your word study.',
      response.status,
    )
  }
  return {
    entries: Array.isArray(body.entries) ? (body.entries as WordStudyEntry[]) : [],
    counts:
      body.counts && typeof body.counts === 'object'
        ? (body.counts as WordStudyCounts)
        : { total: 0, favourites: 0, notes: 0 },
  }
}

export async function fetchWordStudyEntry(wordKey: string): Promise<WordStudyEntry | null> {
  const response = await fetch(`/api/word-study?wordKey=${encodeURIComponent(wordKey)}`, {
    cache: 'no-store',
    credentials: 'same-origin',
  })
  // 404 is the honest "not saved yet" answer, not a failure.
  if (response.status === 404) return null
  const body = await readJson(response)
  if (!response.ok || body.success !== true) {
    throw new WordStudyApiError(
      typeof body.error === 'string' ? body.error : 'Could not read that saved word.',
      response.status,
    )
  }
  return (body.entry as WordStudyEntry) ?? null
}

export async function patchWordStudy(
  word: WordStudyWordInput,
  patch: { favourited?: boolean; note?: string | null },
  options: { keepalive?: boolean } = {},
): Promise<WordStudyEntry | null> {
  const response = await fetch('/api/word-study', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    keepalive: options.keepalive,
    body: JSON.stringify({ word, ...patch }),
  })
  const body = await readJson(response)
  if (!response.ok || body.success !== true) {
    throw new WordStudyApiError(
      typeof body.error === 'string' ? body.error : 'Could not save that word.',
      response.status,
    )
  }
  return (body.entry as WordStudyEntry | null) ?? null
}

export async function deleteWordStudy(wordKey: string): Promise<void> {
  const response = await fetch(`/api/word-study?wordKey=${encodeURIComponent(wordKey)}`, {
    method: 'DELETE',
    credentials: 'same-origin',
  })
  const body = await readJson(response)
  if (!response.ok || body.success !== true) {
    throw new WordStudyApiError(
      typeof body.error === 'string' ? body.error : 'Could not remove that word.',
      response.status,
    )
  }
}

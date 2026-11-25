/**
 * The bounded backfill must advance.
 *
 * `backfill-hebrew-morphemes --limit=N` used to select the first N rows with
 * `hebrew_word_id is null`. The write only creates child rows and never fills
 * that column, so the same N came back on every run and a fresh environment
 * could not be drained by repeating the command. The marker of "done" is a
 * child row, not the parent's link.
 *
 * These tests model the script's paging loop over a fake table, so the second
 * identical run is shown to select different ids; the last test pins that the
 * real request also asks the server to exclude covered rows (before LIMIT),
 * which is what keeps `--limit` counting unwritten occurrences.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import {
  occurrenceHasMorphemeRows,
  selectUncoveredOccurrences,
} from '@/scripts/lib/hebrew-morphemes'

interface Candidate {
  id: string
  hebrew_occurrence_morphemes?: { occurrence_id: string }[] | null
}

/**
 * A fake `hebrew_occurrences` page. Like PostgREST, a page carries each row's
 * child rows; the fake does not filter them out, so the selection helper is
 * what has to skip them.
 */
function fakeOccurrenceTable(ids: readonly string[]) {
  const children = new Map<string, { occurrence_id: string }[]>(ids.map((id) => [id, []]))
  return {
    page(limit: number, after: string | null): Candidate[] {
      return ids
        .filter((id) => after === null || id > after)
        .slice(0, limit)
        .map((id) => ({ id, hebrew_occurrence_morphemes: children.get(id) ?? [] }))
    },
    write(rows: readonly Candidate[]): void {
      for (const row of rows) {
        children.set(row.id, [...(children.get(row.id) ?? []), { occurrence_id: row.id }])
      }
    },
  }
}

/** The paging loop in `loadOccurrences`, with the same termination rules. */
function boundedRun(table: ReturnType<typeof fakeOccurrenceTable>, limit: number): Candidate[] {
  const rows: Candidate[] = []
  let after: string | null = null
  for (;;) {
    const want = Math.min(1000, limit - rows.length)
    if (want <= 0) break
    const page = table.page(want, after)
    if (page.length === 0) break
    rows.push(...selectUncoveredOccurrences(page))
    if (page.length < want) break
    after = page[page.length - 1].id
  }
  return rows
}

describe('morpheme backfill selection', () => {
  it('treats only a non-empty child list as written', () => {
    expect(occurrenceHasMorphemeRows({})).toBe(false)
    expect(occurrenceHasMorphemeRows({ hebrew_occurrence_morphemes: null })).toBe(false)
    expect(occurrenceHasMorphemeRows({ hebrew_occurrence_morphemes: [] })).toBe(false)
    expect(
      occurrenceHasMorphemeRows({ hebrew_occurrence_morphemes: [{ occurrence_id: 'x' }] }),
    ).toBe(true)
  })

  it('advances across identical bounded runs instead of re-selecting', () => {
    const table = fakeOccurrenceTable(['a', 'b', 'c', 'd', 'e', 'f'])

    const first = boundedRun(table, 2)
    expect(first.map((row) => row.id)).toEqual(['a', 'b'])
    table.write(first)

    // Same command, no cursor, no changed arguments: different rows.
    const second = boundedRun(table, 2)
    expect(second.map((row) => row.id)).toEqual(['c', 'd'])
    table.write(second)

    const third = boundedRun(table, 2)
    expect(third.map((row) => row.id)).toEqual(['e', 'f'])
    table.write(third)

    // Drained: the same bound now reports work remaining = zero.
    expect(boundedRun(table, 2)).toEqual([])
  })

  it('leaves the six known-unlinkable components behind without resolving them', () => {
    // A `no_lexicon_entry` child row is a written row: the component is a
    // documented data gap, not unfinished work. Any child excludes the parent,
    // regardless of its state.
    const table = fakeOccurrenceTable(['marker-1', 'ordinary'])
    table.write([{ id: 'marker-1' }])

    expect(boundedRun(table, 10).map((row) => row.id)).toEqual(['ordinary'])
  })

  it('asks the server to exclude covered occurrences before LIMIT', () => {
    const source = readFileSync(
      join(process.cwd(), 'scripts', 'backfill-hebrew-morphemes.ts'),
      'utf8',
    )
    // The embedded `is null` filter is the server-side half; it must sit on the
    // unlinked branch that also filters `hebrew_word_id`.
    expect(source).toContain(".is('hebrew_word_id', null).is('hebrew_occurrence_morphemes', null)")
    expect(source).toContain('selectUncoveredOccurrences')
    expect(source).toContain('hebrew_occurrence_morphemes(occurrence_id)')
  })
})

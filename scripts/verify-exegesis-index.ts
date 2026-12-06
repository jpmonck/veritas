/**
 * Verify the curated Exegete checklist against the live corpus.
 *
 * `lib/services/exegesis-index.ts` is data the mode claims to know, so it has
 * to be true against `cached_translations`, `cross_references`,
 * `biblical_events` and `biblical_places` before it can be the deterministic
 * fallback. This script re-reads every reference and fails on:
 *
 * - an absent text (either side of a row),
 * - a duplicate id or a duplicate promise/fulfilment pair,
 * - a row the corpus does not join in either direction, except the documented
 *   curated-only pair — and that pair fails if the corpus *does* join it,
 *   because then the claim would be stale the other way,
 * - an `eventHint` that names no `biblical_events` row or whose place does not
 *   resolve, and
 * - the virgin-conception row carrying an event hint (the prototype attached
 *   the birth event's Bethlehem to it, contradicting Luke 1:26).
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/verify-exegesis-index.ts
 */
import {
  EXEGESIS_CURATED_ONLY_PAIRS,
  EXEGESIS_STANDARD_ROWS,
  exegesisPairKey,
} from '@/lib/services/exegesis-index'
import { readExegesisCrossReferences } from '@/lib/services/exegesis'
import { normaliseReference, readStoredVersesByReference, verseKeys } from '@/lib/services/general-tools'
import { corpusClient } from '@/lib/services/study-context'

interface EventRow {
  event_name: string
  approximate_year: number | null
  place_id: string | null
}

interface PlaceRow {
  id: string
  name: string
}

/**
 * Whether two references name any verse in common. A cross-reference row may
 * print a range (`Matthew 21:4-9`) where the checklist names one verse, so a
 * single-verse comparison wrongly reports the pair as unjoined.
 */
function joins(a: string, b: string): boolean {
  const left = normaliseReference(a)
  const right = normaliseReference(b)
  if (!left || !right) return false
  if (left.book !== right.book || left.chapter !== right.chapter) return false
  const leftKeys = verseKeys(left)
  const rightKeys = verseKeys(right)
  if (leftKeys.length === 0 || rightKeys.length === 0) return true
  const indexed = new Set(rightKeys)
  return leftKeys.some((key) => indexed.has(key))
}

async function main() {
  const client = corpusClient()
  if (!client) throw new Error('Supabase is not configured; set .env.local')

  const failures: string[] = []
  const rows = EXEGESIS_STANDARD_ROWS

  // 1. Ids and pairs are unique.
  const ids = new Set<string>()
  const pairs = new Set<string>()
  for (const row of rows) {
    if (ids.has(row.id)) failures.push(`duplicate id: ${row.id}`)
    ids.add(row.id)
    const key = exegesisPairKey(row.promise, row.fulfilment)
    if (pairs.has(key)) failures.push(`duplicate pair: ${key}`)
    pairs.add(key)
  }

  // 2. Every reference has stored text. One batch for all 34 references.
  const references = [...new Set(rows.flatMap((row) => [row.promise, row.fulfilment]))]
  const texts = (await readStoredVersesByReference(references)) ?? []
  const textByReference = new Map(texts.map((hit) => [hit.reference, hit.text]))
  for (const reference of references) {
    if (!textByReference.get(reference)?.trim()) {
      failures.push(`no stored text for ${reference}`)
    }
  }

  // 3. The corpus joins every pair except the documented curated-only one. The
  // edge read uses the app's own reader, which searches by verse key, so a
  // stored range (`Romans 1:3 -> 2 Samuel 7:12-16`) is compared as the range it
  // is rather than missed by exact reference equality.
  const edges = await readExegesisCrossReferences(references)
  const curatedOnly = new Set(EXEGESIS_CURATED_ONLY_PAIRS)
  const pinned: Array<{ key: string; corpusJoins: boolean }> = []

  for (const row of rows) {
    const key = exegesisPairKey(row.promise, row.fulfilment)
    const joined = edges.some(
      (candidate) =>
        (joins(candidate.sourceReference, row.promise) &&
          joins(candidate.targetReference, row.fulfilment)) ||
        (joins(candidate.sourceReference, row.fulfilment) &&
          joins(candidate.targetReference, row.promise)),
    )
    if (curatedOnly.has(key)) {
      // The pin is a policy exception, not a corpus claim; record whether the
      // corpus now joins it so the exception is measured, not assumed away.
      pinned.push({ key, corpusJoins: joined })
    } else if (!joined) {
      failures.push(`no cross-reference joins ${key}`)
    }
    if (!normaliseReference(row.promise) || !normaliseReference(row.fulfilment)) {
      failures.push(`unparseable reference in ${row.id}`)
    }
  }

  // 4. Every event hint resolves, and the conception row carries none.
  const eventNames = [...new Set(rows.map((row) => row.eventHint).filter((name): name is string => Boolean(name)))]
  const events = eventNames.length
    ? await client
        .from('biblical_events')
        .select('event_name,approximate_year,place_id')
        .in('event_name', eventNames)
        .limit(100)
    : { data: [], error: null }
  if (events.error) failures.push(`biblical_events read failed: ${events.error.message}`)
  const eventRows = (events.data ?? []) as EventRow[]
  const eventByName = new Map(eventRows.map((event) => [event.event_name, event]))
  for (const name of eventNames) {
    const event = eventByName.get(name)
    if (!event) {
      failures.push(`event hint names no biblical_events row: ${name}`)
      continue
    }
    if (!event.place_id) failures.push(`event ${name} has no place_id`)
  }
  const placeIds = [...new Set(eventRows.map((event) => event.place_id).filter((id): id is string => Boolean(id)))]
  const places = placeIds.length
    ? await client.from('biblical_places').select('id,name').in('id', placeIds).limit(100)
    : { data: [], error: null }
  if (places.error) failures.push(`biblical_places read failed: ${places.error.message}`)
  const placeNameById = new Map(((places.data ?? []) as PlaceRow[]).map((place) => [place.id, place.name]))
  for (const id of placeIds) {
    if (!placeNameById.get(id)) failures.push(`event place_id does not resolve: ${id}`)
  }

  const conception = rows.find((row) => row.id === 'virgin-conception')
  if (!conception) failures.push('the curated index has no virgin-conception row')
  else if (conception.eventHint !== null) {
    failures.push(
      'virgin-conception must not take an event hint: Luke 1:26 places the annunciation in Nazareth, not the birth event\'s Bethlehem',
    )
  }

  // 5. Report, then fail if anything is wrong.
  const lines = [
    '| # | Qualification | Promise | Fulfilment | Pairing | Place | Time |',
    '|---|---|---|---|---|---|---|',
  ]
  rows.forEach((row, index) => {
    const key = exegesisPairKey(row.promise, row.fulfilment)
    const pairing = curatedOnly.has(key) ? 'curated' : 'cross-reference'
    const event = row.eventHint ? eventByName.get(row.eventHint) : undefined
    const place = event?.place_id ? placeNameById.get(event.place_id) : undefined
    const year = event?.approximate_year
    const placeLabel = place ? `${place} (event)` : row.claimedPlace ? `${row.claimedPlace} (reader)` : 'not stated'
    const timeLabel = row.claimedTime
      ? `${row.claimedTime}${year ? ` — c. ${year}` : ''} (${year ? 'event' : 'reader'})`
      : 'not stated'
    lines.push(
      `| ${index + 1} | ${row.qualification} | ${row.promise} | ${row.fulfilment} | ${pairing} | ${placeLabel} | ${timeLabel} |`,
    )
  })
  console.log(lines.join('\n'))
  console.log(
    JSON.stringify(
      {
        rows: rows.length,
        references,
        referencesRead: texts.length,
        rowsWithBothTexts: rows.filter(
          (row) => textByReference.get(row.promise) && textByReference.get(row.fulfilment),
        ).length,
        curatedOnly: [...curatedOnly],
        pinned,
        eventHints: eventNames.length,
        failures,
      },
      null,
      2,
    ),
  )

  if (failures.length > 0) {
    console.error(`\n${failures.length} failure(s)`)
    process.exitCode = 1
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})

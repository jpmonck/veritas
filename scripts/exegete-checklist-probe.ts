/**
 * Exegete checklist probe: can the corpus source a table whose every row
 * carries a reference and the text actually read?
 *
 * This is a research probe for `docs/research/2026-12-06-exegete-mode.md`, not
 * product code. It reads the live corpus through the app's own readers:
 *
 * 1. a curated list of messianic categories, each with an Old Testament
 *    promise and a New Testament fulfilment reference;
 * 2. one batched `readStoredVersesByReference` call for every reference;
 * 3. one `cross_references` read for the promises, forward and reverse;
 * 4. one `biblical_events` + `biblical_places` read for the event-backed rows;
 * 5. a table whose text cells are the exact retrieved strings.
 *
 * It exits non-zero when a row lacks either text, so it can gate the curated
 * index the way `scripts/verify-pastoral-index.ts` gates the pastoral one.
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/exegete-checklist-probe.ts
 */
import { normaliseReference, readStoredVersesByReference, verseKeys } from '@/lib/services/general-tools'
import { corpusClient } from '@/lib/services/study-context'

interface ChecklistRow {
  category: string
  promise: string
  fulfil: string
  /** The place a later reader assigns. Not a corpus field. */
  claimedPlace: string
  /** The time a later reader assigns. Not a corpus field. */
  claimedTime: string
  /** A `biblical_events.event_name` this row may take its place and year from. */
  eventHint: string | null
}

const CHECKLIST: ChecklistRow[] = [
  { category: 'Seed of the woman', promise: 'Genesis 3:15', fulfil: 'Galatians 4:4', claimedPlace: '—', claimedTime: '—', eventHint: null },
  { category: 'Seed of Abraham', promise: 'Genesis 22:18', fulfil: 'Galatians 3:16', claimedPlace: '—', claimedTime: '—', eventHint: null },
  { category: 'Tribe of Judah', promise: 'Genesis 49:10', fulfil: 'Hebrews 7:14', claimedPlace: '—', claimedTime: '—', eventHint: null },
  { category: 'Son of David', promise: '2 Samuel 7:12', fulfil: 'Romans 1:3', claimedPlace: '—', claimedTime: '—', eventHint: null },
  { category: 'Born in Bethlehem', promise: 'Micah 5:2', fulfil: 'Matthew 2:6', claimedPlace: 'Bethlehem', claimedTime: 'at his birth', eventHint: 'The birth of Jesus' },
  { category: 'Virgin conception', promise: 'Isaiah 7:14', fulfil: 'Matthew 1:23', claimedPlace: 'Nazareth', claimedTime: 'at his conception', eventHint: null },
  { category: 'Prophet like Moses', promise: 'Deuteronomy 18:15', fulfil: 'Acts 3:22', claimedPlace: '—', claimedTime: '—', eventHint: null },
  { category: 'Anointed by the Spirit', promise: 'Isaiah 61:1', fulfil: 'Luke 4:18', claimedPlace: 'Nazareth', claimedTime: 'the synagogue reading', eventHint: null },
  { category: 'Galilean light', promise: 'Isaiah 9:1', fulfil: 'Matthew 4:15', claimedPlace: 'Galilee', claimedTime: 'the start of his ministry', eventHint: null },
  { category: 'Suffering servant', promise: 'Isaiah 53:5', fulfil: '1 Peter 2:24', claimedPlace: 'Jerusalem', claimedTime: 'the crucifixion', eventHint: 'Crucifixion' },
  { category: 'Pierced', promise: 'Zechariah 12:10', fulfil: 'John 19:37', claimedPlace: 'Jerusalem', claimedTime: 'the crucifixion', eventHint: 'Crucifixion' },
  { category: 'Betrayed for thirty pieces', promise: 'Zechariah 11:12', fulfil: 'Matthew 26:15', claimedPlace: 'Jerusalem', claimedTime: 'the passion', eventHint: null },
  { category: 'No broken bones', promise: 'Psalms 34:20', fulfil: 'John 19:36', claimedPlace: 'Jerusalem', claimedTime: 'the crucifixion', eventHint: 'Crucifixion' },
  { category: 'Resurrection', promise: 'Psalms 16:10', fulfil: 'Acts 2:31', claimedPlace: 'Jerusalem', claimedTime: 'the third day', eventHint: 'Resurrection' },
  { category: 'Entry on a donkey', promise: 'Zechariah 9:9', fulfil: 'Matthew 21:5', claimedPlace: 'Jerusalem', claimedTime: 'the passion week', eventHint: null },
  { category: 'New covenant', promise: 'Jeremiah 31:31', fulfil: 'Luke 22:20', claimedPlace: 'Jerusalem', claimedTime: 'the last supper', eventHint: null },
  { category: 'Light to the Gentiles', promise: 'Isaiah 49:6', fulfil: 'Acts 13:47', claimedPlace: '—', claimedTime: '—', eventHint: null },
]

/** Same book and chapter; same verse when both sides name one. */
function sameReference(a: string, b: string): boolean {
  const left = normaliseReference(a)
  const right = normaliseReference(b)
  if (!left || !right) return false
  if (left.book !== right.book || left.chapter !== right.chapter) return false
  if (left.verse !== null && right.verse !== null) return left.verse === right.verse
  return true
}

/**
 * Whether two references name any verse in common. A cross-reference row may
 * print a range (`1 Peter 2:24-25`) where the checklist names one verse, so a
 * single-verse comparison reported those rows as unjoined. `verseKeys` expands
 * the range the same way the verifier's evidence index does.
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

interface EventRow {
  event_name: string
  approximate_year: number | null
  place_id: string | null
}

interface PlaceRow {
  id: string
  name: string
}

interface ProbeRow extends ChecklistRow {
  promiseText: string | null
  fulfilText: string | null
  linked: boolean
  /** Which way a real `cross_references` row joins this row's own pair. */
  linkDirection: 'forward' | 'reverse' | 'none'
  linkStrength: string | null
  place: string
  placeProvenance: 'event' | 'reader' | 'none'
  time: string
  timeProvenance: 'event' | 'reader' | 'none'
  confidence: 'text-verified' | 'incomplete'
}

async function main() {
  const client = corpusClient()
  if (!client) throw new Error('Supabase is not configured; set .env.local')

  const allReferences = [...new Set(CHECKLIST.flatMap((row) => [row.promise, row.fulfil]))]
  const texts = await readStoredVersesByReference(allReferences)
  const textByReference = new Map((texts ?? []).map((hit) => [hit.reference, hit.text]))

  const promises = [...new Set(CHECKLIST.map((row) => row.promise))]
  const forward = await client
    .from('cross_references')
    .select('source_reference,target_reference,strength')
    .in('source_reference', promises)
    .limit(1000)
  const backward = await client
    .from('cross_references')
    .select('source_reference,target_reference,strength')
    .in('target_reference', promises)
    .limit(1000)
  const forwardRows = (forward.data ?? []) as Array<Record<string, unknown>>
  const backwardRows = (backward.data ?? []) as Array<Record<string, unknown>>

  const eventNames = [...new Set(CHECKLIST.map((row) => row.eventHint).filter((name): name is string => Boolean(name)))]
  const events = eventNames.length
    ? await client
        .from('biblical_events')
        .select('event_name,approximate_year,place_id')
        .in('event_name', eventNames)
        .limit(20)
    : { data: [] }
  const eventRows = (events.data ?? []) as EventRow[]
  const placeIds = [...new Set(eventRows.map((event) => event.place_id).filter((id): id is string => Boolean(id)))]
  const places = placeIds.length
    ? await client.from('biblical_places').select('id,name').in('id', placeIds).limit(20)
    : { data: [] }
  const placeNameById = new Map(
    ((places.data ?? []) as PlaceRow[]).map((place) => [place.id, place.name]),
  )
  const eventByName = new Map(eventRows.map((event) => [event.event_name, event]))

  const rows: ProbeRow[] = CHECKLIST.map((row) => {
    const promiseText = textByReference.get(row.promise) ?? null
    const fulfilText = textByReference.get(row.fulfil) ?? null
    // The corpus must join *this row's* promise to *this row's* fulfilment. An
    // earlier version matched the fulfilment against every promise in the
    // batch, which reported 17/17 linked while only 9 pairs are joined in the
    // forward direction and 4 in reverse; the remaining 4 have no row at all.
    const forwardLink = forwardRows.find(
      (candidate) =>
        joins(String(candidate.source_reference), row.promise) &&
        joins(String(candidate.target_reference), row.fulfil),
    )
    const reverseLink = backwardRows.find(
      (candidate) =>
        joins(String(candidate.source_reference), row.fulfil) &&
        joins(String(candidate.target_reference), row.promise),
    )
    const link = forwardLink ?? reverseLink
    const event = row.eventHint ? eventByName.get(row.eventHint) : undefined
    const eventPlace = event?.place_id ? placeNameById.get(event.place_id) : undefined
    const eventYear =
      event?.approximate_year === null || event?.approximate_year === undefined
        ? null
        : `c. ${event.approximate_year}`
    const place = eventPlace ?? row.claimedPlace
    const placeProvenance: ProbeRow['placeProvenance'] = eventPlace
      ? 'event'
      : row.claimedPlace === '—'
        ? 'none'
        : 'reader'
    const time = eventYear ? `${row.claimedTime} — ${eventYear}` : row.claimedTime
    const timeProvenance: ProbeRow['timeProvenance'] = eventYear
      ? 'event'
      : row.claimedTime === '—'
        ? 'none'
        : 'reader'
    return {
      ...row,
      promiseText,
      fulfilText,
      linked: Boolean(link),
      linkDirection: forwardLink ? 'forward' : reverseLink ? 'reverse' : 'none',
      linkStrength: link ? String(link.strength) : null,
      place,
      placeProvenance,
      time,
      timeProvenance,
      confidence: promiseText && fulfilText ? 'text-verified' : 'incomplete',
    }
  })

  const summary = {
    rows: rows.length,
    referencesRequested: allReferences.length,
    referencesRead: texts?.length ?? 0,
    rowsWithBothTexts: rows.filter((row) => row.promiseText && row.fulfilText).length,
    rowsLinked: rows.filter((row) => row.linked).length,
    rowsLinkedForward: rows.filter((row) => row.linkDirection === 'forward').length,
    rowsLinkedReverse: rows.filter((row) => row.linkDirection === 'reverse').length,
    rowsUnlinked: rows.filter((row) => row.linkDirection === 'none').length,
    placeFromEvent: rows.filter((row) => row.placeProvenance === 'event').length,
    placeReaderAssigned: rows.filter((row) => row.placeProvenance === 'reader').length,
    placeNotStated: rows.filter((row) => row.placeProvenance === 'none').length,
    timeFromEvent: rows.filter((row) => row.timeProvenance === 'event').length,
    timeReaderAssigned: rows.filter((row) => row.timeProvenance === 'reader').length,
    timeNotStated: rows.filter((row) => row.timeProvenance === 'none').length,
  }

  const lines = [
    '| # | Qualification | Promise | Text read | Fulfilment | Text read | Place | Time | Confidence |',
    '|---|---|---|---|---|---|---|---|---|',
  ]
  rows.forEach((row, index) => {
    const clean = (value: string | null) => (value ?? '').replace(/\|/g, '\\|')
    lines.push(
      `| ${index + 1} | ${row.category} | ${row.promise} | ${clean(row.promiseText)} | ${row.fulfil} | ${clean(row.fulfilText)} | ${row.place} (${row.placeProvenance}) | ${row.time} (${row.timeProvenance}) | ${row.confidence} |`,
    )
  })

  console.log(JSON.stringify({ summary, rows }, null, 2))
  console.log('\n' + lines.join('\n'))

  const incomplete = rows.filter((row) => row.confidence === 'incomplete')
  if (incomplete.length > 0) {
    console.error(
      `\n${incomplete.length} row(s) lack a text: ${incomplete.map((row) => `${row.promise}/${row.fulfil}`).join(', ')}`,
    )
    process.exitCode = 1
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})

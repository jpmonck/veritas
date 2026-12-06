/**
 * The curated standard checklist for the Exegete evidence table.
 *
 * Why this exists. The corpus holds the verses and most of the pairings, but it
 * does not encode prophecy → fulfilment: `cross_references` has 341,062 rows and
 * exactly six `fulfillment` rows, none of which is a prediction. A checklist of
 * messianic qualifications is therefore a **scholarly construction** from the
 * corpus's own thematic leads, not a query over a prophecy table, and the table
 * must say so. This module is the measured construction: seventeen categories,
 * each with an Old Testament promise and the New Testament text that takes it
 * up, plus the place and time a later reader assigns and — where the corpus can
 * actually supply one — the `biblical_events` row the place and year come from.
 *
 * This is not the model's script. The Exegete turn proposes its own categories
 * and references from the reader's question; the server canonicalises, reads
 * and renders them. This index is the deterministic fallback when a proposal
 * fails or returns nothing usable, and it is the source of the reader-language
 * place/time labels for the categories it shares with a proposal. Because it is
 * data the mode claims to know, `scripts/verify-exegesis-index.ts` re-reads
 * every reference and fails on an absent text, a duplicate, or a pairing the
 * corpus does not join (with the one documented curated-only exception).
 *
 * The `claimedPlace` and `claimedTime` fields are a **reader's** identification,
 * not a corpus field. They are rendered with `provenance: 'reader'` and never
 * as the words of the verse. `eventHint`, by contrast, names a real
 * `biblical_events.event_name`; the server reads that row and its
 * `biblical_places` place, and the provenance becomes `'event'`. A row with a
 * `null` hint must **not** take a nearby event: the prototype attached the
 * birth event's Bethlehem to the virgin-conception row, contradicting Luke 1:26
 * (Nazareth). A place belongs to an event, never to a claim.
 */

export interface ExegesisChecklistRow {
  /** Stable id, used by the tests and by the fallback ordering. */
  id: string
  /** The qualification heading. A heading, not a claim. */
  qualification: string
  /** The Old Testament reference, exactly as `cached_translations` spells it. */
  promise: string
  /** The New Testament reference that takes it up. */
  fulfilment: string
  /** A later reader's identification of the place; `null` means none is given. */
  claimedPlace: string | null
  /** A later reader's identification of the time; `null` means none is given. */
  claimedTime: string | null
  /** A `biblical_events.event_name` when the corpus can supply a place and year. */
  eventHint: string | null
}

export const EXEGESIS_STANDARD_ROWS: readonly ExegesisChecklistRow[] = [
  {
    id: 'seed-of-the-woman',
    qualification: 'Seed of the woman',
    promise: 'Genesis 3:15',
    fulfilment: 'Galatians 4:4',
    claimedPlace: null,
    claimedTime: null,
    eventHint: null,
  },
  {
    id: 'seed-of-abraham',
    qualification: 'Seed of Abraham',
    promise: 'Genesis 22:18',
    fulfilment: 'Galatians 3:16',
    claimedPlace: null,
    claimedTime: null,
    eventHint: null,
  },
  {
    id: 'tribe-of-judah',
    qualification: 'Tribe of Judah',
    promise: 'Genesis 49:10',
    fulfilment: 'Hebrews 7:14',
    claimedPlace: null,
    claimedTime: null,
    eventHint: null,
  },
  {
    id: 'son-of-david',
    qualification: 'Son of David',
    promise: '2 Samuel 7:12',
    fulfilment: 'Romans 1:3',
    claimedPlace: null,
    claimedTime: null,
    // No `cross_references` row joins this pair in either direction. It is the
    // documented `curated` arrangement, not a corpus link.
    eventHint: null,
  },
  {
    id: 'born-in-bethlehem',
    qualification: 'Born in Bethlehem',
    promise: 'Micah 5:2',
    fulfilment: 'Matthew 2:6',
    claimedPlace: 'Bethlehem',
    claimedTime: 'at his birth',
    eventHint: 'The birth of Jesus',
  },
  {
    id: 'virgin-conception',
    qualification: 'Virgin conception',
    promise: 'Isaiah 7:14',
    fulfilment: 'Matthew 1:23',
    claimedPlace: 'Nazareth',
    claimedTime: 'at his conception',
    // Deliberately null. The birth event's Bethlehem is not this row's place:
    // Luke 1:26 has the annunciation in Nazareth. Pinned by a regression test.
    eventHint: null,
  },
  {
    id: 'prophet-like-moses',
    qualification: 'Prophet like Moses',
    promise: 'Deuteronomy 18:15',
    fulfilment: 'Acts 3:22',
    claimedPlace: null,
    claimedTime: null,
    eventHint: null,
  },
  {
    id: 'anointed-by-the-spirit',
    qualification: 'Anointed by the Spirit',
    promise: 'Isaiah 61:1',
    fulfilment: 'Luke 4:18',
    claimedPlace: 'Nazareth',
    claimedTime: 'the synagogue reading',
    eventHint: null,
  },
  {
    id: 'galilean-light',
    qualification: 'Galilean light',
    promise: 'Isaiah 9:1',
    fulfilment: 'Matthew 4:15',
    claimedPlace: 'Galilee',
    claimedTime: 'the start of his ministry',
    eventHint: null,
  },
  {
    id: 'suffering-servant',
    qualification: 'Suffering servant',
    promise: 'Isaiah 53:5',
    fulfilment: '1 Peter 2:24',
    claimedPlace: 'Jerusalem',
    claimedTime: 'the crucifixion',
    eventHint: 'Crucifixion',
  },
  {
    id: 'pierced',
    qualification: 'Pierced',
    promise: 'Zechariah 12:10',
    fulfilment: 'John 19:37',
    claimedPlace: 'Jerusalem',
    claimedTime: 'the crucifixion',
    eventHint: 'Crucifixion',
  },
  {
    id: 'betrayed-for-thirty-pieces',
    qualification: 'Betrayed for thirty pieces',
    promise: 'Zechariah 11:12',
    fulfilment: 'Matthew 26:15',
    claimedPlace: 'Jerusalem',
    claimedTime: 'the passion',
    eventHint: null,
  },
  {
    id: 'no-broken-bones',
    qualification: 'No broken bones',
    promise: 'Psalms 34:20',
    fulfilment: 'John 19:36',
    claimedPlace: 'Jerusalem',
    claimedTime: 'the crucifixion',
    eventHint: 'Crucifixion',
  },
  {
    id: 'resurrection',
    qualification: 'Resurrection',
    promise: 'Psalms 16:10',
    fulfilment: 'Acts 2:31',
    claimedPlace: 'Jerusalem',
    claimedTime: 'the third day',
    eventHint: 'Resurrection',
  },
  {
    id: 'entry-on-a-donkey',
    qualification: 'Entry on a donkey',
    promise: 'Zechariah 9:9',
    fulfilment: 'Matthew 21:5',
    claimedPlace: 'Jerusalem',
    claimedTime: 'the passion week',
    eventHint: null,
  },
  {
    id: 'new-covenant',
    qualification: 'New covenant',
    promise: 'Jeremiah 31:31',
    fulfilment: 'Luke 22:20',
    claimedPlace: 'Jerusalem',
    claimedTime: 'the last supper',
    eventHint: null,
  },
  {
    id: 'light-to-the-gentiles',
    qualification: 'Light to the Gentiles',
    promise: 'Isaiah 49:6',
    fulfilment: 'Acts 13:47',
    claimedPlace: null,
    claimedTime: null,
    eventHint: null,
  },
]

/**
 * Pairs the curated index is allowed to call `curated` because no
 * `cross_references` row joins them. The verifier script treats every other
 * row as a corpus failure, and this row as a failure if an edge ever appears
 * (because then the claim would be stale in the other direction).
 */
export const EXEGESIS_CURATED_ONLY_PAIRS: readonly string[] = [
  '2 Samuel 7:12|Romans 1:3',
]

/** A stable key for a promise/fulfilment pair, used by the tests and the script. */
export function exegesisPairKey(promise: string, fulfilment: string): string {
  return `${promise}|${fulfilment}`
}

/** The curated row for a canonical pair, when the index carries it. */
export function curatedRowFor(
  promise: string | null,
  fulfilment: string | null,
): ExegesisChecklistRow | null {
  if (!promise || !fulfilment) return null
  return (
    EXEGESIS_STANDARD_ROWS.find(
      (row) => row.promise === promise && row.fulfilment === fulfilment,
    ) ?? null
  )
}

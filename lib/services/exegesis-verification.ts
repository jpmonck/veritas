/**
 * The structural check on an Exegete evidence table.
 *
 * The general-mode verifier (`verifyGeneralAnswer`) extracts references and
 * quotations from prose and examines at most 24 and 16 of them. That is the
 * right shape for a paragraph and the wrong shape for a table: the design
 * research measured a 17-row table going through it as `status: 'verified'`
 * while ten references and thirty-two quotations were never examined. The fix
 * is not a larger cap — it is that the table is **not prose**.
 *
 * This module checks the table the way the table is built, one row at a time,
 * with no cap:
 *
 * - each reference must normalise to the canon and be present in the turn's read
 *   record; a row that is absent is dropped and reported, never rendered;
 * - each text cell must equal the retrieved text for its reference after the
 *   same `normaliseProse` fold the quotation checker uses (exact, not fuzzy);
 * - `pairing` and `linkStrength` are **recomputed** from the `cross_references`
 *   rows, never trusted from a caller: `quotation` when the fulfilment text
 *   contains the promise text, `cross-reference` when an edge actually joins the
 *   row's own pair, `curated` otherwise;
 * - place/time provenance is recomputed per cell: an `event` cell must resolve
 *   to a `biblical_events` row, a `reader` cell keeps its label, and a `none`
 *   cell renders "not stated in the text". A row whose curated identity does
 *   not carry an event may not borrow a nearby one — the conception → Bethlehem
 *   error is the regression this exists to catch.
 *
 * A corrected pairing or provenance is returned, not thrown away; the caller
 * renders the verified rows. The function never rewrites a sentence because the
 * table has no sentences: every cell is a retrieved string.
 */
import {
  EXEGESIS_CURATED_ONLY_PAIRS,
  EXEGESIS_STANDARD_ROWS,
  curatedRowFor,
  type ExegesisChecklistRow,
} from '@/lib/services/exegesis-index'
import { normaliseReference, verseKeys } from '@/lib/services/general-tools'
import type { NormalisedReference } from '@/lib/services/general-tools'
import { normaliseProse } from '@/lib/services/general-verification'

export type ExegesisDepth = 'standard' | 'deep'
export type ExegesisPairing = 'quotation' | 'cross-reference' | 'curated'
export type ExegesisLinkStrength = 'strong' | 'moderate' | 'weak' | null
export type ExegesisProvenance = 'event' | 'reader' | 'none'
export type ExegesisConfidence = 'verified' | 'linked' | 'assembled' | 'incomplete'

export interface ExegesisCell {
  /** Canonical reference, e.g. `Micah 5:2` or `Matthew 2:1-6`. */
  reference: string
  /** The exact retrieved text. Never model-written. */
  text: string
  /** The edition that actually served the text. */
  source: string
  /** Per-verse edition, when the cell spans verses and the edition re-read ran. */
  verseVersions?: Array<{ reference: string; version: string; fallback: boolean }>
  /** Verses shown in the AIV because the chosen edition could not serve them. */
  aivFallbackVerses?: string[]
  /** True when the cell is not one edition. */
  mixedVersion?: true
}

export interface ExegesisPlaceTime {
  value: string | null
  provenance: ExegesisProvenance
}

export interface ExegesisRow {
  qualification: string
  promise: ExegesisCell | null
  fulfilment: ExegesisCell | null
  pairing: ExegesisPairing
  linkStrength: ExegesisLinkStrength
  place: ExegesisPlaceTime
  time: ExegesisPlaceTime
  confidence: ExegesisConfidence
  /**
   * The `biblical_events.event_name` whose place and year the cells use, when a
   * cell has `provenance: 'event'`. `null` otherwise.
   */
  event: string | null
}

export type ExegesisDropReason =
  | 'invalid-reference'
  | 'unread-reference'
  | 'missing-text'
  | 'evidence-budget'

export interface ExegesisDropped {
  qualification: string
  reference: string | null
  reason: ExegesisDropReason
}

export type ExegesisRepairReason = 'recomputed' | 'event-not-allowed' | 'event-unresolved'

export interface ExegesisRepair {
  qualification: string
  field: 'pairing' | 'linkStrength' | 'place' | 'time'
  from: string | null
  to: string | null
  reason: ExegesisRepairReason
}

export interface ExegesisTableVerificationSummary {
  status: 'verified' | 'partial'
  checked: {
    rows: number
    references: number
    texts: number
    pairings: number
  }
  dropped: ExegesisDropped[]
  repaired: ExegesisRepair[]
}

export interface ExegesisTable {
  depth: ExegesisDepth
  rows: ExegesisRow[]
  dropped: ExegesisDropped[]
  repaired: ExegesisRepair[]
  verification: ExegesisTableVerificationSummary
}

/** One reference's read record, keyed by canonical reference. */
export interface ExegesisTextEvidence {
  text: string
  source: string
  /** The canonical verse keys the text was assembled from, in order. */
  keys: string[]
}

/** One `cross_references` row, as returned by the read. */
export interface ExegesisCrossReferenceEdge {
  sourceReference: string
  targetReference: string
  strength: string | null
  verified: boolean
  source: string | null
}

/** One `biblical_events` row plus its resolved place name. */
export interface ExegesisEventEvidence {
  eventName: string
  placeName: string | null
  approximateYear: number | null
}

/**
 * Everything a table may cite. The builder populates it from the batched reads;
 * the verifier trusts nothing outside it.
 */
export interface ExegesisEvidence {
  texts: Record<string, ExegesisTextEvidence>
  crossReferences: readonly ExegesisCrossReferenceEdge[]
  events: Record<string, ExegesisEventEvidence>
}

/** Whether two canonical references name any verse in common. */
export function referencesJoin(
  left: NormalisedReference,
  right: NormalisedReference,
): boolean {
  if (left.book !== right.book || left.chapter !== right.chapter) return false
  const leftKeys = verseKeys(left)
  const rightKeys = verseKeys(right)
  // A chapter reference has no verse list; sharing book and chapter is enough.
  if (leftKeys.length === 0 || rightKeys.length === 0) return true
  const indexed = new Set(rightKeys)
  return leftKeys.some((key) => indexed.has(key))
}

/** The curated row whose own pair this row is, compared through `verseKeys`. */
function curatedRowForReferences(
  promise: NormalisedReference | null,
  fulfilment: NormalisedReference | null,
): ExegesisChecklistRow | null {
  if (!promise || !fulfilment) return null
  // Exact canonical spelling is the common case; the join check catches a
  // curated single verse against a proposed range that contains it.
  const exact = curatedRowFor(promise.reference, fulfilment.reference)
  if (exact) return exact
  for (const row of EXEGESIS_STANDARD_ROWS) {
    const curatedPromise = normaliseReference(row.promise)
    const curatedFulfilment = normaliseReference(row.fulfilment)
    if (
      curatedPromise &&
      curatedFulfilment &&
      referencesJoin(promise, curatedPromise) &&
      referencesJoin(fulfilment, curatedFulfilment)
    ) {
      return row
    }
  }
  return null
}

/**
 * Recompute the join from the corpus edges. `quotation` is a textual claim and
 * outranks a dataset edge; `curated` is the honest label for an arrangement
 * only the checklist makes.
 */
export function computePairing(
  promise: ExegesisCell | null,
  fulfilment: ExegesisCell | null,
  edges: readonly ExegesisCrossReferenceEdge[],
): { pairing: ExegesisPairing; linkStrength: ExegesisLinkStrength } {
  if (promise && fulfilment) {
    const promiseText = normaliseProse(promise.text)
    const fulfilmentText = normaliseProse(fulfilment.text)
    // 12 folded characters keeps a one-word coincidence from becoming a
    // quotation claim; the quotation verifier uses the same floor.
    if (promiseText.length >= 12 && fulfilmentText.includes(promiseText)) {
      return { pairing: 'quotation', linkStrength: null }
    }

    const parsedPromise = normaliseReference(promise.reference)
    const parsedFulfilment = normaliseReference(fulfilment.reference)
    if (parsedPromise && parsedFulfilment) {
      // One documented pin: `2 Samuel 7:12 -> Romans 1:3` is the checklist's
      // arrangement and is reported `curated` even though `cross_references`
      // carries `Romans 1:3 -> 2 Samuel 7:12-16` (thematic, weak, OpenBible).
      // That row was missed by an exact-reference check; the range does contain
      // the verse. The pin is deliberate (`EXEGESIS_CURATED_ONLY_PAIRS`) and is
      // the one exception to computing the label from the corpus.
      const pinned = EXEGESIS_CURATED_ONLY_PAIRS.some((key) => {
        const [pinnedPromise, pinnedFulfilment] = key.split('|')
        return (
          normaliseReference(pinnedPromise ?? '')?.reference === parsedPromise.reference &&
          normaliseReference(pinnedFulfilment ?? '')?.reference === parsedFulfilment.reference
        )
      })
      if (pinned) return { pairing: 'curated', linkStrength: null }

      for (const edge of edges) {
        const source = normaliseReference(edge.sourceReference)
        const target = normaliseReference(edge.targetReference)
        if (!source || !target) continue
        const forward =
          referencesJoin(source, parsedPromise) && referencesJoin(target, parsedFulfilment)
        const reverse =
          referencesJoin(source, parsedFulfilment) && referencesJoin(target, parsedPromise)
        if (forward || reverse) {
          return { pairing: 'cross-reference', linkStrength: strengthOf(edge.strength) }
        }
      }
    }
  }
  return { pairing: 'curated', linkStrength: null }
}

function strengthOf(value: string | null): ExegesisLinkStrength {
  return value === 'strong' || value === 'moderate' || value === 'weak' ? value : null
}

interface TextLookup {
  status: 'ok' | 'unread' | 'empty'
  text?: string
  source?: string
}

/**
 * The retrieved text for a canonical reference. The builder stores one entry
 * per canonical reference; a partial builder that stored only verse keys is
 * still readable when every key is present, but a missing key is `unread`, not
 * a shorter text.
 */
function textForReference(evidence: ExegesisEvidence, reference: string): TextLookup {
  const parsed = normaliseReference(reference)
  if (!parsed) return { status: 'unread' }
  const exact = evidence.texts[parsed.reference]
  if (exact) {
    return exact.text.trim()
      ? { status: 'ok', text: exact.text, source: exact.source }
      : { status: 'empty' }
  }

  const keys = verseKeys(parsed)
  if (keys.length === 0) {
    const chapter = evidence.texts[`${parsed.book} ${parsed.chapter}`]
    return chapter && chapter.text.trim()
      ? { status: 'ok', text: chapter.text, source: chapter.source }
      : { status: 'unread' }
  }

  const parts = keys.map((key) => evidence.texts[key])
  if (parts.every((part) => part !== undefined)) {
    const text = parts.map((part) => part!.text).join(' ')
    if (!text.trim()) return { status: 'empty' }
    return { status: 'ok', text, source: parts[0]!.source }
  }
  return { status: 'unread' }
}

interface PlaceTimeOutcome {
  place: ExegesisPlaceTime
  time: ExegesisPlaceTime
  event: string | null
  notAllowed: boolean
  unresolved: boolean
}

/**
 * Resolve one row's place and time from the corpus, never from a free string.
 *
 * A curated row's identity decides which event (if any) it may use. On a row
 * with `eventHint: null` — the virgin conception is the measured case — a
 * proposed birth event is refused even though it exists, because the event
 * belongs to a different claim. The row keeps its reader identification.
 */
export function resolvePlaceTime(params: {
  promise: NormalisedReference | null
  fulfilment: NormalisedReference | null
  proposedEvent: string | null
  evidence: ExegesisEvidence
}): PlaceTimeOutcome {
  const curated = curatedRowForReferences(params.promise, params.fulfilment)
  let allowedEvent = params.proposedEvent
  let notAllowed = false
  if (curated) {
    allowedEvent = curated.eventHint
    if (params.proposedEvent && params.proposedEvent !== curated.eventHint) notAllowed = true
  }

  const event = allowedEvent ? params.evidence.events[allowedEvent] ?? null : null
  const unresolved = Boolean(allowedEvent) && !event

  if (event) {
    return {
      place: event.placeName
        ? { value: event.placeName, provenance: 'event' }
        : { value: null, provenance: 'none' },
      time:
        event.approximateYear !== null
          ? { value: `c. ${event.approximateYear}`, provenance: 'event' }
          : { value: null, provenance: 'none' },
      event: event.eventName,
      notAllowed,
      unresolved,
    }
  }

  if (curated) {
    return {
      place: curated.claimedPlace
        ? { value: curated.claimedPlace, provenance: 'reader' }
        : { value: null, provenance: 'none' },
      time: curated.claimedTime
        ? { value: curated.claimedTime, provenance: 'reader' }
        : { value: null, provenance: 'none' },
      event: null,
      notAllowed,
      unresolved,
    }
  }

  return {
    place: { value: null, provenance: 'none' },
    time: { value: null, provenance: 'none' },
    event: null,
    notAllowed,
    unresolved,
  }
}

function confidenceFor(
  pairing: ExegesisPairing,
  promise: ExegesisCell | null,
  fulfilment: ExegesisCell | null,
): ExegesisConfidence {
  if (!promise || !fulfilment) return 'assembled'
  if (pairing === 'quotation') return 'verified'
  if (pairing === 'cross-reference') return 'linked'
  return 'assembled'
}

function samePlaceTime(left: ExegesisPlaceTime, right: ExegesisPlaceTime): boolean {
  return left.value === right.value && left.provenance === right.provenance
}

/**
 * Verify a candidate table and return the rows that may be rendered.
 *
 * No cap: the loop is O(rows) over equality checks. A row that fails a check is
 * removed from `rows` and named in `dropped`; a row whose pairing or provenance
 * was wrong is *corrected*, named in `repaired`, and rendered with the corpus's
 * answer. `status` is `verified` only when nothing was dropped or repaired.
 */
export function verifyEvidenceTable(
  rows: readonly ExegesisRow[],
  evidence: ExegesisEvidence,
): {
  rows: ExegesisRow[]
  dropped: ExegesisDropped[]
  repaired: ExegesisRepair[]
  verification: ExegesisTableVerificationSummary
} {
  const kept: ExegesisRow[] = []
  const dropped: ExegesisDropped[] = []
  const repaired: ExegesisRepair[] = []
  let references = 0
  let texts = 0
  let pairings = 0

  for (const row of rows) {
    const qualification = row.qualification.trim()
    if (!qualification) {
      dropped.push({ qualification: '(untitled)', reference: null, reason: 'invalid-reference' })
      continue
    }

    let failed = false
    const cells: Array<{
      cell: ExegesisCell
      parsed: NormalisedReference
      role: 'promise' | 'fulfilment'
    }> = []
    for (const [role, cell] of [
      ['promise', row.promise],
      ['fulfilment', row.fulfilment],
    ] as const) {
      if (!cell) continue
      const parsed = normaliseReference(cell.reference)
      if (!parsed) {
        dropped.push({ qualification, reference: cell.reference, reason: 'invalid-reference' })
        failed = true
        break
      }
      const lookup = textForReference(evidence, parsed.reference)
      if (lookup.status === 'unread') {
        dropped.push({ qualification, reference: parsed.reference, reason: 'unread-reference' })
        failed = true
        break
      }
      if (lookup.status === 'empty' || !lookup.text) {
        dropped.push({ qualification, reference: parsed.reference, reason: 'missing-text' })
        failed = true
        break
      }
      if (normaliseProse(cell.text) !== normaliseProse(lookup.text)) {
        dropped.push({ qualification, reference: parsed.reference, reason: 'missing-text' })
        failed = true
        break
      }
      cells.push({ cell, parsed, role })
    }
    if (failed) continue
    if (cells.length === 0) {
      dropped.push({ qualification, reference: null, reason: 'invalid-reference' })
      continue
    }

    const promiseCell = row.promise
    const fulfilmentCell = row.fulfilment
    const parsedPromise = promiseCell
      ? cells.find((item) => item.role === 'promise')?.parsed ?? null
      : null
    const parsedFulfilment = fulfilmentCell
      ? cells.find((item) => item.role === 'fulfilment')?.parsed ?? null
      : null

    const computed = computePairing(promiseCell, fulfilmentCell, evidence.crossReferences)
    if (row.pairing !== computed.pairing) {
      repaired.push({
        qualification,
        field: 'pairing',
        from: row.pairing,
        to: computed.pairing,
        reason: 'recomputed',
      })
    }
    if (row.linkStrength !== computed.linkStrength) {
      repaired.push({
        qualification,
        field: 'linkStrength',
        from: row.linkStrength,
        to: computed.linkStrength,
        reason: 'recomputed',
      })
    }

    const placeTime = resolvePlaceTime({
      promise: parsedPromise,
      fulfilment: parsedFulfilment,
      proposedEvent: row.event,
      evidence,
    })
    if (!samePlaceTime(row.place, placeTime.place)) {
      repaired.push({
        qualification,
        field: 'place',
        from: row.place.value,
        to: placeTime.place.value,
        reason: placeTime.notAllowed
          ? 'event-not-allowed'
          : placeTime.unresolved
            ? 'event-unresolved'
            : 'recomputed',
      })
    }
    if (!samePlaceTime(row.time, placeTime.time)) {
      repaired.push({
        qualification,
        field: 'time',
        from: row.time.value,
        to: placeTime.time.value,
        reason: placeTime.notAllowed
          ? 'event-not-allowed'
          : placeTime.unresolved
            ? 'event-unresolved'
            : 'recomputed',
      })
    }

    const promise = promiseCell
      ? { ...promiseCell, reference: parsedPromise?.reference ?? promiseCell.reference }
      : null
    const fulfilment = fulfilmentCell
      ? { ...fulfilmentCell, reference: parsedFulfilment?.reference ?? fulfilmentCell.reference }
      : null

    kept.push({
      qualification,
      promise,
      fulfilment,
      pairing: computed.pairing,
      linkStrength: computed.linkStrength,
      place: placeTime.place,
      time: placeTime.time,
      confidence: confidenceFor(computed.pairing, promise, fulfilment),
      event: placeTime.event,
    })
    if (promise) references += 1
    if (fulfilment) references += 1
    if (promise) texts += 1
    if (fulfilment) texts += 1
    if (promise && fulfilment) pairings += 1
  }

  return {
    rows: kept,
    dropped,
    repaired,
    verification: {
      status: dropped.length === 0 && repaired.length === 0 ? 'verified' : 'partial',
      checked: { rows: kept.length, references, texts, pairings },
      dropped,
      repaired,
    },
  }
}

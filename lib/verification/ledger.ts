/**
 * The reader-facing verification ledger.
 *
 * Why this exists: the old `calculateConfidence` produced 0..1 from data
 * availability (word frequency, whether context rows exist, whether a semantic
 * domain is present) and the reader printed it as "Confidence: N%". A reader
 * reasonably reads that as reliability, and no adjudicated ground truth exists
 * for translation fidelity, so a percentage of correctness is not available.
 * This module replaces it with two honest quantities: a decomposition of the
 * assertions the verifier actually settled, and a grade that can say
 * `unverified` when nothing was checked.
 *
 * The counts come from the existing `ClaimVerifier` verdicts, not from a second
 * checking system. `ClaimClass` is folded into reader-facing categories, and
 * the verifier's own `check` strength (`sound` vs `weak`) is preserved rather
 * than re-derived.
 */
import { claimClass } from './types'

import type {
  AnnotationRecord,
  ClaimClass,
  ClaimResult,
  ClassCounts,
  LedgerAnnotation,
  LedgerCategory,
  LedgerCount,
  LedgerUnresolved,
  NormalizedAivPayload,
  UnresolvedRecord,
  VerificationGrade,
  VerificationLedger,
  VerificationReport,
} from './types'

export const LEDGER_VERSION = 1 as const

/**
 * A payload with one or two checkable claims is dominated by those claims: a
 * display check plus one citation would read `verified` on almost no evidence.
 * Four is the smallest total at which more than one independent assertion is
 * normally present, and two independent sound categories prevents a payload
 * made only of weak transliteration checks from grading `verified`.
 */
export const MINIMUM_CHECKED = 4
export const MINIMUM_SOUND_CHECKED = 2

export const LEDGER_CATEGORIES: LedgerCategory[] = [
  'originalText',
  'strongs',
  'lemma',
  'morphology',
  'transliteration',
]

/**
 * `originalText` combines quotation/citation existence with a lexical form
 * assertion: both say "this text is present in the verse". `display` is not a
 * category: it checks that the payload is prose, not that the prose is right,
 * and a contradicted display is a block rather than a count.
 */
const CATEGORY_BY_CLASS: Partial<Record<ClaimClass, LedgerCategory>> = {
  'citation-existence': 'originalText',
  'quote-occurrence': 'originalText',
  'lexical-form': 'originalText',
  'lexical-strongs': 'strongs',
  'lexical-lemma': 'lemma',
  'lexical-transliteration': 'transliteration',
  morphology: 'morphology',
}

/**
 * The reader-facing category an annotated claim belongs to. The verification
 * note labels an annotation with the same category the expanded details use,
 * so the two cannot describe one claim differently. Returns null for a class
 * with no category (`display`, `sense`), which is never annotated.
 */
export function ledgerCategoryForClass(cls: ClaimClass): LedgerCategory | null {
  return CATEGORY_BY_CLASS[cls] ?? null
}

function toLedgerAnnotation(record: AnnotationRecord): LedgerAnnotation {
  return {
    field: record.field,
    class: record.class,
    note: record.note,
    strength: record.check === 'sound' ? 'sound' : 'weak',
    ...(record.historical ? { historical: true as const } : {}),
  }
}

/**
 * An unresolved claim is shown with the same evidence sentence the verifier
 * recorded and the same strength split as an annotation, so the two lists
 * cannot describe one claim differently. It carries no `historical` flag: it
 * is a statement about the current rules, not about an edit an older verifier
 * made, and it never holds a badge.
 */
function toLedgerUnresolved(record: UnresolvedRecord): LedgerUnresolved {
  return {
    field: record.field,
    class: record.class,
    note: record.note,
    strength: record.check === 'sound' ? 'sound' : 'weak',
  }
}

/**
 * Morphology attribution and transliteration are the verifier's weak checks
 * (`lib/verification/verify.ts`): a parse can be right while the note names the
 * wrong word, and transliteration schemes differ. They count in the ledger but
 * cannot carry a `verified` grade alone.
 */
const CATEGORY_STRENGTH: Record<LedgerCategory, LedgerCount['strength']> = {
  originalText: 'sound',
  strongs: 'sound',
  lemma: 'sound',
  morphology: 'weak',
  transliteration: 'weak',
}

function emptyCategoryCounts(): Record<LedgerCategory, LedgerCount> {
  return {
    originalText: { checked: 0, matched: 0, unresolved: 0, strength: CATEGORY_STRENGTH.originalText },
    strongs: { checked: 0, matched: 0, unresolved: 0, strength: CATEGORY_STRENGTH.strongs },
    lemma: { checked: 0, matched: 0, unresolved: 0, strength: CATEGORY_STRENGTH.lemma },
    morphology: { checked: 0, matched: 0, unresolved: 0, strength: CATEGORY_STRENGTH.morphology },
    transliteration: { checked: 0, matched: 0, unresolved: 0, strength: CATEGORY_STRENGTH.transliteration },
  }
}

export interface LedgerBuildInput {
  results: ClaimResult[]
  /** The sanitized payload, i.e. what the reader will actually see. */
  payload: NormalizedAivPayload
  /** Token rows the oracle returned for the verse under study. */
  oracleRows: number
  blocked: boolean
  /** `report.stripped.length`; a replacement is also recorded there. */
  stripped: number
  /** Removals an earlier verifier made that the current rules do not justify. */
  retired?: number
  /** Contradicted claims the payload still contains, shown to the reader. */
  annotations?: AnnotationRecord[]
  /** Assertions the oracle could not settle, shown to the reader (`aiv-10`). */
  unresolvedClaims?: UnresolvedRecord[]
}

/** The surface-neutral core: AIV and commentary both build a ledger from it. */
export interface LedgerFromResultsInput {
  results: ClaimResult[]
  /** Prose quantities for the `unverifiable` block; the caller counts them. */
  unverifiable: VerificationLedger['unverifiable']
  oracleRows: number
  blocked: boolean
  stripped: number
  retired?: number
  /** Contradicted claims the payload still contains, shown to the reader. */
  annotations?: AnnotationRecord[]
  /** Assertions the oracle could not settle, shown to the reader (`aiv-10`). */
  unresolvedClaims?: UnresolvedRecord[]
}

function unverifiableCounts(payload: NormalizedAivPayload, senses: number): VerificationLedger['unverifiable'] {
  const rendering = typeof payload.translation === 'string' && payload.translation.trim().length > 0 ? 1 : 0
  const insights = Array.isArray(payload.insights)
    ? payload.insights.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).length
    : 0
  return { rendering, insights, senses, total: rendering + insights + senses }
}

/**
 * A word-study gloss is unverifiable prose about the verse. Count the entries
 * the reader can actually see: a study the policy dropped is not displayed and
 * must not inflate the "not checked" quantity either.
 */
function visibleSenseCount(payload: NormalizedAivPayload): number {
  const studies = Array.isArray(payload.wordStudies) ? payload.wordStudies : []
  let count = 0
  for (const study of studies) {
    if (!study || typeof study !== 'object') continue
    const record = study as Record<string, unknown>
    const definition = typeof record.definition === 'string' && record.definition.trim().length > 0
    const domains =
      Array.isArray(record.semanticDomains) &&
      record.semanticDomains.some((item) => typeof item === 'string' && item.trim().length > 0)
    if (definition || domains) count += 1
  }
  return count
}

export function gradeLedger(input: {
  categories: Record<LedgerCategory, LedgerCount>
  unresolved: number
  blocked: boolean
  stripped: number
  /** Removals an earlier verifier made that the current rules do not justify. */
  retired?: number
  /**
   * Contradictions the payload still carries and the reader is shown. `aiv-6`
   * never deletes prose, so this — not `stripped` — is the live contradiction
   * count on a fresh payload.
   */
  annotated?: number
}): VerificationGrade {
  // A contradicted or blocked payload is not merely incomplete. A removal that
  // the current rules would still make is a live contradiction; one they would
  // not is history, and it must not be reported as a contradiction the verifier
  // is asserting today (the text is still missing, so it can never be
  // `verified` — `retired` caps it at `partially_verified` below).
  const activeRemovals = Math.max(0, input.stripped - (input.retired ?? 0))
  if (input.blocked || activeRemovals > 0 || (input.annotated ?? 0) > 0) return 'contradicted'

  const checked = LEDGER_CATEGORIES.reduce((sum, key) => sum + input.categories[key].checked, 0)
  const matched = LEDGER_CATEGORIES.reduce((sum, key) => sum + input.categories[key].matched, 0)

  // Nothing was settled. This includes an empty oracle and a payload whose only
  // claim was `display` (which is not a fact about the verse). It must not look
  // like success, so it is a grade of its own rather than `partially_verified`.
  if (checked === 0) return 'unverified'

  const soundChecked = LEDGER_CATEGORIES.reduce(
    (sum, key) => sum + (input.categories[key].strength === 'sound' ? input.categories[key].checked : 0),
    0,
  )

  // An unresolved claim is not a contradiction, but it is also not confirmed;
  // `verified` would overstate what is known.
  if (
    matched === checked &&
    input.unresolved === 0 &&
    checked >= MINIMUM_CHECKED &&
    soundChecked >= MINIMUM_SOUND_CHECKED
  ) {
    // A retired removal is the same kind of "not confirmed": content was taken
    // out of this payload and the current rules cannot say it was false. What
    // is left may all be supported, but the payload is not intact, so the
    // strongest honest grade is `partially_verified`.
    if ((input.retired ?? 0) > 0) return 'partially_verified'
    return 'verified'
  }

  return 'partially_verified'
}

function assemble(input: {
  categories: Record<LedgerCategory, LedgerCount>
  unresolved: number
  unverifiable: VerificationLedger['unverifiable']
  oracleRows: number
  blocked: boolean
  stripped: number
  retired?: number
  annotations?: AnnotationRecord[]
  unresolvedClaims?: UnresolvedRecord[]
}): VerificationLedger {
  const checked = LEDGER_CATEGORIES.reduce((sum, key) => sum + input.categories[key].checked, 0)
  const matched = LEDGER_CATEGORIES.reduce((sum, key) => sum + input.categories[key].matched, 0)
  const retired = input.retired ?? 0
  // A report written by a build that carried prior annotations forward can hold
  // the same annotation several times. The reader is shown one row per claim,
  // so the duplicate is dropped here rather than rendered twice; the first
  // occurrence wins because it preserves the original verdict order.
  const seenAnnotations = new Set<string>()
  const uniqueAnnotations = (input.annotations ?? []).filter((annotation) => {
    const key = [annotation.field, annotation.claimId ?? '', annotation.class, annotation.note].join('\u0000')
    if (seenAnnotations.has(key)) return false
    seenAnnotations.add(key)
    return true
  })
  const annotations = uniqueAnnotations.map(toLedgerAnnotation)
  const liveAnnotations = uniqueAnnotations.filter(
    (annotation) =>
      !annotation.historical &&
      annotation.check === 'sound' &&
      ledgerCategoryForClass(annotation.class) !== null,
  ).length
  // Same dedupe for the list that explains a `partially_verified` grade. It is
  // deliberately NOT folded into `liveAnnotations`: an unsettled claim is not
  // a contradiction, and making it one would turn every partial row into a
  // `contradicted` row.
  const seenUnresolved = new Set<string>()
  const unresolvedClaims = (input.unresolvedClaims ?? []).filter((record) => {
    const key = [record.field, record.claimId ?? '', record.class, record.note].join('\u0000')
    if (seenUnresolved.has(key)) return false
    seenUnresolved.add(key)
    return true
  }).map(toLedgerUnresolved)
  return {
    version: LEDGER_VERSION,
    grade: gradeLedger({
      categories: input.categories,
      unresolved: input.unresolved,
      blocked: input.blocked,
      stripped: input.stripped,
      retired,
      annotated: liveAnnotations,
    }),
    categories: input.categories,
    checked,
    matched,
    unresolved: input.unresolved,
    unverifiable: input.unverifiable,
    oracleRows: input.oracleRows,
    minimumChecked: MINIMUM_CHECKED,
    ...(retired > 0 ? { retired } : {}),
    ...(annotations.length > 0 ? { annotations } : {}),
    ...(unresolvedClaims.length > 0 ? { unresolvedClaims } : {}),
  }
}

/**
 * Build a fresh ledger from the verifier's own per-claim verdicts.
 *
 * `checked` deliberately excludes `unresolved`: the verifier consulted an
 * oracle but it returned no evidence, so the assertion was not checked in any
 * useful sense. Counting it would inflate the denominator and make an
 * uncheckable payload look substantial.
 */
export function buildVerificationLedger(input: LedgerBuildInput): VerificationLedger {
  return buildLedgerFromResults({
    results: input.results,
    unverifiable: unverifiableCounts(input.payload, visibleSenseCount(input.payload)),
    oracleRows: input.oracleRows,
    blocked: input.blocked,
    stripped: input.stripped,
    retired: input.retired ?? 0,
    annotations: input.annotations,
    unresolvedClaims: input.unresolvedClaims,
  })
}

/**
 * Build a ledger from verdicts alone.
 *
 * The commentary surface has no `NormalizedAivPayload`, and its prose counts
 * are not displayed anywhere, so it supplies its own `unverifiable` block. The
 * grade and `checked` are the same arithmetic either way — which is the point:
 * the status rule reads one ledger implementation, not two.
 */
export function buildLedgerFromResults(input: LedgerFromResultsInput): VerificationLedger {
  const categories = emptyCategoryCounts()
  let unresolved = 0

  for (const result of input.results) {
    const cls = claimClass(result.claim)
    // `sense` (gloss / semantic domain) has no oracle at all. It is counted
    // from the visible payload below, not from the claim list, so a dropped
    // word study does not appear as an unverifiable assertion.
    if (cls === 'sense') continue
    const category = CATEGORY_BY_CLASS[cls]
    if (!category) continue
    const counts = categories[category]
    if (result.verdict === 'supported') {
      counts.checked += 1
      counts.matched += 1
    } else if (result.verdict === 'contradicted') {
      counts.checked += 1
    } else if (result.verdict === 'unresolved') {
      unresolved += 1
      counts.unresolved = (counts.unresolved ?? 0) + 1
    }
  }

  return assemble({
    categories,
    unresolved,
    unverifiable: input.unverifiable,
    oracleRows: input.oracleRows,
    blocked: input.blocked,
    stripped: input.stripped,
    retired: input.retired ?? 0,
    annotations: input.annotations,
    unresolvedClaims: input.unresolvedClaims,
  })
}

/**
 * Derive a ledger for a report written before the ledger existed.
 *
 * The report already contains `byClass` counts and the stripped/blocked lists,
 * so the categories can be reconstructed without re-checking anything. The
 * only counts not carried by the report are the prose quantities; those are
 * read from the stored payload, which is the text the reader saw. Nothing is
 * estimated: if the report has no `byClass` entry, the category is zero.
 */
export function ledgerFromReport(report: VerificationReport, payload: NormalizedAivPayload): VerificationLedger {
  const categories = emptyCategoryCounts()
  let unresolved = 0
  let senses = 0

  for (const [rawClass, counts] of Object.entries(report.byClass) as Array<[ClaimClass, ClassCounts | undefined]>) {
    if (!counts) continue
    if (rawClass === 'sense') {
      senses += counts.unverifiable
      continue
    }
    const category = CATEGORY_BY_CLASS[rawClass]
    if (!category) continue
    // A stored report cannot distinguish a settled claim from an unresolved one
    // except through its verdict counts, so settled = supported + contradicted.
    categories[category].checked += counts.supported + counts.contradicted
    categories[category].matched += counts.supported
    // `aiv-10`: keep the per-category unresolved count, so a report written
    // before per-claim records existed can still name the *kind* of claim that
    // kept the row `partially_verified`.
    if (counts.unresolved > 0) {
      categories[category].unresolved = (categories[category].unresolved ?? 0) + counts.unresolved
    }
    unresolved += counts.unresolved
  }

  return assemble({
    categories,
    unresolved,
    unverifiable: unverifiableCounts(payload, senses),
    oracleRows: 0,
    blocked: !!report.blocked,
    stripped: report.stripped.length,
    annotations: report.annotations,
    unresolvedClaims: report.unresolvedClaims,
  })
}

/**
 * Return the same report with a ledger attached. Existing reports are left
 * untouched; only a report without a ledger is derived from its stored counts.
 */
export function reportWithLedger(report: VerificationReport, payload: NormalizedAivPayload): VerificationReport {
  if (report.ledger && report.ledger.version === LEDGER_VERSION) return report
  return { ...report, ledger: ledgerFromReport(report, payload) }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function readCount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
}

const GRADES: VerificationGrade[] = ['verified', 'partially_verified', 'unverified', 'contradicted']

/**
 * Narrow an API value to a ledger before rendering it. The reader is a client
 * component and the response crosses a JSON boundary, so this validates the
 * shape and rejects a stale version instead of trusting a cast.
 */
export function parseVerificationLedger(value: unknown): VerificationLedger | null {
  if (!isRecord(value) || value.version !== LEDGER_VERSION) return null
  if (typeof value.grade !== 'string' || !GRADES.includes(value.grade as VerificationGrade)) return null
  if (!isRecord(value.categories)) return null

  const categories = emptyCategoryCounts()
  for (const key of LEDGER_CATEGORIES) {
    const raw = value.categories[key]
    if (!isRecord(raw)) return null
    categories[key] = {
      checked: readCount(raw.checked),
      matched: readCount(raw.matched),
      unresolved: readCount(raw.unresolved),
      strength: raw.strength === 'weak' ? 'weak' : 'sound',
    }
  }

  const rawUnverifiable = isRecord(value.unverifiable) ? value.unverifiable : {}
  const annotations: LedgerAnnotation[] = []
  const seenAnnotations = new Set<string>()
  if (Array.isArray(value.annotations)) {
    for (const entry of value.annotations) {
      if (!isRecord(entry)) continue
      if (typeof entry.field !== 'string' || typeof entry.note !== 'string') continue
      if (typeof entry.class !== 'string') continue
      const strength = entry.strength === 'weak' ? 'weak' : 'sound'
      const historical = entry.historical === true
      const key = [entry.field, entry.class, entry.note, strength, historical ? 'h' : 'l'].join('\u0000')
      if (seenAnnotations.has(key)) continue
      seenAnnotations.add(key)
      annotations.push({
        field: entry.field,
        class: entry.class as ClaimClass,
        note: entry.note,
        strength,
        ...(historical ? { historical: true as const } : {}),
      })
    }
  }
  // The unresolved list is validated the same way: a hand-edited stored value
  // must not reach the page as a half-record.
  const unresolvedClaims: LedgerUnresolved[] = []
  const seenUnresolved = new Set<string>()
  if (Array.isArray(value.unresolvedClaims)) {
    for (const entry of value.unresolvedClaims) {
      if (!isRecord(entry)) continue
      if (typeof entry.field !== 'string' || typeof entry.note !== 'string') continue
      if (typeof entry.class !== 'string') continue
      const strength = entry.strength === 'weak' ? 'weak' : 'sound'
      const key = [entry.field, entry.class, entry.note, strength].join('\u0000')
      if (seenUnresolved.has(key)) continue
      seenUnresolved.add(key)
      unresolvedClaims.push({
        field: entry.field,
        class: entry.class as ClaimClass,
        note: entry.note,
        strength,
      })
    }
  }
  return {
    version: LEDGER_VERSION,
    grade: value.grade as VerificationGrade,
    categories,
    checked: readCount(value.checked),
    matched: readCount(value.matched),
    unresolved: readCount(value.unresolved),
    unverifiable: {
      rendering: readCount(rawUnverifiable.rendering),
      insights: readCount(rawUnverifiable.insights),
      senses: readCount(rawUnverifiable.senses),
      total: readCount(rawUnverifiable.total),
    },
    oracleRows: readCount(value.oracleRows),
    minimumChecked: readCount(value.minimumChecked),
    ...(readCount(value.retired) > 0 ? { retired: readCount(value.retired) } : {}),
    ...(annotations.length > 0 ? { annotations } : {}),
    ...(unresolvedClaims.length > 0 ? { unresolvedClaims } : {}),
  }
}

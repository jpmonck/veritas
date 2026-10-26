/**
 * Personal lexicon: a per-user display overlay on the immutable core lexicons.
 *
 * The core corpus (greek_words/hebrew_words/aramaic_words and the Latin
 * catalog) is authoritative and is never written from here. A personal row
 * either adds the user's own gloss or suppresses one authoritative core sense.
 * This module has two deliberately separate halves:
 *
 *   1. A pure resolver (`resolvePersonalLexicon`, `normalizeLexiconForm`,
 *      `splitCoreGlosses`, `planPersonalLexiconUpsert`) with no database
 *      access, so precedence can be unit-tested offline.
 *   2. Data access (`fetchPersonalLexiconEntries`,
 *      `resolvePersonalLexiconForUser`, create/update/delete) that takes an
 *      already-authenticated Supabase client. Row-level security is the
 *      security boundary; every query also filters `.eq('user_id', userId)` so
 *      a misconfigured client still cannot cross users inside the app.
 *
 * Deploy safety mirrors `greek_occurrences.text_base` in
 * lib/services/bible-data-service.ts: if the migration has not been applied,
 * the first failed lookup flips a module-level flag. Every later call in this
 * process skips the missing table and resolves core-only, instead of paying a
 * failed round-trip per request or surfacing a 500. The flag is never cleared
 * automatically; an operator who applies the migration restarts the process
 * (or calls `resetPersonalLexiconTableCache`).
 *
 * RESOLUTION PRECEDENCE (documented once, implemented by
 * `resolvePersonalLexicon`):
 *
 *   a. Personal SUPPRESSIONS are applied to the core candidates first. A
 *      suppression linked by Strong's number and/or lemma hides every sense of
 *      that core entry; when `suppressedGloss` is set it hides only the core
 *      sense whose normalised text matches it. A suppression never touches a
 *      different Strong's entry.
 *   b. Personal GLOSSES that target the same form/core entry win. When one or
 *      more exist, the displayed gloss is the oldest one (created_at asc, id
 *      asc as the stable tiebreak), the layer is `personal`, and the core is
 *      only exposed as unmerged `coreFallback` context — never interleaved.
 *   c. With no personal gloss, the surviving core senses are the answer and
 *      the layer is `core`.
 *   d. If suppressions removed every core sense and no personal gloss exists,
 *      the answer is empty with layer `suppression` (not a silent fallback to
 *      the core text the user just hid).
 *   e. Otherwise the layer is `none`.
 *
 * Every sense carries its layer, and suppressed senses name the row that hid
 * them, so nothing is merged silently.
 *
 * Core-language attribution also scopes matching. A personal row whose
 * `language` is greek/hebrew/aramaic/latin cannot answer a core lookup in a
 * different one of those languages: Aramaic is filed under Hebrew numbering
 * (H4430), so Hebrew H4430 and Aramaic H4430 are genuinely different entries.
 * `english`, `other` and NULL are attribution-only and never block a match
 * (an English gloss for a Greek word is legitimate).
 */

import type { SupabaseClient } from '@supabase/supabase-js'

import { soundKey } from '@/lib/services/phonetic-match'
import { normalizeStrongsId } from '@/lib/services/strongs'

export const PERSONAL_LEXICON_TABLE = 'personal_lexicon_entries'

export const PERSONAL_LEXICON_LANGUAGES = [
  'greek',
  'hebrew',
  'aramaic',
  'latin',
  'english',
  'other',
] as const
export type PersonalLexiconLanguage = (typeof PERSONAL_LEXICON_LANGUAGES)[number]

export const PERSONAL_LEXICON_ROW_KINDS = ['gloss', 'suppression'] as const
export type PersonalLexiconRowKind = (typeof PERSONAL_LEXICON_ROW_KINDS)[number]

/**
 * The four languages the core corpus actually owns. A personal row's
 * `language` is attribution, but when it names one of these it also
 * discriminates the core link: Aramaic is filed under Hebrew numbering
 * (H4430), so Hebrew H4430 and Aramaic H4430 are different entries and must
 * never stand in for each other.
 */
export const CORE_LEXICON_LANGUAGES = ['greek', 'hebrew', 'aramaic', 'latin'] as const
export type CoreLexiconLanguage = (typeof CORE_LEXICON_LANGUAGES)[number]

/**
 * The unique index in 20261026120000_personal_lexicon.sql names exactly these
 * columns in exactly this order. The generated `*_key` columns make NULL mean
 * "none" so PostgreSQL's default NULLS DISTINCT cannot turn a re-add into a
 * duplicate row.
 */
export const PERSONAL_LEXICON_CONFLICT_TARGET =
  'user_id,normalized_form,language_key,strongs_key,lemma_key,row_kind,suppressed_key'

export const PERSONAL_LEXICON_COLUMNS =
  'id, user_id, surface_form, normalized_form, phonetic_key, language, strongs_number, lemma, gloss, row_kind, suppressed_gloss, created_at, updated_at'

/** A core candidate as the caller already matched it. Senses are authoritative and ordered. */
export interface CoreLexiconCandidate {
  strongsNumber?: string | null
  lemma?: string | null
  language?: PersonalLexiconLanguage | null
  senses: readonly string[]
}

export interface PersonalLexiconEntryInput {
  surfaceForm: string
  language?: PersonalLexiconLanguage | null
  strongsNumber?: string | null
  lemma?: string | null
  gloss?: string | null
  rowKind?: PersonalLexiconRowKind
  suppressedGloss?: string | null
}

export interface PersonalLexiconEntry {
  id: string
  userId: string
  surfaceForm: string
  normalizedForm: string
  phoneticKey: string
  language: PersonalLexiconLanguage | null
  strongsNumber: string | null
  lemma: string | null
  gloss: string | null
  rowKind: PersonalLexiconRowKind
  suppressedGloss: string | null
  createdAt: string
  updatedAt: string
}

/** The shape written to PostgreSQL in snake_case, before generated key columns. */
export interface PersonalLexiconRow {
  user_id: string
  surface_form: string
  normalized_form: string
  phonetic_key: string
  language: PersonalLexiconLanguage | null
  strongs_number: string | null
  lemma: string | null
  gloss: string | null
  row_kind: PersonalLexiconRowKind
  suppressed_gloss: string | null
}

export interface ResolvedLexiconSense {
  text: string
  layer: 'personal' | 'core'
  entryId: string | null
  strongsNumber: string | null
  lemma: string | null
}

export interface SuppressedCoreSense {
  text: string
  strongsNumber: string | null
  lemma: string | null
  suppressedBy: string
}

export type PersonalLexiconLayer = 'personal' | 'core' | 'suppression' | 'none'

export interface PersonalLexiconResolution {
  /** The primary answer; empty when nothing can be shown. */
  gloss: string
  /** Which layer answered the primary gloss. */
  layer: PersonalLexiconLayer
  /** What the display should show. Only one layer supplies these. */
  senses: ResolvedLexiconSense[]
  /** Surviving core senses, always tagged `core`; context when personal wins, answer when it does not. */
  coreFallback: ResolvedLexiconSense[]
  /** Core senses the user hid, each naming the personal row responsible. */
  suppressedCoreSenses: SuppressedCoreSense[]
  /** Personal rows that supplied displayed senses, in display order. */
  personalEntryIds: string[]
  /** Suppression rows that actually removed at least one core sense. */
  suppressionEntryIds: string[]
}

export interface PersonalLexiconLookup {
  form?: string | null
  strongsNumber?: string | null
  lemma?: string | null
  /** The core language being displayed; scopes a Hebrew/Aramaic H-number link. */
  language?: PersonalLexiconLanguage | null
}

/**
 * The signed-in reader whose personal layer should be consulted. The client is
 * the cookie-scoped Supabase client, so row-level security and the caller's own
 * session are what bound the read; the resolver additionally filters by
 * `userId`.
 *
 * A viewer is always optional. With no viewer every read path is unchanged.
 */
export interface PersonalLexiconViewer {
  client: SupabaseClient
  userId: string
}

/**
 * One word as a reader displays it: the core gloss (already cut for display by
 * the chapter reader) plus the core identity it came from. `gloss` is the only
 * core text used for matching, so the glossary keeps a single honest fallback.
 */
export interface LexicalGlossWord {
  form: string
  strongsNumber?: string | null
  lemma?: string | null
  language?: PersonalLexiconLanguage | null
  gloss: string
}

/** The resolved display gloss for one word, with the layer that answered it. */
export interface LexicalGlossResolution {
  /** What to show. Personal gloss text is verbatim, never merged with core. */
  gloss: string
  layer: PersonalLexiconLayer
  /** The core gloss as it arrived, for a "core also says" note if ever needed. */
  coreGloss: string
  /** Core senses this user hid. A non-empty list must be visible in the UI. */
  suppressedCoreGlosses: string[]
  personalEntryIds: string[]
  suppressionEntryIds: string[]
}

export interface PersonalLexiconResolutionInput {
  /** Core candidates the caller already matched, normally scoped to one language. */
  core?: readonly CoreLexiconCandidate[]
  personal?: readonly PersonalLexiconEntry[]
  /** The form the reader asked for; lets a personal entry with no core link answer. */
  lookup?: PersonalLexiconLookup
}

export class PersonalLexiconValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PersonalLexiconValidationError'
  }
}

export function isPersonalLexiconLanguage(value: unknown): value is PersonalLexiconLanguage {
  return (
    typeof value === 'string' &&
    (PERSONAL_LEXICON_LANGUAGES as readonly string[]).includes(value)
  )
}

/**
 * One matching form. Unicode NFD + combining-mark removal folds accents and
 * Hebrew points; lower-casing folds case and the Greek final sigma; everything
 * that is not a letter, number or whitespace becomes a word separator, so
 * punctuation never silently joins two forms; whitespace is collapsed.
 *
 * The same function runs on the client, server and in the migration's
 * documentation, so "Chesed", "chesed " and "CHESED" share one key, and
 * "ḥesed" folds to "hesed" rather than to "chesed".
 */
export function normalizeLexiconForm(value: string | null | undefined): string {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u0591-\u05c7]/g, '')
    .toLowerCase()
    .replace(/ς/g, 'σ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Turn an authoritative core definition into ordered senses. The core tables
 * separate senses with `|` (see glossRank in lexicon-catalog.ts); the resolver
 * never invents a split on other punctuation.
 */
export function splitCoreGlosses(definition: string | null | undefined): string[] {
  return String(definition ?? '')
    .split('|')
    .map((sense) => sense.trim())
    .filter((sense) => sense.length > 0)
}

/**
 * The stable natural key used by tests and callers that need to reason about
 * idempotency. It mirrors the generated key columns in PostgreSQL: NULL
 * becomes '', Strong's ids upper-case, lemma and suppressed gloss lower-case.
 */
export function personalLexiconNaturalKey(
  row: Pick<
    PersonalLexiconRow,
    'user_id' | 'normalized_form' | 'language' | 'strongs_number' | 'lemma' | 'row_kind' | 'suppressed_gloss'
  >,
): string {
  return [
    row.user_id,
    row.normalized_form,
    row.language ?? '',
    (row.strongs_number ?? '').trim().toUpperCase(),
    (row.lemma ?? '').trim().toLowerCase(),
    row.row_kind,
    (row.suppressed_gloss ?? '').trim().toLowerCase(),
  ].join('\u0000')
}

/**
 * Validate and canonicalise a create/update payload. Pure: no database, no
 * clock, no generated key columns. Throws PersonalLexiconValidationError for
 * a payload a CHECK constraint would reject, so the API can answer 400 rather
 * than 500.
 */
export function planPersonalLexiconUpsert(
  userId: string,
  input: PersonalLexiconEntryInput,
): PersonalLexiconRow {
  const owner = String(userId ?? '').trim()
  if (!owner) throw new PersonalLexiconValidationError('A user id is required.')

  const surfaceForm = String(input.surfaceForm ?? '').trim()
  if (!surfaceForm) throw new PersonalLexiconValidationError('A surface form is required.')
  if (surfaceForm.length > 160) {
    throw new PersonalLexiconValidationError('A surface form may be at most 160 characters.')
  }

  const normalizedForm = normalizeLexiconForm(surfaceForm)
  if (!normalizedForm) {
    throw new PersonalLexiconValidationError(
      'That surface form contains no letters or numbers to match on.',
    )
  }

  if (input.language !== undefined && input.language !== null && !isPersonalLexiconLanguage(input.language)) {
    throw new PersonalLexiconValidationError('Unknown language attribution.')
  }
  const language = input.language ?? null

  const rowKind = input.rowKind ?? 'gloss'
  if (!(PERSONAL_LEXICON_ROW_KINDS as readonly string[]).includes(rowKind)) {
    throw new PersonalLexiconValidationError('Unknown row kind.')
  }

  const strongsNumber = cleanText(input.strongsNumber)
    ? normalizeStrongsId(String(input.strongsNumber))
    : null
  // The lemma is a matching link into the immutable core, not display text
  // (surface_form is). Store its normalised form so Hebrew points and Greek
  // accents cannot turn the same link into two natural-key rows. Empty after
  // normalisation means "no lemma link".
  const lemma = normalizeLexiconForm(cleanText(input.lemma)) || null
  const gloss = cleanText(input.gloss)
  const suppressedGloss = cleanText(input.suppressedGloss)

  if (rowKind === 'gloss' && !gloss) {
    throw new PersonalLexiconValidationError('An added gloss needs gloss text.')
  }
  if (rowKind === 'suppression' && !strongsNumber && !lemma) {
    throw new PersonalLexiconValidationError(
      'A suppression needs a Strong\u2019s number and/or lemma so it targets a core sense.',
    )
  }

  return {
    user_id: owner,
    surface_form: surfaceForm,
    normalized_form: normalizedForm,
    // soundKey keeps a-z only, so Greek/Hebrew/Aramaic script yields ''. That
    // is the honest answer: fuzzy matching is unavailable for those forms
    // unless the user also stores a Latin transliteration as the surface form.
    phonetic_key: soundKey(surfaceForm),
    language,
    strongs_number: strongsNumber,
    lemma,
    gloss: rowKind === 'gloss' ? gloss : null,
    row_kind: rowKind,
    suppressed_gloss: rowKind === 'suppression' ? suppressedGloss : null,
  }
}

function cleanText(value: string | null | undefined): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function normalizedStrongs(value: string | null | undefined): string {
  const raw = String(value ?? '').trim()
  return raw ? normalizeStrongsId(raw) : ''
}

export function isCoreLexiconLanguage(value: unknown): value is CoreLexiconLanguage {
  return (
    typeof value === 'string' &&
    (CORE_LEXICON_LANGUAGES as readonly string[]).includes(value)
  )
}

/**
 * Two core languages conflict only when both are actually core languages.
 * `english`/`other`/NULL are attribution-only, so an English gloss for a Greek
 * word is allowed; a Hebrew entry never answers an Aramaic H-number.
 */
function languagesConflict(
  left: PersonalLexiconLanguage | null | undefined,
  right: PersonalLexiconLanguage | null | undefined,
): boolean {
  return Boolean(
    left &&
      right &&
      isCoreLexiconLanguage(left) &&
      isCoreLexiconLanguage(right) &&
      left !== right,
  )
}

function hasCoreLink(entry: PersonalLexiconEntry): boolean {
  return Boolean(normalizedStrongs(entry.strongsNumber) || normalizeLexiconForm(entry.lemma ?? ''))
}

function entryTargetsCandidate(entry: PersonalLexiconEntry, candidate: CoreLexiconCandidate): boolean {
  if (languagesConflict(entry.language, candidate.language)) return false
  const strongs = normalizedStrongs(entry.strongsNumber)
  if (strongs) return strongs === normalizedStrongs(candidate.strongsNumber)
  const lemma = normalizeLexiconForm(entry.lemma ?? '')
  if (lemma) return lemma === normalizeLexiconForm(candidate.lemma ?? '')
  return false
}

function suppressionHidesSense(entry: PersonalLexiconEntry, sense: string): boolean {
  const target = normalizeLexiconForm(entry.suppressedGloss ?? '')
  return target === '' || target === normalizeLexiconForm(sense)
}

function comparePersonalEntries(left: PersonalLexiconEntry, right: PersonalLexiconEntry): number {
  const leftTime = Date.parse(left.createdAt)
  const rightTime = Date.parse(right.createdAt)
  const leftRank = Number.isFinite(leftTime) ? leftTime : 0
  const rightRank = Number.isFinite(rightTime) ? rightTime : 0
  if (leftRank !== rightRank) return leftRank - rightRank
  // Plain code-unit order, not localeCompare: the tiebreak must be identical
  // on every runtime for a given pair of UUIDs.
  if (left.id === right.id) return 0
  return left.id < right.id ? -1 : 1
}

function unique(values: Array<string | null>): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const value of values) {
    if (!value || seen.has(value)) continue
    seen.add(value)
    result.push(value)
  }
  return result
}

/**
 * Pure resolution. Same inputs always produce the same output (no clock, no
 * randomness, no database). See the precedence note at the top of this file.
 */
export function resolvePersonalLexicon(
  input: PersonalLexiconResolutionInput,
): PersonalLexiconResolution {
  const core = input.core ?? []
  const personal = [...(input.personal ?? [])].sort(comparePersonalEntries)
  const lookupForm = normalizeLexiconForm(input.lookup?.form ?? '')
  const lookupStrongs = normalizedStrongs(input.lookup?.strongsNumber)
  const lookupLemma = normalizeLexiconForm(input.lookup?.lemma ?? '')
  const lookupLanguage = input.lookup?.language ?? null

  const suppressionsByCandidate: PersonalLexiconEntry[][] = core.map(() => [])
  for (const entry of personal) {
    if (entry.rowKind !== 'suppression' || !hasCoreLink(entry)) continue
    if (languagesConflict(entry.language, lookupLanguage)) continue
    core.forEach((candidate, index) => {
      if (entryTargetsCandidate(entry, candidate)) suppressionsByCandidate[index].push(entry)
    })
  }

  const survivors: ResolvedLexiconSense[] = []
  const suppressedCoreSenses: SuppressedCoreSense[] = []
  const effectiveSuppressions = new Set<string>()

  core.forEach((candidate, index) => {
    for (const raw of candidate.senses) {
      const text = raw.trim()
      if (!text) continue
      const suppressor = suppressionsByCandidate[index].find((entry) =>
        suppressionHidesSense(entry, text),
      )
      if (suppressor) {
        effectiveSuppressions.add(suppressor.id)
        suppressedCoreSenses.push({
          text,
          strongsNumber: candidate.strongsNumber ?? null,
          lemma: candidate.lemma ?? null,
          suppressedBy: suppressor.id,
        })
        continue
      }
      survivors.push({
        text,
        layer: 'core',
        entryId: null,
        strongsNumber: candidate.strongsNumber ?? null,
        lemma: candidate.lemma ?? null,
      })
    }
  })

  const personalSenses = personal
    .filter(
      (entry) =>
        entry.rowKind === 'gloss' &&
        !languagesConflict(entry.language, lookupLanguage) &&
        personalGlossApplies(entry, core, lookupForm, lookupStrongs, lookupLemma),
    )
    .map<ResolvedLexiconSense>((entry) => ({
      text: (entry.gloss ?? '').trim(),
      layer: 'personal',
      entryId: entry.id,
      strongsNumber: cleanText(entry.strongsNumber),
      lemma: cleanText(entry.lemma),
    }))
    .filter((sense) => sense.text.length > 0)

  const layer: PersonalLexiconLayer =
    personalSenses.length > 0
      ? 'personal'
      : survivors.length > 0
        ? 'core'
        : effectiveSuppressions.size > 0
          ? 'suppression'
          : 'none'

  const senses = personalSenses.length > 0 ? personalSenses : survivors

  return {
    gloss: senses[0]?.text ?? '',
    layer,
    senses,
    coreFallback: survivors,
    suppressedCoreSenses,
    personalEntryIds: unique(personalSenses.map((sense) => sense.entryId)),
    suppressionEntryIds: [...effectiveSuppressions].sort(),
  }
}

function personalGlossApplies(
  entry: PersonalLexiconEntry,
  core: readonly CoreLexiconCandidate[],
  lookupForm: string,
  lookupStrongs: string,
  lookupLemma: string,
): boolean {
  if (hasCoreLink(entry)) {
    if (core.some((candidate) => entryTargetsCandidate(entry, candidate))) return true
    // The caller may not have a core candidate (an un-migrated corpus, or a
    // core entry that is absent). A link the user chose still answers for the
    // lookup it names, because the personal layer is what the user opted into.
    const strongs = normalizedStrongs(entry.strongsNumber)
    if (strongs && lookupStrongs && strongs === lookupStrongs) return true
    const lemma = normalizeLexiconForm(entry.lemma ?? '')
    return Boolean(lemma && lookupLemma && lemma === lookupLemma)
  }

  // A row with no core link is the user's own term. It answers only for the
  // form it names (or a core candidate whose lemma normalises to that form),
  // never for an unrelated lookup.
  const key = entry.normalizedForm || normalizeLexiconForm(entry.surfaceForm)
  if (!key) return false
  if (lookupForm && key === lookupForm) return true
  if (lookupLemma && key === lookupLemma) return true
  return core.some((candidate) => normalizeLexiconForm(candidate.lemma ?? '') === key)
}

/**
 * Resolve one displayed word. Thin wrapper over `resolvePersonalLexicon` so
 * the reader (chapter lexicon, lexicon entry) cannot invent a second
 * precedence: the word's single core gloss is the only core sense offered.
 */
export function resolveLexicalGloss(
  word: LexicalGlossWord,
  personal: readonly PersonalLexiconEntry[],
): LexicalGlossResolution {
  const coreGloss = (word.gloss ?? '').trim()
  const resolution = resolvePersonalLexicon({
    core: [
      {
        strongsNumber: word.strongsNumber ?? null,
        lemma: word.lemma ?? null,
        language: word.language ?? null,
        senses: coreGloss ? [coreGloss] : [],
      },
    ],
    personal,
    lookup: {
      form: word.form,
      strongsNumber: word.strongsNumber ?? null,
      lemma: word.lemma ?? null,
      language: word.language ?? null,
    },
  })

  return {
    gloss: resolution.gloss,
    layer: resolution.layer,
    coreGloss,
    suppressedCoreGlosses: resolution.suppressedCoreSenses.map((sense) => sense.text),
    personalEntryIds: resolution.personalEntryIds,
    suppressionEntryIds: resolution.suppressionEntryIds,
  }
}

/**
 * Read the viewer's rows for a display path, degrading to core-only on any
 * personal-lexicon failure rather than turning a reader into a 500. Returns
 * `null` when the layer is unavailable (table absent, real query failure, no
 * viewer), which callers render exactly as they did before this feature.
 */
export async function loadPersonalLexiconEntries(
  viewer: PersonalLexiconViewer | null | undefined,
): Promise<PersonalLexiconEntry[] | null> {
  if (!viewer) return null
  try {
    const { available, entries } = await fetchPersonalLexiconEntries(viewer.client, viewer.userId)
    return available ? entries : null
  } catch (error) {
    // A personal-layer failure must never break the authoritative display.
    console.warn(
      `Personal lexicon unavailable for display: ${
        error instanceof Error ? error.message : String(error)
      }`,
    )
    return null
  }
}

// ---------------------------------------------------------------------------
// Data access. Everything below takes an authenticated client; no network
// call happens in the pure half above and no tests need a live database.
// ---------------------------------------------------------------------------

export interface PersonalLexiconListResult {
  /** False when the migration has not been applied; callers then behave core-only. */
  available: boolean
  entries: PersonalLexiconEntry[]
}

export type PersonalLexiconWriteFailureReason =
  | 'missing-table'
  | 'invalid'
  | 'conflict'
  | 'not-found'
  | 'error'

export type PersonalLexiconWriteResult =
  | { ok: true; entry: PersonalLexiconEntry }
  | { ok: false; reason: PersonalLexiconWriteFailureReason; message: string }

export type PersonalLexiconDeleteResult =
  | { ok: true }
  | { ok: false; reason: PersonalLexiconWriteFailureReason; message: string }

export interface PersonalLexiconErrorLike {
  code?: string
  message?: string
  details?: string
}

/**
 * True when the query failed because the personal-lexicon table is absent —
 * i.e. the migration has not been applied. A missing *column* (`42703`,
 * `PGRST204`) is schema drift and must not be mistaken for an absent table:
 * degrading to core-only there would silently hide the user's own entries.
 */
export function isMissingPersonalLexiconTable(
  error: PersonalLexiconErrorLike | null | undefined,
): boolean {
  if (!error) return false
  const message = (error.message ?? '').toLowerCase()
  if (!message.includes(PERSONAL_LEXICON_TABLE)) return false
  if (error.code === 'PGRST204' || error.code === '42703') return false
  if (error.code === '42P01' || error.code === 'PGRST205') return true
  return /relation\b[^\n]*\bdoes not exist\b|schema cache/.test(message)
}

let personalLexiconTableMissing = false

/** For diagnostics: true once this process has learned the table is absent. */
export function isPersonalLexiconTableMissingForProcess(): boolean {
  return personalLexiconTableMissing
}

/**
 * Clear the per-process absence cache. Only needed after an operator applies
 * the migration to a running process (tests use it between cases). Normally a
 * deploy/restart is the reset.
 */
export function resetPersonalLexiconTableCache(): void {
  personalLexiconTableMissing = false
}

export function mapPersonalLexiconEntry(row: Record<string, unknown>): PersonalLexiconEntry {
  return {
    id: String(row.id ?? ''),
    userId: String(row.user_id ?? ''),
    surfaceForm: String(row.surface_form ?? ''),
    normalizedForm: String(row.normalized_form ?? ''),
    phoneticKey: String(row.phonetic_key ?? ''),
    language: isPersonalLexiconLanguage(row.language) ? row.language : null,
    strongsNumber: cleanText(typeof row.strongs_number === 'string' ? row.strongs_number : null),
    lemma: cleanText(typeof row.lemma === 'string' ? row.lemma : null),
    gloss: cleanText(typeof row.gloss === 'string' ? row.gloss : null),
    rowKind: row.row_kind === 'suppression' ? 'suppression' : 'gloss',
    suppressedGloss: cleanText(
      typeof row.suppressed_gloss === 'string' ? row.suppressed_gloss : null,
    ),
    createdAt: String(row.created_at ?? ''),
    updatedAt: String(row.updated_at ?? ''),
  }
}

/**
 * All personal rows for one user, oldest first (matching the resolver's
 * tiebreak). A missing table returns `available: false` with no rows; any
 * other error throws so a real failure is not disguised as core-only.
 */
export async function fetchPersonalLexiconEntries(
  client: SupabaseClient,
  userId: string,
): Promise<PersonalLexiconListResult> {
  const owner = String(userId ?? '').trim()
  if (!owner) throw new Error('A user id is required.')

  if (personalLexiconTableMissing) return { available: false, entries: [] }

  const { data, error } = await client
    .from(PERSONAL_LEXICON_TABLE)
    .select(PERSONAL_LEXICON_COLUMNS)
    .eq('user_id', owner)
    .order('created_at', { ascending: true })
    .order('id', { ascending: true })

  if (error) {
    if (isMissingPersonalLexiconTable(error)) {
      personalLexiconTableMissing = true
      return { available: false, entries: [] }
    }
    throw new Error(error.message)
  }

  return {
    available: true,
    entries: ((data ?? []) as Record<string, unknown>[]).map(mapPersonalLexiconEntry),
  }
}

/** Resolve for a user, degrading to core-only when the table is absent. */
export async function resolvePersonalLexiconForUser(
  client: SupabaseClient,
  userId: string,
  input: Omit<PersonalLexiconResolutionInput, 'personal'>,
): Promise<{
  available: boolean
  entries: PersonalLexiconEntry[]
  resolution: PersonalLexiconResolution
}> {
  const { available, entries } = await fetchPersonalLexiconEntries(client, userId)
  return {
    available,
    entries,
    resolution: resolvePersonalLexicon({ ...input, personal: entries }),
  }
}

function readFailure(error: PersonalLexiconErrorLike): PersonalLexiconWriteResult {
  if (isMissingPersonalLexiconTable(error)) {
    personalLexiconTableMissing = true
    return {
      ok: false,
      reason: 'missing-table',
      message:
        'The personal lexicon table is not installed yet. Apply supabase/migrations/20261026120000_personal_lexicon.sql.',
    }
  }
  if (error.code === '23505') {
    return {
      ok: false,
      reason: 'conflict',
      message: 'That entry already exists with a different identity. Edit the existing row instead.',
    }
  }
  return { ok: false, reason: 'error', message: error.message ?? 'Personal lexicon write failed.' }
}

function operationFailure(
  reason: PersonalLexiconWriteFailureReason,
  message: string,
): PersonalLexiconWriteResult {
  return { ok: false, reason, message }
}

/**
 * Idempotent create: the upsert conflicts on the natural key, so submitting
 * the same entry twice updates the one row instead of creating a duplicate.
 */
export async function createPersonalLexiconEntry(
  client: SupabaseClient,
  userId: string,
  input: PersonalLexiconEntryInput,
): Promise<PersonalLexiconWriteResult> {
  let row: PersonalLexiconRow
  try {
    row = planPersonalLexiconUpsert(userId, input)
  } catch (error) {
    if (error instanceof PersonalLexiconValidationError) {
      return operationFailure('invalid', error.message)
    }
    throw error
  }

  if (personalLexiconTableMissing) {
    return operationFailure(
      'missing-table',
      'The personal lexicon table is not installed yet. Apply supabase/migrations/20261026120000_personal_lexicon.sql.',
    )
  }

  const { data, error } = await client
    .from(PERSONAL_LEXICON_TABLE)
    .upsert(row, { onConflict: PERSONAL_LEXICON_CONFLICT_TARGET })
    .select(PERSONAL_LEXICON_COLUMNS)
    .single()

  if (error) return readFailure(error)
  if (!data) return operationFailure('error', 'The personal lexicon entry was not returned.')
  return { ok: true, entry: mapPersonalLexiconEntry(data as Record<string, unknown>) }
}

/**
 * Partial update. The existing row is read first so an omitted field keeps its
 * value and `null` explicitly clears an optional one. Recomputes every derived
 * field and can therefore hit the natural-key unique index; that answers 409
 * rather than overwriting an unrelated entry.
 */
export async function updatePersonalLexiconEntry(
  client: SupabaseClient,
  userId: string,
  id: string,
  patch: Partial<PersonalLexiconEntryInput>,
): Promise<PersonalLexiconWriteResult> {
  const entryId = String(id ?? '').trim()
  if (!entryId) return operationFailure('invalid', 'An entry id is required.')

  if (personalLexiconTableMissing) {
    return operationFailure(
      'missing-table',
      'The personal lexicon table is not installed yet. Apply supabase/migrations/20261026120000_personal_lexicon.sql.',
    )
  }

  const { data: current, error: readError } = await client
    .from(PERSONAL_LEXICON_TABLE)
    .select(PERSONAL_LEXICON_COLUMNS)
    .eq('id', entryId)
    .eq('user_id', userId)
    .maybeSingle()

  if (readError) return readFailure(readError)
  if (!current) return operationFailure('not-found', 'That personal lexicon entry is not yours or does not exist.')

  const existing = mapPersonalLexiconEntry(current as Record<string, unknown>)
  const merged: PersonalLexiconEntryInput = {
    surfaceForm: patch.surfaceForm !== undefined ? patch.surfaceForm : existing.surfaceForm,
    language: patch.language !== undefined ? patch.language : existing.language,
    strongsNumber: patch.strongsNumber !== undefined ? patch.strongsNumber : existing.strongsNumber,
    lemma: patch.lemma !== undefined ? patch.lemma : existing.lemma,
    gloss: patch.gloss !== undefined ? patch.gloss : existing.gloss,
    rowKind: patch.rowKind !== undefined ? patch.rowKind : existing.rowKind,
    suppressedGloss:
      patch.suppressedGloss !== undefined ? patch.suppressedGloss : existing.suppressedGloss,
  }

  let row: PersonalLexiconRow
  try {
    row = planPersonalLexiconUpsert(userId, merged)
  } catch (error) {
    if (error instanceof PersonalLexiconValidationError) {
      return operationFailure('invalid', error.message)
    }
    throw error
  }

  // user_id is the ownership filter on the UPDATE, never part of the payload:
  // a user may edit their entry's fields but not hand it to another account.
  const updates = {
    surface_form: row.surface_form,
    normalized_form: row.normalized_form,
    phonetic_key: row.phonetic_key,
    language: row.language,
    strongs_number: row.strongs_number,
    lemma: row.lemma,
    gloss: row.gloss,
    row_kind: row.row_kind,
    suppressed_gloss: row.suppressed_gloss,
  }
  const { data, error } = await client
    .from(PERSONAL_LEXICON_TABLE)
    .update(updates)
    .eq('id', entryId)
    .eq('user_id', userId)
    .select(PERSONAL_LEXICON_COLUMNS)
    .maybeSingle()

  if (error) return readFailure(error)
  if (!data) return operationFailure('not-found', 'That personal lexicon entry is not yours or does not exist.')
  return { ok: true, entry: mapPersonalLexiconEntry(data as Record<string, unknown>) }
}

/** Delete one row, scoped to the signed-in user even though RLS also enforces it. */
export async function deletePersonalLexiconEntry(
  client: SupabaseClient,
  userId: string,
  id: string,
): Promise<PersonalLexiconDeleteResult> {
  const entryId = String(id ?? '').trim()
  if (!entryId) return { ok: false, reason: 'invalid', message: 'An entry id is required.' }

  if (personalLexiconTableMissing) {
    return {
      ok: false,
      reason: 'missing-table',
      message:
        'The personal lexicon table is not installed yet. Apply supabase/migrations/20261026120000_personal_lexicon.sql.',
    }
  }

  const { data, error } = await client
    .from(PERSONAL_LEXICON_TABLE)
    .delete()
    .eq('id', entryId)
    .eq('user_id', userId)
    .select('id')
    .maybeSingle()

  if (error) {
    const failure = readFailure(error)
    return failure.ok
      ? { ok: true }
      : { ok: false, reason: failure.reason, message: failure.message }
  }
  if (!data) {
    return {
      ok: false,
      reason: 'not-found',
      message: 'That personal lexicon entry is not yours or does not exist.',
    }
  }
  return { ok: true }
}

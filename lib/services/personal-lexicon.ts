/**
 * Personal lexicon: a per-user display overlay on the immutable core lexicons.
 *
 * The core corpus (greek_words/hebrew_words/aramaic_words and the Latin
 * catalog) is authoritative and is never written from here. A personal row
 * adds the user's own gloss, suppresses one authoritative core sense, overrides
 * individual display fields of a core entry, or replaces one core entry with
 * the user's own ordered senses (a split). This module has two deliberately
 * separate halves:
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
 * failed round-trip per request or surfacing a 500. Phase 2 is additive, so it
 * caches two narrower absences separately: the phase-2 columns (an override
 * degrades to "not writable" while glosses keep working) and each child table
 * (splits and revisions degrade to "absent"). The flags are never cleared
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
 *      different Strong's entry. It also wins over a SPLIT sense that records
 *      the suppressed core sense as its lineage: hiding a sense hides the
 *      personal copies derived from it.
 *   b. Personal SENSES that target the same form/core entry win. There are
 *      three shapes, in this order:
 *        - a `split` row's ordered senses (position asc), each carrying its
 *          lineage back to the core sense it came from;
 *        - a `gloss` row's text (created_at asc, id asc among several);
 *        - a `gloss` field inside a sparse `override` row.
 *      The layer is `personal` and the core is only exposed as unmerged
 *      `coreFallback` context — never interleaved.
 *   c. A sparse OVERRIDE never replaces the gloss unless it names the `gloss`
 *      field. It answers field by field: every field carries its own layer, so
 *      "gloss is yours, transliteration is core" is expressible. The core value
 *      of every overridden field is returned unmodified next to the personal
 *      one, and a field core leaves empty is reported as an addition rather
 *      than invented as core text.
 *   d. With no personal sense, the surviving core senses are the answer and
 *      the layer is `core`.
 *   e. If suppressions removed every core sense and no personal sense exists,
 *      the answer is empty with layer `suppression` (not a silent fallback to
 *      the core text the user just hid).
 *   f. Otherwise the layer is `none`.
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
 *
 * NATURAL KEYS (phase 2):
 *
 *   - gloss / suppression keep the phase-1 key,
 *     `(user_id, normalized_form, language_key, strongs_key, lemma_key,
 *     row_kind, suppressed_key)`.
 *   - override / split are TARGETED: they must name the core entry by its
 *     canonical key, and two of them are the same entry when the user, the
 *     row kind, the core language and the canonical core key match. Their key
 *     is `(user_id, target_key)`, where `target_key` is a generated column that
 *     is NULL for gloss/suppression rows (so a full unique index constrains
 *     only the targeted kinds and remains a PostgREST `onConflict` target).
 *     The spelling the user typed is deliberately not part of it: a different
 *     transliteration is not a different core entry.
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

export const PERSONAL_LEXICON_ROW_KINDS = ['gloss', 'suppression', 'override', 'split'] as const
export type PersonalLexiconRowKind = (typeof PERSONAL_LEXICON_ROW_KINDS)[number]

/**
 * The display fields a sparse override may change.
 *
 * Deliberately only these three. None of them is an identity: the lemma and the
 * Strong's/Veritas key are what a personal row points at, so overriding them
 * would silently retarget the row at a different core entry. You may change how
 * an entry reads; you may not change which entry it is.
 *
 * `gloss` is stored in the existing `gloss` column; the other two have their own
 * nullable columns, so a row only ever holds the fields the user actually set.
 */
export const PERSONAL_LEXICON_OVERRIDE_FIELDS = [
  'transliteration',
  'part_of_speech',
  'gloss',
] as const
export type PersonalLexiconOverrideField = (typeof PERSONAL_LEXICON_OVERRIDE_FIELDS)[number]

/** Row kinds that must name one core entry by its canonical key. */
export const PERSONAL_LEXICON_TARGETED_ROW_KINDS = ['override', 'split'] as const
export type PersonalLexiconTargetedRowKind =
  (typeof PERSONAL_LEXICON_TARGETED_ROW_KINDS)[number]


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

/**
 * The conflict target for `override` and `split` rows: one row per user per
 * (row kind, core language, canonical core key). `target_key` is a generated
 * column that is NULL for gloss/suppression rows, so the unique index behind
 * this target never constrains them and a plain (non-partial) index can still
 * be inferred by PostgREST's `onConflict`.
 */
export const PERSONAL_LEXICON_TARGETED_CONFLICT_TARGET = 'user_id,target_key'

export const PERSONAL_LEXICON_SPLIT_SENSES_TABLE = 'personal_lexicon_split_senses'
export const PERSONAL_LEXICON_REVISIONS_TABLE = 'personal_lexicon_revisions'

/** The split-sense replacement RPC defined by the phase-2 migration. */
export const PERSONAL_LEXICON_REPLACE_SPLIT_SENSES_RPC =
  'personal_lexicon_replace_split_senses'

/**
 * The phase-1 column set. Still the fallback select when the phase-2 columns
 * are absent, so an un-migrated database keeps serving glosses and
 * suppressions instead of failing the whole overlay.
 */
export const PERSONAL_LEXICON_COLUMNS =
  'id, user_id, surface_form, normalized_form, phonetic_key, language, strongs_number, lemma, gloss, row_kind, suppressed_gloss, created_at, updated_at'

/** Phase 2 adds the sparse-override payload and its provenance. */
export const PERSONAL_LEXICON_PHASE2_COLUMNS = `${PERSONAL_LEXICON_COLUMNS}, overridden_fields, override_transliteration, override_part_of_speech`

export const PERSONAL_LEXICON_SPLIT_SENSE_COLUMNS =
  'id, user_id, entry_id, position, gloss, core_sense_index, core_sense_text, created_at, updated_at'

export const PERSONAL_LEXICON_REVISION_COLUMNS =
  'id, user_id, entry_id, revision, change_kind, gloss, snapshot, created_at'

/** A core candidate as the caller already matched it. Senses are authoritative and ordered. */
export interface CoreLexiconCandidate {
  strongsNumber?: string | null
  lemma?: string | null
  language?: PersonalLexiconLanguage | null
  senses: readonly string[]
  /**
   * The core entry's own transliteration and part of speech, when the caller
   * has them. Used only to report field-level provenance for a sparse override;
   * the resolver never derives one from the other or invents a missing value.
   */
  transliteration?: string | null
  partOfSpeech?: string | null
}

/** One sense the user wrote inside a split, with the core sense it came from. */
export interface PersonalLexiconSplitSenseInput {
  gloss: string
  /** 0-based index into the core candidate's `senses`, when known. */
  coreSenseIndex?: number | null
  /** The core sense text at write time, kept as a citation even if core changes. */
  coreSenseText?: string | null
}

export interface PersonalLexiconSplitSense {
  id: string
  entryId: string
  /** Display position inside the split, 0-based. Stable and user-controlled. */
  position: number
  gloss: string
  coreSenseIndex: number | null
  coreSenseText: string | null
  createdAt: string
  updatedAt: string
}

export interface PersonalLexiconEntryInput {
  surfaceForm: string
  language?: PersonalLexiconLanguage | null
  strongsNumber?: string | null
  lemma?: string | null
  gloss?: string | null
  rowKind?: PersonalLexiconRowKind
  suppressedGloss?: string | null
  /** For `override`: exactly the fields this row replaces. */
  overriddenFields?: readonly string[] | null
  overrideTransliteration?: string | null
  overridePartOfSpeech?: string | null
  /** For `split`: the ordered senses. Array order becomes the display order. */
  splitSenses?: readonly PersonalLexiconSplitSenseInput[] | null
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
  /** For `override`: which display fields this row replaces. Empty otherwise. */
  overriddenFields?: PersonalLexiconOverrideField[]
  overrideTransliteration?: string | null
  overridePartOfSpeech?: string | null
  /** For `split`: ordered senses. Empty for every other row kind. */
  splitSenses?: readonly PersonalLexiconSplitSense[]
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
  overridden_fields: string[]
  override_transliteration: string | null
  override_part_of_speech: string | null
}

export interface ResolvedLexiconSense {
  text: string
  layer: 'personal' | 'core'
  entryId: string | null
  strongsNumber: string | null
  lemma: string | null
  /** For a split sense: its stable display position inside the split. */
  position?: number
  /**
   * For a split sense: the core sense it was derived from. `index` is the
   * 0-based position in the core entry's sense list at write time; `text` is the
   * citation kept with it. Both may be null when the user split from the whole
   * entry without naming a sense.
   */
  derivedFrom?: { index: number | null; text: string | null }
}

/**
 * One display field's provenance. Present for every overridable field as soon
 * as a sparse override applies, so a reader can see "gloss is yours,
 * transliteration is core" rather than one row-level badge.
 */
export interface ResolvedLexiconField {
  field: PersonalLexiconOverrideField
  /** The value to display: the user's when `layer` is personal, core's otherwise. */
  value: string
  layer: 'personal' | 'core'
  /** The core entry's value, unmodified. Empty when core has none. */
  coreValue: string
  /**
   * True when the user supplies a value for a field the core entry leaves
   * empty. The value is theirs and is labelled as an addition, never presented
   * as core text and never invented.
   */
  addedToCore: boolean
  /** The override row that supplied this value, when `layer` is personal. */
  entryId: string | null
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
  /**
   * Field-level provenance, present only when a sparse `override` applies.
   * Empty for every other resolution, so phase-1 payloads are unchanged.
   */
  fields: ResolvedLexiconField[]
  /**
   * Personal rows that supplied a displayed sense or a displayed field. An
   * override of the transliteration alone is in here even though the gloss is
   * still core: the entry is affected and the caller must label it.
   */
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
  /**
   * The core entry's own transliteration and part of speech, when the display
   * path has them. Optional: a caller that only knows the gloss gets
   * gloss-only field provenance, never a guess at the other fields.
   */
  transliteration?: string | null
  partOfSpeech?: string | null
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
  /** Every displayed sense, personal or core, in order. One entry per core sight. */
  senses: ResolvedLexiconSense[]
  /** Field-level provenance for a sparse override; empty otherwise. */
  fields: ResolvedLexiconField[]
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

export function isTargetedRowKind(value: unknown): value is PersonalLexiconTargetedRowKind {
  return (
    typeof value === 'string' &&
    (PERSONAL_LEXICON_TARGETED_ROW_KINDS as readonly string[]).includes(value)
  )
}

/**
 * The canonical core key a targeted row points at. Mirrors the generated
 * `target_key` column in the phase-2 migration: the Strong's/Veritas id when
 * present, otherwise the normalised lemma. A targeted row must carry one of
 * them, which the planner enforces before this is ever called.
 */
function targetedCoreKey(strongsNumber: string | null | undefined, lemma: string | null | undefined): string {
  const strongs = (strongsNumber ?? '').trim().toUpperCase()
  if (strongs) return `S:${strongs}`
  return `L:${(lemma ?? '').trim().toLowerCase()}`
}

/**
 * The stable natural key used by tests and callers that need to reason about
 * idempotency. It mirrors the generated key columns in PostgreSQL: NULL
 * becomes '', Strong's ids upper-case, lemma and suppressed gloss lower-case.
 *
 * `override` and `split` rows use their own key, `(user, row kind, core
 * language, canonical core key)`, because the spelling the user typed is not
 * part of their identity. See the NATURAL KEYS note at the top of this file.
 */
export function personalLexiconNaturalKey(
  row: Pick<
    PersonalLexiconRow,
    'user_id' | 'normalized_form' | 'language' | 'strongs_number' | 'lemma' | 'row_kind' | 'suppressed_gloss'
  >,
): string {
  if (isTargetedRowKind(row.row_kind)) {
    return [
      row.user_id,
      row.row_kind,
      row.language ?? '',
      targetedCoreKey(row.strongs_number, row.lemma),
    ].join('\u0000')
  }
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

/** The user's ordered split senses, canonicalised and position-numbered. */
export function planPersonalLexiconSplitSenses(
  senses: readonly PersonalLexiconSplitSenseInput[] | null | undefined,
): Array<{ position: number; gloss: string; core_sense_index: number | null; core_sense_text: string | null }> {
  const list = Array.isArray(senses) ? senses : []
  if (list.length === 0) {
    throw new PersonalLexiconValidationError('A split needs at least one sense.')
  }
  if (list.length > 24) {
    throw new PersonalLexiconValidationError('A split may have at most 24 senses.')
  }
  return list.map((sense, position) => {
    const gloss = cleanText(sense?.gloss)
    if (!gloss) {
      throw new PersonalLexiconValidationError(`Sense ${position + 1} needs gloss text.`)
    }
    if (gloss.length > 2000) {
      throw new PersonalLexiconValidationError(`Sense ${position + 1} may be at most 2000 characters.`)
    }
    const index =
      sense.coreSenseIndex === undefined || sense.coreSenseIndex === null
        ? null
        : Number(sense.coreSenseIndex)
    if (index !== null && (!Number.isInteger(index) || index < 0)) {
      throw new PersonalLexiconValidationError(
        `Sense ${position + 1} has an invalid core sense index.`,
      )
    }
    const text = cleanText(sense.coreSenseText)
    if (text && text.length > 500) {
      throw new PersonalLexiconValidationError(
        `Sense ${position + 1} cites too much core text (500 characters maximum).`,
      )
    }
    return {
      position,
      gloss,
      core_sense_index: index,
      core_sense_text: text,
    }
  })
}

/**
 * Turn untrusted JSON into an input the planner can judge.
 *
 * This is deliberately not a schema validator with its own rules: it only
 * refuses values of the wrong *type*, so a number or an object can never be
 * coerced into a string and stored. Every domain rule (a gloss is required, a
 * core key is required, the fields must match the values) stays in
 * `planPersonalLexiconUpsert`, which is the single place the API and the
 * database agree.
 */
export function personalLexiconInputFromJson(value: unknown): PersonalLexiconEntryInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new PersonalLexiconValidationError('Expected a JSON object.')
  }
  const body = value as Record<string, unknown>
  const text = (key: string): string | null | undefined => {
    const raw = body[key]
    if (raw === undefined) return undefined
    if (raw === null) return null
    if (typeof raw !== 'string') {
      throw new PersonalLexiconValidationError(`"${key}" must be a string or null.`)
    }
    return raw
  }
  const optionalText = (key: string): string | null => text(key) ?? null

  const rowKind = body.rowKind
  if (rowKind !== undefined && typeof rowKind !== 'string') {
    throw new PersonalLexiconValidationError('"rowKind" must be a string.')
  }

  const fields = body.overriddenFields
  if (
    fields !== undefined &&
    fields !== null &&
    (!Array.isArray(fields) || fields.some((item) => typeof item !== 'string'))
  ) {
    throw new PersonalLexiconValidationError('"overriddenFields" must be an array of strings.')
  }

  const rawSenses = body.splitSenses
  let splitSenses: PersonalLexiconSplitSenseInput[] | null | undefined
  if (rawSenses === null) {
    splitSenses = null
  } else if (rawSenses === undefined) {
    splitSenses = undefined
  } else {
    if (!Array.isArray(rawSenses)) {
      throw new PersonalLexiconValidationError('"splitSenses" must be an array.')
    }
    splitSenses = rawSenses.map((item, index) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        throw new PersonalLexiconValidationError(`Sense ${index + 1} must be an object.`)
      }
      const sense = item as Record<string, unknown>
      if (typeof sense.gloss !== 'string') {
        throw new PersonalLexiconValidationError(`Sense ${index + 1} needs gloss text.`)
      }
      const coreSenseIndex = sense.coreSenseIndex
      if (
        coreSenseIndex !== undefined &&
        coreSenseIndex !== null &&
        (typeof coreSenseIndex !== 'number' || !Number.isInteger(coreSenseIndex))
      ) {
        throw new PersonalLexiconValidationError(
          `Sense ${index + 1} has an invalid core sense index.`,
        )
      }
      const coreSenseText = sense.coreSenseText
      if (coreSenseText !== undefined && coreSenseText !== null && typeof coreSenseText !== 'string') {
        throw new PersonalLexiconValidationError(
          `Sense ${index + 1} has invalid core sense text.`,
        )
      }
      return {
        gloss: sense.gloss,
        coreSenseIndex: (coreSenseIndex as number | null | undefined) ?? null,
        coreSenseText: (coreSenseText as string | null | undefined) ?? null,
      }
    })
  }

  const language = text('language')
  const surfaceForm = text('surfaceForm')
  return {
    surfaceForm: surfaceForm ?? '',
    language: language === undefined ? null : (language as PersonalLexiconEntryInput['language']),
    strongsNumber: optionalText('strongsNumber'),
    lemma: optionalText('lemma'),
    gloss: optionalText('gloss'),
    ...(rowKind === undefined ? {} : { rowKind: rowKind as PersonalLexiconEntryInput['rowKind'] }),
    suppressedGloss: optionalText('suppressedGloss'),
    overriddenFields: Array.isArray(fields) ? (fields as string[]) : null,
    overrideTransliteration: optionalText('overrideTransliteration'),
    overridePartOfSpeech: optionalText('overridePartOfSpeech'),
    ...(splitSenses === undefined ? {} : { splitSenses }),
  }
}

/**
 * Validate and canonicalise a create/update payload. Pure: no database, no
 * clock, no generated key columns. Throws PersonalLexiconValidationError for
 * a payload a CHECK constraint would reject, so the API can answer 400 rather
 * than 500.
 *
 * Phase-2 rules worth knowing:
 *
 *   - `override` and `split` must name the core entry by its canonical key
 *     (a Strong's/Veritas id) AND its core language. A spelling cannot identify
 *     an entry, and Hebrew H4430 is not Aramaic H4430.
 *   - An override must set at least one field, may not set a field it does not
 *     declare, and may not set a field to empty. "Deliberately blank" is not a
 *     value this overlay can express: in a sparse projection an empty string is
 *     indistinguishable from "no opinion", and silently deleting core text is
 *     not what a projection is for.
 *   - A split's array order becomes its display order, so ordering is explicit
 *     rather than insertion order.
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

  const overriddenFields = planOverrideFields(rowKind, input, gloss)

  // Only a split owns senses. Silently dropping them on a gloss/suppression
  // would let a caller believe they wrote something that was never stored.
  const requestedSenses = Array.isArray(input.splitSenses) ? input.splitSenses : []
  if (rowKind !== 'split' && requestedSenses.length > 0) {
    throw new PersonalLexiconValidationError(
      'Only a split can carry split senses.',
    )
  }

  if (rowKind === 'override' || rowKind === 'split') {
    if (!strongsNumber) {
      throw new PersonalLexiconValidationError(
        'An override or split must name the core entry by its Strong\u2019s or Veritas lemma id.',
      )
    }
    if (!isCoreLexiconLanguage(language)) {
      throw new PersonalLexiconValidationError(
        'An override or split must name the core language (Greek, Hebrew, Aramaic or Latin).',
      )
    }
    if (!/^[GHL][0-9]{1,6}$/i.test(strongsNumber)) {
      throw new PersonalLexiconValidationError(
        'That core key is not a Strong\u2019s number or Veritas lemma id.',
      )
    }
  }
  if (rowKind === 'split') planPersonalLexiconSplitSenses(input.splitSenses)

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
    gloss: rowKind === 'gloss' || overriddenFields.includes('gloss') ? gloss : null,
    row_kind: rowKind,
    suppressed_gloss: rowKind === 'suppression' ? suppressedGloss : null,
    overridden_fields: overriddenFields,
    override_transliteration:
      rowKind === 'override' && overriddenFields.includes('transliteration')
        ? cleanText(input.overrideTransliteration)
        : null,
    override_part_of_speech:
      rowKind === 'override' && overriddenFields.includes('part_of_speech')
        ? cleanText(input.overridePartOfSpeech)
        : null,
  }
}

/**
 * Which fields an override declares, validated against what it supplies.
 *
 * Only an override may declare fields; every other kind must declare none (a
 * CHECK constraint enforces the same shape). A declared field must carry a
 * non-empty value, and a value for an undeclared field is rejected rather than
 * silently dropped: the row would otherwise claim to inherit core for a field
 * it actually holds text for.
 */
function planOverrideFields(
  rowKind: PersonalLexiconRowKind,
  input: PersonalLexiconEntryInput,
  gloss: string | null,
): PersonalLexiconOverrideField[] {
  const raw = Array.isArray(input.overriddenFields) ? input.overriddenFields : []
  const fields: PersonalLexiconOverrideField[] = []
  for (const value of raw) {
    if (!(PERSONAL_LEXICON_OVERRIDE_FIELDS as readonly string[]).includes(String(value))) {
      throw new PersonalLexiconValidationError(`Unknown override field: ${String(value)}.`)
    }
    const field = String(value) as PersonalLexiconOverrideField
    if (!fields.includes(field)) fields.push(field)
  }

  if (rowKind !== 'override') {
    if (fields.length > 0) {
      throw new PersonalLexiconValidationError('Only an override can declare overridden fields.')
    }
    if (cleanText(input.overrideTransliteration) || cleanText(input.overridePartOfSpeech)) {
      throw new PersonalLexiconValidationError('Only an override can carry field values.')
    }
    return []
  }

  if (fields.length === 0) {
    throw new PersonalLexiconValidationError('An override must change at least one field.')
  }
  const provided: Record<PersonalLexiconOverrideField, string | null> = {
    transliteration: cleanText(input.overrideTransliteration),
    part_of_speech: cleanText(input.overridePartOfSpeech),
    gloss,
  }
  for (const field of PERSONAL_LEXICON_OVERRIDE_FIELDS) {
    const value = provided[field]
    if (fields.includes(field) && !value) {
      throw new PersonalLexiconValidationError(
        `The override declares "${field}" but supplies no value for it.`,
      )
    }
    if (!fields.includes(field) && value) {
      throw new PersonalLexiconValidationError(
        `The override supplies "${field}" but does not declare it in overridden fields.`,
      )
    }
  }
  // Canonical field order, not the order the caller happened to send. Two
  // requests naming the same fields are the same row, so a re-save cannot look
  // like an edit (and cannot write a needless revision) just because the array
  // was permuted.
  return PERSONAL_LEXICON_OVERRIDE_FIELDS.filter((field) => fields.includes(field))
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
  // Suppressed sense text per core candidate, so a split sense can be matched
  // against the sense it derives from without exposing a candidate index in the
  // public `SuppressedCoreSense` shape (which phase-1 callers already consume).
  const suppressedTextKeys: Array<Set<string>> = core.map(() => new Set<string>())

  core.forEach((candidate, index) => {
    for (const raw of candidate.senses) {
      const text = raw.trim()
      if (!text) continue
      const suppressor = suppressionsByCandidate[index].find((entry) =>
        suppressionHidesSense(entry, text),
      )
      if (suppressor) {
        effectiveSuppressions.add(suppressor.id)
        suppressedTextKeys[index].add(normalizeLexiconForm(text))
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

  const applies = (entry: PersonalLexiconEntry): boolean =>
    !languagesConflict(entry.language, lookupLanguage) &&
    personalEntryApplies(entry, core, lookupForm, lookupStrongs, lookupLemma)

  const splitSenses: PersonalSenseCandidate[] = []
  for (const entry of personal) {
    if (entry.rowKind !== 'split' || !applies(entry)) continue
    if (hasCoreLink(entry) && !isTargetStillPresent(entry, core)) continue
    const candidateIndex = core.findIndex((candidate) => entryTargetsCandidate(entry, candidate))
    const suppressed = candidateIndex >= 0 ? suppressedTextKeys[candidateIndex] : null
    const senses = [...(entry.splitSenses ?? [])].sort((left, right) => left.position - right.position)
    for (const sense of senses) {
      const text = sense.gloss.trim()
      if (!text) continue
      const derivedFrom = splitLineage(sense, candidateIndex >= 0 ? core[candidateIndex] : null)
      // A suppression wins over a gloss for the same sense: a split sense that
      // records the hidden core sense as its lineage is hidden with it.
      const lineageKey = normalizeLexiconForm(derivedFrom.text ?? '')
      if (suppressed && lineageKey && suppressed.has(lineageKey)) continue
      splitSenses.push({
        kind: 'split',
        position: sense.position,
        entry,
        sense: {
          text,
          layer: 'personal',
          entryId: entry.id,
          strongsNumber: cleanText(entry.strongsNumber),
          lemma: cleanText(entry.lemma),
          position: sense.position,
          ...(derivedFrom.index !== null || derivedFrom.text
            ? { derivedFrom }
            : {}),
        },
      })
    }
  }

  const glossSenses: PersonalSenseCandidate[] = personal
    .filter((entry) => entry.rowKind === 'gloss' && applies(entry))
    .map((entry) => ({
      kind: 'gloss' as const,
      position: 0,
      entry,
      sense: {
        text: (entry.gloss ?? '').trim(),
        layer: 'personal' as const,
        entryId: entry.id,
        strongsNumber: cleanText(entry.strongsNumber),
        lemma: cleanText(entry.lemma),
      },
    }))
    .filter((candidate) => candidate.sense.text.length > 0)

  const overrideEntry = personal.find(
    (entry) =>
      entry.rowKind === 'override' &&
      (entry.overriddenFields ?? []).length > 0 &&
      applies(entry) &&
      // Like a split, an override edits ONE core entry. A lookup that carries
      // the right Strong's number but a different core candidate must not make
      // it report that other entry's fields as "core".
      isTargetStillPresent(entry, core),
  ) ?? null

  const overrideSenses: PersonalSenseCandidate[] = []
  if (overrideEntry && (overrideEntry.overriddenFields ?? []).includes('gloss')) {
    const text = (overrideEntry.gloss ?? '').trim()
    if (text) {
      overrideSenses.push({
        kind: 'override',
        position: 0,
        entry: overrideEntry,
        sense: {
          text,
          layer: 'personal',
          entryId: overrideEntry.id,
          strongsNumber: cleanText(overrideEntry.strongsNumber),
          lemma: cleanText(overrideEntry.lemma),
        },
      })
    }
  }

  const personalSenses = [...splitSenses, ...glossSenses, ...overrideSenses].map(
    (candidate) => candidate.sense,
  )

  const fields = overrideEntry
    ? buildFieldProvenance(
        overrideEntry,
        core.find((candidate) => entryTargetsCandidate(overrideEntry, candidate)) ?? null,
      )
    : []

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
    fields,
    personalEntryIds: unique([
      ...personalSenses.map((sense) => sense.entryId),
      ...fields.filter((field) => field.layer === 'personal').map((field) => field.entryId),
    ]),
    suppressionEntryIds: [...effectiveSuppressions].sort(),
  }
}

interface PersonalSenseCandidate {
  kind: 'split' | 'gloss' | 'override'
  position: number
  entry: PersonalLexiconEntry
  sense: ResolvedLexiconSense
}

/**
 * A targeted row (override/split) is only meaningful for a core entry the
 * caller actually matched. Unlike a gloss, which may answer a link the caller
 * could not resolve, the whole point of a targeted row is to edit or replace
 * one specific entry; answering a different one would be a silent mismatch.
 */
function isTargetStillPresent(
  entry: PersonalLexiconEntry,
  core: readonly CoreLexiconCandidate[],
): boolean {
  if (core.length === 0) return true
  return core.some((candidate) => entryTargetsCandidate(entry, candidate))
}

/**
 * The core sense a split sense cites.
 *
 * The stored `core_sense_text` snapshot is the reference the user actually
 * split from, so it wins. Resolving `coreSenseIndex` against the live list
 * instead would re-point the citation silently whenever a core entry's senses
 * are reordered upstream: the index would still exist, so nothing fails, and
 * the citation would name a different sense than the user chose. The index is
 * still reported for a caller that wants the current position, and the live
 * text is the fallback only for rows written before the snapshot was stored.
 */
function splitLineage(
  sense: PersonalLexiconSplitSense,
  candidate: CoreLexiconCandidate | null,
): { index: number | null; text: string | null } {
  const index =
    sense.coreSenseIndex !== null && Number.isInteger(sense.coreSenseIndex) && sense.coreSenseIndex >= 0
      ? sense.coreSenseIndex
      : null
  const snapshot = cleanText(sense.coreSenseText)
  const live = index !== null ? candidate?.senses[index] : undefined
  const text = snapshot ?? cleanText(live)
  return { index, text }
}

/**
 * Field-level provenance for a sparse override.
 *
 * Every overridable field is reported, not just the ones the user changed, so
 * "gloss is yours, transliteration is core" is visible rather than implied.
 * `coreValue` is the core entry's value untouched; `value` is what belongs on
 * screen. A field core leaves empty and the user fills is `addedToCore` — the
 * UI says "yours (new)" instead of pretending core said it.
 */
function buildFieldProvenance(
  entry: PersonalLexiconEntry,
  candidate: CoreLexiconCandidate | null,
): ResolvedLexiconField[] {
  const declared = entry.overriddenFields ?? []
  if (declared.length === 0) return []
  const coreValues: Record<PersonalLexiconOverrideField, string> = {
    transliteration: (candidate?.transliteration ?? '').trim(),
    part_of_speech: (candidate?.partOfSpeech ?? '').trim(),
    // The whole core entry, unmodified: a suppression changes what is DISPLAYED
    // but it does not rewrite the core text this field is quoting. When the
    // caller supplied no matching core candidate there is no core value to
    // quote, and inventing one from another entry would be a lie.
    gloss: (candidate?.senses ?? [])
      .map((sense) => sense.trim())
      .filter(Boolean)
      .join(' | '),
  }
  const personalValues: Record<PersonalLexiconOverrideField, string> = {
    transliteration: (entry.overrideTransliteration ?? '').trim(),
    part_of_speech: (entry.overridePartOfSpeech ?? '').trim(),
    gloss: (entry.gloss ?? '').trim(),
  }

  return PERSONAL_LEXICON_OVERRIDE_FIELDS.map((field) => {
    const coreValue = coreValues[field]
    const personalValue = personalValues[field]
    const personal = declared.includes(field) && personalValue.length > 0
    return {
      field,
      value: personal ? personalValue : coreValue,
      layer: personal ? ('personal' as const) : ('core' as const),
      coreValue,
      addedToCore: personal && coreValue.length === 0,
      entryId: personal ? entry.id : null,
    }
  })
}

function personalEntryApplies(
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
 *
 * A split returns N senses for ONE occurrence. The caller must render them
 * inside one word, not as N words — see components/personal-lexicon.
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
        transliteration: word.transliteration ?? null,
        partOfSpeech: word.partOfSpeech ?? null,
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
    senses: resolution.senses,
    fields: resolution.fields,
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
  | 'missing-schema'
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

/**
 * True when a query failed because the *phase-2 columns* are absent: the base
 * table exists (phase 1 landed) but `overridden_fields` et al. do not. That is
 * a different degradation from a missing table: glosses and suppressions keep
 * working, and only the new row kinds are unavailable.
 */
export function isMissingPersonalLexiconPhase2Column(
  error: PersonalLexiconErrorLike | null | undefined,
): boolean {
  if (!error) return false
  if (error.code !== '42703' && error.code !== 'PGRST204') return false
  const message = (error.message ?? '').toLowerCase()
  return (
    message.includes('overridden_fields') ||
    message.includes('override_transliteration') ||
    message.includes('override_part_of_speech') ||
    message.includes('target_key') ||
    message.includes(PERSONAL_LEXICON_TABLE)
  )
}

/** True when a related phase-2 table (split senses, revisions) is absent. */
export function isMissingPersonalLexiconRelation(
  error: PersonalLexiconErrorLike | null | undefined,
  table: string,
): boolean {
  if (!error) return false
  const message = (error.message ?? '').toLowerCase()
  if (!message.includes(table.toLowerCase())) return false
  if (error.code === '42P01' || error.code === 'PGRST205') return true
  return /relation\b[^\n]*\bdoes not exist\b|schema cache|does not exist/.test(message)
}

/** True when the phase-2 replacement RPC is absent from the schema cache. */
export function isMissingPersonalLexiconRpc(
  error: PersonalLexiconErrorLike | null | undefined,
): boolean {
  if (!error) return false
  const message = (error.message ?? '').toLowerCase()
  if (error.code === 'PGRST202') return true
  return (
    message.includes(PERSONAL_LEXICON_REPLACE_SPLIT_SENSES_RPC) &&
    /schema cache|does not exist|could not find/.test(message)
  )
}

let personalLexiconTableMissing = false
let personalLexiconPhase2Missing = false
let personalLexiconSplitSensesMissing = false
let personalLexiconRevisionsMissing = false

/** For diagnostics: true once this process has learned the table is absent. */
export function isPersonalLexiconTableMissingForProcess(): boolean {
  return personalLexiconTableMissing
}

/** For diagnostics: true once this process has learned the phase-2 columns are absent. */
export function isPersonalLexiconPhase2MissingForProcess(): boolean {
  return personalLexiconPhase2Missing
}

/** For diagnostics: true once this process has learned the split-sense table is absent. */
export function isPersonalLexiconSplitSensesMissingForProcess(): boolean {
  return personalLexiconSplitSensesMissing
}

/** For diagnostics: true once this process has learned the revisions table is absent. */
export function isPersonalLexiconRevisionsMissingForProcess(): boolean {
  return personalLexiconRevisionsMissing
}

/**
 * Clear the per-process absence cache. Only needed after an operator applies
 * the migration to a running process (tests use it between cases). Normally a
 * deploy/restart is the reset. Clears every phase-2 absence too, because they
 * are learned from the same schema.
 */
export function resetPersonalLexiconTableCache(): void {
  personalLexiconTableMissing = false
  personalLexiconPhase2Missing = false
  personalLexiconSplitSensesMissing = false
  personalLexiconRevisionsMissing = false
}

function entryColumns(): string {
  return personalLexiconPhase2Missing
    ? PERSONAL_LEXICON_COLUMNS
    : PERSONAL_LEXICON_PHASE2_COLUMNS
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
    rowKind: isPersonalLexiconRowKind(row.row_kind) ? row.row_kind : 'gloss',
    suppressedGloss: cleanText(
      typeof row.suppressed_gloss === 'string' ? row.suppressed_gloss : null,
    ),
    overriddenFields: mapOverrideFields(row.overridden_fields),
    overrideTransliteration: cleanText(
      typeof row.override_transliteration === 'string' ? row.override_transliteration : null,
    ),
    overridePartOfSpeech: cleanText(
      typeof row.override_part_of_speech === 'string' ? row.override_part_of_speech : null,
    ),
    splitSenses: [],
    createdAt: String(row.created_at ?? ''),
    updatedAt: String(row.updated_at ?? ''),
  }
}

export function isPersonalLexiconRowKind(value: unknown): value is PersonalLexiconRowKind {
  return (
    typeof value === 'string' &&
    (PERSONAL_LEXICON_ROW_KINDS as readonly string[]).includes(value)
  )
}

function mapOverrideFields(value: unknown): PersonalLexiconOverrideField[] {
  if (!Array.isArray(value)) return []
  const fields: PersonalLexiconOverrideField[] = []
  for (const item of value) {
    if (
      typeof item === 'string' &&
      (PERSONAL_LEXICON_OVERRIDE_FIELDS as readonly string[]).includes(item) &&
      !fields.includes(item as PersonalLexiconOverrideField)
    ) {
      fields.push(item as PersonalLexiconOverrideField)
    }
  }
  return fields
}

export function mapPersonalLexiconSplitSense(row: Record<string, unknown>): PersonalLexiconSplitSense {
  const index = Number(row.core_sense_index)
  return {
    id: String(row.id ?? ''),
    entryId: String(row.entry_id ?? ''),
    position: Number.isFinite(Number(row.position)) ? Number(row.position) : 0,
    gloss: String(row.gloss ?? '').trim(),
    coreSenseIndex: Number.isInteger(index) && index >= 0 ? index : null,
    coreSenseText: cleanText(typeof row.core_sense_text === 'string' ? row.core_sense_text : null),
    createdAt: String(row.created_at ?? ''),
    updatedAt: String(row.updated_at ?? ''),
  }
}


/**
 * All personal rows for one user, oldest first (matching the resolver's
 * tiebreak). A missing table returns `available: false` with no rows; any
 * other error throws so a real failure is not disguised as core-only.
 *
 * Phase 2 adds two reads at most, and both are per *call*, not per verse:
 * the entry select (with a one-time fallback to the phase-1 columns when the
 * phase-2 columns are absent) and, only for a user who actually has a split,
 * one select of their split senses. A user with no splits pays nothing.
 */
export async function fetchPersonalLexiconEntries(
  client: SupabaseClient,
  userId: string,
): Promise<PersonalLexiconListResult> {
  const owner = String(userId ?? '').trim()
  if (!owner) throw new Error('A user id is required.')

  if (personalLexiconTableMissing) return { available: false, entries: [] }

  const selectEntries = async (columns: string) =>
    client
      .from(PERSONAL_LEXICON_TABLE)
      .select(columns)
      .eq('user_id', owner)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })

  let result = await selectEntries(entryColumns())
  if (result.error && !personalLexiconPhase2Missing && isMissingPersonalLexiconPhase2Column(result.error)) {
    // The base table exists, the phase-2 columns do not: serve glosses and
    // suppressions from the phase-1 shape and remember the absence.
    personalLexiconPhase2Missing = true
    result = await selectEntries(PERSONAL_LEXICON_COLUMNS)
  }

  if (result.error) {
    if (isMissingPersonalLexiconTable(result.error)) {
      personalLexiconTableMissing = true
      return { available: false, entries: [] }
    }
    throw new Error(result.error.message)
  }

  const entries = ((result.data ?? []) as unknown as Record<string, unknown>[]).map(mapPersonalLexiconEntry)
  await attachSplitSenses(client, owner, entries)
  return { available: true, entries }
}

/**
 * One entry, scoped to its owner. Used by the write routes so a guessed id can
 * never read another user's row even before RLS is considered.
 */
export async function fetchPersonalLexiconEntry(
  client: SupabaseClient,
  userId: string,
  id: string,
): Promise<PersonalLexiconEntry | null> {
  const owner = String(userId ?? '').trim()
  const entryId = String(id ?? '').trim()
  if (!owner) throw new Error('A user id is required.')
  if (!entryId) return null
  if (personalLexiconTableMissing) return null

  const { data, error } = await client
    .from(PERSONAL_LEXICON_TABLE)
    .select(entryColumns())
    .eq('id', entryId)
    .eq('user_id', owner)
    .maybeSingle()

  if (error) {
    if (isMissingPersonalLexiconTable(error)) {
      personalLexiconTableMissing = true
      return null
    }
    throw new Error(error.message)
  }
  if (!data) return null
  const entries = [mapPersonalLexiconEntry(data as unknown as Record<string, unknown>)]
  await attachSplitSenses(client, owner, entries)
  return entries[0] ?? null
}

/**
 * Attach each split row's ordered senses, one query for the whole call.
 *
 * A split row with no senses is ignored by the resolver (it contributes no
 * personal sense, so core answers). That is the honest degradation when the
 * child table is missing: a half-written split never displays as an empty word.
 */
async function attachSplitSenses(
  client: SupabaseClient,
  owner: string,
  entries: PersonalLexiconEntry[],
): Promise<void> {
  if (!entries.some((entry) => entry.rowKind === 'split')) return
  if (personalLexiconSplitSensesMissing) return

  const { data, error } = await client
    .from(PERSONAL_LEXICON_SPLIT_SENSES_TABLE)
    .select(PERSONAL_LEXICON_SPLIT_SENSE_COLUMNS)
    .eq('user_id', owner)
    .order('position', { ascending: true })

  if (error) {
    if (isMissingPersonalLexiconRelation(error, PERSONAL_LEXICON_SPLIT_SENSES_TABLE)) {
      personalLexiconSplitSensesMissing = true
      return
    }
    throw new Error(error.message)
  }

  const byEntry = new Map<string, PersonalLexiconSplitSense[]>()
  for (const row of (data ?? []) as unknown as Record<string, unknown>[]) {
    const sense = mapPersonalLexiconSplitSense(row)
    if (!sense.entryId) continue
    const list = byEntry.get(sense.entryId) ?? []
    list.push(sense)
    byEntry.set(sense.entryId, list)
  }

  for (const entry of entries) {
    if (entry.rowKind !== 'split') continue
    const senses = byEntry.get(entry.id)
    entry.splitSenses = senses
      ? [...senses].sort((left, right) => left.position - right.position)
      : []
  }
}

/** One revision row: the entry exactly as it was before an edit. */
export interface PersonalLexiconRevision {
  id: string
  entryId: string
  revision: number
  changeKind: string
  /** The gloss text before the edit (null when there was none). */
  gloss: string | null
  /** The full prior row, plus its split senses, as JSON. */
  snapshot: Record<string, unknown>
  createdAt: string
}

/**
 * The user's own history for one entry. Written by the phase-2 trigger, so
 * every UPDATE keeps the previous gloss text whether it came from this service
 * or from SQL. A missing table answers `available: false` with no history.
 */
export async function fetchPersonalLexiconRevisions(
  client: SupabaseClient,
  userId: string,
  entryId: string,
): Promise<{ available: boolean; revisions: PersonalLexiconRevision[] }> {
  const owner = String(userId ?? '').trim()
  const id = String(entryId ?? '').trim()
  if (!owner) throw new Error('A user id is required.')
  if (!id || personalLexiconRevisionsMissing) return { available: false, revisions: [] }

  const { data, error } = await client
    .from(PERSONAL_LEXICON_REVISIONS_TABLE)
    .select(PERSONAL_LEXICON_REVISION_COLUMNS)
    .eq('entry_id', id)
    .eq('user_id', owner)
    .order('revision', { ascending: false })

  if (error) {
    if (isMissingPersonalLexiconRelation(error, PERSONAL_LEXICON_REVISIONS_TABLE)) {
      personalLexiconRevisionsMissing = true
      return { available: false, revisions: [] }
    }
    throw new Error(error.message)
  }

  return {
    available: true,
    revisions: ((data ?? []) as unknown as Record<string, unknown>[]).map((row) => ({
      id: String(row.id ?? ''),
      entryId: String(row.entry_id ?? ''),
      revision: Number(row.revision) || 0,
      changeKind: String(row.change_kind ?? 'edit'),
      gloss: cleanText(typeof row.gloss === 'string' ? row.gloss : null),
      snapshot:
        row.snapshot && typeof row.snapshot === 'object'
          ? (row.snapshot as Record<string, unknown>)
          : {},
      createdAt: String(row.created_at ?? ''),
    })),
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
  if (isMissingPersonalLexiconPhase2Column(error)) {
    personalLexiconPhase2Missing = true
    return {
      ok: false,
      reason: 'missing-schema',
      message:
        'Overrides and splits are not installed yet. Apply supabase/migrations/20261027110000_personal_lexicon_phase2.sql.',
    }
  }
  if (isMissingPersonalLexiconRpc(error)) {
    return {
      ok: false,
      reason: 'missing-schema',
      message:
        'Split senses are not installed yet. Apply supabase/migrations/20261027110000_personal_lexicon_phase2.sql.',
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

function missingTableFailure(): PersonalLexiconWriteResult {
  return operationFailure(
    'missing-table',
    'The personal lexicon table is not installed yet. Apply supabase/migrations/20261026120000_personal_lexicon.sql.',
  )
}

function missingPhase2Failure(): PersonalLexiconWriteResult {
  return operationFailure(
    'missing-schema',
    'Overrides and splits are not installed yet. Apply supabase/migrations/20261027110000_personal_lexicon_phase2.sql.',
  )
}

function samePayloadValue(left: unknown, right: unknown): boolean {
  if (Array.isArray(left) || Array.isArray(right)) {
    return (
      Array.isArray(left) &&
      Array.isArray(right) &&
      left.length === right.length &&
      left.every((value, index) => value === right[index])
    )
  }
  return (left ?? null) === (right ?? null)
}

/**
 * True when an UPDATE would write exactly the values already stored. Compared
 * only over the columns this module writes, so a database-generated value
 * (`target_key`, timestamps) cannot make a no-op look like a change.
 */
function sameEntryPayload(
  current: Record<string, unknown>,
  payload: Record<string, unknown>,
): boolean {
  return Object.entries(payload).every(([key, value]) => samePayloadValue(value, current[key]))
}

/** The write payload, including the phase-2 columns when the schema has them. */
function entryUpdatePayload(row: PersonalLexiconRow): Record<string, unknown> {
  const payload: Record<string, unknown> = {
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
  if (!personalLexiconPhase2Missing) {
    payload.overridden_fields = row.overridden_fields
    payload.override_transliteration = row.override_transliteration
    payload.override_part_of_speech = row.override_part_of_speech
  }
  return payload
}

/**
 * Find the targeted row a new override/split would replace, so a second write
 * is an EDIT (revision recorded) rather than a blind upsert that destroys the
 * previous text. `language` and `strongs_number` are required for these kinds,
 * which is why plain `eq` is enough and `is null` is never needed.
 */
async function findTargetedEntry(
  client: SupabaseClient,
  userId: string,
  row: PersonalLexiconRow,
): Promise<PersonalLexiconEntry | null> {
  const { data, error } = await client
    .from(PERSONAL_LEXICON_TABLE)
    .select(entryColumns())
    .eq('user_id', userId)
    .eq('row_kind', row.row_kind)
    .eq('language', row.language)
    .eq('strongs_number', row.strongs_number)
    .maybeSingle()

  if (error) {
    if (isMissingPersonalLexiconTable(error)) {
      personalLexiconTableMissing = true
      return null
    }
    throw new Error(error.message)
  }
  if (!data) return null
  return mapPersonalLexiconEntry(data as unknown as Record<string, unknown>)
}

/**
 * Replace a split's senses through the migration's RPC, which is one
 * transaction: it re-asserts ownership, updates the parent row (so the revision
 * trigger snapshots the previous senses), then deletes and re-inserts them. A
 * partial write is impossible and a cross-user entry id is refused in SQL.
 */
async function replaceSplitSenses(
  client: SupabaseClient,
  userId: string,
  entryId: string,
  input: readonly PersonalLexiconSplitSenseInput[] | null | undefined,
): Promise<{ ok: true; senses: PersonalLexiconSplitSense[] } | { ok: false; failure: PersonalLexiconWriteResult }> {
  let planned: ReturnType<typeof planPersonalLexiconSplitSenses>
  try {
    planned = planPersonalLexiconSplitSenses(input)
  } catch (error) {
    if (error instanceof PersonalLexiconValidationError) {
      return { ok: false, failure: operationFailure('invalid', error.message) }
    }
    throw error
  }
  if (personalLexiconSplitSensesMissing) {
    return {
      ok: false,
      failure: operationFailure(
        'missing-schema',
        'Split senses are not installed yet. Apply supabase/migrations/20261027110000_personal_lexicon_phase2.sql.',
      ),
    }
  }

  // Re-saving the same order must be a no-op: no DELETE+INSERT (which would
  // mint new sense ids) and no revision written just because the client sent
  // the list again. Only a real edit reaches the RPC.
  const stored = await fetchPersonalLexiconSplitSenses(client, userId, entryId)
  if (personalLexiconSplitSensesMissing) {
    return {
      ok: false,
      failure: operationFailure(
        'missing-schema',
        'Split senses are not installed yet. Apply supabase/migrations/20261027110000_personal_lexicon_phase2.sql.',
      ),
    }
  }
  if (
    stored.length === planned.length &&
    stored.every((sense, index) => {
      const next = planned[index]
      return (
        sense.position === next.position &&
        sense.gloss === next.gloss &&
        sense.coreSenseIndex === next.core_sense_index &&
        sense.coreSenseText === next.core_sense_text
      )
    })
  ) {
    return { ok: true, senses: stored }
  }

  const { data, error } = await client.rpc(PERSONAL_LEXICON_REPLACE_SPLIT_SENSES_RPC, {
    p_entry_id: entryId,
    p_senses: planned.map((sense) => ({
      gloss: sense.gloss,
      core_sense_index: sense.core_sense_index,
      core_sense_text: sense.core_sense_text,
    })),
  })

  if (error) {
    if (isMissingPersonalLexiconRelation(error, PERSONAL_LEXICON_SPLIT_SENSES_TABLE) ||
        isMissingPersonalLexiconRpc(error)) {
      personalLexiconSplitSensesMissing = true
    }
    const failure = readFailure(error)
    return { ok: false, failure }
  }

  // The RPC returns the number of senses written. The ids are not needed for
  // display, but the API response should reflect what is now stored, so read
  // them back rather than inventing ids.
  void data
  const written = await fetchPersonalLexiconSplitSenses(client, userId, entryId)
  return { ok: true, senses: written }
}

async function fetchPersonalLexiconSplitSenses(
  client: SupabaseClient,
  userId: string,
  entryId: string,
): Promise<PersonalLexiconSplitSense[]> {
  const { data, error } = await client
    .from(PERSONAL_LEXICON_SPLIT_SENSES_TABLE)
    .select(PERSONAL_LEXICON_SPLIT_SENSE_COLUMNS)
    .eq('entry_id', entryId)
    .eq('user_id', userId)
    .order('position', { ascending: true })

  if (error) {
    if (isMissingPersonalLexiconRelation(error, PERSONAL_LEXICON_SPLIT_SENSES_TABLE)) {
      personalLexiconSplitSensesMissing = true
      return []
    }
    throw new Error(error.message)
  }
  return ((data ?? []) as unknown as Record<string, unknown>[]).map(mapPersonalLexiconSplitSense)
}

/**
 * Idempotent create: the upsert conflicts on the natural key, so submitting
 * the same entry twice updates the one row instead of creating a duplicate.
 *
 * A TARGETED row (override/split) is looked up first so a repeat write is an
 * edit: the revision trigger then keeps the previous text instead of an upsert
 * silently replacing it. Gloss/suppression keep the phase-1 upsert contract.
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

  if (personalLexiconTableMissing) return missingTableFailure()
  if (isTargetedRowKind(row.row_kind) && personalLexiconPhase2Missing) {
    return missingPhase2Failure()
  }

  const targeted = isTargetedRowKind(row.row_kind)
  let replacedExisting = false
  if (targeted) {
    const existing = await findTargetedEntry(client, userId, row)
    if (existing) {
      replacedExisting = true
      return updatePersonalLexiconEntry(client, userId, existing.id, input)
    }
  }

  const { data, error } = await client
    .from(PERSONAL_LEXICON_TABLE)
    .upsert(row, {
      onConflict: targeted
        ? PERSONAL_LEXICON_TARGETED_CONFLICT_TARGET
        : PERSONAL_LEXICON_CONFLICT_TARGET,
    })
    .select(entryColumns())
    .single()

  if (error) return readFailure(error)
  if (!data) return operationFailure('error', 'The personal lexicon entry was not returned.')

  const entry = mapPersonalLexiconEntry(data as unknown as Record<string, unknown>)
  if (entry.rowKind === 'split') {
    const replaced = await replaceSplitSenses(client, userId, entry.id, input.splitSenses)
    if (!replaced.ok) {
      // Best effort: a split row with no senses is ignored by the resolver, so
      // it cannot display a wrong gloss, but leaving a brand-new one behind
      // would make a retry look like an edit. Remove only the row this call
      // created (never one that already existed).
      if (!replacedExisting) {
        await client
          .from(PERSONAL_LEXICON_TABLE)
          .delete()
          .eq('id', entry.id)
          .eq('user_id', userId)
      }
      return replaced.failure
    }
    entry.splitSenses = replaced.senses
  }
  return { ok: true, entry }
}

/**
 * Partial update. The existing row is read first so an omitted field keeps its
 * value and `null` explicitly clears an optional one. Recomputes every derived
 * field and can therefore hit the natural-key unique index; that answers 409
 * rather than overwriting an unrelated entry.
 *
 * The row itself is always UPDATEd before any split senses are replaced, so the
 * phase-2 revision trigger sees the previous senses and keeps them.
 */
export async function updatePersonalLexiconEntry(
  client: SupabaseClient,
  userId: string,
  id: string,
  patch: Partial<PersonalLexiconEntryInput>,
): Promise<PersonalLexiconWriteResult> {
  const entryId = String(id ?? '').trim()
  if (!entryId) return operationFailure('invalid', 'An entry id is required.')

  if (personalLexiconTableMissing) return missingTableFailure()

  const { data: current, error: readError } = await client
    .from(PERSONAL_LEXICON_TABLE)
    .select(entryColumns())
    .eq('id', entryId)
    .eq('user_id', userId)
    .maybeSingle()

  if (readError) return readFailure(readError)
  if (!current) return operationFailure('not-found', 'That personal lexicon entry is not yours or does not exist.')

  const existing = mapPersonalLexiconEntry(current as unknown as Record<string, unknown>)
  if (patch.rowKind !== undefined && patch.rowKind !== existing.rowKind) {
    return operationFailure(
      'invalid',
      'The row kind cannot be changed. Delete the entry and add the shape you want instead.',
    )
  }
  if (isTargetedRowKind(existing.rowKind) && personalLexiconPhase2Missing) {
    return missingPhase2Failure()
  }

  // A split's senses are not a column on the parent row, so a patch that does
  // not mention them still has to plan against the ones already stored. Without
  // this, editing a split's spelling would fail as "a split needs a sense".
  const existingSenses =
    existing.rowKind === 'split' && patch.splitSenses === undefined
      ? await fetchPersonalLexiconSplitSenses(client, userId, entryId)
      : undefined

  // Sparse patch semantics: when the caller re-declares which fields an
  // override covers, a field it stops declaring is cleared unless the patch
  // also sends a new value for it. Otherwise the row would keep text for a
  // field it claims to inherit, which the CHECK constraint rightly refuses and
  // which the planner cannot tell from a mistake.
  const declaredFields = new Set<string>(
    patch.overriddenFields !== undefined
      ? patch.overriddenFields ?? []
      : existing.overriddenFields ?? [],
  )
  const keepValue = <T>(field: string, patched: T | undefined, current: T | null): T | null => {
    if (patch.overriddenFields !== undefined && !declaredFields.has(field)) return null
    return patched !== undefined ? patched : current
  }

  const merged: PersonalLexiconEntryInput = {
    surfaceForm: patch.surfaceForm !== undefined ? patch.surfaceForm : existing.surfaceForm,
    language: patch.language !== undefined ? patch.language : existing.language,
    strongsNumber: patch.strongsNumber !== undefined ? patch.strongsNumber : existing.strongsNumber,
    lemma: patch.lemma !== undefined ? patch.lemma : existing.lemma,
    gloss: existing.rowKind === 'override'
      ? keepValue('gloss', patch.gloss, existing.gloss)
      : patch.gloss !== undefined ? patch.gloss : existing.gloss,
    rowKind: existing.rowKind,
    suppressedGloss:
      patch.suppressedGloss !== undefined ? patch.suppressedGloss : existing.suppressedGloss,
    overriddenFields:
      patch.overriddenFields !== undefined ? patch.overriddenFields : existing.overriddenFields,
    overrideTransliteration: keepValue(
      'transliteration',
      patch.overrideTransliteration,
      existing.overrideTransliteration ?? null,
    ),
    overridePartOfSpeech: keepValue(
      'part_of_speech',
      patch.overridePartOfSpeech,
      existing.overridePartOfSpeech ?? null,
    ),
    splitSenses: patch.splitSenses !== undefined ? patch.splitSenses : existingSenses,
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

  // An override/split edits ONE core entry. Retargeting it would silently
  // reinterpret the rows already stored for it (a split's sense lineage cites
  // the core sense at an index), so moving it is a delete-and-recreate, not an
  // edit. `surface_form` remains editable: it is spelling, not identity.
  if (isTargetedRowKind(existing.rowKind)) {
    const sameTarget =
      existing.language === row.language &&
      targetedCoreKey(existing.strongsNumber, existing.lemma) ===
        targetedCoreKey(row.strongs_number, row.lemma)
    if (!sameTarget) {
      return operationFailure(
        'invalid',
        'The core entry an override or split targets cannot be changed. Delete it and add the shape you want instead.',
      )
    }
  }

  const payload = entryUpdatePayload(row)
  const currentRow = current as unknown as Record<string, unknown>

  // A repeated write (a retried create, or re-saving the same split) must not
  // add history or mint new sense ids. If nothing changed and the senses are
  // identical, answer from what is already stored. `replaceSplitSenses` makes
  // the same comparison for the reorder path, so an unchanged order is a no-op
  // even when the caller sent it explicitly.
  if (sameEntryPayload(currentRow, payload)) {
    if (existing.rowKind === 'split') {
      if (patch.splitSenses !== undefined) {
        const replaced = await replaceSplitSenses(client, userId, entryId, patch.splitSenses)
        if (!replaced.ok) return replaced.failure
        existing.splitSenses = replaced.senses
      } else {
        existing.splitSenses = existingSenses ?? []
      }
    }
    return { ok: true, entry: existing }
  }

  // user_id is the ownership filter on the UPDATE, never part of the payload:
  // a user may edit their entry's fields but not hand it to another account.
  const writeEntry = async (payload: Record<string, unknown>) =>
    client
      .from(PERSONAL_LEXICON_TABLE)
      .update(payload)
      .eq('id', entryId)
      .eq('user_id', userId)
      .select(entryColumns())
      .maybeSingle()

  let result = await writeEntry(payload)
  if (
    result.error &&
    !personalLexiconPhase2Missing &&
    isMissingPersonalLexiconPhase2Column(result.error)
  ) {
    personalLexiconPhase2Missing = true
    // Rebuild without the phase-2 columns: the first attempt proved the base
    // table exists but the additive columns do not.
    result = await writeEntry(entryUpdatePayload(row))
  }

  if (result.error) return readFailure(result.error)
  if (!result.data) {
    return operationFailure('not-found', 'That personal lexicon entry is not yours or does not exist.')
  }

  const entry = mapPersonalLexiconEntry(result.data as unknown as Record<string, unknown>)
  if (entry.rowKind === 'split') {
    if (patch.splitSenses !== undefined) {
      const replaced = await replaceSplitSenses(client, userId, entry.id, patch.splitSenses)
      if (!replaced.ok) return replaced.failure
      entry.splitSenses = replaced.senses
    } else {
      entry.splitSenses = existingSenses ?? []
    }
  }
  return { ok: true, entry }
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

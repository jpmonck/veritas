import type { SupabaseClient } from '@supabase/supabase-js'
import type { HebrewMorphemeReading } from '@/lib/schemas/theological'

/**
 * Read the stored morpheme split for fused Hebrew occurrences.
 *
 * `hebrew_occurrences.hebrew_word_id` is null for 5,951 rows on purpose: one
 * foreign key cannot represent a form the source writes as several components
 * (`וְ֝/ל֗/וֹ` is a conjunctive vav plus a preposition plus a pronoun suffix).
 * The components live in `hebrew_occurrence_morphemes`, one child row per
 * `morpheme_index`. Before this module the reader keyed only on
 * `hebrew_word_id`, so every one of those rows rendered as a bare form.
 *
 * A *linked* occurrence can carry child rows too. The link names one word, and
 * the source can still write a boundary inside it (`בְּ/רֵאשִׁית`, H7225); the
 * prefix row is then a part the head gloss does not mention. Both cases read
 * through this module, and the presence of children never hides the head word.
 *
 * The read is batched: a chapter hands over the occurrence ids it needs and
 * receives one query per `MAX_IDS_PER_QUERY` slice, never one query per
 * word. N+1 here would be a chapter-sized regression, not a micro-optimisation.
 *
 * Honesty rule: only `state = 'linked'` may carry a `definition`, and it comes
 * verbatim from the joined `hebrew_words` row. `no_lexicon_entry` (the lexicon
 * has no numbered entry) and `unresolved` (a possible import gap) keep every
 * lexicon field null, so a caller cannot render those components as glossed.
 *
 * Because it is verbatim, a reader serialiser must pass the reading through
 * `withMorphemeGloss` (`lib/services/chapter-lexicon.ts`) before publishing it:
 * the stored row is a field dump and its tail ("Variants: - H9003 = ⇒ H9003")
 * is BDB/TBESG apparatus, not a gloss. This module cannot do that itself —
 * `chapter-lexicon` imports it here, so the dependency would run backwards.
 */

export type HebrewMorphemeState = HebrewMorphemeReading['state']

const MORPHEME_STATES: readonly HebrewMorphemeState[] = [
  'linked',
  'no_lexicon_entry',
  'unresolved',
]

/**
 * A chapter is the largest caller today (a few hundred unlinked rows at most).
 * 200 uuids keep the PostgREST URL comfortably below the gateway limit while
 * still never issuing a query per word.
 */
const MAX_IDS_PER_QUERY = 200

interface MorphemeRow {
  occurrence_id?: unknown
  morpheme_index?: unknown
  surface?: unknown
  morph_code?: unknown
  role?: unknown
  candidate_strongs?: unknown
  state?: unknown
  hebrew_words?: unknown
}

interface LexiconRow {
  strongs_number?: unknown
  lemma?: unknown
  definition?: unknown
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function asNullableText(value: unknown): string | null {
  const text = asText(value)
  return text ? text : null
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (Array.isArray(value)) {
    const first = value[0]
    return first && typeof first === 'object' ? (first as Record<string, unknown>) : null
  }
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null
}

/**
 * Fail closed: a state outside the check constraint (an older or partial
 * write, a renamed value) is reported as `unresolved`, never as `linked`.
 * Presenting an unknown verdict as a gloss is the one failure this module
 * exists to prevent.
 */
function asState(value: unknown): HebrewMorphemeState {
  return MORPHEME_STATES.find((state) => state === value) ?? 'unresolved'
}

function asIndex(value: unknown): number | null {
  if (typeof value === 'number' && Number.isInteger(value) && value > 0) return value
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value)
    if (Number.isInteger(parsed) && parsed > 0) return parsed
  }
  return null
}

export async function fetchMorphemesForOccurrences(
  client: SupabaseClient,
  occurrenceIds: readonly string[],
): Promise<Map<string, HebrewMorphemeReading[]>> {
  const grouped = new Map<string, HebrewMorphemeReading[]>()
  const uniqueIds = [...new Set(occurrenceIds.filter((id) => typeof id === 'string' && id.length > 0))]
  if (uniqueIds.length === 0) return grouped

  for (let start = 0; start < uniqueIds.length; start += MAX_IDS_PER_QUERY) {
    const ids = uniqueIds.slice(start, start + MAX_IDS_PER_QUERY)
    const { data, error } = await client
      .from('hebrew_occurrence_morphemes')
      .select(
        'occurrence_id, morpheme_index, surface, morph_code, role, candidate_strongs, state, hebrew_words(strongs_number, lemma, definition)',
      )
      .in('occurrence_id', ids)
      // Server order is a convenience only; the list is sorted again below so
      // a caller cannot receive an unordered breakdown.
      .order('morpheme_index', { ascending: true })
      .returns<MorphemeRow[]>()

    if (error) {
      // No child rows means no breakdown, which is the old bare-form render —
      // never a fabricated gloss. The caller keeps the occurrence's surface.
      console.warn(
        `Hebrew morpheme read failed for ${ids.length} occurrence(s): ${error.message}`,
      )
      continue
    }

    for (const row of data ?? []) {
      const occurrenceId = asText(row.occurrence_id)
      const index = asIndex(row.morpheme_index)
      const surface = asText(row.surface)
      if (!occurrenceId || index === null || !surface) continue

      const state = asState(row.state)
      // Only a linked component may read the joined lexicon. A row whose FK is
      // set but whose relation did not come back still gets no invented text.
      const lexicon = state === 'linked' ? asRecord(row.hebrew_words) : null
      const lexiconRow = (lexicon ?? {}) as LexiconRow

      const morpheme: HebrewMorphemeReading = {
        index,
        surface,
        morphCode: asText(row.morph_code),
        role: asText(row.role),
        candidateStrongs: asNullableText(row.candidate_strongs),
        state,
        strongsNumber: state === 'linked' ? asNullableText(lexiconRow.strongs_number) : null,
        lemma: state === 'linked' ? asNullableText(lexiconRow.lemma) : null,
        definition: state === 'linked' ? asNullableText(lexiconRow.definition) : null,
      }

      const list = grouped.get(occurrenceId) ?? []
      list.push(morpheme)
      grouped.set(occurrenceId, list)
    }
  }

  for (const list of grouped.values()) {
    list.sort((left, right) => left.index - right.index)
  }

  return grouped
}

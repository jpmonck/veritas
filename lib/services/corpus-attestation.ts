/**
 * Does the corpus carry a lexicon entry? Which entry does it carry a written
 * form under?
 *
 * The defect this answers
 * -----------------------
 * `greek_words` holds rows for inflected forms as well as lemmas. G2258 ἦν is
 * one: the imperfect of εἰμί, with **zero** linked occurrences, because the
 * corpus files every ἦν under G1510. A resolver that trusts the catalogue row
 * alone therefore handed a phrase component the ghost G2258, never offered
 * G1510, and the phrase `en arche en ho logos` — John 1:1 — returned zero with
 * the claim that the words are not adjacent.
 *
 * A number that resolves to an entry the corpus never carries can only produce
 * a false negative, so every candidate is now measured against the occurrence
 * tables before it is used.
 *
 * Two measurements, both from data
 * --------------------------------
 *  · **Attestation** — `lexicon_occurrence_counts(language)` returns the
 *    linked occurrence count per Strong's number as ONE jsonb object (a row
 *    per number would be cut off at PostgREST's 1,000-row cap, which is how
 *    the ghost this module exists to catch survived the first fix). This is
 *    deliberately not the `frequency` column: 25 Greek rows have `frequency =
 *    0` and do occur, and 92 Hebrew rows have no linked occurrence at all.
 *  · **Form ownership** — `lexicon_form_owners(language, forms)` returns, for
 *    each written form, the numbers the corpus actually links that *exact*
 *    written form to. The corpus itself says which entry carries ἦν (G1510,
 *    317 tokens), so no derivation prose is parsed and no lexicon row is
 *    edited. It is an exact written-form match: no accent folding, no
 *    stemming, no guessing. A form the text does not write has no owner, and
 *    the word is reported as unresolved rather than as absent.
 *
 * The rule callers apply
 * ----------------------
 *  1. A candidate with a measured count of 0 is a **ghost**.
 *  2. A ghost is replaced by the attested entries that write its own form.
 *     The ghost is then dropped, and replaced candidates sit in their own band
 *     so a literal spelling still leads.
 *  3. A ghost with no attested owner is dropped when the word has any attested
 *     candidate; if it is the word's only candidate, the word is UNRESOLVED.
 *     That is a different statement from "no verse has these words adjacent",
 *     and the phrase service says so.
 *
 * Failure is non-fatal: if the RPCs are unavailable (a partial deployment, or a
 * test double with no `rpc`), this returns `null` and every caller falls back
 * to the catalogue-only behaviour it had before. Resolution never crashes
 * because an attestation read failed.
 */

import type { SupabaseClient } from '@supabase/supabase-js'

export type AttestedLanguage = 'hebrew' | 'greek' | 'aramaic'

/** A catalogue row this module can measure. */
export interface AttestableWord {
  strongsNumber: string
  lemma?: string
  transliteration?: string
}

/** A number the corpus files a written form under, and how many tokens it has. */
export interface FormOwner {
  strongsNumber: string
  occurrences: number
}

export interface CorpusAttestation {
  /**
   * Strong's number (upper case) → linked occurrence count. A number missing
   * from the map was not measured; callers treat that as unknown, never as 0,
   * so a partial response cannot silently delete results.
   */
  counts: Map<string, number>
  /**
   * Ghost number → the attested entries that write its lemma. Empty when the
   * corpus does not write the form at all.
   */
  forms: Map<string, FormOwner[]>
}

/** Anything with the two fields candidate filtering needs. */
export interface AttestableCandidate {
  strongsNumber: string
  tier: number
}

export interface AttestedSplit<T> {
  /** Candidates whose entry the corpus carries (or that could not be measured). */
  attested: T[]
  /** Candidates measured at zero occurrences. */
  ghosts: T[]
}

const CACHE_TTL_MS = 10 * 60 * 1000

interface CacheEntry {
  at: number
  value: CorpusAttestation
}

/**
 * Keyed on the cached catalogue array, exactly like `phraseIndexFor`: the
 * array lives for the catalogue cache's ten minutes, so a new catalogue
 * automatically gets a fresh attestation and a dead one is collected.
 */
let cache = new WeakMap<readonly AttestableWord[], CacheEntry>()

export function attestationCount(
  attestation: CorpusAttestation | null | undefined,
  strongsNumber: string,
): number | null {
  if (!attestation) return null
  const count = attestation.counts.get(strongsNumber.trim().toUpperCase())
  return typeof count === 'number' ? count : null
}

/**
 * Split candidates into the ones the corpus carries and the ones it does not.
 * An unmeasured candidate is kept: a missing measurement is not evidence that
 * the entry is absent.
 */
export function splitAttested<T extends AttestableCandidate>(
  candidates: readonly T[],
  attestation: CorpusAttestation | null | undefined,
): AttestedSplit<T> {
  if (!attestation) return { attested: [...candidates], ghosts: [] }
  const attested: T[] = []
  const ghosts: T[] = []
  for (const candidate of candidates) {
    const count = attestationCount(attestation, candidate.strongsNumber)
    if (count === 0) ghosts.push(candidate)
    else attested.push(candidate)
  }
  return { attested, ghosts }
}

/** The attested entries that write a ghost's form, strongest first. */
export function formOwnersFor(
  attestation: CorpusAttestation | null | undefined,
  strongsNumber: string,
): FormOwner[] {
  if (!attestation) return []
  return attestation.forms.get(strongsNumber.trim().toUpperCase()) ?? []
}

interface CountRow {
  /** One row: `{ "G2258": 0, "G1510": 2412, … }`. */
  counts?: unknown
}

interface OwnerRow {
  form?: unknown
  strongs_number?: unknown
  occurrences?: unknown
}

/**
 * Measure a catalogue against the occurrence tables.
 *
 * Returns `null` when the measurement cannot be made (no client, an RPC error,
 * a client without `rpc`). Callers must treat `null` as "no filtering", never
 * as "everything is a ghost".
 */
export async function loadCorpusAttestation(
  client: SupabaseClient | null | undefined,
  language: AttestedLanguage,
  words: readonly AttestableWord[],
): Promise<CorpusAttestation | null> {
  if (!client || typeof (client as { rpc?: unknown }).rpc !== 'function') return null
  if (words.length === 0) return null

  const cached = cache.get(words)
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.value

  let countsResponse
  try {
    countsResponse = await client.rpc('lexicon_occurrence_counts', { p_language: language })
  } catch {
    return null
  }
  if (countsResponse.error || !Array.isArray(countsResponse.data)) return null

  // One row holding the whole map. It is returned as a single jsonb object on
  // purpose: PostgREST caps a response at `max-rows` (1,000 here), so a row per
  // Strong's number silently lost 4,699 Greek entries and made the ghosts it
  // did not return look "unmeasured".
  const first = (countsResponse.data as CountRow[])[0]
  if (!first || typeof first.counts !== 'object' || first.counts === null) return null

  const counts = new Map<string, number>()
  for (const [number, value] of Object.entries(first.counts as Record<string, unknown>)) {
    const trimmed = number.trim().toUpperCase()
    if (!trimmed) continue
    counts.set(trimmed, Number(value) || 0)
  }

  // Only ghosts need a form-owner lookup, and only their lemmas are sent.
  const ghosts = words.filter((word) => {
    const number = word.strongsNumber?.trim().toUpperCase()
    if (!number || !word.lemma) return false
    return counts.get(number) === 0
  })

  const forms = new Map<string, FormOwner[]>()
  if (ghosts.length > 0) {
    const lemmas = [...new Set(ghosts.map((word) => (word.lemma as string).trim()).filter(Boolean))]
    let ownersResponse
    try {
      ownersResponse = await client.rpc('lexicon_form_owners', { p_language: language, p_forms: lemmas })
    } catch {
      ownersResponse = null
    }
    const byLemma = new Map<string, FormOwner[]>()
    if (ownersResponse && !ownersResponse.error && Array.isArray(ownersResponse.data)) {
      for (const row of ownersResponse.data as OwnerRow[]) {
        const form = typeof row.form === 'string' ? row.form.trim() : ''
        const number = typeof row.strongs_number === 'string' ? row.strongs_number.trim().toUpperCase() : ''
        const occurrences = Number(row.occurrences) || 0
        if (!form || !number || occurrences <= 0) continue
        const list = byLemma.get(form)
        if (list) list.push({ strongsNumber: number, occurrences })
        else byLemma.set(form, [{ strongsNumber: number, occurrences }])
      }
    }
    for (const [form, owners] of byLemma) {
      owners.sort(
        (left, right) =>
          right.occurrences - left.occurrences || left.strongsNumber.localeCompare(right.strongsNumber),
      )
      byLemma.set(form, owners)
    }
    for (const ghost of ghosts) {
      const number = ghost.strongsNumber.trim().toUpperCase()
      const owners = byLemma.get((ghost.lemma as string).trim()) ?? []
      // The ghost's own number cannot be its owner: that is the row the corpus
      // never links, and re-adding it would undo the filter.
      const owned = owners.filter((owner) => owner.strongsNumber !== number)
      if (owned.length > 0) forms.set(number, owned)
    }
  }

  const value: CorpusAttestation = { counts, forms }
  cache.set(words, { at: Date.now(), value })
  return value
}

/**
 * Test seam: drop the per-array cache so a fixture can be re-measured. A
 * WeakMap has no `clear()`, so the reference is replaced; every read goes
 * through the module binding, so nothing keeps the old table.
 */
export function resetCorpusAttestationCache(): void {
  cache = new WeakMap()
}

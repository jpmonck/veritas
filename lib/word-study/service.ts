import type { SupabaseClient } from '@supabase/supabase-js'

import {
  mapWordStudyEntry,
  WORD_STUDY_COLUMNS,
  type WordStudyEntry,
  type WordStudyEntryRow,
} from './entry'
import { resolveWordStudyIdentity, type WordStudyWordInput } from './identity'
import { sortWordStudyEntries, type WordStudySort } from './sort'

export const WORD_STUDY_TABLE = 'word_study_entries'

/**
 * Must name exactly the columns of `word_study_entries_natural_key` in the
 * migration, in the same order. A test reads the migration and pins this.
 */
export const WORD_STUDY_CONFLICT_TARGET = 'user_id,word_key'

export class WordStudyServiceError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'WordStudyServiceError'
  }
}

function serviceFailure(action: string, error: { message?: string } | null): never {
  throw new WordStudyServiceError(
    `${action} failed: ${error?.message || 'the database did not answer.'}`,
  )
}

/**
 * The only path from a payload to a stored row.
 *
 * `userId` is a required argument supplied by the route from the verified
 * session. Nothing in the word input can override it, and the table's RLS
 * policy independently requires `auth.uid() = user_id`.
 */
function snapshot(userId: string, word: WordStudyWordInput) {
  const identity = resolveWordStudyIdentity(word)
  return {
    identity,
    row: {
      user_id: userId,
      word_key: identity.wordKey,
      kind: identity.kind,
      language: identity.language,
      strongs_number: identity.strongsNumber,
      normalized_form: identity.normalizedForm,
      surface_form: identity.surfaceForm,
      lemma: identity.lemma,
      transliteration: identity.transliteration,
      gloss_snapshot: identity.gloss,
      components: identity.components,
      sort_key: identity.sortKey,
    },
  }
}

export async function listWordStudyEntries(
  supabase: SupabaseClient,
  userId: string,
  sort: WordStudySort,
): Promise<WordStudyEntry[]> {
  const { data, error } = await supabase
    .from(WORD_STUDY_TABLE)
    .select(WORD_STUDY_COLUMNS)
    .eq('user_id', userId)

  if (error) serviceFailure('Loading your word study', error)

  const entries = ((data ?? []) as unknown as WordStudyEntryRow[]).map(mapWordStudyEntry)
  // The whole list is sorted in one place. A per-user study list is small, and
  // keeping the ordering out of PostgREST means nulls-first semantics are the
  // same on every database, not whatever the generated SQL happens to choose.
  return sortWordStudyEntries(entries, sort)
}

export async function getWordStudyEntry(
  supabase: SupabaseClient,
  userId: string,
  wordKey: string,
): Promise<WordStudyEntry | null> {
  const { data, error } = await supabase
    .from(WORD_STUDY_TABLE)
    .select(WORD_STUDY_COLUMNS)
    .eq('user_id', userId)
    .eq('word_key', wordKey)
    .maybeSingle()

  if (error) serviceFailure('Reading that saved word', error)
  return data ? mapWordStudyEntry(data as unknown as WordStudyEntryRow) : null
}

async function readRow(
  supabase: SupabaseClient,
  userId: string,
  wordKey: string,
): Promise<WordStudyEntryRow | null> {
  const { data, error } = await supabase
    .from(WORD_STUDY_TABLE)
    .select(WORD_STUDY_COLUMNS)
    .eq('user_id', userId)
    .eq('word_key', wordKey)
    .maybeSingle()

  if (error) serviceFailure('Reading that saved word', error)
  return (data as unknown as WordStudyEntryRow | null) ?? null
}

function normalizeNote(note: string | null | undefined): string | null {
  if (note === null || note === undefined) return null
  const normalized = note.replace(/\r\n?/g, '\n')
  return normalized.trim() ? normalized : null
}

/**
 * Apply one desired-state patch.
 *
 * `favourited` is the state the caller wants, not "flip". A retried request is
 * therefore a no-op on state: starring an already-starred word keeps the
 * original `favourited_at` (the date the user saved it), and unstarring an
 * unstarred word cannot star it by accident.
 *
 * A row is deleted when neither a star nor a note remains. That invariant is
 * also a database CHECK, so a bug here fails loudly instead of leaving an
 * invisible empty row.
 */
export async function patchWordStudyEntry(
  supabase: SupabaseClient,
  userId: string,
  patch: { word: WordStudyWordInput; favourited?: boolean; note?: string | null },
): Promise<WordStudyEntry | null> {
  const { identity, row } = snapshot(userId, patch.word)
  const existing = await readRow(supabase, userId, identity.wordKey)

  let favouritedAt = existing?.favourited_at ?? null
  if (patch.favourited !== undefined) {
    favouritedAt = patch.favourited ? existing?.favourited_at ?? new Date().toISOString() : null
  }

  let noteBody = existing?.note_body ?? null
  if (patch.note !== undefined) noteBody = normalizeNote(patch.note)

  if (!favouritedAt && !noteBody) {
    if (existing) {
      const { error } = await supabase
        .from(WORD_STUDY_TABLE)
        .delete()
        .eq('user_id', userId)
        .eq('word_key', identity.wordKey)
      if (error) serviceFailure('Removing that saved word', error)
    }
    return null
  }

  const { data, error } = await supabase
    .from(WORD_STUDY_TABLE)
    .upsert(
      { ...row, favourited_at: favouritedAt, note_body: noteBody },
      { onConflict: WORD_STUDY_CONFLICT_TARGET },
    )
    .select(WORD_STUDY_COLUMNS)
    .single()

  if (error) serviceFailure('Saving that word', error)
  return mapWordStudyEntry(data as unknown as WordStudyEntryRow)
}

/**
 * Remove the whole study entry — star and note. Used by "Remove from my word
 * study"; unstarring on its own keeps a note, and clearing a note on its own
 * keeps a star.
 */
export async function deleteWordStudyEntry(
  supabase: SupabaseClient,
  userId: string,
  wordKey: string,
): Promise<void> {
  const { error } = await supabase
    .from(WORD_STUDY_TABLE)
    .delete()
    .eq('user_id', userId)
    .eq('word_key', wordKey)

  if (error) serviceFailure('Removing that saved word', error)
}

/** Counts over the caller's own entries only; there is no cross-user aggregate. */
export function wordStudyCounts(entries: readonly WordStudyEntry[]) {
  return {
    total: entries.length,
    favourites: entries.filter((entry) => entry.favouritedAt !== null).length,
    notes: entries.filter((entry) => entry.note !== null).length,
  }
}

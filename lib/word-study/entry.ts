import type { WordStudyKind, WordStudyLanguage, WordStudyWordInput } from './identity'

/**
 * The row shape PostgREST returns from `word_study_entries`.
 *
 * `favourited_at` and `note_body` are independently nullable. A row exists only
 * while at least one of them is set, which is why the table is one row per
 * (user, word) rather than two tables: starring and annotating are two facets
 * of the same study entry, and a single row makes "unstar but keep my note"
 * and "clear the note but keep it starred" expressible without an orphan.
 */
export interface WordStudyEntryRow {
  id: string
  user_id: string
  word_key: string
  kind: WordStudyKind
  language: WordStudyLanguage
  strongs_number: string | null
  normalized_form: string
  surface_form: string | null
  lemma: string | null
  transliteration: string | null
  gloss_snapshot: string | null
  components: Array<{ form: string; strongsNumber: string | null }> | null
  sort_key: string
  favourited_at: string | null
  note_body: string | null
  created_at: string
  updated_at: string
}

/** The client-facing entry. camelCase, no user id (the viewer is already known). */
export interface WordStudyEntry {
  wordKey: string
  kind: WordStudyKind
  language: WordStudyLanguage
  strongsNumber: string | null
  surfaceForm: string | null
  lemma: string | null
  transliteration: string | null
  glossSnapshot: string | null
  components: Array<{ form: string; strongsNumber: string | null }>
  sortKey: string
  favouritedAt: string | null
  note: string | null
  createdAt: string
  updatedAt: string
}

export const WORD_STUDY_COLUMNS = [
  'id',
  'user_id',
  'word_key',
  'kind',
  'language',
  'strongs_number',
  'normalized_form',
  'surface_form',
  'lemma',
  'transliteration',
  'gloss_snapshot',
  'components',
  'sort_key',
  'favourited_at',
  'note_body',
  'created_at',
  'updated_at',
].join(', ')

/**
 * `user_id` is dropped deliberately. Every query is already scoped to the
 * session user, and a response body that never carries a user id cannot be
 * pasted somewhere as if it named one.
 */
export function mapWordStudyEntry(row: WordStudyEntryRow): WordStudyEntry {
  return {
    wordKey: row.word_key,
    kind: row.kind,
    language: row.language,
    strongsNumber: row.strongs_number,
    surfaceForm: row.surface_form,
    lemma: row.lemma,
    transliteration: row.transliteration,
    glossSnapshot: row.gloss_snapshot,
    components: Array.isArray(row.components) ? row.components : [],
    sortKey: row.sort_key,
    favouritedAt: row.favourited_at,
    note: row.note_body,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

/** `true` when the entry is only a note, not a starred word. */
export function isNoteOnly(entry: Pick<WordStudyEntry, 'favouritedAt' | 'note'>): boolean {
  return !entry.favouritedAt && Boolean(entry.note)
}

/**
 * Turn a stored entry back into the input shape the API accepts, so editing a
 * note from the study list sends the same identity the row was saved with.
 * The stored key is authoritative; resolveWordStudyIdentity re-derives it and
 * a test pins that the two agree.
 */
export function wordStudyInputFromEntry(entry: WordStudyEntry): WordStudyWordInput {
  return {
    kind: entry.kind,
    language: entry.language,
    strongsNumber: entry.strongsNumber,
    surfaceForm: entry.surfaceForm,
    lemma: entry.lemma,
    transliteration: entry.transliteration,
    gloss: entry.glossSnapshot,
    components: entry.components,
  }
}

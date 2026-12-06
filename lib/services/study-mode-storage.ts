/**
 * How an `exegete` turn is stored while the database's mode constraint still
 * lists only the four older modes.
 *
 * `study_messages` has no mode column; the CHECK is on
 * `study_conversations.mode` (`study_conversations_mode_check`). Adding
 * `exegete` needs DDL, and no DDL channel was available in the session that
 * built the mode. Refusing to answer until an operator runs the migration would
 * make the feature unusable; silently writing `general` and saying nothing
 * would be a lie in storage. The chosen behaviour is to *try* the real mode and
 * fall back only on the constraint violation, then say exactly what happened in
 * `study_messages.metadata.exegesis.storage` — so the stored turn is auditable
 * and the reader is told the conversation is filed under `general`.
 *
 * The migration that ends the fallback is
 * `supabase/migrations/20261206120000_exegete_mode.sql`.
 */
import type { StudyMode } from '@/lib/services/study-context'

export const EXEGETE_STORAGE_REASON =
  'study_conversations.mode_check does not accept exegete yet; apply supabase/migrations/20261206120000_exegete_mode.sql'

export interface ModeStorageFallback {
  requestedMode: 'exegete'
  storedMode: StudyMode
  reason: string
}

/**
 * True only for the mode CHECK. A different check violation on the same table
 * is a real error and must not be swallowed by the fallback.
 *
 * PostgREST reports this as SQLSTATE `23514` with the constraint's name in the
 * message; the name test is the load-bearing one because a schema-cache error
 * can wrap the text differently.
 */
export function isModeConstraintViolation(
  error: { code?: string | null; message?: string | null } | null | undefined,
): boolean {
  if (!error) return false
  if (error.code && error.code !== '23514') return false
  const message = error.message ?? ''
  return /study_conversations_mode_check|mode_check/i.test(message) ||
    (/violates check constraint/i.test(message) && /\bmode\b/i.test(message))
}

/** A stored-mode outcome for an `exegete` turn. */
export interface StoredModeOutcome {
  storedMode: StudyMode
  fallback: ModeStorageFallback | null
}

/** The fallback record for a mode the constraint rejected. */
export function exegeteConstraintFallback(): StoredModeOutcome {
  return {
    storedMode: 'general',
    fallback: {
      requestedMode: 'exegete',
      storedMode: 'general',
      reason: EXEGETE_STORAGE_REASON,
    },
  }
}

/** The stored annotation shape, merged into every exegete assistant row. */
export function modeStorageAnnotation(outcome: StoredModeOutcome): {
  requestedMode: 'exegete'
  storedMode: StudyMode
  fallback: boolean
  reason: string | null
} {
  return {
    requestedMode: 'exegete',
    storedMode: outcome.storedMode,
    fallback: outcome.fallback !== null,
    reason: outcome.fallback?.reason ?? null,
  }
}

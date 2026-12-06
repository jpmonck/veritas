/**
 * The storage fallback for the exegete mode.
 *
 * Until `20261206120000_exegete_mode.sql` is applied, the conversation's mode
 * CHECK still rejects `exegete`. The chosen behaviour is to try the mode, fall
 * back only on that one constraint, and record the fallback in the turn's
 * metadata rather than relabelling silently. These tests pin the narrow error
 * match: a different check violation must surface as an error, not be swallowed
 * into a `general` row.
 */
import { describe, expect, it } from 'vitest'

import {
  EXEGETE_STORAGE_REASON,
  exegeteConstraintFallback,
  isModeConstraintViolation,
  modeStorageAnnotation,
} from '@/lib/services/study-mode-storage'

describe('isModeConstraintViolation', () => {
  it('matches the mode CHECK by SQLSTATE and constraint name', () => {
    expect(
      isModeConstraintViolation({
        code: '23514',
        message: 'new row for relation "study_conversations" violates check constraint "study_conversations_mode_check"',
      }),
    ).toBe(true)
  })

  it('matches a message that names the constraint without the SQLSTATE', () => {
    expect(isModeConstraintViolation({ message: 'violates check constraint "study_conversations_mode_check"' })).toBe(
      true,
    )
  })

  it('does not match a foreign-key failure', () => {
    expect(isModeConstraintViolation({ code: '23503', message: 'violates foreign key constraint' })).toBe(false)
  })

  it('does not match a different check on the same table', () => {
    expect(
      isModeConstraintViolation({
        code: '23514',
        message: 'violates check constraint "study_conversations_bible_version_check"',
      }),
    ).toBe(false)
  })

  it('is false for no error', () => {
    expect(isModeConstraintViolation(null)).toBe(false)
    expect(isModeConstraintViolation(undefined)).toBe(false)
  })
})

describe('the stored annotation', () => {
  it('names the fallback mode and the reason', () => {
    const outcome = exegeteConstraintFallback()
    expect(outcome.storedMode).toBe('general')
    expect(outcome.fallback).toEqual({
      requestedMode: 'exegete',
      storedMode: 'general',
      reason: EXEGETE_STORAGE_REASON,
    })
    expect(modeStorageAnnotation(outcome)).toEqual({
      requestedMode: 'exegete',
      storedMode: 'general',
      fallback: true,
      reason: EXEGETE_STORAGE_REASON,
    })
  })

  it('says no fallback when the row accepted the mode', () => {
    expect(modeStorageAnnotation({ storedMode: 'exegete', fallback: null })).toEqual({
      requestedMode: 'exegete',
      storedMode: 'exegete',
      fallback: false,
      reason: null,
    })
  })
})

/**
 * Which Storage failures may move a `present` capture to `missing`.
 *
 * The rule under test: only a definitive "that object does not exist" may. A
 * transient outage, an access problem or an unclassifiable answer must leave
 * the row playable, because flipping it is irreversible from the user's side
 * (the Listen button disappears and the card says the audio is gone).
 *
 * The shapes mirror what `@supabase/storage-js` 2.78.0 actually raises:
 * `StorageApiError` (with HTTP `status` and body `statusCode`) for an answer,
 * `StorageUnknownError` (no status) for a network failure or timeout.
 */
import { describe, expect, it } from 'vitest'

import { isDefinitiveMissingObject } from '@/lib/services/voice-capture-server'

function apiError(overrides: Record<string, unknown> = {}) {
  return {
    name: 'StorageApiError',
    message: 'Object not found',
    status: 400,
    statusCode: '404',
    ...overrides,
  }
}

describe('isDefinitiveMissingObject', () => {
  it('accepts the 400 + statusCode 404 answer the sign handler gives for a missing key', () => {
    expect(isDefinitiveMissingObject(apiError())).toBe(true)
  })

  it('accepts a plain 404', () => {
    expect(
      isDefinitiveMissingObject(apiError({ status: 404, statusCode: '404' })),
    ).toBe(true)
  })

  it('accepts NoSuchKey', () => {
    expect(
      isDefinitiveMissingObject(
        apiError({ status: 400, statusCode: 'NoSuchKey', message: 'The specified key does not exist.' }),
      ),
    ).toBe(true)
  })

  it('accepts a 4xx whose message identifies the object as absent', () => {
    expect(
      isDefinitiveMissingObject(
        apiError({ status: 400, statusCode: '400', message: 'Object not found' }),
      ),
    ).toBe(true)
  })

  it('rejects 403: an access problem is not evidence the bytes are gone', () => {
    expect(
      isDefinitiveMissingObject(
        apiError({ status: 403, statusCode: '403', message: 'new row violates row-level security policy' }),
      ),
    ).toBe(false)
  })

  it('rejects 401', () => {
    expect(isDefinitiveMissingObject(apiError({ status: 401, statusCode: '401' }))).toBe(false)
  })

  it('rejects 500', () => {
    expect(
      isDefinitiveMissingObject(apiError({ status: 500, statusCode: '500', message: 'Internal Server Error' })),
    ).toBe(false)
  })

  it('rejects 503', () => {
    expect(isDefinitiveMissingObject(apiError({ status: 503, statusCode: '503' }))).toBe(false)
  })

  it('rejects a network failure / timeout (StorageUnknownError has no status)', () => {
    const timeout = {
      name: 'StorageUnknownError',
      message: 'The operation was aborted due to timeout',
      originalError: { name: 'AbortError' },
    }
    expect(isDefinitiveMissingObject(timeout)).toBe(false)
  })

  it('rejects a generic Error that merely says "not found"', () => {
    expect(isDefinitiveMissingObject(new Error('bucket not found'))).toBe(false)
  })

  it('rejects null, undefined and primitives', () => {
    expect(isDefinitiveMissingObject(null)).toBe(false)
    expect(isDefinitiveMissingObject(undefined)).toBe(false)
    expect(isDefinitiveMissingObject('Object not found')).toBe(false)
  })

  it('rejects a storage-shaped error with a 404 code but no HTTP status', () => {
    // A bare code is not the same as an answer; stay conservative.
    expect(
      isDefinitiveMissingObject({ name: 'StorageApiError', statusCode: '404', message: 'Object not found' }),
    ).toBe(false)
  })
})

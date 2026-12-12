/**
 * The timeout predicate the two long-form DeepSeek call sites share.
 *
 * A fetch with no signal is an unbounded wait: a stalled socket holds the
 * serverless invocation until the platform kills it, and the reader cannot tell
 * that from any other failure. These tests pin the classification only — the
 * rejection `AbortSignal.timeout()` actually produces — so a provider error, a
 * 401 and a malformed body are never reported as a timeout.
 */
import { describe, expect, it } from 'vitest'
import {
  isProviderTimeout,
  providerTimeoutMessage,
  providerTimeoutSignal,
} from '@/lib/services/provider-timeout'

describe('provider timeout classification', () => {
  it('classifies the rejection AbortSignal.timeout() produces', () => {
    // This is the shape undici/Node surface for an aborted fetch.
    expect(isProviderTimeout(new DOMException('The operation timed out.', 'TimeoutError'))).toBe(true)
  })

  it('classifies an older runtime spelling an abort as AbortError', () => {
    const aborted = new Error('The operation was aborted.')
    aborted.name = 'AbortError'
    expect(isProviderTimeout(aborted)).toBe(true)
  })

  it('does not classify a provider or request failure as a timeout', () => {
    expect(isProviderTimeout(new Error('DeepSeek error: 401 unauthorized'))).toBe(false)
    expect(isProviderTimeout(new TypeError('fetch failed'))).toBe(false)
    expect(isProviderTimeout(new SyntaxError('Unexpected end of JSON input'))).toBe(false)
    expect(isProviderTimeout(null)).toBe(false)
    expect(isProviderTimeout(undefined)).toBe(false)
    expect(isProviderTimeout('TimeoutError')).toBe(false)
  })

  it('hands the fetch a bounded signal that is not already aborted', () => {
    const signal = providerTimeoutSignal(240_000)
    expect(signal).toBeInstanceOf(AbortSignal)
    expect(signal.aborted).toBe(false)
  })

  it('names the wall budget and the action in the reader-facing message', () => {
    const message = providerTimeoutMessage('Sermon generation', 240_000)
    expect(message).toContain('Sermon generation timed out after 240 seconds')
    expect(message).toContain('nothing was generated')
    expect(message).not.toMatch(/DeepSeek error/)
  })
})

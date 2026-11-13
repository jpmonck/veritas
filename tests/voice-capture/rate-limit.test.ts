/**
 * The durable rate-limit policy for capture.
 *
 * The policy lives in `proxy.ts` (the shared policy table is owned elsewhere),
 * but it is the same `consume_api_rate_limit` mechanism every other heavy route
 * uses. These tests pin the two things that could silently break it: which
 * requests are classified as capture writes, and how generous the quota is.
 */
import { describe, expect, it } from 'vitest'

import { isVoiceCaptureRequest, VOICE_CAPTURE_POLICY } from '@/proxy'

const CAPTURE = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'

describe('isVoiceCaptureRequest', () => {
  it('classifies the mutating capture endpoints', () => {
    const cases: Array<[string, string]> = [
      ['/api/capture', 'POST'],
      [`/api/capture/${CAPTURE}`, 'PATCH'],
      [`/api/capture/${CAPTURE}`, 'DELETE'],
      [`/api/capture/${CAPTURE}/finalize`, 'POST'],
    ]

    for (const [pathname, method] of cases) {
      expect(isVoiceCaptureRequest(pathname, method), `${method} ${pathname}`).toBe(true)
    }
  })

  it('limits minting a playback URL, because a signed URL is a bearer token', () => {
    expect(isVoiceCaptureRequest(`/api/capture/${CAPTURE}/audio-url`, 'GET')).toBe(true)
  })

  it('leaves list and single reads on the burst brake', () => {
    expect(isVoiceCaptureRequest('/api/capture', 'GET')).toBe(false)
    expect(isVoiceCaptureRequest(`/api/capture/${CAPTURE}`, 'GET')).toBe(false)
  })

  it('does not capture-adjacent routes or other methods', () => {
    const cases: Array<[string, string]> = [
      ['/api/capture', 'PUT'],
      ['/api/capture', 'DELETE'],
      [`/api/capture/${CAPTURE}/finalize`, 'GET'],
      [`/api/capture/${CAPTURE}/audio-url`, 'POST'],
      ['/api/capture/extra/segment/here', 'POST'],
      ['/api/captures', 'POST'],
      ['/api/voice/generate', 'POST'],
      ['/api/capturex', 'POST'],
    ]

    for (const [pathname, method] of cases) {
      expect(isVoiceCaptureRequest(pathname, method), `${method} ${pathname}`).toBe(false)
    }
  })
})

describe('VOICE_CAPTURE_POLICY', () => {
  it('is a narrow, per-account quota, not an open door', () => {
    expect(VOICE_CAPTURE_POLICY.name).toBe('voice-capture')
    expect(VOICE_CAPTURE_POLICY.authenticated.perMinute).toBeLessThanOrEqual(10)
    expect(VOICE_CAPTURE_POLICY.authenticated.perDay).toBeLessThanOrEqual(100)
    expect(VOICE_CAPTURE_POLICY.anonymous.perDay).toBeLessThan(
      VOICE_CAPTURE_POLICY.authenticated.perDay,
    )
    expect(VOICE_CAPTURE_POLICY.anonymous.globalAnonymousPerDay).toBeGreaterThan(0)
  })
})

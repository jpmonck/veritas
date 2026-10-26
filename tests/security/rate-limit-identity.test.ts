import { describe, expect, it } from 'vitest'
import {
  getClientIp,
  hashClientIp,
  ipIdentity,
  policyIdentity,
  userIdentity,
} from '@/lib/rate-limit/identity'

describe('client IP extraction', () => {
  it('takes the original client from a forwarded-for chain', () => {
    const headers = new Headers({
      'x-forwarded-for': '203.0.113.7, 10.0.0.1, 10.0.0.2',
    })
    expect(getClientIp(headers)).toBe('203.0.113.7')
  })

  it('normalizes an IPv4-mapped address and strips a source port', () => {
    expect(getClientIp(new Headers({ 'x-forwarded-for': '::ffff:198.51.100.4' }))).toBe(
      '198.51.100.4',
    )
    expect(getClientIp(new Headers({ 'x-real-ip': '198.51.100.5:54321' }))).toBe(
      '198.51.100.5',
    )
  })

  it('falls back to a single shared unknown identity when no address is present', () => {
    expect(getClientIp(new Headers())).toBe('unknown')
  })
})

describe('identity keys', () => {
  it('never puts a raw IP in the bucket key', () => {
    const headers = new Headers({ 'x-forwarded-for': '203.0.113.7' })
    const identity = ipIdentity(headers)

    expect(identity.startsWith('ip:')).toBe(true)
    expect(identity).not.toContain('203.0.113.7')
    expect(identity).toBe(`${'ip:'}${hashClientIp('203.0.113.7')}`)
  })

  it('is stable for the same address and different for another', () => {
    const a = hashClientIp('203.0.113.7')
    const b = hashClientIp('203.0.113.8')
    expect(hashClientIp('203.0.113.7')).toBe(a)
    expect(a).not.toBe(b)
  })

  it('keys a signed-in caller by user id and an anonymous one by IP', () => {
    const headers = new Headers({ 'x-forwarded-for': '203.0.113.7' })

    expect(policyIdentity('voice-generation', headers, 'user-1')).toBe(
      `voice-generation:${userIdentity('user-1')}`,
    )
    expect(policyIdentity('voice-generation', headers, null)).toBe(
      `voice-generation:${ipIdentity(headers)}`,
    )
  })
})

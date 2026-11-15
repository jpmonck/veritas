import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { authCallbackUrl, usableOrigin } from '@/lib/auth/redirect'

describe('usableOrigin', () => {
  it('keeps an https origin as it stands', () => {
    expect(usableOrigin('https://www.veritasapp.au')).toBe('https://www.veritasapp.au')
  })

  it('keeps the port, because a preview host is served from one', () => {
    expect(usableOrigin('http://localhost:3501')).toBe('http://localhost:3501')
  })

  it('drops a path, a query and a fragment', () => {
    expect(usableOrigin('https://www.veritasapp.au/word-study?x=1#top')).toBe(
      'https://www.veritasapp.au',
    )
  })

  it('drops a trailing slash rather than emitting a doubled one', () => {
    expect(usableOrigin('https://www.veritasapp.au/')).toBe('https://www.veritasapp.au')
  })

  it('refuses the opaque origin a sandboxed frame reports', () => {
    // `window.location.origin` is the literal string "null" in a sandboxed
    // iframe or a `file://` document. Left unchecked it would build
    // "null/auth/callback".
    expect(usableOrigin('null')).toBeNull()
  })

  it('refuses a non-http scheme, including javascript: and file:', () => {
    expect(usableOrigin('javascript:alert(1)')).toBeNull()
    expect(usableOrigin('file:///Users/jp/veritas')).toBeNull()
    expect(usableOrigin('veritasapp://callback')).toBeNull()
  })

  it('refuses an empty or missing value', () => {
    expect(usableOrigin('')).toBeNull()
    expect(usableOrigin('   ')).toBeNull()
    expect(usableOrigin(null)).toBeNull()
    expect(usableOrigin(undefined)).toBeNull()
  })

  it('refuses a scheme with no host', () => {
    expect(usableOrigin('https://')).toBeNull()
  })
})

describe('authCallbackUrl', () => {
  it('asks for the callback on the origin the reader is actually on', () => {
    // The project's dashboard Site URL ships as http://127.0.0.1:3000. A
    // request made on the real domain must not inherit it.
    expect(authCallbackUrl('https://www.veritasapp.au')).toBe(
      'https://www.veritasapp.au/auth/callback',
    )
  })

  it('returns the preview host, not the canonical production host', () => {
    expect(authCallbackUrl('https://veritas-abc123.vercel.app')).toBe(
      'https://veritas-abc123.vercel.app/auth/callback',
    )
  })

  it('carries the current path so the reader returns where they were', () => {
    expect(authCallbackUrl('https://www.veritasapp.au', '/word-study')).toBe(
      'https://www.veritasapp.au/auth/callback?next=%2Fword-study',
    )
  })

  it('carries a path with its query string, encoded once', () => {
    expect(authCallbackUrl('https://www.veritasapp.au', '/search?q=bereshit')).toBe(
      'https://www.veritasapp.au/auth/callback?next=%2Fsearch%3Fq%3Dbereshit',
    )
  })

  it('omits next for the home page, so the link is the plain callback', () => {
    expect(authCallbackUrl('https://www.veritasapp.au', '/')).toBe(
      'https://www.veritasapp.au/auth/callback',
    )
  })

  it('drops a protocol-relative next instead of handing it to the callback', () => {
    for (const hostile of ['//evil.example', '/\\evil.example', 'https://evil.example']) {
      expect(authCallbackUrl('https://www.veritasapp.au', hostile)).toBe(
        'https://www.veritasapp.au/auth/callback',
      )
    }
  })

  it('drops a next that only becomes protocol-relative after a control character', () => {
    expect(authCallbackUrl('https://www.veritasapp.au', '/\t/evil.example')).toBe(
      'https://www.veritasapp.au/auth/callback',
    )
  })

  it('returns undefined when the origin is unusable, rather than a broken target', () => {
    // Undefined means the caller sends no `emailRedirectTo` at all, so the
    // provider's own default applies. "null/auth/callback" would be a
    // malformed redirect the provider has to reject.
    expect(authCallbackUrl('null', '/word-study')).toBeUndefined()
    expect(authCallbackUrl('file:///tmp/x', '/word-study')).toBeUndefined()
    expect(authCallbackUrl('', '/')).toBeUndefined()
    expect(authCallbackUrl(null)).toBeUndefined()
  })
})

describe('the magic-link request', () => {
  const source = readFileSync(join(process.cwd(), 'contexts/auth-context.tsx'), 'utf8')

  it('derives its redirect target from the live origin through the helper', () => {
    // The wiring, not just the helper: an inlined `${window.location.origin}/…`
    // would bypass the unusable-origin and hostile-`next` guards above.
    expect(source).toContain('authCallbackUrl(')
    expect(source).toContain('window.location.origin')
  })

  it('leaves the callback path to the helper rather than building it inline', () => {
    // `/auth/callback` is a string literal the helper owns; an inlined copy is
    // how a host or a path gets appended by hand again.
    expect(source).not.toContain('/auth/callback')
  })
})

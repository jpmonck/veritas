import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import {
  FORGOT_PASSWORD_PATH,
  RESET_PASSWORD_PATH,
  isAccountProbeError,
  isRateLimited,
  magicLinkOutcome,
  passwordResetOutcome,
  passwordResetRedirect,
  passwordUpdateProblem,
} from '@/lib/auth/recovery'
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  passwordProblem,
} from '@/lib/auth/password'

describe('magic-link enum', () => {
  it('folds an unknown address into the same outcome as a known one', () => {
    // `/otp` answers 200 for a registered address and 422 `otp_disabled` for an
    // unregistered one. Both must render the same screen, or the form is an
    // account enumeration oracle.
    expect(magicLinkOutcome({ status: 422, code: 'otp_disabled', message: 'Signups not allowed for otp' })).toBe(
      'sent',
    )
    expect(magicLinkOutcome(null)).toBe('sent')
  })

  it('does not treat an unrelated 422 as a known address', () => {
    expect(magicLinkOutcome({ status: 422, message: 'Email address is invalid' })).toBe('failed')
  })

  it('keeps the project-wide rate limit distinct', () => {
    expect(magicLinkOutcome({ status: 429, message: 'Email rate limit exceeded' })).toBe('rate_limited')
  })
})

describe('password-reset enum', () => {
  it('reports the accepted state for both a known and an unknown address', () => {
    // `/recover` returns 200 with no error in both cases, so the only thing the
    // UI can honestly say is "requested", never "sent".
    expect(passwordResetOutcome(null)).toBe('sent')
  })

  it('never surfaces a probe-shaped provider error', () => {
    expect(passwordResetOutcome({ status: 422, code: 'user_not_found', message: 'User not found' })).toBe(
      'sent',
    )
  })

  it('still reports a genuine fault as a fault', () => {
    expect(passwordResetOutcome({ status: 500, message: 'Internal server error' })).toBe('failed')
  })

  it('classifies the provider rate limits it actually uses', () => {
    expect(isRateLimited({ status: 429 })).toBe(true)
    expect(isRateLimited({ code: 'over_email_send_rate_limit' })).toBe(true)
    expect(
      isRateLimited({ message: 'For security purposes, you can only request this after 42 seconds.' }),
    ).toBe(true)
    expect(isRateLimited({ message: 'Signups not allowed for otp' })).toBe(false)
  })

  it('recognises the probe shapes in both provider spellings', () => {
    expect(isAccountProbeError({ code: 'otp_disabled' })).toBe(true)
    expect(isAccountProbeError({ message: 'Signups not allowed for otp' })).toBe(true)
    expect(isAccountProbeError({ message: 'User not found' })).toBe(true)
    expect(isAccountProbeError({ message: 'Email rate limit exceeded' })).toBe(false)
  })
})

describe('recovery redirect', () => {
  it('returns production to the production callback, carrying the reset page', () => {
    expect(passwordResetRedirect('https://www.veritasapp.au')).toBe(
      'https://www.veritasapp.au/auth/callback?next=%2Fauth%2Freset-password',
    )
  })

  it('returns a preview deployment to its own host, not production', () => {
    expect(passwordResetRedirect('https://veritas-abc123.vercel.app')).toBe(
      'https://veritas-abc123.vercel.app/auth/callback?next=%2Fauth%2Freset-password',
    )
  })

  it('sends no redirect at all when the origin is not an http(s) address', () => {
    expect(passwordResetRedirect('null')).toBeUndefined()
    expect(passwordResetRedirect('file:///tmp/x')).toBeUndefined()
    expect(passwordResetRedirect(undefined)).toBeUndefined()
  })

  it('names the two pages the flow uses', () => {
    expect(FORGOT_PASSWORD_PATH).toBe('/auth/forgot-password')
    expect(RESET_PASSWORD_PATH).toBe('/auth/reset-password')
  })
})

describe('the password rule is the sign-up rule', () => {
  it('uses the same floor and ceiling sign-up enforced', () => {
    expect(MIN_PASSWORD_LENGTH).toBe(6)
    expect(MAX_PASSWORD_LENGTH).toBe(200)
  })

  it('rejects a short password and accepts the floor', () => {
    expect(passwordProblem('12345')).toBe('too_short')
    expect(passwordProblem('123456')).toBeNull()
  })

  it('rejects an over-long password rather than truncating it', () => {
    expect(passwordProblem('x'.repeat(MAX_PASSWORD_LENGTH + 1))).toBe('too_long')
  })

  it('only checks a confirmation when one is supplied', () => {
    expect(passwordProblem('correct horse')).toBeNull()
    expect(passwordProblem('correct horse', 'correct horse')).toBeNull()
    expect(passwordProblem('correct horse', 'correct horsf')).toBe('mismatch')
  })

  it('maps the provider refusals the reset form can explain', () => {
    expect(passwordUpdateProblem(null)).toBeNull()
    expect(passwordUpdateProblem({ message: 'New password should be different from the old password.' })).toBe(
      'same',
    )
    expect(passwordUpdateProblem({ message: 'Password should be at least 6 characters.' })).toBe('too_short')
    expect(
      passwordUpdateProblem({
        message: 'Password is known to be weak and easy to guess, please pick a different one.',
      }),
    ).toBe('weak')
    expect(passwordUpdateProblem({ status: 429, message: 'Email rate limit exceeded' })).toBe('rate_limited')
    expect(passwordUpdateProblem({ message: 'Something else' })).toBe('failed')
  })
})

describe('the wiring, not only the helpers', () => {
  const authContext = readFileSync(join(process.cwd(), 'contexts/auth-context.tsx'), 'utf8')
  const modal = readFileSync(join(process.cwd(), 'components/auth-modal.tsx'), 'utf8')
  const forgotForm = readFileSync(
    join(process.cwd(), 'components/auth/forgot-password-form.tsx'),
    'utf8',
  )

  it('asks the provider for a recovery email through the shared redirect helper', () => {
    expect(authContext).toContain('resetPasswordForEmail(')
    expect(authContext).toContain('passwordResetRedirect(')
    // A hand-built `${origin}/auth/reset-password` would bypass the unusable
    // origin and hostile-`next` guards the helper owns.
    expect(authContext).not.toContain('/auth/callback')
  })

  it('routes the magic link through the neutral outcome instead of the raw error', () => {
    expect(authContext).toContain('magicLinkOutcome(')
    expect(modal).toContain('outcome === \'sent\'')
  })

  it('never promises delivery in the success states', () => {
    // "We sent you an email" is false on the default best-effort sender and is
    // false for an address with no account. The honest form is conditional.
    expect(modal).not.toMatch(/we sent you/i)
    expect(forgotForm).not.toMatch(/we sent you/i)
    expect(forgotForm).toContain('auth.request.sentBody')
  })
})

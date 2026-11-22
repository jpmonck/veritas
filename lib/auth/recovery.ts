/**
 * Account recovery, and the one rule it must never break: the answer to "is
 * there an account at this address?" is never yes or no.
 *
 * The audit of 2026-11-22 found two provider behaviours that disagree:
 *
 *  - `POST /auth/v1/recover` (what `resetPasswordForEmail` calls) always
 *    answers 200, whether or not the address has an account. It is already
 *    enumeration-safe.
 *  - `POST /auth/v1/otp` (what `signInWithOtp` calls with
 *    `shouldCreateUser: false`) answers 200 for a known address and 422
 *    `otp_disabled` — "Signups not allowed for otp" — for an unknown one. The
 *    sign-in modal rendered that message verbatim, so anyone could ask it
 *    whether an address was registered.
 *
 * This module turns a provider error into one of three outcomes. `sent` is the
 * deliberate non-answer the UI renders identically for both cases: the request
 * was accepted, and nothing is said about whether an account exists.
 * `rate_limited` is safe to show because the provider applies it to known and
 * unknown addresses alike. `failed` is a transport or server fault, also
 * address-independent — it never carries the provider's prose.
 */
import { authCallbackUrl } from './redirect'

/** The page that collects an address and requests a reset link. */
export const FORGOT_PASSWORD_PATH = '/auth/forgot-password'
/** The page that accepts a new password after a recovery link. */
export const RESET_PASSWORD_PATH = '/auth/reset-password'

/** What the UI may say about an email request. */
export type AuthEmailOutcome = 'sent' | 'rate_limited' | 'failed'

type ProviderError = { message?: string; code?: string; status?: number } | null | undefined

function providerText(error: ProviderError): string {
  if (!error) return ''
  return `${error.message ?? ''} ${error.code ?? ''}`.trim()
}

/**
 * A rate limit is a property of the project's mail sender, not of the address,
 * so showing it leaks nothing. The provider spells it three ways: HTTP 429,
 * `over_email_send_rate_limit`, and the per-address cooldown sentence
 * ("For security purposes, you can only request this after N seconds").
 */
export function isRateLimited(error: ProviderError): boolean {
  if (!error) return false
  if (error.status === 429) return true
  return /rate limit|over_email_send_rate_limit|too many requests|security purposes, you can only request/i.test(
    providerText(error),
  )
}

/**
 * A 422 that only means "there is no account for this address".
 *
 * `otp_disabled` is returned by `/otp` when `shouldCreateUser: false` refuses
 * to create a user. `user not found` is the same fact in other provider paths.
 * Neither is ever shown; both are treated as an accepted request.
 */
export function isAccountProbeError(error: ProviderError): boolean {
  if (!error) return false
  return /otp_disabled|signups? not allowed|user not found|no user found/i.test(
    providerText(error),
  )
}

/**
 * The outcome of `signInWithOtp`.
 *
 * `isAccountProbeError` maps to `sent` on purpose: a known address produced the
 * same visible result (an accepted request), so the two must be
 * indistinguishable. Anything else is a real failure and is reported as one.
 */
export function magicLinkOutcome(error: ProviderError): AuthEmailOutcome {
  if (!error) return 'sent'
  if (isRateLimited(error)) return 'rate_limited'
  if (isAccountProbeError(error)) return 'sent'
  return 'failed'
}

/**
 * The outcome of `resetPasswordForEmail`.
 *
 * `/recover` is already address-blind, so only a rate limit or a transport
 * fault is reported. Neither depends on whether the account exists, and any
 * probe-shaped error that could ever name the address is folded into `sent`
 * rather than becoming a distinguishable answer.
 */
export function passwordResetOutcome(error: ProviderError): AuthEmailOutcome {
  if (!error) return 'sent'
  if (isRateLimited(error)) return 'rate_limited'
  if (isAccountProbeError(error)) return 'sent'
  return 'failed'
}

/**
 * Where a recovery email must come back to.
 *
 * The address is resolved exactly like the magic link's: from the origin the
 * reader is actually on, through the same helper that rejects `"null"`,
 * non-http schemes and hostile `next` values. A preview deployment therefore
 * comes back to itself instead of to production, and production comes back to
 * `/auth/callback?next=/auth/reset-password`, which exchanges the code and then
 * hands the reader to the form.
 */
export function passwordResetRedirect(origin: string | null | undefined): string | undefined {
  return authCallbackUrl(origin, RESET_PASSWORD_PATH)
}

/** Why `updateUser({ password })` refused, in terms the UI can localise. */
export type PasswordUpdateProblem = 'too_short' | 'weak' | 'same' | 'rate_limited' | 'failed'

export function passwordUpdateProblem(error: ProviderError): PasswordUpdateProblem | null {
  if (!error) return null
  if (isRateLimited(error)) return 'rate_limited'
  const text = providerText(error)
  if (/should be different|same password|different from the old/i.test(text)) return 'same'
  // Have I Been Pwned is off on this project today (see the audit), but if it
  // is switched on the provider refuses a breached password here. Reporting
  // that as "the link may have expired" would be a lie about the link.
  if (/known to be weak|easy to guess|pwned|breached|weak password/i.test(text)) return 'weak'
  if (/at least \d+|password should be at least|password is too short/i.test(text)) {
    return 'too_short'
  }
  return 'failed'
}

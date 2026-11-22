/**
 * The one password rule this application has.
 *
 * Sign-up enforced "at least 6, at most 200" in two places — the zod schema in
 * `app/api/auth/signup/route.ts` and the `minLength` on the sign-up input. A
 * reset flow that invented a different floor would let a user set a password
 * the sign-up form would then reject, so both paths read this module instead.
 *
 * The ceiling is not a strength policy; it is the length a single request body
 * may carry before validation rejects it, which is why it lives beside the
 * floor rather than in the UI.
 */
export const MIN_PASSWORD_LENGTH = 6
export const MAX_PASSWORD_LENGTH = 200

/** Why a proposed password cannot be used, or `null` when it can. */
export type PasswordProblem = 'too_short' | 'too_long' | 'mismatch' | null

/**
 * Validate a password, and optionally its confirmation.
 *
 * `confirmation` is only checked when it is supplied: the sign-up form has one
 * field, so it passes no confirmation and must not be told the values differ.
 */
export function passwordProblem(
  password: string,
  confirmation?: string,
): PasswordProblem {
  if (password.length < MIN_PASSWORD_LENGTH) return 'too_short'
  if (password.length > MAX_PASSWORD_LENGTH) return 'too_long'
  if (confirmation !== undefined && confirmation !== password) return 'mismatch'
  return null
}

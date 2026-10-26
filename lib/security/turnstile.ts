/**
 * Cloudflare Turnstile server-side verification.
 *
 * Signup is the one public route that mints a new identity, and every identity
 * gets its own API quota. Without a bot check, a script can loop
 * `POST /api/auth/signup` and farm those quotas. Turnstile is verified here,
 * before `POST /api/auth/signup` calls `admin.auth.admin.createUser`.
 *
 * FAIL CLOSED, BUT DO NOT BRICK DEVELOPMENT: when `TURNSTILE_SECRET_KEY` is
 * unset, signup is REFUSED in production (`NODE_ENV === 'production'`) and
 * allowed with one loud warning everywhere else. An unset secret must never
 * silently turn the bot check off in a deployed app.
 *
 * The caller (the route) owns the HTTP mapping; this module only answers
 * "did a human pass the check?" so it can be unit-tested without Next.js.
 */

export const TURNSTILE_SECRET_ENV = 'TURNSTILE_SECRET_KEY'

export const TURNSTILE_VERIFY_URL =
  'https://challenges.cloudflare.com/turnstile/v0/siteverify'

/** A Turnstile token is short-lived and single-use; cap what we forward. */
export const TURNSTILE_MAX_TOKEN_LENGTH = 2_048

export type TurnstileFailureReason =
  /** No token was supplied by the client. */
  | 'missing-token'
  /** `TURNSTILE_SECRET_KEY` is unset while running in production. */
  | 'not-configured'
  /** Cloudflare said the token is invalid, expired, already used, or mismatched. */
  | 'invalid'
  /** Cloudflare was unreachable or answered with a non-2xx status. */
  | 'unavailable'

export type TurnstileResult =
  | {
      ok: true
      /** True only for the non-production "no secret configured" bypass. */
      bypassed: boolean
    }
  | {
      ok: false
      reason: TurnstileFailureReason
      /** Safe to return to the caller. Never contains the secret or error codes. */
      message: string
    }

export interface VerifyTurnstileOptions {
  /** The `cf-turnstile-response` value submitted with the signup form. */
  token?: string | null
  /** Client IP, forwarded to Cloudflare as `remoteip`. Optional. */
  remoteIp?: string | null
  /** Test seam / explicit override. Defaults to `TURNSTILE_SECRET_KEY`. */
  secret?: string | null
  /** Test seam / explicit override. Defaults to `NODE_ENV`. */
  nodeEnv?: string | null
  /** Test seam. Defaults to the global `fetch`. */
  fetchImpl?: typeof fetch
  /** Test seam. Defaults to `console.warn`. */
  warn?: (message: string) => void
}

/** The same message for a missing and an invalid token: no oracle for bots. */
const HUMAN_CHECK_MESSAGE = 'Please complete the bot check and try again.'

const NOT_CONFIGURED_MESSAGE =
  'Signup is temporarily unavailable. Please try again later.'

const UNAVAILABLE_MESSAGE =
  'The bot check could not be verified. Please try again.'

let warnedAboutMissingSecret = false

function warnOnce(warn: (message: string) => void): void {
  if (warnedAboutMissingSecret) return
  warnedAboutMissingSecret = true
  warn(
    '[turnstile] TURNSTILE_SECRET_KEY is not set. Signup bot checks are DISABLED ' +
      'in this non-production environment. In production signup will be REFUSED ' +
      'until the secret is configured.',
  )
}

/** Test hook: the "warn once" latch is intentionally process-wide. */
export function __resetTurnstileWarningForTests(): void {
  warnedAboutMissingSecret = false
}

function resolveSecret(options: VerifyTurnstileOptions): string | null {
  const raw =
    options.secret === undefined ? process.env[TURNSTILE_SECRET_ENV] : options.secret
  const trimmed = (raw ?? '').trim()
  return trimmed.length > 0 ? trimmed : null
}

function resolveNodeEnv(options: VerifyTurnstileOptions): string {
  const raw = options.nodeEnv === undefined ? process.env.NODE_ENV : options.nodeEnv
  return (raw ?? '').trim()
}

function isSuccessfulVerification(payload: unknown): boolean {
  if (!payload || typeof payload !== 'object') return false
  return (payload as { success?: unknown }).success === true
}

/**
 * Verify one Turnstile token.
 *
 * Order matters: the unset-secret check comes FIRST, so a production deploy
 * with no secret refuses signup even if the caller sends a token, and a local
 * checkout with no Cloudflare keys is still usable.
 */
export async function verifyTurnstile(
  options: VerifyTurnstileOptions = {},
): Promise<TurnstileResult> {
  const secret = resolveSecret(options)

  if (!secret) {
    if (resolveNodeEnv(options) === 'production') {
      // Deliberately do not name the env var in the caller-facing message.
      return { ok: false, reason: 'not-configured', message: NOT_CONFIGURED_MESSAGE }
    }

    warnOnce(options.warn ?? ((message) => console.warn(message)))
    return { ok: true, bypassed: true }
  }

  const token = (options.token ?? '').trim()
  if (!token) {
    return { ok: false, reason: 'missing-token', message: HUMAN_CHECK_MESSAGE }
  }

  if (token.length > TURNSTILE_MAX_TOKEN_LENGTH) {
    return { ok: false, reason: 'invalid', message: HUMAN_CHECK_MESSAGE }
  }

  const form = new URLSearchParams()
  form.set('secret', secret)
  form.set('response', token)

  const remoteIp = (options.remoteIp ?? '').trim()
  if (remoteIp) form.set('remoteip', remoteIp)

  const fetchImpl = options.fetchImpl ?? fetch

  let response: Response
  try {
    response = await fetchImpl(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: form,
      // A hung verification must not hold the signup request open.
      signal:
        typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
          ? AbortSignal.timeout(5_000)
          : undefined,
    })
  } catch {
    return { ok: false, reason: 'unavailable', message: UNAVAILABLE_MESSAGE }
  }

  if (!response.ok) {
    return { ok: false, reason: 'unavailable', message: UNAVAILABLE_MESSAGE }
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    return { ok: false, reason: 'unavailable', message: UNAVAILABLE_MESSAGE }
  }

  if (!isSuccessfulVerification(payload)) {
    return { ok: false, reason: 'invalid', message: HUMAN_CHECK_MESSAGE }
  }

  return { ok: true, bypassed: false }
}

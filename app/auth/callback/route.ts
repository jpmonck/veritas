import type { EmailOtpType } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

import { createServerSupabaseClient } from '@/lib/supabase/server'

/**
 * Where a failed sign-in link lands. Kept as a short code so the message is
 * chosen on the page rather than invented here, and so an attacker cannot put
 * their own prose into a URL the site renders back.
 */
const OTP_TYPES: readonly EmailOtpType[] = [
  'magiclink',
  'recovery',
  'invite',
  'signup',
  'email',
  'email_change',
]

function asOtpType(value: string | null): EmailOtpType | null {
  if (!value) return null
  return OTP_TYPES.includes(value as EmailOtpType) ? (value as EmailOtpType) : null
}

/**
 * The `next` target, restricted to a path on this origin.
 *
 * Without this the route is an open redirect: `new URL('//evil.example',
 * origin)` resolves to `https://evil.example/`, so a link on the real domain
 * could land the reader anywhere. Only a single-leading-slash path is accepted;
 * protocol-relative (`//host`), backslash (`/\host`, which several browsers
 * normalise to `//host`) and absolute URLs all fall back to `/`.
 */
export function safeNextPath(raw: string | null): string {
  if (!raw) return '/'
  // Control characters are stripped by URL parsing in some browsers but not
  // all, and a tab or newline before `//` is enough to slip past a naive check.
  const value = raw.replace(/[\u0000-\u001F\u007F]/g, '')
  if (!value.startsWith('/')) return '/'
  if (value.startsWith('//') || value.startsWith('/\\')) return '/'
  return value
}

/**
 * Failure reason codes the landing page understands.
 *
 * The provider's own prose is never passed through: it names internals and
 * would be reflected into the page.
 */
function failureReason(message: string | null): string {
  const text = (message || '').toLowerCase()
  if (!message) return 'link_invalid'
  if (/expired/.test(text)) return 'link_expired'
  if (/code verifier|both auth code/.test(text)) return 'verifier_missing'
  if (/already|used|consumed/.test(text)) return 'link_used'
  if (/rate|limit/.test(text)) return 'rate_limited'
  return 'link_invalid'
}

function failure(requestUrl: URL, reason: string): NextResponse {
  const target = new URL('/auth/error', requestUrl.origin)
  target.searchParams.set('reason', reason)
  const response = NextResponse.redirect(target)
  // A failed sign-in must never be cached as if it were the result of a login.
  response.headers.set('Cache-Control', 'no-store')
  return response
}

/**
 * The single place a Supabase email link becomes a session.
 *
 * Two link shapes are accepted, because the two are not interchangeable:
 *
 *  - `?code=` is the PKCE flow. Exchanging it needs the verifier `@supabase/ssr`
 *    stored in this browser when the link was requested, so it only works in
 *    the browser that asked for it. Supabase uses this shape for the default
 *    `{{ .ConfirmationURL }}` template.
 *  - `?token_hash=&type=` carries the one-time token itself, so it verifies in
 *    ANY browser. This is the shape that survives opening the mail on a phone.
 *
 * A failure now lands on `/auth/error` with a reason instead of redirecting to
 * `/` as if the sign-in had worked. That silent redirect was the worst possible
 * answer: the reader was returned to a signed-out page with no explanation, and
 * nothing in the UI or the logs said the exchange had failed.
 */
export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const tokenHash = requestUrl.searchParams.get('token_hash')
  const otpType = asOtpType(requestUrl.searchParams.get('type'))
  const next = safeNextPath(requestUrl.searchParams.get('next'))

  // Supabase reports an unusable link (expired, already used, wrong project) by
  // bouncing here with `error`/`error_description` rather than a code. Saying so
  // costs nothing; ignoring it is what made the failure silent.
  const providerError =
    requestUrl.searchParams.get('error_description') || requestUrl.searchParams.get('error')
  if (providerError) {
    return failure(requestUrl, failureReason(providerError))
  }

  if (!code && !(tokenHash && otpType)) {
    return failure(requestUrl, 'link_invalid')
  }

  // Building the client touches the request's cookie store, so it is inside the
  // guard: a deployment that cannot construct it must land on the explanation
  // page rather than a bare 500.
  try {
    const supabase = await createServerSupabaseClient()
    if (!supabase) {
      return failure(requestUrl, 'not_configured')
    }

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code)
      if (error) return failure(requestUrl, failureReason(error.message))
    } else if (tokenHash && otpType) {
      const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: otpType })
      if (error) return failure(requestUrl, failureReason(error.message))
    }
  } catch (error) {
    return failure(
      requestUrl,
      failureReason(error instanceof Error ? error.message : null),
    )
  }

  const response = NextResponse.redirect(new URL(next, requestUrl.origin))
  response.headers.set('Cache-Control', 'no-store')
  return response
}

/**
 * Where an emailed sign-in link must come back to.
 *
 * The address in a Supabase auth email is not chosen by the app alone: GoTrue
 * only honours `emailRedirectTo` when it matches the project's Redirect URLs
 * allow list, and otherwise falls back to the project's **Site URL** — which
 * ships as `http://127.0.0.1:3000`. So the one thing the app fully controls is
 * the value it asks for. This module produces that value from the origin the
 * reader is actually on, so a request made on `https://www.veritasapp.au` asks
 * for `https://www.veritasapp.au/auth/callback` and never inherits a stale
 * dashboard default.
 *
 * Two rules, both deliberate:
 *
 *  - The origin comes from the live request, not from `NEXT_PUBLIC_SITE_URL`.
 *    A reader on a preview host must be returned to that preview host, and a
 *    reader on `www` must be returned to `www`; an env var can only name one of
 *    them. (`lib/site.ts` keeps owning the *canonical* origin for metadata,
 *    sitemap and canonicals — that is a different question from "where does
 *    this browser come back to".)
 *  - When the origin is not usable as an http(s) address, no value is returned
 *    at all. `window.location.origin` is the literal string `"null"` in a
 *    sandboxed frame or a `file://` document, and `"null/auth/callback"` is not
 *    a redirect target — it is a malformed one that Supabase would have to
 *    reject. Returning `undefined` leaves the provider's own default in place
 *    rather than sending something guaranteed to fail.
 */

const CALLBACK_PATH = '/auth/callback'

/** Only these can be the host of a link a mail client follows. */
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:'])

/**
 * Control characters are stripped by URL parsing in some browsers but not all,
 * and a tab or newline before `//` is enough to slip past a naive check. The
 * callback route applies the same guard server-side; this copy exists because a
 * route module cannot be imported into the browser bundle.
 */
function sameOriginPath(value: string | null | undefined): string | null {
  if (!value) return null
  const cleaned = value.replace(/[\u0000-\u001F\u007F]/g, '')
  if (!cleaned.startsWith('/')) return null
  if (cleaned.startsWith('//') || cleaned.startsWith('/\\')) return null
  return cleaned
}

/**
 * The usable http(s) origin of `value`, or `null`.
 *
 * Accepts a full origin (`https://www.veritasapp.au`), an origin with a stray
 * trailing slash, or a whole URL; only protocol, host and port are kept. A
 * missing scheme, a non-http scheme, opaque origins (`"null"`) and empty input
 * all yield `null`.
 */
export function usableOrigin(value: string | null | undefined): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed) return null

  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    return null
  }

  if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) return null
  // A bare `https://` parses with an empty host; that is not an address.
  if (!parsed.host) return null

  return `${parsed.protocol}//${parsed.host}`
}

/**
 * The absolute callback URL to request for an email link, or `undefined`.
 *
 * `next` is carried only when it is a path on this same origin, because the
 * callback is the only place that may turn it into a redirect and it must never
 * be handed an absolute or protocol-relative target. Anything else — including
 * a full URL, `//evil.example`, `/\evil.example` — is dropped and the reader
 * lands on the callback's default path.
 *
 * Returning `undefined` is a valid answer: it tells the caller to send no
 * `emailRedirectTo` rather than a broken one.
 */
export function authCallbackUrl(
  origin: string | null | undefined,
  next?: string | null,
): string | undefined {
  const resolved = usableOrigin(origin)
  if (!resolved) return undefined

  const target = sameOriginPath(next)
  if (!target || target === '/') return `${resolved}${CALLBACK_PATH}`
  return `${resolved}${CALLBACK_PATH}?next=${encodeURIComponent(target)}`
}

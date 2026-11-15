import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Rotate the session cookie before the route handler reads it.
 *
 * Why this exists: the server client is built with `autoRefreshToken: false`
 * (@supabase/ssr's default), so `supabase.auth.getUser()` — the call every
 * guarded route makes — only ever validates the access token it was given. Once
 * that token passes its expiry (one hour by default) it returns no user, and a
 * signed-in reader starts getting `401 Sign in to use your word study` while the
 * navbar still shows them signed in. The browser client refreshes on its own,
 * but only after hydration and only for its own copy of the cookie; a route
 * handler invoked first sees the stale one.
 *
 * `setAll` writes the rotated cookies onto the outgoing response *and* onto
 * `request.cookies`, so the handler in this same request runs against the
 * refreshed session rather than paying a second refresh (or failing).
 *
 * The anonymous path is untouched: with no `sb-<ref>-auth-token*` cookie there
 * is nothing to refresh, so a public verse read still costs no auth round trip.
 */
export interface SessionRefresh {
  response: NextResponse
  userId: string | null
}

/**
 * Supabase SSR names its cookies `sb-<project-ref>-auth-token`, with a numeric
 * suffix per chunk once the JWT passes the per-cookie size limit, plus a
 * `-code-verifier` cookie for the PKCE flow. Matching the prefix covers all of
 * them, so no URL parsing is needed.
 */
export function hasSessionCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith('sb-') && cookie.name.includes('-auth-token'))
}

export async function updateSession(request: NextRequest): Promise<SessionRefresh> {
  let response = NextResponse.next({ request })
  const settled: SessionRefresh = { response, userId: null }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // Without configuration there is no session to refresh and no user to report.
  if (!supabaseUrl || !supabaseKey) return settled
  if (!hasSessionCookie(request)) return settled

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        )
      },
    },
  })

  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    // An expired or revoked session is not an error worth logging on every
    // request: the route handler answers 401 and the reader signs in again.
    if (error || !user) return { response, userId: null }
    return { response, userId: user.id }
  } catch {
    return { response, userId: null }
  }
}

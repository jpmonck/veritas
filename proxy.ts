import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { guardApiRequest } from '@/lib/rate-limit/guard';
import { resolvePolicyName } from '@/lib/rate-limit/policies';

/**
 * API guard proxy.
 *
 * This file uses the `proxy.ts` convention. Next.js 16 deprecated the
 * `middleware.ts` filename and function name in favour of `proxy`, so this file
 * exports `proxy` rather than `middleware`. See
 * node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md.
 * Proxy defaults to the Node.js runtime, which is why `lib/rate-limit/identity.ts`
 * can use `node:crypto` for the IP HMAC.
 *
 * What this file does:
 *  1. A cheap in-memory burst brake for every `/api/*` request (per instance).
 *  2. For routes in `lib/rate-limit/policies.ts`, a durable quota keyed by the
 *     Supabase user id when the caller is signed in and by a hashed client IP
 *     otherwise. The durable part lives in Postgres, so it is shared across
 *     serverless instances and survives a cold start.
 *
 * Read-only corpus routes (`/api/bible/*`, `/api/lexicon/*`,
 * `/api/geography/*`, `/api/words/*`, the read-only `/api/research/*`
 * endpoints, `/api/health`, `/api/auth/signup`) have no durable quota. They
 * are public by design; only the in-memory burst brake applies.
 *
 * This is a spend control, not an authorization boundary. A route that needs to
 * know who the caller is must still verify ownership itself; see the note on
 * `/api/voice/generate` in `lib/rate-limit/policies.ts`.
 *
 * The session lookup happens only for routes that have a policy, so a public
 * verse read does not pay for a Supabase auth round trip.
 */

export const config = {
  matcher: '/api/:path*',
};

async function resolveAuthenticatedUserId(request: NextRequest): Promise<string | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  // Anonymous callers have no session cookie, so there is nothing to verify.
  // Supabase SSR names its cookies `sb-<ref>-auth-token` (chunked cookies add
  // a numeric suffix). Skipping the round trip keeps public API traffic cheap.
  const hasSessionCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith('sb-') && cookie.name.includes('-auth-token'));

  if (!hasSessionCookie) return null;

  try {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        // The proxy only reads the identity. Cookie rotation is left to the
        // route handlers and Supabase's own refresh path.
        setAll() {},
      },
    });

    const { data, error } = await supabase.auth.getUser();
    if (error) return null;
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const policyName = resolvePolicyName(request.nextUrl.pathname, request.method);
  const userId = policyName ? await resolveAuthenticatedUserId(request) : null;

  const denial = await guardApiRequest(request, { policyName, userId });
  return denial ?? NextResponse.next();
}

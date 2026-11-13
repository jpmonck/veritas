import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { guardApiRequest, rateLimitResponse } from '@/lib/rate-limit/guard';
import { policyIdentity } from '@/lib/rate-limit/identity';
import { consumePolicy } from '@/lib/rate-limit/limiter';
import { resolvePolicyName, type RateLimitPolicy } from '@/lib/rate-limit/policies';
import {
  LEXICAL_CROSS_REFERENCE_POLICY,
  isLexicalCrossReferenceRequest,
} from '@/app/api/research/lexical-cross-references/policy';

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
 * The exception is `/api/research/lexical-cross-references`, which is a public
 * read but a fan-out amplifier: one request walks every occurrence of a word,
 * and G3588 alone has 20,754 of them. Its policy lives in
 * `app/api/research/lexical-cross-references/policy.ts` (it is applied below
 * through the same durable `consumePolicy` path, not a separate mechanism).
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

/**
 * Private voice capture (`/api/capture/**`).
 *
 * Defined here rather than in `lib/rate-limit/policies.ts` because that table
 * is shared with routes this change does not own. The quota uses the same
 * durable `consume_api_rate_limit` path as every other policy.
 *
 * A capture is not compute-heavy, but each one reserves a private 25 MiB object
 * and mints a signed upload URL, so it belongs on the durable limiter instead of
 * the in-memory burst brake alone. Six per minute is well above human
 * recording; sixty per day caps one account at 1.5 GiB of reservations even at
 * the size ceiling. There is no anonymous capture path today (every route
 * requires a session), so the anonymous numbers only bound a misconfiguration.
 *
 * Reads of a capture (list, single) stay on the burst brake: they are a small,
 * user-scoped row read. Reserving, finalizing, annotating, deleting and minting
 * a playback URL are all durably limited.
 */
export const VOICE_CAPTURE_POLICY: RateLimitPolicy = {
  name: 'voice-capture',
  description: 'Private voice capture (/api/capture/*)',
  anonymous: { perMinute: 2, perDay: 10, globalAnonymousPerDay: 50 },
  authenticated: { perMinute: 6, perDay: 60 },
};

const VOICE_CAPTURE_ITEM_PATH = /^\/api\/capture\/[^/]+$/;
const VOICE_CAPTURE_FINALIZE_PATH = /^\/api\/capture\/[^/]+\/finalize$/;
const VOICE_CAPTURE_AUDIO_URL_PATH = /^\/api\/capture\/[^/]+\/audio-url$/;

export function isVoiceCaptureRequest(pathname: string, method: string): boolean {
  switch (method.toUpperCase()) {
    case 'POST':
      return pathname === '/api/capture' || VOICE_CAPTURE_FINALIZE_PATH.test(pathname);
    case 'PATCH':
    case 'DELETE':
      return VOICE_CAPTURE_ITEM_PATH.test(pathname);
    case 'GET':
      return VOICE_CAPTURE_AUDIO_URL_PATH.test(pathname);
    default:
      return false;
  }
}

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
  const pathname = request.nextUrl.pathname;
  // Resolved here (not in `policies.ts`) because that table is shared with
  // routes this change does not own. The quota itself is the same durable
  // `consume_api_rate_limit` path every other policy uses.
  const lexicalPolicy = isLexicalCrossReferenceRequest(pathname, request.method)
    ? LEXICAL_CROSS_REFERENCE_POLICY
    : null;
  const capturePolicy = isVoiceCaptureRequest(pathname, request.method)
    ? VOICE_CAPTURE_POLICY
    : null;

  const policyName =
    lexicalPolicy || capturePolicy ? null : resolvePolicyName(pathname, request.method);
  const userId =
    policyName || lexicalPolicy || capturePolicy
      ? await resolveAuthenticatedUserId(request)
      : null;

  const denial = await guardApiRequest(request, { policyName, userId });
  if (denial) return denial;

  if (lexicalPolicy) {
    const identity = policyIdentity(lexicalPolicy.name, request.headers, userId);
    const decision = await consumePolicy(lexicalPolicy, identity, {
      authenticated: Boolean(userId),
    });
    if (!decision.allowed) {
      return rateLimitResponse(decision, lexicalPolicy.description);
    }
  }

  if (capturePolicy) {
    const identity = policyIdentity(capturePolicy.name, request.headers, userId);
    const decision = await consumePolicy(capturePolicy, identity, {
      authenticated: Boolean(userId),
    });
    if (!decision.allowed) {
      return rateLimitResponse(decision, capturePolicy.description);
    }
  }

  return NextResponse.next();
}

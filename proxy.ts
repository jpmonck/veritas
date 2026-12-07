import { NextResponse, type NextRequest } from 'next/server';
import { guardApiRequest, rateLimitResponse } from '@/lib/rate-limit/guard';
import {
  hasSessionCookie,
  updateSession,
  type SessionRefresh,
} from '@/lib/supabase/middleware';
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
 * Proxy defaults to the Node.js runtime (verified against the installed Next.js
 * 16.4.6 docs, which state it explicitly and forbid the `runtime` segment
 * config here), which is why `lib/rate-limit/identity.ts` can use `node:crypto`
 * for the IP HMAC and `lib/rate-limit/limiter.ts` can import
 * `@supabase/supabase-js`.
 *
 * What this file does:
 *  1. A cheap in-memory burst brake for every `/api/*` request (per instance).
 *  2. For routes in `lib/rate-limit/policies.ts`, a durable quota keyed by the
 *     Supabase user id when the caller is signed in and by a hashed client IP
 *     otherwise. The durable part lives in Postgres, so it is shared across
 *     serverless instances and survives a cold start.
 *
 * Read-only corpus routes (`/api/bible/*`, `/api/lexicon/*`,
 * `/api/geography/*`, `/api/words/*`, `/api/health`, `/api/auth/signup`) have
 * no durable quota. They are public by design; only the in-memory burst brake
 * applies.
 *
 * The `/api/research/*` family is the exception, and the reason is that each of
 * its paths multiplies one request into many rows or one model call rather than
 * serving a stored answer:
 *
 *  - `/api/research` and its `concept`/`exegesis`/`historical`/`systematic`
 *    siblings generate prose and share the `researchAi` bucket.
 *  - `/api/research/crossrefs` gets its own `researchCrossrefs` bucket, checked
 *    before the shared set. `/search?tab=crossrefs` renders the graph
 *    automatically, so its quota is spent by a page interaction rather than by
 *    a request the reader typed, and a cache miss runs one `deepseek-chat`
 *    completion. Sharing the bucket would let browsing spend the allowance the
 *    reader needs for a research query they did make.
 *  - `/api/research/lexical-cross-references` is a public read but a fan-out
 *    amplifier: one request walks every occurrence of a word, and G3588 alone
 *    has 20,754 of them. Its policy lives in
 *    `app/api/research/lexical-cross-references/policy.ts` (applied below
 *    through the same durable `consumePolicy` path, not a separate mechanism).
 *
 * This is a spend control, not an authorization boundary. A route that needs to
 * know who the caller is must still verify ownership itself; see the note on
 * `/api/voice/generate` in `lib/rate-limit/policies.ts`.
 *
 * The session refresh (and the identity it yields) runs only for a route with a
 * policy, or for a request that actually carries a Supabase session cookie, so
 * an anonymous verse read pays no auth round trip while a signed-in reader's
 * token is rotated before the handler validates it. See
 * `lib/supabase/middleware.ts` for why the rotation cannot be left to the
 * route handlers.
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

async function refreshSession(
  request: NextRequest,
  needsIdentity: boolean,
): Promise<SessionRefresh> {
  // A route with a spend policy needs the identity, and any request carrying a
  // session cookie needs the cookie rotated before a handler reads it. Both go
  // through the same refresh; a request with neither pays nothing.
  if (needsIdentity || hasSessionCookie(request)) {
    return updateSession(request);
  }
  return { response: NextResponse.next({ request }), userId: null };
}

/**
 * Carry the refreshed session cookies onto a response this file is returning
 * instead of the one `updateSession` built. Without this a 429 would drop the
 * rotated token and the caller's next request would use the expired one.
 */
function withSessionCookies(response: NextResponse, session: SessionRefresh): NextResponse {
  for (const cookie of session.response.cookies.getAll()) {
    response.cookies.set(cookie);
  }
  return response;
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

  const session = await refreshSession(
    request,
    Boolean(policyName || lexicalPolicy || capturePolicy),
  );
  const userId = session.userId;

  const denial = await guardApiRequest(request, { policyName, userId });
  if (denial) return withSessionCookies(denial, session);

  if (lexicalPolicy) {
    const identity = policyIdentity(lexicalPolicy.name, request.headers, userId);
    const decision = await consumePolicy(lexicalPolicy, identity, {
      authenticated: Boolean(userId),
    });
    if (!decision.allowed) {
      return withSessionCookies(
        rateLimitResponse(decision, lexicalPolicy.description),
        session,
      );
    }
  }

  if (capturePolicy) {
    const identity = policyIdentity(capturePolicy.name, request.headers, userId);
    const decision = await consumePolicy(capturePolicy, identity, {
      authenticated: Boolean(userId),
    });
    if (!decision.allowed) {
      return withSessionCookies(
        rateLimitResponse(decision, capturePolicy.description),
        session,
      );
    }
  }

  return session.response;
}

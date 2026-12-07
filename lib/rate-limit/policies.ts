/**
 * Server-side rate-limit policy table.
 *
 * Every expensive API surface is classified here, not at the call site, so a
 * route cannot silently lose its quota by forgetting to import a helper. The
 * proxy (`proxy.ts`) resolves the pathname/method against this table
 * before the route handler runs.
 *
 * Two numbers matter for each identity:
 *   - `perMinute` is a burst brake.
 *   - `perDay` is the hard quota that caps what one identity can spend.
 * AUTHENTICATED callers are keyed by their Supabase user id; everyone else is
 * keyed by a salted hash of the client IP. The same table is used either way,
 * so quotas are shared across serverless instances.
 *
 * `globalAnonymousPerDay` is a second, shared wallet guard. Without it, an
 * attacker with a pool of IPs gets a fresh daily quota per IP. It only applies
 * to anonymous callers (signed-in users are already capped individually).
 */

export interface RateLimitRule {
  perMinute: number;
  perDay: number;
  /** Shared ceiling for all anonymous callers of this policy, per UTC day. */
  globalAnonymousPerDay?: number;
}

export interface RateLimitPolicy {
  name: string;
  description: string;
  anonymous: RateLimitRule;
  authenticated: RateLimitRule;
}

export const RATE_LIMIT_POLICIES = {
  contentGeneration: {
    name: 'content-generation',
    description: 'LLM content generation (/api/content/*)',
    anonymous: { perMinute: 20, perDay: 100, globalAnonymousPerDay: 1_500 },
    authenticated: { perMinute: 60, perDay: 600 },
  },
  researchAi: {
    name: 'research-ai',
    description: 'LLM research/exegesis routes',
    anonymous: { perMinute: 20, perDay: 100, globalAnonymousPerDay: 1_000 },
    authenticated: { perMinute: 60, perDay: 600 },
  },
  /**
   * The automatically mounted cross-reference graph
   * (`POST /api/research/crossrefs`).
   *
   * Deliberately NOT a member of `RESEARCH_AI_PATHS`. `/search?tab=crossrefs`
   * renders this graph from a URL state, so the quota is consumed by a page
   * interaction rather than by the reader asking for research. Sharing the
   * research bucket would let a browsing session spend the allowance the
   * reader needs for `/api/research` and its `concept`/`exegesis`/`historical`/
   * `systematic` siblings, and then refuse a request they did make.
   *
   * What one request costs: a process-cache miss runs one `deepseek-chat`
   * completion (the in-process cache has a 24-hour TTL, so a cold instance
   * always pays). Measured 2026-11-28: ~950-990 completion tokens and ~3.5 s
   * for the bounded 20-entry reply, so the unit here is one model call.
   *
   * The numbers:
   *   - anonymous 20/min, 120/day, 1,200/day shared across all anonymous callers
   *   - signed in 60/min, 600/day
   *
   * Twenty a minute sits just above the ceiling one tab imposes on itself:
   * while a request is in flight its submit button is disabled, so at the
   * measured ~3.5 s model call (7.3 s end to end for a cache miss) one tab can
   * serially produce at most 60 / 3.5 ≈ 17 requests a minute. A reader comparing
   * verses is therefore never refused by their own browsing; parallel tabs or a
   * script are what cross the brake. The daily figure is the spend bound: the
   * graph fires once per verse viewed (a node click is local state, a tab switch
   * remounts once), so 120 covers three 40-verse comparison sessions in a day
   * while capping a crawl at 120 completions per IP. The shared ceiling is ten
   * anonymous IPs at full per-IP quota — the convention the other policies use —
   * and bounds an address pool at ~1.2M completion tokens a day.
   */
  researchCrossrefs: {
    name: 'research-crossrefs',
    description: 'AI cross-reference lookups (/api/research/crossrefs)',
    anonymous: { perMinute: 20, perDay: 120, globalAnonymousPerDay: 1_200 },
    authenticated: { perMinute: 60, perDay: 600 },
  },
  theologian: {
    name: 'theologian',
    description: 'Theologian persona agents',
    anonymous: { perMinute: 15, perDay: 60, globalAnonymousPerDay: 600 },
    authenticated: { perMinute: 40, perDay: 400 },
  },
  sermonGeneration: {
    name: 'sermon-generation',
    description: 'Long-form sermon generation',
    anonymous: { perMinute: 3, perDay: 15, globalAnonymousPerDay: 100 },
    authenticated: { perMinute: 10, perDay: 60 },
  },
  devotionalGeneration: {
    name: 'devotional-generation',
    description: 'Devotional generation',
    anonymous: { perMinute: 20, perDay: 80, globalAnonymousPerDay: 800 },
    authenticated: { perMinute: 40, perDay: 400 },
  },
  embeddingGeneration: {
    name: 'embedding-generation',
    description: 'Mistral embedding generation',
    anonymous: { perMinute: 60, perDay: 300, globalAnonymousPerDay: 3_000 },
    authenticated: { perMinute: 120, perDay: 1_500 },
  },
  translationAi: {
    name: 'translation-ai',
    description: 'AI verse translation (DeepSeek)',
    anonymous: { perMinute: 60, perDay: 200, globalAnonymousPerDay: 1_500 },
    authenticated: { perMinute: 120, perDay: 1_000 },
  },
  /**
   * The plain translate box (`POST /api/translate/text`).
   *
   * The route is SIGNED-IN ONLY (401 otherwise, see
   * `lib/translate-box/session.ts`), so the authenticated rule is the real
   * quota and it is keyed on the Supabase user id. 20 requests a minute is far
   * above a person translating paragraph by paragraph and still bounds a
   * script's burst; 300 a day caps one account at 360,000 source code points
   * even at the route's 1,200-character ceiling — a few cents of provider spend
   * at most, and far below anything that could be called a free translation
   * service. Two accounts cannot pool or split this: each has its own buckets,
   * and neither inherits the other's usage.
   *
   * The anonymous rule is a BACKSTOP, not an allowance: an unauthenticated
   * request never reaches the provider, but it does cost a session lookup, so
   * the per-IP minute/day buckets are consumed before the 401 is returned and a
   * caller past them gets 429 instead. The shared anonymous ceiling bounds an
   * IP pool probing the route. It has to stay above zero because the table
   * contract requires a shared guard for every policy.
   *
   * Consumed by the route itself, not by `resolvePolicyName`: the proxy cannot
   * see the session without an extra lookup for every public path, and the route
   * needs both the identity (user id, not IP) and the decision inside its
   * handler so a direct invocation (tests, future internal callers) is limited
   * too. This is the same pattern as `bibleChapterFanout`.
   */
  translateText: {
    name: 'translate-text',
    description: 'Free-text machine translation (/api/translate/text)',
    anonymous: { perMinute: 6, perDay: 60, globalAnonymousPerDay: 500 },
    authenticated: { perMinute: 20, perDay: 300 },
  },
  translationQuality: {
    name: 'translation-quality',
    description: 'LLM translation-quality evaluation',
    anonymous: { perMinute: 20, perDay: 100, globalAnonymousPerDay: 1_000 },
    authenticated: { perMinute: 40, perDay: 400 },
  },
  commentaryGeneration: {
    name: 'commentary-generation',
    description: 'Commentary generation workflows',
    anonymous: { perMinute: 10, perDay: 50, globalAnonymousPerDay: 400 },
    authenticated: { perMinute: 30, perDay: 300 },
  },
  commentaryFeedback: {
    name: 'commentary-feedback',
    description: 'Commentary feedback writes',
    anonymous: { perMinute: 20, perDay: 100, globalAnonymousPerDay: 1_000 },
    authenticated: { perMinute: 40, perDay: 400 },
  },
  voiceGeneration: {
    name: 'voice-generation',
    description: 'ElevenLabs text-to-speech',
    // Text-to-speech is metered by characters. Five anonymous requests per day
    // is still 100k characters at the route's 20k cap; the global ceiling is
    // what stops an IP pool from turning this into a free TTS service.
    anonymous: { perMinute: 2, perDay: 5, globalAnonymousPerDay: 100 },
    authenticated: { perMinute: 10, perDay: 50 },
  },
  voiceCatalog: {
    name: 'voice-catalog',
    description: 'ElevenLabs voice catalogue reads',
    anonymous: { perMinute: 20, perDay: 200, globalAnonymousPerDay: 2_000 },
    authenticated: { perMinute: 40, perDay: 400 },
  },
  chatStudy: {
    name: 'chat-study',
    description: 'Authenticated study chat (DeepSeek)',
    anonymous: { perMinute: 10, perDay: 50, globalAnonymousPerDay: 500 },
    authenticated: { perMinute: 30, perDay: 400 },
  },
  /**
   * Personal lexicon writes (POST / PATCH / DELETE).
   *
   * These are small, authenticated-only writes, so the quota is generous: it
   * exists to stop a script from hammering an append-only revisions table and
   * the split-sense RPC, not to ration normal annotation. Anonymous callers are
   * rejected with 401 inside every route, so the anonymous rule is a backstop
   * for the shared-key path rather than a real allowance. The GET routes stay
   * on the burst brake only; they are cheap reads of the caller's own rows.
   */
  personalLexiconWrite: {
    name: 'personal-lexicon-write',
    description: 'Personal lexicon writes (/api/personal-lexicon)',
    anonymous: { perMinute: 5, perDay: 20, globalAnonymousPerDay: 200 },
    authenticated: { perMinute: 30, perDay: 1_200 },
  },
  adminCacheMutation: {
    name: 'admin-cache-mutation',
    description: 'Global translation-cache purge/regenerate',
    anonymous: { perMinute: 2, perDay: 10, globalAnonymousPerDay: 20 },
    authenticated: { perMinute: 5, perDay: 30 },
  },
  /**
   * Per-verse Bible chapter reads that remain on the fan-out path.
   *
   * WEB and KJV now come from a single helloao chapter document, so they are
   * not quota-limited here. What remains is AIV (one model call per verse on a
   * cache miss when a chapter is requested through this route) and an ESV read
   * with no `ESV_API_KEY` (the service falls back to a per-verse provider).
   * The reader's own AIV path calls `/api/translation/ai`, which has its own
   * durable policy; this is the chapter-route backstop.
   *
   * The route consumes this policy itself (after it parses the body), because
   * the proxy cannot see the `version` in a POST body. It keys on the client IP
   * only: resolving a session here would add an auth round trip to every public
   * chapter read, and these caps are set for a shared identity space.
   *
   * One chapter is one unit. Thirty chapters a day per IP is far above reading
   * use; the shared ceiling bounds an IP pool instead of leaving the route open.
   */
  bibleChapterFanout: {
    name: 'bible-chapter-fanout',
    description: 'Per-verse Bible chapter reads (AIV, ESV without a key)',
    anonymous: { perMinute: 4, perDay: 30, globalAnonymousPerDay: 300 },
    authenticated: { perMinute: 20, perDay: 200 },
  },
  /**
   * Account creation. A signup mints a new identity, and every identity gets a
   * fresh API quota, so this is the spend-control front door. It is consumed by
   * `POST /api/auth/signup` itself (through `guardApiRequest`) before the user
   * is created; `/api/auth/signup` deliberately stays on the public path in
   * `resolvePolicyName` below, and `tests/security/rate-limit-policies.test.ts`
   * pins that classification.
   */
  signup: {
    name: 'signup',
    description: 'Account creation (/api/auth/signup)',
    // Anonymous-only in practice: nobody is signed in yet. Three per minute is
    // enough for a typo or two; ten per day is below a useful account-farming
    // rate even before the CAPTCHA challenge is solved.
    anonymous: { perMinute: 3, perDay: 10, globalAnonymousPerDay: 200 },
    authenticated: { perMinute: 5, perDay: 20 },
  },
} as const satisfies Record<string, RateLimitPolicy>;

export type RateLimitPolicyName = keyof typeof RATE_LIMIT_POLICIES;

/**
 * A request-wide brake for every `/api/*` route, including cheap reads.
 *
 * This one is deliberately in-memory (see `lib/rate-limit/limiter.ts`): a
 * durable write for every verse read would cost more than it protects. It is a
 * per-instance speed bump, not a shared quota.
 */
export const GLOBAL_BURST = {
  perMinute: 300,
} as const;

const RESEARCH_AI_PATHS = new Set([
  '/api/research',
  '/api/research/concept',
  '/api/research/exegesis',
  '/api/research/historical',
  '/api/research/systematic',
]);

const ADMIN_MUTATION_PATHS = new Set([
  '/api/admin/translation-cache/purge',
  '/api/admin/translation-cache/regenerate',
]);

export function resolvePolicyName(pathname: string, method: string): RateLimitPolicyName | null {
  const verb = method.toUpperCase();

  // Personal-lexicon writes are authenticated-only in the routes, but a durable
  // quota still matters: the revisions table is append-only and split writes go
  // through an RPC that replaces a whole sense list.
  if (
    (pathname === '/api/personal-lexicon' || pathname.startsWith('/api/personal-lexicon/')) &&
    (verb === 'POST' || verb === 'PUT' || verb === 'PATCH' || verb === 'DELETE')
  ) {
    return 'personalLexiconWrite';
  }

  if (verb === 'POST') {
    if (pathname.startsWith('/api/content/')) return 'contentGeneration';
    // Checked before the shared research set: the automatically mounted
    // cross-reference graph gets its own bucket (see the policy comment).
    if (pathname === '/api/research/crossrefs') return 'researchCrossrefs';
    if (RESEARCH_AI_PATHS.has(pathname)) return 'researchAi';
    if (pathname.startsWith('/api/theologian/')) return 'theologian';
    if (pathname === '/api/sermon/generate') return 'sermonGeneration';
    if (pathname === '/api/devotional/generate') return 'devotionalGeneration';
    if (pathname === '/api/generate-embedding') return 'embeddingGeneration';
    if (pathname === '/api/translation/ai') return 'translationAi';
    if (pathname === '/api/translation/quality') return 'translationQuality';
    if (pathname === '/api/commentary/feedback') return 'commentaryFeedback';
    if (pathname.startsWith('/api/commentary/')) return 'commentaryGeneration';
    if (pathname === '/api/voice/generate') return 'voiceGeneration';
    if (pathname === '/api/chat') return 'chatStudy';
    if (ADMIN_MUTATION_PATHS.has(pathname)) return 'adminCacheMutation';
    return null;
  }

  if (verb === 'GET' && pathname === '/api/voice/generate') {
    return 'voiceCatalog';
  }

  return null;
}

/** Public-read and already-authenticated-but-cheap routes are not listed here. */
export function isDurablyLimited(pathname: string, method: string): boolean {
  return resolvePolicyName(pathname, method) !== null;
}

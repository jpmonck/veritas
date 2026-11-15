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
   * This is an unauthenticated, arbitrary-length machine-translation endpoint,
   * so it is a direct spend line on the DeepSeek key. The verse endpoint can
   * afford 60/minute because its input is a stored verse and its output is
   * cached per reference; here the input is anything a caller sends, so the
   * quota is deliberately tighter: 6 requests a minute is more than a person
   * translating paragraphs needs, and 60 a day caps one IP at 72,000 source
   * characters even at the route's 1,200-character ceiling. The shared
   * anonymous ceiling bounds an IP pool.
   *
   * Consumed by the route itself, not by `resolvePolicyName`: the proxy would
   * otherwise count the same request twice, and the route needs the decision
   * inside its handler so a direct invocation (tests, future internal callers)
   * is limited too. This is the same pattern as `bibleChapterFanout`.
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

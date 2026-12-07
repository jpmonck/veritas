# A dedicated durable quota for `POST /api/research/crossrefs`

Measured 2026-12-07 on the tree at `06b20de` (the brief said `731e1b1`; two
commits had landed since it was written: `ed71c7b` and `06b20de`), against a
local production build (`next start`, not `next dev`) on port 3210 and the live
project in `.env.local`.

## 1. Why this path gets its own bucket

`8a45e5e` stopped `getCrossReferences` persisting generated rows, but the read
still runs the generator on a process-cache miss. `resolvePolicyName` returned
`null` for this path, so only the in-memory 300/min burst brake applied: a
crawler or a cold instance could repeat a model call with nothing durable
bounding it.

The path is unusual among the research routes because `/search?tab=crossrefs`
mounts it from a URL state. `CrossReferenceGraphEnhanced` fires exactly one
`fetch` when it mounts with a seed reference and one per **Build Graph** submit;
clicking a node or a connection is local state. `SemanticMapIntegrated` fires
one per passage/theme mount. A tab switch remounts once. So the quota is
consumed by browsing, not by the reader asking for research.

It therefore does **not** join `RESEARCH_AI_PATHS`. That bucket is the shared
anonymous `20/min, 100/day` used by `/api/research` and its `concept`,
`exegesis`, `historical` and `systematic` siblings; letting an automatically
mounted graph spend it would refuse a reader who then submits the research
request they did make.

## 2. What one request costs

A process-cache miss runs one `deepseek-chat` completion with
`max_tokens: 3000` (`findAICrossReferences`). The repository's 2026-11-28
measurement of the bounded 20-entry reply is **~950-990 completion tokens and
~3.5 s** for the model call alone, with a 24-hour **per-process** cache, so a
cold serverless instance always pays.

Measured here end to end on the local production build, first request after
start:

```
POST /api/research/crossrefs {"reference":"John 3:16"}
status=200 time=7.322115s bytes=7762
```

The model call is the 3.5 s; the route also runs the word-based and parallel
reads in the same `Promise.all`, which is the rest of the 7.3 s. The unit the
quota protects is one completion.

## 3. The numbers

| identity | perMinute | perDay | shared anonymous perDay |
| --- | ---: | ---: | ---: |
| anonymous | 20 | 120 | 1,200 |
| signed in | 60 | 600 | — |

**Why 20/min.** While a request is in flight the graph's submit button is
disabled, and the model call alone is ~3.5 s, so one tab can serially produce at
most `60 / 3.5 ≈ 17` requests a minute; on the measured 7.3 s cache-miss path
the ceiling is ~8. Twenty sits just above the faster of those bounds, so a
single tab cannot exhaust it and a reader browsing verses is not refused. The
brake is reached by parallel tabs, a script, or a crawler, which is the case it
exists for. It matches `researchAi`'s anonymous minute without sharing its
bucket.

**Why 120/day.** The graph fires once per verse viewed, so 120 covers three
40-verse comparison sessions in one UTC day for one IP. A crawl is capped at
120 completions (~120k completion tokens) per IP per day; the shared ceiling is
ten anonymous IPs at full per-IP quota, the convention the table already uses,
and bounds an address pool at ~1.2M completion tokens a day. The figure stays
below the DB-only `lexical-cross-references` policy's 150/day, which is right
because this route spends a model call where that one spends index scans.

**Why 600/day signed in.** Authenticated callers are keyed by user id, so a
signed-in reader never shares an IP quota with a household or a campus. 600 is
five anonymous sessions and matches `researchAi`'s authenticated day; 60/min is
well above any human cadence.

**What a reader would have to do to be refused.** Anonymous: request the graph
more than 20 times in one minute (more than one tab can serially produce while
each ~3.5 s completion runs) or view more than 120 distinct verse graphs in a
UTC day. Signed in: 40 requests in a minute or 600 in a day. Neither is a
browsing pattern; both are script or crawl patterns.

## 4. Wiring

`lib/rate-limit/policies.ts` gains `researchCrossrefs`
(`name: 'research-crossrefs'`) with the comment above, and
`resolvePolicyName` classifies the path before the shared research set:

| call | before | after |
| --- | --- | --- |
| `POST /api/research/crossrefs` | `null` | `'researchCrossrefs'` |
| `GET /api/research/crossrefs` | `null` | `null` (the route exports only `POST`) |
| `POST /api/research` | `'researchAi'` | `'researchAi'` |
| `POST /api/research/concept` | `'researchAi'` | `'researchAi'` |
| `POST /api/research/exegesis` | `'researchAi'` | `'researchAi'` |
| `POST /api/research/historical` | `'researchAi'` | `'researchAi'` |
| `POST /api/research/systematic` | `'researchAi'` | `'researchAi'` |

The route file is unchanged. The path and method are static, so the existing
proxy convention applies: `proxy.ts` resolves the name and `guardApiRequest`
consumes the minute, day and shared-anonymous buckets through
`consume_api_rate_limit`. Nothing else was renamed or renumbered.

## 5. The wiring test

`tests/security/rate-limit-policies.test.ts`:

- the classification case now expects `researchCrossrefs` for this path, and the
  path is removed from the public-read list (its only change of side);
- a new test pins the exact-path/exact-verb classification, the five siblings
  still resolving to `researchAi`, a distinct policy name, `perMinute >= 17`,
  `perDay <= 150`, and the shared ceiling above one identity's day.

`tests/security/proxy.test.ts` gains two tests: `/api/research/crossrefs` POST
reaches `guardApiRequest` with `policyName: 'researchCrossrefs'` (and no auth
round trip without a cookie), while `/api/research` still reaches it with
`researchAi`.

Against the pre-change source (`git stash push -- lib/rate-limit/policies.ts`,
then the same two files) **3 tests fail**:

```
FAIL tests/security/proxy.test.ts
  expected policyName: 'researchCrossrefs', received null        (proxy.test.ts:119)
FAIL tests/security/rate-limit-policies.test.ts
  POST /api/research/crossrefs: expected null to be 'researchCrossrefs'
  TypeError: Cannot read properties of undefined (reading 'name')
```

After the change all 16 tests in the two files pass.

## 6. Live measurement

Server: `npm run build`, then `npx next start -p 3210`. Every probe carried
`x-forwarded-for: 198.51.100.77`, whose bucket hash is
`f7eadd88afd3b2ff549c6350d30c78cb` (HMAC with the `.env.local` salt), so the
rows are identifiable.

The real request above used 1 of 20. In the next minute, 25 invalid-body
requests (`{}`, so the route answers 400 without a model call — the proxy
consumes the bucket before the handler parses the body) were sent in 2 s:

```
400 ×20, then 429 ×5
```

The 21st request and later answer the same shape the other limited paths use:

```
HTTP/1.1 429 Too Many Requests
cache-control: no-store
retry-after: 53
{"success":false,"error":"Too many requests",
 "message":"Rate limit exceeded for AI cross-reference lookups
  (/api/research/crossrefs). Try again in 53 seconds.",
 "retryAfterSeconds":53}
```

While that bucket was exhausted, the shared-bucket siblings were called in the
same minute. All answered the route's validation 400, none 429:
`/api/research`, `/api/research/concept`, `/api/research/systematic`.
(`/api/research/original-language` also answered 400, but it is not actually a
member of `RESEARCH_AI_PATHS` — it is a public read in the classification list —
so it is not evidence about the shared bucket.)

### Counter rows written, and removed

The durable limiter wrote these rows; all were deleted after the probe, and the
delete was verified to return no remaining row:

| bucket_key | window | count |
| --- | --- | ---: |
| `research-crossrefs:ip:f7eadd…:minute` | 10:25 | 1 |
| `research-crossrefs:ip:f7eadd…:minute` | 10:26 | 26 |
| `research-crossrefs:ip:f7eadd…:day` | 2026-12-07 | 27 |
| `research-crossrefs:global-anonymous:day` | 2026-12-07 | 27 |
| `research-ai:ip:f7eadd…:minute` | 10:26 | 3 |
| `research-ai:ip:f7eadd…:day` | 2026-12-07 | 3 |
| `research-ai:global-anonymous:day` | 2026-12-07 | 3 |

The `research-ai:global-anonymous:day` row for 2026-12-07 did not exist before
the probe (the table's newest was 2026-12-06), and its count of 3 is exactly the
three sibling probes, so deleting it restored the pre-probe state rather than
resetting anyone else's day. The `research-crossrefs:*` rows are new to this
change, so no other caller could have held them.

No `cross_references` row was written: the read path still persists nothing.
No `event=rate_limit_degraded` line appeared in the server log, so every probe
used the durable RPC, not the in-memory fallback. The server was stopped after
the probe (the unrelated `veritas2` screen on port 4322 was not touched).

## 7. Gates

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **4,863 passed in 327 files**, nothing failed. The brief's
  baseline was 4,856; `ed71c7b` added 4 tests to
  `tests/services/study-topic-passage.test.ts` (4,860 at HEAD) and this change
  adds 3, which is the 4,863.
- `npx vitest run tests/seo/`: **154 passed in 16 files** (baseline 154).
- `npm run lint`: **58 errors, 247 warnings**. The same 58/247 is reported with
  this diff stashed, and `npx eslint` on the three touched files exits 0. The
  four warnings above the brief's 243 are the pre-existing gitignored scratch
  that `ed71c7b` also recorded; this change adds no problem.

## 8. Closed here, and found but not changed

- **Closed 2026-12-07.** `proxy.ts`'s header comment listed "the read-only
  `/api/research/*` endpoints" as having no durable quota and named only
  `lexical-cross-references` as the exception. That was stale for more than this
  change: `RESEARCH_AI_PATHS` already gave `/api/research` and its four siblings
  a durable bucket. The comment now names the three exceptions and why each is
  one (generated prose, an automatically mounted graph, a fan-out read).
- `/search?q=…&tab=crossrefs` also fires `/api/research` on page load, so a
  crawler rendering that URL consumes the shared `researchAi` bucket as well as
  this one. That is the page's existing behaviour, not this route's. No
  crawlable link carries `?tab=crossrefs` — the `/search` view states are GET
  forms — so discovery would require a crawler that both executes JavaScript and
  synthesises the query itself.
- `getCrossReferences`'s read cache is per process with a 24-hour TTL. A shared
  durable cache could remove most cache-miss completions, but that is a
  different change and was not measured here.
- The brief's `731e1b1` was two commits behind the working tree; this audit
  measures `06b20de` and the diff was built on top of it rather than rebased
  away.

## 9. The class sweep: is any other model call unbounded?

Adding one quota invites the question whether this was the only hole, so the
whole class was enumerated rather than assumed. Every `app/api` route that
imports a model client or calls one:

| route | resolved policy | bounded |
| --- | --- | --- |
| `/api/chat` | `chatStudy` | yes |
| `/api/devotional/generate` | `devotionalGeneration` | yes |
| `/api/research`, `/concept`, `/exegesis`, `/historical`, `/systematic` | `researchAi` | yes |
| `/api/research/crossrefs` | `researchCrossrefs` | yes (this change) |
| `/api/sermon/generate` | `sermonGeneration` | yes |
| `/api/translation/ai` | `translationAi` | yes |
| `/api/cron/daily-devotional` | `null` | yes, by a different gate |

Read directly through `resolvePolicyName` at `6f8bcdf`, one row per path, POST:
every route that a reader can reach resolves a durable policy. The single
`null` is `/api/cron/daily-devotional`, and it is not a hole: it fails closed on
`CRON_SECRET` — an unset variable refuses with `503` before any work, and a
request without the matching bearer token is `401` (compared through
`safeCompare`) — see `app/api/cron/daily-devotional/route.ts` lines 51-65 — so
a public caller cannot reach the completion at all. A durable quota there would
bound Vercel's own scheduler, not a reader.

So `researchCrossrefs` closed the last unbounded model call reachable from a
page. That is a measurement at `6f8bcdf`, not a standing guarantee: a new route
that imports a model client and is not named in `resolvePolicyName` reopens the
class, and the list above is the thing to re-run when one is added.

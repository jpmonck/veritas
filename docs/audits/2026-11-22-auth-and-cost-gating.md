# Auth recovery flows and cost gating — 2026-11-22

Read-only audit at HEAD `984c847`. No schema, RLS, auth config or
`cached_translations` changes were made. `npx tsc` / `vitest` were not run
because no product code changed.

## 1. Recovery flows

### Verdict

**There is no password-reset flow in the application.** No route, page or
component calls `supabase.auth.resetPasswordForEmail`; a repo-wide search finds
only `lib/email-templates/password-reset.html` and its README. The only
recovery path a locked-out user has is the **magic link** on the sign-in modal.

- **Is the user told the truth?** Partly. There is no reset request to lie
  about, because there is no reset request. The magic-link screen says "We sent
  you a magic link!" only after GoTrue answers 200, and GoTrue answers 429
  (`over_email_send_rate_limit`) when the sender cap is reached — the app turns
  that into "Supabase is limiting auth emails for the whole app. Sign in with a
  password." (`readableAuthError`). But on the platform's default sender a 200
  means *queued*, not delivered: Supabase documents the built-in service as
  "best-effort". So the success screen is a soft claim, not a delivery
  guarantee.
- **Reset-link target: production.** `authCallbackUrl` builds the redirect from
  `window.location.origin`, and GoTrue accepts it (see probe below). The old
  `127.0.0.1` trap is gone at both ends: the project Site URL is
  `https://www.veritasapp.au`.
- **Enumeration: the magic-link form leaks account existence.** See below.

### Evidence

Admin `generateLink` (no email sent, logs `user_recovery_requested`) for the
audit account:

| request | `redirect_to` returned |
| --- | --- |
| `redirectTo: https://www.veritasapp.au/auth/callback` | `https://www.veritasapp.au/auth/callback` |
| no `redirectTo` (Site URL fallback) | `https://www.veritasapp.au` |

So the production host is on the redirect allow list and the Site URL is not
localhost. **The reset/magic link points at production.**

Provider enumeration probe against `POST /auth/v1/recover` and
`POST /auth/v1/otp`:

| call | result |
| --- | --- |
| `/recover` unknown address | `200 {}` (enumeration-safe) |
| `/otp` unknown, `create_user: false` | `422 {"error_code":"otp_disabled","msg":"Signups not allowed for otp"}` |
| `/otp` existing audit account, `create_user: false` | `200` (one real email queued to the audit address) |

`contexts/auth-context.tsx` sends `shouldCreateUser: false` for the magic link
and surfaces the provider message through `readableAuthError`. An unknown
address therefore gets a visibly different answer ("Signups not allowed for
otp") from a known one ("We sent you a magic link!"). That is a working account
enumeration oracle, reachable by anyone with the anon key (which the browser
ships) and by the modal itself. It is not rate-limited beyond the shared
`otp`/email limits.

### Recommendation (needs approval — not applied)

1. Add a real password-reset path, or state in the UI that none exists. Without
   it, "locked out" means "must request a magic link", which the app itself
   warns is capped for the whole project.
2. Make the magic-link request enumeration-neutral in the UI: always render
   "If that address has an account, a link is on its way", and do not surface
   `otp_disabled` verbatim. Provider-side, the check is already consistent for
   `/recover`; `/otp` is the leak.
3. If production use is intended, configure custom SMTP; the default sender is
   2 emails/hour and best-effort.

## 2. Cost gating

Provider keys are present in `.env.local` (values not printed):
`DEEPSEEK_API_KEY`, `MISTRAL_API_KEY`, `ELEVENLABS_API_KEY`, `CRON_SECRET`.
Policy ceilings are from `lib/rate-limit/policies.ts`, applied in `proxy.ts`
for every `/api/*` request (durable, Postgres-backed; anonymous keyed by hashed
IP, signed-in by user id).

### Verdict

**The platform is not $0 in normal operation.** Anonymous callers can reach
paid providers, bounded by per-IP, per-day and global-daily ceilings. The
ceiling is the spend cap; there is no "free tier" hard stop at $0.

### Path / gate / verdict

All paths below are `POST` unless noted. "Policy" is consumed durably by
`proxy.ts` before the handler; `global` is one shared anonymous bucket per day,
so it is the hard ceiling regardless of how many IPs a caller uses.

| path | provider | auth | durable gate (anon / global-day) | cache | verdict |
| --- | --- | --- | --- | --- | --- |
| `/api/translation/ai` | DeepSeek | none | `translationAi` 60/min, 200/day / 1,500 | `cached_translations` read first | Gated; anonymous spend possible. A cache miss may call DeepSeek twice (one truncation retry at a larger budget, line 1691). |
| `/api/generate-embedding` | Mistral `mistral-embed` | none | `embeddingGeneration` 60/min, 300/day / 3,000 | none | Gated; every call is a provider call. Returns a zero-vector mock on provider failure, so a failure is free but silently useless. |
| `/api/translate`, `/api/translate/text` | DeepSeek | **session required** (401) | `translateText` 20/min, 300/day per user (in-route) | reads cache (`result.cached`) | Gated + authenticated. Correct. |
| `/api/translation/quality` | DeepSeek | none | `translationQuality` 20/min, 100/day / 1,000 | report cache | Gated; anonymous spend possible. |
| `/api/commentary/generate` | DeepSeek | optional user | `commentaryGeneration` 10/min, 50/day / 400 | pipeline cache (`force` bypasses) | Gated; anonymous allowed. `force: true` skips the cache, so a caller can force spend inside the quota. |
| `/api/sermon/generate` | DeepSeek (`chat`/`reasoner`) | optional user | `sermonGeneration` 3/min, 15/day / 100 | none | Gated; anonymous allowed, long outputs. |
| `/api/devotional/generate` | DeepSeek | none | `devotionalGeneration` 20/min, 80/day / 800 | none | Gated; anonymous allowed. |
| `/api/content/*` | DeepSeek (`content-engine`) | none | `contentGeneration` 20/min, 100/day / 1,500 | template table | Gated; anonymous allowed. |
| `/api/research`, `/api/research/{concept,exegesis,historical,systematic}` | DeepSeek | none | `researchAi` 20/min, 100/day / 1,000 | none | Gated; anonymous allowed. |
| `/api/theologian/*` | Mastra agents → Anthropic/OpenAI | none | `theologian` 15/min, 60/day / 600 | none | Gated; anonymous allowed. |
| `/api/chat` | DeepSeek (`study-chat`) | **session required** (401) | `chatStudy` 30/min, 400/day per user | conversation rows | Gated + authenticated. |
| `/api/voice/generate` | ElevenLabs | none | `voiceGeneration` 2/min, 5/day / 100 | `audio_cache` | Gated; anonymous allowed. |
| `GET /api/cron/daily-devotional` ×24/day | DeepSeek | `CRON_SECRET` bearer | none (not a user route) | skips subscribers already sent for the hour | Scheduled spend, correctly protected. Cost scales with subscriber count, deduped per subscriber per day. |

Notes on the fan-out:

- The first `POST /api/translation/ai` on a fresh instance may start
  `ensureHotPassagesWarm`. It reads `cached_translations` for the 8
  `HOT_PASSAGES` and only generates the missing ones, so steady state is 0
  provider calls. The 15-minute guard is per-process (`globalThis`), so a cold
  start re-checks the cache — cheap, and generation only for genuinely missing
  rows.
- No provider path was found outside `proxy.ts`'s `/api/:path*` matcher. No
  ungated anonymous model call exists. Retry loops exist but are bounded
  (one truncation retry; the cron dedupes per subscriber).

**So: not $0.** Worst-case anonymous spend is the sum of the global buckets:
1,500 + 3,000 + 1,000 + 1,000 + 400 + 100 + 800 + 1,500 + 600 + 100 = about
**10,000 provider calls/day**, plus the fixed 24 cron generations. That is a
deliberate ceiling, not an absence of one. If the intent is genuinely $0 in
normal operation, the anonymous allowances (and/or the keys' budgets) need to be
zero, which is a policy change for approval — not applied.

## 3. Production health

### Vercel runtime errors — last 7 days

`get_runtime_errors` for `prj_nvaB6AVdsfIldb6STRvFdK2RWNrZ` (team
`team_JGimefXxacXsNz0zVsYDo7XP`) returned **no runtime error clusters** in the
7-day window. Nothing to aggregate; this is an empty finding, not a gap.

### Supabase advisors

Security:

| lint | count | triage |
| --- | --- | --- |
| `rls_disabled_in_public` | 1 | **Benign — confirmed.** `public.spatial_ref_sys` is PostGIS reference data (`relowner = supabase_admin`); `ST_Transform` reads it as the invoking role, so RLS must not be added. `docs/REMAINING_TASKS.md` already records this exemption. |
| `rls_enabled_no_policy` | 13 | **Benign.** These are the deliberately deny-all tables (`api_rate_limits`, `audio_cache`, `commentary_runs`, `community_insights`, `live_engagement`, `user_breakthroughs`, `user_learning_patterns`, two `_aiv_*` staging pairs, one locked backup). Only the service role reads/writes them. Verified in code: `audio_cache` and `commentary_runs` are touched only through the service client. |
| `function_search_path_mutable` | 40 | **Real, low.** Harden with `alter function … set search_path = ''` on the 40. None currently reference user-controlled schemas, so this is defence in depth. Needs approval (DDL). |
| `extension_in_public` | 3 | **Real, cosmetic/risky.** `vector`, `pg_trgm`, `postgis` live in `public`. Moving them rewrites type qualification across the schema; not worth it now. |
| `materialized_view_in_api` | 2 | **Benign.** `lightning_search` (scripture cache) and `popular_thematic_searches` (aggregated theme counts) are public read surfaces. |
| `pg_graphql_anon/authenticated_table_exposed` | 77 / 79 | **Live but mostly benign.** `pg_graphql` is installed (schema `graphql`), so every anon-SELECT table appears in GraphQL. RLS still filters rows, and the 13 deny-all tables return nothing. The exposed set is the corpus plus these deny-all tables; no user table gains rows this way. Worth a review pass, not an incident. |
| `anon_security_definer_function_executable` | 8 | **Benign — checked the risky one.** `get_recommended_content(user_id, …)` reads `auth.uid()` and refuses to honour the argument unless it equals the caller or the caller is `service_role`; anon gets the public fallback. The others are public corpus/geo lookups. |
| `auth_leaked_password_protection` | 1 | **Real and relevant.** HIBP password checking is off. With no reset flow (above), a leaked password is also unrecoverable without a magic link. Enable at Authentication → Attack Protection; dashboard-only, not changed. |

Performance:

| lint | count | triage |
| --- | --- | --- |
| `unused_index` | 148 | Benign. Writer-heavy import paths leave indexes unused in this window; drop only on measured write cost. |
| `no_primary_key` | 1 | Benign. `hebrew_occurrences_annotation_backup_20261021` is a frozen, deny-all backup. |
| `unindexed_foreign_keys` | 10 | Real, low. `commentary_runs.cached_translation_id` and the `community_*` user FKs. Add covering indexes when those tables grow. |
| `auth_rls_initplan` | 63 | Real, low. `auth.uid()` re-evaluated per row. Wrap as `(select auth.uid())`. |
| `multiple_permissive_policies` | 36 | Real, low. Merge duplicate SELECT policies per role. |
| `duplicate_index` | 2 | Real, safe. `greek_occurrences` has `idx_greek_occurrences_book_chapter` = `idx_occurrences_book_chapter_verse`; `hebrew_occurrences` has `hebrew_occurrences_unique_word` = `hebrew_occurrences_word_verse_wlc_key`. Drop one of each pair after approval. |

No schema, RLS, auth-config or policy change was made.

## 4. Test account

`audit+signup1795316304@veritasapp.au`
(`88cc4ab4-b637-4b31-9459-1531d22e016f`) still exists and can be deleted. This
pass added no users. One real magic-link email was queued to that address during
the enumeration probe; two `generateLink` calls for it logged
`user_recovery_requested` but send nothing.


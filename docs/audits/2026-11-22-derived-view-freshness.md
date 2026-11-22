# Derived-view freshness: `lexicon_word_verses` — 2026-11-22

## Answer first

**`public.lexicon_word_verses` is NOT stale today.** Measured read-only on the
production project (`quxkresmbyfgfzaemadj`, PostgreSQL 17.6) via the Supabase
MCP `execute_sql`:

| Measurement | Materialised view | Live `lexicon_corpus_tokens` | Difference |
| --- | ---: | ---: | ---: |
| rows `(language, strong's, book, chapter, verse)` | 375,541 | 375,541 | **0** |
| tokens (`sum(tokens)`) | 441,652 | 441,652 | **0** |
| row-level `EXCEPT` (view − live) | — | — | **0** |
| row-level `EXCEPT` (live − view) | — | — | **0** |
| Strong's numbers whose token or verse count differs | — | — | **0 of 14,064** |

The largest offender does not exist: the per-Strong's diff returned no rows.
All three languages agree on both counts:

| Language | View rows (groups) | Tokens | Distinct numbers |
| --- | ---: | ---: | ---: |
| Hebrew | 258,947 | 294,825 | 7,956 |
| Aramaic | 4,106 | 4,731 | 692 |
| Greek | 112,488 | 142,096 | 5,416 |
| **total** | **375,541** | **441,652** | **14,064** |

**No refresh was performed.** A `refresh materialized view` against a view that
already matches its source would have rewritten 375,541 rows to produce the same
content; the measurement says the documented operation was not needed today.
The risk is **latent, not live**.

### Corroboration that the match is real, not a coincidence of totals

- `pg_class.reltuples` for the view is 375,541, and `pg_stat_all_tables` records
  `n_tup_ins = 375,541` for it — one population of the current row count, with
  `last_autoanalyze = 2026-11-14 10:58:17 UTC`.
- The occurrence rows that feed the grouping were last **created**
  2026-10-21 (`hebrew_occurrences`) and 2026-10-25 (`greek_occurrences`), both
  before that population.
- `hebrew_words` gained rows through 2026-11-17 and `greek_words` through
  2026-11-21, but an import of lexicon *entries* only changes the view when an
  occurrence gains a link to the new row, and no occurrence did (the row-level
  diff is 0). The 2026-11-18 morpheme backfill wrote
  `hebrew_occurrence_morphemes`, not `hebrew_occurrences.hebrew_word_id`, so it
  did not change this grouping either.

The row-level `EXCEPT` is the load-bearing measurement: equal totals could hide
two compensating moves, and a per-number total could hide a token that moved
between verses inside one number. Both are excluded by the exact row diff in
both directions.

## The public surfaces agree — three numbers side by side

Counts were read from the production deployment on 2026-11-22.

**Database side** (entry path vs the analysis functions that read the view):

| Strong's | `/lexicon/<id>` (`lexicon_corpus_summary`, live) | `lexicon_cluster_seeds` (view) | `lexicon_concentration` (view) |
| --- | --- | --- | --- |
| H430 אֱלֹהִים | 2,598 tokens / 2,245 verses | 2,598 / 2,245 | 2,598 / 2,245 |
| H3068 יְהוָה | 6,521 / 5,522 | 6,521 / 5,522 | — |
| G3056 λόγος | 332 / 318 | 332 / 318 | 332 / 318 |

**Public page side** — the analysis page's concentration table (view) against
the same numbers' entry pages (live), read from the rendered HTML:

| Strong's | `/lexicon/analysis?language=hebrew` | `/lexicon/<id>` | Result |
| --- | --- | --- | --- |
| H4210 | 57 tokens / 57 verses | 57 / 57 | agree |
| H635 | 55 / 45 | 55 / 45 | agree |
| H2001 | 54 / 45 | 54 / 45 | agree |

Those three rows are the first three of the 15 Hebrew rows the table publishes;
the automatic canary below checked all 15 Hebrew and the single Greek row
(G721, 31 / 29) and passed.

## Caching: what would keep serving stale numbers after a refresh

- **`/lexicon/analysis` is not cached.** The route declares
  `export const dynamic = 'force-dynamic'`, `lib/services/lexicon-reference.ts`
  contains no `unstable_cache`, and live response headers for
  `/lexicon/analysis?language=hebrew` and `?language=greek` were
  `cache-control: private, no-cache, no-store, max-age=0, must-revalidate`,
  `x-vercel-cache: MISS`, `age: 0`. A refresh is visible on the next request.
- **The entry page's printed counts are live.** `lexiconPageData` is wrapped in
  React `cache()`, which is per-request memoisation only.
- **The one cache that can outlive a refresh is the related-entries block.**
  `lib/seo/lexicon-related.ts` reads `lexicon_word_verses` for its shared-verse
  sample and wraps the read in
  `unstable_cache(..., { revalidate: 86_400, tags: ['lexicon-relations'] })`.
  After a refresh, an entry page's "shared verse" relations can lag by up to
  24 hours. It never affects the Tokens/Verses counters (those are live), and it
  is the only view-derived figure served from a cross-request cache.
  **Mitigation:** wait out the 24h TTL, or invalidate with
  `revalidateTag('lexicon-relations')`. No route currently calls that tag, and
  `app/api/**` is outside this task, so the mitigation is recorded, not added.

## The guard added

### What runs automatically (no secret)

`.github/workflows/lexicon-view-freshness.yml`, daily at 05:53 UTC and on
`workflow_dispatch`, runs:

```
npm run check:view-freshness -- --scope=http
```

It reads `/lexicon/analysis` for Hebrew and Greek, parses the concentration
table, and compares every published `(Tokens, Verses)` with the same number's
entry page. It fails and opens/comments on a "Lexicon derived-view staleness"
issue when a count disagrees, when a page cannot be read, **or when the table
cannot be parsed at all** — a layout change must make the guard blind loudly,
not green silently. It also has `--self-test`, which proves offline that
agreement passes, a +1 difference fails, and a missing table is reported blind.

**Honest coverage:** today the analysis page publishes **16 numbers** (15
Hebrew, 1 Greek). That is 16 of 375,541 view rows — a canary, not a proof. It
catches drift that touches a concentrated number and cannot see drift anywhere
else. It is deliberately not described as "the view is current".

### What needs a human (the complete check)

`scripts/check-lexicon-view-freshness.ts --scope=database` compares every row
in one read-only statement (`FULL_DIFF_SQL` in
`scripts/lib/lexicon-view-freshness.ts`, reproduced below). It exits 0 when the
view matches, 1 when it does not (printing the ten worst numbers), and 2 when
the credential cannot read — never a false green.

```
AUDIT_DATABASE_URL=... npm run check:view-freshness -- --scope=database
```

**Why it is not wired into CI.** The only database credential this repository
has in Actions is `AUDIT_DATABASE_URL`, the SELECT-only `veritas_audit_ro`
role. Measured:

| Role | `lexicon_word_verses` | `lexicon_corpus_tokens` |
| --- | --- | --- |
| `veritas_audit_ro` | **no SELECT** | **no SELECT** |
| `anon` / `authenticated` | no SELECT | SELECT |
| `service_role` | SELECT | SELECT |

Every function that reads the view (`lexicon_cluster_seeds`,
`lexicon_concentration`, `lexicon_concentration_outliers`, `lexicon_collocations`,
`lexicon_corpus_verses`) is `service_role`-only, and the service-role key is
deliberately not used in scheduled jobs (`database-integrity.yml` documents
why). So the full comparison cannot run unattended with today's grants.

**Recorded follow-up, not applied:** a single privilege change would let the
existing daily `database-integrity` job run the full check:

```sql
grant select on public.lexicon_word_verses, public.lexicon_corpus_tokens
  to veritas_audit_ro;
```

It was not applied because this task permits only the documented
`refresh materialized view` write and forbids schema/privilege changes. Until
it is applied, the full check is one command for a human with a credential that
can read — run it after any corpus import, and before trusting the analysis
page.

### The full SQL

```sql
with mv as (
  select language, strongs_number, book, chapter, verse, tokens
  from public.lexicon_word_verses
),
live as (
  select language, strongs_number, book, chapter, verse, count(*)::int as tokens
  from public.lexicon_corpus_tokens
  group by 1, 2, 3, 4, 5
),
diff as (
  (select * from mv except select * from live)
  union all
  (select * from live except select * from mv)
),
by_number as (
  select language, strongs_number, count(*)::int as differing_rows
  from diff
  group by 1, 2
)
select
  (select count(*) from mv) as mv_rows,
  (select coalesce(sum(tokens), 0)::bigint from mv) as mv_tokens,
  (select count(*) from live) as live_rows,
  (select coalesce(sum(tokens), 0)::bigint from live) as live_tokens,
  (select count(*) from diff) as differing_rows,
  (select count(*) from by_number) as differing_numbers,
  (select coalesce(json_agg(x order by x.differing_rows desc), '[]'::json)
     from (select * from by_number limit 10) x) as offenders;
```

Running exactly this statement through the Supabase MCP on 2026-11-22 returned
`375541 / 441652 / 375541 / 441652 / 0 / 0 / []`.

## Reproduce

```bash
npm run check:view-freshness -- --self-test          # offline parser proof
npm run check:view-freshness -- --scope=http         # the daily canary
AUDIT_DATABASE_URL=... npm run check:view-freshness -- --scope=database
```

`POSTGRES_URL` in `.env.local` is stale (`28P01`); do not retry it. Use the
Supabase MCP `execute_sql` or a credential that can read the relations.

## What this pass did not do

No refresh (not needed), no schema or privilege change, no migration, no write
to `cached_translations` (31,354 rows, prose digest
`13206ce8bec177757b050948ea418443a5a0637fa9d6c29f64f3d6285fc7c3ae`, unchanged),
no `$` model spend.

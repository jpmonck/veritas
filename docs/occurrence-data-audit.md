# Stored original-language data audit

Date: 2026-10-25. This is a read-only audit: no migration was applied, no row
was written, and nothing was staged or committed.

## 1. Bottom line

The occurrence tables are sound *as derivations*: the database half of the gate
now runs and agrees with the offline half, and the Aramaic table is short for a
known structural reason (its lexicon is a 674-row subset), not because rows were
corrupted. The most damaged stored body is `cached_translations.original_text`:
12,258 of the 30,666 rows that can be resolved against a verse are shorter than
that verse, and 6,171 Greek rows are not just short — their words are in the
wrong order.

The single most important conclusion for the data: **the Aramaic table does not
need a row backfill to be correct in the product; it needs the union it already
has, plus a guard against the consumers that still read it alone.** The cache is
the opposite: the read path re-verifies the translation but never re-derives
`original_text`, so a corrupt cached verse is served indefinitely.

## 2. What access path actually works

`scripts/audit-occurrence-counts.ts:207-268` now tries PostgreSQL first and
falls back to the Supabase REST API when the pooler connection fails. The live
run settles the access question:

```
Postgres connection failed (self-signed certificate in certificate chain);
falling back to the Supabase REST API
database: read through the Supabase REST API (paged at 1000 rows)
```

The pooler URL in `.env` is rejected before authentication
(`SELF_SIGNED_CERT_IN_CHAIN`). Disabling certificate verification moves the
failure to `password authentication failed`, so the credential itself is also
stale. The service-role REST key works and was used for every measurement in
this document.

This was a defect in the gate, not a credentials problem: before the fallback,
`--scope=database` only used the pooler and printed `database: skipped (...)`.
The audit now uses the path that works. The database scope remains opt-in;
`npm run audit:occurrences` is still the derived gate.

## 3. The database audit, measured

Command:

```
node --env-file=.env node_modules/tsx/dist/cli.mjs \
  scripts/audit-occurrence-counts.ts --scope=database
```

Result (read-only, REST):

| language | verses | rows | positioned | complete | unjudged | findings |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Greek | 7,958 | 141,890 | 141,890 | 7,942 | 0 | 16 |
| Hebrew | 23,213 | 305,517 | 305,507 | 23,208 | 0 | 5 |
| Aramaic | 269 | 4,846 | 4,839 | 264 | 0 | 5 |

The Aramaic `rows` figure is the union, not the table: 4,312 raw rows (4,305
positioned, 7 unpositioned) plus 534 rows restored from `hebrew_occurrences`.
The raw table has 268 verse keys; the source population has 269 because
Genesis 31:47 has two Aramaic-morphology words. The union restores its whole
9-word Hebrew verse, which accounts for the 9-row difference between the 534
restored rows and the 525 positions that are absent from the Aramaic table.
`lib/bible/verse-language.ts` classifies Genesis 31:47 as Hebrew, so this is an
audit-population artifact, not a verse the Aramaic route serves.

### 3.1 Findings that are real

- **Greek, 16 empty verses.** Matthew 17:21, 18:11, 23:14; Mark 7:16, 9:44,
  9:46, 11:26, 15:28; Luke 17:36, 23:17; John 5:4; Acts 8:37, 15:34, 24:7,
  28:29; Romans 16:24. These are the classic KJV-only/bracketed verses. TAGNT
  carries primary positions for them and the corpus loader would emit rows, but
  `greek_occurrences` has none. Whether the importer's omission is intentional
  is not recorded in this checkout. The derived audit passes because it judges
  the loader's would-be rows, so this is a genuine derived-vs-stored divergence.
- **Hebrew, 5 unpositioned verses.** Genesis 6:18, Genesis 18:11, Isaiah 6:3,
  Isaiah 55:7, Leviticus 16:21; each has 2 unpositioned legacy rows. The
  positioned run is complete (`stored == source`), so no word is missing. The
  existing reconciliation migrations
  (`supabase/migrations/20261021140000_reconcile_unpositioned_hebrew_occurrences.sql`,
  `20261021150000_reconcile_unpositioned_hebrew_by_form.sql`) reduced but did
  not eliminate this population.
- **Aramaic, 5 unpositioned verses.** Daniel 2:4 (2 rows), Daniel 2:37 (1),
  Daniel 3:25 (1), Daniel 7:13 (2), Ezra 4:8 (1). Same shape: legacy duplicates
  with no position; the union ignores them by construction, and the audit puts
  them back into the shape so they are not silently dropped.

The database scope currently exits 1 on these 26 findings. That is the honest
result, not a regression: the derived gate is what CI runs today.

## 4. Gap B: the Aramaic table is short, and the union is the right fix

### 4.1 Measurements

Comparing `aramaic_occurrences` to `hebrew_occurrences` at the same
`word_index` (the two tables share Leningrad/MT numbering):

- 268 Aramaic-table verses; 200 of them lack at least one positioned word.
- 525 positions are missing in total. Ezra 4:9 is 7 of 17.
- 0 form mismatches at shared positions, 0 positions present only in the
  Aramaic table, 0 duplicate Hebrew positions. This is what makes the union
  legitimate.
- 521 of the 525 missing words carry Aramaic morphology (`A*`). 4 do not; 97
  of the 525 have no Strong's number at all (the classes overlap).
- The 521 words cover 52 distinct Strong's numbers, and **none of those 52 is
  in `aramaic_words`** (674 rows). This is the filter that produced the short
  table: the importer only writes a row when it can resolve the lexeme.

### 4.2 Why a row backfill is not the first move

`aramaic_occurrences.aramaic_word_id` references `aramaic_words(id)` and the
unique key is `(aramaic_word_id, book, chapter, verse, wlc_id)`. To backfill
the 521 words properly you must first create 52 `aramaic_words` rows
(definitions, transliterations, part of speech, state/stem/conjugation). Those
52 lexemes are not in this checkout, and the definitions cannot be inferred
from the Hebrew rows without a lexicographic decision.

A row-only backfill (`aramaic_word_id = null`, Hebrew `strongs_number`) would
make the count pass but would lose the `hebrew_words` lexicon join that the
union supplies today. That is worse than the current state: the reader would
get the right number of words with no definition, instead of the right words
with the Hebrew lexicon. The 4 non-Aramaic words would still be omitted.

The union is already implemented in the places that matter and is not a
workaround bolted onto one route:

- `lib/bible/occurrence-coverage.ts:28-71` (the union contract) and `:126-145`
  (`mergeOccurrenceRows`)
- `lib/verification/oracle.ts:287-330` (oracle verse rows)
- `app/api/translation/ai/route.ts:1519-1586` (AIV route)
- `scripts/lib/occurrence-database.ts:323-385` (this audit)
- `scripts/lib/occurrence-audit.ts:36-42` states the exception explicitly

### 4.3 Recommendation

**Keep the union, document the invariant, and fix the consumers that bypass
it.** Do not rename or replace `aramaic_occurrences`; that would break the
writers (`scripts/populate-aramaic-occurrences.ts`,
`scripts/enrich-aramaic-with-bhsa.ts`) and every external consumer while the
table remains a valid derivative.

If the table is ever to be self-sufficient, the sequence is: (1) curate the 52
missing `aramaic_words` rows, (2) backfill `aramaic_occurrences` from
`hebrew_occurrences` for the 521 Aramaic-morphology positions only, using the
new `aramaic_word_id` and the existing `wlc_id`, (3) re-run
`--scope=database`, (4) keep the union anyway as defence in depth. No migration
is drafted here because step 1 is a data-authoring task, and a migration that
invents 52 definitions would be worse than the current, correct-at-read-time
state.

### 4.4 Remaining single-table Aramaic consumers

These read `aramaic_occurrences` without the union and will silently get the
short list:

| path | what it does | risk |
| --- | --- | --- |
| `lib/services/bible-data-service.ts:1173-1248` | Aramaic branch of `getOriginalLanguageData` selects the table alone, orders by `word_index` | High: the reader/verse panels get 4,305 positioned rows instead of the union's 4,839; the 7 unpositioned rows get an array index as a position |
| `lib/services/bible-data-service.ts:1256-1300` | chapter-last fallback queries the Aramaic table alone | Low: only runs when no words were returned, and the English chapter bound usually overrides it |
| `lib/services/chapter-lexicon.ts:130-185`, `:267-270` | loads Aramaic and Hebrew, then **prefers Aramaic-only rows when any exist** | Highest visible risk: Ezra 4:9 renders 7 words, not 17, because the Hebrew backfill is filtered out after being fetched |
| `lib/services/lexicon-catalog.ts:85-105`, `:459-476`, `:525-529` | occurrence counts/books by `aramaic_word_id`; `aramaic` has no `positionedBy` filter | Undercounts 525 occurrences and includes the 7 unpositioned legacy rows |
| `lib/services/concept-mapper-service.ts:78-80`, `:117-140` | concept occurrence counts by word ID; only Hebrew filters `word_index IS NULL` | Undercounts Aramaic occurrences and counts the 7 legacy rows |
| `lib/services/bhsa-discourse-service.ts:29-71` | Strong's discourse lookup reads both tables but does not merge verse words; Aramaic branch has no `word_index IS NULL` filter | Missing 525 discourse hits; the 7 unpositioned rows have no BHSA data today, so the null-filter impact is latent |
| `supabase/migrations/20261021170000_fingerprint_hebrew_positioned_only.sql:200-334` | SQL `get_authorial_fingerprints`: `aramaic_base` and all four annotation subqueries read `aramaic_occurrences` alone | High: the Aramaic authorial profile reports 4,312 tokens instead of 4,830. Fixed by `20261025090000_fingerprint_aramaic_union.sql`; see 4.5 |

Writers (`scripts/populate-aramaic-occurrences.ts:230`,
`scripts/enrich-aramaic-with-bhsa.ts:277`) are not read consumers and were not
changed.

### 4.5 The SQL consumer: `get_authorial_fingerprints`

`supabase/migrations/20261021170000_fingerprint_hebrew_positioned_only.sql` was
the last single-table Aramaic consumer and the only one outside the TypeScript
gates. Its `aramaic_base` (:200-211) selected from `aramaic_occurrences` alone,
and its `clauseDomains` / `clauseDomainDistribution` (:227-267, :294-334),
`phraseFunctions` and `semanticTags` subqueries read the same table directly.
It already applied `word_index is not null` to Hebrew; Aramaic never got the
equivalent.

`supabase/migrations/20261025090000_fingerprint_aramaic_union.sql` replaces the
Aramaic branch with the union the runtime uses:

- positioned `aramaic_occurrences` rows are primary and keep their
  `aramaic_words` join;
- positioned `hebrew_occurrences` rows fill only positions the Aramaic table
  lacks, resolving their lexeme through `hebrew_words`;
- `word_index is not null` is applied to both sides, dropping the 7
  unpositioned legacy rows;
- the union is restricted to verses that already have a positioned Aramaic row,
  so the Hebrew portions of Daniel and Ezra are not pulled in;
- all four annotation subqueries now unnest the union CTE instead of the table.

The existing migration was not edited: it is applied. `20261021170000` is not
in `supabase_migrations.schema_migrations` (the ledger has only the two CLI
rows), so the evidence is behavioral: the live RPC returns Genesis
`tokenCount` 20,612, which is the positioned count, not the 20,616 unfiltered
count.

Measured before apply over the service-role REST API, and computed in
TypeScript with the same union rule (stable `order=id` pagination; an earlier
unordered probe was discarded because PostgREST page boundaries duplicated and
skipped rows):

| book | tokenCount | uniqueLemmas | hapaxCount | lexicalDensity |
| --- | ---: | ---: | ---: | ---: |
| Daniel before | 3,271 | 530 | 184 | 0.1620 |
| Daniel after | 3,603 | 607 | 229 | 0.1685 |
| Ezra before | 1,028 | 258 | 114 | 0.2510 |
| Ezra after | 1,212 | 309 | 141 | 0.2550 |
| Jeremiah before | 13 | 12 | 11 | 0.9231 |
| Jeremiah after | 15 | 14 | 13 | 0.9333 |
| `__combined__` before | 4,312 | 641 | 294 | 0.1487 |
| `__combined__` after | 4,830 | 757 | 366 | 0.1567 |

The combined delta decomposes exactly: +338 backfilled positions in Daniel and
+185 in Ezra and +2 in Jeremiah (= 525), minus 6, 1 and 0 unpositioned legacy
rows (= 7), for 4,312 - 7 + 525 = 4,830. Four of the 525 are Hebrew-morphology
words at Daniel 2:4:1-4, the Hebrew lead-in of that mixed verse; the runtime
union includes them too, so the SQL is consistent with the reader.

Genesis 31:47 is **excluded** from the Aramaic profile. It has two
Aramaic-morphology words among its nine (`hebrew_occurrences` indices 4 and 5)
but zero `aramaic_occurrences` rows, and `lib/bible/verse-language.ts`
classifies the verse as Hebrew. Including it would add 9 Hebrew words to a
verse the Aramaic route does not serve; the union restriction is what keeps the
expected total at 4,830 rather than 4,839.

The annotation half of the fix is latent on current data: every
`bhsa_clause_domains`, `bhsa_phrase_functions` and `semantic_tags` array in
these three books is empty on both tables, so those fields are unchanged today.
Routing them through the union means a future BHSA enrichment cannot silently
drop the 525 backfilled words from the profile.

**Status: unapplied and not tested against the hosted database.** The pooler
credential fails at TLS (`SELF_SIGNED_CERT_IN_CHAIN`) and then at password
authentication; the service-role REST key cannot run DDL. The file was executed
against a throwaway local PostgreSQL 14.20 cluster with a fixture that covers a
mixed verse, a shared position, an unpositioned legacy row on each side, a pure
Hebrew verse in Daniel, and a Genesis 31:47-shaped verse. It compiled and
returned the expected tokenCount, hapax and union annotation distributions. To
apply it, run the file in the Supabase SQL editor (or with a working
`POSTGRES_URL_NON_POOLING`), then call
`select * from get_authorial_fingerprints(array['Daniel','Ezra','Jeremiah']);`
and expect 3,603 / 1,212 / 15 / 4,830.

**Guard.** `tests/migrations/authorial-fingerprints-aramaic.test.ts` reads the
highest-version migration that defines the function and asserts that aramaic
tokens come from a union of both tables, each side joins its own lexicon, both
sides filter `word_index is not null`, the Aramaic row wins at a shared
position, the backfill is restricted to Aramaic-covered verses, and no
`from aramaic_occurrences` remains outside the union. It cannot execute SQL (the
suite is offline by design), so it protects the shape rather than the output;
the local fixture execution above is the one-time semantic check.


## 5. Gap C: the cached AIV rows

### 5.1 Can the table be read, and how many rows?

Yes, read-only through the service-role REST key. 30,935 rows, paged at 1,000:

| stored `source_language` | rows | resolved by `verseLanguage` |
| --- | ---: | ---: |
| Greek | 7,634 | 7,811 |
| Hebrew | 23,298 | 22,835 |
| Aramaic | 3 | 289 |

30,666 rows resolve to a source verse; 269 do not. The unresolved set is 201
Greek references with no TAGNT verse (over-range or non-existent, e.g.
Ephesians 3:22, Jude 1:26–31, Mark 11:34), 67 Hebrew and 1 Aramaic. There are
30,808 distinct references, so 127 more rows than references (different UI
language/style/mode variants).

The stored `source_language` is not reliable for Aramaic: almost every Aramaic
verse is stored as `hebrew`, because the cache key uses the request's
`sourceLanguage`. The route still resolves the study language with
`verseLanguage` (`app/api/translation/ai/route.ts:382`), so this is a cache
hit-rate issue, not a correctness issue.

### 5.2 How many look short, and why

Comparing `original_text` word count to the source verse after applying the
stored-coordinate map (`lib/bible/occurrence-coordinates.ts`):

- 12,258 short (40.0% of resolved), 17,540 equal, 868 longer.
- Short by language: Greek 6,985 of 7,610 (91.8%), Hebrew 5,183 of 22,768
  (22.8%), Aramaic 90 of 288 (31.3%).

The short rows are not one phenomenon. Classified against the mapped verse and
the verse at the reference coordinate:

| class | count | reading |
| --- | ---: | --- |
| clean in-order subset | 4,479 | the cached text is a fragment of the right verse, in source order (Hebrew 4,359; Greek 60; Aramaic 60) |
| reordered subset | 6,171 | every cached token is in the right verse, but the order is wrong; **all Greek** |
| old versification | 852 | the text matches the verse at the reference coordinate, not the mapped stored coordinate (Hebrew 821; Aramaic 30; Greek 1) |
| no match | 756 | at least one token is not in the mapped verse (Greek 753; Hebrew 3); this is an upper bound, because orthographic variants land here |

There are also 326 equal-length rows whose tokens do not match the mapped
verse (Hebrew 278; Greek 47; Aramaic 1), and 1,818 rows that match the
at-reference verse but not the mapped verse (the old-versification population
including equal/long rows).

The Greek reordering is measured, not inferred. 1 Corinthians 1:17's cached
text is `εὐαγγελίζεσθαι οὐκ σοφίᾳ Χριστοῦ κενωθῇ …`, a reordering of the
verse's tokens (with one orthographic variant, `ἀλλὰ` vs `αλλ`); the source
order is `ου γαρ απεστειλεν με χριστοσ βαπτιζειν αλλ …`. The current
`fetchWordsFromSupabase` orders Greek by `position`
(`app/api/translation/ai/route.ts:1398-1473`), which is inconsistent with the
observed order, but the exact historical writer is not in this checkout.

The "model output is a summary" hypothesis is not supported by word counts:
only 2 rows have a translation shorter than half the `original_text`, 1 shorter
than a quarter, and 1 non-alphabetic translation. The shortfall is in the
stored source field, before the model. That said, word-count ratios cannot
prove a translation is faithful; a concise English rendering can be shorter
than its Greek source. This audit does not claim to distinguish faithful
compression from summarisation per row; it only shows that the short
`original_text` is not explained by summarisation.

`no_match` cannot be resolved reliably from word counts. 1 Corinthians 1:17 is
in that bucket only because the cached `ἀλλὰ` normalises to `αλλα` while TAGNT
stores `αλλ`; that is an orthographic variant, not a wrong verse. 1,229 short
rows have less than 50% token overlap; those are the ones that need per-row
inspection before being called wrong.

### 5.3 What happens on read today

Trace, all in `app/api/translation/ai/route.ts`:

1. `:385` `getCachedTranslation` returns the row.
2. `:399` if it is not a stored fallback row, the cache branch is taken.
3. `:409-417` `verifyAivPayload` is called without `words`.
   - If `reportIsCurrent` (`:272`), the stored verification report is reused;
     the oracle is not consulted at all.
   - If stale, `loadVerificationEvidence` (`:191-224`) gets no route tokens, so
     it fetches the oracle's full token list for the verse.
4. `:419-421` `persistVerifiedCache` (`:319-345`) writes translation, insights,
   word studies and metadata only. It never writes `original_text` or
   `transliteration`.
5. `:430-432` returns `cachedRow.original_text` unchanged (only a placeholder
   check).
6. `:492-500` the coverage guard runs only on the fresh-generation path, after
   the cached branch has already returned.

So, concretely, for a cached Aramaic row whose `original_text` was built from 7
of 17 words:

- The response's `originalText` is those 7 words.
- If the stored report is current, no oracle lookup happens at all; the
  translation is served as stored.
- If the report is stale, the translation is verified against the oracle's full
  17-word union, but the 7-word `originalText` is still returned and the row is
  "repaired" only in its translation/insight fields. A summary that makes no
  false claim is not blocked, because the verifier checks contradiction, not
  coverage.
- Re-reading the row repeats this forever: `original_text` is never rewritten.

The fix belongs in the read-only route: after `getCachedTranslation`, compare
`original_text` against the oracle's token list (or the same coverage guard)
before serving; on a mismatch, treat the row as a miss and regenerate, and
extend `persistVerifiedCache` to write the corrected `original_text` and
`transliteration`. `app/api/translation/ai/route.ts:430-432` and `:319-345` are
the exact edit points. This audit does not edit that file.

## 6. Proven, unproven, and what needs a credential

Proven by measurement:

- REST read access works; the pooler connection does not. The database gate
  reads the right tables, pages past 1,000 rows, aliases Greek's `position` to
  `word_index`, applies the same classifier as the offline half, and merges
  Aramaic with the same `mergeOccurrenceRows` the runtime uses.
- `--scope=database` reports 16 Greek empty verses, 5+5 unpositioned legacy
  verses, and a complete Aramaic union (534 restored rows).
- The Aramaic table is short by 525 positions in 200 of 268 verses; the missing
  positions are the 52 Strong's numbers absent from `aramaic_words`; shared
  positions agree in form everywhere.
- The cached table has 30,935 rows; 12,258 short `original_text`; 6,171 Greek
  rows are reordered; 852 are old-versification; 4,479 are clean fragments.
- Read-time re-verification does not repair `original_text`.

Not established offline:

- Whether the 16 Greek omissions, the 17 unpositioned legacy rows, and the 52
  missing Aramaic lexemes are deliberate scope decisions or import defects.
  Nothing in the checkout records the decision.
- Which historical code wrote the reordered Greek `original_text`; the current
  query orders correctly.
- Which `no_match` rows are genuinely wrong verses rather than orthographic
  variants (1,229 have <50% token overlap and need inspection).
- Whether an individual cached translation is a summary; word counts alone
  cannot decide that.

What needs a credential, precisely: **a PostgreSQL connection with write/DDL
privilege (or a human running SQL in the Supabase SQL editor).** The current
`POSTGRES_URL_NON_POOLING`/`POSTGRES_URL` values fail at TLS
(`SELF_SIGNED_CERT_IN_CHAIN`); disabling verification yields
`password authentication failed`. The service-role REST key is sufficient for
every read in this audit, but it cannot execute DDL. No credential is needed
to finish the audit; one is needed only to apply a repair.

## 7. Reproduce

```
npx tsc --noEmit
npx vitest run tests/bible/occurrence-database-audit.test.ts
npx vitest run tests/migrations/authorial-fingerprints-aramaic.test.ts
node --env-file=.env node_modules/tsx/dist/cli.mjs \
  scripts/audit-occurrence-counts.ts --scope=database
npm run audit:occurrences
npm run audit:greek
npm run check:fidelity
```

The cache classification was a read-only probe over
`cached_translations` ordered by `reference, id`, paged at 1,000, using
`storedOccurrenceVerses` and the WLC/TAGNT corpora for the expected forms. Its
temporary scripts were deleted; the query and the four class definitions above
are the reproducible specification.

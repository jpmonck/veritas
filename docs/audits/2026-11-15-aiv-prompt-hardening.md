# AIV prompt hardening — 2026-11-15

Three jobs against `aiv-2` (commit `4afde79`): prove mechanically that the prompt
dedup did not lose information, fix the two data defects that were visible in
every prompt, and measure the definition bloat before touching it.

| job | outcome |
| --- | --- |
| 1. claim-set diff | **keep the dedup.** Coverage 67.98% -> 68.78%, no verse collapsed, one per-verse contradiction increase investigated and attributed to the model, not the prompt |
| 2. two defects | both fixed: `[object Object]` is gone from stored rows, prompts and readers; `Cultural Moment` now carries the real `historical_contexts.description` prose, and every always-empty line is omitted rather than printed as `Unknown` |
| 3. definition bloat | measured, **not implemented**: 66.4% of the prompt is definition text and the saving is real, but every candidate cut is lossy. Reported with numbers and a recommendation |

Result: `AIV_PROMPT_VERSION` `aiv-2` -> **`aiv-3`**. Pinned size tests updated in
`tests/services/aiv-prompt.test.ts` (Hebrew 4,082 chars, fingerprint `7c4feac6` ->
`aff9f4b2`; Greek 3,684 -> 3,633).

---

## Job 1 — the claim-set diff

### The pre-committed rule, quoted

Committed to `docs/audits/2026-11-15-aiv-dedup-claim-diff.json` at
`2026-11-15T10:55:00Z`, before any generation:

> PASS iff coverage(aiv-2) >= 0.90 \* coverage(aiv-1) AND no verse with >= 4
> supported claims under aiv-1 falls below 2 under aiv-2; FAIL automatically if
> any verse is `blocked` under aiv-2 only. Contradiction increases are reported.

plus, from the same committed block:

> any verse whose contradicted count is higher under aiv-2 than under aiv-1 is
> reported and, if it is caused by the prompt shape, the dedup is not kept as-is

with `claimCoverage(arm) = SUM(supported) / SUM(asserted)` over nine verses, and
`asserted = report.claimsEvaluated`, `supported = SUM over byClass[*].supported`.

### Applying it

| criterion | result |
| --- | --- |
| coverage threshold: 0.6878 >= 0.90 x 0.6798 = 0.6118 | **met** |
| no verse with >= 4 supported under aiv-1 falls below 2 | **met** — the lowest aiv-2 count is 8 |
| no verse blocked under aiv-2 only | **met** |
| contradicted count higher under aiv-2 in any verse | **triggered**, once: John 3:16, 0 -> 1 |

The contradiction increase was investigated, because the rule makes the verdict
depend on its cause. The claim is `insights[2]#quote-occurrence:0`,
`οὕτως... ὥστε`, verdict `contradicted`, evidence *“quotation belongs to John
3:16, not John 3:14”*. Under `aiv-2` the model cited John 3:14-15 (that citation
verified as `supported`) and quoted the 3:16 span against it; `aiv-2` asserted 32
claims on the verse against `aiv-1`'s 22, and 22 supported against 15. The extra
output carried the extra citation, and the model attached the wrong verse number
to a correct quotation.

That is not a fact the prompt stopped carrying: both arms receive the same
passage reference, the same verse text, the same lexicon and the same
instructions, and the only difference between the arms is that `aiv-1` printed
the same definitions two or three times. Repetition of a definition cannot
supply or withhold a verse number. Aggregate contradictions are equal (7 vs 7),
and the rate fell (3.45% -> 3.41% on 203 -> 205 asserted).

**Verdict: the dedup is kept.** The record keeps the mechanical flag too:
`compareArms()` computes `passed: false`, because its implementation adds
`higherContradiction.length === 0`, a clause the committed sentence does not
contain. That flag is reported as computed and was not edited; the rule as
written is applied in the `verdict` block of the JSON, which is labelled
post-hoc.

### Per-verse claim table

| verse | arm | asserted | supported | contradicted | unresolved | unverifiable | coverage |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Isaiah 53:5 | aiv-1 | 25 | 8 | 3 | 6 | 8 | 32.0% |
| Isaiah 53:5 | aiv-2 | 25 | 8 | 3 | 6 | 8 | 32.0% |
| Genesis 1:1 | aiv-1 | 18 | 13 | 0 | 0 | 5 | 72.2% |
| Genesis 1:1 | aiv-2 | 21 | 15 | 0 | 1 | 5 | 71.4% |
| Psalm 23:1 | aiv-1 | 22 | 15 | 1 | 1 | 5 | 68.2% |
| Psalm 23:1 | aiv-2 | 17 | 13 | 0 | 0 | 4 | 76.5% |
| Deuteronomy 6:4 | aiv-1 | 20 | 15 | 0 | 0 | 5 | 75.0% |
| Deuteronomy 6:4 | aiv-2 | 19 | 14 | 0 | 0 | 5 | 73.7% |
| Genesis 15:6 | aiv-1 | 16 | 10 | 2 | 0 | 4 | 62.5% |
| Genesis 15:6 | aiv-2 | 22 | 15 | 2 | 0 | 5 | 68.2% |
| John 1:1 | aiv-1 | 28 | 22 | 1 | 0 | 5 | 78.6% |
| John 1:1 | aiv-2 | 30 | 24 | 1 | 0 | 5 | 80.0% |
| John 3:16 | aiv-1 | 22 | 15 | 0 | 1 | 6 | 68.2% |
| John 3:16 | aiv-2 | 32 | 22 | 1 | 3 | 6 | 68.8% |
| Romans 8:28 | aiv-1 | 28 | 21 | 0 | 0 | 7 | 75.0% |
| Romans 8:28 | aiv-2 | 16 | 12 | 0 | 0 | 4 | 75.0% |
| Matthew 5:3 | aiv-1 | 24 | 19 | 0 | 0 | 5 | 79.2% |
| Matthew 5:3 | aiv-2 | 23 | 18 | 0 | 0 | 5 | 78.3% |
| **total** | **aiv-1** | **203** | **138** | **7** | **8** | **50** | **67.98%** |
| **total** | **aiv-2** | **205** | **141** | **7** | **10** | **47** | **68.78%** |

Coverage delta **+0.80 points, +1.18% relative** (the rule allows a 10% relative
drop). Supported claims rose 138 -> 141 while asserted rose 203 -> 205.

### Cost and latency, measured against the extrapolation

| | aiv-1 | aiv-2 | change |
| --- | --- | --- | --- |
| prompt chars, 9 verses | 169,787 | 71,348 | −58.0% |
| prompt tokens | 53,272 | 21,565 | −59.5% |
| completion tokens | 8,338 | 8,525 | +2.2% |
| latency, 9 calls | 3,211 ms | 2,645 ms | −17.6% |
| cost, 9 calls | $0.023555 | $0.015200 | −35.5% |
| cost per request | $0.002617 | $0.001689 | −35.5% |

The extrapolation from `4afde79` was 246.4M -> 92.8M input tokens per corpus
pass, a 62.3% cut, ~$41.5 saved. Measured input tokens fell 59.5%, so the
extrapolation is confirmed within ~3 points and is if anything slightly
optimistic. Latency is the weaker claim: 9 samples, provider-side variance, and
DeepSeek bills cache hits, so treat −17.6% as indicative.

### Zero cache writes

`scripts/aiv-dedup-claim-diff.ts` blanks `process.env.SUPABASE_SERVICE_ROLE_KEY`
before importing any Supabase module, keeps only the anon client (no
INSERT/UPDATE policy on `cached_translations`), and probes the table before and
after with a fixed timestamp stamp:

| probe | before | after |
| --- | --- | --- |
| `cached_translations` total | 29,386 | 29,386 |
| English (`ui_language='en'`) | 29,372 | 29,372 |
| rows created on/after the stamp | 0 | 0 |
| rows updated on/after the stamp | 0 | 0 |
| `max(updated_at)` | 2026-11-15T10:42:49Z | 2026-11-15T10:42:49Z |

---

## Job 2 — the two defects

### (a) `Source: [object Object]`

**Root cause, reproduced from the real import source.** In
`data/lexicon-sources/HebrewStrong.xml`, the `source` node of H1121 parses as

```json
{ "w": { "text": 1129, "src": "H1129" }, "text": "from;" }
```

and `scripts/import-hebrew-curated.ts` built the definition with
`` `Source: ${entry.source}` `` — a template literal on an object. `cleanHtml`
had the same bug from the other side: it joined array children with
`join(' ')`, which stringifies a nested object.

| | H1121 |
| --- | --- |
| before | `son a(as a builder of the family name), … etc.) Source: [object Object]` |
| after | `son a(as a builder of the family name), … etc.) Source: 1129 H1129 from;` |

The same code path produced `Usage: [object Object],[object Object] …` for
entries whose `usage` node is an array of objects (302 such entries in the XML).

**Fixes, in three layers:**

1. `scripts/import-hebrew-curated.ts` — `cleanHtml` recurses into arrays and
   object values instead of joining them, and `source` is read as text and
   omitted when empty. New imports recover the real string.
2. `supabase/migrations/20261115210000_lexicon_object_object_artefact.sql` —
   removes the artefact from the rows already stored. Nothing is invented: the
   real source string was never stored, so the field is dropped. Idempotent.
3. `stripLexiconArtefacts()` in `lib/aiv/prompt.ts` — the render-side guard, so
   an un-migrated database cannot inject the token into a paid prompt. Identity
   for any definition that does not contain it.

Measured around the migration:

| table | rows | rows with artefact before | after | definition chars before -> after |
| --- | --- | --- | --- | --- |
| `hebrew_words` | 8,724 | 6,947 | **0** | — -> 4,423,694 |
| `aramaic_words` | 674 | 611 | **0** | — -> 152,598 |
| `greek_words` | 5,699 | 0 | **0** | 697,823 (unchanged) |

Removed: 159,781 chars from `hebrew_words` and 14,053 from `aramaic_words`, all
of them artefact tokens and their separators. Row counts unchanged. In the
post-fix dry run of the nine-verse sample, `[object Object]` occurs **0** times
in the rendered prompts (`definitionBreakdown.wordsWithObjectObject` was 9 for
Isaiah 53:5 alone before).

The readers (`/words/[strongs_number]`, `components/lexicon-entry.tsx`) print the
stored `definition` directly, so the migration fixes those surfaces too.

### (b) `Cultural Moment: Unknown` on every verse

**Root cause.** `historical_contexts` has 15 rows, each with a real `description`
(45–123 chars), but `get_historical_context(period)` only returned `id,
time_period, geographic_region, political_context, cultural_norms,
economic_factors, religious_background`. `historicalContext.description` was
therefore always `undefined` and the renderer printed its `'Unknown'` branch.

Two further falsehoods in the same block:

- `resolveHistoricalPeriod` returned the literal `'Early Roman Empire'` for any
  book the map did not name, so Genesis 1:1 was presented to the model as
  early-Roman.
- `routeFallbackContext` defaulted `genre: 'epistle'` and `author: 'Unknown'` for
  every non-gospel book, so Isaiah was labelled an epistle.

**Fixes:**

- `lib/services/enhanced-aiv-service.ts` reads the table directly
  (`time_period, geographic_region, description`), public-read RLS confirmed, and
  returns `null` when the period is unknown. `resolveHistoricalPeriod` returns
  `string | null`; the map's `Babylonian Exile Administration` is aliased to the
  table's `Exilic Period`, which is where four books (Daniel, Ezekiel,
  Lamentations, Obadiah) previously missed.
- `lib/aiv/prompt.ts` prints a historical/political/passage/cultural line only
  when it has a value, and supplies no `N/A` for a missing definition.
- `app/api/translation/ai/route.ts` states `author` and `genre` only when the
  book map settles them, and the genre map now lists the actual epistles.

**Before / after, real prompts (post-fix dry run of the same nine verses):**

Genesis 1:1, `aiv-2`:

```
**Historical Context:**
- Period: Early Roman Empire
- Writing Date: Unknown
- Cultural Moment: Unknown

**Passage Context:**
- Book: Genesis
- Author: Unknown
- Genre: epistle
```

Genesis 1:1, `aiv-3` — three statements about Genesis were false and one was
vacant; all four are gone, and nothing true was replaced:

```
**Passage Context:**
- Book: Genesis
```

John 1:1, `aiv-3` — the prose is now the table's own text:

```
**Historical Context:**
- Period: 1st Century Palestine
- Cultural Moment: The period of Jesus' ministry and early church, under Roman occupation

**Passage Context:**
- Book: John
- Author: John
- Genre: gospel
```

Prompt-size effect, nine verses: Hebrew 48,487 -> 47,459 chars (−2.1%), Greek
22,861 -> 23,070 (+0.9%, because two seven-character `Unknown`s were replaced by
a 45–123 character description). Net 71,348 -> 70,529 (−1.1%).

### Other always-empty fields in the same section — reported

Six of the seven tables that feed the context block are **empty**, which is why
`aiv-1`/`aiv-2` printed so much noise:

| table | rows | section that never renders |
| --- | --- | --- |
| `political_contexts` | 0 | Political Context |
| `political_semantics` | 0 | per-word political meaning |
| `semantic_evolution` | 0 | Semantic Evolution, per-word temporal meaning |
| `cultural_concept_mappings` | 0 | Cultural Concepts Detected |
| `author_profiles` | 0 | Authorial Context |
| `word_sense_disambiguation` | 0 | Stored word sense |
| `historical_contexts` | **15** | Historical Context — the only real prose source |

So after this change the "contextual intelligence" block is the historical
period plus its description. That is the honest state; the alternative was to
keep printing `Unknown` for four empty sections.

**Residual defect, not fixed (needs editorial judgement):** the date branch of
`resolveHistoricalPeriod` buckets every date at or before 700 BC into
`Neo-Assyrian Crisis`, so an explicit `date: '1445 BC'` on Genesis would be
labelled eighth-century-Assyrian. The route supplies no date on its own, so the
branch is only reachable from a caller that passes one. Fixing it means deciding
period boundaries, which is not a measurement.

---

## Job 3 — definition bloat, measured

Measured on the post-fix dry run (prompts rendered from live rows, no API call)
plus one query against the lexicon tables.

### Definition text as a share of the prompt

| verse | lang | prompt chars | definition chars | share | BDB chars | BDB share |
| --- | --- | --- | --- | --- | --- | --- |
| Isaiah 53:5 | hebrew | 16,170 | 13,303 | 82.3% | 3,953 | 24.4% |
| Genesis 1:1 | hebrew | 7,520 | 5,084 | 67.6% | 1,319 | 17.5% |
| Psalm 23:1 | hebrew | 6,652 | 4,203 | 63.2% | 754 | 11.3% |
| Deuteronomy 6:4 | hebrew | 9,949 | 7,479 | 75.2% | 580 | 5.8% |
| Genesis 15:6 | hebrew | 7,168 | 4,730 | 66.0% | 915 | 12.8% |
| John 1:1 | greek | 5,572 | 2,970 | 53.3% | 0 | 0% |
| John 3:16 | greek | 6,002 | 3,099 | 51.6% | 0 | 0% |
| Romans 8:28 | greek | 6,333 | 3,449 | 54.5% | 0 | 0% |
| Matthew 5:3 | greek | 5,163 | 2,505 | 48.5% | 0 | 0% |
| **total** | | **70,529** | **46,822** | **66.4%** | **7,521** | **10.7%** |

Cleaning definitions would therefore cut more than the dedup did — the dedup
took 58% off a prompt that was 95% definition text.

### Corpus-wide shape of the definitions

`hebrew_words`: 8,724 rows, 4,423,694 chars, mean 507, max 58,963. Split by the
stored markers (`Strong's Definition:` precedes `Usage:`, which precedes `BDB:`):

| segment | chars | share |
| --- | --- | --- |
| headword + TBESH glosses and senses | 2,740,892 | 62.0% |
| Strong's Definition + Usage apparatus | 848,312 | 19.2% |
| BDB apparatus | 834,490 | 18.9% |

The tail is thin but extreme: **58 rows over 5,000 chars hold 680,396 chars
(15.4% of the whole lexicon), and 7 rows exceed 20,000.** The seven longest are
all proper names, and they are long because BDB lists every occurrence:

| strongs | lemma | definition chars |
| --- | --- | --- |
| H5838 | עֲזַרְיָ֫הוּ (Azariah) | 58,963 |
| H8098 | שְׁמַעְיָ֫הוּ (Shemaiah) | 58,445 |
| H4918 | מְשֻׁלָּם (Meshullam) | 36,611 |
| H4641 | מַעֲשֵׂיָהוּ (Maaseiah) | 32,250 |
| H2608 | חֲנַנְיָ֫הוּ (Hananiah) | 26,624 |

One such name entering a prompt costs ~15,000 input tokens, roughly $0.004, more
than the entire nine-verse sample costs in `aiv-2`.

### Recommendation: reported, not implemented

Nothing was cut. Every candidate is lossy in a way this job cannot prove safe:

- BDB is not padding. It is where homonym groups are distinguished — H2490 חָלַל
  carries *bore/pierce*, *play the flute*, and *profane/begin* as separate
  numbered senses, and a gloss that keeps one and drops the others inverts the
  word. A character cap would do exactly that at random.
- The 59,000-character proper-name entries are the one case where truncation
  looks safe, because an occurrence list is not a semantic distinction. But
  "which part of a BDB entry is a reference list" is an import-time judgement,
  and doing it here would mean shipping a heuristic into the prompt path.

What *was* implemented is only what is provably non-lossy: the artefact strip
(0 rows, 0 prompt occurrences after; 173,834 chars of literal `[object Object]`
removed), the placeholder removal (no `Unknown`/`N/A` lines), and the OT/NT
frequency label correction. Each carries its own assertion in
`tests/services/aiv-prompt.test.ts`, including one that a clean BDB definition is
returned byte-identically by `stripLexiconArtefacts`.

Next step if the owner wants the saving: cap the *BDB occurrence-list* segment at
import time for rows above a threshold, with the cap recorded in the row, and
re-run the claim-set instrument over a sample containing proper names
(Nehemiah 8, Daniel 1). That is a separate job with its own measurement.

---

## Verification

| check | result |
| --- | --- |
| `tsc --noEmit` | clean |
| `vitest run` | **183 files / 2,606 tests passed**. Baseline at `4afde79` was 183 / 2,600; the +6 are the new artefact/placeholder tests in `tests/services/aiv-prompt.test.ts` (22 -> 28). No sibling test changes were present. |
| `next build` | succeeded, same route table as before (no new or removed routes) |
| DB post-state | see below |

```
cached_translations total            29,386   (unchanged)
  ui_language = 'en'                 29,372   (unchanged)
  created today (UTC)                    31   all between 03:58:14Z and 06:39:38Z,
                                             i.e. before this job's A/B started at 11:02:48Z
  max(updated_at)          2026-11-15T10:42:49Z (unchanged by this job)
auth.users                                5
word_study_entries                        1
```

None of the 31 rows created today were created by this job: the A/B probe
recorded zero rows created or updated on/after its own 11:02:48Z stamp, and the
newest write in the table predates that stamp by 20 minutes. The 31 are earlier
corpus activity from today.

Prompt pins after the change:

| fixture | chars | fingerprint |
| --- | --- | --- |
| Hebrew | 4,082 (unchanged; the OT/NT label swap is length-neutral) | `aff9f4b2` (was `7c4feac6`) |
| Greek | 3,633 (was 3,684; −24 `- Writing Date: Unknown`, −27 `- Cultural Moment: Unknown`) | — |

## What is not verified

- Prose quality. The instrument measures claims, not style; one decoding per arm
  at temperature 0.3.
- The date-bucket defect above, which needs period boundaries decided.
- The proper-name bloat saving, which is reported only.
- `[object Object]` on the live reader pages, which print the same stored rows the
  migration fixed; the check was the SQL count, not a browser render.

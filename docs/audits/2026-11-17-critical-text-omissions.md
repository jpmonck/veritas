# Ten critical-text omissions served another verse's Greek

Date: 2026-11-17. Project `quxkresmbyfgfzaemadj` (`veritas`). Head at task
start `7be08f9` on `origin/main`.

## The defect

Ten verses the critical text omits (Western non-interpolations / TR-only) had
`cached_translations` rows. Each carried the correct traditional English behind
a Greek `original_text` that belongs to a different verse. A `POST` to
`/api/translation/ai` returned 200, `cached: true`, and the foreign Greek to a
reader. The same request for a row-less omission (Acts 8:37) correctly returned
404 `Not in the critical text`.

Measured live before the repair: all ten references have
`greek_occurrences.text_base = 'tr'` and no `na` rows at all. The six
row-less omissions have no `cached_translations` row and were unchanged by this
repair.

## What the stored Greek actually is

Identified from the database, not from the brief: for each row the stored
token set was matched against the occurrence tables. Nine of the ten are the
**same chapter and verse in another New Testament book**; the tenth is its own
Textus Receptus text. The brief's "another verse" mapping was a hypothesis and
four rows differ from it.

| Reference | stored `original_text` is | brief's mapping | note |
| --- | --- | --- | --- |
| Matthew 17:21 | Acts 17:21 | Acts 17:21 | same |
| Matthew 18:11 | **Acts 18:11** | Mark 1:21ff | differs |
| Matthew 23:14 | Acts 23:14 | Acts 23 fragments | same |
| Mark 7:16 | **1 Corinthians 7:16** | Mark 7:15 tail | differs |
| Mark 11:26 | 1 Corinthians 11:26 | 1 Cor 11:26 | same |
| Mark 15:28 | **1 Corinthians 15:28** | Mark 15:27 tail | differs |
| Luke 23:17 | **Acts 23:17** | Acts 23:18ff | differs |
| John 5:4 | 1 Corinthians 5:4 | 1 Cor 5:4 | same |
| Acts 15:34 | 1 Corinthians 15:34 | 1 Cor 15:34 | same |
| Romans 16:24 | **Romans 16:24 itself** (its own Textus Receptus text) | Rom 16:20ff | differs |

The pattern is the finding: the lookups resolved `chapter:verse` and landed on
Acts or 1 Corinthians because those books carry the coordinate in the critical
text. Romans 16:24 is the exception because the TR text of Romans 16:24 exists
in the same book; its stored tokens are that verse's own words, scrambled.

Evidence per row:

- Matthew 17:21 `⸀ἢ δὲ οἱ ἀκούειν ἕτερον Ἀθηναῖοι … καινότερον` = every token
  of Acts 17:21.
- Matthew 18:11 `δὲ μῆνας ἐν τοῦ αὐτοῖς ἐκάθισεν λόγον ἓξ διδάσκων καὶ
  ἐνιαυτὸν θεοῦ` = every token of Acts 18:11.
- Matthew 23:14 `πρεσβυτέροις … Ἀναθέματι γεύσασθαι ἕως` = every token of
  Acts 23:14.
- Mark 7:16 `τὴν σώσεις εἰ γὰρ ἢ ἄνερ γυναῖκα` = every token of 1 Cor 7:16
  (`τί γὰρ οἶδας, ἄνερ, εἰ τὴν γυναῖκα σώσεις;`).
- Mark 11:26 = every token of 1 Cor 11:26.
- Mark 15:28 `ὑποτάξαντι αὐτῷ … ἵνα ᾖ` = every token of 1 Cor 15:28.
- Luke 23:17 = every token of Acts 23:17 (not 23:18).
- John 5:4 = every token of 1 Cor 5:4.
- Acts 15:34 = every token of 1 Cor 15:34.
- Romans 16:24 = every token of the TR row for Romans 16:24.

## Why the guard did not fire

`fetchOriginalText` refuses a Greek verse with `NoCriticalTextGreekError` before
any word source is read, and `POST` turns it into a 404 with `textBase: 'tr'`.
That refusal is only reachable on the **generation** path. The cache branch runs
first, and the source-text audit cannot rescue the row: `rederiveCachedOriginalText`
compares the stored text with the oracle, but an omitted verse has no
critical-text oracle, so it records `verdict: 'unavailable'`, stamps no
`needsRegeneration`, and serves the row. The verifier re-checks the payload
against the row's own stored text, so it can only grade `unverified`. Every
guard failed open at once.

## The repair

### 1. Data: the ten rows are quarantined (not deleted)

Same convention as the 65 Song of Songs phantoms
(`docs/audits/2026-11-16-song-of-songs-repair.md`): the four existing keys,
`unservable`, `unservableReason`, `unservableEvidence`, `quarantinedAt`, plus
`textBase: 'tr'`. Written as one atomic `metadata || jsonb_build_object(…)`
statement scoped to the ten ids; every other key is preserved. The statement is
idempotent (second run: 0 rows).

`unservableReason` names the critical-text omission and the foreign source, for
example:

> Matthew 17:21 is not in the critical text (NA27/28); the verse exists only in
> the Textus Receptus (Scrivener 1894), and its stored Greek is Acts 17:21

The rows keep their bytes so the contamination stays inspectable.

### 2. Code: the guard runs before the cache lookup

`app/api/translation/ai/route.ts`:

- `probeCriticalText(reference, studyLanguage)` calls
  `bibleService.getGreekTextAvailability(..., 'na')` and runs **before**
  `getCachedTranslation`. It applies only when `verseLanguage(reference)` is
  `greek`, so Hebrew and Aramaic are untouched. A probe failure is not a
  refusal: `getGreekTextAvailability` returns `blocked: false` on error, exactly
  as before.
- `criticalTextOmissionResponse(error)` is the single 404 builder, used by the
  probe and by the existing generation-path catch. One builder is what
  guarantees a cache row and an absent row produce the same body: status 404,
  `error: 'Not in the critical text'`, the NA27/28 + Scrivener 1894 message,
  `textBase: 'tr'`, and no `translation` field.
- `fetchOriginalText` accepts the probe result as an optional fourth argument
  and reuses it, so a cache miss still pays one probe rather than two.

Why this ordering is correct: the critical-text omission is a property of the
reference, not of whether a row exists. Serving must therefore decide it before
storage can influence the answer. The cache is no longer consultable for a
verse the critical text does not carry, so no stored `original_text` — current
or future — can turn an omission into a served translation.

### 3. The no-oracle invariant question

A cheap guard was considered: refuse to serve a Greek row with no
`sourceTextHash` whose reference has no oracle coordinate. Measured live:

| population | rows |
| --- | ---: |
| all cache rows | 31,423 |
| rows without `sourceTextHash` | 21,761 |
| Greek rows without a hash | 542 |
| rows whose derivation marker is `unavailable` | **10** |

The hash-based invariant cannot distinguish the ten from the 532 other Greek
rows without a hash (mostly legitimate legacy `generated`/`reordered` rows), so
implementing it would refuse rows that are not contaminated. It would also be
redundant: the pre-cache probe is the authoritative, reference-level test and
already covers the entire class. **Not implemented**, deliberately.

### 4. Three transcription typos

Corrected by hand at $0; no regeneration. Each replacement was checked byte for
byte against the triage document and the corpus.

| Reference | field | before | after |
| --- | --- | --- | --- |
| Mark 9:31 | `insights[0]` | παραδίδωται | παραδίδοται |
| Ephesians 1:18 | `word_studies[3].word`, `insights[2]`, `metadata` | εἰδῆσαι | εἰδέναι |
| Daniel 4:12 | `word_studies[6].word`, `metadata` | טַטְלֵל | תַּטְלֵל |

The stored verification reports were removed from those three rows
(`metadata - 'verification'`). They graded the rows `contradicted` **because of
the misspelled form** — for example "παραδίδωται is not a form or lemma in Mark
9:31". Leaving the report would serve a contradiction badge citing a typo that
no longer exists; editing the note without re-grading would fake a pass. The
reader's own cache path re-verifies a row without a current report at $0
(`cache-recheck`, no provider call) and writes the honest grade back, so the
first read after deploy performs the re-grade.

## Verification (local)

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **193 files / 2,791 tests passed** (baseline 2,788 + 3
  added).
- `npm run build`: exit 0. No `SecurityFatalError` advisory was raised; `next`
  is 16.4.6.
- New tests in `tests/api/translation-ai-route.test.ts`:
  1. a TR-only verse with a cache row returns the 404 and the cache is never
     read;
  2. a row-less omission (Acts 8:37) returns the same shape;
  3. an ordinary cached Greek verse still returns 200 `cached: true` with its
     English unchanged.

## Reversing the repair

```sql
-- quarantine: remove only the keys this repair added
update public.cached_translations
set metadata = metadata - 'unservable' - 'unservableReason'
                        - 'unservableEvidence' - 'quarantinedAt' - 'textBase'
where metadata->>'unservable' = 'true'
  and reference in ('Matthew 17:21','Matthew 18:11','Matthew 23:14','Mark 7:16',
                    'Mark 11:26','Mark 15:28','Luke 23:17','John 5:4',
                    'Acts 15:34','Romans 16:24');
```

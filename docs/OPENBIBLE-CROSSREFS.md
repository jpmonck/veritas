# OpenBible.info cross-reference import

Measured 2026-11-28. `api.openbible.info` answers `NXDOMAIN`, so the per-request
fetch that used to be the app's only real cross-reference source could only
return nothing. The published compilation behind that API is still served and
is now imported into `cross_references`.

## Source, licence and attribution

- Dataset page: https://www.openbible.info/labs/cross-references/
- Download: https://a.openbible.info/data/cross-references.zip
- Licence: **CC BY 4.0**. The publisher's page states that all content is
  licensed under a Creative Commons Attribution License, and the archive header
  repeats `CC-BY`. The compilation draws primarily on the public-domain
  Treasury of Scripture Knowledge.
- Attribution: rendered on `/credits` from
  `lib/data/cross-reference-sources.ts` and repeated in the import script.
- Measured archive: ZIP **1,984,079 bytes**; `cross_references.txt`
  **8,303,556 bytes**; header + **344,799 data rows** (dated 2026-11-23).

## Normalisation

The archive writes OSIS coordinates; the app stores `Book chapter:verse`.

| Archive | Stored | Rule |
| --- | --- | --- |
| `Gen.1.1` | `Genesis 1:1` | single verse |
| `Rom.1.19-Rom.1.20` | `Romans 1:19-20` | same-chapter range kept |
| `Gen.11.32-Gen.12.1` | dropped | cross-chapter range |
| `Gen.1.1-Exod.1.1` | dropped | cross-book range |

Ranges are **kept, not expanded**. `isResolvableVerseReference` accepts
`Book c:v-v`, and the chapter lookup (`like 'Book c:%'`) matches a range, so a
stored range is a link the reader can follow. Expanding a range into its verses
would multiply rows and let one annotation fill the six-slot reader cap;
cross-chapter ranges cannot be represented without inventing coordinates, so
they are dropped.

Every target is checked against `expectedVerseCount` for the 66-book Protestant
canon before it is stored; out-of-canon verses are dropped, not clamped.

The archive has no connection-type column, so every imported row is stored as
`thematic`. The votes column is mapped as:

| Votes | Strength |
| --- | --- |
| `>= 50` | `strong` |
| `5..49` | `moderate` |
| `1..4` | `weak` |
| `<= 0` | dropped |

The raw count is kept in `notes` (`OpenBible.info votes=N`) so the threshold can
be revisited without re-reading the archive. A negative or zero net vote is the
community declining the link, not a weak recommendation.

### Survival

| Class | Rows |
| --- | ---: |
| Raw data rows | 344,799 |
| Kept | **340,614 (98.786 %)** |
| Dropped: votes `<= 0` | 3,410 |
| Dropped: source out of canon | 57 |
| Dropped: target out of canon | 75 |
| Dropped: cross-chapter/cross-book range | 643 |
| Malformed | 0 |
| Collapsed duplicate keys | 0 |

The raw archive contains 655 rows whose target is a cross-chapter or cross-book
range; 12 of those were already rejected by the vote or canon filters, leaving
the 643 counted above.

## Provenance and verification

Imported rows are written with `source = 'openbible'`, never `api_generated`,
and `verified = false`. Being published is not the same as having been checked
against this corpus; the table's `verified` flag means the latter, and the
whole table remains unverified. The `notes` column carries the raw vote count.

The runtime save path (`saveCrossReferencesToDatabase`) filters AI and curated
proposals whose constrained key already has an `openbible` row, so a lookup
cannot relabel third-party data as model output. This was measured: before the
guard, one John 1:1 lookup changed `John 1:1 → Genesis 1:1` from `openbible` to
`api_generated`; after the guard the same lookup leaves the row `openbible`
(340,613 openbible rows before and after).

## Import invocation

```
npx tsx scripts/import-openbible-crossrefs.ts             # dry run
npx tsx scripts/import-openbible-crossrefs.ts --apply     # write
```

The script upserts on the existing
`UNIQUE (source_reference, target_reference, connection_type)` constraint in
batches of 500, with four retries per batch. Before writing, it reads every row
whose source is not `openbible` and skips a candidate when that row is verified
or ranks better by `orderCrossReferences`; an equal-or-better candidate keeps
the old row's `source_text`/`target_text`. The final idempotent re-run reported
`written 340,613, inserted 0, skipped 1, table 341,012 -> 341,012`.

Measured run history:

- Smoke (`--limit=2000`): written 2,000, inserted 1,987, 13 existing rows
  replaced, table 478 → 2,465.
- Interrupted full run: 149,000 rows written before one transient `fetch
  failed`; the table held 149,461 rows. Retries were added and the run resumed.
- Completed run: written 340,613, inserted 191,551, skipped 1, table
  149,461 → 341,012.
- Final idempotent run: written 340,613, inserted 0, skipped 1, table
  unchanged.

## Table census after import

| Source | Rows | Verified |
| --- | ---: | ---: |
| `openbible` | 340,613 | 0 |
| `api_generated` (pre-existing) | 399 | 0 |
| **Total** | **341,012** | **0** |

All 341,012 rows are `connection_type = 'thematic'`. By strength:

| Strength | `openbible` | `api_generated` |
| --- | ---: | ---: |
| `strong` | 4,578 | 12 |
| `moderate` | 113,783 | 387 |
| `weak` | 222,252 | 0 |

There are 86,841 range targets, and every one matches the same-chapter form
`Book c:v-v`; no cross-chapter range is stored.

Spot-check: `John 1:1 → Genesis 1:1` is present, `strong`, source `openbible`,
`verified = false`, `notes = 'OpenBible.info votes=346'`. Three range targets
stored as ranges: `Romans 8:28 → Romans 8:35-39` (227 votes),
`Genesis 1:1 → John 1:1-3` (389), `John 1:14 → Philippians 2:6-8` (53).

## What the reader sees

Row counts and the first six rows for the five requested verses. "Before" is
the stored table measured on 2026-11-28 (the app's rank, then reference);
"after" is the real `POST /api/research/crossrefs` lookup on a spare dev port,
with the AI source disabled so the measurement is the stored data. The `after
rows` column is the stored count; the route can add the curated fallback on top
(John 1:14 and Romans 8:28 returned 81 and 45 because two curated rows joined
the stored set).

| Verse | Before rows | Before first six | After rows | After first six |
| --- | ---: | --- | ---: | --- |
| John 1:1 | 28 | Genesis 1:1, Hebrews 1:1-3, 1 Samuel 3:1, 1 Samuel 3:21, Deuteronomy 32:39, Genesis 1:26-27 | 58 | 1 John 1:1-2, 1 John 5:20, 1 Timothy 3:16, Colossians 1:17, Ephesians 3:9, Genesis 1:1 |
| John 1:14 | 40 | Genesis 1:1, Hebrews 1:1-3, 1 John 1:1-2, 1 John 4:2, 2 John 1:7, Colossians 1:15-20 | 79 | 1 John 1:1-2, 1 John 4:9, 1 Timothy 3:16, Colossians 1:15, Galatians 4:4, Genesis 1:1 |
| Romans 8:28 | 0 | — | 43 | 1 Corinthians 1:9, 1 Corinthians 2:9, 1 John 4:10, 1 John 4:19, 1 John 5:2-3, 1 Peter 1:7-8 |
| Genesis 1:1 | 48 | Colossians 1:16, Hebrews 1:2, John 1:1-3, 2 Kings 19:15, 2 Peter 3:13, Colossians 1:17 | 96 | 1 Chronicles 16:26, 1 Corinthians 8:6, 1 John 1:1, 2 Peter 3:5, Acts 14:15, Acts 17:24 |
| Obadiah 1:1 | 0 | — | 23 | Amos 1:11-12, Ezekiel 25:12-14, Ezekiel 35:3-15, Isaiah 63:1-6, Joel 3:19, Malachi 1:3-4 |
| Nahum 1:1 | 0 | — | 12 | Zephaniah 2:13, Genesis 10:11, Isaiah 13:1, Isaiah 14:28, Isaiah 15:1, Isaiah 21:1 |

The chapter lookup is unchanged: `John 1:%` now holds 918 rows, the study
packet reads its 200-row cap, `toStudyCrossReferences` ranks and caps at six,
and `packetDirections` returns six `cross-reference` entries for those six
references. `CROSS_REF_CAP` remains 6.

## Dead call removed

`findOpenBibleCrossRefs` and its `Promise.all` member are deleted from
`findComprehensiveCrossReferences`. The per-source list is now:

1. AI-generated thematic connections.
2. Word-based connections (same Greek/Hebrew words).
3. Parallel passages (synoptic gospels).
4. Curated fallback — only when all three live sources return nothing.

No request goes to `api.openbible.info`. The stored dataset is read first by
`getCrossReferencesFromDatabase` (exact verse) and the study packet's
`loadCrossReferences` / `loadChapterCrossReferences` (`like` prefix).

## Tests and gates

- `tests/services/openbible-crossrefs.test.ts` covers the book map, the
  vote → strength boundaries, single/same-chapter/cross-chapter references,
  out-of-canon targets, duplicate collapse and the licence attribution.
- `tests/services/cross-reference-sources.test.ts` pins the retired host (zero
  fetches), the three remaining sources and the curated last resort.
- `npx tsc --noEmit` clean; `npx vitest run` and `npm run lint` results are in
  the commit report.

# Pseudo-Dionysius, *The Works* (Parker, 1897/1899): import audit

Measured and imported 2026-11-24. Two works, 22 rows, from one CCEL plain-text
volume. Every number below was measured on the downloaded bytes, not estimated.

## 1. Source

```
URL      https://www.ccel.org/ccel/dionysius/works/cache/works.txt
HTTP     200
bytes    664,383
sha256   797aa44ae4f8bf96d5c0ceede6c3f02de0b23ba4e263090f4384a987a2f80162
```

Fetched twice on 2026-11-24 (the second time to confirm the hash above is the
served bytes). CCEL's own header block reads:

```
         Title: Dionysius the Areopagite, Works (1897)
   Creator(s): Dionysius the Areopagite
               Parker, John (Translator)
  Print Basis: London: James Parker and Co, 1897
        Rights: public domain
```

## 2. The translation is Parker's, and the trap is real

Evidence in the volume itself:

- The general title page: "THE WORKS OF DIONYSIUS THE AREOPAGITE, NOW FIRST
  TRANSLATED INTO ENGLISH, FROM THE ORIGINAL GREEK, BY THE REV. JOHN PARKER,
  M.A."
- The Part II title page (line 5586): "THE WORKS OF DIONYSIUS THE AREOPAGITE.
  PART II. THE HEAVENLY HIERARCHY, AND THE ECCLESIASTICAL HIERARCHY … BY THE
  REV. JOHN PARKER, M.A.", dated 1899 and signed "JOHN PARKER. Cannes,
  Epiphany, 1899."

Parker's distinctive wording, stored in the database:

```
CAPUT I.

To my Fellow Presbyter Timothy. [151] Dionysius the Presbyter.

That every divine illumination, whilst going forth lovingly to the
objects of its forethought under various forms, remains simplex.
```

The copyright trap was checked by download, not assumed. CCEL also serves
`https://www.ccel.org/ccel/dionysius/celestial/cache/celestial.txt` (105,847
bytes, HTTP 200). Its header names **no translator** (`Creator(s): Dionysius`,
`Rights: Public Domain`), it prints `CHAPTER I` rather than `CAPUT I.`, it
carries a modern editorial caption ("An image of angels"), and its opening
sentence is a different translation:

```
That every divine illumination, while going forth with love in various
```

That file is a different text and is never a source for these works. The
catalog entry records the Parker sentence in the source comment so a future
edit that swaps the URL is visible in the diff.

## 3. Structure chosen, and why

The volume is one download holding several treatises. The precedent in this
repository (ANF01 → Clement / Barnabas / Diognetus / Justin ×3 / Irenaeus;
ANF05 → Cyprian's *Epistles* and *Treatises*; the CCEL *Theologia Germanica*)
is **one catalog work per treatise, each sliced from the shared volume download
by its own extractor**. The alternative — one work with each treatise as a
`book_number` — was rejected because it would put unrelated treatises under a
single work title and a single translator claim, which the two ANF volumes
already resolved the other way.

Each imported treatise keeps the printed hierarchy the edition actually uses:

| Work | `book_number` | `chapter_number` | `section_number` | structure |
| --- | --- | --- | --- | --- |
| The Heavenly Hierarchy | 1 | 1–15 (`CAPUT I.`–`CAPUT XV.`) | 0 | `caput:N` |
| The Ecclesiastical Hierarchy | 1 | 1–7 (`CAPUT I.`–`CAPUT VII.`) | 0 | `caput:N` |

The printed `Section I.`-`Section XX.` rubrics are **not** rows. Measured, they
cannot address a row without an invented disambiguator: the Ecclesiastical
Hierarchy prints `Section I.` twice in CAPUT II (two runs of I–VIII), twice in
CAPUT V (I–VII, then I–VIII), and restarts at `Section I.` again inside CAPUT
VI. They remain in the body exactly as printed. The Heavenly Hierarchy prints
46 such rubrics and the Ecclesiastical Hierarchy 86; neither work prints a
chapter title on its own line, so each CAPUT's printed title is its first
paragraph and the row is named by the CAPUT.

## 4. Extractor and gates

`scripts/lib/ccel/sections.ts` gains `caputVolume()`, a shared fail-closed
slicer used by two extractors:

- `dionysius-heavenly-hierarchy` — anchored on the work's own `HEAVENLY
  HIERARCHY.` half-title, ending at the next work's `ECCLESIASTICAL
  HIERARCHY.` half-title.
- `dionysius-ecclesiastical-hierarchy` — anchored on `ECCLESIASTICAL
  HIERARCHY.`, ending at the volume's `APPENDIX.` (the lists of bishops, which
  are the editor's apparatus, not the work).

The gates it enforces, all pre-existing in kind:

1. **Heading count.** The printed CAPUT count must equal the declared count
   (15 and 7). A missing, extra or renumbered CAPUT fails the import.
2. **Consecutive ordinals.** CAPUT numbers must read 1..N.
3. **No stray front matter.** Nothing but blank lines and decorative rules may
   sit between a work's title line and its `CAPUT I.`; a preface inserted there
   fails instead of being silently dropped.
4. **Single claim.** Every non-blank, non-rule line after the title belongs to
   exactly one row; overlap and orphans both fail.
5. **Heading read-back.** Each `CAPUT <roman>.` heading must survive
   normalisation unchanged.

## 5. Dry run: headings and characters

Measured through the real parse path (`normalizeWhitespace` +
`stripCcelTextWrapper`), before any write:

```
The Heavenly Hierarchy
  printed CAPUT headings                     15
  parsed rows                                15
  source non-whitespace chars (slice)    79,578
  decorative rule lines inside slice         20  (1,320 non-whitespace chars)
  source non-whitespace, rules excluded  78,258
  stored non-whitespace (heading + text) 78,258
  diff                                        0

The Ecclesiastical Hierarchy
  printed CAPUT headings                      7
  parsed rows                                 7
  source non-whitespace chars (slice)   111,083
  decorative rule lines inside slice          12  (792 non-whitespace chars)
  source non-whitespace, rules excluded 110,291
  stored non-whitespace (heading + text) 110,291
  diff                                        0
```

No unclaimed line and no double-claimed line: the extractor fails on either, so
diff 0 over the whole slice is the proof that the tiling is lossless. The gate
was not loosened; `RULE_LINE` (10+ underscores or hyphens) is the pre-existing
decoration class every other CCEL extractor already excludes.

Dry-run CLI output: `dry-run: would upsert 15 rows` and `7 rows`, `failed: 0`.

## 6. Import and verification

Imported with the project's own CLI (`npx tsx scripts/import-ccel-texts.ts
--batch --only-author "Pseudo-Dionysius"`) over the Supabase REST credentials in
`.env.local` — not `psql`, whose `POSTGRES_URL` is stale (28P01).

```
imported: 2   dry-run: 0   skipped: 0   failed: 0
upserted 15 row(s) from CCEL: ccel.org/ccel/dionysius/works
upserted  7 row(s) from CCEL: ccel.org/ccel/dionysius/works
```

Verified with `execute_sql` on project `quxkresmbyfgfzaemadj`:

```
author                                  work_title                     rows  chapters  nws_total
Pseudo-Dionysius the Areopagite  The Heavenly Hierarchy                  15   1–15       78,258
Pseudo-Dionysius the Areopagite  The Ecclesiastical Hierarchy            7   1–7       110,291
```

The `nws_total` column is `sum(length(regexp_replace(full_text,'\s','','g')))`
read back from Postgres, so the reconciliation is confirmed on the stored rows,
not only on the in-memory strings: 78,258 and 110,291, both equal to the source
slice with rules excluded (diff 0).

Every row carries `translator = Rev. John Parker, M.A.`, `century = 6`,
`era = early-church`, `language = english`, `public_domain = true`,
`source_edition = CCEL: ccel.org/ccel/dionysius/works`, a `content_sha256`, an
`import_key`, and a `source_locator` such as `caput:4 book:01 chapter:004
section:00 chars:362624-369872`, so any row can be checked against the volume
byte range.

Spot checks from the database:

- Heavenly Hierarchy CAPUT I contains "whilst going forth lovingly to the
  objects of its forethought under various forms, remains simplex."
- Heavenly Hierarchy CAPUT XV contains the printed title-question ("What are
  the morphic likenesses of the Angelic Powers? …") and ends at footnote
  `[224] Ibid.`, not at the Ecclesiastical Hierarchy.
- Ecclesiastical Hierarchy CAPUT I contains "What is the traditional view of
  the Ecclesiastical Hierarchy?" and no Heavenly Hierarchy text.
- No row contains `LIST OF BISHOPS` (the appendix).

## 7. What this changes elsewhere

- **Sitemap.** `historical_texts` feeds `librarySectionRoutesForRows`, so the
  count rises by exactly its derived parts, measured in Postgres:
  33 authors (+1), 67 works (+2), 9,348 section URLs (+22).
  14,407 lexicon + 4,347 other + (33 + 67) + 9,348 = **28,202** `<loc>` entries.
  The previous 28,177 was 14,407 + 4,347 + (32 + 65) + 9,326. No number was
  hand-edited: each term is a live query result.
- **Pinned tests** (see section 8): one URL list, one title list, the catalogue
  length, the author-notes list, and a stale comment in the sitemap test.
- **No migration.** `historical_texts` already exists and no schema, grant,
  policy or index changed. The import writes only rows.
- No existing work's rows were deleted or rewritten; the author had no rows
  before this import.

## 8. Test changes, old → new

| File | Assertion | Old | New | Why |
| --- | --- | --- | --- | --- |
| `tests/historical/source-identity.test.ts` | verified CCEL text-download URL set | 28 URLs | + `…/dionysius/works/cache/works.txt` | the set must name every enabled section-volume download; one URL serves both works, as ANF01/ANF05 do |
| `tests/historical/source-scope.test.ts` | `ENABLED_TITLES` | 50 works | 52 (the two hierarchies) | each sectioned work must pass the scope guard on its slice title; `creators` is the volume's own `Dionysius the Areopagite` |
| `tests/library/library-catalog.test.ts` | `CATALOG` length | 65 | 67 | two new works each need a blurb, per commit `ea8f7e3` |
| `tests/library/author-pages.test.ts` | corpora author list / `AUTHOR_NOTES` length | 20 | 21 | Pseudo-Dionysius is a new corpus author; the map must not fall back silently |
| `tests/seo/sitemap.test.ts` | comment naming the derived counts | "65 works and 9,326 chapter/article URLs" | "67 works and 9,348" | the assertion itself is a `toContain`, the comment is the measurement record |

Added: four tests in `tests/historical/sections.test.ts` covering both
extractors against a fixture shaped like the volume (two half-titles, 15 + 7
CAPUTs, rules inside the slices, an appendix), the non-whitespace
reconciliation (diff 0 for both), and five fail-closed cases (missing CAPUT,
duplicate CAPUT, lost work boundary, lost appendix boundary, stray preface).

## 9. Checks

```
npx tsc --noEmit     clean
npx vitest run       256 files, 3,982 tests, all passed
```

## 10. Gates that could not be satisfied

None. Both works tile losslessly with diff 0, and the section-level rubrics were
declined for a measured reason (repeated numbering), not because a gate could
not be met.

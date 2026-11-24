# Cassian, Lactantius, Athenagoras, Cyril: five works out of four patristic volumes

Measured and imported 2026-11-25. **Five works, 555 rows**, from four CCEL
plain-text volumes that each print several authors. Every number below was
measured on the downloaded bytes and re-read from Postgres after the import.

Nothing was deferred: all five slices tile losslessly with a non-whitespace
diff of 0, and the printed heading counts equal the parsed counts.

## 1. Sources

All four downloads were verified by real HTTP request on 2026-11-24; the bytes
below are the files the import read (measured 2026-11-25).

| Volume | URL | Bytes | sha256 |
| --- | --- | ---: | --- |
| NPNF2-11 | `https://www.ccel.org/ccel/s/schaff/npnf211/cache/npnf211.txt` | 3,470,230 | `8b1206d4e7488c65b5391875fd9570a8a6bcc83270dea35ffe44010c3575d267` |
| ANF07 | `https://www.ccel.org/ccel/s/schaff/anf07/cache/anf07.txt` | 3,986,919 | `b69327af0a84dd247c8e32848ad158b038125b534fa6333bba734c5de22e261c` |
| ANF02 | `https://www.ccel.org/ccel/s/schaff/anf02/cache/anf02.txt` | 3,768,675 | `ae8e15414a21fe8d54a30fee7c3fbd1ee6a018e624dcd681d030da5c1cabbcac` |
| NPNF2-07 | `https://www.ccel.org/ccel/s/schaff/npnf207/cache/npnf207.txt` | 3,388,014 | `56d84cfa94dee313af0139e2d7f3d4b5f7fffca40ce0f34794b5f56264964dfd` |

Each is a volume, not a work: NPNF2-11 holds Sulpitius Severus, Vincent of
Lerins, Cassian's *Institutes*, the *Conferences* and the *Seven Books against
Nestorius*; ANF07 holds Lactantius and the *Teaching of the Twelve Apostles*
with the *Epitome*; ANF02 holds Hermas, Tatian, Theophilus, Athenagoras and
Clement of Alexandria; NPNF2-07 holds Cyril and Gregory Nazianzen. Only the
five works named below are imported; every other treatise in these volumes is
left untouched.

## 2. Five works, not four

Cassian is imported as **two distinct works**, following the Pseudo-Dionysius
precedent (one volume, two catalog works, one extractor each):

| Work | `work_title` | `book_number` | `chapter_number` | Printed unit |
| --- | --- | --- | --- | --- |
| John Cassian | The Institutes | 1–12 | 0–33 | `Book I.` / `Chapter I.` |
| John Cassian | The Conferences | 1–3 (Parts) | 0–24 | `Part I.` / `XIV. Conference of Abbot …` |
| Lactantius | The Divine Institutes | 1–7 | 0–30 | `Book I.` / `Chap. I.--` |
| Athenagoras of Athens | A Plea for the Christians | 1 | 0–37 | `Chapter I.--`–`Chapter XXXVII.--` |
| Cyril of Jerusalem | The Catechetical Lectures | 1 | 0–23 | `PROCATECHESIS,` / `Lecture I.`–`XXIII.` |

The alternatives were rejected for the same reasons as before: one work per
volume would put unrelated authors under one title and one translator claim,
and would make the volume's navigation part of a "work".

## 3. The translators, read from the volumes themselves

Each attribution is quoted verbatim from the downloaded text, with its line
number in the file. No translator was taken from memory.

**NPNF2-11 (both Cassian works)** — line 14092, the volume's own title page:

```
  with prolegomena, prefaces, and notes,

        by

Rev. Edgar C. S. Gibson, M.A.,

    Principal of the Theological College, Wells, Somerset.
```

**ANF07 (Lactantius)** — line 148, under the author heading `Lactantius.`:

```
        [translated by the rev. william fletcher, d.d.]
```

**ANF02 (Athenagoras)** — line 11253, under `Writings of Athenagoras`:

```
   [Translated by the Rev. B. P. Pratten.]
```

**NPNF2-07 (Cyril)** — line 78, the volume's title page:

```
   with a revised translation, introduction, notes, and indices,

   by

   Edwin Hamilton Gifford, D.D.

   formerly archdeacon of london, and canon of S. Paul's.
```

Stored `translator` values, read back from Postgres:
`Rev. Edgar C. S. Gibson, M.A.` (both Cassian works), `Rev. William Fletcher,
D.D.`, `Rev. B. P. Pratten.`, `Edwin Hamilton Gifford, D.D.`. The public-domain
basis is the 1886–1900 Nicene and Post-Nicene / Ante-Nicene Fathers printings,
which the volumes themselves state.

## 4. Slice boundaries, and the proof nothing leaked

Each extractor anchors on the work's own title or half-title and ends at the
next work's title/half-title (or the next work's breadcrumb, where the volume
prints a footnote definition just before it). The proof below prints, for each
work, the last two non-blank lines **outside** the slice before it, the first
two **inside**, the last two **inside**, and the first two **outside** after
it. The stored text begins at the work's own opening and ends at its own last
printed line.

### 4.1 Cassian, *The Institutes* — NPNF2-11

- Start: `/^The Twelve Books of John Cassian$/` (the work's display title).
- End: `/^The Conferences of John Cassian\.$/` (the next work's title; excluded).

```
OUT-BEFORE  [636] in veritate. Another reading is veritatem.
            __________________________________________________________________
IN-FIRST    The Twelve Books of John Cassian
            on the
IN-LAST     virtue without His assistance and grace, but also truly to believe that
            this very fact that we can understand this, is His own gift.
OUT-AFTER   __________________________________________________________________
            __________________________________________________________________
```

The line before the slice is the previous work's footnote `[636]`; the end
anchor is the *Conferences*' title, which is not stored. Book VI prints no
chapters in this edition (Gibson's note that the book is omitted); it is stored
as its own opening row, so its absence is visible and the twelve-book run stays
complete.

### 4.2 Cassian, *The Conferences* — NPNF2-11

- Start: `/^The Conferences of John Cassian\.$/`.
- End: `/^THE SEVEN BOOKS OF JOHN CASSIAN$/` (the *Against Nestorius*
  half-title; excluded). The Nestorius Preface is printed *before* that
  half-title and is therefore outside the slice by construction.

```
OUT-BEFORE  __________________________________________________________________
            __________________________________________________________________
IN-FIRST    The Conferences of John Cassian.
            Part I.
IN-LAST     [2359] Cf. the note on the Institutes IV. xxiii.
            [2360] Cf. S. Luke xii. 49.
OUT-AFTER   __________________________________________________________________
            __________________________________________________________________
```

Conferences XII and XXII are not translated in this edition (`Not translated.`
and `This Conference is omitted.`); both are stored as rows with their headings
and that sentence, so the printed I–XXIV numbering stays complete.

### 4.3 Lactantius, *The Divine Institutes* — ANF07

- Start: `/^the divine institutes$/i` (the work's own half-title).
- End: `/^The Epitome of the Divine Institutes\.$/` (the next work; excluded).

```
OUT-BEFORE  /ccel/schaff/anf07.iii.ii.html
            __________________________________________________________________
IN-FIRST    the divine institutes
            __________________________________________________________________
IN-LAST     [1443] Rationem hominis.
            [1444] Virg., Æneid, iv. 336.
OUT-AFTER   __________________________________________________________________
            __________________________________________________________________
```

The line before the slice is the previous work's breadcrumb; the end anchor is
the *Epitome*'s title, which is not stored. The edition's headings vary in case
and abbreviation (`Chap. i.--`, `Chapter IV.--`, `CHAP. XVI.--`), and the
running head `the divine institutes` recurs above Books III–VI; both are the
source's own shapes and the heading pattern accepts every printed variant.

### 4.4 Athenagoras, *A Plea for the Christians* — ANF02

- Start: `/^A Plea(?: \[\d+\])? For the Christians$/` (the printed title carries
  the footnote mark `[698]`).
- End: `/^athenagoras treatise anf02 athenagoras_treatise The Treatise of$/`
  (the breadcrumb that opens the next work, *On the Resurrection*; excluded).

```
OUT-BEFORE  of the apostle's speech to the men of Athens.]
            __________________________________________________________________
IN-FIRST    A Plea [698] For the Christians
            By Athenagoras the Athenian: Philosopher and Christian
IN-LAST     __________________________________________________________________
            [698] Literally, "embassy." [By this name best known to scholars.]
OUT-AFTER   athenagoras treatise anf02 athenagoras_treatise The Treatise of
            Athenagoras /ccel/schaff/anf02.v.iii.html
```

The Plea's title line is stored verbatim as the opening row's heading, and the
footnote definition `[698]` that the volume prints after Chapter XXXVII is
inside the last row, not dropped. Anchoring the end on the title `The Treatise
of Athenagoras` would have cut that printed note off; the breadcrumb is the
correct boundary and the two lines it skips are the next work's navigation.

### 4.5 Cyril, *The Catechetical Lectures* — NPNF2-07

- Start: the display title block `The / Catechetical Lectures / of / S. Cyril, /
  Archbishop of Jerusalem.`, found by searching backwards from `PROCATECHESIS,`
  (the volume's own title page also prints "Catechetical Lectures", far above).
- End: `/^Select Orations$/` (Gregory Nazianzen's half-title; excluded).

```
OUT-BEFORE  __________________________________________________________________
            __________________________________________________________________
IN-FIRST    The
            Catechetical Lectures
IN-LAST     Blood, &c."
            [2524] 1 Thess. v. 23.
OUT-AFTER   __________________________________________________________________
            __________________________________________________________________
```

Lecture I is headed `FIRST CATECHETICAL LECTURE` in words, not `Lecture I.`; it
is the only heading in the run that prints no numeral, and the extractor
accepts it as lecture 1 and then requires Lectures II–XXIII to be consecutive.

## 5. Extractors and gates

`scripts/lib/ccel/sections.ts` gains:

- `bookedVolume()` — a shared book/chapter slicer, also used by City of God and
  Against Heresies; `cassianInstitutes` and `lactantiusInstitutes` are its two
  new users.
- `cassianConferences` — the Part/Conference slicer (3 Parts, 24 Conferences).
- `athenagorasPlea` — a `chapteredSlice()` with a source-headed preface.
- `cyrilLectures` — the Procatechesis + 23 Lectures slicer.

The gates, all pre-existing in kind:

1. **Heading count.** The printed count must equal the declared count:
   Cassian 268 chapters over 12 books (`11/18/12/43/41/0/31/22/13/25/19/33`);
   Conferences 24 over 3 Parts (`10/7/7`); Lactantius 179 over 7 books
   (`23/20/30/30/24/25/27`); Athenagoras 37; Cyril 23 lectures after the
   Procatechesis. A missing, extra or renumbered heading fails the import.
2. **Consecutive ordinals.** Every run must read 1..N in the source's own
   numbering (Roman numerals are parsed, not inferred).
3. **Single claim.** Every non-blank, non-rule line inside the slice belongs to
   exactly one row; overlap and orphans both fail.
4. **Tiling end.** The last row must end exactly at the slice end; a gap or a
   leak fails.
5. **Heading read-back.** Each heading must survive normalisation unchanged.

## 6. Dry run: headings and characters

Measured through the real parse path (`normalizeWhitespace` +
`stripCcelTextWrapper`), before any write. `source nws` is the slice's
non-whitespace count minus the decorative CCEL rule lines (`RULE_LINE`: 10+
underscores or hyphens, the pre-existing class every extractor excludes);
`stored nws` is the sum of every row's heading + text.

| Work | Rows | Openings | Chapters | Region chars | Rule lines (nws) | Source nws | Stored nws | Diff |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cassian, Institutes | 280 | 12 | 268 | 475,460 | 472 (31,152) | 361,729 | 361,729 | **0** |
| Cassian, Conferences | 27 | 3 | 24 | 1,243,102 | 882 (58,212) | 963,448 | 963,448 | **0** |
| Lactantius, Divine Institutes | 186 | 7 | 179 | 1,205,546 | 368 (24,190) | 968,200 | 968,200 | **0** |
| Athenagoras, Plea | 38 | 1 | 37 | 110,668 | 75 (4,950) | 86,593 | 86,593 | **0** |
| Cyril, Catechetical Lectures | 24 | 1 | 23 | 883,213 | 54 (3,264) | 716,055 | 716,055 | **0** |
| **Total** | **555** | **24** | **531** | | **1,851 (121,768)** | **3,096,025** | **3,096,025** | **0** |

No unclaimed line and no double-claimed line: the extractors fail on either, so
diff 0 over the whole slice is the proof that the tiling is lossless.

Dry-run CLI (`npx tsx scripts/import-ccel-texts.ts --batch --dry-run
--no-resume`): 2 Cassian works and 3 further works, `failed: 0`.

## 7. Import and verification

Imported with the project's own CLI over the Supabase REST credentials in
`.env.local` — not `psql`, whose `POSTGRES_URL` is stale (28P01):

```
npx tsx scripts/import-ccel-texts.ts --batch --only-author "John Cassian" --no-resume
npx tsx scripts/import-ccel-texts.ts --batch --only-work "The Divine Institutes" --no-resume
npx tsx scripts/import-ccel-texts.ts --batch --only-work "A Plea for the Christians" --no-resume
npx tsx scripts/import-ccel-texts.ts --batch --only-work "The Catechetical Lectures" --no-resume
```

Read back with `execute_sql` on project `quxkresmbyfgfzaemadj`:

| Author | Work | Rows | Chapters | Books | Translator | nws total |
| --- | --- | ---: | --- | --- | --- | ---: |
| John Cassian | The Institutes | 280 | 0–33 | 1–12 | Rev. Edgar C. S. Gibson, M.A. | 361,729 |
| John Cassian | The Conferences | 27 | 0–24 | 1–3 | Rev. Edgar C. S. Gibson, M.A. | 963,448 |
| Lactantius | The Divine Institutes | 186 | 0–30 | 1–7 | Rev. William Fletcher, D.D. | 968,200 |
| Athenagoras of Athens | A Plea for the Christians | 38 | 0–37 | 1 | Rev. B. P. Pratten. | 86,593 |
| Cyril of Jerusalem | The Catechetical Lectures | 24 | 0–23 | 1 | Edwin Hamilton Gifford, D.D. | 716,055 |

`nws total` is `sum(length(regexp_replace(full_text,'\s','','g')))` read back
from Postgres, so every reconciliation above is confirmed on the stored rows,
not only in memory. All 555 rows carry `import_key`, `content_sha256`,
`source_locator` with a byte range, `source_edition` = the CCEL volume path,
`source_url` = the download, `century` (2/4/5), `era = early-church`,
`language = english`, and `public_domain = true`.

Spot checks from the database:

- Institutes first row begins `Book I. The Twelve Books of John Cassian on the
  Institutes of the Coenobia…`; last row ends `…this very fact that we can
  understand this, is His own gift.` and contains no Conferences text.
- Conferences first row begins `Part I. The Conferences of John Cassian.
  Containing Conferences I-X. Preface…`; last row ends `[2360] Cf. S. Luke
  xii. 49.` and contains neither the Nestorius preface line `Spiritual
  Conferences` nor `INCARNATION OF THE LORD` (both asserted by the boundary
  test; the `THE SEVEN BOOKS OF JOHN CASSIAN` half-title is the excluded anchor).
- Divine Institutes first row begins `book i. the divine institutes of the
  false worship of the gods…`; last row ends `[1444] Virg., Æneid, iv. 336.`
- Plea first row begins `A Plea [698] For the Christians By Athenagoras the
  Athenian…`; last row ends `[698] Literally, "embassy." [By this name best
  known to scholars.]` and no *On the Resurrection* text.
- Catechetical Lectures first row begins `PROCATECHESIS, The Catechetical
  Lectures of S. Cyril, Archbishop of Jerusalem…`; last row ends `[2524] 1
  Thess. v. 23.` and no `Select Orations` text.

**No existing work was touched.** The corpus held 9,510 imported rows under 67
works before this import; it now holds 10,065 rows under 72 works — exactly
+555 rows and +5 works — and `9,510` rows are unchanged (`historical_texts`
total minus the five new works). Nothing was deleted.

## 8. Reader labels

`app/scholar/historical-texts/data.ts` names each work in its own vocabulary:

- *The Conferences*: `Conference 14` in `Part 2`; the Part opening is `Part 1`.
- *The Catechetical Lectures*: the opening is `Procatechesis`, then `Lecture 23`.
- *The Institutes*: Book VI reads `Book 6 — Omitted`, because its only row is
  Gibson's note that the book is not translated; every other book opening reads
  `Book N — Introduction`.

Its own Book/Chapter vocabulary needs no label rule for Lactantius.

## 9. What this changes elsewhere

- **Sitemap.** `historical_texts` feeds `librarySectionRoutesForRows`, so the
  count rises by exactly its derived parts, measured in Postgres:

  ```
  14,407 lexicon surfaces
+  4,347 other listing/static/education/chapter/library surfaces
+    109 corpus pages (37 authors + 72 works)
+  9,903 section URLs (9,348 + 555 new rows)
= 28,766 <loc>
  ```

  The previous 28,202 was `14,407 + 4,347 + (33 + 67) + 9,348`. No number was
  hand-edited: each term is a live query result (`9,903` is
  `count(*)` over readable rows of works that have at least one unit). A local
  production build served `/sitemap.xml` with exactly **28,766** `<loc>`, of
  which **564** name the new works (555 sections + 5 work pages + 4 author
  pages).
- **Catalogue.** `lib/library/catalog.ts` gains five entries with blurbs
  (67 → 72), preserving the every-work-has-a-description invariant from
  `ea8f7e3`.
- **Author pages.** `lib/library/authors.ts` gains notes for the four new
  authors. The measured corpus already held 33 authors while the test's list
  named 21, so expanding the list to the 37 authors also required notes for 12
  authors whose pages previously fell back silently (Anonymous, Bede, Blaise
  Pascal, Cyprian of Carthage, Jeremy Taylor, John Owen, John Wesley, Julian of
  Norwich, Origen, Richard Rolle, Tertullian). That is a correction of a stale
  test list, not a corpus change.
- **No migration.** `historical_texts` already exists; no schema, grant, policy
  or index changed. The import writes only rows.

## 10. Test changes, old → new

| File | Assertion | Old | New | Why |
| --- | --- | --- | --- | --- |
| `tests/historical/source-identity.test.ts` | verified CCEL text-download URL set | 28 URLs | 32 | the set must name every enabled section-volume download; NPNF2-11 serves both Cassian works through two extractors |
| `tests/historical/source-scope.test.ts` | `ENABLED_TITLES` | 52 works | 57 | each sectioned work must pass the scope guard on its slice title |
| `tests/library/library-catalog.test.ts` | `CATALOG` length | 67 | 72 | five new works each need a blurb |
| `tests/library/author-pages.test.ts` | corpus author list / `AUTHOR_NOTES` | 21 authors | 37 | 33 were already in the corpus and four are new; every author must have a note and the map must not fall back silently |
| `tests/seo/sitemap.test.ts` | comment naming the derived counts | "67 works and 9,348 chapter/article URLs" | "72 works and 9,903" | the assertion is a `toContain`; the comment is the measurement record |
| `tests/library/section-labels.test.ts` | reader labels | — | Conference/Part, Procatechesis/Lecture, Book 6 — Omitted | the new works must not read "Introduction" or "Chapter" where the edition prints otherwise |
| `tests/historical/sections.test.ts` | new extractor suite | — | +499 lines, 216 tests in the file | slicing, diff 0, and fail-closed cases for all five works |

Added fail-closed coverage (each must throw): a lost chapter, a renumbered
book, a lost next-work boundary (Conferences), a lost next-work breadcrumb
(Plea), and a lost Procatechesis/lecture heading (Cyril).

## 11. Checks

```
npx tsc --noEmit     clean
npx vitest run       256 files, 4,004 tests, all passed
npx next build       clean (sitemap.xml prerendered, 10m revalidate)
/sitemap.xml         28,766 <loc>, served by a local production server
```

## 12. Gates that could not be satisfied

None. All five works tile losslessly with diff 0 and the printed heading counts
equal the parsed counts. The two anomalies are the edition's own, and are
stored rather than normalised away: Cassian's Book VI is untranslated, and
Conferences XII and XXII are untranslated in this printing — each is a row that
says so, so the printed numbering remains complete.

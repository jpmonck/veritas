# Index appendixes stored as text: measurement, quarantine and guard

**Date:** 2026-11-22
**Scope:** `historical_texts` rows written by the CCEL chunked importer, the
historical-text reader (`app/scholar/historical-texts/data.ts`), a new migration
(`supabase/migrations/20261122120000_historical_texts_prose_length.sql`), and a
new import guard (`scripts/lib/ccel/appendix-guard.ts`).

**Not touched:** `cached_translations` (31,354 rows, prose digest
`13206ce8bec177757b050948ea418443a5a0637fa9d6c29f64f3d6285fc7c3ae`),
`lib/verification/**`, `app/read/**`, `app/lexicon/**`, `app/education/**`,
`app/api/**`, `lib/auth*`, and `scripts/lib/ccel/sections.ts`.

## What the owner saw

Some of the end of the Summa Theologica read as machine language and hyperlinks.
It is not generated theology and it is not a translation failure. CCEL appends
auto-generated navigation to each volume: an `Indexes` heading, an
`Index of Scripture References`, a `Visible links` list, a `References` list of
`file:///` URLs, and a `FOOTNOTES` block. The chunked importer stored the whole
volume, appendix included, and the reader rendered those rows as text.

Example (Summa row 819, first stored characters):

```
file:///ccel/a/aquinas/summa/cache/summa.html3?scrBook=Sir&scrCh=11&scrV=30#SS_Q115_A1-p7.4
13936. file:///ccel/a/aquinas/summa/cache/summa.html3?...
```

## True extent — 115 affected rows, not 94

Measured 2026-11-22 with `import_key is not null`. A row is **wholly furniture**
when it is dominated by `file:///` URLs, an appendix heading, or a bare numbered
pointer list. A **boundary row** begins with the work's real prose and ends in
the appendix; its prose is kept and only its tail is furniture.

| Work | Rows | Wholly furniture | Boundary rows (prose kept) | Readable after | Rows containing `file:///` |
|---|---:|---:|---:|---:|---:|
| Summa Theologica | 819 | 66 (`754–819`) | 1 (`753`) | 753 | 60 |
| Commentary on Romans | 93 | 19 (`75–93`) | 1 (`74`) | 74 | 16 |
| Summa Contra Gentiles | 104 | 16 (`89–104`) | 1 (`88`) | 88 | 13 |
| Enchiridion | 13 | 3 (`11–13`) | 1 (`10`) | 10 | 2 |
| On Christian Doctrine | 21 | 1 (`21`) | 1 (`20`) | 20 | 1 |
| Institutes of the Christian Religion | 102 | 2 (`101–102`) | 1 (`100`) | 100 | 0 |
| Table Talk | 40 | 0 | 1 (`40`) | 40 | 1 |
| On the Incarnation | 8 | 0 | 1 (`8`) | 8 | 1 |
| **total** | **1,200** | **107** | **8** | **1,093** | **94** |

The owner's count of 94 is the rows that contain `file:///`. It undercounts the
defect in two directions:

- **15 wholly-furniture rows contain no URL**: Summa `754–759`, Romans `75–77`,
  Summa Contra Gentiles `89–91`, Enchiridion `11`, Institutes `101–102`. These
  are bare pointer lists (`[5195]1 [5196]1 …`) and subject indexes
  (`* OEcumenius: [1759]1 …`) that precede the URL block.
- **6 boundary rows carry furniture without a URL**: Summa `753`, Romans `74`,
  Summa Contra Gentiles `88`, Enchiridion `10`, On Christian Doctrine `20`,
  Institutes `100`. Their prose is real and is kept.

So 94 + 15 + 6 = **115 affected rows**: 107 wholly furniture, 8 mixed.

All affected rows are a contiguous tail of their work. The only non-index back
matter found is City of God row 70, a 4,259-character 19th-century publisher's
advertisement (`MESSRS. CLARK beg respectfully…`). It has no URLs and no
pointers, is not index navigation, and is **left in place**.

Other appendix shapes were searched for and not found as tail furniture:
`[Prev]`/`[Next]` navigation, `Table of Contents` runs and CCEL footer links do
not occur anywhere in the corpus. Two readable rows carry a front-matter
`CONTENTS` list (Institutes row 1, Grace Abounding row 1); both are the work's
own table of contents at the front, not an auto-generated index, and are left
as prose.

## Proof the real text is intact

The boundary is the source's own appendix heading, not an arbitrary cut. For
each affected work the preserved prose ends at a genuine terminal marker:

| Work | Last preserved words |
|---|---|
| Summa Theologica | “…This argument considers the point of special dispensation and not that of the common law.” |
| Commentary on Romans | “…Sent to the Romans, from Corinth, by Phoebe, a deaconess of the Cenchrean Church.” |
| Summa Contra Gentiles | “…what since 1845 has been known as the Development of Doctrine.” |
| Enchiridion | “…I have written this book for you—may its usefulness match its prolixity!—on Faith, Hope, and Love.” |
| On Christian Doctrine | “…End of - On Christian Doctrine” |
| On the Incarnation | “…honor and might and glory to ages of ages. Amen.” |
| Table Talk | “…let us not abolish it. THE END” |
| Institutes | “…receiving what we need from Christ.” |

For the Summa specifically:

- Rows **1–752** hold **14,773,647** characters of prose; row **753** holds
  **18,982** characters of prose before the `Indexes` heading.
- Across rows 1–753: **0** rows contain `file:///`, **0** are pointer-dominated,
  and the **only** appendix heading is in row 753 itself.
- Row 1 opens the volume's title page and Question 1; row 2 is the argument
  `On the contrary…`; row 3 is `I answer that…`; row 752 ends the preceding
  reply; row 753 ends with the reply quoted above. Nothing is missing between
  them and the appendix.
- Total stored Summa characters are 16,091,045. Prose is 14,792,629 of them;
  the remaining 1,298,416 are the appendix. The tail is additive — no
  theological text was merged into it.

## Fix: a measured `prose_length`, not a delete

One schema column, added by
`supabase/migrations/20261122120000_historical_texts_prose_length.sql`:

| `prose_length` | Meaning |
|---|---|
| `NULL` | the whole row is prose (the normal case) |
| `0` | the row is entirely appendix furniture; not a reading unit |
| `n > 0` | `full_text[1..n]` is the work's prose; the rest is furniture |

The reader now applies the predicate `prose_length is null or prose_length > 0`
and, for a boundary row, renders only the prose prefix. This is reversible: the
migration never rewrites `full_text`, so `update historical_texts set
prose_length = null` restores the raw stored text. It also follows the existing
precedent — the 99 legacy NULL-`import_key` duplicates are excluded by a
predicate rather than deleted.

Why not the alternatives:

- **Delete the rows.** The 8 boundary rows contain real prose; deletion would
  lose it, and even for the 107 pure rows the URL block is provenance evidence.
- **Filter only by “contains `file:///`”.** That catches 94 rows, misses the 15
  pointer-only rows, and would drop the mixed rows wholesale.
- **Rewrite `full_text`.** Irreversible and destroys the evidence of what the
  source actually shipped.

### What the reader shows now

| Surface | Before | After |
|---|---:|---:|
| Summa Theologica work index | 819 links | **753 links** |
| `/…/summa-theologica/753/0` | prose + `Indexes` + URLs | prose only, ending “…not that of the common law.” |
| `/…/summa-theologica/754/0` … `/819/0` | rendered index furniture | **404** |
| Library total (`/scholar/historical-texts`, `/explore`) | 2,590 sections | **2,483 sections** |
| Summa card on `/explore` | 819 parts | **753 parts** |
| Readable rows containing `file:///` in their rendered text | 94 | **0** |

Verified through PostgREST with the reader's exact predicate: the Summa's
descending readable rows start at `753`, and the library count is
`content-range: 0-999/2483`. The 2 boundary rows whose raw `full_text` still
holds URLs beyond `prose_length` (On the Incarnation and Table Talk) return
`0` URL characters in the rendered prefix; the other 6 boundary rows have no
URLs at all.

## Guard: appendixes cannot be imported silently again

New file: `scripts/lib/ccel/appendix-guard.ts`. It is called from `buildRows`
for **both** chunked rows and extracted section rows, before any write.

It refuses a slice when any of these is true:

- a line is exactly an appendix heading: `Indexes`, `Index`, `Indices`,
  `Index of Scripture References`, `Index of Subjects`, `Scripture Index`,
  `Subject Index`, `Visible links`, or `References`. `Footnotes` is deliberately
  **not** a heading: a genuine endnote section is content, and two prose chunks
  carry one;
- the slice is URL-dominated: at least **10** URLs and at least **15%** URL
  characters, or a short slice with at least **3** URLs and **30%** URL
  characters;
- the slice is pointer-dominated: fewer than **15%** letters, or at least
  **20** bracketed pointers making up at least **10%** of the characters;
- the slice is a citation list: at least **50** lines begin with a short
  (under 60 characters) numbered reference such as `548 Rom. viii. 10.`, and
  those lines are at least **50%** of all non-empty lines.

The failure is `ParseError('appendix_in_body')` and names the work and locator;
`importWork` writes nothing.

The thresholds were re-calibrated against the whole corpus, not guessed. Against
the 2,475 readable rows and the 107 quarantined rows, the union flags
**107/107 furniture rows and 0/2,475 prose rows**:

| Signal | Prose rows | Furniture rows |
|---|---|---|
| URL characters | ≤ 0.10% | ≥ 15% (link lists) |
| Letters | 60–80% | 0–2% (pointer lists), 27% (links) |
| Bracketed pointer characters | ≤ 6.9% | ≥ 20.6% (rows relying on this rule) |
| Short numbered lines | ≤ 3.9% of lines | ~99% of lines (Institutes 100–102) |

The first draft used a **3%** pointer threshold and falsely refused 52 patristic
prose chunks whose footnotes are bracketed (`[15]`) — the numbers had to be
measured before the guard could be honest. A second gap was the Institutes
endnote list, which has no URLs and no brackets; the short-numbered-line rule
covers it. `FOOTNOTES` was removed from the heading list for the same reason:
it marked a real endnote section, not navigation.

**When it runs automatically:** every time `npm run import:ccel` imports a
work. There is no cron and no new daily workflow — imports are manual, so the
guard belongs on that path. The repository already fails closed at import time
for truncation, identity, scope and section-extraction failures; this is the
same shape.

**What needs a human:** the one-time backfill (done by the migration) and,
if the guard rejects a new volume, the decision to slice the work before the
heading or record a deliberate `prose_length`. A rejected import is visible and
writes nothing; it is not a silent skip.

Tests: `tests/historical/appendix-guard.test.ts` (16 tests) covers URL-
dominated, short-link, pointer-only, subject-index, heading, `References`,
short-numbered citation list, clean-prose, footnote-heavy patristic prose,
genuine-`Footnotes` and verse-numbered-commentary cases, plus an `importWork`
integration that proves a rejected volume writes 0 rows.
`tests/library/prose.test.ts` (6 tests) covers the nullable/zero/positive
truncation helper.

## Residual, recorded not fixed

- Two non-reader code paths still select from `historical_texts` without the
  reader predicate: `lib/agents/historical-agent.ts` and
  `lib/services/content-engine.ts`. They feed agent/AI context rather than the
  public reader, and were outside this pass's read-path scope. If either
  becomes user-visible, it must adopt `prose_length is null or prose_length > 0`
  and `proseFromStoredText`.
- City of God row 70 remains a publisher's advertisement (see above). It is
  genuine 19th-century back matter, not generated navigation.
- Commentary on Romans row 1 (title page) contains one ordinary
  `http://www.ccel.org` imprint link. It is genuine front matter — the CCEL
  edition's own address, not an index dump — and is left in place. It is the
  only readable row that renders any URL; **no readable row renders a
  `file:///` URL**.
- The Institutes endnote block (rows 100–102) contains no URLs; it is an
  endnote list keyed to footnote numbers. It is quarantined as navigation
  furniture, not because it is machine output, and the guard recognises its
  shape as a short numbered citation list.
- The importer guard rejects a re-import of any volume that still ships its
  appendix. That is deliberate fail-closed behaviour; it is why the existing
  corpus needed the measured `prose_length` rather than a silent re-import.

## Verification

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **243 files / 3,562 tests** pass (baseline 241 / 3,540;
  +2 files, +22 tests).
- Read-only Supabase queries and one additive migration; no
  `cached_translations` write, no `db push`, no model call ($0).

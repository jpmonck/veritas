# Quarantined chapters: what `/read/song-of-songs/1` actually serves

Date: 2026-11-21 (measured 13:20 UTC). Base: `67ef6bb`. Project
`quxkresmbyfgfzaemadj` (`veritas`); production `https://www.veritasapp.au`.

The task began from the recorded warning that 78 Song of Songs rows plus 4
multi-coordinate rows are quarantined as `unservable`, and asked whether a
public, sitemapped chapter page is refusing its content. It is not. The
quarantine is real, but it sits on **references the chapter pages never ask
for**, and every one of the 8 chapters serves complete, genuine content today.

One real defect was found and fixed while measuring: the Song verse count was
`null` on the chapter route, so the metadata description omitted the count and
the route's versification guard was silently skipped for the one book with a
shifted chapter boundary. That is described below.

## The answer in one line

`/read/song-of-songs/1` returns **200**, renders **all 17 verses**, and carries
**17/17 Hebrew token groups and 17/17 cached AIV English rows**; the closest
stored quarantined row is `Song Of Songs 1:18`, a verse number English Song of
Songs does not have and the page never requests. The 8 sitemap URLs are honest
and stay advertised.

## What a reader sees (production, measured)

Each URL was fetched with `curl`; the counts below are from the returned HTML
(the verse articles and the server-rendered `ChapterPassageView` props), not
from an estimate.

| Chapter | HTTP | Verse `<article>`s | Hebrew token groups | AIV rows | `aivStatus` | `aivWithheld` | Missing AIV |
| --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| 1 | 200 | 17 | 17 | 17 | `ok` | `[]` | none |
| 2 | 200 | 17 | 17 | 17 | `ok` | `[]` | none |
| 3 | 200 | 11 | 11 | 11 | `ok` | `[]` | none |
| 4 | 200 | 16 | 16 | 16 | `ok` | `[]` | none |
| 5 | 200 | 16 | 16 | 16 | `ok` | `[]` | none |
| 6 | 200 | 13 | 13 | 13 | `ok` | `[]` | none |
| 7 | 200 | 13 | 13 | 13 | `ok` | `[]` | none |
| 8 | 200 | 14 | 14 | 14 | `ok` | `[]` | none |

The raw HTML carries, without JavaScript: `<title>`, a self-referencing
canonical (`https://www.veritasapp.au/read/song-of-songs/1`), the meta
description, OpenGraph/Twitter tags, JSON-LD `Chapter` + `BreadcrumbList`, the
verse text, every source token as a `data-reader-token` button with its
Strong's number, and the key-word links to `/lexicon/<number>`. It is a full
passage page, not a shell.

Real text from `/read/song-of-songs/1`: v1 "The Song of Songs, which is
Solomon's."; v11 "We will make for you ornaments of gold with studs of
silver."; v12 "While the king was at his table, my nard gave forth its
fragrance."; v17 "The beams of our house are cedars; our rafters are cypress."
No 1 Corinthians prose appears in the served `aiv` array.

The 6/7 chapter-boundary shift is applied correctly: English 6:13
("Return, return, O Shulammite!") renders stored Hebrew 7:1 (first token
שׁ֤וּבִי), and English 7:1 ("How beautiful are your feet in sandals…") renders
stored Hebrew 7:2 (first token מַה).

## The Hebrew source is sound

`hebrew_occurrences` stores the book as **`Song of Songs`**; measured live:

| Chapter | Distinct verses | Token rows |
| --- | ---: | ---: |
| 1 | 17 | 150 |
| 2 | 17 | 177 |
| 3 | 11 | 133 |
| 4 | 16 | 178 |
| 5 | 16 | 185 |
| 6 | 12 | 114 |
| 7 | 14 | 139 |
| 8 | 14 | 175 |
| **Total** | **117** | **1,251** |

Every display unit on all 8 pages reported `coverage.complete: true` (0 units
with `complete: false`), 0 corpus notices, and no empty running text. The
chapter page renders this source through `getChapterUnits`, not from the
quarantine row, so the original-language layer is independent of the cache.

The five Song verses that had no cache row in the 2026-11-16 repair
(`2:17`, `5:14`, `5:15`, `5:16`, `8:14`) now have rows created 2026-11-17 with
a verification ledger; that is why the 117 printed verses are 117 served rows.

## The quarantine, measured against the table

Live `cached_translations`: **31,354 rows**, of which **75** carry
`metadata.unservable = true`:

| Class | Rows | References | Stored `original_text` |
| --- | ---: | --- | --- |
| Song of Songs phantoms | **65** | `1:18–31`, `3:12–23`, `4:17–21`, `6:14–20`, `7:14–40` | 65/65 Greek script, labelled `source_language = 'hebrew'` |
| Critical-text omissions | **10** | Matthew 17:21, 18:11, 23:14; Mark 7:16, 11:26, 15:28; Luke 23:17; John 5:4; Acts 15:34; Romans 16:24 | Another book's Greek (9) or its own scrambled TR Greek (Romans 16:24) |

The served Song rows are clean: **117/117 have no Greek characters in
`original_text`** and **117/117 contain no Pauline vocabulary** ("Paul",
"Corinth", "Christ Jesus", "church of God", "apostle"). The 65 quarantined Song
rows reproduce 1 Corinthians 1–8 chapter for chapter, as diagnosed in
`docs/audits/2026-11-16-song-of-songs-repair.md`; they arose because the ingest
path resolved the book as Greek (the `Song of Solomon`-only Hebrew list missed
the `Song of Songs` spelling) and the AIV fallback looked up a Greek source at
the same `chapter:verse`.

The recorded "78" is a different count from the quarantined Song rows. The
neighbouring-verse triage's 82 open rows are **78 "stored text matches no
oracle verse exactly" + 4 "matches more than one coordinate"**. Of the 78, 65
are the Song phantoms and 13 are non-Song rows (`Genesis 15:6`, `22:2`,
`22:12`, `22:16`, `Numbers 27:5`, `Jeremiah 39:13`, `Job 38:13/15`,
`Proverbs 16:28`, `Judges 18:30`, `Isaiah 53:5`, `Leviticus 11:42`,
`Psalms 80:14`) that are **not
quarantined and are served**. Spot-checking those 13 shows stored Hebrew and
English that describe the labelled verse (e.g. Genesis 22:12 "Do not stretch
out your hand toward the youth…"); their exact-oracle match failed for
tokenisation, not contamination. They are a different class and were not
touched. So the quarantined Song population is **65**, not 78.

### What the page checks, and what it distinguishes

The page does not read `metadata`. `lib/services/aiv-cache.ts` does, in
`foldCachedRows`: a row with `metadata.unservable === true` is moved to
`withheld`, never printed. That check is applied only to rows whose parsed
verse is in the page's requested display range, which is why the phantoms are
invisible: `past the last printed verse` is not in the range.

Three states are distinguished, not conflated:

| State | Where it comes from | What the page says |
| --- | --- | --- |
| Cache could not be read | `aivStatus: 'read-failed'` | "The cached English rendering could not be read just now…" |
| Row exists but is quarantined | `aivWithheld` | "A cached AIV rendering for this verse is stored but withheld: the row failed the repository's serving check…" |
| No row exists | absent from both lists | "No cached AIV rendering is stored for this verse…" |

The specific `metadata.unservableReason` string is not surfaced (only the
generic "serving check" sentence). No page currently reaches that branch — no
printed verse is quarantined — so this is a note for the future, not a defect
today.

## Sitemap decision: keep all 8 URLs

Production `sitemap.xml` advertises exactly 8 `/read/song-of-songs/*` URLs.
Every one returned 200 with complete content, so removing any of them would
hide a real page. The chapter inventory is generated from `BIBLE_BOOKS`
(`lib/seo/chapter-sitemap.ts`) and has no database dependency, so it cannot
advertise a quarantined row as a URL anyway. **No sitemap change.**

## The four multi-coordinate rows

These are the triage's 4 `open` rows whose stored text matches more than one
coordinate. They are **not** quarantined, and they are not four refused pages:

| Row | Quarantined? | What it is | Reachable from a chapter page? |
| --- | --- | --- | --- |
| `Song Of Songs 2:7` | no | The adjuration refrain, also at 3:5 and 8:4; it is the correct row for printed English 2:7 | **Yes — 2:7 is served** |
| `Psalms 60:14` | no | MT coordinate; English Psalm 60 prints 12 verses | No (`englishVerseRangeViolation` → max 12) |
| `Psalms 42:12` | no | MT coordinate; English Psalm 42 prints 11 verses | No (max 11) |
| `Psalms 108:14` | no | MT coordinate; English Psalm 108 prints 13 verses | No (max 13) |

Each affected chapter page already has its own complete AIV set: `/read/psalms/60`
serves 12/12, `/read/psalms/42` 11/11, `/read/psalms/108` 13/13, all
`aivStatus: ok` with no withheld or missing verse. The three psalm rows are
inert keys, not served content. Deleting them would change nothing a reader
sees; deleting `Song 2:7` would remove the only row for a printed verse.

## A real defect found while measuring: the Song verse count was null

`printedVerseCount` and `passageVerses` passed `book.name.toLowerCase()` —
`"song of songs"` — to `chapter-verse-counts.ts`, whose table is keyed
`"song of solomon"`. The lookup returned `null` for all 8 chapters. Two
consequences on the public pages:

1. The meta description fell back to the generic phrase. Production still
   says: `Song of Songs 1: the stored verses of the stored Hebrew and Aramaic
   text…` (note also the doubled "stored"). After the fix it reads
   `Song of Songs 1: 17 verses of the stored Hebrew and Aramaic text…`.
2. `passageVerses` skips its `highest !== expected` contiguity assertion when
   `expected` is null. That is the guard the chapter-pages audit relies on to
   prove the displayed numbers are the edition's, and it was disabled for the
   one book whose English chapter boundary is shifted (English 6:13 is stored
   Hebrew 7:1) — exactly where a silent shift is most likely.

Fix (`lib/bible/passage-verses.ts`): resolve the table key with
`canonicalBookKey(book.name)`, the same canonicalisation the rest of the repo
uses (`song of songs` → `song of solomon`). After the fix, a live loader probe
of all 8 chapters returned:

```
ch1 printed 17 units 17 verses 17 aiv 17 missing [] withheld []
ch2 printed 17 units 17 verses 17 aiv 17 missing [] withheld []
ch3 printed 11 units 11 verses 11 aiv 11 missing [] withheld []
ch4 printed 16 units 16 verses 16 aiv 16 missing [] withheld []
ch5 printed 16 units 16 verses 16 aiv 16 missing [] withheld []
ch6 printed 13 units 13 verses 13 aiv 13 missing [] withheld []
ch7 printed 13 units 13 verses 13 aiv 13 missing [] withheld []
ch8 printed 14 units 14 verses 14 aiv 14 missing [] withheld []
```

No chapter threw the contiguity check with the guard active, so no page's
display numbering changed; only the description and the guard's presence did.

New test `tests/bible/quarantined-chapter-refs.test.ts` pins: the 8 printed
counts; the phantom gap per chapter (14, 12, 5, 7, 27 rows on chapters
1/3/4/6/7); the 8 sitemap URLs; the 10 omission slots being skipped by ESV and
printed by KJV; and the 4 multi-coordinate rows being either a printed verse
(Song 2:7) or out of range (the three psalms).

Verification on this tree: `npx tsc --noEmit` clean; `npx vitest run`
**219 files / 3,168 tests passed** (baseline 218 / 3,162 plus this file's 6).

## Zero spend, no writes

Every database access was a `select`. `cached_translations` is unchanged:

| | Rows | Prose digest |
| --- | ---: | --- |
| Baseline | 31,354 | `300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad` |
| Measured now | **31,354** | **`300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad`** |

No model call was made. The chapter read path contains no translation route or
provider import (`tests/services/chapter-passage-zero-spend.test.ts`), and the
production probes were cache hits.

## Recommendation for the quarantined rows (report, not executed)

**65 Song phantoms — safe to delete after approval.** The reasoning is the
`4a0952b` rule: a contaminated row may be deleted when the correct row exists
or the slot is legitimately empty. Here the slot is not merely empty, it is
impossible: no English edition has Song 1:18, 3:12, 4:17, 6:14 or 7:14, and
`englishVerseRangeViolation` refuses them before generation. No correct row can
ever occupy the key, and no reader path requests it. Their content is
1 Corinthians, whose correct rows already exist at their own references in the
same table. The evidence (ids, bytes, `unservableReason`) is preserved in
`docs/audits/2026-11-16-song-of-songs-quarantine.json`, so deletion loses no
information that matters. It would also make the whole-table invariant "no
`source_language = 'hebrew'` row contains Greek script" true, which it is not
today.

**10 critical-text omissions — keep quarantined.** These references are real in
the Textus Receptus and legitimately empty in the ESV. `/api/translation/ai`
returns 404 from the pre-cache probe before the row is read, and the ESV pages
skip the numbers, so deleting them would change nothing for a reader — it would
only erase the evidence and the `textBase: 'tr'` marker. If TR AIV is ever
supported, these rows must be rebuilt from the TR oracle, not reused. Treat as
a separate decision.

**4 multi-coordinate rows — no deletion.** Song 2:7 is required. The three
psalm rows are unreachable MT keys whose printed verses already have correct
rows; deleting them is optional cleanup with no reader-visible effect.

**13 non-Song open rows — leave.** They are served, their source and English
agree with the label, and they are not quarantined. Their triage state is a
matcher-exactness artifact, not the cross-book defect.

## Reproduction

```bash
# What a reader gets (production; all cache hits, $0)
for c in 1 2 3 4 5 6 7 8; do
  curl -s -o /tmp/sos$c.html -w "$c %{http_code} %{size_download}\n" \
    https://www.veritasapp.au/read/song-of-songs/$c
done

# The returned HTML: article anchors, token groups, AIV rows, withheld list
grep -o 'id="v[0-9]*"' /tmp/sos1.html | sort -u | wc -l

# Live inventory (read-only, Supabase MCP or psql with a working URL)
# select reference, metadata->>'unservableReason'
#   from cached_translations where (metadata->>'unservable')::boolean;
# select chapter, count(distinct verse), count(*)
#   from hebrew_occurrences where book = 'Song of Songs' group by 1 order by 1;

# Local verification
npx vitest run tests/bible/quarantined-chapter-refs.test.ts
npx tsc --noEmit && npx vitest run
```

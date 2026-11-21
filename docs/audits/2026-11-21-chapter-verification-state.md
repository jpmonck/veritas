# Chapter pages now state the per-verse verification truth

**Date:** 2026-11-21 (measurements taken 2026-11-22 UTC+11)
**Surface:** `/read/[book]/[chapter]` — the 1,189 public chapter pages
**Status:** shipped in the working tree; read-only against production data

## The gap this closes

Every chapter page carried the generic paragraph "AIV is machine-generated …"
and nothing else. `/read/matthew/26` served verse 74's contradicted prose with
no indication that the stored ledger had found a contradiction. The page that
carries the site's most-indexed scripture made no per-verse verification claim
at all, which is the opposite of the platform's differentiator.

## Measured ledger census (read-only)

Query against `cached_translations` (Supabase project `quxkresmbyfgfzaemadj`):

```sql
select count(*) as rows,
       count(*) filter (where metadata->'verification'->'ledger' is not null) as with_ledger,
       count(*) filter (where metadata->'verification'->'ledger'->>'grade' = 'verified') as verified,
       count(*) filter (where metadata->'verification'->'ledger'->>'grade' = 'partially_verified') as partial,
       count(*) filter (where metadata->'verification'->'ledger'->>'grade' = 'contradicted') as contradicted,
       count(*) filter (where metadata->'verification'->'ledger'->>'grade' = 'unverified') as unverified
from cached_translations;
```

| rows | with a ledger | verified | partially_verified | contradicted | unverified |
| --- | --- | --- | --- | --- | --- |
| 31,354 | 10,009 | 5,385 | 4,514 | 83 | 27 |

The brief recorded 82 contradicted and 21,346 with no report. The table above
was measured twice, before and after this change, and returned 83 both times
with the row count unchanged at 31,354. No row was written by this work; the
one-row difference was already present when the first measurement was taken.

After the change, `scripts/lib/cached-prose-digest.ts` (read-only paging of all
31,354 rows) returns the brief's exact baseline:

```
rows     31354
prose    300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad
metadata b39509e432846cf42c68fc8ef54046157402268592e159160af75f41eacbcf43
```

The chapter page reads the narrower cache dimensions `ui_language = 'en'`,
`translation_style = 'theological'`, `generation_mode = 'auto'` — 31,300 rows,
of which 21,313 had no ledger. The grade comes from the row the page already
serves; no additional database read was added.

## Design

### Verified is silent

A verse graded `verified` renders no marker. Silence is the claim: the page has
no finding to add, and a badge per proved verse would bury the text it is
describing. `chapter-verification.test.ts` pins that a `verified` marker renders
the empty string.

### Four marked states, one glyph each

The mark sits in the 12px gap the existing flex row already leaves between the
verse number and the text column. It is absolutely positioned, so a marked and
an unmarked verse occupy exactly the same box; measured on the local page, the
marker ends at x=564.4 and the text column starts at x=572.

| state | glyph | visible/tooltip + accessible text |
| --- | --- | --- |
| `partially_verified` | `~` | “Partially verified” (the reader's own grade label) |
| `unverified` | `?` | “Not machine-checked. A report is stored, but no checkable claim was confirmed.” |
| `no-report` | `∅` | “Not machine-checked. No verification report is stored for this verse.” |
| `contradicted` | `!` | “Contradicted, shown as written. A checkable claim contradicts the source index; the prose is shown as written.” |

The words are not new vocabulary: `VERIFICATION_LABEL` is built from
`verificationGradeLabel` in `lib/verification-copy.ts`, the same function the
reader's full `VerificationLedgerNote` uses. `no-report` reuses the reader's
existing “Not machine-checked” label and adds the reason in a second sentence.

**No report is not contradicted.** They have different glyphs (`∅` vs `!`),
different reasons, and different fields in the summary. A chapter with no ledger
rows never renders a `!`.

**Unverified is not no report.** The stored `unverified` grade means the
verifier ran and settled no checkable claim (27 rows); `no-report` means no
usable ledger is stored (21,345 corpus rows; 21,313 on the chapter read). They
are counted separately and marked `?` vs `∅`.

The glyph is only a shorthand. Every marker contains a visually hidden sentence
with the full label and reason, so the claim is in the server-rendered,
crawlable prose rather than in a `title` or a colour alone.

### Above-chapter summary, computed from the rendered verses

`chapterVerificationSentence` counts the states for the verses this page
actually prints. `noReport` is derived as `total - reported`; there is no second
independent count that could disagree with it. The contradiction list is read
from the same array, so the number and the verse numbers cannot drift.

Real rendered strings (local server HTML, `curl` of the Next dev server):

- `/read/matthew/26`:

  > Verification: 75 of 75 verses have a verification report; 1 is contradicted (verse 74). Marked: ! contradicted · ~ partly verified. Verified verses are unmarked.

- `/read/1-chronicles/1` (54 verses, none with a ledger):

  > No verse in this chapter has a verification report: nothing on this page is machine-checked. Marked: ∅ no report.

- `/read/1-peter/3` (mixed — one stored `unverified`, one no-report):

  > Verification: 21 of 22 verses have a verification report; none is contradicted. 1 report settles no checkable claim. 1 verse has no report. Marked: ~ partly verified · ? not machine-checked · ∅ no report. Verified verses are unmarked.

The legend is built only from states the chapter uses, and the “verified verses
are unmarked” clause is omitted when the chapter contains no verified verse.

### A read failure is not “no report”

`ChapterVerificationSummary` takes the existing `CachedChapterStatus`. On
`read-failed` it says the verification state could not be read; on
`unconfigured` it says the cached rows are not configured. Per-verse marks are
suppressed in both cases. The page never turns an unread ledger into `∅`, and it
never turns one into an implied pass.

## What a reader sees on `/read/matthew/26`

The verse-74 server HTML begins:

```html
<article id="v74" class="scroll-mt-24 …">
  … 74 <span data-verification-state="contradicted"
       title="Contradicted, shown as written. A checkable claim contradicts the source index; the prose is shown as written."
       class="absolute left-full … text-rose-700">
    <span aria-hidden="true">!</span>
    <span class="sr-only">Contradicted, shown as written. A checkable claim contradicts the source index; the prose is shown as written.</span>
  </span>
  … Then he began to call down curses on himself and to swear …
```

In that chapter, 47 verses are `verified` and carry no mark, 27 carry `~`, and
verse 74 carries `!`.

## Things that did not regress

- **Verse anchors:** `id="v74"` and `href="#v74"` are unchanged and present in
  the HTML.
- **Interlinear tokens:** `data-reader-token` and `data-interlinear-tokens` are
  unchanged. Matthew 26 still renders 1,283 token buttons and 75 interlinear
  containers; verse 74 renders its 14 tokens and its interlinear container.
- **JSON-LD:** both scripts (`chapterJsonLd` and `chapterBreadcrumbJsonLd`) are
  still emitted.
- **Canonical:** `https://www.veritasapp.au/read/matthew/26` is unchanged.
- **Metadata:** title/description generation in `app/read/**` was not touched.
- **No write path:** `cached_translations` remains read-only in this path; the
  spend guard (`tests/services/chapter-passage-zero-spend.test.ts`) still passes.
  The row count and the measured grade distribution are unchanged.

## Localisation

The chapter page is English today: its header, notices and footer are English
literals. The new copy follows that page. The grade labels are not newly
invented — they are resolved through `lib/verification-copy.ts`, the reader's
catalogue-backed module — but the new summary sentences are English, like the
rest of the page. No new `t()` key is referenced anywhere, so no locale key is
missing and `tests/components/reader-localisation.test.ts` has nothing new to
scan. Localising the whole chapter page (including its existing prose) remains a
separate change; doing only the new strings would produce a half-localised page.

## Files

- `components/chapter-verification.tsx` (new): marker, summary, legend, counts.
- `components/chapter-passage.tsx`: renders the summary above the verses and the
  marker in the number gutter.
- `lib/services/aiv-cache.ts`: narrows `metadata.verification.ledger.grade` to
  the four known grades on the row the page already selects.
- `lib/services/chapter-passage.ts`: carries the per-verse grades (built before
  duplicate AIV rows are filtered out, so a duplicate verse keeps its own grade);
  cache key bumped to `chapter-passage-v3` for the added field.
- `app/read/[book]/[chapter]/page.tsx`: passes `verification` through.
- `tests/components/chapter-verification.test.ts` (new): SSR strings, counts,
  the silence of verified verses, and the no-report/contradicted distinction.
- `tests/services/aiv-cache.test.ts`: grade extraction, unknown grades discarded,
  and the grade follows the row that actually serves the verse.

## Verification run

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **224 files / 3,256 tests passed** (baseline 223 / 3,235;
  +1 file, +21 tests). The test log was run in the foreground.
- Live local SSR was read with `curl`; the dev server was not used to write
  anything.

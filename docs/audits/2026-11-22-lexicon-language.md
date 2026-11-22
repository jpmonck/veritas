# Original-language tagging on the lexicon — 2026-11-22

Follows the accessibility section of
[`2026-11-22-touch-and-mobile.md`](./2026-11-22-touch-and-mobile.md), which fixed
the entry `<h1>` and then recorded the rest as "reported, not fixed: breadcrumb
lemma, gloss runs, imported reference-work rows (67 flagged on G3056)". This is
that systematic pass, plus the mobile truncation defect on the two list
surfaces.

Measured on a local dev server of this tree (`next dev -p 3100`, Playwright
1.65.1 cached Chromium, 1280×900 desktop and 375×667 touch). No AI route was
called, nothing in the database was written or read for these claims, and the
sitemap/caching/verification code was not touched.

## Verdict: 0 unmarked original-language runs, from 295

Instrument B (below) counts *maximal original-script runs* in visible text nodes
and asks whether the nearest `[lang]` names that script. This is what a screen
reader switches voice on. It is the honest measurement; instrument A is kept
only to reproduce the number the previous audit published.

| Surface | Original-script runs | Unmarked before → after | `lang` elements after |
| --- | ---: | ---: | --- |
| `/lexicon/G3056` | 75 | 74 → **0** | `grc` 72, `he` 3 |
| `/lexicon/H7225` | 67 | 66 → **0** | `he` 66, `grc` 1 |
| `/lexicon` | 1,583 | 81 → **0** | `he` 511, `grc` 570, `arc` 500, `la` 40 |
| `/lexicon/hebrew/501` | 506 | 4 → **0** | `he` 504 |
| `/lexicon/analysis` | 35 | 35 → **0** | `he` 11, `arc` 10 |
| `/education/greek/alphabet` | 35 | 35 → **0** | `grc` 35 |
| **total** | **2,301** | **295 → 0** | |

Checked after the pass and already clean: `/lexicon/hebrew`, `/lexicon/greek` and
`/lexicon/latin` print no original-language text at all (0 runs), and a Latin
entry (`/lexicon/L0001`) has 2 runs, both marked (`la` on the headword and the
verse words).

### Reproducing "67 flagged on G3056"

Instrument A is the one that produced 67: it flags every **leaf element** whose
text holds Hebrew or Greek and whose nearest `[lang]` is English or absent. On
`/lexicon/G3056` it reads **66** before (the published 67 is the same count on a
slightly different render — the page's sample verse list is date-dependent).

After the pass it reads 49, which is not a residue of untagged text:

- **47** are ancestors of a correctly tagged run — a `<p>` or `<a>` whose own
  `textContent` mixes English with `<span lang="grc">…</span>`. Instrument A
  cannot see inside a mixed element, so it flags the parent; instrument B walks
  the text nodes and finds 0 unmarked runs there.
- **2** are `<script>` elements (the RSC flight payload, which repeats the same
  Hebrew untagged). They are not rendered text; instrument B skips
  `script/style/noscript/template`.

Per surface, A before → after (same explanation for every residual): G3056
66 → 49 · H7225 69 → 54 · `/lexicon` 1,674 → 1,634 · `hebrew/501` 508 → 508
(its 4 unmarked runs were 4 gloss runs inside correctly tagged rows) ·
`/lexicon/analysis` 52 → 31 · `/education/greek/alphabet` 49 → 18.

## The mapping

| Corpus language | Tag | Direction | Used where the data says so |
| --- | --- | --- | --- |
| Hebrew | `he` | `rtl` standalone | entry `<h1>`, breadcrumb, gloss runs, cognates, verse words, reference-work bodies, index rows, boundary tokens, Hebrew course |
| Aramaic | `arc` | `rtl` standalone | entry `<h1>` (`?language=aramaic`), breadcrumb crumb, `/lexicon` index group, `/lexicon/analysis` boundary tokens, chapter lexicon, Aramaic course |
| Greek | `grc` | `ltr` | entry `<h1>`, gloss runs, reference-work bodies, index rows, boundary tokens, Greek alphabet and course |
| Latin | `la` | `ltr` | Latin entry `<h1>` and its verse words, Latin course |

`grc`, not `el`: the text is Ancient Greek, written without modern orthography;
`el` would claim Modern Greek pronunciation. **Aramaic is real, not invented**:
`hebrew_words`/`aramaic_words` are separate tables and `language: 'aramaic'` is
carried to the entry, the index (674 rows, linked with `?language=aramaic`), the
analysis boundary panel and the Aramaic course. `/lexicon/H4430?language=aramaic`
now reads `arc` on the headword *and* the crumb, with `he` 42 for the square
script inside the imported BDB body (see "Deliberately unmarked").

`dir="rtl"` went **only** on runs displayed on their own. No inline run inside an
English sentence gained a direction: an RTL claim there moves the punctuation
that follows the run, which is the reordering the brief ruled out.

## One helper, so this cannot drift again

- `lib/script-language.ts` — the only place that maps a language to a BCP 47 tag
  (`scriptTag`, `scriptProps`), and the only place that decides where a run
  boundary falls (`scriptRuns`, `hasOriginalScript`). It keeps inherited
  combining marks (decomposed Greek accents, U+0300–U+036F) with the run they
  modify, absorbs the whitespace between two words of one script, and never
  rewrites a character.
- `components/original-language.tsx` — `OriginalLanguageText` renders a stored
  string with only its original-language runs wrapped; English stays outside any
  `lang`, and a string with no Hebrew or Greek returns as bare text with **no
  element**, so an English or Spanish gloss renders exactly the markup it did.
  Presentational only (no `'use client'`, no data access).

Why a helper: the previous pass tagged the `<h1>` inline and then everything else
drifted. `components/chapter-lexicon.tsx` had its own `if (language === …)` chain
and now delegates to `scriptTag`; `components/language-course/script.ts` adds
`scriptLang(courseId)` for the courses. The pattern — tag on the element that
already holds the text, `data-*` for behaviour, `lang` for pronunciation —
matches `components/bible-reader.tsx`.

One refinement: a caller that knows the entry's language may pass it to
`scriptRuns`/`OriginalLanguageText`, which turns square script into `arc` for an
Aramaic entry. It is used for the breadcrumb crumb (the entry's own word) and
deliberately **not** for gloss prose: the gloss of H4430 cites the Hebrew
cognate H4428, and the letters cannot say which word is which.

## No visual change on desktop

Captured at 1280×900 from HEAD (`fc107cf`, changes stashed) and from the pass,
then compared four ways.

1. **Page height identical** on all six surfaces: 7,693 / 8,039 / 31,105 / 8,435 /
   3,411 / 2,375 px.
2. **Rendered text identical**: SHA-256 of `document.body.innerText` is unchanged
   on every surface (`01ad783c…`, `ebecce7e…`, `0559e685…`, `2fc6beb0…`,
   `716022f8…`, `aeff6125…`).
3. **Element boxes**: every element that existed at HEAD still exists at the same
   coordinates. Zero moved boxes on `/lexicon/G3056`, `/lexicon/analysis` and
   `/education/greek/alphabet`. On the list surfaces the largest movement is
   **0.047 px (3/64 CSS px)** on a word tile, and 0.015625 px (1/64) inside a
   truncated row — the accumulated fragment-advance rounding where a run was
   split, not a layout change.
4. **Pixels**: full-page diff is 0 on `/lexicon/analysis`; elsewhere 250–7,950
   pixels differ (≤0.2% of the page, max channel delta 55), confined to glyph
   edges on the lines where a run was split. Two loads of the same page are
   byte-identical, so this is not capture noise, and it is not the attribute:

   - remove every `lang` attribute on the rendered page (76 on G3056, 68 on
     H7225, 1,622 on `/lexicon`, 505 on `hebrew/501`, 22 on `analysis`, 36 on the
     alphabet) → **0 pixels change**;
   - unwrap every span this pass added → **0 pixels change**;
   - a minimal page with one text node split into inline spans reproduces the
     same effect: 216 pixels, max delta 77, **identical block box**.

   The residual is inline-fragment text shaping (kerning and sub-pixel advance
   are computed per fragment). Tagging a run requires an element boundary, so it
   cannot be removed — but nothing moves, nothing rewraps, and the same text sits
   in the same box.

Bidi was checked directly rather than assumed: the BDB line on G3056 has its
Hebrew runs at their original x positions (e.g. `דָּבָר` at x = 268.125 in both
renders), because no inline `dir` was introduced.

## Mobile: 1,540 truncated rows → 0

`/lexicon` and the 500-number window pages put `lemma + transliteration + gloss`
inside an `<li>` that was truncated at every width, so on a phone the gloss was
cut with an ellipsis and could not be read. `title` is not reachable by touch, so
the fix is wrapping:

```
[&>li]:truncate        →  sm:[&>li]:truncate
```

(`app/lexicon/lexicon-index.tsx`, `components/lexicon/lexicon-range-page.tsx`)

| Surface at 375×667 | Truncated rows before | After | Rows wrapping to 2 lines | Horizontal overflow |
| --- | ---: | ---: | ---: | ---: |
| `/lexicon` | 1,540 | **0** | 939 | none (`scrollWidth` 375 = `clientWidth` 375) |
| `/lexicon/hebrew/501` | 500 | **0** | 267 | none |
| `/lexicon/greek/501` | 500 | **0** | 262 | none |

Desktop is untouched by construction — `sm:` only removes truncation below
640 px — and independently by the box comparison above, which was measured at
1280 px on the same tree.

Before/after full-page screenshots (outside the repo, 375×667, DPR 2):
`/tmp/veritas-lang/head-lexicon-375.png`, `head-lexicon-hebrew-501-375.png`,
and the same names with `final-`.

## `sr-only` / state-in-text check (task 3)

Two badge-like elements exist on the lexicon surfaces, and both carry their state
as text:

- `GlossLayerBadge` (`components/personal-lexicon/gloss-layer-badge.tsx`):
  `aria-label="Gloss source: {label}"`, visible text `aria-hidden="true"`, and
  `title` with the longer explanation ("This gloss comes from the authoritative
  lexicon…", "Every core sense of this word is hidden in your view…"). The tinted
  border is decoration on top of that, never the only signal.
- `TextBaseProvenance` (`components/text-base-provenance.tsx`): `title` plus an
  `aria-label` naming the base text.

There are no numeric grade chips on the lexicon surfaces — verification grades
live on translations, which the chapter marks already expose in `sr-only` text.
**Nothing to fix.**

## Deliberately left unmarked

- **Transliterations** (`me.lekh`, `a.no.khi`, `reshith`) are Latin script. They
  must not be tagged `he`: a screen reader would then spell them in a Hebrew
  voice, which is worse than the English default.
- **Phonetic transcriptions** (`/meh'-lek/`) — same reason.
- **Square script inside imported reference-work bodies** (BDB, TBESG, Gesenius,
  Strong's, TBESH) is tagged `he`, even on an Aramaic entry. Those bodies print
  Hebrew and Aramaic in one script with no per-word language, and the Hebrew
  citations are the majority; tagging the block `arc` would mislabel more than it
  fixes. The limit is recorded in `lib/script-language.ts` rather than left
  implicit.
- **Latin words inside English philology** ("Lat. oratio, sermo", a Latin entry's
  English gloss quoting *Verbum*) are untagged. Latin script cannot be told from
  English or from a transliteration without a dictionary, and mistagging English
  prose `la` is the worse error. Latin is tagged only where the data says Latin
  (the Latin entry itself, the Latin course).
- **Greek letter names** ("alpha", "beta") on `/education/greek/alphabet` stay
  English; only the glyphs, forms, examples and practice words are `grc`.
- **`dir` on inline runs** — omitted everywhere by design (above).
- The three language hubs print no original-language text, so there was nothing
  to tag.

## Tests

- New: `tests/components/original-language.test.ts` — 19 tests pinning the
  mapping, the unknown-language refusal (including `toString`), the direction
  option, run boundaries (combining marks, whitespace absorption, adjacent
  scripts, the Aramaic override), and the markup shape: one span for one run,
  no element for a plain gloss, English punctuation left outside the run.
- `npx tsc --noEmit`: clean.
- `npx vitest run`: **235 files / 3,433 tests passed** (baseline 234 / 3,414; the
  difference is this one new file).

## Files changed

`lib/script-language.ts` and `components/original-language.tsx` (new);
`components/lexicon-entry.tsx`, `components/lexicon-reference-works.tsx`,
`components/lexicon-browser.tsx`, `components/lexicon-corpus-analysis.tsx`,
`components/chapter-lexicon.tsx`, `components/lexicon/lexicon-trail.tsx`,
`components/lexicon/lexicon-related.tsx`,
`components/lexicon/lexicon-range-page.tsx`, `app/lexicon/lexicon-index.tsx`,
`components/language-course/{script.ts,lesson-view.tsx,lesson-checks.tsx,
letter-studio.tsx,course-home.tsx}`; `tests/components/original-language.test.ts`.

Untouched, as required: `lib/seo/**`, `next.config.*`, caching/ISR, bundle
weight, `lib/verification/**`, `app/read/**`, `app/education/**` content,
`app/api/**`, `lib/auth*`, `locales/**` (no new key was needed), database.

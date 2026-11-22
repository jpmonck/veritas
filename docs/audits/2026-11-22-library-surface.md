# The library surface and the reading page — 2026-11-22

**Scope:** a discovery surface at `/explore` for the 17 public-domain works the
historical-text reader already serves, and a reading treatment for their section
pages under `/scholar/historical-texts/`. No work was imported, no
`historical_texts`/`scholar_works` row was written, and no `cached_translations`
row was touched (the prose digest stays
`13206ce8bec177757b050948ea418443a5a0637fa9d6c29f64f3d6285fc7c3ae`).

Measured on a local dev server of this tree (`next dev -p 3100`, Playwright
1.65.1 cached Chromium, 1280×900 desktop and 375×667 touch at DPR 2). The HEAD
tree (`8de2860`) was run from a separate worktree on `-p 3101` for the before
images and the before LCP sample.


## What a reader sees

**The library at `/explore`.** A hero — "The Library", one paragraph, and a row of
four totals (17 works · 1,712 sections · 9 authors · 4 shelves) — then one shelf
per era. Each work is a card with a coloured spine carrying its century and era,
the title in the display serif, author and dates, a one-line reason to read it,
and its part count. Era filter chips are server-rendered links (`/explore`,
`/explore/era/<era>`); the index then lists the nine authors as a second browse
axis. At the foot, the four existing Explore tools are linked, so `/explore` is a
real hub and not a dead-end shelf.

**A section page.** The same words, set for reading: a 66-character measure at
19px, line-height 1.72, paragraphs spaced rather than indented, a rubricated
drop cap where the first body paragraph begins with a letter, the NPNF chapter
summary set as an italic rubric above the argument, a "Sections in Book N"
disclosure, and Previous/Next. The page carries an explicit `lang="en"` (the
translation is English even when the UI is Spanish or Chinese) and
`OriginalLanguageText` still tags any Greek or Hebrew run inside a paragraph.

Before/after pairs, 1280 and 375×667, captured outside the repo in
`/tmp/veritas-library/`:

| Surface | Before | After |
|---|---|---|
| Library index (before: the plain `/scholar/historical-texts` list) | `before-historical-1280.png`, `before-historical-375.png` | `after-explore-1280.png`, `after-explore-375.png` |
| Section page (Trinity, Book 1, Chapter 5) | `before-trinity-section-1280.png`, `before-trinity-section-375.png` | `after-trinity-section-1280.png`, `after-trinity-section-375.png` |
| Section page with a drop cap (Proslogion, Preface) | `before-proslogion-section-1280.png` | `after-proslogion-section-1280.png` |
| Era shelf / author page / work index | (404 or plain list) | `after-era-1280.png`, `after-author-1280.png`, `after-trinity-work-1280.png` |
| Print | — | `print-trinity-section.png` |
| Dark mode | — | `dark-trinity-section-1280.png` |

## The font decision: no new bytes

`app/layout.tsx` already loads three families:

- **Geist** — UI sans, body default.
- **Cormorant** — `--font-serif`, display headings and the work titles.
- **Noto Serif** (`--font-script`, self-hosted) and **Noto Serif Hebrew** — the
  reader's original-language faces.

The reading body uses **Noto Serif**, not Cormorant. Cormorant is a display face
with a small x-height and hairline strokes; it is beautiful at 40px and tiring at
19px. Noto Serif is a text face with a large x-height and a real Greek range, and
it is already self-hosted at `app/fonts/noto-serif.woff2` (**263,300 bytes**,
variable 100–900). Cormorant stays on headings and the drop cap.

**Added weight: 0 bytes.** `next/font` preloads every declared face, so the
resource list at HEAD already contained the same five woff2 files
(23,408 + 35,580 + 29,588 + 48,020 + 263,600 transfer bytes). The section page at
HEAD fetched `noto_serif` and `noto_serif_hebrew` even though it did not use
them; this pass simply puts the already-paid-for face to work. No `next/font`
call, subset or `display` change was made, so there is no new request, no new
LCP dependency, and no fallback swap to regress.

**LCP sample** (dev server, same machine, three runs each):

| Tree | LCP runs | Median |
|---|---|---|
| HEAD (`8de2860`, `-p 3101`) | 488 / 332 / 488 ms | 488 ms |
| This pass (`-p 3100`) | 580 / 556 / 416 ms | 556 ms |

The +68 ms is dev-server variance plus the extra breadcrumb/header/details
markup, not a font request: the font payload is byte-identical and was already in
the preload set at HEAD. The production claim worth making is the zero-byte one;
a dev-server LCP delta of this size is not a production measurement.

## Typography (measured, not asserted)

| Property | Measured |
|---|---|
| Body face | `notoSerifScript, "notoSerifScript Fallback", Georgia, …` |
| Size / line-height | 19px / 32.68px (1.72) |
| Measure | 701px wide at 1280 → **64 characters per line** |
| Alignment | `text-align: start` — never justified |
| Wrapping | `text-wrap: pretty`, `hyphens: auto`, `overflow-wrap: break-word` |
| Paragraph separation | 16.8px bottom margin, no first-line indent |
| Headings | Cormorant, unchanged `font-serif` |
| Drop cap | `::first-letter` 62.7px Cormorant in the accent colour, only when the first body paragraph starts with a letter and is ≥120 characters |
| Long-work affordance | native `<details>` listing the current book's sections, `aria-current="page"` on the current one; Trinity Book 1 has 14, the whole work 237 |
| Reading progress | 2px scroll-driven rule under the header; `aria-hidden`; no JS |

A drop cap is deliberately not applied to numbered paragraphs (`8. …`, `[1.] …`)
or to a short title line. That is why the Trinity chapter sample has none and the
Proslogion preface does: the rule is in `isRubric`/`startsWithLetter`, and it
keeps the cap off a book title. Leading short lines with no terminal punctuation
(the legacy chunked works open with title pages such as `THE CONFESSIONS OF SAINT
AUGUSTINE`) render as a small display rubric block, so a giant "T" no longer
sits on a title.

## Legibility and accessibility

- **`lang`.** The `<article>` is `lang="en" dir="ltr"`. `OriginalLanguageText`
  remains wired around each paragraph, so the 295-run fix cannot regress: any
  Hebrew/Greek run is tagged `he`/`grc`/`arc` by the shared helper. The sampled
  English page has 0 such runs, which is the correct result for an English
  translation.
- **Contrast** (WCAG 2.1 relative luminance, measured in-page):
  light body **15.08:1**, dark body **14.85:1**, dark muted metadata **5.80:1**,
  the accent eyebrow **4.68:1**. All pass AA; body text passes AAA in both modes.
- **Dark mode** is token-driven (`--background`, `--foreground`, `--accent`,
  `--border`), so it is not a separate stylesheet. Verified by adding `.dark` and
  screenshotting: the warm parchment text on the deep navy base reads correctly,
  and the drop cap/rubric keep their accent. No dark-specific colour override was
  added.
- **Reduced motion.** The progress rule is the only new animation; under
  `prefers-reduced-motion: reduce` it is `display: none` (measured). Browsers
  without `animation-timeline` leave it at `scaleX(0)`, i.e. invisible.
- **Mobile.** `scrollWidth === clientWidth` at 375 on `/`, `/explore`, an era
  shelf, an author page, a section page and the plain historical-texts index. No
  horizontal overflow; the era filter wraps, the spine card stays two-column.

## Print

`@media print` hides the site nav, the footer, breadcrumbs, the section
navigator and Previous/Next, sets the article to 11.5pt (15.33px measured),
removes the measure cap and the accent drop-cap colour, and applies
`orphans`/`widows: 3` plus `break-after: avoid` on headings. The edition,
translator and source line is a `<div>`, not a `<footer>`, so it survives into
the printout. Print emulation confirmed `nav` display `none`.

## Reachability: 1,712 / 1,712 sections, 0 orphans

A crawl of the rendered library (`/explore`) found **17 work cards, 9 author
links and 4 era links**. Fetching all 17 work indexes produced **1,729 section
anchors and 1,712 distinct section URLs** — the extra 17 are "Read from the
beginning" on each work, which targets the same first section the list already
contains. 1,712 is exactly the provenance-row count the reader reports.

| Measure | Result |
|---|---|
| Works linked from `/explore` | 17 / 17 |
| Work pages returning 200 | 17 / 17 |
| Distinct section URLs linked from work indexes | 1,712 / 1,712 |
| Era + author links returning 200 | 13 / 13 |
| Sampled section pages returning 200 | 40 / 40 |
| Orphan sections | **0** |
| Home and `/scholar` link to `/explore` | yes |

Every link is a plain `<a href>`; filter chips are URLs, not client state.

## Sitemap: 18,837 → 18,868

`/sitemap.xml` was regenerated from this tree and counted: **18,868 `<loc>`
entries**, +31.

| Added source | Count |
|---|---:|
| `/explore` | 1 |
| `/explore/era/<era>` | 4 |
| `/explore/authors/<author>` | 9 |
| work pages `/scholar/historical-texts/<author>/<work>` | 17 |

The 1,712 section pages are deliberately **not** enumerated as `<loc>`: each is
linked from its work index (the crawl above) and from Previous/Next, and adding
1,712 lines would double the sitemap for pages a crawler reaches one hop from
already-advertised work URLs. That is a judgement call, recorded here so it can
be reversed deliberately.

## Metadata and structured data

`pageMetadata` supplies the canonical on every library route. JSON-LD was
validated by parsing the rendered `<script>` blocks:

| Route | JSON-LD |
|---|---|
| `/explore` | `BreadcrumbList` (Home → Library) |
| `/explore/era/early-church` | `BreadcrumbList` (Home → Library → shelf) |
| `/explore/authors/augustine-of-hippo` | `BreadcrumbList` (Home → Library → author) |
| work page | `Book` (author, `inLanguage: en`, `isPartOf` the library) + `BreadcrumbList` |
| section page | `Chapter` (position in the work, `isPartOf` the `Book`) + `BreadcrumbList` |

No `datePublished` is claimed: the corpus stores a composition century, not a
publication date, and stamping the render time would be the fake `lastmod` this
repo refuses elsewhere.

## Discoverability

- The primary nav's **Explore** group gains a **Library** item pointing at
  `/explore`; it renders on every route. New keys `nav.library.name` /
  `nav.library.description` exist in all five locales (en, es, fr, zh, zh-Hant),
  and `tests/components/navigation-localisation.test.ts` was extended to 24 items
  / 48 keys and to pin `/explore`.
- `/scholar` gains a second card for the library.
- `/scholar/historical-texts` links the shelf view above its plain list.
- The **home page** gains a static four-work shelf under the ask box. It
  deliberately takes no database round trip: the home page is the most
  performance-sensitive surface, and the inventory lives at `/explore`.
- **Not changed:** `app/read/**`, `app/education/**` and
  `components/bible-reader.tsx` are on the hard-constraint off-limits list for
  this pass, so the reader and course pages carry no new inline library link. The
  nav item is the compensating site-wide doorway; adding an inline reader/course
  link is a separate, small follow-up once those files are in scope.

## What changed

New: `app/explore/page.tsx`, `app/explore/era/[era]/page.tsx`,
`app/explore/authors/[author]/page.tsx`,
`components/library/{work-card,era-filter,author-index,section-navigator,reading-progress,library-shelf}.tsx`,
`lib/library/{eras,paths,catalog}.ts`, `lib/seo/library.ts`,
`tests/library/{library-catalog,library-seo}.test.ts`.

Edited: `app/scholar/historical-texts/data.ts` (era list shared from
`lib/library/eras.ts`; `SectionDetail` gains `lead` and `bookSections`),
`app/scholar/historical-texts/slug.ts` (re-exports `lib/library/paths`),
both reader pages, `app/scholar/page.tsx`, `app/page.tsx`,
`components/navigation.tsx`, `app/globals.css`, `lib/seo/sitemap-sources.ts`,
`app/sitemap.ts`, the five `locales/*/common.json`, and three tests.

## Verification

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **241 files / 3,493 tests passed** (baseline 239 / 3,470;
  +2 files, +23 tests).
- Read-only Supabase queries only; no migration, no write, no AI route
  (`$0` model spend).
- Sibling-owned paths untouched: `scripts/lib/ccel/**`, `lib/verification/**`,
  `app/read/**`, `app/lexicon/**`, `app/education/**` content, `app/api/**`,
  `lib/auth*`, `components/bible-reader.tsx`, `components/word-meaning-*`,
  `lib/script-language.ts`.

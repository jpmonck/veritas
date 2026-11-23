# Library metadata: titles, descriptions and structured data for 5,556 sections

Date: 2026-11-23. Project `quxkresmbyfgfzaemadj` (`veritas`), HEAD before the
work: `e28eee3`. Read-only database access; no migration, no write, no AI route.

## 1. What the live pages actually said (measured before)

Fetched from `https://www.veritasapp.au` on 2026-11-23. `<title>` and
`<meta name="description">` read from the served HTML; JSON-LD parsed from the
rendered `<script>` blocks.

| Page | `<title>` | `<meta name="description">` | JSON-LD `name` |
| --- | --- | --- | --- |
| Summa, Part I Q. 2 Art. 3 `/thomas-aquinas/summa-theologica/1/2/3` | `Article 3: Whether God exists? — Summa Theologica` | `Objection 1: It seems that God does not exist; … But the word "God" me` (body, cut mid-word) | `Whether God exists?` (`url` = the Question URL) |
| Summa, Part I Q. 2 `/…/1/2` | `Question 2 — Summa Theologica` | `TREATISE ON THE ONE GOD (QQ[2]-26)` (a rubric) | `THE EXISTENCE OF GOD (THREE ARTICLES)` |
| Irenaeus, Against Heresies I.1 `/irenaeus-of-lyons/against-heresies/1/1` | `Chapter 1 — Against Heresies` | `1. They maintain, then, … whom they call Proarche,` (body) | `Chapter I.--Absurd ideas of the disciples … opinions.` |
| Newman, Parochial and Plain Sermons VII.1 `/…/parochial-and-plain-sermons-vol-vii/1/1` | `Chapter 1 — Parochial and Plain Sermons, Vol. VII` | a scripture quotation (`"_Whatsoever thy hand findeth …_`) | `SERMON I. — The Lapse of Time.` |
| Anselm, Cur Deus Homo I.1 `/anselm-of-canterbury/cur-deus-homo/1/1` | `Chapter 1 — Cur Deus Homo` | `The question on which the whole work rests.` | `Chapter I` |
| Chrysostom, Homilies on John 1 `/john-chrysostom/homilies-on-john/1/1` | `Homily 1 — Homilies on John` | `Preface.` | `Homily I` |

The pattern: **every section was titled by its ordinal alone**. No author, no
era, no site name, no printed heading — "Chapter 1" matches almost nothing.
Descriptions were the first 155 characters of the body, so they were not
descriptions of the page at all and were cut mid-word. The article JSON-LD named
the wrong URL (open item 1 of the deep-structure pass).

The work index was already reasonable (`Summa Theologica — Thomas Aquinas`) but
its copy overstated the Summa by five questions (618 = 613 questions + 5 part
openings) and carried no site name. The author page
(`Irenaeus of Lyons — Historical Theology`) is also reasonable; it is out of
scope for this pass (see §6).

## 2. The title pattern

```
<heading | locator> — <work>[, Part I][, Q. 2][, Art. 3 | , Book II, Chapter 5] — <author>[ | Veritas]
```

1. **The printed heading leads**, when the source prints one and it is a heading:
   `Whether God exists?`, `The Existence of God (Three Articles)`,
   `The Lapse of Time`. Case is normalised for all-capitals headings
   (`THE PLURALITY OF PERSONS IN GOD (FOUR ARTICLES)` → `The Plurality of
   Persons in God (Four Articles)`); not a word is added or removed.
2. **The real position** follows, using the level's own vocabulary: `Part I,
   Q. 2, Art. 3` for the Summa's three levels, `Book II, Chapter 5` for a
   chaptered work, `Book I` when the locator already opens the title
   (`Chapter 1 — Against Heresies, Book I`). Book and Part ordinals are Roman,
   as the sources print them.
3. **The author**, then **`| Veritas`** only if the finished title stays inside
   90 characters. The suffix is dropped whole; a title is never shortened.

Rules that keep it honest:

- **No truncation anywhere.** A heading is either used complete or dropped
  complete. A stored heading longer than 80 characters (Irenaeus prints
  paragraph-length chapter titles) or a title that would exceed 120 characters
  falls back to the locator. No ellipsis is ever inserted.
- **Book/chapter openings are not given a heading.** Their first paragraph is
  the title block (`FIRST PART (FP: QQ 1-119)`), which the locator already
  names; the title is `Part I — Summa Theologica — Thomas Aquinas | Veritas`.
- **Flat, chunked works are `Part N`**, never `Chapter N`: `City of God` and
  `Confessions` store chunk ordinals, not chapters, and the title says only what
  the row is.

## 3. The description pattern

```
[<heading> — ]<locator> of <work> by <author> (<era>, <dates>)[. Full text with its translator and source edition.]
```

One sentence about the page, built from the work, author, era, dates and the
row's position. **It never summarises the argument and never quotes the body.**
The closing provenance clause is dropped whole if the sentence would exceed 165
characters, and the heading is dropped whole before that, so a description is
never cut mid-word either.

## 4. After (rendered from this tree, `next dev -p 3912`)

| Page | `<title>` | `<meta name="description">` | JSON-LD `name` = `headline` |
| --- | --- | --- | --- |
| Summa I Q. 2 Art. 3 | `Whether God exists? — Summa Theologica, Part I, Q. 2, Art. 3 — Thomas Aquinas \| Veritas` | `"Whether God exists?" — Article 3 of Question 2, Part I of Summa Theologica by Thomas Aquinas (Medieval, 1225-1274 AD).` | same as `<title>`; `url` now `/1/2/3`; `alternativeHeadline` = `Whether God exists?` |
| Summa I Q. 2 | `The Existence of God (Three Articles) — Summa Theologica, Part I, Q. 2 — Thomas Aquinas` | `"The Existence of God (Three Articles)" — Question 2 of Part I of Summa Theologica by Thomas Aquinas (Medieval, 1225-1274 AD).` | same as `<title>` |
| Irenaeus I.1 | `Chapter 1 — Against Heresies, Book I — Irenaeus of Lyons \| Veritas` | `Chapter 1 of Book I of Against Heresies by Irenaeus of Lyons (Early Church, c. 130-202 AD). Full text with its translator and source edition.` | same as `<title>`; `alternativeHeadline` keeps the printed heading |
| Newman VII.1 | `The Lapse of Time — Parochial and Plain Sermons, Vol. VII, Book I, Chapter 1 — John Henry Newman` | `"The Lapse of Time" — Chapter 1 of Book I of Parochial and Plain Sermons, Vol. VII by John Henry Newman (Modern, 1801-1890 AD).` | same as `<title>` |
| Anselm I.1 | `Chapter 1 — Cur Deus Homo, Book I — Anselm of Canterbury \| Veritas` | `Chapter 1 of Book I of Cur Deus Homo by Anselm of Canterbury (Medieval, 1033-1109 AD). Full text with its translator and source edition.` | same as `<title>` |

Work index: `Summa Theologica — Thomas Aquinas | Veritas`, described as
`5 parts, 613 questions and 3,120 articles` (the 613 is the real question count).

Breadcrumbs now name the real hierarchy and every crumb is a clickable URL:
`Home → Library → Thomas Aquinas → Summa Theologica → Part I → Question 2 →
Whether God exists?`. The visible `<nav>` and the `BreadcrumbList` are built
from the same list, so they cannot drift. Chaptered works keep their existing
trail (`… → Against Heresies → chapter heading`). The schema type is unchanged
(`Chapter`); no `datePublished` is claimed.

## 5. Where a good title is impossible, and what is used

| Work / shape | Why | Fallback |
| --- | --- | --- |
| Anselm (`Chapter I` only) | the edition prints no chapter title | `Chapter 1 — Cur Deus Homo, Book I` |
| Chrysostom (`Homily I`, then `Preface.` / `John i. 1`) | the printed heading is a bare ordinal; the next paragraph is a rubric, not a title | `Homily 1 — Homilies on John, Book I` (work vocabulary kept) |
| Irenaeus, On the Trinity, most NPNF chapters | printed heading is a paragraph (80–200 chars) | locator title; the full printed heading stays in `<h1>`, the description subject and `alternativeHeadline` |
| City of God, Confessions, On Christian Doctrine, On the Incarnation | flat chunked works; `book_number` is a chunk, not a book, and the first paragraph is prose cut mid-line | `Part N — <work> — <author>` |
| Sinners in the Hands of an Angry God | the two rows are `Sermon` / `Application`, not numbered chapters | the work's own words as the locator |

No work is left with a generic label: every title names the work and the author,
and every title is unique.

## 6. Deliberately left alone

- **`lib/seo/**`** — owned by the concurrent sitemap pass (it landed its commit
  `3c7703d` while this pass was in progress). No edit was made to
  `lib/seo/library.ts`. The new helpers live in `lib/historical/metadata.ts`,
  and the section node still comes from `sectionJsonLd`; this pass adds the
  improved `name`/`headline` and the printed `alternativeHeadline` on top, so
  the article/question/part/book chain cannot drift from the sitemap's.
  `workJsonLd` still names the `Book` by its own title (correct for a `Book`);
  only the section nodes changed.
- **`app/scholar/historical-texts/[author]/page.tsx`** — off-limits. Its title
  is still `<author> — Historical Theology` with no site suffix; its description
  already names the author, work count and section count honestly. If a
  consistent `| Veritas` on author pages is wanted, it is one line, and it is
  not in this pass's ownership.
- The plain `/scholar/historical-texts` index is outside the allowed paths.
- The reader's `<h1>`, body, typography and navigation are unchanged.
- No database write; `cached_translations` was never read or touched.

## 7. Verification

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **245 files / 3,620 tests** (baseline re-measured before
  this pass, including the sitemap pass's tests: 244 / 3,591; +1 file, +29
  tests in `tests/historical/metadata.test.ts`).
- `npx next build`: succeeds; the two section routes are dynamic (`ƒ`), as
  before.
- The new tests simulate every Summa position (5 parts × 190 questions × 18
  articles) and every Irenaeus book/chapter: **all titles distinct**, none ends
  in an ellipsis, a space or a hyphen, and every title matches `\w( | Veritas)?$`.
- A crawl of the **deployed** production build (commit `34d7a78`, Vercel
  deployment `dpl_4jgfKQ4H8LanNP1Q8dAYzB3VvvKo`, state `READY`) sampled **116
  section pages across 39 work indexes** (first, middle and last section of
  each): **0 duplicate titles, 0 malformed titles**, longest title 120
  characters, median 67; 31 carried the site suffix and 85 dropped it whole.
  Longest description 161 characters.
- The same eight URLs were re-fetched from `https://www.veritasapp.au` after the
  deployment and the new `<title>`, description and parsed JSON-LD are the ones
  printed in §4. The author page (`Irenaeus of Lyons — Historical Theology`) is
  unchanged, as recorded in §6.
- Rendered breadcrumbs and JSON-LD `BreadcrumbList` were parsed from the HTML
  for an article, a question, a part opening and a chapter: identical trails,
  and every `item` is a URL the page links.

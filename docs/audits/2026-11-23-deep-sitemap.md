# Deep sitemap and JSON-LD: the Summa's 3,738 printed units

Date: 2026-11-23. Project `quxkresmbyfgfzaemadj` (`veritas`), production
`https://www.veritasapp.au`. HEAD before the work: `e28eee3`.

The deep-structure pass (`docs/audits/2026-11-23-deep-structure.md`) re-sliced
the Summa Theologica into 5 parts, 613 questions and 3,120 articles (3,738 rows)
and handed over the sitemap and structured data, which still knew only
`(book, chapter)`.

## 1. What was served before

`https://www.veritasapp.au/sitemap.xml` on 2026-11-23T01:23Z:

| Measurement | Value |
| --- | ---: |
| `<loc>` entries | **18,900** |
| `summa-theologica` URLs | **1** (the work index) |
| three-level `/summa-theologica/<part>/<question>/<article>` URLs | **0** |

The 18,900 confirms the deep-structure note's "18,900 before this change" by
measurement, not inference.

## 2. Decision: all 3,738 printed units, in the existing single sitemap

The articles are legitimate, unique, crawlable pages, and so are their parents.
The rows are not importer chunks: each is a printed unit of the source. They are
therefore advertised at every level — 5 part openings (`/book/0`), 613 questions
(`/book/chapter`), 3,120 articles (`/book/chapter/article`).

The flat works stay out, as before. Their "sections" are chunk boundaries the
importer chose, not units the source prints, so the work pages and the reader's
previous/next links remain their discovery path. This is the same distinction
the reader already draws with `hasArticles`.

A sitemap index is not warranted yet. 18,900 + 3,738 = **22,638** `<loc>`, 45%
of Google's 50,000-URL ceiling, and the generated XML is ~3.0 MB against a 50 MB
limit. `app/sitemap.ts` already documents the decision to stay a single
document; splitting would add a second route and a shard manifest for no
headroom problem.

## 3. Implementation

- `lib/seo/sitemap-sources.ts` — `librarySectionRoutes()` reads
  `historical_texts` with the reader's own predicates (`import_key` not null;
  `prose_length` null or positive) and paged reads, then hands the rows to the
  pure `librarySectionRoutesForRows()`. A work qualifies only when it has a
  `section_number > 0` row, so only the Summa contributes today. Every row's
  path comes from the shared `sectionPath()`, the same helper the page uses for
  its canonical; section 0 stays two-level, an article adds the third ordinal.
- `app/sitemap.ts` — adds those routes after the work/author routes and records
  the new count in its header comment.
- `lib/seo/library.ts` — `sectionJsonLd` now takes the optional `sectionNumber`.
  An article is a `Chapter` at its own URL whose `isPartOf` chain is
  Question → Part → Book, naming the question page (`/book/chapter`) and part
  opening (`/book/0`). The two-level shape is unchanged.
- `components/library/historical-section-view.tsx` — passes
  `detail.sectionNumber` to `sectionJsonLd` (one line; the JSON-LD entry lives
  in the shared reader, not in the off-limits route tree).

The visible breadcrumb was already correct and was not changed
(Home / Library / author / work / Question N / article heading), and the
`BreadcrumbList` is built from the same items the page renders, so the list and
the visible trail name the same six items.

## 4. Verification

Local (`next dev -p 3911`, 2026-11-23):

| Check | Result |
| --- | --- |
| `/sitemap.xml` `<loc>` | **22,638** (18,900 + 3,738) |
| three-level Summa URLs | 3,120 |
| two-level Summa URLs | 618 (613 questions + 5 part openings) |
| duplicate `<loc>` | 0 |
| `xmllint --noout` | well-formed |
| article canonical | `…/summa-theologica/1/2/3` (self) |
| work canonical | `…/summa-theologica` (self) |
| article JSON-LD parse | Question 2 (`/1/2`) → Part 1 (`/1/0`) → Book |
| JSON-LD breadcrumb vs visible | six items, same names and URLs |

Deployed (commit `3c7703d`, production `www.veritasapp.au`, 2026-11-23T01:28Z):

| Check | Result |
| --- | --- |
| sitemap HTTP / `x-vercel-cache` | 200, MISS, 2,991,549 bytes |
| `<loc>` | **22,638**, no duplicates, `xmllint` clean |
| three-level Summa URLs | 3,120 |
| two-level Summa URLs | 618 |
| Summa URLs total | 3,739 (3,738 units + the work index) |
| `/1/2/3` and `/5/101/1` in sitemap | present |
| deep pages fetched (`1/2/3`, `5/101/1`, `3/45`) | 200, canonical self-referential |
| work index canonical | self-referential |
| `/1/2/3` JSON-LD | parses; Question 2 → Part 1 → Book |
| `BreadcrumbList` names | Home, Library, Thomas Aquinas, Summa Theologica, Question 2, Whether God exists? (matches the visible trail) |

`npx tsc --noEmit` clean; `npx vitest run` → **244 files / 3,591 tests** passing
(baseline 3,586; the 5 new are two JSON-LD and three sitemap derivation tests).

No database write and no source row was touched. `cached_translations` remained
31,354 rows; its prose digest `13206ce8…` was not recomputed because nothing
read or wrote that table.

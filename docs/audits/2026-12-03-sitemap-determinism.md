# The sitemap count was not drifting: one swallowed error, 2026-12-03

Three measurements of `/sitemap.xml` inside two days gave 29,155 (`AGENTS.md`,
2026-11-26), 29,148 (`a2209cc`, 2026-12-02) and 29,156 (`1e8028f`,
2026-12-02) on trees whose sitemap sources did not change. The short answer is
that the sitemap was **not** truncating and the corpus was **not** drifting:
29,148 was a render made without Next's data cache, where one source threw and
`app/sitemap.ts` swallowed the throw and dropped exactly eight URLs. 29,156 is
the complete document; production and a fresh local build are byte-identical.
The swallow was still a real defect — a transient read failure would publish a
sitemap silently missing 10,278 URLs — and is fixed here.

## 1. The three numbers, reproduced

Every row below is the same tree (`78b15f7`) and the same live project
(`quxkresmbyfgfzaemadj`). "Bare tsx" imports `app/sitemap.ts` and serialises it
with Next's own `resolveSitemap`, so it renders the real function but outside a
build; "route" is `next start` on a production build, fetched over HTTP.

| # | harness | renders | `<loc>` | bytes | md5 | identical |
| --- | --- | ---: | ---: | ---: | --- | --- |
| 1 | bare tsx, before the fix | 5 | **29,148** | 4,844,090 | `fabf998f…` | yes, 5/5 |
| 2 | local `next build` + `next start`, before the fix | 6 | **29,156** | 4,845,152 | `9c5309d9…` | yes, 6/6 |
| 3 | production `https://www.veritasapp.au/sitemap.xml` | 1 | **29,156** | 4,845,152 | `9c5309d9…` | body `cmp`-equal to row 2 |
| 4 | bare tsx, after the fix | 5 | **29,156** | 4,845,152 | `9c5309d9…` | yes, 5/5 |
| 5 | local `next build` + `next start`, after the fix | 5 | **29,156** | 4,845,152 | `9c5309d9…` | yes, 5/5 |

The spread is zero within each harness. The 8-URL gap is entirely harness
selection: row 1 is the only row rendered without a Next request context, and
it consistently loses the same eight URLs. Row 2 was built before any change in
this pass and row 3 is the deployed artifact; they are identical to the byte, so
the 29,156 that `1e8028f` reported was correct and the sitemap has never served
a short document in production.

$4{,}845{,}152 - 4{,}844{,}090 = 1{,}062$ bytes for eight URLs, $132.75$ bytes
each, the size of one `<url><loc/><changefreq/><priority/></url>` block.

## 2. The mechanism

- `app/sitemap.ts:76` (at `78b15f7`) read

  ```ts
  ...(await lexiconFrequencyRoutes().catch(() => [])).map(toEntry),
  ```

- `lib/seo/lexicon-index.ts:271-274` wraps the frequency read in
  `unstable_cache`, and `:284` returns `cachedIndex(limit)`.
- Next's `unstable_cache` requires the incremental cache and throws
  `Invariant: incrementalCache missing in unstable_cache …`
  (`node_modules/next/src/server/web/spec-extension/unstable-cache.ts:115`)
  when it is called outside a request or build.

So a bare-`tsx` render got `[]` from `lexiconFrequencyRoutes`, the `.catch`
made that look like a successful empty source, and the sitemap was eight URLs
short — exactly the "swallowed error that returns a partial list" shape. The
error is a *context* invariant, not a read failure: the same capped reads answer
it, which is why the route always had the eight URLs.

The same swallow existed on every corpus read:
`libraryCorpusRoutes` returned `[]` on a PostgREST error (121 work/author URLs),
`librarySectionRoutes` returned `[]` (all 10,278 section URLs),
`lexiconRoutes` skipped a failed table in a `catch` (5,599 Greek or 8,723 Hebrew
entry URLs) and `lexiconBrowsePaths` skipped a language whose ids failed (19
Hebrew or 20 Greek window URLs). Each logged a `console.warn` and each would
have published a valid-looking, silently short sitemap at build time.

## 3. Diff evidence

The two documents differ by exactly the frequency family, not by a section, a
work, an author or a lexicon entry:

```
build-only (in the real route, absent from the bare-tsx render): 8
  + https://www.veritasapp.au/lexicon/frequency
  + https://www.veritasapp.au/lexicon/frequency/aramaic
  + https://www.veritasapp.au/lexicon/frequency/aramaic/2
  + https://www.veritasapp.au/lexicon/frequency/greek
  + https://www.veritasapp.au/lexicon/frequency/greek/2
  + https://www.veritasapp.au/lexicon/frequency/hebrew
  + https://www.veritasapp.au/lexicon/frequency/hebrew/2
  + https://www.veritasapp.au/lexicon/frequency/latin
probe-only (in the bare-tsx render, absent from the real route): 0
```

Eight routes is the whole family: the hub, two pages each for Hebrew, Greek and
Aramaic at 250 links a page (500 rows each, capped from 8,632 / 5,391 / 639
rows with a positive frequency) and one for the 40 curated Latin headwords.

## 4. Corpus drift: ruled out

Read from the live project on 2026-12-03:

| measure | value |
| --- | ---: |
| `historical_texts` rows | 10,440 |
| readable rows (`import_key` set, `prose_length` null or > 0) | 10,440 |
| distinct `(author, work_title)` | 79 |
| distinct `author` | 42 |
| `max(updated_at)` | 2026-11-25 04:02:55.652418+00 |
| `min(updated_at)` | 2026-10-26 21:47:07.456302+00 |
| `hebrew_words` / `greek_words` | 8,723 / 5,599 |
| `aramaic_words` with `frequency > 0` | 639 |

Nothing has been written since 2026-11-25, and the deployed body is byte-equal
to a fresh build, so no other process changed the corpus mid-day. The
historical imports did not move anything on 2026-12-02.

## 5. Pagination: complete, not truncated

Instrumented by wrapping `fetch` around one render and counting the rows each
read received (four reads total in that probe: works, sections, and each once
more through the composed sitemap):

| table | requests | rows received | largest page |
| --- | ---: | ---: | ---: |
| `historical_texts` | 44 | 41,760 | 1,000 |
| `hebrew_words` | 27 | 26,169 | 1,000 |
| `greek_words` | 18 | 16,797 | 1,000 |

Per reader that is 10,440 rows of `historical_texts` over 11 requests
(10 × 1,000 + 440), 8,723 Hebrew rows over 9 and 5,599 Greek over 6. Every page
is requested, the last short page terminates the loop, and each response caps at
1,000 rows — so `PAGE_SIZE = 1000` at `lib/seo/sitemap-sources.ts:460` matches
PostgREST's cap and the reads are complete. There was no `limit`, no
`updated_at` filter and no build-time TTL on any source.

## 6. Why 29,155 became 29,156

The one URL added since the 2026-11-26 measurement is `/docs/ask-modes`:
`9b6ea25` (2026-11-30) added an `ask-modes` entry to `DOCS_PAGES`
(`lib/seo.ts:55`), and `DOC_PATHS` is built from `DOCS_SLUGS =
Object.keys(DOCS_PAGES)` (`lib/seo.ts:157`). No sitemap source file was touched,
so nothing re-derived the total.

The terms in `AGENTS.md` (`14,407 lexicon + 4,349 other + 121 + 10,278`) sum to
the right total for that day but sort two URLs into the wrong column: the
lexicon term counted five hubs where `LEXICON_BROWSE_ORDER` emits three, and the
two analysis documents are `STATIC_ROUTES`. Their sum, 18,756, is the same as
the live pair (14,405 + 4,351). The 2026-11-26 total was therefore correct and
one URL has been added since.

## 7. The derived total

Measured from the lists a build actually composes:

| term | count | source |
| --- | ---: | --- |
| lexicon entry pages | 14,362 | `lexiconRoutes()`: 8,723 Hebrew + 5,599 Greek + 40 curated Latin |
| lexicon browse hubs and windows | 43 | `lexiconBrowseRoutes()`: 3 hubs, 19 Hebrew + 20 Greek + 1 Latin window |
| static routes | 30 | `STATIC_ROUTES`, including the two analysis documents |
| `/docs` guides | 18 | `DOC_PATHS` (20 slugs minus 2 `noindex`) |
| course homes and lessons | 3,100 | `educationRoutes()` |
| `/lexicon/frequency` pages | 8 | `lexiconFrequencyRoutes()` |
| chapter pages | 1,189 | `chapterRoutes()` |
| library index and era shelves | 7 | `LIBRARY_ROUTES` |
| works and authors | 121 | `libraryCorpusRoutes()`: 79 works + 42 authors |
| printed sections | 10,278 | `librarySectionRoutes()` over all 10,440 readable rows |
| **total** | **29,156** | |

$14{,}405 + 4{,}352 + 121 + 10{,}278 = 29{,}156$, where 4,352 is the six
"other surface" terms. The section term is `librarySectionRoutesForRows` over
the full readable row set; it is not a sample and not capped.

## 8. What changed

- `lib/seo/lexicon-index.ts` — `loadLexiconIndex` catches only the
  `incrementalCache missing` invariant and falls back to the uncached
  `readIndex(limit)`; every other error propagates. A render without a data
  cache now computes the same list instead of losing the frequency family.
- `app/sitemap.ts` — the `.catch(() => [])` around `lexiconFrequencyRoutes` is
  gone, and the comment says why a source failure must surface.
- `lib/seo/sitemap-sources.ts` — `readFailure()` replaces every
  `console.warn(...); return []` on a PostgREST error in
  `libraryCorpusRoutes`, `librarySectionRoutes` and `lexiconTableIds`. A
  complete document or no regeneration; a static route keeps serving its last
  complete copy when a regeneration throws.
- `lib/seo/lexicon-ranges.ts` — `lexiconBrowsePaths` throws when a language's
  id read fails instead of skipping that language's windows. The page-facing
  `loadLexiconBrowseSummary` keeps its softer "omit the language" behaviour.
- Kept deliberately: a missing Supabase configuration still returns `[]` with
  its warning in all five readers. That is a development mode, not a read
  failure, but a production build with no credentials would still publish a
  short sitemap; that is the one remaining silent path and it is recorded here
  rather than changed.

No output changed: the post-fix build is byte-identical to production.

## 9. Tests added

`tests/seo/sitemap-sources-reads.test.ts` (6) drives the readers against a fake
client: page two is requested after a full page and the last short page stops
the loop; a 1,000-row table yields 1,002 routes only because page two is read;
a failure on page two or on page one rejects with the source named; and a
missing configuration still resolves to `[]`.

`tests/seo/lexicon-index-cache-fallback.test.ts` (2) mocks `unstable_cache` as
throwing the invariant: the groups are computed uncached (Hebrew, Greek, Aramaic
and Latin all present), and a real read error still propagates.

## 10. Gates

- `npx tsc --noEmit` — clean.
- `npx vitest run` — see the commit message for the count; the baseline was
  4,414 in 289 files and this pass adds 8 tests in 2 files.
- `npm run lint` — 61 errors in 257 files, unchanged, none in a changed file.
- `npx vitest run tests/seo/` — the baseline was 130; this pass adds 8.
- Production re-measured 2026-12-03: 29,156 `<loc>`, 4,845,152 bytes. It will
  only move once this commit is deployed, and the body will not move, because
  the fix changes no successful output.

# Open tasks

This is the scannable backlog: every row is a thing that is still open, and a
row is deleted when it closes, so nothing here is historical. `docs/REMAINING_TASKS.md`
is the narrative record (numbered themes and dated closures written into prose);
`docs/audits/` holds the evidence each item below cites. Dates in this file mean
"measured on that day", not "written on that day".

Verified 2026-11-28 against the source at `0d9b0ca`, the live project
`quxkresmbyfgfzaemadj`, and git history. Every item closed since the list was
rewritten is in the last section instead of this one, so nothing here is stale.

## Blocked (not closeable by effort)

| Item | Reason | Evidence |
| --- | --- | --- |
| *Summa Contra Gentiles* is flat: 88 rows, 88 book numbers, no chapters, and 29 of the 88 read from inside the translator's notes | CCEL lists only Rickaby's abridged *Of God and His Creatures*; there is no unabridged English Dominican text to slice. A display truncation would drop source text | `docs/audits/2026-11-23-deep-structure-all-works.md`; `docs/audits/2026-11-23-autonomous-14h.md` §F.5; live count 2026-11-25 |
| Scot's *Discoverie* (71.0 % dictionary coverage), Glanvill's *Saducismus* (69.4 %), Perkins' *Damned Art* (61.4 %) | The OCR cannot be read at heading lines: 0 of 16 book headings recoverable in Scot, 31 distinct section numbers in Glanvill, 8 well-formed `CHAP` lines in Perkins. A page-by-page transcription, not a regex, is required | `docs/audits/2026-11-25-early-modern-demonology.md` §10 |
| Weyer, Delrio, Bodin, Remy, Suárez, Bellarmine, Lombard, Bonaventure, Scotus, Albert, Aquinas *De Malo* | Latin is public domain, but the usable English is in copyright (Shea 1991, Maxwell-Stuart 2006, Scott 1995, Oesterle 1995, Regan 2003, …) | `docs/audits/2026-11-25-early-modern-demonology.md` §11 |
| Modern Roman rites: 1999 *De Exorcismis*, 1952 *Collectio Rituum* (Weller), Zimmerman's 1959 *Dialogues* | All in copyright. Zimmerman's OCR is the most legible *Dialogues* on the Archive and is deliberately unused | `docs/research/2026-11-24-angelology-demonology-exorcism.md`; `docs/audits/2026-11-25-gregory-dialogues.md` §1.3 |
| Hooker *Laws*, Luther *Bondage of the Will* and *Large Catechism*, Bernard *Sermons on Song of Songs* | No fetched transcription prints the unit boundaries: chapter numbers appear only in a summary table or as running heads, and the sermons and catechism parts are unnumbered. Importing would require inventing coordinates | `docs/audits/2026-11-23-library-breadth-3.md` §B.3 |
| Chrysostom *Homilies on Matthew*, Watson *Body of Divinity* and *Beatitudes* | Every available transcription lacks a heading the sequence can be built from: the CCEL volume omits homily LVIII, and Watson prints 0 `CHAPTER`/`Quest.` headings. Same refusal to invent divisions | `docs/audits/2026-11-23-library-integrity.md` §J |

## Operator actions (you, in a dashboard)

| Action | Where | Status |
| --- | --- | --- |
| Set `INDEXNOW_KEY` (any 32-hex string), then run `npx tsx scripts/indexnow-submit.ts --limit=500` once and then unbounded | Vercel project environment (production) | Unset: no key in the project env list and `/{test-key}.txt` answers 404 (2026-11-25). Optional; moves Bing/Yandex, not Google |
| Request indexing for `/read` and `/scholar`; resubmit `sitemap.xml` | Google Search Console | Pending. Both pages answer 200 and both are in the live sitemap, which measured **29,155** unique `<loc>` on 2026-11-26, none with a query |
| `alter default privileges for role supabase_admin in schema public …` (tables, sequences, functions) | Superuser psql connection | Not applied. `postgres` is not a member of `supabase_admin`; the migration raises a notice instead |
| `revoke insert, update, delete, truncate, references, trigger, maintain on public.spatial_ref_sys from anon, authenticated` | Superuser psql connection | Not applied. All seven privileges still granted to both roles (verified 2026-11-25) |
| Optionally identify the one robots-blocked URL | Google Search Console | Expected answer is `/settings`; no action follows |

## Engineering

- **A chapter read no longer repeats, but cross-turn packet reuse is unbuilt.**
  `buildStudyPacket` now reads the memoised helloao chapter document through
  `getChapter`, so two turns about John 1 make one upstream request (2026-11-28:
  the second is 0). Reusing the chapter half of the previous packet would also
  skip the per-turn lexicon and cross-reference reads, but it needs an
  invalidation rule for a changed translation or edited text; measured, not built.
- **Geography map, one item.** `NEXT_PUBLIC_MAP_BASEMAP=tiles` without a
  `key=` still requests CARTO's watermark endpoint; the helper documents that
  rather than refusing it.
- **Other per-call Supabase client helpers remain, all off the chat hot path.**
  `lib/seo/lexicon-index.ts:118`, `lib/seo/lexicon-related.ts:85`,
  `lib/seo/lexicon-ranges.ts:346`, `lib/seo/sitemap-sources.ts:460` and the three
  `createClient` calls in `lib/agents/*.ts` each still build their own client;
  they run on a sitemap build or ISR pass, a lexicon page or one agent call,
  never inside `buildStudyPacket`. Low priority, recorded not fixed.

## Recently closed (for orientation)

- `3d50e00` (2026-11-30) — closed the empty Events layer: `scripts/import-biblical-events.ts` seeds 60 curated events (idempotent on `event_name`), 50 linked to 22 places with the place's own point copied verbatim, all nine UI periods populated (4/10/5/5/7/4/5/3/17), 0 NULL points and 0 outside the five regional boxes; the route now parses PostgREST's `"(lng,lat)"` string through `lib/geo/point.ts` (it previously read `.y`/`.x` from a string and emitted `[null,null]`), and `tests/lib/geo-point.test.ts` pins Jericho at `[31.8707,35.4437]`. The 22 older events had never been inserted because the importer stopped after the 44th place on 2025-11-05.
- `2fcd28a` (2026-11-29) — closed the `catalogue-guard` flake structurally rather than by raising the timeout: the `t()` walk's cheap filter is now `/\bt\s*\(/` (30 files parsed, not 397; walk ~1.4 s → ~0.3 s) and runs in `beforeAll`; `keys.size > 300` and `merged.size > 500` are gone, replaced by per-file assertions (every discovered catalogue file parsed to ≥1 key and every key survives the merge) and a file-count cross-check against Node's recursive `readdir` that fails when the hand-written walk loses a directory. Under the documented CPU-load loop the file passed 9/10 before and 10/10 after; the short-key-set mode was not reproduced here, so that half stands on the structural argument.
- `51e3206` (2026-11-29) — `tests/bible/textus-receptus.test.ts` skips with a message naming `npx tsx scripts/extract-textus-receptus.ts --check` when the gitignored ~30 MB TAGNT corpus is absent, instead of throwing at import and leaving a dead file: a corpus-less local run reports `1 skipped (1)` / `7 skipped (7)`. The parse moved from collection into `beforeAll` because `describe.skipIf` still runs the callback, and CI now asserts both files are present after restore (even on a cache hit) so the skip cannot become a fake green. `--check` passed (16 verses, 206 tokens).
- `32a4fcd` (2026-11-29) — `study-context` reuses one lazily created Supabase client across `searchLexicon`, `lookupNamedTerms`, `loadCrossReferences` and `loadChapterCrossReferences` instead of constructing one per call, keeping this module's `SUPABASE_URL`-before-`NEXT_PUBLIC_SUPABASE_URL` precedence and the `null` early returns. Counted with a `createClient` wrapper on `buildStudyPacket('John 1', 'KJV')`: 4 constructions before (2 from this module) → 3 after (1 from this module), REST fetches identical at 3, packet still 5,709 chars, probe exits 0.
- `c62e44b` (2026-11-28) — `bible-data-service` shares one lazily created Supabase client instead of building four per-call clients (two per `getCrossReferences` call, which the commentary, exegesis, sermon and `/api/research/crossrefs` callers make — **not** the study packet, which reads `cross_references` itself); the constructor's five-minute cache-cleanup interval is now `unref()`'d, which the async_hooks trace showed was the handle that actually held the loop (the Supabase auth tickers already unref themselves). A `buildStudyPacket('John 1', 'KJV')` probe printed 5,709 chars then hung to `timeout 60` at HEAD (exit 124) and now exits 0 in ~1.5 s.
- `9c7bbe9` (2026-11-28) — a chapter read goes through the memoised helloao document: two packets for one chapter now make 1 then 0 upstream requests, and the passage is byte-identical to the verse-by-verse path (12/12 pairs, 0 diffs). It also fixed five editions (DRA, CUVT, CUVS, LSG, RV1909) that could not produce a chapter passage at all — and with `bible-api.com` refusing connections on 2026-11-28, all seven still render John 1, so it is a resilience fix as much as a speed one.
- `cc66668` (2026-11-28) — bounded the chapter packet with one shared deadline: `PACKET_BUDGET_MS` (12 s) shortens the sequential stages without lowering any stage's own ceiling, and an expired stage returns what it gathered with `chapterNote` naming what did not arrive. Alone, the probe chapters read in 0.6–6.4 s, so the 386 s reading was contention.
- `5e97818` (2026-11-28) — a `text_pattern_ops` index on `cross_references.source_reference` makes the chapter lookup's `like 'John 1:%'` a range scan, not an index sweep of 341,012 rows: 61.7 ms / 28,463 buffers → 4.6 ms / 27. A range predicate cannot substitute — `en_US.UTF-8` ignores punctuation, so `'John 1:'…'John 1;'` matches 0.
- `ad91216` (2026-11-28) — imported the OpenBible.info cross-reference dataset (CC BY 4.0; 344,799 raw rows, 340,613 stored as `source = 'openbible'`, all still unverified) and retired the dead `api.openbible.info` call; the curated block is now a last resort. The table moved 478 → 341,012 rows, and `scripts/import-openbible-crossrefs.ts` re-runs idempotently.
- `1f33210` (2026-11-28) — the cross-reference lookup makes **one** `api.openbible.info` request instead of two (the duplicate 20-row fetch is gone, the curated block is a fallback); it also stops `john 1:1` matching `john 1:14`/`1 john 1:1`, maps four `contextual` rows onto the schema's `thematic`, and corrects Ephesians 1:4-5 to "foundation of the world".
- `6d47b7c` (2026-11-28) — bounded AI cross-reference requests and no fabricated salvage: the prompt asks for at most 20 proposals (measured ~950–990 completion tokens, `finish_reason: stop`), and a truncated or malformed reply stores no rows and invents no `thematic`/`moderate` metadata; the save report now counts the proposals it lost.
- `c7c3c37` (2026-11-28) — `/api/research` no longer loses a cross-reference batch to duplicate constrained keys. The save path collapses `(source_reference, target_reference, connection_type)` duplicates before batching (strongest by `orderCrossReferences`), and the outcome now distinguishes saved / deduplicated (with the count) / failed-or-partial (with the error) instead of logging `Saved N` after a rejected statement.
- `0d9b0ca`, `2a77c39` (2026-11-27) — the Ask chat stopped narrating its own machinery: a text-facing absence rule replaced "say it is not in the supplied sources", ambiguous follow-ups get one clarifying question **plus** a full answer in the same turn, the question's kind is classified silently and shapes the opening, and next directions come from a closed packet-derived list (`packetDirections`).
- `eb0d20b` (2026-11-27) — fixed the blank geography map. CARTO had stopped serving anonymous raster tiles: every tile URL returned `HTTP 200` with a 2 KB watermark PNG (`etag: "wm-…"`), so Leaflet drew 21 valid blank images with no error. The basemap is now drawn from committed Natural Earth public-domain GeoJSON (114 KB raw / 34 KB gzipped, physical geography only — no modern borders), rebuilt by `scripts/build-holy-land-basemap.ts`; tiles remain available via `NEXT_PUBLIC_MAP_TILE_URL`.
- `a68b9ec` (2026-11-26) — closed Debt item 1: the **36** `/search?category=…&tab=…` anchors (the backlog said 33) in 22 `app/` files and the Explore/Create items in `components/navigation.tsx` are GET forms and buttons now, not anchors. `/search` stays one indexable page (`category`/`tab` select a view, canonical `/search`); no `/search/<category>` paths were manufactured. Sitemap unchanged at **29,155** unique `<loc>`, 0 with a query, locally and in production.
- `2f619e0` (2026-11-25) — retired `public.get_recommended_content`: dropped the `SECURITY DEFINER` RPC (no caller; `user_learning_patterns` 0 rows, a 118-row pool, a false "matches your interest" fallback) and kept the idea in `docs/research/2026-11-25-reader-recommendations-idea.md`. `lightning_search` and `enhanced_biblical_texts` survive and are not orphaned.
- `575c45d` (2026-11-25) — closed the residual query-string anchor tail: `/lexicon/analysis/aramaic` and `/lexicon/analysis/greek` are documents of their own (308 from `?language=…`, self-canonical, in the sitemap), the translation chooser and the chapter read-failure link are GET forms, and the `/create` tabs are buttons. Sitemap re-measured at **29,155** from a local production build, 0 with a query; production still 29,153 as deployed.
- `43d1f65` (2026-11-25) — closed the four indexation-debt items: the 641 Aramaic `?language=aramaic` entries now have the path `/lexicon/aramaic/H####` (308 from the query, canonical to the plain entry), `/words/*` 308s to `/lexicon`, the header emits four section anchors with sibling disclosures, and the duplicate `nuclear-performance-monitor.ts` is deleted. Sitemap re-measured at **29,153** `<loc>`, none duplicated, none with a query.
- `0416602` (2026-11-25) — closed both Engineering items: a playback mint that Storage definitively answered "no such object" now moves the row `present` → `missing` (410; 5xx/403/timeout stays 503), and the commentary pipeline now fails at load without `SUPABASE_SERVICE_ROLE_KEY` instead of falling back to anon.
- `5696b3e`, `fc25f67` (2026-11-24) — stopped emitting the 12,700 `/study?…` and `/word/read?…` links Google had discovered (680 query URLs remained, 641 of them the Aramaic hint, converted on 2026-11-25 above), and hardened privileges: the `public` default grants are removed, anon/authenticated writes are revoked, and new tables and functions need explicit grants.
- `f522634` (2026-11-23) — named translators where the edition prints one; City of God's 683 rows now all read `Rev. Marcus Dods, M.A.`, closing the old sentinel item.
- `9a6ae4f` (2026-11-24) — replaced the in-copyright 1944 *On the Incarnation* with NPNF2-04 (Robertson, 1892) as 57 printed sections, so it is no longer flat.
- `787fd9f` (2026-11-23) — deleted the 65 phantom Song of Songs cache rows that held 1 Corinthians Greek under coordinates the book does not print.
- `c021a3b` (2026-11-23) — completed City of God at 22 books and 683 rows by merging Dods Volume II.
- `a261a8f`, `07a590b`, `ac07242`, `47e084a`, `6dbf967` (2026-11-24/25) — eight historical-text imports: Gregory's *Dialogues*, the early-modern demonology set, the Apostolic Constitutions and Severus, four patristic volumes, and the Parker Dionysius.

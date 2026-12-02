<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Database migrations and live SQL

`POSTGRES_URL` in `.env.local` is **stale** — `psql` fails with `28P01`
(password authentication failed). Do not retry it or guess a password.

Use the Supabase MCP tool `execute_sql` (namespace `plugin-supabase-supabase`)
with `project_id: "quxkresmbyfgfzaemadj"` — project `veritas`, PostgreSQL 17.6,
connects as `postgres`. `list_tables`, `get_advisors` and `apply_migration` are
in the same namespace; prefer `apply_migration` over handing SQL to the user.

### Ledger parity (read this before trusting `supabase db push`)

The directory is not 1:1 with the ledger, and that is the documented state,
verified 2026-11-14:

- **112 migration files** in `supabase/migrations/`, **86 rows** in
  `supabase_migrations.schema_migrations` (re-measured 2026-11-26 with
  `list_migrations`; the phrase-search group's fifth file,
  `20261115200000_phrase_search_total_distinct_verses`, is ledgered as
  `version 20261115033720`; the newest is
  `20261125130000_retire_get_recommended_content`, ledgered as
  `version 20261125125643`).
- **Every ledger row has a file** (no orphans in that direction).
- **26 files have no ledger row.** They were applied out of band before the
  MCP/CLI workflow. Their durable objects were checked against the catalog:
  `veritas_audit_ro`, `hebrew_occurrence_morphemes`, `personal_lexicon_entries`,
  `api_rate_limits`, `voice_captures`, `consume_api_rate_limit`,
  `prune_performance_metrics`, `greek_occurrences.text_base`,
  the lexical cross-reference indexes, and the RLS policies on
  `biblical_texts`, `scholar_works`, `cached_translations`, `sermon_runs` and
  `hebrew_occurrence_morphemes` all exist. The one exception is
  `get_recommended_content`: its file
  `20261114010000_get_recommended_content_security_definer.sql` is still
  unledgered, and the function it named was intentionally dropped on
  2026-11-25 by the ledgered `20261125130000_retire_get_recommended_content.sql`,
  so that unledgered file now creates nothing durable.
- `apply_migration` stamps the **application time** as `version` and stores the
  filename in `name` (for example `version 20261114102523, name
  20261114100000_lexicon_reference_works`), so committed filenames never match
  those versions.
- The third file in order, `20250103000000_biblical_texts_and_thematic_engine.sql`,
  was committed as a single line of psql `ERROR:` output, not SQL. It was
  **deleted on 2026-11-14**; the thematic-engine objects it was named for exist
  and are created by the other migrations.

Consequences: keep every migration **idempotent** (`if not exists`,
`create or replace`, `on conflict`), re-run `list_migrations` immediately before
each `apply_migration`, and treat the schema plus the files as the source of
truth. A `db push` against the live project will still offer to replay the 26
unledgered files; do not accept that blindly.

### New tables: privileges are not inherited any more (2026-11-23)

`20261124120000_privilege_hardening.sql` removed the `public` default grants:
a new table, sequence or function is no longer created with `arwdDxtm`/`rwU`/`X`
for `anon` and `authenticated`. Access is granted by the migration that needs it.
Copy `docs/guides/MIGRATION_TEMPLATE.md`, which lays out the required shape —
`enable row level security`, explicit `revoke`/`grant`, a `select` policy, and a
`comment on table` naming the owner. Two facts the template exists to encode:

- **A function still starts callable by anon.** PostgreSQL's hard-wired default
  is `EXECUTE` to `PUBLIC`, and `ALTER DEFAULT PRIVILEGES ... REVOKE` merges with
  it instead of replacing it (measured 2026-11-23: a function created after the
  fix carried `{=X/postgres,...}`). End every function with
  `revoke all on function ... from public;` then grant explicitly — mandatory for
  `SECURITY DEFINER`.
- **`service_role` is the server role.** Imports and routes holding the service
  key write as `service_role` and need a grant, not a policy.

The `supabase_admin` grantor (PostGIS objects in `public`) still carries the old
defaults: `postgres` is not a member of that superuser role, so the migration's
guarded block only raises a notice for it. A superuser connection must run the
same four statements. See `docs/audits/2026-11-23-privilege-hardening.md`.

### Verification census (measured 2026-11-23, read-only)

`cached_translations` holds **31,289** rows. Grades are
`metadata.verification.ledger.grade`; a row with no `metadata.verification` is
"no report".

| Grade | Rows |
| --- | ---: |
| `verified` | 13,535 |
| `partially_verified` | 17,321 |
| `contradicted` | 317 |
| `unverified` | 64 |
| no report | 52 |
| **total** | **31,289** |

Coverage is **31,237 / 31,289 = 99.83%**. The 52 no-report rows are 25
references with no oracle rows (mostly verses beyond the chapter's verse count)
and 27 non-scripture `box:`/`text:` rows. The live verifier is **`aiv-22`**
(`lib/verification/index.ts`): 31,032 stored reports were written by `aiv-19`,
94 by `aiv-21`, 99 by `aiv-22`, 13 by older versions (`aiv-12`/`aiv-20`), and
52 have no report. `aiv-21` widened transliteration acceptance and did not
move the grade distribution; `aiv-22` splits an ellipsis in a word-study
headword into its named words (`מִן...עַד` is a range, not one surface) and was
paired with the evidenced form-index filings recorded below.

The row count fell from 31,354 on 2026-11-23 when the 65 phantom
`Song Of Songs` rows were deleted. They held 1 Corinthians Greek under
coordinates Song of Songs does not print (chapter 1 beyond v17, 3 beyond v11,
4 beyond v16, 6 beyond v13, 7 beyond v13), each carried
`metadata.unservable = true`, and each coordinate already has a served
1 Corinthians cache row. Evidence is in section B of
`docs/audits/2026-11-23-autonomous-14h.md`.

**Prose digest** = `6211a10f53f93de3cc6fd231202b26d998a8e5b0ee33ace2b7416e80b4766888`
over the 31,289 rows (`scripts/lib/cached-prose-digest.ts`). It moved on
2026-11-23 in three measured steps: `13206ce8…` → `e1da8f9e…` by exactly the two
authorised editorial rewrites (John 12:23, `δοξασθῆναι` → `δοξασθῇ`,
"passive infinitive" → "aorist passive subjunctive", token 11 is `V-APS-3S`;
Matthew 26:74, `καταθεματίζω` → the lemma `καταναθεματίζω` plus the printed
form `καταθεματίζειν`, dropping the `κατά` prefix claim, which is not a token
of the verse), then `e1da8f9e…` → `eadc3e4d…` when the 65 phantom Song of
Songs rows were deleted — a row-set change, not a change to surviving prose.
The third move, `eadc3e4d…` → `6211a10f…`, is the 2026-11-23 phase-G repair of
eleven rows whose `word_studies`/`insights` cited a form or lemma the verse
does not print: 1 Kings 2:22, 2 Chronicles 20:10, 2 John 1:12, Acts 20:5,
Acts 21:6, Acts 8:14, Deuteronomy 9:12, Jeremiah 18:12, Psalms 73:12,
Psalms 103:18 and Romans 13:12. Every replacement is a form in
`greek_occurrences`/`hebrew_occurrences`, and the row-by-row before/after
evidence is in `docs/audits/2026-11-23-autonomous-14h.md` section G. The
regrade wrote only `metadata.verification`; no other row's prose moved. Before
that it moved from
`ee3946c3…` in the 2026-11-22 contradiction-floor pass, which corrected nine
tokens the oracle attests — 2 Cor 11:25, Heb 9:19, Heb 9:21, Luke 7:29,
Matt 24:3, 2 Kings 20:8, Isa 58:9, Rev 2:3, Rom 1:21. Heb 9:21 moved prose but
stays `contradicted` on its quotation claim, so it is nine prose rows and eight
closures. The 14 new Hebrew `lexicon_form_filings` rows (18 rows closed; the
table holds 41, 22 Hebrew and 19 Greek) and every regrade moved no prose. The
earlier move from `300b663e…`
was `aiv-21`'s four transliteration tokens — 1 Kings 4:9 `chanah`→`chanan`,
2 Tim 1:18 `diakonēsen`→`diēkonēsen`, Dan 7:28 `ra'yonal`→`ra'yonay`,
Mark 6:22 `syananakeimenois`→`synanakeimenois`; those ids are in
`docs/audits/2026-11-22-transliteration-class.md` and the new nine are in
`docs/audits/2026-11-22-contradiction-floor.md`.

**The 2026-11-23 link audit moved one row and no prose.** Acts 21:6's first
token `ἀπησπασάμεθα` was re-pointed from G782 `ἀσπάζομαι` (to greet) to G645
`ἀποσπάω` (to draw away) — the lemma the printed form and the verse's sense
require — and the cached row was regraded through `scripts/aiv-12-regrade.ts`
(`contradicted` → `verified`, 12 of 12 claims matched). The regrade wrote
`metadata.verification` only: `prose_moved: []`, `metadata_moved` exactly that
row, and the prose digest is unchanged at `6211a10f…`. The audit checked all
142,096 Greek occurrences against TAGNT's dictionary form and found 2,860
grammar-number/dictionary-form divergences: 2,235 are pronoun forms under
TAGNT's family-head case numbers (`G3165`/`G1473`/`G4771`), 255 are compounds or
crases under one of their own components, 369 are inflectional or
principal-part numbers (`εἶναι` `G1511`, `ἐρέω` `G2046`, …) and one — Acts
21:6 — names a different lexeme; the 12 compound rows whose exact entry exists
(`G4315`, `G638`, `G1222`, `G3380`, `G1512`, `G5249`) are recorded, not
re-keyed. The Hebrew homograph filings (`H5493`/`H5637`, `H5381`/`H7686`) are
clean. Counts, classes and every rejected candidate are in
`docs/audits/2026-11-23-corpus-links-and-i18n.md` and the two artifact JSONs it
names.

**`aiv-21` transliteration fold.** `compareTransliterations` folds documented
scheme spellings only: Greek digraphs (`ph`/`th`/`ch`/`kh`/`rh`, `ng`/`gg`/`gk`,
`y`/`ou` for upsilon) and Hebrew/Aramaic spirantisation (`b`/`v`/`w`, `p`/`f`,
`k`/`kh`/`ch`, `q`/`k`, `ts`/`tz`/`s`, `sh`/`s`). At most **one** Hebrew lenient
operation is allowed per pair (one dagesh-forte doubling *or* one silent final
he), so `chanah`/`chanan` stays a `mismatch`. It never stems or uses edit
distance; a substituted vowel is `scheme-variant`, not `match`.

**Known remaining defects, recorded not fixed.** The 317 `contradicted` rows
all carry live (non-historical) sound annotations: 155 `quote-occurrence` rows
(161 annotations), 122 `lexical-lemma` rows (129) and 44 `lexical-form` rows
(48). A row can hold more than one class; every one of the 317 would still be
red if its residual text were cleaned, because the regrade carries the prior
annotation forward by design (section G.7 of the 14h audit measures this). Two
rows also carry weak `lexical-transliteration` notes (3 annotations). The 317
is the measured floor, not a target: each is a legitimate reading the verifier
should not credit. Acts 21:6 was the 318th and closed on 2026-11-23: its
printed `ἀπησπασάμεθα` was linked to G782 `ἀσπάζομαι` (to greet) rather than
G645 `ἀποσπάω` (to draw away); the occurrence was re-pointed to G645 (the
lemma TAGNT itself prints for the line) and the row regraded to `verified` with
no prose change. The row's other wrong form, `ἐνέβημεν`, had already been
corrected to the printed `ἀνέβημεν` (G305 `ἀναβαίνω`). The audit that closed it
also measured the 176 tokens whose TAGNT alternate number names a *derived*
lemma (ἐμός under ἐγώ, σεαυτοῦ under σύ, δούλη under δοῦλος, σωτήριον under
σωτηρία, the -αΰ- spellings under πρᾷος/πρᾳότης): those stay filed under the
family head as imported, because the head is the entry the reader glosses and
the prose cites, and changing them is a corpus-wide migration rather than a
correction of a misreading. G782/G645 is the one cross-family misfiling. The
2026-11-23 phase-G pass repaired ten of the eleven genuine model errors (1 Kings 2:22,
2 Chronicles 20:10, 2 John 1:12, Acts 20:5, Acts 8:14, Deuteronomy 9:12,
Jeremiah 18:12, Psalms 73:12, Psalms 103:18, Romans 13:12): six are now
`verified`, four `partially_verified`; the before/after forms and oracle rows
are in `docs/audits/2026-11-23-autonomous-14h.md` section G. No genuine
wrong-form model error remains.
The two flagged
editorial rewrites were closed on 2026-11-23 by the minimal corpus-evidenced
prose: John 12:23 now cites `δοξασθῇ` (token 11, `V-APS-3S`) and calls it an
aorist passive subjunctive, and Matthew 26:74 now cites the lemma
`καταναθεματίζω` plus the printed form `καταθεματίζειν`, with the `κατά` prefix
claim removed (`κατά` is not a token of the verse). Both are
`partially_verified`; the evidence, pre-edit text and the prose-digest move are
in `docs/audits/2026-11-23-autonomous-14h.md` section A. The
2026-11-22 disposition of all 372 pre-pass rows is in
`docs/audits/2026-11-22-contradiction-floor.md`: 42 closed (4 to `verified`, 38
to `partially_verified`) by 8 oracle-attested token repairs, 16 ellipsis frame
closures, and 14 new Hebrew `lexicon_form_filings` rows covering 18 closures;
330 stayed red at that point, 5 of them because an earlier verifier had already
stripped the offending text.

### Indexation and crawl budget (measured 2026-11-24 from Search Console)

Search Console, 2026-11-24: ~25,000 indexed, **15,459 discovered – currently not
indexed**, 381 crawled – currently not indexed, and nine defective URLs in total
(3 alternate-canonical, 2 other-4xx, 2 duplicate-no-canonical, 1 404, 1
robots-blocked). Only nine defects means metadata, canonicals and `noindex` are
working; the 15,459 is crawl demand, not content quality. Do not pad or delete
pages on thinness grounds — 381 is 1.4 % of the indexed set.

The sitemap held 28,167 URLs while Google knew ~40,840, so ~12,700 query-string
links were being discovered. The measured emissions were
`/study?mode=language&q=…` (14,362, one per lexicon entry) and
`/word/read?book=…&chapter=…` (1,190, one per chapter), plus `?language=` hints.
All are now rendered as GET forms or clean paths, leaving 680 query URLs (641
are the Aramaic `?language=aramaic` hint, which is still the only address for
those rows). `components/lexicon-entry.tsx`, `components/chapter-passage.tsx`,
`components/phrase-results.tsx`, `components/lexicon-browser.tsx`,
`components/chapter-lexicon.tsx` and `lib/seo/lexicon-href.ts` are the files that
enforce this — a `?` reintroduced in one of them re-opens the 12,700.

**Dated correction, 2026-11-25 (after the paragraph above).** The 641 of those
680 that were the Aramaic `?language=aramaic` hint are now clean paths:
`/lexicon/aramaic/[strongs]` serves the Aramaic reading, the old spellings
answer 308, and the reading canonicalises to the plain `/lexicon/H####` entry.
That includes the 471 stored lesson hrefs in `lib/language-courses/aramaic-*.ts`
and the heard-word builder, so the education pages no longer emit them either.
`/words/*` is likewise retired (308 to `/lexicon`). The one `?language=` href
still emitted from an entry page is the corpus-synthesis link to
`/lexicon/analysis?language=…` (three distinct URLs) — recorded, not fixed.
See the dated correction under "Lexicon browse and sitemap" for the
measurements.

The header nav is six `<button>` disclosures, so it emits no server HTML anchor
except the logo; before this pass no page linked any corpus surface, and
breadth-first crawl from `/` reached lexicon entries and chapters at depth **5**.
`components/trust-footer.tsx` now carries a server-rendered nine-link corpus
column on every route and `app/read/page.tsx` indexes all 1,189 chapters, which
takes lexicon entries to depth 2 (p50 3) and chapters to depth 2. If a future
change removes that column, the depth regression is invisible in tests and
immediate in the index.

`lastmod` is real, not request-time: 23,747 stamps from `updated_at` across
14,322 lexicon entries, 9,326 units, 65 works and 32 authors, over 12 distinct
dates, newest 2026-11-23. The 40 Latin entries and every education, chapter and
listing route stay bare rather than carry a render-time stamp.

IndexNow is wired (`app/api/indexnow/key/[key]/route.ts`, `/{key}.txt` via a
`next.config.mjs` rewrite, `scripts/indexnow-submit.ts`) and inert until
`INDEXNOW_KEY` is set; Google does not consume it.

The audit is `docs/audits/2026-11-24-indexation.md`. The 1 robots-blocked URL is
most likely `/settings` (or `/capture`; both answer `200` and both are
disallowed) and the 1 404 is most likely `/lexicon/H`, the bare-`H` duplicate
deleted on 2026-11-23 — both are correct as they stand.

### Lexicon browse and sitemap (measured 2026-11-24, after the indexation pass)

- **14,362** entry pages: 8,723 Hebrew (including Aramaic rows), 5,599 Greek,
  40 Latin. Browse path: `/lexicon` → language hub → 500-number window
  (`/lexicon/hebrew/501` links H501–H1000) → entry. The 10,520 entries with
  zero inbound links before 2026-11-21 now all have a window parent; 0 orphans.
- `https://www.veritasapp.au/sitemap.xml` serves **28,177** `<loc>` entries,
  all unique (re-measured 2026-11-24 against production and against a local
  production-shaped server, after the breadth pass added Origen's *Against
  Celsus*, Calvin's *Psalms*, Athanasius' *Four Discourses*, Edwards'
  *Religious Affections* and *Freedom of the Will*, Owen's *Death of Death*,
  Cyprian's *Epistles* and *Treatises*, Tertullian's *Apology*, Augustine's
  *Soliloquies*, Rolle's *Fire of Love* and *Mending of Life*, Julian's
  *Revelations*, *The Cloud of Unknowing*, Bede's *Ecclesiastical History*,
  Pascal's *Pensées*, Taylor's *Holy Living*, Law's *Serious Call*, Wesley's
  *Sermons* and Athanasius' *Life of Antony*):
  14,407 lexicon surfaces (14,362 entry pages + 5 hubs + 40 browse windows) +
  4,347 other listing, era, static, docs, education and blog surfaces + 97
  author/work pages (32 authors + 65 works) + 9,326 historical-work
  book/chapter/article units = 28,177. The ten earned on 2026-11-24 are
  `/scholar`, `/read` and the eight `/lexicon/frequency` paths, all indexable
  and all previously withheld while being linked (see the indexation section
  above). The 28,167 figure measured earlier on
  2026-11-24 omitted `/scholar/historical-texts` itself: the 65 works and their
  9,326 units were advertised while the listing that names all 65 by era was
  not, so the pass adds that one parent index (and pins it in
  `tests/seo/sitemap.test.ts`). The 28,034 figure recorded before that counted
  63 works and 9,197 units; the library now holds 65 works
  (9,488 rows under 32 authors, plus the four era shelves), of which 9,326 rows
  become chapter or article URLs and the rest are work-level only. The 18,837
  figure recorded on 2026-11-22 predates the historical hierarchy; the count
  must stay equal to the base surfaces plus the live `historical_texts` unit
  paths (`librarySectionRoutesForRows` derives them, so a new structured work
  raises it by exactly its readable row count plus one work page). The
  2026-11-23 pass measured 26,802 from a local production-shaped server; a
  later change must re-measure rather than extrapolate.

  **Dated correction, 2026-11-24 (after the numbers above).** The Parker
  Dionysius import (`docs/audits/2026-11-24-pseudo-dionysius.md`) added two works
  (*The Heavenly Hierarchy* 15 rows, *The Ecclesiastical Hierarchy* 7), 22 unit
  URLs and one author. Re-read live from `historical_texts` after the import:
  33 authors, 67 works, 9,348 section URLs, 9,510 rows. So the derived sitemap
  total is now **28,202** = 14,407 + 4,347 + (33 + 67) + 9,348, and the `lastmod`
  paragraph above is short by those 25 entities — each of the 22 new rows and
  their two work pages and one author page carries `updated_at` 2026-11-24. The
  terms above are the indexation pass's measurement, not a description of the
  current corpus.

  **Dated correction, 2026-11-25 (after the numbers above).** The patristic
  volume-slice import (`docs/audits/2026-11-25-patristic-volume-slices.md`)
  added five works — John Cassian's *Institutes* (280 rows) and *Conferences*
  (27), Lactantius' *Divine Institutes* (186), Athenagoras' *A Plea for the
  Christians* (38) and Cyril of Jerusalem's *Catechetical Lectures* (24) — 555
  rows in total, plus four authors. Re-read live from `historical_texts` after
  the import: 37 authors, 72 works, 9,903 section URLs, 10,065 rows. So the
  derived sitemap total is now **28,766** = 14,407 + 4,347 + (37 + 72) + 9,903,
  and a local production build served exactly 28,766 `<loc>`. The 9,903 is not
  the 9,759 unit rows but every readable row of a work that has at least one
  unit (openings included); the previous 9,348 rose by all 555 new rows. The
  lexicon terms are unchanged. Each of the 555 new rows and their five work
  pages and four author pages carries `updated_at` 2026-11-24 (UTC). The terms
  above remain the indexation pass's measurement, not a description of the
  current corpus.

 **Dated correction, 2026-11-25, second import (after the numbers above).** The
 constitutions-and-Severus import
 (`docs/audits/2026-11-25-constitutions-severus-dialogues.md`) added three
 works — *The Apostolic Constitutions* (38 rows, one section per printed
 `Sec.` division), *The Life of St. Martin* (28) and *Dialogues of Sulpitius
 Severus* (62) — 128 rows in total, plus two authors. Re-read live from
 `historical_texts` after the import: 39 authors, 75 works, 10,031
 de-duplicated section paths, 10,193 rows. So the derived sitemap total is now
 **28,899** = 14,407 + 4,347 + (39 + 75) + 10,031, and a local production build
 served exactly 28,899 `<loc>`, none duplicated. The 10,031 is the count
 `librarySectionRoutesForRows` returns over the readable rows (10,193 rows −
 the same 162 duplicate coordinates that collapsed before this import). The
 128 new rows add 128 section URLs plus three work pages and two author pages,
 so the 2026-11-25 total rose by 133: 28,766 → 28,899. Each new row carries
 `updated_at` 2026-11-24 21:17 (UTC); the 10,065 pre-existing rows were not
 rewritten (their newest `updated_at` is still 2026-11-24 13:05:39). Gregory
 the Great's *Dialogues* remains deferred: no public-domain English text is
 clean enough to gate (see the audit's section D). The terms above remain the
 indexation pass's measurement, not a description of the current corpus.

 **Dated correction, 2026-11-25, third import (after the numbers above).** The
 early-modern demonology import
 (`docs/audits/2026-11-25-early-modern-demonology.md`) added three works — King
 James VI and I's *Daemonologie* (21 rows: the 1597 preface and 20 chapters
 across three books), Cotton Mather's *The Wonders of the Invisible World* (17:
 the 1693 title page and 16 chapters, the five Salem trials each a chapter) and
 Heinrich Kramer's *Malleus Maleficarum* (58: three Parts, 55 Questions and
 Part III's unnumbered General Introduction) — 96 rows in total, plus three
 authors. Re-read live from `historical_texts` after the import: 42 authors, 78
 works, 10,127 de-duplicated section paths, 10,289 rows. So the derived sitemap
 total is now **29,001** = 14,407 + 4,347 + (42 + 78) + 10,127, and a local
 production build served exactly 29,001 `<loc>`, none duplicated. The 10,127 is
 the count `librarySectionRoutesForRows` returns over the readable rows (the
 10,031 above plus one path for each of the 96 new rows; the 162 long-standing
 duplicate coordinates still collapse). The 96 new rows add 96 section URLs
 plus three work pages and three author pages, so the total rose by 102:
 28,899 → 29,001. Each new row carries `updated_at` 2026-11-25 01:53 (UTC); the
 10,193 pre-existing rows were not rewritten (their newest `updated_at` is
 still 2026-11-24 21:17:25.510138+00). *The Discoverie of Witchcraft* (1886
 Nicholson scan), *Saducismus Triumphatus* (1681) and *A Discourse of the
 Damned Art of Witchcraft* (1631) remain deferred on OCR measurements; Weyer's
 *De praestigiis daemonum* remains deferred because its only English
 translation (Shea, 1998) is in copyright. The terms above remain the
 indexation pass's measurement, not a description of the current corpus.

 **Dated correction, 2026-11-25, fourth import (after the numbers above).** The
 Gregory the Great *Dialogues* import
 (`docs/audits/2026-11-25-gregory-dialogues.md`) added one work — *Dialogues*
 (151 rows: Books I-IV of 12, 38, 38 and 60 chapters, plus the three printed
 Introductions stored as chapter-0 rows) — and no author, because Gregory the
 Great already carried the *Pastoral Rule*. Re-read live from `historical_texts`
 after the import: 42 authors, 79 works, 10,278 de-duplicated section paths,
 10,440 rows. So the derived sitemap total is now **29,153** = 14,407 + 4,347 +
 (42 + 79) + 10,278, and a local production build served exactly 29,153 `<loc>`,
 none duplicated. The 151 new rows add 151 section URLs plus one work page, so
 the total rose by 152: 29,001 → 29,153. Each new row carries `updated_at`
 2026-11-25 04:03 (UTC); the 10,289 pre-existing rows were not rewritten (their
 newest `updated_at` is still 2026-11-25 01:53:36.888853+00). The source is the
 Internet Archive OCR of H. J. Coleridge's 1874 Burns & Oates edition, which
 reprints the "P. W." English translation of 1608; the extractor is
 `ia-dialogues-of-gregory`. The 1959 Zimmerman translation, Uhlfelder 1967 and
 de Vogue 1978-80 are excluded, and `scripts/dialogues-ledger.ts` reprints the
 extractor's reconciliation ledger from the same code path the importer uses.
 The terms above remain each earlier pass's measurement, not a description of
 the current corpus.

 **Dated correction, 2026-11-25, indexation-debt pass (after the numbers above).**
 The 641 Aramaic hint URLs are now a path: `app/lexicon/aramaic/[strongs]`
 serves the Aramaic reading with its own Aramaic lesson links, and
 `/lexicon/H####?language=aramaic` answers 308 to it (2026-11-25, local
 production server, measured on `H1005`: `308 → /lexicon/aramaic/H1005`). The
 plain `/lexicon/H####` page canonicalises to itself and the Aramaic page
 canonicalises to the plain one (`app/lexicon/entry-view.tsx` builds both
 through `entryCanonical`), so one word keeps one indexable address; a
 `?language=aramaic` request for a number with no Aramaic row falls through to
 the plain entry. `lib/seo/lexicon-href.ts` emits `/lexicon/aramaic/H####` for
 Aramaic and never a query. The static Aramaic course data carried 471 stored
 `href: '/lexicon/H####?language=aramaic'` strings across ten
 `lib/language-courses/aramaic-*.ts` modules; all are the path form, and
 `lib/services/heard-word-search.ts` builds its href through
 `lexiconEntryHref`. Measured after the change: all 536 `/education/aramaic/*`
 pages the sitemap advertises emit zero `?language=` hrefs, `/` and
 `/lexicon/H1005` emit zero and one respectively (the one is
 `/lexicon/analysis?language=…` from the corpus-synthesis link, three distinct
 URLs, recorded not fixed), and `/lexicon` links its Aramaic frequency column as
 `/lexicon/aramaic/H####`. The sitemap still advertises only `/lexicon/H####`,
 where the reading is reachable, so the 641 are not new `<loc>`s.

 `/words` and `/words/[strongs_number]` are deleted and
 `next.config.mjs` permanently redirects `/words/:path*` to `/lexicon`
 (measured 2026-11-25: `/words` and `/words/G3056` both `308 → /lexicon`, no
 chain, no loop). Nothing emitted those URLs and the sitemap never carried
 them.

 The header is no longer six bare disclosures: `components/navigation.tsx`
 renders four server-side `<a href>` section roots (`/lexicon`, `/explore`,
 `/create`, `/community`, each with `aria-current` on its own route) and keeps
 the disclosure as a separate sibling `<button>` with `aria-expanded` and
 `aria-controls`, its accessible name `"{section} menu"` (`nav.sectionMenu`, all
 five catalogues) so no two tab stops announce the same word. Measured on `/`
 2026-11-25: the four anchors are in the server HTML; the toggle opens
 `aria-expanded`, Escape closes it, and the `Study` anchor navigates to
 `/lexicon` with the menu closed. This makes the path from `/` to a lexicon
 entry two clicks (`/` → `/lexicon` → entry) without relying on
 `components/trust-footer.tsx`, whose corpus column stays and is still the
 deepest breadth source.

 A local production build on the same day served **29,153** `<loc>`, all
 unique, **0** carrying a `?` and **0** under `/lexicon/aramaic/` — the debt
 pass changed which addresses the lexicon emits, not how many URLs the sitemap
 advertises, because the Aramaic reading is canonicalised to the plain entry.
 The terms above remain each earlier pass's measurement, not a description of
 the current corpus.

 **Dated correction, 2026-11-25, query-string anchor tail (after the paragraph
 above).** The debt pass left a measured tail of anchor hrefs that still carried
 a `?`. All are closed, each on the rule the earlier passes established — a path
 when the address names a different document, a GET form when it is a control on
 one document — rather than a second convention:

 - **`/lexicon/analysis?language=…`** — the language switch in
   `components/lexicon-corpus-analysis.tsx` and the corpus-synthesis link in
   `components/lexicon-corpus-synthesis.tsx` (three distinct values). Aramaic
   and Greek publish different figures over different corpora, so they are
   documents: `/lexicon/analysis/aramaic` and `/lexicon/analysis/greek` answer
   200, declare themselves canonical, and join the sitemap. Every address is
   built by `analysisPath` in `lib/seo/lexicon-href.ts`. `/lexicon/analysis` is
   the Hebrew view at the address already advertised, so `?language=hebrew` and
   `/lexicon/analysis/hebrew` both 308 to it and it is not advertised twice.
   `?language=aramaic|greek` 308 to the path; `k` and `min_tokens` are carried
   across because they change the cluster figures. Measured on a local
   production server: `?language=aramaic` → `308` →
   `/lexicon/analysis/aramaic`, `/lexicon/analysis/hebrew` → `308` →
   `/lexicon/analysis`, `/lexicon/analysis/latin` → `404`. Both addresses
   render through `app/lexicon/analysis/analysis-body.tsx`, so the read logic
   and the untranslated note have one mount instead of two copies.
 - **`/word/read?translation=…`** (`components/translation-selector.tsx`) is a
   variant of `/word/read`, whose own picker chooses the edition, so it became
   a GET form — the conversion `components/chapter-passage.tsx` received for
   `/word/read?book=…&chapter=…` on 2026-11-24. The reader URL still answers 200
   for a typed or shared link.
 - **`/create?tab=…`** (`components/create-studio.tsx`) is a control on an
   indexable page: `/create` is in the sitemap at 0.7 and is self-canonical, so
   the fourteen tab anchors were fourteen query-string duplicates of it. They
   are buttons that push the same URL through the router now; `/create` is
   unchanged and `/create?tab=blog` still answers 200 for a link someone has.
 - **`app/read/[book]/[chapter]/page.tsx`** carried one unfixed
   `/word/read?book=…&chapter=…` href on its read-failure path — the same family
   the 2026-11-24 pass converted in `chapter-passage.tsx` — and now uses the
   same GET form.
 - **Left alone, deliberately.** `/api/word-study/export?format=…&sort=…`
   (`components/word-study/word-study-panel.tsx`) answers
   `Content-Disposition: attachment` with `Cache-Control: no-store, private`;
   it is a download rather than a page, and `/api` is disallowed in
   `app/robots.ts`.

 Measured after the change: a local production build served **29,155** unique
 `<loc>` — the 29,153 above plus the two analysis documents — with **0**
 carrying a `?`; production `www.veritasapp.au` still served **29,153** on the
 same day because this change is committed, not deployed. `npm run lint` reports
 the same **61** errors as before, none in a changed file; `npx vitest run`
 passes **4,102** tests in 264 files (4,094 + 8). The new assertion in
 `tests/seo/lexicon-query-strings.test.ts` reads every emitted `href` under
 `components/` and `app/` and fails on any `?language=`, with `/api/` downloads
 exempt; `tests/seo/sitemap.test.ts` pins both analysis paths in the sitemap and
 `/lexicon/analysis/hebrew` out of it.

 **Found, not fixed.** 33 `/search?category=…&tab=…` anchors remain in 22 `app/`
 files (the `/docs` guides, `/research-guides`, `/blog`, `/explore`,
 `/education` and `not-found`), plus the same spelling and the fourteen
 `/create?tab=` spellings inside `components/navigation.tsx`'s disclosure items.
 The `/search` family is a client tool page whose tab state is a control, so the
 same treatment is the likely fix, but it is 33 call sites and outside this
 pass's measured scope. The nav items are emitted only after the disclosure
 opens and are therefore not in server HTML — the same fact that made the
 2026-11-24 crawl depth 5 — so they are recorded rather than converted.

### Lexicon census (2026-11-14)

`/lexicon/[strongs]`, `/lexicon/analysis` and `/credits` are the lexicon
surfaces. Five reference works are imported, 40,678 entries in total (measured
2026-11-19; re-measured 2026-11-22, unchanged):

| id | work | entries | alignment |
| --- | --- | --- | --- |
| `bdb` | Brown-Driver-Briggs (unabridged) | 10,633 | `strongs-index` |
| `tbesh` | TBESH | 10,258 | `strongs-key` |
| `gesenius` | Gesenius (Tregelles) | 5,329 | `headword-exact` |
| `tbesg` | TBESG | 5,784 | `strongs-key` |
| `strongs-h` | Strong's Hebrew and Chaldee | 8,674 | `strongs-key` |

Gesenius is attached **only** by an exact folded-headword match. The 1,365
"unique consonantal" rows that a concurrent import produced were withdrawn on
2026-11-14: uniqueness among Gesenius headwords does not imply uniqueness among
Strong's numbers, and sampling proved wrong attachments (H5083 "gift" → נָדַן
"sheath"; H3070 Jireh → יִרְאָה "fear"). See `docs/REMAINING_TASKS.md`.

`public.lexicon_word_verses` is a **materialised** view and is **not** refreshed
automatically. After any corpus import run:

```sql
refresh materialized view public.lexicon_word_verses;
```

Every analysis figure on `/lexicon/analysis` reads that view through
`lexicon_collocations`, `lexicon_concentration`, `lexicon_concentration_outliers`,
`lexicon_cluster_seeds` and `lexicon_cooccurrence_matrix`. A stale view answers
the previous census while `/lexicon/[strongs]` reads the live
`lexicon_corpus_tokens`; the two then disagree for the same word.

### Aramaic denominators are three different numbers

Do not present one as another (verified 2026-11-14; re-measured 2026-11-22,
unchanged):

- `aramaic_occurrence_union` = **4,830 rows / 268 verses**. This is a
  positional union, not a language census: it includes 4 backfilled **H-coded**
  rows at Daniel 2:4 and omits Genesis 31:47.
- A-coded tokens in `hebrew_occurrences` = **4,828 tokens / 269 verses**. The
  269th verse is Genesis 31:47, which the Aramaic tables do not carry.
- Linked lexicon census (`lexicon_corpus_tokens`) = **4,731 tokens / 269
  verses**. The other 97 A-coded tokens are unlinked bound morphemes and are
  excluded from every lexicon figure; the pages state that exclusion.

The Hebrew morpheme backfill **is** applied — `hebrew_occurrence_morphemes`
holds **125,932 rows over 60,675 occurrences** (measured 2026-11-18, after the
Aramaic clitic repair: 125,926 `linked`, 6 `no_lexicon_entry`, 0 `unresolved`;
re-measured 2026-11-22, unchanged).
Of those, 11,996 rows cover the 5,951 occurrences whose `hebrew_word_id` is
NULL, and 113,936 rows cover 54,724 linked occurrences whose `form` spells a
fused chain. `hebrew_occurrences.hebrew_word_id` stays NULL on all 5,951 by
design, and `hebrew_occurrence_lexicon_states` reads 299,556 `linked`, 5,945
`morpheme_linked`, 6 `partially_linked`, 0 `no_lexicon_entry`, 0 `unresolved`.

The 6 remaining `no_lexicon_entry` components are five Aramaic direct-object
markers (ל) — Daniel 4:22 word 1, 4:29, 6:17, 6:21 and Ezra 5:2 — and the
pronominal suffix ךְ at Daniel 4:22 word 16. The lexicon does number an Aramaic
accusative, but as **H3487** with the lemma יָת — not the ל these five tokens
write — so linking the five would be the lemma/form mismatch this repo
withdrew for Gesenius. Their words still read: the composed gloss marks the
absent part (`— him`) instead of going blank. See
`docs/audits/2026-11-18-lexicon-clitic-composition.md` and
`docs/REMAINING_TASKS.md` for the inventory and the exact next command.

### Lexicon numbering defects (repaired 2026-11-23)

The rows recorded here were **fixed** on 2026-11-23, and the audit is the
evidence (`docs/audits/2026-11-23-continuation.md` phase D):

- `hebrew_words` held one row with `strongs_number = 'H'` (lemma תַּתְּנַי,
  definition "Tattenai", transliteration `ʼâb`/`awb` — the transliteration and
  phonetic of **H1** אָב, not of this word). It was a partial duplicate of the
  real **H8674** row, which carries the same lemma, the right transliteration
  (`ta.te.nay`), 4 occurrences (Ezra 5:3, 5:6, 6:6, 6:13) and an entry in all
  four Hebrew reference works. The duplicate had 0 occurrences, 0 morpheme
  links and 0 references from any other table, so it was deleted. `/lexicon/H`
  is now a 404 and `/lexicon/H8674` serves the word.
- `greek_words` carried **100** rows in **G3203–G3302**, the block Strong's
  Greek numbering does not assign (TBESG jumps G3202 → G3303 and has 0 rows in
  the gap; 54 of the 100 shared the single lemma μετρέω, which is the giveaway
  that they were generated filler). `G3203` μέν and `G3207` μένω were the two
  duplicates of real rows (`G3303` μέν, 196 occurrences; `G3306` μένω, 119).
  **99 had zero references in ten other tables** and were deleted, plus the
  out-of-range `G5625` ὠφελέω duplicate of `G5623` (Strong's Greek ends at
  G5624).
- **`G3237` was kept.** It is one of the 100, but it is not a duplicate: it is
  the corpus's only filing for **μετατρέπω**, James 4:9 `μετατραπήτω` (1 token,
  0 reference-work rows in the gap). TBESG files the word as a sub-entry inside
  **G3344** (whose body says "Jas.4:9 (WH, txt., μετατρέπω, which see"), so
  renumbering it to G3344 was considered and refused: the token's lemma would
  become μεταστρέφω and the James 4:9 prose, which cites μετατρέπω and is
  `partially_verified` with no annotation, would fail its own lemma check. A
  number that does not exist in Strong's is the smaller defect. Do not remap
  `G3237`; do not re-add the gap block.
- Consequence: 100 fewer lexicon URLs (14,462 → 14,362 entry pages, sitemap
  25,369 → 25,269). The `STRONGS_ID` guard in `lib/seo/sitemap-sources.ts` stays
  so a malformed number cannot become an advertised URL again. The `aiv-20`
  audit's example URL `/lexicon/G3203` (200 at the time) is now a 404.

**Dated correction, 2026-11-26, `/search` view-state tail (after the numbers
above).** The 33 `/search?category=…&tab=…` anchors recorded as indexation debt
were re-measured at **36**, across the same 22 `app/` files (`/docs`, `/blog`,
`/research-guides`, `/explore`, `/education`, `not-found`), plus the Explore
search views and the Create tabs in `components/navigation.tsx`'s disclosure.
Every one was a duplicate of `/search`, which is in the sitemap with canonical
`/search`: the query states select a view of that one document.
`/search/<category>` paths were deliberately not created — that would trade 33
duplicate URLs for a family of thin single-purpose pages. `/search/semantic` and
`/search/cosmic` are the only search sub-pages and are documents of their own
(`/search/cosmic` is `noindex`).

`components/search-control.tsx` is the one mechanism the 22 files use: a
`<form action="/search" method="get">` with hidden `category`/`tab`/`q` inputs
and a submit control, so the same URL is produced on activation with no
JavaScript and no crawlable `href`. `components/navigation.tsx` keeps the path
in `href` and the view state in `query`, and renders a `<button>` for items with
`query` (the create-studio pattern), building the URL only on click. The nav
items were never in server HTML (the disclosure is client-only), but they were
convertible cheaply and now are.

Measured 2026-11-26: a local production build and production
`www.veritasapp.au` both served **29,155** unique `<loc>`, **0** with a `?` and
**0** duplicated; the count did not move because no URL was added. The 31 pages
in the render check (`/`, `/create`, `/word`, `/lexicon`, `/lexicon/analysis`,
`/lexicon/analysis/aramaic`, `/lexicon/H1005`, `/read/genesis/1`, `/translate`,
and the 22 edited pages, with `not-found.tsx` checked through a 404 route)
emitted **0** query-bearing hrefs.
`?`-bearing `router.push` calls remain in `components/hero-section.tsx`,
`components/interactive-results-panel.tsx`, `components/live-demo-section.tsx`,
`components/search-autocomplete.tsx`,
`components/semantic-bible-map-integrated.tsx` and `app/search/page.tsx`: they
are the search box and client redirects, not anchors, and a search page's query
is the point.

`tests/seo/lexicon-query-strings.test.ts` now fails on any emitted href under
`components/` or `app/` carrying `?language=` **or** `/search?`, with `/api/`
exempt and an `ALLOWED_QUERY_HREFS` allowlist (currently empty);
`tests/components/navigation-localisation.test.ts` pins the clean `href`s and
the `query:` objects. `npm run lint` reports the same **61** errors, none in a
changed file; `npx tsc --noEmit` is clean; `npx vitest run` passes **4,111**
tests in 265 files (4,109 + 2). The terms above remain each earlier pass's
measurement, not a description of the current corpus.

**Dated correction, 2026-12-03, sitemap determinism (after the numbers above).**
The 29,155 `<loc>` measured on 2026-11-26 is **29,156** on 2026-12-03, and the
one URL is `/docs/ask-modes`: `9b6ea25` (2026-11-30) added the guide to
`DOCS_PAGES`, `DOC_PATHS` is `DOCS_SLUGS = Object.keys(DOCS_PAGES)`
(`lib/seo.ts`), and no sitemap source file was touched, so nothing re-derived
the total. The **29,148** that `a2209cc` reported on 2026-12-02 was a render made
outside a Next build, not a corpus change: `lexiconFrequencyRoutes` derives the
eight `/lexicon/frequency` URLs through `unstable_cache`, which throws
`Invariant: incrementalCache missing` in a bare script, and `app/sitemap.ts`
swallowed the throw with `.catch(() => [])`, so the render was exactly eight
URLs short. Measured on `78b15f7`: five bare-`tsx` renders gave 29,148 `<loc>` /
4,844,090 bytes (md5 `fabf998f…`), a local production build and production
`www.veritasapp.au` both gave 29,156 / 4,845,152 bytes (md5 `9c5309d9…`), and the
two bodies differ by the frequency family and nothing else (0 probe-only URLs).
The corpus did not move: `historical_texts` is **10,440** rows, 79 works, 42
authors, `max(updated_at)` 2026-11-25 04:02:55 UTC; `hebrew_words` 8,723 and
`greek_words` 5,599 are unchanged, and each library read makes 11 requests of
≤1,000 rows and receives all 10,440, so no read truncates. The derived total is
**14,362** entry pages + **43** browse hubs/windows + **4,352** other surfaces
(30 static, 18 docs, 3,100 lessons, 8 frequency pages, 1,189 chapters, 7 library)
+ **121** works and authors + **10,278** sections = **29,156**. The prose terms
above (`14,407 + 4,349`) sum to the same 18,756 as `14,405 + 4,351`; the
difference is that the lexicon column counted five hubs where
`LEXICON_BROWSE_ORDER` emits three and the two analysis documents are static
routes, so the 2026-11-26 total was right while its columns were not. Fixed on
2026-12-03: `loadLexiconIndex` falls back to its uncached read when the data
cache is absent and rethrows every other error; `app/sitemap.ts` no longer
swallows a source failure; `libraryCorpusRoutes`, `librarySectionRoutes`,
`lexiconTableIds` and `lexiconBrowsePaths` throw instead of returning a partial
list, so a failed read leaves the last complete document serving rather than
publishing 121 or 10,278 fewer URLs. A missing Supabase configuration still
returns `[]`, the one remaining silent path. The post-fix build is
byte-identical to production. Evidence:
`docs/audits/2026-12-03-sitemap-determinism.md`; tests
`tests/seo/sitemap-sources-reads.test.ts` and
`tests/seo/lexicon-index-cache-fallback.test.ts`.

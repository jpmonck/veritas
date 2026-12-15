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

**Dated correction, 2026-12-03, ledger tail (after the counts above).** Both
counts rose by two: **114 migration files** and **88 ledger rows**, so the
documented count of **26 unledgered files** is unchanged (the file count and
the ledger count both moved). The two new rows are
`20261128120000_cross_references_source_prefix_index`, ledgered as
`version 20261128062813`, and `20261130120000_general_chat_mode`, ledgered as
`version 20261130063701`; the second is the Ask surface's fourth mode
(`general`) and its `study_messages.metadata` column. The newest row is now the
general-chat migration, not `20261125130000_retire_get_recommended_content`.
The 26 unledgered files are the same files; no status changed.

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

**Dated correction, 2026-12-03, verification census (after the table above).**
`cached_translations` now holds **31,290** rows: `verified` 13,538,
`partially_verified` 17,319, `contradicted` 317, `unverified` 64, no report 52;
coverage is **31,238 / 31,290 = 99.83%**. The difference from the table is one
new row, Psalms 23:1 (`verified`, created 2026-12-02 13:47:42 UTC — the row the
Psalm 23 book-alias fix needed), plus two rows the 2026-11-23 table counted
`partially_verified` that are now `verified`. The `contradicted` count is still
317 and the 52 no-report rows are unchanged. The verifier-version split in the
paragraph above is stale as well: live 2026-12-03 is `aiv-19` 31,019, `aiv-21`
94, `aiv-22` 112, `aiv-12` 10, `aiv-20` 3, no report 52 (31,238 reports), so do
not quote the 31,032 / 99 / 13 split as current. The prose digest `6211a10f…`
above is a 31,289-row digest and does not describe this table; re-measure it
with `scripts/lib/cached-prose-digest.ts` rather than quoting it.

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

**Dated correction, 2026-12-06, the education family (after the paragraph
above).** "All are closed" covered the lexicon, `/search` and `/create`
families; it did not cover `components/language-course/*`, which put two
query-bearing anchors on every education page: the stage strip's `?stage=` and
each lesson's `/word/read?book=…&chapter=…` passage link. Measured against
production on 2026-12-06 over the **3,101** education URLs the sitemap
advertises: **24,819** query hrefs — **21,720** `?stage=` and **3,099**
`/word/read?`. `stagePath` (`lib/language-courses/index.ts`) now returns
`/education/<course>#stage-<id>`; the course page still reads a legacy
`?stage=` so an existing link lands on the right stage, and the canonical stays
the plain course URL. The reader link is a GET form
(`components/language-course/reader-open.tsx`), the pattern `chapter-passage.tsx`
received on 2026-11-24. A fragment needs one thing a query did not:
`components/language-course/stage-hash.tsx` opens the target `<details>`,
because the client router handles an in-page fragment through
`history.pushState` and fires no `hashchange`, and it listens in the **capture**
phase because the router calls `preventDefault` first. Measured after on a
local production build: 3,101 pages, all 200, **0** query hrefs, 12 stage
fragments and 1 reader form per course home; sitemap unchanged at **29,151**
`<loc>`, 0 with a query, md5 `48751bd1…`. `tests/language-courses/education-links.test.ts`
renders both components and fails on any query href.

The same pass made three reader answers honest rather than confident. The
research panel's lexical lookup now accepts only a candidate whose
transliteration is the clicked word or whose definition names it (leading
gloss, or a whole content word; a position is a hint, never evidence), so
`dwelt` and `became` answer "no lexical data" instead of G3056 and G2532, and
`Word`/`flesh`/`glory`/`grace`/`truth` still answer
(`lib/services/lexical-word-match.ts`). `/api/research/original-language`
fills `textBase.notice` with `No Greek words are stored for Psalms 23:1.` when
a language filter returns nothing and the read has no notice of its own
(`lib/services/original-language-notice.ts`). `/word/read` rejects an
out-of-canon coordinate through `readerRequest` (`lib/bible/url-passage.ts`),
so `?book=Genesis&chapter=51` and `?book=Hezekiah&chapter=1` are 404s instead of
a 200 shell headed "Genesis 51". Evidence:
`docs/audits/2026-12-06-reader-surface-sweep.md`; commits `b4724f0`, `76bea2e`.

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

**Dated correction, 2026-12-11, the offline build gate (after the paragraph
above).** That change made the `Production build (blocking)` job unsatisfiable
when it has no database, which is exactly how CI runs it: `app/sitemap.ts` is
ISR (`revalidate = 86400`), so `next build` prerenders `/sitemap.xml`, and the
workflow supplies an unreachable Supabase (`127.0.0.1:1`) by design. The job has
been red since `bb965d4` (2026-12-03) and was hidden only because Actions
stopped executing for billing reasons on 2026-12-07. The throw is the correct
production behaviour and stays; the build gate gets one explicit, auditable
opt-in: `SITEMAP_OFFLINE_BUILD=1`, set **only** in the CI build step
(`.github/workflows/ci.yml`) and read in `lib/seo/sitemap-offline.ts`. Under the
flag `tolerateSitemapSourceFailure` logs a line that names the source, the
reason and the flag, and the caller omits that source; with the flag unset every
reader still throws, so a production read failure still leaves the last complete
sitemap serving. Do not set the flag in a deployed environment: doing so turns a
read failure into a published sitemap missing a whole source. CI's artifact is a
discarded smoke test, never the document `www.veritasapp.au` serves. Measured on
2026-12-11 with `.env` and `.env.local` removed and only the six CI placeholders
plus the flag: `npm run build` exited **0**, prerendering **3,213/3,213** static
pages (13.0 s after the compile, 34 s wall on a warm `.next`); the only failing
sources were the sitemap's, and no other DB-backed route failed. The production
path is pinned by `tests/seo/sitemap-sources-reads.test.ts` (unchanged) and the
new `tests/seo/sitemap-offline-build.test.ts` (flag unset throws, `true` is not
accepted, `1` omits and logs). `npx tsc --noEmit` clean; `npx vitest run` passes
5,044 tests in 339 files.

**Dated correction, 2026-12-04, five fabricated surfaces removed (after the
numbers above).** The nonsense pass deleted `/scholarly-papers`,
`/scholarly-papers/ai-theological-exegesis`, `/for-scholars`,
`/docs/features-overview` and `/docs/user-interface`, so the sitemap is
**29,151** `<loc>` = 14,362 entry pages + 43 browse hubs/windows + **4,347**
other surfaces + 121 works and authors + 10,278 sections. Measured on a local
production build (`next start`): **29,151** unique, **0** with a query,
4,844,499 bytes, md5 `48751bd1…`. The two `/for-*` pages that remain keep only
tools that exist, and the two blog posts keep their substantiated exegesis with
no invented byline. `docs/audits/2026-12-04-nonsense-audit.md` §9 is the
evidence; its §4 is the earlier record that was not acted on.

**Dated correction, 2026-12-04, the Latin range label.** The Latin browse
window is labelled by the highest curated ordinal it holds, not by the fixed
500-number window: **`L0001–L0040`**, never `L0001–L0500` for a 40-entry set.
`rangeLabel('L', key)` reads the bound from `curatedLatinIds()`,
`buildLexiconRanges('latin', ids)` sets `to` to the window's highest ordinal and
passes it through, and `entryBreadcrumbTrail` therefore carries the same label
as the hub, the range page and the BreadcrumbList. Hebrew and Greek windows
keep their Strong's *names* (`H501–H1000`, `G1–G500`), because that numbering
is fixed, sparse and external; only Latin is dense and local. The bound is a
statement about the curated set, not a claim that the ids are gapless. No URL
moved: `/lexicon/latin/1` is still the one window, `/lexicon/latin/2` 404s, and
a local production build served **29,151** `<loc>`, md5 `48751bd1…`. Evidence:
`docs/audits/2026-12-04-nonsense-audit.md` §11.

**Dated correction, 2026-12-05, Latin form lookup (after the paragraph above).**
The 2026-12-04 fix refused every uncurated Clementine form: `isEntry` required
`word.curated`, so `searchLatinLexicon('Laudem')` returned `[]` and
`getLatinLexiconEntry('L11326')` returned `null`, which is the owner's "I look
up Laudem and nothing happens". The gate is now `isServableLatinRecord`: a
curated record needs its authored definition, and an uncurated record needs a
recorded frequency or occurrence. All **46,215** uncurated forms are servable
and searchable, and the entry renders the spelling, the Clementine count and its
sampled verse coordinates (linked `/read/<book>/<chapter>#v<verse>`), plus
Whitaker's Words' lemma, parse and gloss when the analyser reads the form; a
form it cannot read gets one sentence saying no published definition is
imported and no gloss. No Strong's number, no placeholder, and none of the 117
stored one-word glosses whose headword is often the surface form. The 40
curated entries keep their text and still rank first on an equal search rank.
Uncurated pages declare `robots: { index: false, follow: true }`, stay out of
the sitemap and the `/lexicon/latin` windows, and their breadcrumb trail stops
at the hub, so the sitemap total is unchanged at **29,151**. The 2026-12-04
audit's `/lexicon/L10001 — 404` measurement no longer describes live behaviour;
the hub still advertises the 40 curated headwords and says every other form is
looked up by spelling. `app/lexicon/entry-view.tsx` skips the Strong's-keyed
passage index for Latin, because its empty state would contradict the entry's
own occurrences. Measured 2026-12-05: `searchLatinLexicon('Laudem')` →
`L11326 laudem` first (45 occurrences), `getLatinLexiconEntry('l11326')`
servable, page title `L11326 laudem — Clementine Vulgate form | Veritas Latin
Lexicon`. Evidence: `tests/latin/lexicon-entry.test.ts`,
`tests/seo/lexicon-index.test.ts`, `tests/seo/lexicon-metadata.test.ts`.

**Dated correction, 2026-12-05, one search box searches four lexica (after the
paragraph above).** The paragraph above fixed the Latin *service*; it did not fix
the reader's path, because `/api/lexicon` read one language and defaulted to
`greek`, so `/lexicon?q=Laudem` searched Greek and answered nothing while the
Latin scan found `laudem`, `laudes`, `laude`, `laudet`. A typed `q` now fans out
through `searchLexiconAcrossLanguages` (`lib/services/lexicon-cross-language.ts`)
when `offset` is 0: the selected language is read at the page size (40) and the
languages the script leaves possible at `OTHER_LANGUAGE_LIMIT` (10), in parallel,
and the response carries `groups` in display order plus `searched`, `failed` and
`crossLanguage`. `words` remains the selected group, so a caller that reads one
language's page still gets one language, never a mixed list. The script rule is
`candidateSearchLanguages`: Hebrew script → Hebrew and Aramaic (shared square
script); Greek script → Greek only; `H…`/`A…`/`G…`/`L…` → that numbering's
corpora; a Latin spelling of two characters or more → all four, because it is
also a Greek or Hebrew transliteration; a bare numeral, one character or any
other script → the selected language only. The selected language is always read
first even when the script says it cannot match, because the notice it produces
("no Greek entry matched") must be true. Latin is deferred unless the reader
selected it: the three Strong's lexica are read first and the 46,255-form Latin
scan runs only when all three miss, so a query the Strong's lexica answer costs
**814–826 ms** and `Laudem` costs **2,126–2,151 ms** (measured 2026-12-05, warm
process), the same price selecting Latin already charged. A letter window and
every `offset > 0` page still call `searchLexiconCatalog` for one language: a
browse window has no cross-language meaning. `components/lexicon-browser.tsx`
renders one section per language under a heading when more than one matched,
states the miss plainly (`No Greek entry matched “Laudem”. The match is in
Latin.`), distinguishes a failed read from a miss, and keeps every entry href on
`lexiconEntryHref`, so no query string is emitted, the sitemap is unchanged at
29,151, and uncurated Latin pages stay `noindex, follow`. Evidence:
`tests/services/lexicon-cross-language.test.ts` (11 tests) and
`tests/components/lexicon-cross-language-results.test.ts` (11).

**Dated correction, 2026-12-05, the word pointer on `/search` and a Latin scan
that costs one pass (after the paragraph above).** Two additions, both measured
on the tree that follows `abd1969`.

*`/search` points a single typed word at its entry.* The fan-out above fixed
`/lexicon`; `/search` still answered a bare word with the passage panel's empty
state, so `Laudem` from the main search box showed nothing about the word.
`components/search-lexicon-pointer.tsx` now renders an "In the lexicon" card for
a single-token query only. The gate is `isSingleWordQuery` on the **normalised**
query (`lib/lexicon/query.ts`, which `lexicon-catalog.ts` re-exports), so
`love,joy` — two tokens after normalisation — is not treated as one word, and a
whitespace query returns `null` before any state or effect, which is what keeps
a passage search byte-identical. The read is one client request to
`GET /api/lexicon/word?q=` (offset 0, `preferred: 'greek'`, `limit: 3`) that
calls `searchLexiconAcrossLanguages`; it is a sibling of the research request,
never in its path, so a slow Latin scan cannot delay an `/api/research` answer.
`lib/services/lexicon-word-pointer.ts` is the pure mapping to at most
`WORD_POINTER_LIMIT = 3` matches and `app/api/lexicon/word/route.ts` owns the
read. Latin matches print no Strong's number (the `L####` id is an address, not
a numeral), an uncurated form is labelled uncurated with its Whitaker's Words
reading as the only gloss, and a miss names the languages actually searched
with a GET form to `/lexicon` — not a `?q=` anchor — so
`tests/seo/lexicon-query-strings.test.ts` stays green with its empty allowlist.
`/api` is disallowed in `app/robots.ts`, so the pointer route is not crawlable
and no URL moved: the sitemap is unchanged at 29,151.

*The Latin scan is precomputed, and the ranking is unchanged by measurement.*
`rank()` in `lib/services/latin-lexicon.ts` used to call `soundKey()` on every
record's lemma and transliteration inside the per-query pass — roughly 92,000
`NFD`-and-regex folds for one search — so a `Laudem` lookup paid ~1.4 s in the
scan and a no-match query ~2.3 s. `rankIndex()` now builds the query-independent
half once (`lemmaSound`, `translitSound`, `phoneticSound`, lowercased id/lemma/
transliteration/definition, and the head sentence as a `|`-wrapped string), and
`bestSoundKeyDistance` (`lib/services/phonetic-match.ts`) takes the stored keys
directly instead of re-deriving them per comparison. `entries()` and
`curatedEntries()` are memoised, `getLatinLexiconEntry` reads an id `Map`, and
the no-query branch sorts a copy (`frequencyOrder()`) rather than the shared
`entries()` array in place — the old in-place sort was a latent bug that could
reorder the array under a concurrent caller. **Do not change the ranking rules,
the `rank < 9` cutoff, the curated-first tiebreak or the order** without
re-measuring: the change was accepted only because 15 queries (`Laudem`,
`laud`, `verbum`, `the`, `xyzzy`, `zzzzqqq`, `a`, `x`, …) and both browse
windows returned identical id sequences against a from-scratch reimplementation
of the old `rank`. Measured in-process after the change: `Laudem` 27 ms,
`zzzzqqq` 4 ms, `letter=a` 2 ms, `getLatinLexiconEntry` 1 ms; end to end
through `searchLexiconAcrossLanguages`, `Laudem` **3,510 → 852 ms**,
`zzzzqqq` **3,855 → 821 ms**, and `love` unchanged at 853 ms. The worst case is
now bounded by the three Strong's lexica (~0.82 s), not by the 46,255-form
corpus.

**Dated correction, 2026-12-05, what a lexicon search's latency actually is
(after the paragraph above).** The paragraphs above leave the impression that
the remaining ~1.5 s a lexicon search takes is CPU in the ranking pass. It is
not, and a measurement taken during this pass nearly turned that impression
into code. The honest decomposition, measured on `9f79c2f`:

- **Ranking is cheap.** — **RETRACTED, see the next correction.** The figures in
  this bullet were measured against a working tree that a concurrent writer kept
  restoring to a memoised state, so "clean tree" was assumed rather than
  checked. The ranking pass is **287 ms** without the memo and **11.5 ms** with
  it. The bullet as written is false; do not act on it.
- **The catalogue load is transport, not query time.** A cold process reads the
  corpus in 1,000-row pages: **6** requests and ~641 ms for Greek, **9** and
  ~835 ms for Hebrew, then caches in-process for ten minutes
  (`CATALOG_TTL_MS`). Measured against the same host on one connection, a query
  matching **zero rows** and returning 2 bytes still costs **21–35 ms**, and a
  107-byte GET costs 81 ms — so the 1,000-row scan is indistinguishable from
  free. What the paged read adds tracks its ~290 KB JSON payload (≈40–60 ms
  above that floor); 5,599 Greek rows cost ~1.7 MB over six requests. A new
  TCP+TLS socket is 24–51 ms. The cold cost is therefore `requests × (fixed
  ~25 ms + payload)`, and any future saving must come from **fewer requests or
  fewer columns**, not from the matcher.
- **What the reader sees** is that cold load on a fresh serverless instance plus
  the edge, which is why `/api/lexicon` measures ~1.5–1.9 s in production while
  the same call is 15 ms warm in-process. It is not a regression from the
  2026-12-05 Latin work (the two routes move together), and it predates it.

**Dated correction, 2026-12-05, the ranking pass is not 11.5 ms (after the
paragraph above).** The paragraph above records **11.5 ms** for
`rankLexiconEntry` over the 5,599 Greek rows and advises against a memo. That
figure is not reproducible on `2af883f` with the estimator it names. The same
measurement — `rankLexiconEntry` over every catalogue row, **best-of-12**, one
fresh `tsx` process — is **284.2 ms** for Greek `logos`, **278.8 ms** for the
miss `zzzzqqq` (both over 5,599 rows), **473.0 ms** for Hebrew `chesed` (8,723
rows), and a complete warm `searchLexiconCatalog` is 283.8 / 476.4 ms.
Instrumenting `soundKey` with a global counter measures **61,570 calls** in one
Greek search and **95,777** for Hebrew `chesed`, over only **11,053** distinct
strings, while the fold costs **55.9 ms per 11,053 calls** in plain JavaScript:
the cost is the fold, reached five to six times on the same row, not the
estimator and not a build artefact.

`soundKey` and `foldTransliteration` are therefore memoised through
`createStringMemo` (`lib/services/string-memo.ts`): **131,072** entries each,
insertion-order eviction, a miss past the cap folded normally, and inputs longer
than 200 characters folded but not held. Measured after: Greek **12.5 ms**, its
miss 10.0 ms, Hebrew **51.9 ms**; warm `searchLexiconCatalog` 12.5 / 51.6 ms.
The four catalogues occupy **76,362** distinct sound-key strings and the same
number of fold strings (25,817 Strong's plus 50,545 Clementine), costing
**2.9 MB** of `heapUsed` at that occupancy (≈20 bytes per entry, measured with
`--expose-gc`); both caps full would be ≈5.2 MB.

Equivalence, measured between `2af883f` and the change: 58 queries × 4 languages
fully paged at 80, 26 `letter=` windows × 4 languages, the no-query order per
language, and `rankLexiconEntry`'s tier/rule/alias for every row of nine queries
(three per language) compare **448,341 values with 0 differences**.
`tests/services/string-memo.test.ts` pins the cap, the long-input bypass and
the cached repeat. The 2026-12-05 snapshot run was taken while `selectWords`
still fell back to `BASIC_SELECT` (no `phonetic`) on a read error: exactly two
Aramaic rows match `dabar` only through that column, so a concurrent fallback
manufactured four differences while both runs repeated sequentially were
identical. That fallback was replaced on 2026-12-06 (see the correction below),
so the concurrent-run caveat no longer applies.

**Dated correction, 2026-12-05, how the incorrect 11.5 ms figure was produced
(after the two paragraphs above).** The "ranking is cheap" bullet above was not
a bad estimator or a build artefact; it was a measurement taken against the
wrong tree. Two workers and the coordinator were editing the same checkout, a
memo was written, reverted, and restored several times within a few minutes,
and the coordinator then measured "a clean tree" without checking a file hash at
the moment of measurement. Every low figure in that window (11.5 ms per pass,
10–16 ms per search) was a memoised tree; every high figure (285–308 ms) was a
plain one.

A paired A/B on an idle machine settles it, and is the method to repeat — two
git worktrees, the script run alternately in each, three rounds:

| tree | warm `searchLexiconCatalog(greek, 'logos')` | `rankLexiconEntry` over 5,599 rows |
| --- | ---: | ---: |
| `2af883f` (no memo) | 285.3 / 285.5 / 286.1 ms | **287.1 ms** |
| `2e2d28c` (memo) | 11.6 / 11.7 / 11.8 ms | **11.5 ms** |

So the fold is real, ~24× on a warm search, and the memo above stays. The
reusable rule: **before quoting a timing, confirm what is actually on disk** —
`git status --porcelain` plus a `shasum` of the file under test, at the moment
of the run, not before it. The "cold cost is transport" section below is
unaffected: it was measured against the database directly and does not depend
on this module.

**Dated correction, 2026-12-06, the cold catalogue read is parallel and narrow
(after the numbers above).** `lib/services/lexicon-catalog.ts` read its cached
catalogue one 1,000-row page at a time, each page carrying the grammar columns
and `cognates` that `mapEntry` discards. `loadCatalog` now asks the first page
for the table total (`count: 'exact'`, read from `content-range` at no extra
request), reads the remaining pages with `Promise.all` and concatenates them in
page order; `TABLES` gained a `catalogSelect` naming only the eight columns
`mapEntry` reads, and `searchLexiconCatalog` uses it too. Measured on an
identical machine against a `8956163` worktree, alternating: Greek read wall
529 → 226 ms (payload 2.88 → 1.78 MB), Hebrew 1,057 → 439 ms (7.40 → 6.12 MB);
warm ranking unchanged at 13 ms / 55 ms. Production `/api/lexicon` for Hebrew
went from a 3.02 s first request to 0.70 s, with warm requests at 0.25–0.32 s.

Two invariants this pass established, both easy to undo by accident:

- **`getLexiconEntry` must keep the full `select`.** The entry page renders
  `grammar` from `gender`/`grammatical_case`/`tense`/… and `cognates`; narrowing
  the shared select would silently empty that block on every entry page. The
  catalogue read narrowing is only safe because `mapEntry` projects to
  `LexiconEntry` and the raw row is discarded.
- **1,000 rows is the page size a catalogue read must use.** PostgREST's
  `db-max-rows` caps the response, so a wider `Range` still answers with 1,000
  rows (measured: `Range: 0-19999` → 1,000). A page size above the cap would
  make the page count wrong rather than larger.

The parallel path returns `null` on a missing count or any failed page, so the
sequential read runs instead of a truncated catalogue being cached. Verified
byte-identical to `8956163` over the full catalogues (Greek 5,599 rows, Hebrew
8,723, Aramaic 641; sha `a304274c` / `6338bf32` / `0b10d1a1`), ten direct
queries including a letter window and a numeral, six cross-language fan-outs and
four entry pages with their grammar. Gates: tsc clean, **4,733 tests in 315
files**, lint 60/248, SEO 154, sitemap **29,151** / md5 `48751bd1…`. Evidence:
`198a2c8`.

**Dated correction, 2026-12-06, the catalogue fallback is complete and a failed
page fails closed.** The `BASIC_SELECT` fallback is removed. `selectWords`
retries the **same** per-language complete row — `catalogSelect` for the cached
catalogue, `select` for the entry page — and logs the retry, so a failed wide
select can no longer drop `phonetic` or `semantic_domain` from the mapped entry,
or empty an entry page's grammar block. A genuinely absent column is handled by
the per-language projections themselves: they name exactly what that language's
catalogue and entry page read, so the fallback has nothing legitimate to drop.
(The live `aramaic_words` table does carry a `semantic_domain` column, with 2
non-empty rows, but the Aramaic projection has never selected it — its entry
page shows `usage_context`, not a Domains block — so adding it to either read
would move the normal-path bytes to show a field Aramaic entries have never
displayed.) The sequential read now
returns `null` on any page error instead of the rows read so far, and
`readCatalogInParallel` returns `null` above `CATALOG_MAX_ROWS`; `loadCatalog`
returns `null` and caches nothing, so a short list can never be served as a
complete catalogue. Phrase search throws (its route answers 500 with a retry),
and the heard-word surface reports `corpus-unavailable` when the Hebrew
catalogue it gates on cannot be read; a failed Greek read there is logged by
`loadCatalog` and reads as an empty Greek list. Word search returns its existing
error channel except for a bare numeral, which is an exact id read and still
answers. Normal-path catalogues are byte-identical to `c1d9aad` (Greek
5,599 `a304274c…`, Hebrew 8,723 `6338bf32…`, Aramaic 641 `0b10d1a1…`), measured
from a `c1d9aad` worktree with `git status --porcelain` and the catalogue file's
`shasum` recorded at each run. `tests/services/lexicon-catalog-fallback.test.ts`
has 9 tests: 7 fail on `c1d9aad` (the two that pass are the empty-table and
bare-numeral guards), and all 9 pass after.
Gates: tsc clean, **4,742 tests in 316 files**, lint 60/248, SEO 154, sitemap
unchanged at 29,151. Evidence: `docs/OPEN_TASKS.md`'s closed entry and the
commit that carries this correction.

**Dated correction, 2026-12-03, Ask conversation addresses (after the numbers
above).** `/study` is the Ask surface now and canonicalises to `/`; a stored
thread has its own address `/study/<uuid>` — `noindex, follow`, no canonical,
and absent from the sitemap (29,156 entries when this was written; 29,151 after
the 2026-12-04 deletions below). The `/study?mode=language&q=…` family
recorded above stopped being an `href` on 2026-11-24: `components/lexicon-entry.tsx`
renders it as a GET `<form action="/study">`, so the URL is still produced on
submission but no crawlable link carries it. The one sitemap address the Ask
work added is `/docs/ask-modes` (the +1 in the determinism paragraph above), so
the total is unchanged by the section below.

## The Ask surface (measured 2026-12-03 at `e34e1a8`)

This file had no Ask section before this one, although Ask is now the product's
most-changed area and its contracts are easy to weaken without a failing build.
The route is `app/api/chat/route.ts`; the model side is
`lib/services/general-chat.ts`, `general-tools.ts`, `general-verification.ts`,
`study-chat.ts`, `study-context.ts` and `study-interpretation.ts`. The
statements below were measured on `e34e1a8` and its audits:
`docs/audits/2026-12-03-ask-question-battery.md` (the 40-turn battery),
`2026-12-02-packet-voice.md`, `2026-12-02-chat-turn-latency.md`,
`2026-11-30-topic-passage-retrieval.md`, `2026-12-02-cross-turn-packet-reuse.md`
and `2026-12-03-sitemap-determinism.md`.

### The modes

`STUDY_MODES` is `['general', 'study', 'prepare', 'language', 'exegete']`
(`lib/services/study-context.ts`), and `POST /api/chat` defaults to `general`
in its Zod schema; the client's `MODE_VALUES` also defaults to it. `exegete` is
the fifth mode and the only one whose answer is a table; see
"The Exegete mode" below before changing it.

- `general` — no packet. The model calls five tools over at most three
  retrieval rounds (`GENERAL_MAX_ROUNDS = 3`), three accepted calls per round, a
  20 s retrieval budget, a 6 s per-call ceiling and a 26,000-character evidence
  cap; the final answer gets its own 25 s (`GENERAL_FINAL_TIMEOUT_MS`). A
  measured turn makes two to four model calls. The tools and their sources are
  `search_scripture` → `cached_translations` (the stored AIV English
  renderings), `read_passage` → `BibleDataService.getChapter`/`getVerse` in the
  reader's edition (a whole AIV chapter now reads from the stored corpus — see
  below), `find_cross_references` → `cross_references`,
  `lookup_word` → `greek_words`/`hebrew_words`/`aramaic_words` (through the
  packet builder's own matcher, not `cached_translations`) and
  `search_church_writers` → `historical_texts`. Tool results are the only
  scriptural evidence the reply may quote.

  `searchChurchWriters` (`lib/services/general-tools.ts`) splits the model's
  query into content terms and ANDs them; only when that returns nothing and
  there are at least two terms does it widen to an OR and rank by terms matched
  (whole word before substring), an exact-phrase bonus, body before work title.
  A writer the reader names, or the model passes as `author`, resolves against
  `historical_texts.author` — never `translator` — and filters the read, with
  the matched name word dropped from the body terms; a miss resolves to no
  filter, so a misspelling cannot return zero rows. The 4-row /
  420-character budget is unchanged. It is the shape `topicQueryPlan` in
  `study-context.ts` already uses for packet modes: all terms first, widen only
  on a miss.
- `study`, `prepare`, `language` — packet-primed. `buildStudyPacket` assembles a
  passage (a named verse or chapter, or up to eight topically ranked verses), a
  lexicon slice and cross-reference rows, and `study-chat.ts` sends one model
  call. `language` is the word-entry packet and deliberately gains no topical
  passage. General is the only mode that stores no packet. Within the packet
  group, `study` is the close reading (passage, words, cross-references),
  `prepare` is the preaching/teaching scaffold, and `language` is the word
  entry.

### A named chapter in AIV is read from the stored corpus

AIV has no public-domain document and no provider (the translation route is the
writer, not a read path), so a whole chapter in AIV used to have no read at all:
the public-domain map has no AIV id and `fetchAivVerse` refuses a reference
without a `:`. *What does Genesis 1 say?*, *Walk me through Genesis 1* and *What
happens in John 14?* therefore returned no passage, and general mode's
`read_passage` answered the same miss.

There is exactly **one** AIV chapter assembler in this repo, and it is the
reader page's: `buildChapterPassage` in `lib/services/chapter-passage.ts`
(`loadChapterPassage` cached, `loadChapterPassageUncached` for callers with no
Next request context). `BibleDataService.getChapterRead` delegates to it and
converts `ChapterPassage` to the chapter shape once at the boundary; do not
write a second assembler. Reuse of that service is what keeps a chapter in Ask
and the same chapter on `/read/<book>/<chapter>` from disagreeing about which
verses are missing, duplicated or withheld.

Two contracts, and neither lies:

- **`getChapter`** keeps its bare `Array<{ verse, text }>` contract and answers
  a chapter only when nothing is missing and nothing is a repeated rendering. A
  verse list has no place to say "verse 68 is absent", and its callers print it
  as the chapter, so a short list would be the silent truncation this repo
  forbids.
- **`getChapterRead`** returns `{ verses, missing, duplicates }` so
  `buildStudyPacket` can serve the chapter and name the gap in the packet
  `note`. A cache that could not be read (`aivStatus` `read-failed` /
  `unconfigured`) is **not** a gap: both methods return `null`, because saying
  the text does not exist when the store could not be read is a false claim.

Measured over all 1,189 chapters through the reader service on 2026-12-07:
1,186 complete, 1 with a withheld verse (Nehemiah 7:68), 1 with a verse never
stored (Romans 16:26-27), 1 with a duplicate rendering (2 Corinthians 13:13 is
verse 12's text), 0 threw. A duplicate is named as a duplicate, never as a
missing verse. A chapter shortened by `CHAPTER_TEXT_CAP` keeps its existing
"was shortened to fit this reply" sentence and reports no gap.

AIV is the only edition this path assembles. Every other edition keeps its own
provider, and nothing here ever relabels one edition's text as another.
Evidence: `docs/audits/2026-12-07-aiv-chapter-reads.md`.

The migration that admitted the fourth mode is
`supabase/migrations/20261130120000_general_chat_mode.sql`. The live constraint
was re-read on 2026-12-03:
`CHECK (mode = ANY (ARRAY['general','study','prepare','language']))`, and
`study_messages.metadata` is `jsonb not null default '{}'`. The migration's own
column comment still says metadata is "Empty for the packet-primed study modes";
that is stale — since `72a8016` the route writes a `verification` block for
every mode (and, in general, its retrieval and next-step fields too). Trust
`app/api/chat/route.ts`, not that comment.

The 2026-12-03 battery ran 40 turns on `aa7adfb`, before the fixes in
`e34e1a8`: 35 `good`, 2 `wrong`, 3 `off-topic`, 0 `thin`, 0 `refused`, 0
`crash`. Both wrong turns were general answers that quoted Scripture before
any tool call; `general-chat.ts` now retries such a draft once with
`UNGROUNDED_NUDGE` and refuses rather than storing a second one
(`UNGROUNDED_REFUSAL`), while a question with no scriptural subject still
answers in round one. The three off-topic turns are one retrieval shape: the
Psalm 23 turn is closed by `BOOK_NAME_ALIASES`, and the two marriage turns are
the lexical-retrieval defect recorded in `docs/OPEN_TASKS.md`, not a regression
in the contracts below.

### The verification contract (do not weaken)

Every asserted scriptural reference and every asserted quotation, within the
caps below, is checked against the evidence the turn actually retrieved, and
the result is stored beside the reply at `study_messages.metadata.verification`.
The verifier is `verifyGeneralAnswer`
(`lib/services/general-verification.ts`). General mode passes the turn's own
accumulated evidence; the packet modes pass `packetEvidence(packet)`. It
annotates; it never deletes or rewrites a sentence, because the unverified claim
is evidence for the next reader.

The stored shape has two overall statuses and three statuses for each kind of
claim:

- `status: 'verified' | 'partial'` — `verified` only when `unverified` is empty
  **and** nothing was left unexamined: `unchecked.references` and
  `unchecked.quotations` must both be zero. There is no third status, no
  `failed` and no `skipped`.
- `references`: each is `retrieved` (a chapter or verse text was read),
  `linked` (a cross-reference row was returned without text) or
  `not_retrieved`.
- `quotations`: each is `matched` (the words are a run of retrieved text),
  `reader` (the reply quotes the reader's question, which is not a scriptural
  claim) or `unmatched`.
- `unverified` lists only the `not_retrieved` references and `unmatched`
  quotations; `checked` counts the claims the verifier examined; `unchecked`
  counts the references and quotations extraction found beyond the caps.

The verifier examines at most **24 references and 16 quotations per turn**
(`REFERENCE_CAP` / `QUOTATION_CAP`). Extraction runs over the whole reply first:
a claim beyond a cap is counted in `unchecked` and forces `partial`, so a reply
that asserts 30 references cannot be `verified` on the strength of its first 24
(measured 2026-12-06: 26 retrieved plus four fabricated coordinates, `checked`
24, `unchecked` 6, `partial`). The caps are a cost bound, not a truncation
policy; raising them moves the hole rather than closing it. Quotations are
filtered to citation-shaped claims (`looksLikeCitation`) **before** the cap, so
a rhetorical phrase neither consumes a slot nor counts as unexamined.

The extraction is deliberately conservative and must stay so: a reading
instruction ("read Matthew 18:21–35") is not a citation, a suggested prayer or
a rejected phrase is not a quotation, a quotation needs a citation cue or a
reference beside it (`looksLikeCitation`), an ellipsis is checked as its
segments, and a line-leading `Book chapter:verse` label is stripped before a
quotation that legitimately spans two verses is matched (`normalisePassage`).
Loosening any of these turns a faithful reply red; tightening them without the
audit's evidence turns a real invention green. The documented open case is a
rhetorical quotation flagged `partial` with no wrong claim, recorded in
`docs/OPEN_TASKS.md`.

**A `Name chapter:verse` naming a book outside the corpus is a claim, not
silence (2026-12-06).** Both reference patterns require a book the corpus
holds, so a reply citing `Nephi 3:14`, `Hezekiah 4:9`, `Melchizedek 12:1` or
`Gospel of Thomas 12:3` was not extracted at all and certified `verified`
against the rest of its evidence — a green badge on a book that does not exist.
`UNKNOWN_REFERENCE` now catches the shape and reports it `not_retrieved`, so it
is named as untraceable and the turn is `partial`. Four guards keep it from
crying wolf and must not be removed:

- `bookFromTitle` resolves an expanded canonical title to its book, because
  "the Gospel of John 3:16", "the Letter to the Romans 8:1", "the Acts of the
  Apostles 2:38" and "the First Epistle to the Corinthians 13:4" are claims
  about books the corpus holds. Measured on the first version, which lacked
  this: "The Gospel of John 3:16 says God so loved the world" produced a
  spurious `Gospel of John 3:16` beside the retrieved `John 3:16`, so a
  faithful reply that spells a title out got a caution line and lost a cap
  slot. An ordinal is kept, not dropped (`First Epistle to the Corinthians` is
  `1 Corinthians`), and a roman numeral ordinal is folded the same way
  (`I John 4:8` is `1 John 4:8`; without the prefix the bare loop reads it as
  the Gospel of John and credits the wrong passage, so the misread entry is
  removed when the ordinal title resolves).
- `NON_BOOK_HEADS` rejects document furniture (`Table 3:14`,
  `Section III 3:14`), a language label (`Hebrew 7:1 is English 6:13` names a
  versification, not two books), and an all-capital token is skipped as an
  acronym; a leading article is judged on the word after it, so "the Gospel of
  Thomas" is examined as "Gospel".
- `bookFromTail` credits the longest resolvable tail of a name, so "the
  Septuagint of Genesis 1:1" is a claim about Genesis 1:1 rather than an invented
  work, and `credited` skips any span a canonical match already read, so
  "Song Of Songs 1:1" is one citation and never also "Songs 1:1".
- `workWasRead` marks a citation the turn actually retrieved — a patristic
  `Confessions 3:14` when `historical_texts` returned that work — as `linked`
  rather than an invention, because the coordinates cannot be checked against a
  Scripture index.

The tail and span rules were measured, not anticipated. A scan of 8,616 prose
chunks across `AGENTS.md`, `docs/audits`, `docs/research`, `app`, `components` and
`lib` found **83 distinct** unresolvable shapes in the first version and **35**
after: the four fragment classes above (`Songs 1:18` from "Song Of Songs 1:18",
`Septuagint of Genesis 1:1`, `English 6:13`, `Earth 1:50` from "1:50m") are
gone, and what remains is the four fabricated citations this section documents
as examples, out-of-range coordinates the audits discuss (`Genesis 51`,
`Matthew 30:11`, `Psalms 158`, `James 982`), and documentation artifacts (a
`Daily 05:47 UTC` timestamp, an `Book 1:1` schema name in backticks). No
plausible reply citing a real book is flagged by this measurement.

Documentary prose is a proxy for the replies this verifier actually sees, so the
same check was run on the real captured model drafts in
`tests/fixtures/commentary-claims.jsonl` and `tests/fixtures/runtime-claims.jsonl`
— 521 blocks, 91,059 characters of model prose about Scripture. It extracted
**183 claims, 27 distinct**, and reported **0** unresolvable shapes: every
citation in those drafts names a real book. That is the closest measurement to
live behaviour available offline; it is not a measurement of stored production
replies.

The detector is deliberately incomplete: it matches a name, not an arbitrary
`X chapter:verse`, so a fabricated book whose name is lowercased or glued to a
sentence word is still invisible, and a title phrase like "the Sermon on the
Mount 5:3" can be read as a name. Do not present it as proof that a reply cites
only real books.

The one-string rule is the load-bearing part of streaming. `askDeepSeekStream`
and `requestChatStream` accumulate every provider fragment into `buffer` and
return `buffer.trim()`; `createAnswerSink` emits exactly the characters of that
trimmed string (leading whitespace dropped, each whitespace run held until the
next non-whitespace character), so the concatenated deltas equal the stored
string for any chunk boundary. The route verifies the same `answer` value it
inserts in `persistTurn`, and the final SSE event carries the inserted assistant
row, so the client replaces the growing bubble with the stored text. This is
structural, not a post-hoc comparison. Do not verify a retried, regenerated or
otherwise different string from the one the reader saw.

A dropped connection during generation stores nothing when the runtime delivers
the abort. `runTurn` receives `req.signal`, the provider call aborts, and after
it returns `POST /api/chat` checks `req.signal.aborted` and throws before
`persistTurn`; the catch deletes a conversation created for the failed turn. A
stored assistant row therefore always means a finished turn whose verification
ran (the grade may still be `partial`). Do not persist partial text, and do not
write a row before verification.

**Dated correction, 2026-12-03, disconnect semantics (after the paragraph
above).** The abort contract is real where the runtime fires it, but Vercel
does not fire it on a client disconnect, so "a dropped connection stores
nothing" is false in production and the paragraph above overstates it. Measured
on a local production build (`next start`, the same route, probe
`scripts/tmp/abort-probe.mjs`): a streamed general turn aborted at its first
delta answered `aborted=true`, threw, deleted the conversation created for the
turn, and wrote no row. On deployed `62aa31c`, a browser reload 2.7 s into the
same kind of turn persisted a complete `verified` row 2.85 s later: the
invocation was not cancelled, so `req.signal` never aborted and the handler had
nothing to honour. The platform decides whether a disconnect cancels a
serverless invocation; this handler cannot make it. The guarantee that holds on
both is the atomicity one, not cancellation: a stored assistant row is always
the complete answer, verified against the same text the client was sent, never
a fragment — no partial text is persisted and no row is written before
verification. A disconnect therefore leaves the page closed while the turn
finishes and is available in Your studies. Do not restate the cancellation
claim without re-measuring the platform.

The grounding rule is part of the same contract in general mode: a draft that
asserts a reference or a quotation while no evidence has been read is not
returned. It is sent back once with an instruction to call a tool; a second
such draft is replaced with `UNGROUNDED_REFUSAL`. A question that asserts no
Scripture still answers in its first round, so the mode does not force a Bible
search onto "What is the capital of France?".

### The Exegete mode (measured 2026-12-06 at `5820f04`)

`exegete` answers checklist questions ("what are all the qualifications of the
Christ, and where did he meet them?") with a **server-built table** beside short
prose. It exists because the prose contract, not the loop budget, is what stops
a survey from becoming a list: at 9 rounds / 5 calls per round / 90 s / 4,000
output tokens the model made **3 rounds and 4 calls and wrote a shorter answer**
(2,755 chars) than the shipped 3-round run (3,438). Do not "fix" Exegete by
raising `GENERAL_*`; that was measured and it does not work.

Two model calls per turn, three in `deep`: one proposes categories and candidate
references, one writes the lead and closing. The table between them is built by
`buildExegesisRows` from the read record.

**The model cannot write a table cell.** `cellFor` (`lib/services/exegesis.ts`)
returns `evidence.texts[reference].text` and nothing else; a proposal naming a
reference that was not read is dropped with `reason: 'unread-reference'` and
never rendered. `verifyEvidenceTable`
(`lib/services/exegesis-verification.ts`) then re-checks each cell for exact
normalised equality against the evidence, recomputes `pairing` and
`linkStrength`, and resolves place/time. A text that does not match is
**dropped**; a wrong pairing or date is **repaired** and named in `repaired`.
`status` is `verified` only when both lists are empty. There is no cap: it is
O(rows) equality, not extraction, so unlike the prose verifier it must not
truncate. If a future variant puts the table back into `content`, this guarantee
is gone.

**Place and time are tagged, never inferred.** Each cell is `event` (from
`biblical_events`), `reader` (claimed in the curated index) or `none` ("not
stated in the text"). An event is only allowed when the curated row sanctions
it (`eventHint`); otherwise `notAllowed` is set and the cell is repaired. This
is load-bearing: the prototype attached the Bethlehem birth to the virgin
*conception*, which Luke 1:26 puts in Nazareth. Proximity is not evidence.

**The prose is verified separately** against `tableProseEvidence(table)` by the
same `verifyGeneralAnswer`, so a composer naming a reference outside the table
is caught by the existing contract rather than by a second mechanism. Streaming
uses `createAnswerSink`, returns exactly the streamed string, and never retries
after deltas — the one-string rule is unchanged.

**`cross_references` is read directly** for the pairing edges
(`readExegesisCrossReferences`), so an Exegete turn neither generates nor
persists cross-references. That is why the read/write split above matters to
this mode.

**The mode CHECK now lists five modes (applied 2026-12-15).** The migration
`supabase/migrations/20261206120000_exegete_mode.sql` was applied on 2026-12-15
through the Supabase Management API (`/v1/projects/quxkresmbyfgfzaemadj/database/query`)
and stamped in the ledger as `version 20261215071211`, `name
20261206120000_exegete_mode`. The live `study_conversations_mode_check` now
reads
`CHECK ((mode = ANY (ARRAY['general'::text, 'study'::text, 'prepare'::text, 'language'::text, 'exegete'::text])))`,
and the `study_messages.metadata` comment is updated. The fallback in
`lib/services/study-mode-storage.ts` remains as defence in depth for any
environment where the constraint still lists four modes: a turn tries
`mode = 'exegete'`, catches SQLSTATE `23514` on
`study_conversations_mode_check`, and stores under `general` with
`metadata.exegesis.storage = { requestedMode, storedMode, fallback, reason }`.
`components/study-chat.tsx` renders the table from
`message.metadata.exegesis`, **not** from the conversation's mode, so a reloaded
thread keeps its table. Do not move that render behind a
`mode === 'exegete'` check: it would blank every thread stored under the
fallback.

The curated index is `lib/services/exegesis-index.ts` (17 standard rows). It is
curated because the corpus has **no prophecy → fulfilment relation** — no
column in any of 92 tables, and `fulfillment` is empty by design (see above).
`scripts/verify-exegesis-index.ts` re-reads all 34 references and checks the
texts, joins and event hints. Tests:
`tests/services/exegesis.test.ts`, `tests/services/exegesis-verification.test.ts`,
`tests/services/study-mode-storage.test.ts`,
`tests/components/exegete-evidence-table.test.ts`, and
`tests/api/chat-route-exegete.test.ts` (the handler branch: `exegete` reaches
`askExegete` with its depth, the stored row carries `metadata.exegesis`, a
`23514` falls back to `general` with the table still stored, and an unrelated
insert error is **not** swallowed as a fallback). The live database, the real
PostgREST error shape and the browser are still untested; do not claim the
mode is end-to-end verified without a signed-in run.

### Cross-references: a read never writes (2026-12-06)

`BibleDataService.getCrossReferences` generates on a cache miss but **persists
nothing**. It used to save every generated row from a request that only
displayed it, and the cost was measured: five page views of
`/search?q=<verse>&tab=crossrefs` wrote **50** rows with
`source = 'api_generated', verified = false`, and a crawl did the same on every
cold instance because `CROSSREF_TTL` is per process. That path is what produced
six mistyped `fulfillment` rows. The write is now a separate named method,
`persistGeneratedCrossReferences`, reached only through
`POST /api/admin/cross-references/regenerate`, which fails closed (503 when
`AIV_REGENERATE_SECRET` is unset, else 401) on the `x-aiv-regenerate` header
`/api/translation/ai` already uses. It is deliberately **not** an option on the
read, so a display caller cannot turn a read into a write by passing a flag. A
signed-in reader is not enough authority: the row is unverified model output in
a shared corpus and there is no review UI. Evidence:
`tests/services/cross-reference-read-no-write.test.ts` (it waits out the old
fire-and-forget before asserting zero upserts, so it fails on the pre-fix tree).

`connection_type = 'fulfillment'` is reserved for **curated** rows. The
generated vocabulary is `direct-quote`, `allusion`, `thematic` and `parallel`;
a model that still emits `fulfil*` or `prophecy` is stored `thematic` with its
claim and reason kept in `cross_references.notes`
(`mapGeneratedConnectionType`, `demotedConnectionTypeNote`). A machine cannot
tell a prediction from shared imagery — "The LORD is my shepherd" is not a
prediction of John 10:14, and an OT-source/NT-target test would bless it — so
the type is not offered to the generator at all. A curated row is identified by
`source = 'curated'`; the save path writes it. Measured after the 2026-12-06
reclassification: `fulfillment` **0** rows and `source = 'curated'` **0** rows,
so the type is vacant rather than populated, while the connections themselves
survive under `thematic`. An operator wanting it populated must write the
curated pairs explicitly. Evidence:
`docs/audits/2026-12-06-fulfillment-connection-type.md`.

### Streaming

`POST /api/chat` with `stream: true` answers `text/event-stream` with `delta`,
`final` and `error` events (`Cache-Control: no-cache, no-transform`,
`X-Accel-Buffering: no`). Without `stream` the route returns exactly the JSON
turn it always returned. The client sends `Accept: text/event-stream,
application/json` and falls back to `response.json()` whenever the content type
is not `text/event-stream` or the body is absent, so a proxy that drops the
header degrades to one JSON answer rather than losing the turn. General mode
streams only its final answer; its retrieval rounds carry tool arguments, not
reader-visible text, and a general turn that answers in its own round is sent
as one delta.

TTFT is the only latency claimed. Median of three runs, warm-up discarded:

| mode | non-streamed total (audit median) | streamed TTFT |
| --- | ---: | ---: |
| `study` | 6.71 s | 2.08 s |
| `prepare` | 8.88 s | 2.52 s |
| `general` | 10.85 s | 5.42 s |

The streamed total is **not** claimed faster than the non-streamed total; the
turn still takes as long or slightly longer, and general mode's TTFT includes
its retrieval loop. The original estimate of 0.3–1 s to first token was
optimistic: the provider's first chunk is 2.08–5.42 s away on the measured
machine. Do not quote a total-time win from streaming.

### Topic retrieval

`loadTopicPassage` (`lib/services/study-context.ts`) is the topic branch of
`buildStudyPacket`. It runs only when the question names no passage, chapter or
verse; an explicit reference takes the named-passage path, and `language` never
takes the topic branch. Retrieval and ranking stay AIV over
`cached_translations`; only the displayed words may change edition.

- **Query plan.** The anchor phrase is read first; up to two fallbacks are read
  only when the phrase has no candidate (`TOPIC_QUERY_CAP = 2` caps the
  fallbacks, not the total, so the phrase is never traded away). The five theme
  reads `born`, `said`, `died`, `crucified` and `rose` run as AND reads with the
  anchor, 60 candidate rows each, in the same batch as a gated arm read. The
  anchor candidate ceiling is 1,000 rows (`TOPIC_CANDIDATE_CAP`); the packet is
  capped at eight verses (`TOPIC_VERSE_CAP`), packed by `wholeVersePassage` to
  3,500 characters (`VERSE_TEXT_CAP`).
- **The read is ordered, because a cap needs a total order.** `readStoredVerses`
  (`lib/services/general-tools.ts`) ends in `order by reference, created_at, id`
  before its `limit`; without it the capped window was whatever the plan
  returned, so a broad term answered a different packet per process
  (`the word of God` alternated its eighth verse between `1 Samuel 20:12` and
  `2 Kings 6:15`). `reference` is always present, groups a referenced
  duplicate, and is the leading column of the live unique index
  `(reference, source_language, ui_language, translation_style,
  generation_mode)`; `created_at` makes the duplicate pick
  `(reference, created_at)`, the same row `readStoredVersesByReference` and the
  reader page keep; `id` makes the order total. **`reference` sorts textually,
  so a match set above the 1,000-row cap windows the canon's early-alphabet
  books** — measured, not accidental, and the ranking re-ranks the window
  afterwards (`The LORD our God` at a 40-row cap no longer reaches
  Deuteronomy 6:4). Do not replace the order with `id` alone: it measures ~127
  ms slower on the same read and moves every broad packet. Cost is otherwise
  inside the connection's noise (median paired delta −99 ms over 23 interleaved
  rounds).
- **Word lists.** `TOPIC_LIGHT_WORDS` keeps auxiliary and light verbs
  (`happen*`, `feel*`, `deal*`, `allow*`, `should`, `do/does/did`, `know*`,
  `fall*` — `falling` anchored "my marriage is falling apart" on eight verses
  about falling to the ground), saying verbs, generic setting nouns
  (`thing*`, `people`, `world`, `time`,
  `bad`, `good`, `bible`, `scripture`), light activity verbs and the adverbs and
  function words the length rule misses. `TOPIC_SHORT_WORDS` is exactly
  `{die, sin, joy}`. `TOPIC_AMBIGUOUS_WORDS` is exactly
  `{love, loves, loved, loving, loveth}`; an ambiguous word is eligible but ranks
  below a concrete noun and cannot be the head that makes a phrase worth
  searching.
- **Request furniture.** Three lists keep the reader's request for an answer out
  of the query. `TOPIC_REQUEST_ARTIFACTS` names the deliverable — `sermon(s)`,
  `study/studies`, `talk(s)`, `lesson(s)`, `devotional(s)`, `homily/homilies`,
  `outline(s)`, `summary/summaries`, `overview(s)`, `introduction(s)`,
  `explanation(s)`, `reflection(s)`, `discussion(s)`, `word(s)` — and is
  furniture only in a question that also carries a `TOPIC_REQUEST_VERBS` form
  (`prepare`, `write`, `draft`, `give`, `make`, `create`, `build`, `plan`,
  `develop`, `help` and their inflections), which is furniture in that same
  condition. A lookup keeps its subject: `What does the Bible say about sermons
  in Acts?` still plans `["sermons", "acts"]`. `TOPIC_ANSWER_SHAPE_WORDS` is
  exactly `{short, brief, quick, concise, detailed, simple, basic, thorough,
  long}` and is furniture only when the next word is an artefact noun, so
  `a short sermon` drops `short` while `Why is life short?`, `long life` and
  `a short temper` keep it. The adjectives are not light words by measurement:
  `long` prints in 881 stored rows, `short` in 33, `brief` in 8. Dropping a word
  also removes the phrase it formed, because `topicPhrase` needs a selected term
  at one end, so `brief reflection` and `quick overview` are not searched as
  phrases either. Measured 2026-12-07: `Help me prepare a short sermon on the
  prodigal son.` planned `["prodigal", "short"]` and packed eight verses printing
  `short`; it now plans `["prodigal"]` and returns no passage, which is the
  documented outcome. A question whose only concrete term is a story name the
  corpus does not print (`prodigal son`) stays a gap; see `docs/OPEN_TASKS.md`.
  The same rule governs the packet's **lexicon slice**, not just the query:
  `questionTerms` calls the one `requestFurnitureMask` that `topicRetrievalTerms`
  uses, so `Write a brief reflection on suffering.` no longer ranks the chapter
  vocabulary against `write` (γράφω led the list) while its passage is
  unchanged. One function, two callers — a future edit to the class must not be
  duplicated in either. Greek and Hebrew words are never masked, because
  `questionTerms` is also how `trace bara in Genesis 1` names H1254. Evidence:
  `docs/audits/2026-12-07-lexicon-slice-furniture.md`.
- **The judged phrase.** A phrase is the longest contiguous 2–3 word run whose
  first or last word is a selected non-ambiguous term and every word is either a
  selected term or in `TOPIC_PHRASE_GLUE` (`allow*`, `feel*`, `know*`, `deal*`,
  `happen*`). So `allow suffering`, `find rest`, `holy spirit` (from "the Holy
  Spirit") and `burnt offering` qualify; `things happen` is rejected because
  neither end survives selection, and a question made only of light words
  returns no passage rather than a bad one.
- **The four measured folds.** Applied after ranking, as a substitution rather
  than an extra read (`TOPIC_FOLDS`, 16 forms): `die/dies/died/dying/dead` →
  `resurrection`, `pray/prays/prayed/praying` → `prayer`,
  `loves/loved/loving` → `love`, `grieving/grieve/grieved/grieves` → `mourn`.
  `die` is admitted by the selector but the query is `resurrection`, because the
  verb alone returns narrative deaths. There are four substitutions, not five;
  the tree and the audit agree.
- **Speech-act frames.** `discourseFrame` returns `report`, `petition`,
  `paraenesis`, `assertion` or `other`, tested in that order so a report quoting
  an imperative stays a report. `FRAME_WEIGHT` is `paraenesis +14`,
  `assertion +12`, `petition −14`, `report −14`, `other 0`; a stated
  `KEEPING_PROMISE` adds +10 on an assertion. The frame term applies only when
  `isNormativeQuestion` matches (or the question is the narrower
  `isPracticeQuestion`/`isAssuranceQuestion`); a subject lookup and a narrative
  question keep the pre-2026-12-02 ranking. The practice and assurance arms are
  each one extra filtered read inside the theme batch, never an unfiltered
  mentions sweep.
- **`THEME_MARGIN = 8`.** A theme may take its reservation turn only while its
  best remaining verse is within eight points of the packet's best; what the
  reservation does not reach is filled best-first afterwards, so the passage is
  never shorter than before. **`CHAPTER_CAP = 2`.** A later slot (never a
  theme's reserved first verse) may bring the packet to at most two verses from
  one book+chapter; the fill is retried with the cap off if the packet would
  otherwise be short, so the cap is soft in both directions.
- **The edition re-read.** For a non-AIV request the chosen references (up to
  eight) are re-read in the reader's edition before packing; an AIV request
  makes no second read and is byte-identical to the pre-edition path. ESV
  answers all eight in one batched `getVerses` request; public-domain editions
  reuse the memoised chapter document. The round has its own 8 s ceiling
  (`TOPIC_VERSION_READ_MS`).
  `passage.version` is the first edition actually served (`read.versions[0]`),
  or `AIV` when every re-read failed; `verseVersions` names the edition per
  displayed verse, `aivFallbackVerses` names the references shown in AIV because
  the edition could not supply them, and `mixedVersion: true` says the passage
  is not one label. A silent swap is refused (`isRequestedEdition`): an ESV
  request answered with plain WEB falls back to AIV and says so, and a
  documented stand-in keeps its marker (`KJV*`, not `KJV`). Never label AIV
  text as another edition. A verse the edition cannot supply keeps its AIV
  words and is marked per verse; it is not dropped and the ranking is not
  backfilled, because that would move the reference list below.

**Dated correction, 2026-12-03, the edition read is cached and overlapped.** The
re-read no longer pays a provider round on a repeat. `lib/services/edition-verse-cache.ts`
holds the answers process-wide, keyed `(version, reference)`, and
`BibleDataService.getVerses` reads only the misses. A public-domain edition is a
fixed helloao chapter document, so its entries have **no TTL** and leave only by
capacity eviction; ESV and every licensed or generated edition get a **one-hour
TTL** (`EDITION_CACHE_TTL_MS`, the hour `BibleDataService` already gives a
provider verse), because the text may be revised rather than the reference
moving, plus a 240-verse capacity and a six-verse-per-book ceiling — the
licence's 500-verse and half-a-book limits, six being half of the shortest book
(2 John, 13 verses). An entry is stored only when the provider's own `version`
names the requested edition, so a WEB answer to an ESV request and a failed
verse are never remembered, and the topic reader still checks the edition on
every hit, so a cache cannot return AIV text labelled as another edition. The
verse text is public and no reader data is held, so one reader's read serves
another; the cache is per process, so a serverless cold start re-reads.
`buildStudyPacket` also starts the round when the ranking picks the eight
references and awaits it only after the lexicon and the cross-references, so
about 300 ms of the 866–877 ms round overlaps that work; AIV makes no second
read and its packets are byte-identical (`12/12` full-packet hashes). Measured
warm ESV packets are 781 / 2,026 / 1,289 / 992 ms with **zero** ESV calls, and
`Can I lose my salvation?` sits at its 2,023 ms AIV floor rather than at a read
cost. Evidence: `docs/audits/2026-11-30-topic-passage-retrieval.md` (2026-12-03
sixth addendum). A shared durable tier was **measured and refused** on
2026-12-03 (seventh addendum): 2 of 73 stored packets complete beyond the
process cache, the read costs 32 ms against a 276–295 ms warm round, and only
licensed text would usefully be held, so do not build one without re-measuring
**packet-level** coverage.

**The ten byte-identical ranking guards.** One question per process (the packet
path degrades quietly under load, so a batched run is not a comparison), each
re-measured on 2026-12-03 and unchanged from the 2026-11-30/12-02 audits:

| # | question | unchanged reference |
| ---: | --- | --- |
| 1 | `Why does God allow suffering in the world?` | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 |
| 2 | `I feel anxious all the time` | 1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4; Matthew 6:31; Philippians 4:6; 2 Kings 4:13 |
| 3 | `Tell me about Jesus` | John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 |
| 4 | `How can I find rest?` | Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2 |
| 5 | `the Holy Spirit` | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 |
| 6 | `burnt offering` | 1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4 |
| 7 | `What does dianoia mean?` | no passage (lexical) |
| 8 | `What does reshit mean?` | no passage (lexical) |
| 9 | `What does hesed mean?` | no passage (lexical) |
| 10 | `What does John 1:14 say about the Word becoming flesh?` | John 1:14 |

The guards are compared on `reference`, `note`, passage text hash,
cross-reference count and hash, and lexicon hash (and, after the edition
re-read, the same references at both AIV and ESV). Do not move them without
re-running each question in its own process and recording the before/after
lists in the audit.

**Dated correction, 2026-12-07, guards 7-9 moved by the fix itself (notes
only).** `20d64cf` split the false AIV note off the no-reference case (see
"Two names the corpus does not print" below), so the three lexical guards
(`dianoia`, `reshit`, `hesed`) now carry `No passage text is available for this
question.` where they carried `The AIV text is not available for this
reference. The word entries are still available; say the AIV text is
unavailable.` That movement **is** the fix, not a ranking change: their
`reference` is still `null` and their passage, cross-reference and lexicon
hashes are unchanged. Guards 1-6 and 10 are byte-identical on every compared
field. Each question was re-run in its own process. Evidence:
`docs/audits/2026-12-07-bare-book-and-event-names.md`. Do not "restore" the old
sentence to make a future comparison green — it is a false claim that no
reference was named, and it was printed to the reader because
`readerThread` only suppresses the `These are the verses in ` prefix.

### Two names the corpus does not print (measured 2026-12-07, `20d64cf`)

Topic retrieval is lexical, and two classes of question name something the
stored English never writes as a word. Both now have a curated index, in the
same shape as `story-index.ts`, and both are **miss paths**: they run only when
the lexical plan has nothing, so an ordinary keyword question never reaches
them.

- **A book named without a chapter.** `Tell me about Acts` planned `["acts"]`
  and returned eight verses printing *acts* as a verb — `Numbers 15:30`,
  `Exodus 21:14`, … of which one is from Acts at all. The word is the book's
  own title and cannot be the subject. `lib/services/book-name-index.ts` holds
  **17 curated titles** whose standalone word is an ordinary noun or verb
  (`Acts` 72 standalone verses, `Kings` 304, `Judges` 66, `Numbers` 10,
  `Romans` 6; `Leviticus`, `Deuteronomy`, `Genesis` and `Ecclesiastes` print in
  no row at all). A curated title suppresses the lexical anchor and gives a chapter
  pointer instead: *"Acts is long; name a chapter and this question can be
  answered from that chapter."*, *"Romans is a whole book; …"*, *"Kings is two
  books; name a book and a chapter …"*. Personal names are **not** curated —
  `John` (132), `Peter` (153), `Daniel` (72), `Esther` (45), `James` (38),
  `Mark` (31), `Timothy` (27), `Titus` (14), `Ruth` (13), `Matthew` (5),
  `Luke` (4) and `Jude` (1) are people, and a reader who types `Tell me about
  John` means the person, so the lexical packet stands. `Job` is curated as a
  no-op because the selector already dropped it; `Tell me about Job` must stay
  byte-identical. The pointer must fire at **every** chapter count, not only
  the `> 16` the older wide-book arm required, because Romans (16), Hebrews
  (13), Ecclesiastes (12), Song of Songs (8) and Lamentations (5) otherwise
  fell through to the false AIV sentence. `scripts/verify-book-name-index.ts`
  re-checks each title against the stored corpus.
- **An event the text narrates without naming.**
  `What does the Bible say about the crucifixion?` returned no passage because
  `crucifixion` prints in **0** rows (`transfiguration` 0, `nativity` 0, versus
  `flood` 29, `pentecost` 3). `lib/services/event-index.ts` holds **3** events,
  each mapped to the one telling chosen deliberately: crucifixion → Luke
  23:33-49, transfiguration → Matthew 17:1-9, nativity → Luke 2:1-20. These are
  multi-account events, so recording *which* account is served is the point; do
  not let a future change serve two accounts at once. A question that adds an
  outside subject (`the crucifixion of Jesus`, `the transfiguration and
  prayer`) keeps the lexical path, so the map never swallows a broader
  question. `scripts/verify-event-index.ts` re-checks each range.

The false note is also closed at its source: the `!passage && version ===
'AIV'` arm now says the AIV sentence **only when a reference was actually
named**; a question naming no reference gets `No passage text is available for
this question.` A sweep for model-addressed text a reader can see found no
other reader-reachable instance (section 7 of
`docs/audits/2026-12-07-event-name-topic.md`), so the invariant to keep is
narrow: a note may instruct the model, but a note that addresses the model must
never be one `readerThread` renders.

### The pastoral arm for distress questions (measured 2026-12-03)

Topic retrieval is lexical, and a distress state is not a keyword. Measured at
`c521d74`: `I feel like God has abandoned me` planned `["like","abandoned"]` —
the phrase reader accepted `feel like` and anchored on `like` — and returned
eight verses that print *like* (`2 Peter 2:12`, `1 Kings 13:18`, …);
`My world is falling apart` planned `["apart"]` and returned `Deuteronomy 19:7`,
`Romans 7:9`, …; `I am addicted` matched **one** stored row (`1 Timothy 3:8`);
`I lost my job and cannot pay rent` anchored on `cannot`. So
`loadTopicPassage` now runs a curated arm before the lexical plan.
`lib/services/pastoral-index.ts` holds **17 themes / 136 verses**
(`abandonment`, `grief`, `despair`, `fear-of-death`, `guilt`, `addiction`,
`loneliness`, `marriage`, `collapse`, `panic`, `anger`, `unforgiveness`,
`illness`, `poverty`, `doubt`, `sadness`, and the general `comfort` theme
that `matchPastoralThemes` appends only after every cued theme misses), each
theme a first-person reader-language cue list and eight references in pastoral
order, each with a `quote` that is a
substring of the stored AIV text. A matched theme reads its references in one
`readStoredVersesByReference` request (`cached_translations`, the same
`en`/`theological`/`auto` filters, quarantined rows dropped) and those eight are
the passage, in curated order; the existing edition re-read
(`readTopicHitsInEdition` / `EditionVerseCache`) still runs, so `version`,
`verseVersions`, `aivFallbackVerses` and `mixedVersion` mean what they mean on
the lexical path. The note is `These are the verses in Scripture chosen for
<theme>.`, which `components/study-chat.tsx` suppresses from the reply like the
`that match for` note, and `study-interpretation.ts` reads it as the chip
`Reading about <theme>`.

Three properties are load-bearing and must not be weakened. **The arm answers
only a first-person question**: `Why does God allow suffering in the world?` is
a theodicy question and keeps the lexical packet. **`anxious` and `suffer*` are
not cues**: `anxiety` and `suffering` are not themes, so `I feel anxious all the
time` and the theodicy guard cannot route even by accident — the guards are
byte-identical by construction, not by a suppression rule. **It is fail-open**:
a lexical-cue question, a question outside the class, or a failed/empty curated
read falls through to the lexical plan unchanged, so the packet is never
emptier than it was. Measured: all ten ranking guards and both controls
(`Can I lose my salvation?`, `How should I pray?`) are identical on reference,
note, passage, cross-reference and lexicon hashes against a `c521d74` worktree;
the 14 distress questions move to their curated lists. Warm AIV packets are
**775–1381 ms** (median 1034) against 1204–3289 ms before, because one batched
read replaces the anchor read, two fallback reads, five theme AND reads and the
arm read; ESV is 1754–2101 ms with no fallbacks on three measured packets.

**Dated correction, 2026-12-08, the theme count and the `sadness` theme.** The
paragraph above said **15 themes / 120 verses**, which was stale before this
change: the general `comfort` theme (`appended only after every cued theme
misses`) had already taken the file to 16 / 128, as the 2026-12-03 audits
record. The live figure is **17 themes / 136 verses, 0 themes failed**, measured
with `scripts/verify-pastoral-index.ts` on `5c665a2`. The 17th cued theme is
`sadness` (`sadness and discouragement`), added because plain sadness was the
one obvious distress state with no entry: `matchPastoralThemes('I am sad')`
returned `[]`, so `I am sad`, `when I am sad` and `I feel sad all the time`
fell through to `classifierTopicPassage`, a **bounded model call**, and the most
common distress word in the language cost a non-deterministic model round
instead of curated verses. Its cues are deliberately narrow — `\bsad\b`,
`\bsadness\b`, `\bunhappy\b`, `\b(?:feeling|feel|am) (?:so |very |really )?(?:down|low|blue)\b`,
`\bheavy ?hearted\b`, `\bheartbroken\b`, `\bdiscouraged\b`,
`\b(?:a )?broken heart\b`, `\bcast down\b` — never a bare `down`/`low`/`blue`,
which would match `down to Egypt` and `low in the ground`; both were measured
and still take the lexical path. All eight `quote`s were re-verified as verbatim
substrings of the stored verse, and guard #2 (`I feel anxious all the time`) is
byte-identical, because `1 Peter 5:7` sitting in the sadness verse set does not
make an anxiety question match. Measured after: `I am sad` and
`psalms for when I am sad` both serve Psalms 42:11, 43:5, 34:18, 55:22, 23:4,
46:1, Matthew 11:28, 2 Corinthians 4:8 under `chosen for sadness and
discouragement` — six of the eight from Psalms — which also closes the residual
recorded in `docs/audits/2026-12-07-curated-arm-overfire-census.md`, where a
distress frame now outranks a book-title subject. Evidence: the census doc's
section `## The missing sadness theme (added 2026-12-08)`.

```bash
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/verify-pastoral-index.ts
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/pastoral-retrieval-probe.ts "My world is falling apart" AIV
```

`scripts/verify-pastoral-index.ts` re-reads all 120 references and fails on an
absent reference, a duplicate inside a theme, or a quote the stored text no
longer prints — re-run it after any `cached_translations` rewrite.
`tests/services/pastoral-index.test.ts` pins the data shape, the nine distress
routings, all twelve non-routings, the curated order, the ESV per-verse fallback
and the lexical fallback. **The remaining limit is honest**: the cue list is
reader language, not a semantic model, so a paraphrase outside it (`I am up
against a wall`) still falls back to the lexical path. `pgvector` 0.8.0 is installed
and `mistral-embed` answers locally (1024 dims), but Production has **no**
embedding key (`vercel env ls --project veritas`: DeepSeek, API.Bible, ESV,
Resend, Turnstile, IndexNow only), so no request-time embedding path was built
and no key was committed. Evidence:
`docs/audits/2026-12-03-semantic-topic-retrieval.md`.

**Dated addition, 2026-12-03, the comfort shape gate.** The index also exports
`GENERAL_COMFORT_THEME` (id `comfort`, note `a heavy heart`, eight verses:
Psalms 34:18, Psalms 46:1, Isaiah 41:10, Matthew 11:28, 1 Peter 5:7,
Psalms 23:4, 2 Corinthians 4:8, Romans 8:39) and `ALL_PASTORAL_THEMES` = the 15
cued themes plus it, which `scripts/verify-pastoral-index.ts` walks
(16 themes / 128 verses). It is **not** in `PASTORAL_THEMES`:
`matchPastoralThemes` appends it only at
`themes.length === 0 && isComfortDisclosure(question)`, after the first-person
gate (`FIRST_PERSON` or `EXPERIENCE_NEAR`) and the `isOtherDirected` gate, so a
cued theme always wins and another person's distress is still refused.
`isComfortDisclosure` is 15 whole experiential predicates — a first-person frame
(`I am`, `I feel`, `I felt`, `I have been`, `my heart|soul|spirit is`,
`nothing …`) bound directly to a negative-affect lexeme with only an intensifier
between — not a pronoun plus a negative word anywhere: the wide shapes measured
4–5 false positives among the 26 non-distress probes (`I am writing about broken
pottery`, `I am reading about pain in the ancient world`, …), feel-only reached
6/20 paraphrases, and the shipped shape reaches 20/20 with 0/26. `suffer*` and
`anxious` are absent from the predicates exactly as from the cues, so both hard
guards stay byte-identical, and `nothing helps` requires a clause boundary so it
cannot match `nothing helps the argument`. The fallback fires only on a miss, so
it never adds a second theme to a packet that already has one. Evidence:
`docs/audits/2026-12-03-semantic-topic-retrieval.md` §12 (18 of 20 battery
paraphrases move, `I am at the end of my rope` and `I am scared` stay cued, 20
controls and 12 guards byte-identical).

**Dated correction, 2026-12-08, plain sadness is a cued theme (after the comfort
shape gate).** The counts above are historical: `PASTORAL_THEMES` now holds
**16 cued themes / 128 verses** and `ALL_PASTORAL_THEMES` **17 / 136**, because
`sadness` joins as the sixteenth cued entry (`note: 'sadness and
discouragement'`, nine cues, eight verses: Psalms 42:11, 43:5, 34:18, 55:22,
23:4, 46:1, Matthew 11:28, 2 Corinthians 4:8 — six Psalms). Before it, `I am
sad`, `when I am sad` and `I feel sad all the time` matched no cue and were
answered by `classifierTopicPassage` (a bounded model round, note
`chosen for a heavy heart`), and `psalms for when I am sad` was answered
lexically (`that match for psalms`, one psalm of seven) because `sad` is under
the selector's length cut. `sadness` is **last** in the array so every narrower
theme keeps its claim (`I am sad about my marriage` is still `['marriage']`),
and its `down|low|blue` cue is bound to a first-person feeling frame **and**
refuses a following preposition (`I am low on cash` is not sadness). Measured:
the four questions now return the same deterministic packet with both
`DEEPSEEK_API_KEY` and `MISTRAL_API_KEY` emptied (385–1193 ms against
1027–3460 ms), and all ten ranking guards, both controls and `I am grateful`
are byte-identical on reference, note and three hashes.
`scripts/verify-pastoral-index.ts` reports **17 themes, 136 verses, 0 failed**;
`tests/services/pastoral-index-sadness.test.ts` pins both cue directions.
Evidence: `docs/audits/2026-12-07-curated-arm-overfire-census.md` §"The missing
sadness theme (added 2026-12-08)".

**Dated correction, 2026-12-13, three missed sadness spellings now match (after
the paragraph above).** The census's three recorded misses are closed by
widening two cues **in place**, so the theme still holds nine cues:

- the feeling frame is now
 `\b(?:feeling|feel|am) (?:so |very |really |a bit )?(?:down|low|blue)\b(?!\s+(?:on|to|for|of)\b)`
 (the qualifier group gained `a bit`), and
- the cast-down cue is now `\b(?:cast down|downcast)\b` (the one-word spelling).

Measured one process per question through `matchPastoralThemes`:
`I am downcast`, `I feel a bit down` and `I am feeling a bit blue` now return
`['sadness']`, and `I feel down in the dumps` still does. Every census guard
keeps its classification — `I am low on cash`, `I am down to my last dollar`,
`I am down for that`, `down to Egypt`, `low in the ground`, `I am grateful`,
`I feel anxious all the time`, `Why was Satan cast down from heaven?`,
`What does the Bible say about sadness?` and `the walls came down` stay `(none)`;
`I am sad about my marriage` stays `['marriage']`, `I am sad because I lost my
job` stays `['poverty']`, and `I feel sad and lonely` stays
`['loneliness', 'sadness']`. The new qualifier was also put through the guard:
`I am a bit low on cash`, `I am a bit down to my last dollar` and
`I am a bit down for that` are `(none)`. **The `to` guard was not touched**:
`I feel down to my bones` still misses, which is the trade the census recorded
rather than guessed at. The three positives and every guard are pinned in
`tests/services/pastoral-index-sadness.test.ts` (four new tests), each shown
live by breaking its cue. tsc clean, vitest **5,106 tests in 349 files** (+4),
lint 57/242 unchanged. Evidence:
`docs/audits/2026-12-07-curated-arm-overfire-census.md` §"The three missed
spellings (closed 2026-12-13)".

**Dated addition, 2026-12-04, the semantic arm.** The embedding tier §12.10 said
would close the remainder is built, and it is deliberately *narrower* than the
brief that asked for it:

- **Dormant without `MISTRAL_API_KEY`.** `semanticArmEnabled()`
  (`lib/services/semantic-embeddings.ts`) is the only switch. Absent, empty,
  false — the arm returns `null` before building a request, and
  `loadTopicPassage` returns today's packet. Every failure (provider error,
  3 s embed timeout, 2 s query timeout, a malformed vector, an empty result, a
  reference the corpus no longer prints, a missing Supabase configuration) is
  `null`, and the lexical packet stands. Never empty a packet that is not empty.
- **It fires only on a mentions sweep.** `shouldRunSemanticArm` requires the key,
  no lexical cue, `isReaderExperience(question)` (the pastoral arm's own shape
  test, so a teaching question and another person's distress are refused), and
  `merged.size > SEMANTIC_SWEEP_CANDIDATES` — **1,000**, 3.2 % of the 31,228
  stored AIV verses. Measured bands: the two wall idioms merge 1,015–1,021; the
  highest first-person negative control (`I am reading about the fall of
  Jerusalem`) merges 766; `I feel like I'm sinking` merges 917–925 and keeps its
  sweep. **An empty candidate pool is NOT in the band** — that was measured and
  refused, because `I am grateful` merges nothing and the arm moved it, and a
  §12 control does not move.
- **The cosine floor is not the classifier.** `SEMANTIC_FLOOR = 0.62` rejects
  junk only. Measured 2026-12-04, whole-corpus cosine does not separate the
  class: distress top-1 median 0.7592 (min 0.6723, max 0.8605) against §12
  first-person controls median 0.7765 (max 0.8369, `We are singing Psalm 23`,
  which beats 13 of the 14 distress paraphrases). Do not raise the floor to
  classify questions; it refuses the class before it refuses the controls.
- **Do not widen the gate without the comparison.** The 12 ranking guards, the
  14 §11 packets and the 20 §12 controls are byte-identical with the key present
  (reference, note, `version`, `passageVersions`, `aivFallbackVerses`,
  `mixedVersion`, passage / cross-reference / lexicon SHAs), and the §11 packets
  are identical by construction because a cued theme returns before the plan.
  A future widening must re-run all three sets and show which question moved;
  the band at 600 was tried first and moved a control, and the counts drift a few
  percent between runs because the reads are deadline-bounded (drift can only
  *skip* the arm, never fire it on a control).
- **The store is offline, AIV-only, and shared.** `scripts/embed-passages.ts`
  embeds one AIV text per distinct reference (31,228) into the pre-existing
  `passage_embeddings` (1024-dim, ivfflat `lists = 100`, `search_similar_passages`
  RPC), keyed by `model:`/`ref:` tags in `thematic_tags` because no DDL channel
  existed in the session that built it. No licensed-edition vector store, no
  reader data. `--dry-run` must print `0 to embed` after a run.
- Downstream is untouched: the eight references (`SEMANTIC_VERSE_CAP`) go through
  `packTopicPassage`, `readTopicHitsInEdition` and `packetEvidence` like the
  lexical path, never relabelled, and the reply is never rewritten, so
  `deltas === stored` holds. The selection is ordered by similarity and then by
  reference, not by the store's scan order, so one question's passage order is
  reproducible. Evidence:
  `docs/audits/2026-12-03-semantic-topic-retrieval.md` §13 and §13.11.

**Dated addition, 2026-12-04, the classifier arm and its structural gate.** The
theme can now be decided from the question's meaning by one closed DeepSeek
completion (`lib/services/pastoral-classifier.ts`, `deepseek-chat`,
`temperature: 0`, `max_tokens: 80`, JSON mode, `CLASSIFIER_TIMEOUT_MS = 3_000`);
the gate and the packet are `shouldRunClassifierArm` / `classifierTopicPassage`
in `study-context.ts`, and both arms pack through the same `pastoralTopicPassage`
so the edition re-read and the note shape are unchanged. The label is never shown
to the reader. **The gate is what keeps the 47 pinned questions out, and it must
not be replaced by prompt tuning.** It fires only when `matchPastoralThemes`
returned empty and the merged pool is `≤ 3` or `> 900`; four shape refusals run
first — `classifierArmEnabled()` (the key), `hasLexicalCue`,
`isReaderExperience`, and the two hard guards `anxious|anxiety|suffer*` — plus a
text-or-task list and a positive-affect list. Measured 2026-12-04: 52 of 52
controls byte-identical on nine fields AIV and 10 of 10 guards in ESV; 10 of 30
residual paraphrases move (`I am done` and `I am out of options` from no passage
to the despair set; the wall and `like` sweeps to collapse/loneliness), 9 stay
lexical in the mid-band the gate deliberately does not reach, and 11 were already
curated by the comfort shape. The classifier replaces the **decision**; the
embedding arm is the ordered fallback behind a `none`. Measured p50 **1.07 s** /
p95 1.38 s per call — the brief's 600 ms target was not met — so it is bounded
and fail-open, not fast: any failure returns today's packet. Evidence:
`docs/audits/2026-12-03-semantic-topic-retrieval.md` §15.

**Dated correction, 2026-12-04, both arms are armed in production.**
`vercel env ls production` lists `DEEPSEEK_API_KEY` (Production, Preview,
Development) and `MISTRAL_API_KEY` (Production, Preview), so the classifier gate
is live and the embedding arm is **not** dormant — §15 and this file said it was,
on the belief that no Mistral key was configured, and that belief was wrong. The
ordering is therefore the one measured: the classifier decides, and a `none`
falls through to the cosine arm before the lexical plan. `classifierArmEnabled()`
reads `DEEPSEEK_API_KEY` and `semanticArmEnabled()` reads `MISTRAL_API_KEY`
(`lib/services/pastoral-classifier.ts`, `lib/services/semantic-embeddings.ts`).
A local run without either key exercises the unarmed path, so a probe must set
both or say which one it is testing. Do not restate "dormant in production"
without re-reading `vercel env ls`.

### What retrieval may serve, and at what cost (measured 2026-12-08)

Five changes between `5f60f6d` and `b541c4d` fixed one defect class — a
distinctive scriptural phrase answered from a word that happened to occur in it
— and each exposed the next, because none of these contracts was written down.
They are contracts now. The audit is
`docs/audits/2026-12-07-exact-quote-defect.md`.

- **A verbatim quotation is served by its own arm, under a rarity ceiling of
  five.** `exactQuotePhrases`/`quoteTopicPassage` in `study-context.ts` read the
  question's own leading run through `readStoredVerses` and serve it only when
  at most `TOPIC_QUOTE_RARITY_CEILING = 5` stored rows print it. Measured
  separation: every quotation is 1–3 rows, guard 4 `find rest` is 7, guard 5
  `holy spirit` 94, guard 6 `burnt offering` 269 — so the guards cannot fire the
  arm **by construction**, and the ceiling is pinned in
  `tests/services/exact-quote.test.ts`. Raising it to 7 moves guard 4.
- **Containment is by word, not by substring.** `quoteTextContains` compares
  normalised text at word boundaries. A substring test served `son of man` out
  of 1 Chronicles 7:17's "son of **Manasseh**" and 1 Kings 4:13's, and told the
  reader those verses print the words they quoted. Because the plural is still
  literal (`burnt offering` 269 rows / 191 at a word start), the shared read
  keeps its substring predicate and the arm filters.
- **A capped read is not evidence of rarity.** `quoteReadIsComplete` refuses a
  read that returned its whole cap: an arbitrary 5-row window of a 204-row
  phrase looked rare. This is why the arm is safe against a common phrase.
- **A capped read must be ordered.** `readStoredVerses` orders by
  `reference, created_at, id` (`3104660`). Without it the same question answered
  differently in consecutive processes — `the word of God` alternated its eighth
  verse — which made every "byte-identical" guard claim in these audits an
  accident. Do not remove the order; re-measure guards across **five separate
  processes**, never one.
- **A term must begin a word, and a hyphen is part of a word.**
  `termStartsAtWord` in `lib/services/word-boundary.ts` accepts an occurrence at
  index 0 or after a character that is neither `[A-Za-z]` nor `-`. That is what
  stops `law` matching "sons-in-**law**" (Genesis 19:14) while keeping
  `kingdom`/`kingdoms`. Right-hand inflection is allowed by design; the accepted
  cost is that a term printed only in a compound (`guilt-offering`) no longer
  matches.
- **`search_scripture` is evidence, so it is filtered and ranked.** Its hits
  enter the turn's evidence list, which `verifyGeneralAnswer` reads, so a
  substring match there was certified as scriptural support (measured: a
  Genesis 19:14 citation graded `verified`; `partial` after the filter). It reads
  candidates across the whole canon (`SEARCH_CANDIDATE_CAP = 1_000`; a 200-row
  window ordered by `reference` stops at *James* and cannot reach Matthew, Mark,
  Luke, John, Psalms, Romans or Revelation) and selects by term density with
  canonical order as the tiebreak (`relevanceScore`; a prefix mention counts 0.5
  because plain density served "restricted" for `rest` and "the Sinite" for
  `sin`). Canonical selection served Nimrod's and Og's kingdoms for `kingdom`;
  density serves Mark 3:24, Psalms 145:13, Daniel 7:27 and John 18:36. Density
  cannot separate the mundane `kingdom against kingdom` formula from the divine
  kingdom — three of the eight are still that formula, recorded not fixed.
- **A collocation's qualifier is part of its subject.** `topicCollocation`
  narrows the plan to `<head> AND <name>` only when the question states
  `of God`/`of the Lord`/`of Israel`/`of Christ`/`of the Spirit` (or the
  possessive), the plan has no phrase, and the phrase clears a floor of **10**
  stored rows. Each admitted head was measured at 4-of-8 served verses about the
  collocation or better; `the kingdom of heaven` reached 2-of-8 and was refused.
  Guards 4–6 contain no such qualifier, so they are untouched by construction.
- **A phrase the head alone serves badly is read as a phrase.** **Dated
  correction, 2026-12-13:** `the kingdom of heaven` no longer plans the bare
  head `kingdom`. `topicLinkingPhrase` recognises `<head> of [the] <name>` from
  the plan's own terms (`of` and `the` are the only links), and
  `gatedLinkingPhrase` reads that phrase with `readStoredVerses`, counts the
  rows `quoteTextContains` confirms as words, and fires only above
  `TOPIC_PHRASE_FLOOR = 10` stored rows — the exact-quote arm's read at a floor
  instead of a ceiling. The phrase is 32 stored rows (31 Matthew rows and
  Daniel 4:26); 7 of the 8 displayed verses print it and the eighth prints it in
  the stored row (its ESV rendering says "Heaven rules"). `heaven` is still not
  a qualifier — the refused ANDed packet was 2 of 8. The arm narrows a plan and
  never invents one, so a question that plans a term keeps its own packet.
  Evidence and the six question before/after:
  `docs/audits/2026-12-07-exact-quote-defect.md`.

  **Dated correction, 2026-12-13 (empty plan):** `the word of God` and
  `the son of God` planned no selected term — `word`/`words` are `STOP_WORDS`
  entries (the *lexicon* selector's list) and `son` is three letters under
  `isTopicTerm`'s length cut — so they never reached this arm and both served
  the identical last-resort `god` packet (`b741e5aa0de864df`, eight unrelated
  verses printing "god"). An empty plan now gives the arm
  `linkingPhraseTerms` instead of the plan's words:
  `TOPIC_PHRASE_HEAD_WORDS = ['word','words','son']` supplies the head and
  `TOPIC_COLLOCATION_QUALIFIERS` supplies the name end, so the run is
  `<head> of [the] <name>` or nothing. `topicQueries` is untouched, and every
  question that plans a term is byte-identical by construction. `man` is not a
  qualifier, so `the son of man` keeps its truthful `null` without a second rule;
  `day`/`law` are not in that head set; they are admitted only through the tail
  rule below.
  Packets: `the word of God` `d5f28e0f0695dcdc` (6 of 8 verses print the phrase
  in the reader's ESV, 8 of 8 are about it), `the son of God`
  `98b9e995f0f74e2d` (8 of 8 print it), and the nine controls byte-identical. The same path closes `the word of the Lord` (257
  stored rows, 8 of 8; it answered nothing before). Evidence:
  `docs/audits/2026-12-07-exact-quote-defect.md`.

  **Dated correction, 2026-12-13 (the plan keeps only the name end):**
  `the day of the Lord` and `the law of the Lord` served the bare `lord` plan,
  because `day`/`law` are three letters and `lord` survives the length cut — so
  the plan was **not** empty and the empty-plan arm never ran. A third case now
  supplies the phrase words: `linkingPhraseTailTerms` fires only when the plan's
  surviving terms are exactly a `<head> of [the] <name>` run's name end
  (`planTerms.length === 1 && planTerms[0] === name`), adds the head from the
  question's wording through `TOPIC_PHRASE_TAIL_HEADS = ['day','law']`, and
  lets the same floor and gate decide; it is asked before the collocation arm so
  the phrase wins where both shapes match. `topicLinkingPhrase` is unchanged
  (still two eligible ends for the general path), `the house of the Lord` keeps
  `house` in its plan and its collocation packet, `the day of Pentecost` has no
  admitted name end, `man` stays refused, and `the words of God` (8 rows) stays
  on the floor. Packets: `the day of the Lord` `c5251f38233459f8` (7 of 8
  verses print the phrase in the reader's ESV, 8 of 8 are about it) and
  `the law of the Lord` `8afa5ec9ddec09cf` (8 of 8 print and 8 of 8 are about;
  it was the ANDed `law` + `lord` collocation, `4e3a51b272c05630`). The twelve
  controls and the nine over-fire probes are byte-identical. Evidence:
  `docs/audits/2026-12-07-exact-quote-defect.md`.
- **A question whose only subject is a dropped short word gets one anchor.**
  `TOPIC_LAST_RESORT_SUBJECTS = ['god']` applies only when the plan is otherwise
  empty, which is why no guard can move. `son` was measured and refused: a `son`
  plan served "every son that is born you shall cast into the river" for
  `the son of man`, which is worse than the truthful `null`.

Pinned by `tests/services/exact-quote.test.ts`,
`tests/services/study-topic-passage.test.ts`,
`tests/services/stored-verse-read.test.ts`,
`tests/services/general-tools-search-boundary.test.ts`,
`tests/services/general-tools-search-window.test.ts` and
`tests/services/general-tools-search-ranking.test.ts`. A count that falls
without a replacement is a regression.

### The voice rules (model prose and page furniture)

Packet modes answer in prose. `VOICE_RULES` in `lib/services/study-chat.ts`
requires: address the reader; open with the question, the passage's claim, or
the comfort or demand it carries; **no numbered sections or template headings**;
do not list or count retrieved verses or say they were "gathered", "matched",
"selected" or "returned"; never quote, summarise or paraphrase the packet's
`note`, which is guidance for the model; cite chapter and verse inline with the
version; use quotation marks only around words the passage prints; name an AIV
fallback verse AIV; and check every quotation pair before sending, including
the model's own slogans and questions. `study` keeps its exegetical obligations,
`prepare` is a prose scaffold rather than five numbered sections, and `language`
keeps its technical shape because the word entry is the answer. The
quote-discipline line is load-bearing: without it, a `prepare` reply put its own
label `"suffering as consequence"` in quotation marks and another quoted
Revelation 7:10 in remembered KJV while the packet printed AIV; both were
correctly flagged `partial` and both re-measured `verified` after the line was
added.

The UI shell is a second surface, and it was wrong in the same way. `5e28edc`
(2026-12-02) replaced the chip's `Understood as` label (rendered by
`components/study-chat.tsx`) and its model-facing statement and detail
(`Scripture · verses matching “resurrection”`, `verses matching “…”`, both built
by `lib/services/study-interpretation.ts`) with reader-voice text: the shell now
says `Reading about <phrase>` or `Verses in <scope>`, and the header label is
`Reading about` / `Reading this as`. The same commit stopped
`components/study-chat.tsx` printing the model-facing `packet.note` verbatim
under Sources: `readerThread` suppresses notes beginning
`These are the verses in `, while any other, reader-facing note still renders.
The model prose and the page furniture are two surfaces, and both were wrong; a
future change must not reintroduce either the note echo or the "verses matching"
inventory. The `VerificationSummary` line above every answer
(`components/study-verification-summary.tsx`) is the one place a turn's
verification is summarised: a count when verified, the untraceable claims when
partial, nothing when no metadata was stored.

**Dated addition, 2026-12-03, general mode's own-reading report.** The general
prompt's voice block names the first-person retrieval register by shape — "from
what I just read", "the verses I found" (or gathered, or pulled up), "I searched
and found", "what came back", plus "any other account of what you read, could
not read, or how much you read" — and says in the same paragraph that `We read`
for what a passage says, `read Romans 8 this week` and `as you read` are
ordinary English and are not reports. The clause that invited the register ("If
you had to stop before reading everything you wanted…") is gone, and
`EVIDENCE_ONLY_RULE` extends the ban to "what you read, or what you could not
read". There is **no** post-generation filter: the answer is never rewritten, so
a legitimate "read" cannot be altered and `deltas === stored` is untouched. A
guard was rejected because it could not rewrite after the stream without
breaking that invariant, and because a phrase match on "read" hits the
legitimate shapes the baseline itself prints. Measured 2026-12-03: **6 of 15**
baseline turns (questions 04, 05, 08, 10, 11, 12) carried the register and **0
of 30** after (two 15-turn AIV runs on the shipped wording; two earlier drafts
had 3 and 2 residual narrations and were superseded). Evidence:
`docs/audits/2026-12-03-ask-question-battery.md` §10.

### Conversation addresses

A stored thread lives at `/study/<uuid>` (`app/study/[id]/page.tsx`). The route
declares `robots: { index: false, follow: true }`, declares **no** canonical
(it deliberately does not use `pageMetadata`, which would add one), and is
absent from every sitemap source; `tests/seo/study-conversation-address.test.ts`
pins all three. `/study` without an id is still the chat surface and declares
`canonical: '/'`, as does `/`.

Ownership is resolved before rendering by `readStudyConversation`
(`lib/services/study-conversation.ts`): it checks the explicit
`.eq('user_id', …)` as well as the row-level-security policies, and a malformed
id, an absent row and another reader's row all return `missing`. The page then
calls `notFound()` — **404, never 403** — so the address cannot be used to test
whether an id exists. `GET /api/chat/[id]` uses the same reader and the same 404.
An anonymous visitor gets `StudyConversationSignIn`, not a thread. The client
writes the address with `pushState` when a turn is stored; Back to `/` clears
the open thread and forward reloads `/study/<id>`.

### The `OPEN_TASKS` relationship

`docs/OPEN_TASKS.md` is the scannable backlog, `docs/REMAINING_TASKS.md` is the
narrative record, and `docs/audits/` is the evidence. The open sections hold
open rows only; a closed row leaves them and is recorded under "Recently
closed" for orientation, and every engineering row cites its evidence. It was **87 lines** at
`e34e1a8`, against the working ceiling of about 90 lines this repo has kept.
The three open Ask rows at this commit are the lexical marriage/crisis
retrieval, the verifier flagging a rhetorical quotation, and the residual "what
I read" narration, all evidenced by
`docs/audits/2026-12-03-ask-question-battery.md` §6. A new Ask defect gets one
row there with its audit; `AGENTS.md` records invariants, not open work.

Gates at `e34e1a8`: `npx tsc --noEmit` clean; `npx vitest run` **4,425 tests in
291 files**; `npm run lint` **61 errors / 257 warnings**; `npx vitest run
tests/seo/` **138 tests in 16 files**. The streaming invariant is pinned in
`tests/services/study-chat-stream.test.ts`, the verifier and grounding rule in
`tests/services/general-chat.test.ts` and `general-chat-parallel.test.ts`, the
ranking guards and edition re-read in
`tests/services/study-topic-passage.test.ts`, the voice in
`tests/services/study-chat-prompts.test.ts`, and the address in
`tests/seo/study-conversation-address.test.ts`. Do not delete one of these tests
to make a change pass; a count that falls without a replacement is a regression.

**Dated addition, 2026-12-04, historical-timeline quotations (after the section
above).** The timeline panel at `app/search` → *Historical Timeline* has no
stored answer and no badge, so it does not use the Ask rule of annotating an
unverified claim. Its rule is stronger: **a quotation is shown only when
`historical_texts` holds it, and `historical_texts.author` names the writer.**
`lib/services/historical-quote-verification.ts` resolves the author against
`author` (never `translator`), folds with the Ask `normaliseProse` plus digit
stripping, and keeps a sentence only when it is a normalized substring of that
author's rows; an ellipsis is checked as its segments. A miss is removed from
`event.quotes` and kept as a plain `event.summaries` sentence under "Model
summary" (wrapping quotation marks stripped), with no `— Author, Work`; an
`author-mismatch` is dropped; a read error drops the quotation, never the page;
the cap is 16 quotations and a 6 s budget. Measured 2026-12-04: 63 real model
quotations, **0 kept** (43 `text-not-found`, 20 `author-not-in-corpus`), while
two direct corpus sentences verify; Calvin's *Institutes* III.11.2 is a faithful
modernization the exact check must drop, which is why the miss is reframed
rather than fuzzy-matched. Do not loosen the check into a paraphrase matcher and
do not print a miss as a quotation. Evidence:
`docs/audits/2026-12-04-nonsense-audit.md` §13; tests
`tests/services/historical-quote-verification.test.ts` and
`tests/components/historical-timeline.test.ts`.

**Dated correction, 2026-12-05, the timeline prompt names the shelf and offers
the sentences.** The verifier above is unchanged; the prompt that feeds it is
not. `app/api/research/historical/route.ts` now sends the model the actual
catalogue (`lib/services/historical-catalogue.ts`: 42 authors / 79 works,
2,759 characters, one-hour `unstable_cache`, `[]` on failure) and up to 12
sentences `lib/services/historical-candidates.ts` retrieved from
`historical_texts` for the passage, each tagged with its era. The prompt permits
only those sentences, copied exactly. Measured over the six §13 passages:
63 quotations / 0 verified with no shelf, 43 / 3 with the shelf alone (all 40
misses name held works), **23 / 23** with the list, 0 dropped. Do not remove
either read, and do not widen the list to "any real sentence": the exact
verifier is the boundary. The five in-copyright writers named in §13 are still
never added. Evidence: `docs/audits/2026-12-04-nonsense-audit.md` §14; tests
`tests/services/historical-catalogue.test.ts` and
`tests/services/historical-candidates.test.ts`.

**Dated correction, 2026-12-05, the shelf's era labels were false.** The
catalogue first carried its own `ERA_ORDER`/`ERA_LABELS` with date ranges —
`Modern (1700–present)` among them — while the library files Bunyan
(1628–1688), Owen (1616–1683), Taylor (1613–1667), Pascal (1623–1662) and
Mather (1663–1728) on the `modern` shelf. The heading contradicted the rows
beneath it, and the model echoed the range back: a re-run on `justification`
before the fix wrote `period="1700-present"` over a 1678 citation. Both lists
now come from `lib/library/eras.ts` (`ERA_ORDER`, `ERA_BLURBS`, `eraLabel`),
which is the module that already documents those shelves and whose `modern`
blurb ("Puritan, evangelical and revival voices") is accurate; the invented
years are gone from the shelf, the candidate tags and the prompt's periodization
guidance. Measured after the fix on `justification`: 4 / 4 quotations verified,
one per era, and the model wrote `period="1600-1900 AD"`, `year=1678`. Never
re-declare the era vocabulary in a service module. Evidence:
`docs/audits/2026-12-04-nonsense-audit.md` §14.

**Dated correction, 2026-12-05, the timeline quotation count is a ceiling.** The
shipped prompt permits **at most one quotation per era** and retrieves at most
**12 candidates** (`MAX_HISTORICAL_CANDIDATES`), so a timeline carries at most
four verified quotations, fewer when an era has no candidate. Measured per-era
coverage over the six audit passages: `John 3:16` reaches **0** early-church
sentences (6 total), `Romans 8:28` reaches 5, the other four reach 12. The
achievable maximum is therefore **3 + 4 + 4 + 4 + 4 + 4 = 23**, and the shipped
surface measures exactly **23 verified of 23**. Do not read that as a recall
loss against the pre-fix 63 attempts: all 63 were false and all 23 are true.
Growing the corpus cannot raise the number — the three works deferred on unit
boundaries (Bernard *Sermons*, Chrysostom *Homilies on Matthew*, Luther
*Bondage*) would fill at most the one missing John 3:16 era, for +1. The lever,
if a future pass wants more quotations per timeline, is the per-era cap and the
candidate ceiling, not the corpus. Evidence:
`docs/audits/2026-12-04-nonsense-audit.md` §14.9.

**Dated addition, 2026-12-12, what the DeepSeek endpoint actually allows (measured).**
Three facts, measured against the live API with the project key on 2026-12-12, that
correct beliefs held elsewhere in this file and in the code:

- **The endpoint serves two models, not a family of versioned names.**
  `GET https://api.deepseek.com/models` returns exactly `deepseek-flash`
  (DeepSeek-V4.1-Flash) and `deepseek-v4-pro` (DeepSeek-V4-Pro), both
  `context_window` 1,048,576 and `max_output_tokens` **393,216**. There is no
  `deepseek-chat` and no `deepseek-reasoner` in that list: both are **aliases that
  resolve to `deepseek-flash`** (the response body's `model` field says
  `deepseek-flash` for either request). The alias still selects behaviour — a
  request naming `deepseek-reasoner` returns `message.reasoning_content`, one
  naming `deepseek-chat` does not — so the model rule in
  `app/api/sermon/generate/route.ts` still means something, but it does not select
  a distinct underlying model. Do not read a `65,536` or `8,192` ceiling from any
  historical DeepSeek-v3 documentation as this provider's limit.
- **An omitted `max_tokens` falls back to 8,192.** Measured: a prompt demanding
  20,000 words with **no** `max_tokens` returned `finish_reason: 'length'` at
  `completion_tokens: 8192` (39,223 characters), while a 6,000-word request in the
  same condition finished at 3,922 tokens with `finish_reason: 'stop'`. That
  default — not a model limit — is what truncated long sermons, and it is why
  **every** generation call site in this repo now sets `max_tokens` explicitly;
  the sermon route was the last one that did not. Pinned by
  `tests/api/sermon-output-budget.test.ts`.
- **Thinking mode is the same mechanism behind two unrelated-looking failures.**
  Because `deepseek-reasoner` returns `reasoning_content`, and DeepSeek's thinking
  mode requires that field to be echoed back on a follow-up turn, a client that
  drops it gets HTTP 400 `The 'reasoning_content' in the thinking mode must be
  passed back to the API`.
  That is the error a Cursor session routed through `api.deepseek.com` with a
  reasoning model produces, and it is **not** a defect in this app: it was
  measured on 2026-12-11 while production logged zero `4xx`/`5xx` and answered
  `200` in 0.13–0.92 s. The fix is client-side (do not use a thinking model for
  the agent, or preserve the field); `deepseek-flash` avoids it.

The sermon budget this produced: `SERMON_TOKENS_PER_WORD = 4/3`, sized from the
**top** of the prompt's ±10% range so a reply the prompt explicitly asked for
cannot be cut off. The reasoner's allowance is **flat**, not a multiplier of that
range (corrected 2026-12-12 after three measured runs on Philippians 2:1-11):

- `SERMON_REASONER_REASONING_ALLOWANCE = 24_000`, added to the content envelope,
  gives **3,960 / 31,920 / 35,880 / 39,840** tokens for 15/30/45/60 minutes
  (15 is `deepseek-chat` and carries no allowance). The old
  `SERMON_REASONER_REASONING_MULTIPLIER = 2` gave 15,840 for 30 minutes, and one
  measured 30-minute run spent **all 15,840** on `reasoning_content`, wrote no
  content and returned `finish_reason: 'length'`; an identical request reasoned
  for 4,936 and finished. Deliberation does not scale with manuscript length (the
  finished 60-minute run reasoned for 5,604), so a multiple ties the allowance to
  the wrong quantity.
- A cap is a **ceiling, not a reservation**: the 24,000 costs nothing when the
  model finishes early, while the old tight cap manufactured an empty answer.
- The cap is reachable inside `SERMON_TIMEOUT_MS = 240_000`: at the slowest
  measured rate (171 tokens/second) the largest cap, 39,840, takes at most
  ≈233.0 s (31,920 ≈186.7 s; 35,880 ≈209.8 s). The timeout was not raised; it
  stays 60 s under `maxDuration = 300`.

All four caps sit far under 393,216 (~10% for the largest), so the clamp path is
inert today; it exists so a future ceiling change reduces the word target instead
of failing at `finish_reason: 'length'`. Pinned by
`tests/api/sermon-output-budget.test.ts`.

**Dated correction, 2026-12-11, the lint baseline is 57 errors, not 61.** `npm run
lint` now reports **300 problems (57 errors, 243 warnings)**, measured on
`b4432a6`. Every figure of **61 errors** in this file is a historical statement of
the count at the commit it describes (the 257-warning one at `e34e1a8` is the
clearest), so none was rewritten — but do not quote 61 as the current baseline,
and do not treat a drop from 61 to 57 as four fixes: the count moved across the
2026-12-04 deletions and the later passes without a burn-down record, and the
job is `continue-on-error`, so nothing forced it to be reconciled. Use **57
errors / 243 warnings** as the baseline a change is measured against, and confirm
the figure at the moment of measurement rather than trusting this line either.

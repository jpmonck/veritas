# Remaining Tasks

Last measured 2026-10-26; the lexicon reference-work and analysis sections at
the end were measured 2026-11-14. The migration ledger and the figures touched by
the 2026-11-19 reconciliation were re-measured against the live database that
day, and the verification census below was measured 2026-11-22. Earlier versions
of this file carried figures that were never measured; treat any number here as
dated unless it names its command.

> Open work is tracked in [`docs/OPEN_TASKS.md`](OPEN_TASKS.md); this file stays the narrative record and evidence trail.

## Measured state of the corpus

From `npm run audit:occurrences -- --lexicon --scope=database` (live, read-only):

| Corpus | Rows | Strong's | Definition | Positioned | Non-contiguous verses |
| --- | --- | --- | --- | --- | --- |
| Greek | 142,096 | 100% | 100% | 100% | 0 of 7,958 |
| Hebrew | 305,507 | 98.1% | 98.1% | 100% | 0 of 23,213 |
| Aramaic | 4,305 | 100% | 100% | 100% | 193 of 268 (known partial table) |

Lexicon tables: `greek_words` 5,599; `hebrew_words` 8,723; `aramaic_words` 641
(measured 2026-11-23, after the 100 ghost Greek rows and the bare-`H` Hebrew
duplicate were deleted) — each with a Strong's number and a real definition.

**The old "only 30% of lexicon data complete" claim is false.** The real gap is
5,951 Hebrew occurrence rows (1.9%) with no `hebrew_word_id`, mostly fused
preposition + pronominal forms, which therefore carry no Strong's number or
gloss. Position-only audits do not see this. Word-based cross-references were
deferred on a statistic that did not exist; the deferral is re-evaluated below.

## Verification census (measured 2026-11-22, read-only)

Read from `cached_translations.metadata.verification.ledger.grade` over
**31,354** rows. 116 rows have no stored report.

| Grade | Rows |
| --- | ---: |
| `verified` | 13,528 |
| `partially_verified` | 17,315 |
| `contradicted` | 330 |
| `unverified` | 65 |
| no report | 116 |
| **total** | **31,354** |

- **Coverage:** 31,238 / 31,354 = **99.63%**. The 116 no-report rows are
  **89** references with no oracle rows (mostly verses beyond the chapter's
  verse count, e.g. Song of Songs 7:15–7:40, Mark 15:48–15:58, Jude 1:26–1:31,
  Ephesians 3:22–3:23, Nehemiah 7:68) and **27** non-scripture `box:` (24) /
  `text:` (3) rows.
- **Verifier:** the code is **`aiv-22`** (`lib/verification/index.ts`). Stored
  reports: 31,042 `aiv-19`, 98 `aiv-21`, 85 `aiv-22`, 10 `aiv-12`, 3 `aiv-20`,
  and 116 with no report. `aiv-21` only widened transliteration acceptance and
  did not move the distribution. `aiv-22` splits an ellipsis in a word-study
  headword into its named words (`מִן...עַד` is a range, not one surface) and
  closed 16 ellipsis rows to `partially_verified`. `reportIsCurrent` still
  returns false for an `aiv-19` report, so a cached AIV response is re-verified
  on read; the reader's stored ledger is unaffected.
- **Prose digest:** `13206ce8bec177757b050948ea418443a5a0637fa9d6c29f64f3d6285fc7c3ae`
  over the 31,354 rows (`scripts/lib/cached-prose-digest.ts`: SHA-256 over
  identity + the five prose columns, one hash per row over sorted `id:hash`).
  It moved from `ee3946c39f35ae8fb08f65aa2dcb9c09a94fee8b4b79f26a9166719cec3dcbeb`
  in the 2026-11-22 contradiction-floor pass, which made nine factual token
  substitutions the oracle attests — 2 Corinthians 11:25, Hebrews 9:19,
  Hebrews 9:21, Luke 7:29, Matthew 24:3, 2 Kings 20:8, Isaiah 58:9,
  Revelation 2:3, Romans 1:21. **Hebrews 9:21 moved prose but stays
  `contradicted` on its quotation claim, so that is nine prose rows and eight
  closures.** The 14 new Hebrew `lexicon_form_filings` rows (18 rows closed;
  the table now holds 41 rows, 22 Hebrew and 19 Greek) and every regrade moved
  no prose. The earlier move from
  `300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad` was
  `aiv-21`'s four misspelled transliteration tokens — 1 Kings 4:9
  `elon bet chanah` → `elon bet chanan`, 2 Timothy 1:18 `diakonēsen` →
  `diēkonēsen`, Daniel 7:28 `ra'yonal` → `ra'yonay`, Mark 6:22
  `syananakeimenois` → `synanakeimenois` — and no other prose row changed. The
  exact ids and oracle readings are in
  `docs/audits/2026-11-22-transliteration-class.md` (four) and
  `docs/audits/2026-11-22-contradiction-floor.md` (nine).
- **`aiv-21` fold:** `compareTransliterations` accepts documented scheme
  spellings (Greek digraphs and `y`/`ou`; Hebrew/Aramaic spirantisation,
  `q`/`k`, `ts`/`tz`/`s`, `sh`/`s`) and at most one Hebrew lenient operation
  per pair (one dagesh-forte doubling *or* one silent final he). `chanah` vs
  `chanan` therefore remains a `mismatch`; a vowel substitution is
  `scheme-variant`, never `match`. Tests:
  `tests/verification/aiv-21-transliteration.test.ts`.
- **Contradicted rows by live sound class:** 135 `lexical-lemma`, 155
  `quote-occurrence`, 42 `lexical-form` (non-historical, rows overlap). A
  further 2 rows also carry weak `lexical-transliteration` notes (3
  annotations).
- **The 330 floor:** 317 legitimate readings the verifier should not credit,
  11 genuine model errors, and 2 flagged editorial rewrites. The 11 and the 2
  need prose text, not a verifier change; the floor is measured, not a target.
- **Two pending editorial rewrites**, byte-identical to the stored payload and
  awaiting approval — **not fixed**: John 12:23 (`δοξασθῆναι` labelled a passive
  infinitive; the verse prints the aorist passive subjunctive `δοξασθῇ`) and
  Matthew 26:74 (`καταθεματίζω` cited for `καταθεματίζειν`, plus a `κατά`
  prefix etymology; the corpus files the form under `καταναθεματίζω` and
  `κατά` is not a token of the verse). Proposed text is in
  `docs/audits/2026-11-21-filing-repairs.md` §Bucket D.

Historical audit files state the figures they measured on their own date
(`300b663e…`, 17,606/18,794 sitemap, 10,520 orphans). They are the record and
are not rewritten; the current-state numbers are the ones in this section and in
`AGENTS.md`.

## Done

1. Mistral embeddings — semantic search functional.
2. Transliteration — Greek/Hebrew/Aramaic.
3. Cross-references database.
4. Systematic agent.
5. Historical agent (data path now repaired, see below).
6. ElevenLabs voice with voice toggle and audio player; audio caching hardened
   2026-10-26 (key includes output format and resolved voice, RLS tightened to
   service-role only, re-runnable migration).
7. Textus Receptus provenance — 16 KJV-only verses served from Scrivener 1894
   with `text_base`, fail-closed guard, and reader-facing base-text badges.
8. Read-only integrity audit role (`veritas_audit_ro`) plus a daily GitHub
   Actions workflow.
9. Per-edition versification: the 16 critical-text omissions are derived from
   TAGNT's own edition columns rather than a hardcoded list.
10. Admin page gate — `/admin/cached-translations` now requires a user listed in
   `ADMIN_USER_IDS` (`app/admin/layout.tsx` plus a page-level `requireAdmin`
   check, both fail-closed). Verified anonymously on 2026-11-14: the page
   returns only the "Not authorised" state, no cache rows.
11. Greek `cached_translations.original_text` repaired 2026-11-15 — 6,522 of
   7,579 English Greek rows re-derived from `greek_occurrences` ordered by
   `position`; translation checksum byte-identical, 0 translator output
   affected (the AIV prompt never read this column). Records and the residual
   `transliteration` gap: `docs/audits/2026-11-15-greek-original-text.md`.

## Remaining

### 1. Hebrew occurrence lexicon links 🟢 (applied and consumed 2026-11-13; linked forms split 2026-11-18)
5,951 rows across 4,802 verses have no `hebrew_word_id`.

Measured on 2026-10-27 with `npx tsx scripts/backfill-hebrew-morphemes.ts --dry-run`
(exit 0, nothing written):

| Classification | Rows | Meaning |
|---|---|---|
| `morpheme_linked` | **5,853** (11,996 child rows) | every component maps to a real `hebrew_words` row |
| `no_lexicon_entry` | 97 | all Aramaic clitics (`AR/Sp*`, `ATo/Sp*`, `AC/R/Sp*`) |
| `unresolved` | 1 | `2 Chronicles 25:17#15` `לך` `HVqv2ms` — ketiv with no lemma number |

**Applied on 2026-11-13** with `--apply` in bounded batches (`--limit=500` first,
then monotonically increasing limits up to `--all`; exit 0 every run, post-write
`verifyWritten` passing): **11,996 child rows** over 5,951 occurrences — 11,796
`linked`, 199 `no_lexicon_entry`, 1 `unresolved`. Current
`hebrew_occurrence_lexicon_states` split (2026-11-18, after the Aramaic clitic
repair below): 299,556 `linked` (parent FK), 5,945 `morpheme_linked`, 6
`partially_linked`, 0 `no_lexicon_entry`, 0 `unresolved`, 0 `unclassified` —
2 Chronicles 25:17#15 was linked to H3212, so nothing is left `unresolved`. The
parent invariant held throughout: `select count(*) from
hebrew_occurrences where hebrew_word_id is null` is still **5,951**. Re-running
`--apply --all` rewrote the same 11,996 rows and added none;
`(occurrence_id, morpheme_index)` has zero
duplicates, no child row points at a missing occurrence, and every child
`hebrew_word_id` resolves to a real `hebrew_words` row.

The 97 were recorded as a lexicon absence at the time, not a reader failure:
`aramaic_words` has **zero** H90xx rows, `hebrew_words` has 60. The H90xx
mapping is grounded in the stored definitions (H9002 "Conjunctive vav…", H9033
"Personal object pronoun…"), not in a morphology guess. The single remaining row
needed a ketiv/qere reading — a textual decision, not a morphological rule — so
it stayed `unresolved` until the 2026-11-18 repair linked it to H3212 (§ below).

**The parent `hebrew_word_id` stays NULL for all 5,951, by design**: one FK
cannot express `וְ/ל֖/וֹ`. The link is recorded per morpheme in
`hebrew_occurrence_morphemes`. Do not read this as "5,854 are linked" — re-running
`select count(*) … where hebrew_word_id is null` still returns 5,951.

**Consumed since 2026-11-13 (`57e74d4`).** `lib/services/hebrew-morphemes.ts`
reads the child table in one batched query per chapter or verse (never one per
word) and the three readers populate a `morphemes` array on the word/token:
`lib/services/chapter-lexicon.ts` (the chapter panel), `lib/services/verse-unit.ts`
(the reader's source line and hover card) and `lib/services/bible-data-service.ts`
(the research original-language route). `components/chapter-lexicon.tsx` and
`components/word-meaning-popover.tsx` render the parts.

Honesty is enforced at the read, not in the renderer: only `state = 'linked'`
carries a `definition`, read verbatim from the joined `hebrew_words` row, and
`no_lexicon_entry` / `unresolved` keep every lexicon field null and render as
named absences (`no lexicon entry`, `reading undetermined`); an unrecognised
state fails closed to `unresolved`. Verified live against production on
2026-11-17: Exodus 3:12 `לְּ/ךָ֣` returns two linked parts (H9005 "to/for",
H9031 "you") where it previously returned an empty `strongsNumber`, `lemma` and
`gloss`; Daniel 2:9 `לִ֔/י` returns two `no_lexicon_entry` parts; 2 Chronicles
25:17#15 `לך` returns one `unresolved` part.

The browser path is covered by the anon SELECT policy
(`20261113130000_hebrew_morphemes_audit_role_policy.sql`). Re-verified 2026-11-17
with the anon key: the REST read of `hebrew_occurrence_morphemes` with the
embedded `hebrew_words(strongs_number, lemma, definition)` join returns HTTP 200,
and RLS is enabled with no client write policy.

**Residual closed 2026-11-18 — linked occurrences now split too.** The 5,951
unlinked rows were the first half only: a fused form that carries a
`hebrew_word_id` had zero child rows, so Genesis 1:1 `בְּ/רֵאשִׁית` (H7225)
showed its head gloss with no `בְּ`. The classifier never keyed on
`hebrew_word_id` — it keys on `hebrew_occurrences.form` (the source writes `/`
at each boundary) and `morphological_code` — so it extends to linked rows by
taking exactly one lexical stem, requiring it to be the word the row is already
linked to, and deferring every shape the code cannot decide (pronoun suffixes,
vav before a stem, `HNp`-type heads). Fetch gates in the three readers changed
from `hebrew_word_id === null` to `form.includes('/') || hebrew_word_id === null`;
no renderer changed, and the head gloss and the parts now render together.

Applied on 2026-11-18: **the whole writable class — 54,724 linked occurrences,
113,936 child rows** — with `0` boundary failures and `0` duplicates. 51,814 of
those occurrences (107,974 rows) were new; the other 2,910 (5,962 rows) were the
Genesis 1–3 / Psalter slice (279 + 2,631 occurrences) re-upserted unchanged. The
data and the fetch gate are both live: production returns the `בְּ/רֵאשִׁית`
parts for Genesis 1:1 (verified 2026-11-19). Corpus
measurement (`--scope=linked`, dry run): 299,556 linked
occurrences, **54,724 classifiable** (113,936 child rows), **244,832 deferred**
with a printed reason, 38,628 stems byte-equal to their lemma and 16,096
inflections that still reconstruct exactly. See
`docs/audits/2026-11-18-hebrew-morphemes-linked-full.md`.

**Residual closed 2026-11-18 — the 97 Aramaic clitic rows now read.** The 97
unlinked rows that reported `no_lexicon_entry` were not an absence in the
lexicon; they were resolved against the wrong table. Every row of
`hebrew_occurrences` — Hebrew and Aramaic alike — links into `hebrew_words`,
which carries the Hebrew-and-Chaldee lexicon and the whole H90xx
bound-morpheme series (60 rows). `scripts/lib/hebrew-morphemes.ts` was resolving
an `A`-coded row against `aramaic_words`, a second, partial lexicon (641 rows)
that `hebrew_occurrences` never links into and that has zero H90xx rows. The
classifier now applies the same function-numbered candidates to both languages
(suffix features are person/gender/number, not spelling) while still refusing
the four numbers whose Aramaic exponent is a different morpheme — the Hebrew
article (ה, H9009), relative (ש, H9007), interrogative (ה, H9008) and
direct-object marker (אֵת, H853).

Re-run (`--scope=unlinked --book=` Daniel, Ezra, Jeremiah, `--apply`): 97 rows
classified, **91 `morpheme_linked` + 6 `partially_linked`**, 0 boundary
failures, post-write verification clean. `hebrew_occurrence_morphemes` is now
**125,926 `linked` / 6 `no_lexicon_entry`** (was 125,733 / 199), still 125,932
rows over 60,675 occurrences. `hebrew_occurrence_lexicon_states`:
299,556 `linked`, 5,945 `morpheme_linked`, 6 `partially_linked`, 0
`no_lexicon_entry`, 0 `unresolved` — the `partially_linked` state and its view
branch are `20261118070000_hebrew_lexicon_states_partially_linked.sql`.

The six remaining components are five Aramaic direct-object markers (ל) —
Daniel 4:22 word 1, 4:29, 6:17, 6:21 and Ezra 5:2 — plus the pronominal suffix
ךְ at Daniel 4:22 word 16. The series numbers an Aramaic accusative —
**H3487**, definition "mark of the direct object or the accusative and not
translated" — but its lemma is יָת, not the ל these five tokens write; attaching
it would be the lemma/form mismatch withdrawn for Gesenius on 2026-11-14. Their
words therefore compose with a visible gap (`— him`) rather than a blank, which
is what `composeMorphemeGloss` exists for. See
`docs/audits/2026-11-18-lexicon-clitic-composition.md`.

### 2. Aramaic standalone contiguity 🟢 (explained; union is canonical)
Measured on 2026-10-27 with `npx tsx scripts/audit-aramaic-contiguity.ts`
(exit 0): 268 verses, 4,305 positioned standalone rows, **193 non-contiguous**.
The 525 absent positions break down as:

| Cause | Positions | Note |
|---|---|---|
| `aramaic_word_absent_from_aramaic_lexicon` | 424 | e.g. `Daniel 2:5#4` `ל/כשדי/א` → H3779 exists in `hebrew_words`, not `aramaic_words` |
| `aramaic_bound_morpheme_no_entry` | 97 | `aramaic_words` has no H90xx series at all |
| `hebrew_language_word` | 4 | Daniel 2:4 opens in Hebrew — a real language switch |
| `aramaic_import_gap` | **0** | |
| `unknown` | **0** | |

The union (`public.aramaic_occurrence_union`) is **4,830 rows with zero holes**
and is the documented source of truth for reading Aramaic *text*; the standalone
table is not. Phrase search reads **neither**: it runs over
`hebrew_occurrences`, whose 23,213 verses are all contiguous and which carries
these 268 verses and their positions — see “Aramaic phrase search” under the
phrase section. Its row count is a positional union, not an Aramaic token census:
it includes backfilled H-coded rows and omits Genesis 31:47, so do not quote
4,830 as a language count. See the lexicon section at the end for the three
denominators. Completing the standalone table would require fabricating 521
lexicon links and storing Hebrew words in an Aramaic table.

Two honest refinements the older count hid: **200 verses are affected, not 193**
— 7 more are contiguous but *short* (the dump ends before the Hebrew companion's
last word); 22 verses start after word 1, and 46 end early. "193 non-contiguous"
understates this; calling it a defect overstates it. The only genuine bug found
was the classifier: it previously labelled *any* unlinked row as a bound-morpheme
case, which would have excused a genuinely missing whole word. Only a real clitic
chain earns that cause now; everything else is `unknown`, which the audit fails on.

### 3. CCEL historical texts 🟢 (imported 2026-10-27; four volume-only works added 2026-11-22)
The importer is rewritten (idempotent `import_key`, provenance on every row,
fail-closed parsing, resume, dry-run). **17 works are importable**; before
2026-10-26 the catalog advertised 17 while only 5 URLs served real text — the
rest were "Work info" landing pages, dead links, or (for three Gutenberg IDs)
an entirely different book. The importer now refuses all three classes instead
of storing them.

Identity is paired with a scope check (`source_scope_mismatch`): a document that
passes identity but whose own title declares a different catalog work, a series
volume or a list of works is rejected. The combined Confessions+Enchiridion
volume and the raw NPNF/Anselm volumes stay refused as *whole-work* sources; the
four volume-only works below are enabled only through a **named section
extractor** (`SourceCandidate.sections`), which reads the slice's own heading and
fails closed when its anchors are absent.

Measured on 2026-10-27: `npm run import:ccel -- --batch --dry-run` passed 13/13
works (exit 0) and the real `npm run import:ccel -- --batch --no-resume` wrote
1,358 rows (exit 0); `historical_texts` went from 99 to 1,457 rows. Grace
Abounding is the newly resolved work (Gutenberg #654, 16 rows). Run
`supabase/migrations/20261026110000_historical_texts_provenance.sql` and
`supabase/migrations/20261026150000_purge_wrong_book_historical_rows.sql` on a
fresh environment first. See `docs/guides/CCEL_IMPORT_GUIDE.md`. Do not run
`scripts/cleanup-duplicate-historical-texts.ts`.

**Resolved 2026-11-22 — the four volume-only works now import.** Each download
was re-fetched and its structure read; a different URL was never the fix, and
none was guessed. 354 rows were added (1,457 → 1,811):

| Work | Source volume (fetched 2026-11-22) | Slice | Rows |
|---|---|---|---:|
| On the Trinity (Augustine) | `ccel.org/ccel/s/schaff/npnf103/cache/npnf103.txt` | 15 books, 222 chapters + 15 book arguments | 237 |
| Homilies on John (Chrysostom) | `ccel.org/ccel/s/schaff/npnf114/cache/npnf114.txt` | 88 homilies, ending at the Hebrews volume heading | 88 |
| Proslogion (Anselm) | `ccel.org/ccel/a/anselm/basic_works/cache/basic_works.txt` | Preface + 26 chapters, ending at the Monologium | 27 |
| Sinners in the Hands of an Angry God (Edwards) | `ccel.org/ccel/e/edwards/sermons/cache/sermons.txt` | Sermon + Application, ending at the next sermon | 2 |

The extractors live in `scripts/lib/ccel/sections.ts`; the parser uses the slice
heading for the identity/scope gates and stores one row per section with a
`book:01 chapter:000 section:00` locator (zero-padded). The public reader is
`/scholar/historical-texts` (work index at
`/scholar/historical-texts/<author>/<work>`, section pages one level deeper).
The table's raw count is 1,811; the reader counts **1,712 provenance rows**,
excluding 99 pre-provenance duplicates (`import_key is null`) so no work is
listed twice, and it pages past the 1,000-row PostgREST cap (Summa Theologica
has 819 parts). See `docs/audits/2026-11-22-ccel-section-extractors.md`.

Confessions itself imports from Gutenberg #3296; its two CCEL URLs stay
disabled because they are the combined volume.

**2026-11-22, second expansion pass — five more sectioned works (410 rows).**
The ANF01 volume already used for 1 Clement / Barnabas / Diognetus also carries
Justin Martyr and all five books of Irenaeus, and its chapter headings are
uniform enough to slice. Added: *The First Apology* (68), *The Second Apology*
(15), *Dialogue with Trypho* (142), *Against Heresies* (173 = 168 chapters +
5 book prefaces) and *The Epistle of Mathetes to Diognetus* (12). The reader now
shows **33 works / 2,590 sections across 18 authors** (28 / 2,180 / 16 before).

Two source defects needed handling, and both are tested: four Irenaeus chapter
headings print a single hyphen (`Chapter VI--`, no full stop), which a strict
`Chapter N.--` pattern turns into 22 of Book III's 25 chapters; and CCEL prints
a navigation breadcrumb for the next work whose middle line can be exactly the
next work's title (`Against Heresies: Book III`), so anchors now skip
breadcrumb lines (`navigationSpans`/`firstHeading`) and the last chapter of a
slice is trimmed of that block (`trimNavigationBlock`).

Blocked in this pass, with evidence: **Catena Aurea** (chapter 1 unheaded,
chapter 11 heading missing, chapter 15 prints `Chapter 15&lt;.h2&gt;`);
**Four Discourses Against the Arians** (Discourses I–III chaptered, Discourse IV
has no chapter headings at all — only `§§1-5.` and bare paragraph numbers);
**The Mind's Road to God** (Boas's 1953 translation, licence not provable);
**Gregory of Nyssa's works in NPNF2-05** (headings are `§3.`/unnumbered
discourse titles). Surveyed but not attempted: Athanasius's *Life of St. Antony*
(`Chapter I.` headings without summaries), Ignatius (long recension plus four
spurious epistles is an editorial choice), Polycarp/Martyrdom of Polycarp, and
Papias (fragments numbered `I.`, `II.`). Full inventory:
`docs/audits/2026-11-22-library-expansion.md`.

Granularity debt recorded, not changed: *Summa Theologica* (819 chunk rows),
*Summa Contra Gentiles* (104), *Confessions* (32), *City of God* (70), *On
Christian Doctrine* (21), *Enchiridion* (13), *On the Incarnation* (8),
*The Consolation of Philosophy* (5) are content-complete but stored as
`chapter:0` chunks. Re-slicing them changes every existing reader URL for those
works, so it is a separate, deliberate job.

**2026-11-22, Newman pass — six works, 88 rows.** The owner asked "Anything
John Newman?". CCEL's four Newman works are unusable as text: the Apologia is
images-only (560 `Image of page` lines, print basis OUP 1913), *Callista* is a
Notre Dame Press c2000 edition, *Gerontius* is verse, and the *Tracts* are a
multi-author collection. Six Project Gutenberg ebooks were read and sectioned
with new extractors in `scripts/lib/ccel/sections.ts`: *Apologia* (9: Parts
I–VII, Appendix, Postscriptum), *Development of Christian Doctrine* (13:
Introduction + Ch I–XII, 1878 sixth edition), *The Idea of a University* (20:
Preface + nine Discourses + ten University Subjects, sliced before the
`NOTE ON PAGE 478.` index), *Grammar of Assent* (10: Ch I–X, Burns Oates 1874,
sliced before the closing `NOTE.`), and *Parochial and Plain Sermons* Vol. VII
and VIII (18 sermons each, 1891 New Edition). All are Newman's English text
with no translator and no modern apparatus. The reader now shows **39 works /
2,571 sections / 19 authors** (33 / 2,483 / 18 before). Not importable from
these sources: *The Arians of the Fourth Century* (absent from both), P&PS
Vols I–VI (only VII–VIII digitised), *Historical Sketches* (Vol. I of 3 only).
Full survey, edition and term arguments: `docs/audits/2026-11-22-newman.md`.

### 4. Word-based cross-references 🟢 (built)
Now justified: Greek is complete and Hebrew is 98.1% linked, so the earlier
"wait for 70%" gate is satisfied. Remaining constraint is the 5,951 unlinked
Hebrew rows, which will simply produce no candidates.

Landed:
- `lib/services/lexical-cross-references.ts` — lexical axis over
  `greek_occurrences` / `hebrew_occurrences` / `aramaic_occurrences`. Takes a
  Strong's number or a lemma + language, returns bounded, ranked verses.
- Ranking is rarity-first: each shared word contributes `1 / sqrt(frequency)`,
  summed over the requested words, then occurrence count desc, then canonical
  book/chapter/verse order as a final tiebreak. A shared article carries almost
  no weight; a shared hapax dominates.
- Bounded by construction: `limit` defaults to 50 and is clamped to 1..100
  against a candidate window of `limit * 8 * max(1, words/2)` clamped to
  400..2000 rows. The result reports `returned`, `total`,
  `completeCandidateSet` and a `cap.message` such as "Showing 50 of 812 verses
  found among 20,754 examined tokens ...", so a capped answer never claims to be
  exhaustive. When the window is smaller than the corpus the message says so
  outright and notes that the window is database order, not canonical order.
- Empty states are distinct: `no_cross_references` (the word is linked but no
  other verse uses it) vs `occurrence_not_linked` (the occurrence carries no
  lexicon id — the 5,951-row gap). Also `word_not_in_lexicon`, `language_mismatch`
  and `invalid_reference_or_position`.
- Language separation is enforced: Greek G-numbers and Hebrew/Aramaic H-numbers
  never share a table or a cache key. Aramaic rows are reported with
  `confidence: 'thin'` and a note, because 268 verses is not strong evidence.
- TTL cache: 250 entries, 30 minutes, 20% eviction, keyed on
  language + word + limit; corpus data only (no user overlay).
- API: `GET /api/research/lexical-cross-references`, public and read-only,
  rate-limited in `proxy.ts` (anon 20/min + 150/day, signed-in 60/min +
  1,000/day, shared anon daily ceiling so an IP pool cannot mint quota).
- `supabase/migrations/20261027130000_lexical_cross_reference_indexes.sql`
  adds covering `(word_id|strongs_number, book, chapter, verse, ...)` indexes.
  Applied 2026-11-12. Verified with `EXPLAIN (ANALYZE, BUFFERS)`: the G3588
  window (`strongs_number='G3588'` ordered by book/chapter/verse/position,
  limit 50) is an **Index Only Scan**, `Heap Fetches: 0`, ~3 buffers, 2.5 ms.
  The exact-count half of the same PostgREST query still uses the older
  single-column `idx_occurrences_strongs` (1,554 heap fetches, ~240 ms) — that
  is the count, not the data window, and is unchanged by this migration.

### 5. Personal lexicon 🟢 (phase 2 applied 2026-11-12)
Per-user glosses and suppressions with personal-first display, core as fallback,
layer attribution on every sense.

Phase 2 added here:
- `override` — sparse field overrides. Unset fields inherit core; every
  overridable field is returned with `layer: 'personal' | 'core'`, `coreValue`,
  `addedToCore` and the owning `entryId`, so provenance is per field rather than
  a blanket "personal" label. Field order is canonicalised, so re-saving the
  same override is byte-identical.
- `split` — multiple user senses per entry, ordered by `position` (not insertion
  order), each citing `core_sense_index` / `core_sense_text`. Reordering replaces
  the whole sense list atomically via `personal_lexicon_replace_split_senses`;
  re-saving an identical split is a no-op. Retargeting a stored split or
  override to a different Strong's/lemma is refused, and `splitSenses` on a
  `gloss`/`suppression` row is rejected before it reaches the database.
- The core quote shown next to an override/split is the complete, unmodified
  core definition — hiding a sense with `suppression` does not shorten it.
- Rendering: `components/lexicon-entry.tsx` consumes `personal.fields` for
  header transliteration/POS plus a provenance row, and
  `components/personal-lexicon/personal-split-senses.tsx` renders every sense
  with `data-sense-position` and its `from core:` citation.
- `tests/migrations/personal-lexicon-phase2.test.ts` pins the SQL/TypeScript
  contract (columns, generated `target_key`, non-partial unique index, CHECKs,
  RLS incl. parent-ownership on sense writes, append-only revisions trigger,
  RPC signature/grants) so schema drift fails a test instead of production.

Known residual: `core_sense_index` is resolved against the live core sense list,
so if a core entry's senses are reordered upstream the `from core:` citation can
point at a different sense than the one the user split from. The snapshot in
`core_sense_text` is the honest reference; the resolver currently prefers the
live text.

### 6. Voice capture 🟢 (applied 2026-11-12)
Phonetic capture plus user annotation. Not ASR transcription: general speech
models fabricate fluent text from non-speech, so the canonical record must be
the sound layer and the user's own glosses. See the planning doc.

Capture-not-decode is enforced in four layers, not by convention:
- schema — `voice_captures.phonetic_origin` has `check (phonetic_origin =
  'manual')`, and there is no transcript or translation column at all;
- writes — the create plan hard-codes `phonetic_origin: 'manual'` with empty
  notation/annotation, and PATCH accepts only title, phonetic text, annotation
  and a personal-lexicon link;
- requests — unknown keys are rejected, and any key matching
  `transcri|translat|interpret|machineGloss|predictedMeaning|asrText|rawText`
  is a 400 (`app/api/capture/respond.ts`);
- responses — every payload passes `assertNoMeaningFields`, which throws rather
  than serialise such a field (`lib/services/voice-capture.ts`).

Storage is a private bucket with server-chosen `{user_id}/{capture_id}/source.ext`
paths, `upsert: false` upload tickets, owner-scoped RLS plus explicit
`.eq('user_id', ...)`, and 120-second signed playback URLs. Every route is
authenticated (401 anonymously) and durably rate-limited.

Known residual, assessed 2026-11-18 and deliberately **not** implemented — it
needs a product decision, not an operator step:

- `audio_status` never flips to `missing` on its own, so audio removed
  out-of-band (lifecycle rule, manual cleanup) still shows Listen and answers
  503 "temporarily unavailable" — implying a transient outage rather than
  permanent loss.
- There is no sweeper for abandoned `pending` reservations. Nothing is queued
  today: `voice_captures` holds 0 rows and the `voice-captures` bucket holds 0
  objects (checked 2026-11-17 13:53Z).
- Neither fix is as mechanical as the rate-limit prune, so neither was made:
  a `pending` row is not inert. `PATCH /api/capture/[id]` accepts `title`,
  `phonetic_text` and `annotation` on it, so a reservation can hold text the
  user typed and never uploaded audio for; deleting it on a timer destroys user
  content, and the planning doc's own policy is "audio is kept until the user
  deletes the capture". The object, if the upload did land, must be removed
  through the Storage API — deleting a `storage.objects` row from SQL orphans
  the bytes — so a correct sweeper is an app-side worker, not a migration.
- Recommendation, if the residual is picked up: flip `pending` → `missing`
  (never delete) for rows older than 30 days, which matches the column's stated
  meaning ("the notation survives without it"); reconcile `present` rows whose
  `audio_object_path` is absent from `storage.objects` the same way; and have
  the route delete enqueued objects through the Storage API first, row second.
  That is the F.5/C.5 design already written in the planning doc, and it should
  land with the `pending_storage_deletions` queue rather than as a standalone
  cron.

### 7. API spend controls 🟢 (enforced in code; operator steps closed 2026-11-18)
A `proxy.ts` guard now applies a durable Postgres fixed-window quota to every
paid route (voice, content, research, theologian, translation, devotional,
embeddings), with a shared anonymous daily ceiling per policy so an IP pool
cannot mint fresh quota. Read-only corpus routes stay public and skip the auth
round trip. Voice generation now requires a signed-in owner; translation-cache
admin routes require an `ADMIN_USER_IDS` allowlist that fails closed; commentary
feedback is body- and field-bounded.

Operator steps, all closed and re-checked 2026-11-18:
- `public.api_rate_limits` exists live (RLS enabled, no policies — service-role
  only).
- `RATE_LIMIT_HASH_SALT` and `ADMIN_USER_IDS` are both set in Vercel
  Production.
- The durable limiter was repaired in `7be08f9`: it had never resolved its
  service-role client on the proxy path, so every guarded request silently fell
  back to a per-instance memory counter.
- `select public.prune_api_rate_limits();` runs daily at 03:17 UTC as `pg_cron`
  job `veritas-prune-api-rate-limits`. The job had existed live since at least
  2026-11-14 but **no migration created it**; that is fixed by
  `20261118001000_bookkeeping_prune_jobs.sql`, which unschedules by name and
  re-schedules so it converges on one job. Its last recorded daily run
  (`jobid` 1, 2026-11-17 03:17:00Z) and a controlled `pg_cron` fire at
  2026-11-17 13:53:00Z both succeeded; the latter deleted the 26 rows whose
  `expires_at` was older than the function's 2-day keep (91 → 65 rows).

Sibling housekeeping found in the same audit: `public.cleanup_old_audio_cache()`
enforces 90-day retention on `audio_cache` (base64 MP3 bytes), but `cron.job`
held no `audio-cache-cleanup` row — the scheduling block in
`20261026100000_audio_cache_hardening.sql` had left nothing behind. The same
migration now schedules it at 03:29 UTC, and a controlled fire removed the one
stale row (1 → 0). The table's ~19 MB file is pre-existing bloat with 0 live
rows and has never been autovacuumed; reclaiming it needs a one-off
`vacuum full public.audio_cache`, not a schedule change.

Signup is CAPTCHA-gated (verified 2026-11-19): `/api/auth/signup` calls
`verifyTurnstile` and fails closed — 400 on a missing or invalid token, 503 on a
misconfigured secret. The earlier "open signup has no CAPTCHA" note is retired;
per-user quotas remain self-service for signed-in users.

## Migrations: applied (verified 2026-11-13)

All nineteen are applied to the live project; every object below resolves. The
four newest before the 2026-11-13 batches were verified object-by-object against
the live schema on 2026-11-12, and the 2026-11-13 batches on 2026-11-13
(constraints, indexes, RLS, policies, triggers, grants), not just by name.

```
20261026100000_audio_cache_hardening.sql              applied
20261026110000_historical_texts_provenance.sql        applied
20261026120000_personal_lexicon.sql                   applied
20261026130000_api_rate_limits.sql                    applied
20261026140000_sermon_runs_rls_and_audio_bucket.sql   applied
20261027100000_hebrew_lexicon_state_and_aramaic_union.sql   applied 2026-11-12
20261027110000_personal_lexicon_phase2.sql                  applied 2026-11-12
20261027120000_voice_capture.sql                            applied 2026-11-12
20261027130000_lexical_cross_reference_indexes.sql           applied 2026-11-12
20261112090000_hebrew_morphemes_rls.sql                     applied 2026-11-12
20261113090000_close_definer_write_functions.sql            applied 2026-11-13
20261113100000_user_data_rls.sql                             applied 2026-11-13
20261113110000_drop_obsolete_backups.sql                     applied 2026-11-13
20261113120000_occurrence_tables_rls.sql                     applied 2026-11-13
20261113130000_hebrew_morphemes_audit_role_policy.sql        applied 2026-11-13
20261113140000_corpus_tables_rls.sql                         applied 2026-11-13
20261113150000_scholar_works_rls.sql                         applied 2026-11-13
20261113160000_cache_tables_rls.sql                          applied 2026-11-13
20261113170000_semantic_bible_search_ambiguous_term.sql       applied 2026-11-13
```

`20261112090000` exists because `20261027100000` created
`hebrew_occurrence_morphemes` without RLS, and Supabase's default public-schema
grants left it fully writable by `anon`. It is now read-only for client roles:
RLS on, one permissive SELECT policy, INSERT/UPDATE/DELETE/TRUNCATE revoked, and
a verification block that raises (rolling back) rather than committing a table
that still has a write policy. Proven live: anon `select` returns 0 rows of an
empty table and succeeds; anon `insert` fails `42501`.

The 2026-11-13 batches closed the approved subset: `20261113090000` revokes the
three `SECURITY DEFINER` place-writing RPCs from `public`/`anon`/`authenticated`,
grants them only to `service_role`, pins `search_path = public, pg_temp`, and
flips `commentary_feedback_summary`, `hebrew_unpositioned_occurrences` and
`hebrew_verse_word_gaps` to `security_invoker`; `20261113100000` enables RLS with
**zero policies** on `commentary_feedback`, `commentary_runs`,
`user_breakthroughs`, `user_learning_patterns`, `live_engagement` and
`community_insights` (service-role only); `20261113110000` drops the three 2025
backups (`gre_wd_backup_20250212` 5,624 rows, `heb_wd_backup_20250212` 8,724,
`word_embeddings_backup_20250212` 1,052) and locks the 45-row
`hebrew_occurrences_annotation_backup_20261021` the same way.

The RLS pass is now **complete**: `get_advisors` → `rls_disabled_in_public`
reports **1**, down from 27. The only remaining table is `spatial_ref_sys`,
which is intentionally exempt: it is PostGIS-owned (`relowner = supabase_admin`),
cannot be locked as `postgres`, and must NOT get RLS because `ST_Transform` reads
it as the invoking role.

Batches 2b, 2c and 3 closed the other thirteen on 2026-11-13:

- `20261113140000_corpus_tables_rls.sql` — `biblical_texts`,
  `enhanced_biblical_texts`, `thematic_dictionary`, `thematic_relationships`,
  `biblical_places`, `biblical_events`, `historical_boundaries`;
- `20261113150000_scholar_works_rls.sql` — `scholar_works`,
  `scholar_works_embeddings`;
- `20261113160000_cache_tables_rls.sql` — `cached_translations`,
  `instant_answers`, `content_templates`, `translation_quality_reports`.

Each has RLS on, exactly one permissive SELECT policy for `anon, authenticated`
(`using (true)`), zero write policies, and `revoke all privileges` from both
roles followed by a re-grant of SELECT. `veritas_audit_ro` is deliberately not
named in these policies: it holds no SELECT grant on any of the thirteen, and
the nightly audit reads only the three occurrence tables, so adding it would be
a no-op. The nightly-audit rule still applies to every table that role actually
reads.

The browser-side search RPCs (`semantic_bible_search`,
`contextual_bible_search`, `cross_reference_semantic_search`,
`get_recommended_content`) are SECURITY INVOKER (`prosecdef = false`, verified
live), so `enhanced_biblical_texts` and `thematic_dictionary` needed a real anon
SELECT policy: without it, browser semantic search would return nothing without
raising. Proven with the anon key over REST after the lock —
`contextual_bible_search` returned rows, `cross_reference_semantic_search`
returned 3,489 bytes for `1 Peter 1:3`, and `/api/geography/places|events|boundaries`
returned 59 places, 0 events (empty table) and 13 boundaries. `biblical_places`
was the one table where RLS was not the only gate, so its migration re-asserts
that `anon`/`authenticated` cannot EXECUTE `insert_biblical_place`,
`update_biblical_place` or `update_biblical_place_coordinates`.

The same verification pass found that `semantic_bible_search` itself was broken
for every role, before and after the lock: `400` / `42702 column reference
"term" is ambiguous`, because `unnest(query_terms) as term` shadowed
`thematic_dictionary.term`. It was a body defect, not a policy one — it failed
identically as `service_role`. `20261113170000_semantic_bible_search_ambiguous_term.sql`
recreates the function with the alias renamed to `query_term` and the comparison
written as `lower(td.term) = query_term`; it is still SECURITY INVOKER
(`prosecdef = false`), same signature, same `RETURNS TABLE`, no pinned
`search_path` (there was none), and the same ACL. Proven live after applying:
anon `POST /rest/v1/rpc/semantic_bible_search` with `{"search_query":"love"}`
returns **200 with 5 rows** (`Galatians 5:22` first, matching theme `love`), and
so does `service_role`. The fix had to go one line further than the rename: the
synonym test was `query_term = any (select array_agg(...))`, which compares a
scalar with each *row* of the subquery and failed with `42883 text = text[]` as
soon as the ambiguity stopped masking it; it is now an `exists` over the
unnested synonyms.

Batch 2a, `20261113120000_occurrence_tables_rls.sql`, closed the three
occurrence tables: RLS on, exactly one permissive SELECT policy per table
(`using (true)`) granted to `anon`, `authenticated` **and** `veritas_audit_ro`,
zero write policies, and `revoke all privileges` from all three roles followed
by a re-grant of SELECT. Proven live after applying: anon and `service_role`
REST reads of all three tables returned HTTP 200 with a row; both
`security_invoker` views returned rows to anon (`aramaic_occurrence_union` 3,
`hebrew_occurrence_lexicon_states` 1); and an anon DELETE was refused with HTTP
401 `42501 permission denied for table hebrew_occurrences`, never 204.

Resolved: `20261113130000_hebrew_morphemes_audit_role_policy.sql` recreates the
`hebrew_occurrence_morphemes` SELECT policy with `veritas_audit_ro` added. The
old policy named only `anon, authenticated`, and because that role has
`rolbypassrls = false` it read 0 morpheme rows. Executed as the role inside a
rolled-back transaction, the four tables now return 305,507 / 142,096 / 4,305 /
125,932 rows.

Verified state of the four:

- `aramaic_occurrence_union` = **4,830 rows, 268 verses, zero gaps**;
  `aramaic_occurrences` = 4,305 positioned rows; `hebrew_occurrences` still has
  5,951 rows with `hebrew_word_id IS NULL` across 4,802 verses.
- `hebrew_occurrence_morphemes` = **125,932 rows over 60,675 occurrences**
  (2026-11-18): 11,996 rows over the 5,951 occurrences whose `hebrew_word_id`
  is NULL, plus 113,936 rows over 54,724 linked occurrences whose form spells a
  fused chain (§1). No row is left `unclassified` in
  `hebrew_occurrence_lexicon_states` (299,556 `linked`, 5,945 `morpheme_linked`,
  6 `partially_linked`, 0 `no_lexicon_entry`, 0 `unresolved`).
- `personal_lexicon_entries.target_key` is a stored generated column, its
  unique index is non-partial, and `anon` reads 0 rows from all three personal
  lexicon tables (`begin; set local role anon; …; rollback;`).
- `voice_captures` has 23 columns and no transcript/translation column;
  the `voice-captures` bucket is private, 25 MiB, audio MIME types only;
  `anon` is denied at the grant level (not merely by RLS).

### Migration ledger residual: 26 files have no ledger row

Verified against the live project on 2026-11-14, re-measured 2026-11-19 and
2026-11-22. `supabase/migrations/` holds **105** files (this includes
`20261114190000_word_study_rls_initplan.sql`, applied through `apply_migration`
on 2026-11-14 and therefore ledgered, and the newest
`20261121120000_lexicon_filing_repairs.sql`);
`supabase_migrations.schema_migrations` holds **79** rows. Every ledger row is
matched to a file and none is orphaned: the 79 objects all exist in the live
catalog. The difference is **26 files that were applied out of band** before the
MCP workflow existed and never got a ledger row.

Consequence: a fresh `supabase db push` still OFFERS to replay those 26. They are
written re-runnable (guarded DDL, idempotent DELETEs) — spot-checked on
`20261024090000`, `20261026120000`, `20261112090000` and `20261114020000` — so a
replay should be a no-op. Do not rely on "should": it is noisy and looks like an
unapplied migration set, and a replay that is only *probably* safe is not a state
to leave a production project in.

Do **not** backfill the ledger automatically. The reconcile tool's INSERT is
deliberately human-reviewed; a row in `schema_migrations` asserts that the file
ran, and a blind backfill can also hide a genuinely unapplied file.

```
20261024090000_remove_out_of_range_cross_references.sql
20261025090000_fingerprint_aramaic_union.sql
20261025120000_translation_quality_report_version.sql
20261025130000_greek_occurrences_text_base.sql
20261025140000_reconcile_remaining_unpositioned_hebrew.sql
20261025150000_readonly_audit_role.sql
20261026100000_audio_cache_hardening.sql
20261026110000_historical_texts_provenance.sql
20261026120000_personal_lexicon.sql
20261026130000_api_rate_limits.sql
20261026140000_sermon_runs_rls_and_audio_bucket.sql
20261026150000_purge_wrong_book_historical_rows.sql
20261027100000_hebrew_lexicon_state_and_aramaic_union.sql
20261027110000_personal_lexicon_phase2.sql
20261027120000_voice_capture.sql
20261027130000_lexical_cross_reference_indexes.sql
20261112090000_hebrew_morphemes_rls.sql
20261113090000_close_definer_write_functions.sql
20261113100000_user_data_rls.sql
20261113110000_drop_obsolete_backups.sql
20261113140000_corpus_tables_rls.sql
20261113150000_scholar_works_rls.sql
20261113160000_cache_tables_rls.sql
20261114000000_performance_metrics_insert_policy.sql
20261114010000_get_recommended_content_security_definer.sql
20261114020000_performance_metrics_retention.sql
```

To regenerate the list, ask MCP `execute_sql` for
`select version, name from supabase_migrations.schema_migrations order by version`,
then diff its `name` values (and the leading timestamp of each `version`) against
`ls supabase/migrations` with `.sql` stripped. A file whose timestamp appears
neither as a ledger `version` nor inside a ledger `name` is residual. Beware the
2026-11-14 rows: `apply_migration` stores the application timestamp in `version`
and the file's own timestamp in `name` (e.g. version `20261114105729`, name
`20261114150000_word_study_entries`), so match on both columns.

Manual reconcile procedure, one file at a time:

1. Confirm every object the file creates/alters exists in the live catalog
   (`list_tables`, `pg_policies`, `pg_indexes`, `pg_proc`), so the row is true.
2. Read the file and confirm it is idempotent; if it is not, stop and treat it as
   unapplied rather than ledgering it.
3. Insert exactly one row, after review:
   `insert into supabase_migrations.schema_migrations (version, name) values ('<file timestamp>', '<basename without .sql>');`
4. Re-run `list_migrations` (expect 79 rows) and `supabase migration list`
   locally; `supabase db push` should then offer nothing.

### Hebrew morpheme backfill: run 2026-11-13

The migration classifies; the backfill populated it on 2026-11-13 (§1). The
reproduction recipe, safe to re-run because it is idempotent:

```
npx tsx scripts/backfill-hebrew-morphemes.ts --dry-run   # 5,853 / 97 / 1, exit 0
npx tsx scripts/backfill-hebrew-morphemes.ts --apply --limit=N
npx tsx scripts/backfill-hebrew-morphemes.ts --apply --all
npm run audit:occurrences -- --lexicon --scope=database
```

`--limit=N` used to select the first N unlinked rows by id while the parent
`hebrew_word_id` was never written, so repeating the *same* N was a no-op: it
re-upserted the same rows and resolved nothing new. Since 2026-11-25 the
`unlinked` selection excludes every occurrence that already has a row in
`hebrew_occurrence_morphemes` (an embedded `is null` filter, applied before
LIMIT), so each bounded run starts where the last one stopped; on the complete
corpus the same command reports 0 occurrences and writes nothing. The
2026-11-13 run below measured **5,853 morpheme_linked / 97 no_lexicon_entry / 1
unresolved** (11,996 child rows) because that version classified all 5,951
unlinked occurrences and did not consult the child table. `--scope=linked`
remains a census and is deliberately not filtered this way: its writable class
was drained by `--all`, and every other row in that scope is `deferred` by
design (no child rows are ever written for it).

`npm run audit:occurrences -- --lexicon --scope=database` on 2026-11-13 exited 0
(84s) through the REST path and printed the 5,951 as 5,853 / 97 / 1.

### Linked occurrences: `--scope=linked`, applied 2026-11-18

The same script classifies the rows that already carry a lemma. It writes a child
row only for a shape that has exactly one lexical stem, that stem is the word the
row is already linked to, every leading part is a consonant-verified clitic, and
`reconstructsForm` reproduces the stored form exactly; everything else is
`deferred` with a printed reason and gets no rows. `--apply` refuses an unbounded
write unless `--all`, `--book` or `--limit` is given. Because this scope is a
census, it is not filtered on existing child rows; a bounded linked run
re-classifies the same slice (writes are upserts), which is the intended
behaviour for re-checking a book.

```
npx tsx scripts/backfill-hebrew-morphemes.ts --scope=linked                     # census, nothing written
npx tsx scripts/backfill-hebrew-morphemes.ts --scope=linked --book=Genesis --apply
npx tsx scripts/backfill-hebrew-morphemes.ts --scope=linked --book=Psalms  --apply
npx tsx scripts/backfill-hebrew-morphemes.ts --scope=linked --apply --all        # run 2026-11-18; see the audit
```

2026-11-18 census: 299,556 linked occurrences, **54,724 classifiable**
(113,936 child rows), **244,832 deferred**, `0` boundary failures. The same day
the whole writable class was applied: 51,814 occurrences (107,974 rows) were
new, and the Genesis 1–3 / Psalms slice (2,910 occurrences, 5,962 rows) was
re-upserted unchanged. Record:
`docs/audits/2026-11-18-hebrew-morphemes-linked-full.md`.

### How to run SQL against this project

`POSTGRES_URL` in `.env.local` is **stale**: `psql` fails with `28P01`
(password authentication failed). Do not retry it and do not "fix" the password
by guessing.

Use the Supabase MCP tool `execute_sql` in namespace
`plugin-supabase-supabase` with `project_id: "quxkresmbyfgfzaemadj"` (project
`veritas`, PostgreSQL 17.6, connects as `postgres`). `list_tables` and
`get_advisors` are in the same namespace. Prefer `apply_migration` for DDL —
the hand-apply path is what produced this inventory in the first place.

Known live finding from that pass: `public.hebrew_occurrence_morphemes` **had**
RLS disabled while `anon`/`authenticated` held the full table grant, so an
anonymous client could write corpus rows (`20261112090000` fixed it — see the
applied-migrations section). It matches the pre-existing pattern on
`hebrew_occurrences` / `greek_occurrences` / `aramaic_occurrences` (28 tables in
total), so it is not a new class of exposure — but it is a new writable table.


## Re-evaluated priorities

Word-based cross-references rise, because the blocking statistic was wrong.
Aramaic contiguity and Hebrew lexicon links are data-quality work that no
feature flag can hide. API spend control outranks all feature work.

## Next steps (planned 2026-11-13)

### P0 - make the data work visible ✅ closed 2026-11-13, re-verified 2026-11-17
Both items were implemented in `57e74d4` on the same day this plan was written.
The record is kept because the claim was committed out of date and has since
sent readers back to already-finished work.

1. **Hebrew morphemes — done and served.** `lib/services/chapter-lexicon.ts`,
   `lib/services/verse-unit.ts` and `lib/services/bible-data-service.ts` read
   `hebrew_occurrence_morphemes` for every occurrence that can carry a split —
   an unlinked row, or a linked row whose `form` contains `/` (since
   2026-11-18; §1) — and attach the parts; `components/chapter-lexicon.tsx` and
   `components/word-meaning-popover.tsx` render them. Only `state = 'linked'`
   carries a definition; `no_lexicon_entry` and `unresolved` are named absences.
   See §1 for the live before/after and the anon-policy check.
2. **Aramaic union — done in the chapter reader and the BHSA explorer.**
   `lib/services/chapter-lexicon.ts` reads `aramaic_occurrence_union` directly
   (`loadAramaicUnionRows`, with pronunciation hydrated by `occurrence_id`) and
   `lib/services/bhsa-discourse-service.ts` takes its word set from the same
   view. `/api/research/original-language` is the remaining route that reads
   `aramaic_occurrences` and unions it with the Hebrew companion in code
   (`mergeAramaicVerseRows`); its served verse is still the positional union —
   Daniel 2:9 returned all 26 positions on 2026-11-17, with the borrowed row
   labelled `origin: backfill` — it just does not read the view. Switching that
   route needs its own pass: the view exposes `strongs_number`, `lemma` and
   `definition` but not `transliteration`, `phonetic` or the BHSA columns, which
   that path hydrates by `occurrence_id` (the pattern `loadAramaicPhonetics`
   already uses), and it must not regress Daniel 2:4's four H-coded rows or
   Genesis 31:47, which the union omits (see the denominators at the end).

**Residual closed 2026-11-18.** The 5,951 *unlinked* occurrences were classified
first; a fused form that carries a `hebrew_word_id` then had zero child rows, so
Genesis 1:1 `בְּ/רֵאשִׁית` (H7225) showed only its head gloss. The
`--scope=linked` run wrote the whole writable class — 54,724 linked occurrences,
113,936 child rows — leaving 244,832 deferred with a printed reason. See §1.

### P0 - production configuration ✅ closed 2026-11-19
All of these are set in Vercel Production as of 2026-11-19, and the cron
endpoint was re-checked live (`/api/cron/daily-devotional` answers **401**, not
the 503 an unset secret returns). The record is kept because the requirement was
real: signup fails closed with 503 until these exist.
- `NEXT_PUBLIC_SITE_URL` is set to `https://www.veritasapp.au` for Production
  as belt-and-braces. That `www` host is the canonical origin: the apex
  308-redirects to it, so a canonical naming the apex would point at a redirect.
  Leaving the var unset is also correct — `lib/site.ts` falls back to the same
  origin and refuses to let a `*.vercel.app` deployment host win;
- `TURNSTILE_SECRET_KEY` / `NEXT_PUBLIC_TURNSTILE_SITE_KEY` are set for
  Production (widget "Veritas signup", secret verified against siteverify, and
  `/api/auth/signup` calls `verifyTurnstile`, failing closed). Preview
  deployments are only covered if `*.vercel.app` preview hosts are added to the
  widget's allowed domains;
- `RATE_LIMIT_HASH_SALT` and `ADMIN_USER_IDS` are set in Production;
- the daily prune is scheduled in Postgres already (`pg_cron` job
  `veritas-prune-api-rate-limits`, `17 3 * * *` UTC); no Vercel var needed.

### P1 - stop the class recurring ✅ closed 2026-11-23
`pg_default_acl` granted `arwdDxtm` on every new `public` table (and `rwU` on
sequences, `X` on functions) to `anon` and `authenticated`, which is why this
class kept reappearing in every new migration. Fixed once, for the `postgres`
grantor, in `20261124120000_privilege_hardening.sql`; the remaining grants on
existing tables were tightened to what their policies can exercise. The
copy-paste skeleton for new tables is `docs/guides/MIGRATION_TEMPLATE.md`.

Measured after the fix (grantor `postgres`):

| object | before | after |
| --- | --- | --- |
| tables | `anon=arwdDxtm, authenticated=arwdDxtm` | `postgres`, `service_role` only |
| sequences | `anon=rwU, authenticated=rwU` | `postgres`, `service_role` only |
| functions | `anon=X, authenticated=X` | `postgres`, `service_role` only |

The `supabase_admin` grantor still carries the old defaults: it owns only the
PostGIS objects in `public`, and `postgres` is not a member of that superuser
role, so the migration's guarded block raises a notice instead of pretending.
A superuser connection must run the same four statements for it.

Existing tables: 50 of 81 held a client write grant; 49 were tightened (23 lost
every write, 26 kept the writes their policies describe). `spatial_ref_sys` is
the one left alone — PostGIS-owned, and the migration guards forbid altering it.
Full census, proofs and the `security definer` findings are in
`docs/audits/2026-11-23-privilege-hardening.md`.

**Function caveat, measured.** `ALTER DEFAULT PRIVILEGES ... REVOKE EXECUTE ON
FUNCTIONS FROM PUBLIC` does not remove PostgreSQL's hard-wired `PUBLIC=X` on
functions; a function created after the change still carried `{=X/postgres,...}`.
`anon` inherits `PUBLIC`, so a new function stays anonymously callable until its
migration revokes it. The template therefore ends every function with
`revoke all on function ... from public;` before its explicit grant.

### P2 - known defects
- A split's `from core:` citation resolved against the **live** core sense list,
  so an upstream reorder silently re-pointed it. Fixed 2026-11-23:
  `splitLineage` in `lib/services/personal-lexicon.ts` now prefers the stored
  `core_sense_text` snapshot and falls back to the live sense only for rows
  written before the snapshot existed. Pinned by
  `tests/personal-lexicon/phase2.test.ts` ("cites the stored core sense snapshot
  when the live list is reordered upstream").
- Voice capture's `audio_status` never becomes `missing` for a `present` row
  whose object was removed out-of-band, so it still shows Listen and answers 503
  "temporarily unavailable". The abandoned-`pending` half closed 2026-11-25:
  `public.sweep_abandoned_voice_captures(interval)` (default 24 hours, ageing on
  `created_at`) marks a stale reservation `missing` — keeping the user's
  notation and gloss — and the nightly job
  `veritas-sweep-abandoned-voice-captures` runs it at 03:47 UTC, from
  `20261125120000_voice_capture_pending_sweep.sql`.
- `backfill-hebrew-morphemes --limit=N` re-selected the first N by id because
  the write leaves `hebrew_word_id` NULL, so repeating the bound never advanced.
  ✅ closed 2026-11-25: the unlinked selection excludes occurrences that already
  have a `hebrew_occurrence_morphemes` row.
- `commentary-pipeline-service.ts` still writes with `SERVICE_ROLE || ANON`.
- `performance_metrics` is append-only browser telemetry as of 2026-11-14: the
  INSERT-only policy `performance_metrics_telemetry_insert` accepts any row from
  `anon`/`authenticated`, so the `lib/services/performance-monitor.ts` write is
  no longer denied with `42501`, and neither client role holds DELETE or UPDATE.
  Because the payload is unvalidated by design, retention is the compensating
  control: `pg_cron` job `veritas-prune-performance-metrics` runs daily at 03:41
  UTC and calls `public.prune_performance_metrics()`, which deletes telemetry
  older than 90 days and is EXECUTE-able by `service_role` only.
- `get_recommended_content` is fixed as of 2026-11-14: it is now SECURITY
  DEFINER with `search_path = public, pg_temp`, and the caller-supplied
  `user_id` is honoured only when it equals `auth.uid()`, or when a service-role
  request has no JWT subject. Anon, mismatched uuids and direct SQL sessions
  with no JWT all get the general recommendations, so the `reason` string can
  never echo another reader's interests, and `user_learning_patterns` stays
  service-role-only. Migration
  `20261114010000_get_recommended_content_security_definer.sql`. It still has no
  app caller, so whether recommendations become a public feature remains a
  product decision.
  ✅ closed 2026-11-25: the decision was to retire the RPC, not to keep it
  broken. `20261125130000_retire_get_recommended_content.sql` drops it with
  `drop function if exists` (the callers grep over `app/`, `components/`,
  `lib/`, `scripts/` and `tests/` returns nothing), and the idea is kept in
  `docs/research/2026-11-25-reader-recommendations-idea.md`. The drop removes
  the last reader of `user_learning_patterns`, which stays closed (RLS on, no
  policy, no client grant); `lightning_search` and `enhanced_biblical_texts`
  survive with their 118 rows each and are not orphaned.
- `hebrew_occurrence_morphemes` retains `REFERENCES`/`TRIGGER`/`MAINTAIN` grants
  for `anon`/`authenticated`. They cannot write a row, but it is untidy.
  ✅ closed 2026-11-23 by `20261124120000_privilege_hardening.sql`, which
  revoked those three from both roles and left the SELECT policy intact.

### P2 - four CCEL works still need a section extractor — RESOLVED 2026-11-22
On the Trinity (NPNF1-03), Homilies on John (NPNF1-14), Proslogion (Anselm's
four-work collection) and Sinners in the Hands of an Angry God (Select Sermons)
were imported-but-disabled because each source is a whole volume. The fix was
not a URL: each volume's own headings give a clean slice, so a named section
extractor now reads the work out of the volume, fails closed when an anchor is
missing, and the slice's heading — not the volume's title — is what the identity
and scope gates check.

Imported 2026-11-22: 237 + 88 + 27 + 2 = **354 rows**, `historical_texts`
1,457 → **1,811** raw rows (**1,712** provenance rows; 99 earlier duplicates have
no `import_key` and are excluded by the reader). Idempotent (`import_key`
re-upsert changed no counts) and verified in the DB (no NULL keys or section
numbers, one row per section). The public reader is
`/scholar/historical-texts`; every section page renders the actual source text
with previous/next navigation and the CCEL URL. The 1,000-row PostgREST cap was
found and fixed by paging, so the library reports all 17 works and 1,712
sections (Summa Theologica alone is 819 parts). Evidence and per-work counts:
`docs/audits/2026-11-22-ccel-section-extractors.md`.

### P2 - CCEL index appendixes were stored as text — RESOLVED 2026-11-22
The Summa Theologica's final 60 rows (and 55 rows in six other works) were CCEL's
auto-generated `Indexes` / `Index of Scripture References` / `Visible links` /
`References` blocks, stored as if they were text. The chunked importer had no
appendix boundary, so the reader rendered `file:///` URLs and bare pointer lists.

Measured extent: **115 affected rows**, not the 94 that contain a URL — 107
wholly index furniture (15 of them pointer-only, no URL) and 8 boundary rows
whose real prose is followed by the appendix. Migration
`20261122120000_historical_texts_prose_length.sql` adds a reversible
`prose_length` column (`NULL` = all prose, `0` = furniture only, `n` = truncate
at `n`) and backfills the measured boundaries; the reader excludes `0` and
renders only the prose prefix of a boundary row. The library reports
**2,483** sections (was 2,590) and the Summa **753** parts (was 819). No
`full_text` was rewritten and no row was deleted. `scripts/lib/ccel/appendix-guard.ts`
now fails a future import closed with `appendix_in_body` when a slice is
URL-dominated, pointer-dominated or starts an appendix heading. Full counts,
proof that the real text is intact, and residuals:
`docs/audits/2026-11-22-index-appendix-quarantine.md`.


### P3 - browser verification
Closed 2026-11-22. Phase-2 lexicon rendering has since been exercised in the
browser, and so has the voice-capture path.

**Voice capture is verified end to end in a real browser** (production
`www.veritasapp.au`, deployment at `9353a3d`): a live `MediaRecorder` capture and
a file upload both landed as `present` rows in `voice_captures` with matching
objects in the private `voice-captures` bucket, played back through a 120-second
signed URL, accepted the user's notation and gloss, and deleted row-and-object
together. Permission-denied, oversize, bad-MIME and unauthenticated paths each
showed a visible message; none was silent. The one real gap found — a valid
`.m4a`/`.webm` whose browser-reported type is empty or `video/*` was refused as
"not an allowed audio type" — is fixed in `components/capture/audio-mime.ts`.
Full detail, the storage-policy verdict, the defects left for a product decision
and the two test rows awaiting cleanup are in
`docs/audits/2026-11-22-voice-capture-browser.md`.

### Lexicon corpus synthesis — the derived view MUST be refreshed after an import
`public.lexicon_word_verses` is a **materialised** view (one row per language,
Strong's number and verse) that backs `lexicon_collocations`,
`lexicon_concentration`, `lexicon_concentration_outliers`,
`lexicon_cluster_seeds` and `lexicon_cooccurrence_matrix`. It is derived from
`lexicon_corpus_tokens`. Nothing refreshes it automatically: after any corpus
import run

    refresh materialized view public.lexicon_word_verses;

or the analysis endpoints keep serving the previous census while
`/lexicon/[strongs]` reads the live view. Verified 2026-11-14 that the two
agree today: 441,652 tokens in both, and `lexicon_word_verses` sums to the same
441,652 rows (375,541 word/verse groups).

**Re-measured 2026-11-22: still current — no refresh was needed.** The view and
a live aggregation of `lexicon_corpus_tokens` hold the same 375,541 rows and
441,652 tokens, a row-level `EXCEPT` differs in **0** rows in either direction,
and **0 of 14,064** Strong's numbers disagree on token or verse count. The risk
is latent, not live. The check is now repeatable:

- `npm run check:view-freshness -- --scope=database` — the complete comparison
  in one READ ONLY statement (exit 1 on divergence, 2 when the credential
  cannot read). Run it after any corpus import.
- `.github/workflows/lexicon-view-freshness.yml` runs daily at 05:53 UTC with
  no secret. It compares the **16 numbers** `/lexicon/analysis` publishes
  (15 Hebrew, 1 Greek) against their entry pages. That is a canary, not proof:
  it catches drift it touches and cannot see the rest. It fails if the table
  cannot be parsed, so a layout change is blind loudly, never green.
- The full check cannot run unattended today: `veritas_audit_ro` (the only
  Actions database credential) has no SELECT on either relation, and the
  service-role key is deliberately not in scheduled jobs. The one-line grant
  that would change that, and the 24h `lexicon-relations` cache that outlives a
  refresh, are recorded in `docs/audits/2026-11-22-derived-view-freshness.md`.

Minimum support is mandatory and printed with every result: collocation pairs
need n = 5 shared verses; the cluster vocabulary needs >= 30 tokens per number
with pair support >= 2 shared verses; concentration outliers need >= 30 tokens
within <= 3 books.

**Aramaic denominators — three different numbers, never interchangeable**
(measured 2026-11-14):

| Denominator | Value | What it counts |
|---|---|---|
| `aramaic_occurrence_union` | 4,830 rows / 268 verses | positional union: `aramaic_occurrences` plus 525 backfilled positions, including 4 **H-coded** rows at Daniel 2:4; omits Genesis 31:47 |
| A-coded tokens in `hebrew_occurrences` | 4,828 tokens / 269 verses | morphology prefix `A`, linked or not; the 269th verse is Genesis 31:47 |
| Linked lexicon census (`lexicon_corpus_tokens`) | 4,731 tokens / 269 verses | what `/lexicon/analysis` and every word page actually count; excludes the 97 unlinked A-coded bound morphemes |

The analysis page states **269 verses / 4,731 linked tokens** and names the 97
excluded tokens. The figure 4,830/268 is the union, not a language census, and
must not be quoted as the Aramaic token count. The 97 are the A-coded subset of
the 5,951 unlinked occurrences; they are excluded from all lexicon figures.

## Lexicon reference works and analysis surfaces (2026-11-14)

Two surfaces now exist and are linked from `/lexicon`:

- `/credits` — the source register with each work's attribution, licence,
  entry count and **alignment method**. "Registered, awaiting import" is shown
  only for a source row with zero entries; BDB and Gesenius left that section
  when their imports ran.
- `/lexicon/analysis` — deterministic collocation, concentration and k-medoids
  clustering over `lexicon_word_verses`, plus the Hebrew/Aramaic boundary.
  Every panel prints its parameters, its minimum support and the SQL.

Imported works (40,678 entries, measured 2026-11-19): BDB 10,633
(`strongs-index`), TBESH 10,258 (`strongs-key`), Gesenius **5,329**
(`headword-exact`), TBESG 5,784 (`strongs-key`), Strong's H 8,674
(`strongs-key`).

### Gesenius: the "unique consonantal" rule was withdrawn, not shipped

Workstream B reported 6,694 Gesenius entries (5,329 exact + 1,365 unique
consonantal) and 1,073 ambiguous headwords skipped. A read-only audit on
2026-11-14 reproduced those counts exactly and sampled the consonantal set. The
exact matches are sound: they are the same lexeme after NFKC/presentation
folding (`אוֹצָר`/`אֹוצָר`, `יוֹרָם`/`יֹורָם`). The consonantal set is not:

| Strong's | Stored lemma / gloss | Attached Gesenius headword | Problem |
|---|---|---|---|
| H5083 | נָדָן "gift" | נָדַן "sheath" | different lexeme |
| H3070 | יִרְאֶה (Jehovah-jireh) | יִרְאָה "fear" | different root |
| H7461 | רַעַד "trembling" (noun) | רָעַד "to tremble" (verb) | wrong part of speech |
| H3928 | לִמֻּד "taught" | לָמַד "to chastise" | wrong part of speech |
| H1247–H1253 | "son", "pure", "lye", "field", "cleanness" | בֹּר (one entry) | one headword reused across 7 numbers Strong's distinguishes |

Uniqueness among Gesenius headwords does not imply uniqueness among Strong's
numbers, so the rule silently attached the wrong entry. The **exact-only** rule
is now canonical (`scripts/import-lexicon-references.ts`, `alignGesenius`); the
1,365 rows were removed by re-running `--source=gesenius --apply`, and the
source's `alignment_note`/`notes` now say so. A fresh import reports
"5,329 exact, 1,365 consonantal-only (rejected), 1,073 ambiguous (rejected),
956 unmatched". The word page prints "Attached by headword-exact" with that
note, and `/credits` prints it too. Do not describe a Gesenius entry as
Strong's-matched.

### Two pre-existing data defects (recorded, NOT remapped)

**Repaired 2026-11-23** (see `docs/audits/2026-11-23-continuation.md` phase D):

- The malformed `hebrew_words` row `strongs_number = 'H'` (lemma תַּתְּנַי,
  transliteration `ʼâb`, which is H1's) was a partial duplicate of the real
  **H8674** row — same lemma, correct transliteration, 4 occurrences (Ezra 5:3,
  5:6, 6:6, 6:13), entries in all four Hebrew reference works. It had no
  occurrence, morpheme or cross-table reference, and was **deleted**.
  `/lexicon/H` is now a 404; `/lexicon/H8674` serves the word. Audits that
  assume `^H[0-9]+$` no longer need an exception.
- `G3203` μέν and `G3207` μένω were **not** remapped. They were two of
  **100** rows in **G3203–G3302**, the block Strong's Greek numbering leaves
  unassigned (TBESG jumps G3202 → G3303, 0 rows in the gap; 54 of the 100
  shared the lemma μετρέω). 99 of the 100 had zero references in ten other
  tables and were **deleted**, plus the out-of-range `G5625` ὠφελέω duplicate
  of `G5623`. `G3237` μετατρέπω was **kept**: it is the corpus's only filing
  for the James 4:9 token and renumbering it to G3344 (where TBESG carries the
  word as a sub-entry) would turn that row's correct lemma claim into a
  mismatch. The earlier warning about the reference works carrying G3203/G3207
  is measurably wrong: no reference work keys any number in the block.
- `greek_words` also files an **inflected form as its own entry**: `G2258` ἦν
  (“was”, the imperfect of εἰμί) with `frequency = 0` and **0** linked
  occurrences, while all 317 tokens written ἦν are linked to `G1510` εἰμί
  (2,412 occurrences). This row is a *ghost*: a resolver that names it searches
  for a token the corpus never writes and returns zero for a phrase the text
  contains (`en arche en ho logos` → John 1:1). It is measured, not remapped —
  see “A component the corpus does not carry” below.

Related to the Tattenai row: the correct number is almost certainly H8674
(Tattenai), but that is a textual determination, not a bulk renumbering rule.


## Lexicon search: what ranking can and cannot do (measured 2026-11-14)

`docs/benchmarks/lexicon-ranking-{baseline,after}.json` are both recorded from
the live catalogue by `scripts/lexicon-ranking-benchmark.ts`; `--diff baseline
after` prints the per-query rank of the *expected* entry across the whole result
list, not just its top-10 slot. Re-record with
`node node_modules/tsx/dist/cli.mjs scripts/lexicon-ranking-benchmark.ts --label after`.

### Stemming: the one class of query ranking cannot fix

Two benchmark cases remain unanswered by the right entry, and both need
morphology, not ordering:

- `said` → **H559** אָמַר is absent from all 23 rows. H559's stored gloss is
  `to say, speak, command, promise, think`; the literal token `said` is nowhere
  in the entry. No band assignment can match a word the entry does not contain.
  The junk leader is gone — `said` now returns H5002 `said` (a noun, "utterance")
  then H3190, and H6666 "righteousness" sits with the partial spellings, below
  every gloss band — but H559 still will not surface.
- `word` → **G3056** λόγος is rank 8; the leaders are G2036 ἔπω "to speak" and
  G1653 ἐλεέω, whose usage lists contain "word". Same cause.

The fix would be a small, explicit stemmer over the gloss regions (`said`→`say`,
`words`→`word`, `spoke`→`speak`) applied to both the query and the folded gloss
words, scored strictly below a literal whole-word match. It must not be a
suffix-stripping hack: `-ed`/`-ing`/`-s` on this corpus would also collapse
`seed`→`see` and `gods`→`god` across entries. Do not add it until it can be
tested against the benchmark; a wrong stem scores worse than no match.

### Deliberately left alone

- **`law` reaches H8451 at rank 5, not 1.** Ranks 1–2 are H1881/H1882
  דָּת, whose *principal head gloss* is literally `law` in both Hebrew and
  Aramaic; 3–4 are H5674 and H4941, which carry `to pass: ... law` / `judgment`
  in their numbered outlines. Torah is at 5 with head `instruction: law;
  direction`. That is the ranking working: the entries that gloss "law" come
  first. Hand-promoting H8451 would be per-number tuning.
- **A Strong's number typed on the wrong tab returns nothing.** `H7225` on the
  Greek tab and `G3056` on the Hebrew tab are 0 rows, because the exact-number
  short-circuit respects the tab filter (correct: the tabs are separate
  catalogues). A cross-tab hint ("H7225 is a Hebrew number") would need the
  number's prefix threaded through the API response into the empty state; left
  undone because the empty state's advice — "or the other language" — already
  names the remedy, and the short-circuit is not worth destabilising for it.
- **A short spelling is identity; a short *sound* is a coincidence.** The
  transliteration or lemma a reader types *is* the entry, at any length, so
  `ben` → H1121 בֵּן, `bat` → H1323 בַּת and `lev` → H3820 לֵב are band 1 and
  the exact spelling is never outranked by a decomposition, a bracketed name
  (`[Ben]jaminite`) or a prefix split. What stays gated is the weaker claim
  that a short string merely *sounds* like an entry: an exact sound key or
  respelling of four letters or fewer sits below every gloss band, which is
  why `law` reaches H8451 through its outline (`law, direction, instruction`)
  and H3809 לָא (`la`, respelled `law`) does not lead. `day` is a genuine tie
  — H1767 דַּי's transliteration and H3117 יוֹם's gloss are both band 1 — and
  frequency settles it in H3117's favour (2303 occurrences to 39).
- **A composed prefix reading must be attested.** A Hebrew key only resolves
  through a bound prefix when a stored `hebrew_occurrences.form` actually
  writes that two-part token, and the occurrence's own morphology must give
  the bound part one of the numbers the typed key implies. So `bereshit` →
  H7225 via Genesis 1:1 `בְּ/רֵאשִׁ֖ית` stands, while `bara` does **not**
  resolve to H772 אֲרַע: Daniel 7:23 has `בְ/אַרְעָ֔/א`, three parts, and the
  article written as a suffix. An unattested composition is not offered at
  all, and a result card never names a morpheme number its cited passage does
  not carry.

### Plurals: the ending attaches to the canonical key only (2026-11-15)

A reader typing a plural (`chayim`, `sukkot`, `shavuot`, `mitsvot`, `torot`)
reaches the singular entry through `hebrewPluralSpellings`
(`lib/services/transliteration-match.ts`), which appends `-im`, `-ayim`,
`-ot`, and — for a key ending in `a` — `-ot` in place of that `a`
(סֻכָּה → סֻכּוֹת, שָׁבוּעַ → שָׁבוּעוֹת, תּוֹרָה → תּוֹרוֹת). Two limits are
deliberate:

- **The ending attaches to the canonical key only**, never to the literal or
  pausal fallbacks `hebrewSpellingAliasKeys` also returns. Round 6 added the
  literal fold there, and `-ot` on the *pausal* fold of הֶאָח “Aha!”
  (`he.ach` → `haach`) made `ha'achot` (“the sisters”) an identity match for
  “Aha!”. From the canonical `heak` the only plural is `heakot`.
- **No vowel relaxation and no skeleton.** `davar` → `dabarim` (the canonical
  key already applied bet/vet); `devarim` is not produced. A key the rule
  cannot reach yields no alias at all.

`ha'achot` is still not 0 rows: six tier-9 phonetic neighbours (H2545, H6893,
H2676, H2379, H2378, H2589) answer a five-letter query no lemma spells. That is
the pre-round-6 state, and it is the honest floor without a sound-match veto
for long queries.

### The search gaps that remain (2026-11-15)

- **`es` leads with H784 “fire”.** No longer an identity claim — it sits at
  band 6 (sound key), with `ets` H6086 second — but it still leads.
- **Multi-word phrases return 0 rows.** `rosh hashanah` matches nothing; the
  catalogue is searched one token at a time.
- **Gloss inflection is unstemmed.** `said` never reaches H559. (`word` now
  leads with G3056; the rank-8 reading recorded on 2026-11-14 was superseded by
  the Greek-gloss round. See the closed record at the end of this file.)
- **`law` reaches H8451 at rank 5** and **`light`/`fear` in Greek lead with
  G1645/G6015 above the theological head words** — the bands are honest, the
  ranking is frequency-first.
- **`ha'achot` cannot cite a verse.** The MT never writes the article + אָחוֹת,
  so the query returns only the six phonetic neighbours above. `achot` alone
  now reaches H269 אָחוֹת first; H251 אָח used to share that spelling through
  the fallback plural (`ach` + `-ot`) that this round removed.


## Current state of lexicon search — CLOSED (documented record, 2026-11-15)

**Status: closed.** This is not a task list and there is no queued round. The
search-improvement programme ran six correction rounds and ended at `d08e8c7`
(“a plural ending reaches the lemma it belongs to, and never a different one”).
Everything below was re-verified against production (`www.veritasapp.au`, the
`www.veritasapp.au` alias of deployment `dpl_3ZijdzNYRf5qhhLMPEffUASkWNhG`,
commit `d08e8c7`, state READY) on 2026-11-15 through `/api/lexicon`. Read the
architectural warning before reopening anything.

### What works now

Each line is a live production result, not an aspiration.

- **Exact Hebrew transliterations.** `ben` → H1121 #1, `bat` → H1323 #1,
  `lev` → H3820 #1, `dam` → H1818 #1, `av` → H1 #1, `brit` → H1285 #1,
  `bnei` → H1121 #1, `chayim` → H2416 #1.
- **Strong's numbers, exactly one row.** `H7225` returns 1 row, `G3056`
  returns 1 row. The number short-circuit is still tab-scoped, so a Hebrew
  number on the Greek tab is 0 rows by design.
- **Greek script and transliterations.** `λόγος` → G3056 #1,
  `logos` → G3056 #1, `theou` → G2316 #1, `god` → G2316 #1. The Greek set is
  pinned in `tests/services/lexicon-search-regression.test.ts` (33 Greek cases
  as of this record; the round's reported figure was 25/25).
- **Greek genitive/oblique transliterations.** `logou`, `logon`, `logoi` all
  reach G3056. Limitation stated plainly: an *inflected form typed in Greek
  script* is not folded — `λόγου` and `λόγον` are 0 rows. Only the lemma is
  matched on the script surface.
- **Hebrew construct/elided spellings.** `lishlom` → H7965 #1 (li + elided
  core vowel), `leyhudah` → H3063 #1.
- **Contracted article/preposition prefixes.** `ha'aretz` → H776 #1 (1 row),
  `bashabbat` → H7676 #1, and the pinned `ba'aretz`, `la'aretz`, `veha'aretz`,
  `meha'aretz`, `batorah`, `latorah`, `halayla`, `ha'adam` cases.
- **Transliteration-convention variants.** tz/ts (`mitzvah` → H4687 #1,
  `eretz` → H776 #1), final kh/ch→k (`mashiach` → H4899 #1, `ruach` → H7307 #1,
  `derech` → H1870 #1), bet/vet (`av` → H1 #1, `dabar` → H1697 #1).
- **Feminine/plural endings.** `torah` → H8451 #1, `sukkot` → H5521 #1,
  `shavuot` → H7620 #1, `mitsvot` → H4687 #1, `torot` → H8451 #1,
  `chayim` → H2416 #1, `achot` → H269 #1.
- **Fused forms, with the attested morphemes named.** `bereshit` → H7225 #1
  with the card “בְּ/רֵאשִׁ֖ית · preposition בְּ (H9003) · lexical core H7225 ·
  Genesis 1:1”. `reshit` → H7225 with no card, because there is no prefix to
  name. `bashabbat` → H7676 with “בַּ/שַּׁבָּת · H9003 · H7676 · Nehemiah 10:31”.

### Invariants that must never regress

If anyone touches `lib/services/lexicon-catalog.ts`,
`lib/services/lexicon-ranking.ts`, `lib/services/transliteration-match.ts` or
`lib/services/hebrew-citation.ts`, these hold or the change is wrong. Each one
exists because a round broke it.

1. **An exact whole-form match is never outranked** by a decomposition, a
   prefix split, or a bracket coincidence. (Round 5: `ben` came back last of
   twenty-five, behind `[Ben]jaminite`, `[Ben]jamin` and `b`+`en`.)
2. **No card may cite a morpheme number the cited passage does not carry.**
   (The H772 card claimed H9003 at Jeremiah 10:11, which carries H9006 “from”.)
3. **No card may cite a reference that does not contain the displayed form.**
   The citation is the pair (stored coordinate → English display) *and* the
   versification table must confirm the display prints that stored verse. When
   that cannot be established — a psalm superscription, an uncovered display —
   the card cites nothing. Unconfirmable means no citation, never a fallback
   to the stored number. (Round 6: `bashabbat` cited Nehemiah 10:32, the
   half-shekel verse; the correct display is 10:31.)
4. **A spelling alias must never claim the identity band for a different
   lemma.** (Round 6: the pausal fold of הֶאָח “Aha!” plus `-ot` made
   `ha'achot` an identity match for H1889.)
5. **Productive plural endings attach only to the canonical key**, never to the
   literal or pausal fallbacks `hebrewSpellingAliasKeys` also returns.
   `ha'achot` is therefore not “Aha!”; from the canonical `heak` the only
   plural is `heakot`.
6. **Attested-form composition applies only to prefixes.** A prefixed reading
   is offered only when a stored `hebrew_occurrences.form` actually writes that
   token and the occurrence's morphology gives the bound part a number the
   typed key implies. No arbitrary prefix+core arithmetic. (`bara` must not
   reach H772: Daniel 7:23 writes `בְ/אַרְעָ֔/א`, three parts, article as a
   suffix.)

The pinning tests are `tests/services/lexicon-search-regression.test.ts`
(the whole pinned set, including the round-6/7 cases),
`tests/services/hebrew-citation.test.ts` (Nehemiah 10:32 → 10:31, psalm
superscriptions → null) and `tests/services/lexicon-catalog-ranking.test.ts`.

### Known remaining gaps (honest list)

None of these is a regression introduced by round 7; all are measured on
`d08e8c7`.

- **`es` leads with H784 “fire”.** It is a sound-band match (band 6), with
  `ets` H6086 second. It still leads.
- **`ha'achot` returns 6 phonetic neighbours, not 0.** They are H2545, H6893,
  H2676, H2379, H2378, H2589 — no H1889. No lemma spells the five-letter
  query, so this is the honest floor without a sound-match veto.
- **`said` never reaches H559 אָמַר.** The leaders are H5002 “utterance”,
  H3190, H7700. Needs gloss stemming (`said`→`say`); a naive suffix-stripper
  is not acceptable because `-ed`/`-ing`/`-s` would collapse `seed`→`see`.
- **`law` reaches H8451 at rank 5**, behind H1881/H1882 דָּת (whose head gloss
  is literally “law”), H5674 and H4941. The bands are honest; the ranking is
  frequency-first.
- **Greek `light` and `fear`.** `light` → G5457 φῶς at #2, behind G1645
  ἐλαφρός “light (in weight)”; `fear` → G5401 φόβος at #3, behind G5399
  φοβέω and the one-word head G6015 δέος. Defensible ranking, recorded so it
  is not mistaken for a new bug.
- **Greek `word` is no longer a gap.** `word` → G3056 #1. The rank-8 reading in
  `docs/benchmarks/lexicon-ranking-after.json` predates the Greek-gloss round
  and must not be quoted as current.
- **`urim` leads with H224 “Urim” at #1**, followed by H2833 “breastpiece” and
  H8550 “Thummim”. (An earlier note said #2; the live order is #1.)
- **Multi-word phrases are unsupported.** `rosh hashanah`, `el shaddai` and
  `yom kippur` all return 0 rows; the catalogue is searched one token at a
  time. (Superseded 2026-11-15 — see “Multi-word phrase search” below.)
- **`devar` → H1697 at #2**, behind H3810 “Lo-debar”, because the hyphenated
  proper name folds to the same key.
- **`bet` resolves to an attested b+et composition** (H6256 עֵת “time” at #1
  through the preposition), not to a bare entry. Correct per invariant 6, but
  it is not what a reader expects from the string alone.

### Architectural warning for any future work

Six rounds of this programme each fixed its own target and introduced one new
collision. That is not six unlucky bugs; it is the shape of the design. The
spelling-alias surface (`hebrewSpellingAliasKeys`, the prefix inventory, the
plural and convention folds) is an in-memory set of keys that grows with every
round, and every new key is a new opportunity to collide with an unrelated
lemma — `ha'achot`/H1889 is the clearest example, but `ben`, `bara`, `sed`,
`achot` and `law` each had the same structure.

**If search is ever revisited, the principled fix is a normalised indexed
column, not another alias key.** Store the folded form once in Postgres — a
generated column over the transliteration (and, separately, the gloss tokens)
with a trigram/GIN index — and query against it. Folding then happens in one
place, is visible in the database, is testable with SQL, and can be inspected
without reading application code. An expanding set of alias keys in
`lib/services/*` cannot be reviewed as a whole, cannot be indexed, and will
keep producing one new collision per round. Do not repeat rounds 1–6.

## Multi-word phrase search (2026-11-15)

A phrase is **consecutive tokens in `hebrew_occurrences` / `greek_occurrences`,
in the order the reader wrote them**. Nothing maps a name to a verse. The only
inputs to the database are candidate Strong's numbers per component and the
component positions; if the corpus does not write the words next to each other
there is no row. `lib/services/phrase-search.ts` is the engine,
`app/api/lexicon/phrase/route.ts` the endpoint, `components/phrase-results.tsx`
the block rendered above the entry list on `/lexicon?q=…` (only when the query
has two or more words, so a single-word page makes exactly the requests it made
before).

### The three cases, verified against the database

| query | result |
| --- | --- |
| `el shaddai` | 11 verses: Gen 17:1, 28:3, 35:11, 43:14, 48:3, Exod 6:3 (אֵל שַׁדַּי) plus Job 8:5, 13:3, 15:25, 35:13, Ezek 10:5 (prepositional וְ/אֶל שַׁדַּי). |
| `yom kippur` | 3 verses: Lev 23:27, 23:28, 25:9. `yom hakippurim` narrows to 2 (23:27, 25:9) by requiring the article. |
| `rosh hashanah` | **0 verses.** One verse has the two words adjacent (Ezek 40:1, בְּ/רֹאשׁ הַ/שָּׁנָה) and is shown only as an explanation of the zero. `totalVerses`/`matchedVerses` are **0** for it too: the count once carried the adjacency total (1) while the heading said “No verse contains this phrase”, so the field contradicted the sentence above it. The adjacent verse now lives only in `zero.literal`, labelled “they are not this name”. |

`el` is one Latin string for two words — אֵל “God” (H410) and the preposition
אֶל (H413). Both are searched, each line prints the pointed form and number the
verse has, and a note says so: “11 verses” must not imply one word. Pointed
input (אֵל שַׁדַּי) keeps its pointing and returns the 8 verses that really have
אֵל, because the exact-pointed lemma lookup runs before the unpointed one.

`rosh hashanah` carries an editorial note (never a verse mapping): the Tanakh
calls the day יוֹם תְּרוּעָה (Num 29:1) and זִכְרוֹן תְּרוּעָה (Lev 23:24). Those
two phrases are stored as *phrases* and run through the same adjacency engine,
so the verses printed under them were found by the corpus, not by a table. If a
term ever stops occurring, its verse disappears instead of going stale.

### Adjacency rule

- **Gap 0, strict order.** `p_max_gap` exists and a non-zero value is honoured
  as “near adjacency”, but the application only ever requests 0: a phrase with a
  hole is a different claim and the UI has no way to label it as one.
- **Fused prefixes are inside a token, not between tokens.** `הַ/כִּפֻּרִים` is
  one `hebrew_occurrences` row; its lexical core is matched by `hebrew_word_id`,
  so a bare component (`kippurim`) matches it. When the reader writes the
  article (`hakippurim`), the component carries `article: true` and the SQL
  additionally requires `Td`/`Rd` at a segment boundary in the stored
  morphology (`ANcmsd/Td` — the Aramaic postpositive article — does not count).
- Order is never relaxed. `shepherd my is lord the` finds nothing.

### Reused, not re-invented

`foldTransliteration`, `hebrewSpellingAliasKey(s)`, `hebrewCoreAliasKeys`,
`hebrewPluralSpellings`, `matchPrefixChains` and the H9000 bound-prefix
inventory from `lib/services/transliteration-match.ts`;
`greekInflectedSpellings` from `greek-inflection.ts`; `rankLexiconEntry` /
`locateGlossMatch` / `glossTier` and `LEXICON_RANK` from `lexicon-ranking.ts`;
`cleanLexiconQuery` and the cached catalogue from `lexicon-catalog.ts`;
`hebrewStoredVerseCitation` (round 6) and the new `greekStoredVerseCitation`.
The only new folding is `-ai`/`-ay` at the end of a transliteration (שַׁדַּי is
`shaddai` or `shadday`), applied inside the phrase component lookup only — the
shared folds were not touched, so single-word search is byte-identical.

### Performance and the plan fix

`public.search_phrase_tokens(p_language, p_components, p_anchor, p_book_order,
p_max_gap, p_limit, p_offset)` (`20261115140000_phrase_search.sql`, replaced by
`20261115170000_phrase_search_literal_plan.sql`, then by
`20261115180000_phrase_search_total_and_offset.sql` for the offset and `total`)
joins the occurrence table to
itself, growing outwards from the rarest component. No new index: the existing
`hebrew_occurrences_verse_word_index_key (book, chapter, verse, word_index)` and
`greek_occurrences_verse_position_key (book, chapter, verse, position)` cover it.

The first version passed gap/limit/numbers as parameters. Measured with the
parameterised statement: `yom kippur` 6.8 ms, `el shaddai` 7.6 ms, but H853 +
H834 (אֵת אֲשֶׁר, the commonest pair in the corpus) **9.46 s** — and 1.7 s on a
re-run. The same statement with the values written out ran in 170 ms. The
literal-plan version emits `next.pos = prev.pos + 1` (equality, so the fourth
column of the composite index is usable), `array['H3117','H3118']::text[]` for
the numbers (each validated against `^[HGA][0-9]{1,5}$`), and the limit as a
literal. After the fix, `EXPLAIN ANALYZE` on the function:

| phrase | anchor | rows | execution |
| --- | --- | --- | --- |
| `yom kippur` | H3725 (8) | 3 | **7.2 ms** |
| `el shaddai` | H7706 (48) | 11 | **9.0 ms** |
| אֵת אֲשֶׁר (worst case) | H834 (5.5k) | 167 | **142.8 ms** |

Both take index probes per outer row; nothing scans a table. A page of results
reads its verse context in **one** PostgREST request per language (an `or`
filter over the page's `(book, chapter, verse)` triples), never one per verse.

### Citations

Every hit is cited through `hebrewStoredVerseCitation` or
`greekStoredVerseCitation`, which translate the stored MT/TAGNT coordinate into
the reader's numbering and return `null` when the versification table cannot
confirm the display. A `null` hit is dropped and counted (`uncited`), and the
response says so. The stored `passage` column is never printed. Verified in the
browser: `yom kippur` cites Leviticus 23:27, 23:28, 25:9 — a chapter with no
offset — and the regression test pins a Nehemiah 10:32 → **10:31** phrase hit
and a psalm-superscription hit being dropped.

### Invariants for this surface

1. A hit means the tokens are adjacent in the corpus. Never synthesise a verse
   from a name.
2. `rosh hashanah`-style names return zero and explain; the explanation may
   name different phrases, and any verse shown under them must come from the
   same adjacency search.
3. Never print the stored coordinate. Cite through the citation modules, or
   cite nothing.
4. Gap 0 only unless the UI labels near adjacency.
5. A Latin word that fits several words written alike keeps all of them and
   says so — it must not silently pick one.
6. Single-word search is untouched: `tests/services/lexicon-search-regression.test.ts`
   remains the guard, and every phrase test asserts against a hand-built
   catalogue rather than the live one.
7. A component never names an entry the corpus does not carry when another
   candidate does (see below).
8. A number stated to the reader is a count of matches, never a page size.

### A component the corpus does not carry (2026-11-15)

`20261115181000_lexicon_occurrence_attestation.sql` adds two measurement RPCs,
and `lib/services/corpus-attestation.ts` caches their answers per cached
catalogue for ten minutes:

- `lexicon_occurrence_counts(language)` — linked occurrence count per Strong's
  number (Greek 5,599 rows; Hebrew 8,723, after the 2026-11-23 ghost-row
  deletions). This is deliberately **not** the
  `frequency` column: 25 Greek rows have `frequency = 0` and do occur, and 92
  Hebrew rows have no linked occurrence at all.
- `lexicon_form_owners(language, forms)` — for each written form, the numbers
  the corpus links that exact form to. Sent only the lemmas of measured ghosts.

The rule (`attestedCandidates` in `phrase-search.ts`):

1. A candidate measured at **0** occurrences is a ghost.
2. A ghost is replaced by the attested entries that write its own form — the
   corpus's own answer to “who carries ἦν?” (G1510, 317 tokens) — and is then
   dropped. The replacement keeps the ghost's band, so a literal spelling still
   leads. No lexicon row is edited: `G2258` and `G1510` stay as they are.
3. A ghost with no attested owner is dropped when the word has any attested
   candidate; if it was the word's only candidate, the word is **unresolved**.
4. Both outcomes are distinct from “the text does not have these words
   adjacent”: `zero.kind` is `unresolved` with the words listed and their
   reason, or `not-adjacent` with “Each word is an entry the corpus carries”.
   A test asserts the two titles and bodies differ.

`en arche en ho logos` and `ἐν ἀρχῇ ἦν ὁ λόγος` now both return John 1:1. The
single-word path is unchanged: it returns a ranked list of entries, where
G1722 ἐν (2,752) already outranks the ghost at the same band by frequency, and
no entry is hidden.

### The heading states the true total — of what, exactly (corrected 2026-11-15)

`20261115180000_phrase_search_total_and_offset.sql` adds `p_offset` and
`count(*) over ()` as `total` on every returned row. The previous caller asked
for `offset + page + 1` rows and the UI printed that length as “N verses contain
this phrase”, so the heading showed the page size (21) and grew by 20 per click.
That defect was **paging**, and it was fixed.

**It did not make the heading truthful about the phrase.** The number was a
count of verses in which *any candidate number of each word* stood next to any
candidate of the next — and each word expanded to as many as twelve numbers
down to the entry's numbered sense outline (`LEXICON_RANK.usageMention`, band 4).
So `the lord is my light` printed **66** verses while independent strict
token-adjacency over the words' own identity bands returns **5** (Psalm 27:1,
89:16, 118:27, Isaiah 60:19, Micah 7:8), and Psalm 27:1 sat at position 29 behind
Genesis 8:8, 24:27, 32:5 and 1 Samuel 25:28. The same over-count printed 81 for
`water of life` (identity: **13**) and 1,349 for `the lord god` (identity:
**844**). A count of loose candidates is not a count of the phrase, however
steadily it pages. The fix is the next section.

- `total` comes from the database window count, computed over the whole match
  set before `LIMIT`/`OFFSET`; `nextOffset` comes from the rows served.
- The heading prints `totalVerses`; when more exist the block adds
  “Showing 1–20 of N.” Neither ever uses `hits.length`.
- **The count is verses, not match rows** (`20261115200000_…distinct_verses.sql`).
  A row of the match set is one *occurrence*, and a verse can carry the same
  phrase twice: H3068 + H430 measured 903 rows over **828** distinct verses, so
  `count(*) over ()` alone overstated the heading by 75 on the commonest pair.
  The function now reduces the match set to one row per (book, chapter, verse)
  — the leftmost occurrence, whose token order the citation shows — and runs the
  window over that, so `total` and the page both count verses.
- Cost: the window is computed over rows the ordered join already produces, so
  there is no second scan and no second query. On H3068 + H430 (903 match rows,
  828 verses), four timed runs each via `clock_timestamp()` in `execute_sql` on
  2026-11-15: **11.5 ms average** with `count(*) over ()` (4.0–21.1, shared CPU)
  against **4.9 ms average** without (3.9–6.7). The window adds roughly **6–7 ms**
  for the worst pair in the corpus, and the plan is the same ordered join with a
  `WindowAgg` above it. (An earlier note in this file recorded 11.4 / 24.5 ms;
  the 24.5 was single-run noise on a loaded instance and is replaced by the
  four-run figures above.) The whole function call measures **105 ms** page 1 /
  **100 ms** at offset 400 for that pair — the pre-existing dynamic join and the
  canonical book sort, not the count, and the same order of magnitude as the
  ~122 ms recorded before the dedupe.

### The headline counts the phrase, not its candidate list (2026-11-15)

The count defect was not paging (that was the previous round); it was what the
count counted. `planPhrase` gave each English word every band down to the
entry's numbered sense outline, and any adjacent pair of candidates counted, so
the heading was a count of loose candidates. `the lord is my light` measured:

| word | identity (bands 0–2) | mentions (bands 3–5) |
| --- | --- | --- |
| `lord` | 7 — H3068, H136, H113, H3050, H5633, H4756, H1376 | 29 — H5945 (band 3); H7200 “to see”, H6635 “host”, H410, H3069, H7706… (band 4); H8269, H7991, H7229, H7300 (band 5) |
| `light` | 6 — H216, H215, H3974, H219, H5094, H5105 | 29 — H1004 “house”, H4672, H1984, H7043… (band 4); H5927, H5307, H3381, H5216… (band 5) |

**The rule now.** A component is counted only through `identifyingNumbers`:
Strong's number, stored spelling/alias, prefix, plural, the entry's **own bare
head gloss** (one word, or `to <verb>` — `water`, `to love`, `first: beginning`),
and for Greek the single-word `KJV:` rendering. Bands 3–5 (another head-line
term, the numbered sense outline, the `Usage:` rendering list) become
`mentionNumbers`, are searched **separately**, and appear as a distinct
`wider` class with its own count, its own label, and never a digit in the
headline. The reference prose (band 10) is not read at all.

Why this cannot silently drop a real word: the bands it removes are exactly the
ones whose text is about *other* things. H7200 רָאָה “to see” mentions light in
“1b) to see the light (fig.)”; H1004 “house” mentions it in “house of light”;
H7462's head is the place name **House of Shepherds**, and only its outline says
“to shepherd”. A verse reached through such a mention can be listed, with its
band named, but it cannot be counted as the phrase the reader typed — and the
counts below show the difference is 62 verses on one phrase.

| query | before (candidates) | after: counted (identity) | after: wider class |
| --- | --- | --- | --- |
| `the lord is my light` | 66, Psalm 27:1 at #29 | **5** — Psalm 27:1 (#1), 89:16, 118:27, Isaiah 60:19, Micah 7:8 | 129 |
| `the lord god` | 1,349 | **844** | 1,814 |
| `water of life` | 81, first hit Genesis 12:5 | **13** | 112 |
| `waters of rest` | Exodus 17:3 (H3885 לוּן) | **1** — Psalm 23:2 (H4325 + H4496) | 94 |
| `still waters` | 0, both words “unresolved” | **2** — Genesis 9:11, 9:15 (H5750 + H4325) | 77 |
| `everlasting love` | 0, both words “unresolved” | **1** — Jeremiah 31:3 (H5769 + H157) | 46 |
| `loving kindness` | 0, both words “unresolved” | one token: חֶסֶד H2617 (Lev 20:17, Num 14:18, 14:19 named) | — |
| `the lord is my shepherd` | shipped count mixed the outline | **0** | 3 — Psalm 23:1 (#1), Jeremiah 31:23, 50:7 |
| `lord light` | 0, “not a spelling, inflection, or gloss” | **5**, same as `the lord is my light` | 129 |

The 5 for `the lord is my light` is a superset of the verifier's 4: the fifth is
Psalm 118:27, where the adjacent word is the verb H215 אוֹר “to give light”, whose
own head gloss is `light`. Read `light` as the noun H216 alone and the count is
4. (The table's `89:16` is the verse's Hebrew number; the UI cites the same verse
as Psalm 89:15.)

`the lord god` measures **844**, not the verifier's 829, and the difference is
the identity set, not looseness. Adjacent pairs by number, measured with
`execute_sql`: H3068 + H430 = 828, H3068 + H410 = 8, H136 אֲדֹנָי + H430 = 6,
H136 + H410 = 2, H113 + H410 = 1, H3050 יָהּ + H430 = 1 (two verses overlap, so
the union is 844). Adonai and Yah are entries whose own head gloss is `Lord`,
which is the rule; a count keyed to H3068 + H430 alone is the 829.

`matchedVerses` was the same kind of falsehood in another field: it was the
number of rows the page fetched, so it reported `limit + 1` (5 → 6, 8 → 9,
20 → 21). Nothing rendered it, which is the only reason no reader saw it. It is
`totalVerses` now, and `tests/services/phrase-search.test.ts` asserts
`matchedVerses === totalVerses` and `!== pageSize + 1` on a fixture whose total
(407) is far larger than the page.

`still waters` cannot reach Psalm 23:2 in this engine, and that is not a missing
sense: the Hebrew is מֵי מְנֻחוֹת, **waters then rest**, and phrase search never
reorders the reader's words. `waters of rest` — the order the text writes — finds
Psalm 23:2 as its only counted verse. `still` is H4496's KJV `Usage:` rendering,
not its head gloss (`resting`), so the verses where a “still”-rendered word
precedes a water word (Genesis 9:11, 9:15 for the adverb H5750) are what the two
words actually say; the 77 verses where the mention band reaches a pairing are
listed as the wider class.

#### The wider class now names the entry that widened it (2026-11-15)

A count and four canonically-early examples were not checkable: for
`the lord is my light` the block showed Genesis 8:8 etc. and said “H7200”, with
no way to see which of the 29 mention candidates each verse rested on. The class
now reads `WIDER_READ_ROWS = 160` rows and attributes each one to the token whose
number is a **mention** of its component — never an identity number, so a verse
the headline already counts can never be claimed twice. `wider.readings` is one
verse per entry found (max 6) and the block prints:

```
ONE VERSE PER READING THE CLASS RESTS ON
lord → רָאָה (H7200) · the entry's numbered sense outline (band 4) — Genesis 8:8
light → בֵּית (H1004) · the entry's numbered sense outline (band 4) — Genesis 24:27
```

`wider.words` is derived from those same readings, so it names only entries a
verse in the window actually used. Naming the first mention candidate instead had
credited H4496 for `still waters`, where no verse in the class rests on it.

#### Two copy falsehoods on the same page

- The entry list under a phrase result said **“No entry matched”** while five
  verses were shown above it. The list answers one word at a time, so the
  sentence is now only printed when the query is one word, and the page
  description says “the entry list below answers one word at a time” instead of
  “still answers the words on their own” (which the multi-word path never did).
- `rosh hashanah`'s `totalVerses` was 1 under a heading that said “No verse
  contains this phrase”; it is 0 now (see the table above).

#### The three zero messages, verbatim

Each reason is measured before it is printed; none may claim the catalogue
lacks a word that was found.

| case | `zero.kind` | title | what it says about the word |
| --- | --- | --- | --- |
| resolved, but no verse has them adjacent | `not-adjacent` | No verse has these words next to each other | — (names the entries and says the corpus writes no such sequence) |
| not in the catalogue at all | `unresolved` | One or more words could not be resolved | `not a spelling, inflection, or gloss in this catalogue` |
| in the catalogue, but only to an entry the corpus never carries | `unresolved` | One or more words could not be resolved to an entry the corpus carries | `no entry the corpus carries writes this word` |
| found only in a mention band | `below-identity` | One word is not counted at the entry’s own sense | `found in גָּבִיעַ (H8400), at the entry's numbered sense outline (band 4) — a mention, not the entry stating the word, so it is not counted as this word` |

The fourth is `phraseUnresolvedBelowIdentity(tier, entry)` and names both the
entry and the band, so the reader can check the claim. The catalogue-miss
wording is only printed when both the spelling and the gloss search actually
returned nothing.

#### The English gate no longer needs a function word

`english` used to require a particle (`the`, `is`, `my`, `of`), so `lord light`,
`still waters`, `living water`, `loving kindness` and `everlasting love` fell
through to the spelling-only path and were then told they were “not a spelling,
inflection, or gloss in this catalogue” — about words the same build had just
glossed inside `the lord is my light`. The rule is now: a Latin query is English
when **two or more of its words resolve to a gloss and not to a strong spelling**,
or when it contains a function word at all. Two, because one gloss hit does not
distinguish English from a transliteration the catalogue happens to gloss; and a
query whose words are all spellings (`el shaddai`, `yom kippur`, `bar enash`)
never reaches the threshold, so those keep their Hebrew reading.

#### Why H4496's “rest” was rejected and לוּן's was not

`waters of rest` returned Exodus 17:3 (the wilderness thirst-murmuring) because
“rest” was not found where the entry *states* it. H4496's head line is
**`Nohah; resting`**, its middle is prose (“This name means rest, resting
place …”), and “rest” appears as a `Usage:` rendering. The old locator read one
`gloss` string and placed the hit in the prose band (rejected) or in the outline
band (admitted at the same weight as a head gloss), while H3885 לוּן “to lodge”
carries “rest” in its numbered outline and so won the slot. Two changes fixed it:

1. `glossStems` folds English inflection on **both** sides, so `rest` reaches
   `resting` — the entry's own leading head gloss — and H4496 becomes an
   identity candidate (`identifying: true`, band 1, `principal`).
2. The head line is read as **bare gloss terms** (`headGlossMatch`), not as free
   prose, and the outline/`Usage:` bands no longer compete for a counted slot.
   H3885's “rest” stays a mention, so Exodus 17:3 moves to the wider class and
   Psalm 23:2 is the one counted verse.

`loving kindness` is the same lesson in another shape: חֶסֶד is **one token**, so
no two-token adjacency can ever answer it. Adjacent Latin words are now tried as
one word (`loving` + `kindness` → `lovingkindness`, H2617's leading gloss) before
resolution, and the merge happens only when the joined spelling identifies an
entry.

### Aramaic phrase search (corrected 2026-11-15)

The earlier note in this document and the comment on
`20261115170000_phrase_search_literal_plan.sql` said Aramaic phrase search was
refused “because `aramaic_occurrence_union` has non-contiguous positions in 193
of 268 verses”. **That reason was false.** Measured 2026-11-15 with
`execute_sql`:

| measurement | result |
| --- | --- |
| `aramaic_occurrence_union` | 4,830 rows, 268 verses, **0** verses whose `word_index` is not 1..n |
| `hebrew_occurrences` | 23,213 verses, **0** non-contiguous |
| Aramaic verses present in `hebrew_occurrences` | 268 (the union's whole set) |

The 193-of-268 figure belongs to the standalone `aramaic_occurrences` table,
which no adjacency path reads (it is partial by construction — see §2 above).
The verses themselves live in `hebrew_occurrences`, contiguous, linked to the
H-numbered entries (`Daniel 2:4` word 5 is מַלְכָּא = H4430), so Aramaic phrases
work through the Hebrew table: H4430 + H5957 (מַלְכָּא לְעָלְמִין) returns
Daniel 2:4, 3:9, 5:10, 6:7, 6:22, `total = 5`. There is no third `p_language`
because a second table would count the same verses twice.

Two limits measured end-to-end on the running app (2026-11-15), so the next
person does not mistake them for the old contiguity claim:

- **The path works.** `bar enash` (H1247 + H606) cites Daniel 7:13; `qodam elah`
  (H6925 + H426) returns 5 verses including Daniel 2:18; the pointed script
  phrase `מִן קֳדָם` (H4481/H4480 + H6925) returns 11 verses including Daniel
  2:6, 2:15 and 2:18. All of those are Aramaic verses served from
  `hebrew_occurrences`.
- **Transliteration, not the path, is the weak point.** `malka le'almim` — the
  Daniel 2:4 formula by sound — does not resolve: the catalogue files the
  transliteration `malka` under `H4436`/`H4433` (מַלְכָּה, “queen”), and the
  Aramaic king is `H4430`, whose transliteration is `melek`. So `ant malka`
  resolves to H607 + H4436 and honestly reports `not-adjacent`, even though
  Daniel 5:18 writes אַנְתְּ מַלְכָּא. That is a catalogue transliteration gap to
  be closed editorially (add the Aramaic emphatic reading to H4430's searchable
  forms); it is not a reason to refuse Aramaic, and the zero state names the
  entries it used, so the reader is not told the words are absent from the text.


### Deep structure in the historical library (2026-11-23)

The Summa Theologica is now sliced Part → Question → Article: 3,738 rows
(5 part openings, 613 questions, 3,120 articles) instead of 819 flat chunks, and
the reader renders one article as its own page
(`/scholar/historical-texts/thomas-aquinas/summa-theologica/1/2/3`). The 819 old
rows were pruned only after a character-identical replacement was verified. See
`docs/audits/2026-11-23-deep-structure.md`.

The five works that pass left flat (Confessions, City of God, Summa Contra
Gentiles, On Christian Doctrine, On the Incarnation) were re-measured and four
were shipped the same day; see
`docs/audits/2026-11-23-deep-structure-all-works.md`. Current state of the ones
that remain:

- **City of God** — **complete, 22 books**. The work now merges Dods Volume I
  (Gutenberg #45304, Books I–XIII, 383 rows) and Dods Volume II (#45305, Books
  XIV–XXII, 300 rows) into 683 rows / 661 chapters through the catalog's
  `combineSources` flag. The 383 Volume I rows were not rewritten. Their
  `translator` column still reads the `not stated in source` sentinel although
  both title pages print Marcus Dods; correcting it would rewrite the verified
  rows and is left as a deliberate follow-up. See
  `docs/audits/2026-11-23-city-of-god-volume-ii.md`.
- **Summa Contra Gentiles** — still flat. CCEL's Aquinas page
  (`https://www.ccel.org/a/aquinas/`, checked 2026-11-23) lists exactly one
  edition of the work, Rickaby's abridged *Of God and His Creatures*; there is
  no English Dominican unabridged text to slice. Rickaby prints no `BOOK II`
  heading and its chapter numerals skip, so no verified hierarchy is possible
  from that source.
- **On the Incarnation** — still flat; the source marks 9 of 57 chapters.

## Closed rows aged out of `docs/OPEN_TASKS.md` (2026-12-08)

These rows were listed under "Recently closed (for orientation)" in `docs/OPEN_TASKS.md` and were
moved here when that file reached its roughly 90-line working ceiling. None of it is open work:
an aged row keeps its own commit and its own `Evidence:` citation, and nothing below was edited
in the move. `docs/OPEN_TASKS.md` now carries only the recent window (2026-12-04 onward) plus
the open, blocked and operator sections. The 2026-12-03 conversation-address row
and the `f088372` row were moved here on 2026-12-08 for the same reason.

- `1e8028f` (2026-12-03) — **Ask has a conversation address**: `/study/<id>` is a path (not `?conversation=`), `pushState` writes it when a turn is stored, Back returns to `/` and clears the thread, and the server page loads `study_conversations`/`study_messages` through the same `readStudyConversation` the API uses; the route is `noindex, follow`, declares no canonical, and is absent from the sitemap (29,156 `<loc>` measured locally, 0 `/study`). A second user gets 404 (policies "Users read own study conversations" / "Users read own study messages"; probe-1 read 0 of probe-2's rows), and an anonymous visitor gets a sign-in prompt. tsc clean, vitest 4,406 in 288 files (+16), lint 61/257, SEO 130.
- `a2209cc` (2026-12-02) — **the four SEO readers share one lazy Supabase client** (`lib/seo/corpus-client.ts`, following `32a4fcd`'s shape): `lexicon-index`, `lexicon-related`, `lexicon-ranges` and `sitemap-sources` each built the same client, so a sitemap build constructed **5**; it now constructs **1**, with the rendered sitemap unchanged at **29,148** entries / `<loc>` (re-measured locally, not the 29,155 of 2026-11-26). The three `lib/agents/*` calls keep their dynamic-import, `NEXT_PUBLIC_SUPABASE_URL`-only shape for bundling and precedence. tsc clean, vitest 4,390 in 285 files, lint 61/257, SEO 126. Evidence: `docs/audits/2026-12-02-housekeeping-loose-ends.md`.
- `6c963ea` (2026-12-02) — **refused the keyless tile basemap instead of drawing CARTO's watermark**: `resolveBasemapConfig` asks `tileUrlNeedsKey` first, so a `cartocdn.com` URL without `key=` falls back to the committed Natural Earth GeoJSON and carries one warning (logged once, dev-only, because the decision is in the browser); a keyed CARTO URL and a custom non-CARTO URL still select tiles. The no-key, keyed and non-CARTO cases are pinned in `tests/lib/map-basemap.test.ts` (4 new). tsc clean, vitest 4,390 in 285 files, lint 61/257, SEO 126. Evidence: `docs/audits/2026-12-02-housekeeping-loose-ends.md`.
- `1395d96` (2026-12-02) — **the Matthew 6 tie was a frame bug, not a tie**: `PARAENESIS_FRAME` read "Therefore, you should pray in this way" as `other` while "whenever you pray…" scored paraenesis, so `PRACTICE_MODEL_FRAME` now reads the manner formula (`pray … in this way / this manner`) as paraenesis; 6:9 scores **159** against 153 for 6:5–6:7, and `How should I pray?` becomes `Matthew 6:9; Philippians 4:6; Matthew 6:5; Ephesians 6:18; 1 Thessalonians 5:17; Colossians 4:2; Romans 12:12; 1 Corinthians 7:5` (eight verses, **seven books**). Ten guards plus four comparisons are byte-identical to `5e28edc`, and a live turn verifies 8 references / 5 quotations. tsc clean, vitest 4,382 in 284 files, lint 61/257, SEO 122.
- `c16d1b9` (2026-12-02) — **a specific verse's text and its words start together**: `getVerse` and `getOriginalLanguageData` overlap instead of awaiting in sequence, with the same ceilings; five packets (John 1:14, Romans 8:1, Psalm 23:1, Genesis 1:1, Matthew 5:3) are byte-identical to `5e28edc` by SHA-256, the warm saving is **33–315 ms**, cold John 1:14 is **4,025 → 759 ms**, and the whole packet's median is **1,165 → 1,019 ms**. tsc clean, vitest 4,381 in 284 files, lint 61/257, SEO 122.
- `6f9b5c1` (2026-12-02) — **a retrieval round's independent tool calls run together**: `Promise.all` over the model's own order, with the tool messages and evidence list identical to the serial loop, per-call 6 s timeouts and the shared deadline unchanged; live round tool time **3.2 s → 129–442 ms**, warm median **766 → 231 ms**, cold client setup 2.92 → 1.34 s. tsc clean, vitest 4,380 in 284 files, lint 61/257, SEO 122.
- `6e6eed8`+`3050158` (2026-12-02) — **the Ask answer streams while verification stays on the stored text**: `POST /api/chat` answers SSE when the client asks, `createAnswerSink` makes the concatenated deltas exactly the stored `buffer.trim()` (tested at every chunk boundary), and an abort the runtime delivers writes **zero rows** (measured on a local production build; Vercel did not deliver one on 2026-12-03 — a reload still stored the complete turn, so the real guarantee is deltas === stored, never a partial row); nine live turns report `deltas === stored` and re-verify, and TTFT is **2.08 s study / 2.52 s prepare / 5.42 s general**. The streamed *total* is not claimed faster than the non-streamed total. tsc clean, vitest 4,378 in 283 files (+15), lint 61/257, SEO 122. Evidence: `docs/audits/2026-12-02-chat-turn-latency.md` (2026-12-02 addendum).
- `5e28edc` (2026-12-02) — **the Ask surface speaks to the reader**: the understanding chip says what was read (`Reading about` / `Reading this as`), one `VerificationSummary` sits above every answer in every mode (a count when verified, the untraceable claims when partial, nothing when absent), Sermon prep's description describes the preaching prose it returns, the edition picker carries "A topic question is answered from the AIV. A named passage uses the edition you choose", `unverified` badges carry a space and an `aria-label`, and the auth control holds an auth-neutral placeholder until the session resolves.
- `ff778d8`+1 (2026-12-02) — **capped a later slot at two verses from one book+chapter** in `diversifyTopicHits` (`CHAPTER_CAP = 2`): a theme's first pick stays reserved, every later turn and fill slot skips a chapter that already holds two, and the fill repeats with the cap off if the packet would otherwise be short. `How should I pray?` goes from 5 to **7 distinct books** (`Matthew 6:5,6:6; Philippians 4:6; Ephesians 6:18; 1 Thessalonians 5:17; Colossians 4:2; Romans 12:12; 1 Corinthians 7:5`), keeping Philippians 4:6 and 1 Thessalonians 5:17 and dropping Matthew 6:7/6:9 (the two highest Matthew verses are 6:5/6:6, both 153; 6:9 scores 145 at that point). `Can I lose my salvation?` and all ten guards are byte-identical. Superseded by `1395d96` above: the frame fix lifts 6:9 to 159 and puts it first. tsc clean, vitest 4,354 in 279 files, lint 61/257, SEO 122; live `study`/`prepare` probes `verified`. Evidence: `docs/audits/2026-11-30-topic-passage-retrieval.md` (2026-12-02 fourth addendum).
- `c1c51fc` (2026-12-02) — cross-turn packet reuse is **measured, decision recorded**, not built: the memoised chapter read saves 848 → 0 ms on a second turn, but the chapter lexicon (214 → 176 ms), cross-references (84 → 67 ms) and stored-verse search (163 → 160 ms) are re-read, so reuse would save 240–320 ms of a 7.1–9.6 s turn (3–4 %). The lexicon read merges the viewer's personal glosses and neither corpus tables nor cross-reference rows carry a watermark, so no precise invalidation rule can be stated without new plumbing, and the chapter memo is per-process, so serverless does not guarantee even the 0 ms hit. No application code changed; evidence `docs/audits/2026-12-02-cross-turn-packet-reuse.md`.
- `75bbba6` (2026-12-02) — a normative question ranks a stated norm above a report: `discourseFrame` reads the speech act from the verse's own wording (report first, then petition, paraenesis, assertion) and `topicScore` applies `paraenesis +14`, `assertion +12`, `petition`/`report` −14 built only when `isNormativeQuestion` matches (`how/what should I`, `can I`, `what does the Bible say`, …), plus `+10` for a `KEEPING_PROMISE`; `THEME_MARGIN = 8` lets a theme's reservation turn go only to a verse within eight points of the packet's best, with a best-first fill behind it; the incidental-mention penalty (−14 for a transaction, handling verb or `money bag` compound) drops coinage scenes. `How should I pray?` gains Philippians 4:6, Ephesians 6:18, Colossians 4:2, James 5:15, Romans 12:12 and Proverbs 15:29; `money` keeps Hebrews 13:5 and 1 Timothy 6:10 and loses every incidental-coinage verse; `salvation` gains 1 Peter 1:5 and 2 Peter 3:15. 10/10 guard packets byte-identical; study turns `verified`; tsc clean, vitest 4,339 in 278 files, lint 61/257, SEO 122. Evidence: `docs/audits/2026-11-30-topic-passage-retrieval.md` (2026-12-02 addendum).
- `e27d376` (2026-12-02) — packet modes answer in general mode's voice: one `VOICE_RULES` block (prose, the reader addressed, no numbered sections or template headings, no packet-note echo, inline citations, quotation marks only around the passage's printed words) and the three mode instructions rewritten around it; retrieval, packet JSON and the verifier are untouched and `language` keeps its technical shape. All ten before/after turns (`study`/`prepare` × five questions) are `verified`, zero `not_retrieved`, zero `unmatched`; counts are lower mostly because the old `prepare` template listed references its prose did not rest on. tsc clean, vitest 4,330 in 278 files, lint 61/257, SEO 122. Evidence: `docs/audits/2026-12-02-packet-voice.md`.
- `f4f534c` (2026-12-01) — topic term selection is separate from the lexicon stop list now: `TOPIC_LIGHT_WORDS` keeps auxiliary and light verbs (`happen*`, `feel*`, `deal*`, `allow*`, `should`, `do/does/did`, `know*`), saying verbs and generic setting nouns (`things`, `people`, `world`, `time`, `bad`, `good`, `bible`) from ever being a query or a fallback; `TOPIC_SHORT_WORDS` keeps `die`/`sin`/`joy`; `TOPIC_AMBIGUOUS_WORDS` makes the `love` forms eligible but ranked below a concrete noun; and a phrase is judged, not matched — the longest 2–3 word run with a selected non-ambiguous term at one end and only terms or glue (`allow`/`feel`/`know`/`deal`/`happen`) inside, so `things happen` is rejected while `allow suffering`, `find rest`, `the Holy Spirit` and `burnt offering` still lead. Queries now: `What happens when I die?` → `["resurrection"]` (John 11:25 "I am the resurrection and the life", 1 Corinthians 15:21; no 2 Samuel 18:23), `How should I pray?` → `["prayer"]` (1 Timothy 2:1, 2 Kings 20:5; no "I pray you"), `How can I know God loves me?` → `["love"]` (1 John 4:7, Romans 5:8), `I am grieving the loss of my father` → `["mourn","father"]` (Jeremiah 31:13, Genesis 37:35), and `Why do bad things happen to good people?` → `[]`, because every word is light, so it returns no passage instead of `things happen`. The folds are measured substitutions applied after ranking (`die/dying/dead` → `resurrection`, since `die` matches 701 rows and the verb alone returns eight narrative deaths against 40 resurrection rows; `pray` → `prayer`; `loves` → `love`; `grieving` → `mourn`), so `die` is admitted by the selector while the query is `resurrection`. Guards byte-identical to `dbcb60c`: `find rest`, `the Holy Spirit`, `burnt offering`, `Tell me about Jesus` (8 verses), `allow suffering`, `feel anxious`, `dianoia`/`reshit`/`hesed` (NULL passage, G1271/H7225/H2617), John 1:14 (1 verse) and `language` mode (no passage). Packet p50 sentence group 14,132 → 7,044 ms on this machine (two questions lose a light-word fallback read; no new reads), tsc clean, vitest 4,326 in 278 files (+5), lint 61/257 unchanged, SEO 122. Not improved, recorded: `money` and `salvation` already had the right term and their weak packets are candidate ranking; `pray` now reaches the noun and so misses Matthew 6:5-13 and 1 Thessalonians 5:17, which print the verb. `75bbba6` (2026-12-02) discharged that clause: `money` fully (Hebrews 13:5 and 1 Timothy 6:10 kept, incidental coinage dropped), `salvation` by 1 Peter 1:5 and 2 Peter 3:15, and `prayer` gained Philippians 4:6; the two gaps it left open (Matthew 6, Luke 11 and 1 Thessalonians 5:17 print the verb, not the noun; John 10:28-29, Philippians 1:6 and Romans 8:39 never print the noun at all) were closed on 2026-12-02 by two **gated, filtered second arms** in the same batch: a practice frame (`in this way` 34, `whenever you pray` 28, `without ceasing`/`at all times` 20, zero for a `pray for us` request or the `I pray you` idiom) lifts Matthew 6:5-9, Luke 11:2 and 1 Thessalonians 5:17 into `How should I pray?` (`Matthew 6:5; Philippians 4:6; Ephesians 6:18; Matthew 6:6; Matthew 6:7; Matthew 6:9; 1 Thessalonians 5:17; Colossians 4:2`) and a promise frame (`guarded by the power of God`, `no one will snatch`, `began a good work`, 30 points) reaches John 10:28, 2 Timothy 1:12, Philippians 1:6, Hebrews 7:25 and Romans 8:39 for `Can I lose my salvation?` (`1 Peter 1:5; 2 Timothy 1:12; John 10:28; Jude 1:24; Philippians 1:6; Ephesians 4:30; Hebrews 7:25; Romans 8:39`), keeping 1 Peter 1:5 and dropping the doxologies; Romans 8:38 prints neither the noun nor a cue and stays unreachable. Each arm is one extra read inside the theme batch (+41 ms practice, +0.8 s assurance), no question outside the two gate shapes issues it, and all ten guard reference lists are unchanged. Evidence: `docs/audits/2026-11-30-topic-passage-retrieval.md` (2026-12-01 second and 2026-12-02 third addenda).
- `619b291` (2026-12-01) — the topic phrase became a preference instead of a gate: `topicQueryPlan` returns the phrase **and** fallback terms, the phrase leading so a scriptural collocation still wins (`find rest` → `["find rest","find","rest"]`, unchanged packet, Matthew 11:29 still cited), and the fallbacks ordered phrase-words-first-longest-first then the sentence's remaining terms (`allow suffering` → `suffering`, `much evil` → `evil`, not `world`); `TOPIC_QUERY_CAP` stays 2 and now caps the fallbacks only, so a list is at most three and the phrase is never traded away, and the fallbacks are a **second phase** — the phrase reads alone first, so a phrase that hits keeps its one candidate read and its exact packet, while only a miss reads the two terms, in parallel with the five theme AND reads (an all-parallel variant cost +22–240 ms on every phrase question and was rejected). Also fixed the empty-passage branch: `diversifyTopicHits` skipped round zero when every candidate was `other`, returning `reference: ""` with a note saying no verse contained the word it had just matched (`grieving` had 2). Measured: `Why does God allow suffering in the world?` and `I feel anxious all the time` go 0 → 8 verses, `much evil` and `grieving` also gain passages, packet p50 topic 888 → 865 ms / phrase 1,042 → 896 ms / sentence 283 → 1,246 ms, 19/23 packets byte-identical in study and prepare and 23/23 in `language`, prepare reply `verified` 14/14 with no invented theodicy, tsc clean, vitest 4,321 in 278 files, lint 61/257, SEO 122. Limits recorded: light-verb single terms (`happens`, `pray`) and a phrase that hits but is semantically empty (`things happen`) are unchanged; both closed by `f4f534c` (above). Evidence: `docs/audits/2026-11-30-topic-passage-retrieval.md` (2026-12-01 addendum).
- `72a8016` (2026-11-30) — a question naming only a person or theme (`Tell me about Jesus`) no longer reaches the packet without a passage: `loadTopicPassage` reads whole stored verses through general mode's own `readStoredVerses` (now accepting several ANDed terms, so `['jesus','born']` and `['jesus','crucified']` are the same SQL path), scores them for a pastor, and selects one per theme (incarnation, teaching, passion, resurrection) before any theme's second verse, then one per book; the passage keeps the existing verse-search shape (`reference` semicolon-joined, whole verse per line, `version` AIV) so `study-interpretation` is unchanged. The gloss-region filter closes the relevance bug: H5992 Amminadab's "ancestor of Jesus" no longer answers "Jesus" (`language` mode keeps the head-sense search, its entry is the answer), and `dianoia`/`reshit`/`hesed` still return G1271/H7225/H2617. Packet modes now run the general-mode verifier over `packetEvidence`: the prepare reply cited all 8 retrieved verses and was `verified` (10 quotations, 9 references), and 18/18 reference plus lexical packets are byte-identical to `21e9a33` for the three modes. That held for questions whose phrase resolved; sentence shapes whose phrase was an English collocation were still gated until `619b291` (2026-12-01, above). Measured: packet build p50 260 → 1,258 ms, study chat p50 6,975 → 7,104 ms, `npx vitest run` 4,317 in 278 files, SEO 122, tsc clean, lint unchanged at 61/257. Evidence: `docs/audits/2026-11-30-topic-passage-retrieval.md`.
- `9b6ea25` (2026-11-30) — Ask gained a **general** mode, the route's default and the client's primary choice: `general` joins `STUDY_MODES` and the stored check constraint (migration `20261130120000_general_chat_mode.sql`; live def is `ARRAY['general','study','prepare','language']`), while `study`, `prepare` and `language` keep the packet path byte-identical. General retrieves through five bounded tools (`search_scripture`, `read_passage`, `find_cross_references`, `lookup_word`, `search_church_writers`: 8/8/8/6/4 rows, 400/3,500–10,000/—/—/420 chars) in at most 3 rounds under a 20 s deadline and a 26,000-char evidence cap, stores no packet, and annotates every asserted reference and quotation against that turn's evidence in `study_messages.metadata` (a reading instruction or suggested prayer is not a citation; a range, footnote or ellipsis is normalised, not guessed). Measured 5 live questions: 5/5 verified, answers name only passages they read; the Gospel of Thomas question was answered without quoting it; 1 Tim 6:10 was corrected to "a root of all kinds of evils" from the retrieved ESV. Latency p50/p95 general 12,015/13,056 ms vs study 6,975/8,771 ms on the same five; the expired-budget path with zero evidence returns a plain "could not reach the text" reply instead of answering from memory (4.6 s). The UI offers General/Study radios with Close reading, Sermon prep and Original language under Study, and a style change starts a new thread rather than relabelling stored turns; `npx vitest run` is 4,314 in 277 files, SEO 122, tsc clean, lint unchanged at 61/257.
- `758672a` (2026-11-30) — the intermittent `trust-footer`/`ui/button` hydration warning is the browser automation, not the app: a snapshot taken while React hydrates stamps `data-cursor-ref` into 82 elements (41 of them in the footer's `h3`/`p`/`h4`/`li`/`a`, plus every `Button`), and React's diff names exactly those attributes; replaying the stamp before hydration reproduces the warning verbatim, `<TrustFooter>` and `<Button variant="ghost" size="sm" disabled={true}>` included. Snapshot-free loads of `/`, `/search?tab=geography` and `/read/genesis/1` log **0** warnings and carry **0** `data-cursor-ref` attributes; the footer subtree has **0** nesting violations, **18** anchors and the same 9 corpus hrefs. The pass's only real body-nesting offence — a `<div>` spinner and avatar inside `user-menu.tsx`'s `<Button>` — is now a `<span>`; it was not the warning's cause.
- `4f57e29` (2026-11-30) — the Events layer was populated but not visible: the map centred on `filteredPlaces[0]` (Babylon, tagged `nt`) at zoom 8, so 5 of 60 circles painted, the NT filter showed 0 of 17 and exodus 5 of 10. The viewport is now the union of the enabled layers' points (`lib/geo/bounds.ts`), re-fit on period/toggle changes: **60/60, 17/17 and 10/10** painted; zero points keep Jerusalem at zoom 7, one point uses a zoom-8 floor, fits cap at zoom 9 and the world-view floor holds. Event popups gained period and first reference, and the layer toggles announce `aria-pressed`.
- `3d50e00` (2026-11-30) — closed the empty Events layer: `scripts/import-biblical-events.ts` seeds 60 curated events (idempotent on `event_name`), 50 linked to 22 places with the place's own point copied verbatim, all nine UI periods populated (4/10/5/5/7/4/5/3/17), 0 NULL points and 0 outside the five regional boxes; the route now parses PostgREST's `"(lng,lat)"` string through `lib/geo/point.ts` (it previously read `.y`/`.x` from a string and emitted `[null,null]`), and `tests/lib/geo-point.test.ts` pins Jericho at `[31.8707,35.4437]`. The 22 older events had never been inserted because the importer stopped after the 44th place on 2025-11-05.
- `2fcd28a` (2026-11-29) — closed the `catalogue-guard` flake structurally rather than by raising the timeout: the `t()` walk's cheap filter is now `/\bt\s*\(/` (30 files parsed, not 397; walk ~1.4 s → ~0.3 s) and runs in `beforeAll`; `keys.size > 300` and `merged.size > 500` are gone, replaced by per-file assertions (every discovered catalogue file parsed to ≥1 key and every key survives the merge) and a file-count cross-check against Node's recursive `readdir` that fails when the hand-written walk loses a directory. Under the documented CPU-load loop the file passed 9/10 before and 10/10 after; the short-key-set mode was not reproduced here, so that half stands on the structural argument.
- `51e3206` (2026-11-29) — `tests/bible/textus-receptus.test.ts` skips with a message naming `npx tsx scripts/extract-textus-receptus.ts --check` when the gitignored ~30 MB TAGNT corpus is absent, instead of throwing at import and leaving a dead file: a corpus-less local run reports `1 skipped (1)` / `7 skipped (7)`. The parse moved from collection into `beforeAll` because `describe.skipIf` still runs the callback, and CI now asserts both files are present after restore (even on a cache hit) so the skip cannot become a fake green. `--check` passed (16 verses, 206 tokens).
- `32a4fcd` (2026-11-29) — `study-context` reuses one lazily created Supabase client across `searchLexicon`, `lookupNamedTerms`, `loadCrossReferences` and `loadChapterCrossReferences` instead of constructing one per call, keeping this module's `SUPABASE_URL`-before-`NEXT_PUBLIC_SUPABASE_URL` precedence and the `null` early returns. Counted with a `createClient` wrapper on `buildStudyPacket('John 1', 'KJV')`: 4 constructions before (2 from this module) → 3 after (1 from this module), REST fetches identical at 3, packet still 5,709 chars, probe exits 0.
- `c62e44b` (2026-11-28) — `bible-data-service` shares one lazily created Supabase client instead of building four per-call clients (two per `getCrossReferences` call, which the commentary, exegesis, sermon and `/api/research/crossrefs` callers make — **not** the study packet, which reads `cross_references` itself); the constructor's five-minute cache-cleanup interval is now `unref()`'d, which the async_hooks trace showed was the handle that actually held the loop (the Supabase auth tickers already unref themselves). A `buildStudyPacket('John 1', 'KJV')` probe printed 5,709 chars then hung to `timeout 60` at HEAD (exit 124) and now exits 0 in ~1.5 s.
- `9c7bbe9` (2026-11-28) — a chapter read goes through the memoised helloao document: two packets for one chapter now make 1 then 0 upstream requests, and the passage is byte-identical to the verse-by-verse path (12/12 pairs, 0 diffs). It also fixed five editions (DRA, CUVT, CUVS, LSG, RV1909) that could not produce a chapter passage at all — and with `bible-api.com` refusing connections on 2026-11-28, all seven still render John 1, so it is a resilience fix as much as a speed one.
- `cc66668` (2026-11-28) — bounded the chapter packet with one shared deadline: `PACKET_BUDGET_MS` (12 s) shortens the sequential stages without lowering any stage's own ceiling, and an expired stage returns what it gathered with `chapterNote` naming what did not arrive. Alone, the probe chapters read in 0.6–6.4 s, so the 386 s reading was contention.
- `5e97818` (2026-11-28) — a `text_pattern_ops` index on `cross_references.source_reference` makes the chapter lookup's `like 'John 1:%'` a range scan, not an index sweep of 341,012 rows: 61.7 ms / 28,463 buffers → 4.6 ms / 27. A range predicate cannot substitute — `en_US.UTF-8` ignores punctuation, so `'John 1:'…'John 1;'` matches 0.
- `ad91216` (2026-11-28) — imported the OpenBible.info cross-reference dataset (CC BY 4.0; 344,799 raw rows, 340,613 stored as `source = 'openbible'`, all still unverified) and retired the dead `api.openbible.info` call; the curated block is now a last resort. The table moved 478 → 341,012 rows, and `scripts/import-openbible-crossrefs.ts` re-runs idempotently.
- `6d47b7c` (2026-11-28) — bounded AI cross-reference requests and no fabricated salvage: the prompt asks for at most 20 proposals (measured ~950–990 completion tokens, `finish_reason: stop`), and a truncated or malformed reply stores no rows and invents no `thematic`/`moderate` metadata; the save report now counts the proposals it lost.
- `0d9b0ca`, `2a77c39` (2026-11-27) — the Ask chat stopped narrating its own machinery: a text-facing absence rule replaced "say it is not in the supplied sources", ambiguous follow-ups get one clarifying question **plus** a full answer in the same turn, the question's kind is classified silently and shapes the opening, and next directions come from a closed packet-derived list (`packetDirections`).
- `eb0d20b` (2026-11-27) — fixed the blank geography map. CARTO had stopped serving anonymous raster tiles: every tile URL returned `HTTP 200` with a 2 KB watermark PNG (`etag: "wm-…"`), so Leaflet drew 21 valid blank images with no error. The basemap is now drawn from committed Natural Earth public-domain GeoJSON (114 KB raw / 34 KB gzipped, physical geography only — no modern borders), rebuilt by `scripts/build-holy-land-basemap.ts`; tiles remain available via `NEXT_PUBLIC_MAP_TILE_URL`.
- `f088372` (2026-12-03) — **a topic answer quotes the edition the reader chose**: `loadTopicPassage` still ranks the AIV `cached_translations` and keeps the ranking's eight references, then re-reads them in the chosen edition; ESV answers all eight in one batched `getVerses` request and the public-domain editions reuse the memoised chapter document. A verse the edition cannot supply keeps its AIV words and is marked per verse (`aivFallbackVerses`, `verseVersions`, `mixedVersion`), never relabelled; `passage.version` is the edition displayed, or `AIV` when every re-read failed. AIV packets are byte-identical to `a9ccf71` (22/22 full-packet hashes), all ten guards keep the same references at both versions, and a live ESV turn is `verified` (7 quotations, 8 references, 0 unverified). tsc clean, vitest 4,414 in 289 files (+8), lint 61/257, SEO 130. Evidence: `docs/audits/2026-11-30-topic-passage-retrieval.md` (2026-12-03 fifth addendum).
- `bb965d4` (2026-12-03) — **the sitemap count is deterministic, and a source failure no longer shortens it**: the 29,148 of `a2209cc` was a bare-`tsx` render without Next's data cache, where `unstable_cache` threw and `app/sitemap.ts` swallowed it, dropping exactly the 8 `/lexicon/frequency` URLs; a local build and production are byte-identical at **29,156** / 4,845,152 bytes (md5 `9c5309d9…`), the corpus has not moved since 2026-11-25, and every read pages fully (11 requests of ≤1,000 rows, all 10,440 rows received). The frequency list falls back to its uncached read, and the corpus readers throw instead of returning a partial list. tsc clean, vitest 4,422 in 291 files (+8), lint 61/257, SEO 138. Evidence: `docs/audits/2026-12-03-sitemap-determinism.md`.

- `bab21c5`–`e763422` (2026-12-04) — **The fabricated scholarship and social proof are deleted, not reworded.** `/scholarly-papers` (four papers by invented authors at invented institutions, with 94.3 %/88.7 % figures and an inert Submit Paper) and `/scholarly-papers/ai-theological-exegesis` are removed; `/for-scholars` (four columns of tools that do not exist and an inert partnerships button) is removed; `/for-pastors` keeps six real tools, each a real control (the five `/create` tabs are buttons that push `/create?tab=…` since 2026-12-04, §10; `/word-study` stays a link), and loses both invented pastor testimonials and every time-saved and 100 %-accuracy claim; `/for-students` keeps six real resources and loses the invented student testimonials and the "Apply for Student Access" programme the app does not run; both `/blog` posts keep their corpus-grounded exegesis but lose the invented bylines and the January 2024 dates; `/docs/features-overview` (API access, wedding/funeral/baptism tools, flashcards, quizzes and social graphics that do not exist) and `/docs/user-interface` (a tour of a UI the app does not have) are removed; the unmounted demo chain `components/testimonials*.tsx`, `components/word-study-panel.tsx`, `lib/services/enhanced-bible-service.ts`, `lib/services/word-cross-references.ts` (whose `semanticSimilarity` was `0.85 + Math.random() * 0.14`) and `components/nuclear-semantic-search.tsx` is deleted. Documentation figures are corrected against the corpus: the 45 %/22 %/15 % logos distribution and the 8+/15+/12+ format counts are removed, `χάρις` is 157x (not 155x), and the homepage lexicon total is 40,678 (not 41,678). Sitemap **29,156 → 29,151** (five static surfaces), measured from a local production build: 4,844,499 bytes, 29,151 unique `<loc>`, 0 with a query, md5 `48751bd1…`. tsc clean, vitest 4,568 in 302 files, lint 60/248, SEO 142. Evidence: `docs/audits/2026-12-04-nonsense-audit.md` §9.

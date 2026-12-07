# 2026-12-07 — fabricated capability claims in the repository's own status documents

The reader-facing "nonsense" class was purged twice (`docs/audits/2026-12-04-nonsense-audit.md`
§9 and §12). The same class survived in the documents a maintainer or an agent
reads *about* the repository: `docs/*.md` and `docs/status/*.md`, most written on
2025-11-07 and never re-measured. This pass measured their concrete claims and
either corrected them in place or deleted the one document whose whole subject
was a capability that does not exist.

Everything below was measured on 2026-12-07 at `06ab1b5`, read-only. No
application code, route, migration or component was changed, and no database row
was written.

## 1. Verdict table

28 documents were examined (every `docs/*.md` and `docs/status/*.md` file except
this new audit; `docs/audits/` and `docs/research/` were out of scope by
instruction).

| Document | Verdict | What the measurement showed |
| --- | --- | --- |
| `docs/COSMIC_SINGULARITY_README.md` | **deleted** | Its five ✅ subsystems are one empty schema and two absent files; the ingestion engine ingests nothing (see §2) |
| `docs/IMPLEMENTATION_STATUS.md` | corrected | Cross-reference *reads* no longer write (2026-12-06); CCEL script exists; 10,440 historical rows; ElevenLabs built |
| `docs/IMPLEMENTATION_PLAN.md` | corrected | Items 3–5 and 7 were built; item 6 (word-based cross-refs) is still `[]`; all three migrations exist and are applied |
| `docs/MISSING_FEATURES.md` | corrected | Semantic Bible Map **is** imported and mounted; the other two findings still hold |
| `docs/ELEVENLABS_PRICING_ANALYSIS.md` | corrected; vendor pricing **unverified** | Service exists, 4,500-char cap (not 5,000), audio cache exists, no usage tracking; plan prices were not re-checked |
| `docs/LATEST_IMPROVEMENTS.md` | corrected | 21 curated cross-ref verses (not 18); 74 fallback lexicon entries (not 24); `/api/research` returns `verseReference`, not a `verse` object |
| `docs/PROJECT_AUDIT.md` | corrected | 82 pages, 80 API routes, 92 top-level components, 18 docs pages; Export Research and the Semantic Map are used; a custom 404 exists |
| `docs/PLACEHOLDER_FEATURES.md` | corrected | Embeddings and transliteration are real; both agents are DB-backed; 3 placeholders remain, not 7 |
| `docs/QUICK_TEST.md` | corrected | Orchestrator is a Mastra `defineAgent` with `model: 'deepseek/deepseek-chat'`, not `createDeepSeek`; escaped fences fixed |
| `docs/PHASE1_DATA_SETUP.md` | corrected | The five `data/phase1/*.json` files were removed in `7ef6949`; `get_recommended_content` dropped 2026-11-25; no `import_aramaic_*` RPC |
| `docs/status/PHASE1_COMPLETE_SUMMARY.md` | corrected | Same removed files; live tables are 118 / 5,599 / 142,096 / 8,723 / 305,507 |
| `docs/status/CURRENT_STATUS.md` | corrected | "Mock data" limits are false; study surface has eight tabs, not six |
| `docs/status/MIGRATION_STATUS.md` | corrected | Import functions are applied; two Aramaic functions never existed |
| `docs/status/BUILD_PROGRESS.md` | corrected | Eight study tabs, not three; 74 fallback entries, not five; most "next" items built |
| `docs/status/ALL_ENHANCEMENTS_COMPLETE.md` | corrected | 21 distinct curated verses, not "22+" |
| `docs/status/QUICK_WINS_COMPLETE.md` | corrected | Six theologians are mounted, not four |
| `docs/status/TEST_RESULTS.md` | corrected | Kept as a dated manual log; `verse` is absent (not `null`) and `verseReference` is the field |
| `docs/README.md` | corrected | Removed the deleted document's only inbound link; the status/ note now says the logs are superseded |
| `docs/LEXICON-SOURCES.md` | left alone — accurate | Its five-work census (40,678 entries; TBESH 10,258, TBESG 5,784) matches `AGENTS.md` |
| `docs/OPENBIBLE-CROSSREFS.md` | left alone — dated record | Import-time table count 341,012; live 341,057 (45 rows added since), a growth record not a false claim |
| `docs/runtime-ai-verification.md` | left alone — accurate, referenced by code | `lib/verification/*` cites its sections; status matches the implemented verifier |
| `docs/occurrence-data-audit.md` | left alone — dated read-only audit | Dated 2026-10-25; it is evidence, not a status page |
| `docs/greek-fidelity-baseline-audit.md` | left alone — dated evidence | Checks the 153 allowances against TAGNT word lines |
| `docs/multilingual-aiv-verification.md` | left alone — honest plan | Opens "Status: design proposal, 2026-11-15. **Not implemented.**" |
| `docs/commentary-pipeline.md` | left alone — live plan | Titled a plan; `lib/services/commentary-pipeline-service.ts` exists as its partial implementation |
| `docs/agents.md` | left alone — accurate | The `agents/` directories it names exist |
| `docs/OPEN_TASKS.md` | untouched — out of scope | Canonical backlog, excluded by instruction |
| `docs/REMAINING_TASKS.md` | untouched — out of scope | Canonical backlog, excluded by instruction |

Counts: **1 deleted, 17 corrected, 10 left alone** (the two excluded backlogs
are counted in the left column). One document carries claims that could not be
checked and are labelled `unverified` inside it (ElevenLabs plan prices).

## 2. The anchor case: `COSMIC_SINGULARITY_README.md`

The document opened `# 🌌 BIBLICAL SINGULARITY - OPERATIONAL GUIDE` /
`## 🦆 WE'VE GONE COSMIC!` and marked five subsystems ✅. Measured:

| Claim | Measurement |
| --- | --- |
| "Cosmic Database Schema ✅ … Tables Created: `cosmic_text_repository`, `cosmic_cross_references`, `cosmic_thematic_universe`, `cosmic_temporal_development`, `cosmic_source_manifest`" | **True**: `20250102000000_cosmic_text_repository.sql` creates all five and the three RPCs (`search_cosmic_texts`, `search_temporal_cosmic`, `find_cosmic_connections`) are callable. **All five tables hold 0 rows.** |
| "Universal Text Ingestion Engine ✅ … Ingests from 15+ sacred text sources" | **False.** `lib/services/universal-text-ingestor.ts` `fetchSourceTexts()` returns `[]` under `// This is a placeholder - in production, you would:` and then logs `🎉 COSMIC INGESTION COMPLETE! ALL SACRED TEXTS ASSIMILATED!`. The module is imported by nothing except `package.json`'s `ingest:universal` script (it appears in no app, component, lib, test or dynamic import). |
| "Cosmic AI Search Service ✅ `lib/services/cosmic-ai-search.ts` … 3 search modes" | **False.** The file does not exist. The route actually imports `lib/services/universal-search.ts`, which has two modes (universal, temporal), not three. `predictTheologicalDevelopment` — the document's "Predictive Forecasting" example — exists nowhere in the repository. |
| "Cosmic Search Interface ✅ `components/cosmic-search-interface.tsx` … dark cosmic theme, 3-mode selector, timeline slider" | **False.** The file does not exist. `app/search/cosmic/page.tsx` renders `components/universal-search-interface.tsx`, whose own copy says "Preview: no extra-biblical texts are loaded" and whose metadata is `robots: { index: false, follow: false }`. The live URL answers **200** and serves that honest empty state. |
| "Data Acquisition Framework ✅ `scripts/acquire-cosmic-data.ts`" | **False in effect.** The script exists but `fetchFromAPI`, `fetchFromWeb`, `processData` and `storeData` are all placeholders returning `{}`/`[]`; `acquireAllData` nevertheless logs "Successfully acquired …" per source. |
| Deployment commands `npm run acquire:cosmic-data`, `npm run ingest:cosmic`, `npm run generate:cosmic-embeddings` | **All three script names are absent** from `package.json`. The real names are `acquire:universal-data`, `ingest:universal` (which runs the no-op engine) — and there is no embedding batch script. |
| "Temporal analysis across 6000+ years", "Predictive theological forecasting" | **False**: zero stored texts, and no forecasting method exists. |

Because the subject is a capability that is not built, the document is not
useful-but-wrong: every section is either a ✅ over an empty table or a code
example importing a file that does not exist. It was deleted with `git rm`; its
inbound link in `docs/README.md` was removed, and `rg` over the repository now
finds no reference to it outside this audit.

This is consistent with the repository's prior remedy: a fabricated surface is
removed, and the audit is the record (`2026-12-04-nonsense-audit.md` §9.1).

## 3. The other false claims, with the measurement

### 3.1 Claims that a built capability is not built (the conservative direction)

These mislead a reader into thinking work is missing, which is also false.

- **`PLACEHOLDER_FEATURES.md` #1 — "Semantic Search / Embeddings … returns mock
  embeddings (all zeros)"**. `app/api/generate-embedding/route.ts` calls
  `api.mistral.ai/v1/embeddings` with `mistral-embed` when `MISTRAL_API_KEY` is
  set; the zero vector is returned only as a labelled `provider: 'mock'`
  fallback with a warning. Corrected.
- **#2 — "Transliteration … returns original text unchanged"**. The route
  imports `greek-transliteration`, `hebrew-transliteration` and
  `transliteration` and writes the result. Corrected.
- **#5/#6 — "Historical/Systematic agent tools return hardcoded mock data"**.
  `lib/agents/historical-agent.ts` queries `historical_texts` (10,440 rows);
  `lib/agents/systematic-agent.ts` reads and upserts `thematic_connections`.
  Corrected.
- **`MISSING_FEATURES.md` #3 / `PROJECT_AUDIT.md` #3 — "Semantic Bible Map 3D is
  not imported/used anywhere"**. `app/search/page.tsx` imports
  `SemanticMapIntegrated`, which imports `semantic-bible-map-3d.tsx`, and the
  `semantic-map` tab is in the study tab set. Corrected.
- **`PROJECT_AUDIT.md` #2 — "Export Research component is NOT USED anywhere"**.
  It is rendered by `exegetical-analysis-panel.tsx`,
  `interactive-results-panel.tsx` and `theologian-chat-generic.tsx`. Corrected.
- **`PROJECT_AUDIT.md` — "No custom 404 page found"**. `app/not-found.tsx` is a
  full custom page. Corrected.
- **`CURRENT_STATUS.md` — "Original Language Data only returns data for John
  1:14" / "Cross-References only examples for John 1:1 and 1:14" / "Lexical
  Database only 5 words"**. The tables hold 142,096 Greek occurrences, 305,507
  Hebrew occurrences and 341,057 cross-reference rows; the fallback lexicon has
  74 entries. Corrected.

### 3.2 Claims that a capability exists when it does not

- **`IMPLEMENTATION_STATUS.md` §3 — "Automatically saves all new
  cross-references to database"**. The read path deliberately stopped writing on
  2026-12-06 (`getCrossReferences` vs `persistGeneratedCrossReferences`); the
  write is a separate secret-gated admin operation. Corrected.
- **`IMPLEMENTATION_STATUS.md` §5 note — "Database needs to be populated with
  CCEL texts (script needed)"**. `scripts/import-ccel-texts.ts` exists and
  `historical_texts` holds 10,440 rows. Corrected.
- **`IMPLEMENTATION_STATUS.md` / `IMPLEMENTATION_PLAN.md` — "CCEL import script:
  Not started, to be created"**. The script exists and re-runs as an upsert.
  Corrected.
- **`IMPLEMENTATION_STATUS.md` / `IMPLEMENTATION_PLAN.md` — ElevenLabs "planning
  phase … file to be created"**. `lib/services/elevenlabs-service.ts` and
  `app/api/voice/generate/route.ts` exist. Corrected.
- **`IMPLEMENTATION_PLAN.md` — "Needs update to save cross-refs"**. Implemented
  and then deliberately withdrawn; the plan now records both facts.
- **`PHASE1_DATA_SETUP.md` / `PHASE1_COMPLETE_SUMMARY.md` — "Files Created: data/
  phase1/*.json"**. All five files were deleted in `7ef6949` ("Remove raw
  datasets and document rehydration", 2025-11-15) and exist only in git history.
  `npm run import:phase1` therefore fails from a clean checkout. The data itself
  is in the database. Corrected.
- **`PHASE1_DATA_SETUP.md` — test `get_recommended_content('USER_ID')`**.
  Dropped on 2026-11-25 by `20261125130000_retire_get_recommended_content.sql`.
  Corrected.
- **`MIGRATION_STATUS.md` — "You should see import_aramaic_words,
  import_aramaic_occurrences"**. Neither routine exists in the PostgREST schema.
  Corrected.
- **`PROJECT_AUDIT.md` — "all 27 API routes exist and appear functional" / 41
  pages / 48 components**. Measured: 80 route handlers, 82 pages, 92 top-level
  components (144 TSX files). Corrected as counts, without claiming all 80 were
  exercised.
- **`LATEST_IMPROVEMENTS.md` — "Verse data always included in API responses / no
  more null verse fields"**. `app/api/research/route.ts` returns
  `verseReference`, `response`, `query`, `timestamp` — no `verse` object. Its
  sibling `TEST_RESULTS.md` records the same observation. Corrected.
- **`QUICK_TEST.md` — "Uses `createDeepSeek` from `@ai-sdk/deepseek`"**.
  `lib/agents/orchestrator.ts` is a Mastra `defineAgent` with
  `model: 'deepseek/deepseek-chat'`. Corrected.
- **`BUILD_PROGRESS.md` — "Three tabs: Results | Exegesis | Historical"**.
  Eight study tabs today. Corrected.
- **`ALL_ENHANCEMENTS_COMPLETE.md` — "Total: 22+ verses"**. 21 distinct verses
  (23 blocks; Philippians 4:13 and Isaiah 53:5 each duplicated, second copy
  unreachable). Corrected.

### 3.3 Verified true

A sample of claims that were checked and left standing: the five research
routes/sub-routes the docs name (`/api/research`, `/lexical`, `/exegesis`,
`/historical`, `/systematic`, `/concept`), the concept tracer component and
route, the three theologian routes, the six cross-reference/language-style/export
files, the `20250105` and `20250107` migrations, the five RPCs the migration
status doc lists, `lightning_search` (118 rows) and `enhanced_biblical_texts`
(118 rows), and the `not-found.tsx` page.

## 4. Counts used in the corrections

Measured with `@supabase/supabase-js` against `quxkresmbyfgfzaemadj`
(PostgREST, read-only) on 2026-12-07:

| Table | Rows |
| --- | ---: |
| `biblical_texts` | 118 |
| `greek_words` | 5,599 |
| `greek_occurrences` | 142,096 |
| `hebrew_words` | 8,723 |
| `hebrew_occurrences` | 305,507 |
| `aramaic_words` | 641 |
| `aramaic_occurrences` | 4,305 |
| `cross_references` | 341,057 |
| `historical_texts` | 10,440 |
| `thematic_connections` | 0 |
| `cached_translations` | 31,290 |
| `cosmic_text_repository` | 0 |
| `cosmic_cross_references` | 0 |
| `cosmic_thematic_universe` | 0 |
| `cosmic_temporal_development` | 0 |
| `cosmic_source_manifest` | 0 |

RPC exposure was read from the PostgREST root document: the five import
functions, `refresh_lightning_search`, `enhance_biblical_texts`, `get_verse`,
`explore_theme`, `semantic_bible_search`, `cross_reference_semantic_search` and
the three cosmic functions are present; `import_aramaic_words`,
`import_aramaic_occurrences` and `get_recommended_content` are absent.

## 5. Found and flagged, not changed (code)

Per the task's scope, none of these was touched. They are recorded here so the
next pass can decide.

1. **`lib/services/universal-text-ingestor.ts`** — the placeholder engine behind
   `npm run ingest:universal`. It logs "ALL SACRED TEXTS ASSIMILATED" after
   ingesting zero rows and is imported by nothing else. Candidate for deletion
   alongside the deleted document.
2. **`scripts/acquire-cosmic-data.ts`** — logs "Successfully acquired" for every
   source while every fetch/parse/store method is a placeholder. Candidate for
   deletion or an honest failure.
3. **`npm run import:phase1`** is broken: `scripts/import-phase1-data.ts` reads
   `data/phase1/*.json`, removed in `7ef6949`. Either restore the files from git
   or make the script fail with a message naming `fb02517`.
4. **Two shadowed curated cross-reference blocks** in
   `lib/services/bible-data-service.ts` (`curatedReferenceRows`): Philippians
   4:13 and Isaiah 53:5 each appear twice, and the second copy can never be
   reached. The reachable set is 21 verses.
5. **`thematic_connections` is empty** while `IMPLEMENTATION_STATUS.md` describes
   it as auto-populating. The code path exists; no run has written a row.
6. **`scripts/import-ccel-texts.ts` itself records that
   `docs/REMAINING_TASKS.md` still says "not started" and that the entry is
   stale.** That file is out of this pass's scope by instruction; flagged here.

## 6. Honest limits

- The two ElevenLabs documents' vendor prices were not re-checked. The
  correction says so rather than asserting current prices.
- "Appears functional" for the 80 API handlers is a filesystem count, not a
  request sweep. The audit does not claim each handler answers.
- The roadmap claims in the plan documents are graded against whether the named
  file exists and is mounted, not against behaviour under a live provider key.
- The `docs/status/*.md` files are changelogs from a specific date. They are now
  marked as records; a reader who wants the current state is pointed at the
  measurement rather than asked to trust the ✅ marks.
- No HTTP probe was made except `/search/cosmic` (200, `noindex`, honest empty
  state) and no database row was written.

## 7. Gates

| Gate | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run` | **4,867 passed in 327 files**, 0 failed (baseline 4,863; four added by concurrent work, none failing) |
| `npx vitest run tests/seo/` | **154 passed in 16 files** |
| `npm run lint` | **57 errors / 247 warnings**, identical to the 2026-12-07 baseline, none in a changed file |
| `rg` for `COSMIC_SINGULARITY` | only this audit's own record matches; no inbound link anywhere |
| Markdown-only diff | 17 documents corrected, 1 deleted, plus this audit; 19 files changed, no application code, route, migration or component touched |

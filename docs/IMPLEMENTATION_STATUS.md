# Implementation Status Update

> **Status (2026-12-07):** a build note written on 2025-11-07. Its claims were
> re-measured on 2026-12-07: Mistral embeddings and transliteration are real,
> both research agents do query their tables, and the library holds 10,440
> historical rows. The claim that a cross-reference *read* saves rows is no
> longer true — that path deliberately stopped writing on 2026-12-06. Inline
> corrections are marked "measured 2026-12-07". Evidence:
> [`docs/audits/2026-12-07-status-document-audit.md`](audits/2026-12-07-status-document-audit.md).

## ✅ Completed Features

### 1. **Mistral Embeddings** ✅
- **Status**: Implemented; requires `MISTRAL_API_KEY`
- **Location**: `app/api/generate-embedding/route.ts`
- **Measured 2026-12-07**: the route calls `api.mistral.ai/v1/embeddings` with
  `mistral-embed` (1024 dimensions). Without a key, or when Mistral fails, it
  returns a zero vector explicitly labelled `provider: 'mock'` with a warning —
  a disclosed fallback, not the normal path.

### 2. **Transliteration** ✅
- **Status**: Implemented
- **Location**: `app/api/translation/ai/route.ts`
- **Libraries Used**:
  - `greek-transliteration` - Academic precision for Greek
  - `hebrew-transliteration` - Academic precision for Hebrew
  - `transliteration` - General fallback

### 3. **Cross-References Database Storage** — reads do not save
- **Database**: `cross_references` table exists and holds **341,057** rows
  (measured 2026-12-07), mostly the imported OpenBible.info compilation
  (`docs/OPENBIBLE-CROSSREFS.md`).
- **Location**: `lib/services/bible-data-service.ts`
- **What the read does**: checks the database first, generates the remaining
  rows for the response, deduplicates and returns them.
- **Corrected 2026-12-06**: the read path **no longer writes**. Model-generated
  rows are unverified evidence and live only for that response and the
  in-process cache. Persisting is the separate, secret-gated
  `persistGeneratedCrossReferences` (`POST /api/admin/cross-references/regenerate`),
  so a display request cannot turn into a write. The earlier "automatically
  saves all new cross-references" description is false and is retained here only
  as history.

### 4. **Systematic Agent Database Integration** ✅
- **Status**: Implemented
- **Database**: `thematic_connections` table exists (0 rows on 2026-12-07 — no
  run has stored a connection yet)
- **Location**: `lib/agents/systematic-agent.ts`
- **Features**:
  - Queries database for existing thematic connections
  - Generates new connections with AI when needed
  - Upserts AI-generated connections through the same code path
  - Returns cached + generated results

### 5. **Historical Agent Database Integration** ✅
- **Status**: Implemented and populated
- **Database**: `historical_texts` holds **10,440** rows (measured 2026-12-07)
- **Location**: `lib/agents/historical-agent.ts`
- **Features**:
  - Queries `historical_texts` for Church Fathers' commentary
  - Matches the topic against prose, work title and author
  - Filters by author, topic, era
  - Returns structured historical theology data
- **Corrected**: the "database needs to be populated with CCEL texts" note was
  true when written and is not true now. The importer is
  `scripts/import-ccel-texts.ts`; the corpus is described in
  `AGENTS.md` and the import audits under `docs/audits/`.

## 📋 Database Tables

1. **cross_references**
   - Stores verse-to-verse connections
   - Holds the imported curated compilation plus reviewed rows
   - Supports multiple connection types

2. **historical_texts**
   - Stores the historical-theology library, one row per readable unit
   - Full-text search enabled
   - Indexed for fast queries

3. **thematic_connections**
   - Stores AI-generated thematic links
   - Written by the systematic agent when it runs
   - Supports systematic theology categories

## 🚧 Remaining Work (re-measured 2026-12-07)

### 1. **CCEL Import Script** — done
`scripts/import-ccel-texts.ts` exists (a 41-line entry point over
`scripts/lib/ccel/`), re-runs as an upsert, and the table holds 10,440 rows. This
item is closed; the original text described a file that now exists.

### 2. **ElevenLabs Voice Integration** — built
`lib/services/elevenlabs-service.ts` and `app/api/voice/generate/route.ts` exist.
The service caps a request at **4,500** characters and caches generated audio in
the `audio_cache` table. It needs `ELEVENLABS_API_KEY`; it is not a planning
item any more. Pricing research is in `docs/ELEVENLABS_PRICING_ANALYSIS.md`.

### 3. **Word-Based Cross-References** — still a placeholder
`findWordBasedCrossReferences` (`lib/services/bible-data-service.ts`) returns an
empty array with the comment "in production, you'd search a database of all
verses with these words". The corpus now holds the Greek and Hebrew occurrences
it would need (142,096 and 305,507 rows), but the query is not written. The
"30% complete" figure was never a measurement; the function is 0% implemented.

### 4. **Bible SuperSearch Integration** — still not functional
`fetchFromBibleSuperSearch` issues a real request and then returns `null` at the
"implement based on actual API response" comment, so it contributes no data.

## 🎯 Current Status Summary

**Measured 2026-12-07**: four of the five listed features are implemented as
described above (one only by reading, not writing); the two outstanding
placeholders are word-based cross-references and Bible SuperSearch. The old
"5/8 features (62.5%)" arithmetic counted a migration as a feature and is not
reproduced here.

## 🔧 How It Works Now

### Cross-References Flow:
1. User requests cross-references for a verse
2. The service checks the database first (fast)
3. It generates the remaining rows for this response
4. It deduplicates, orders by provenance and strength, and returns them
5. Nothing generated is written unless an operator calls the
   regenerate endpoint with its secret

### Systematic Theology Flow:
1. User searches for thematic connections
2. The agent checks the database for existing connections
3. If needed, it generates new connections
4. Generated connections are saved to the database
5. The database grows over time

### Historical Theology Flow:
1. User searches for Church Father commentary
2. The agent queries `historical_texts`
3. It returns full-text search results over the 10,440 stored rows

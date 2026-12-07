# Implementation Plan for Placeholder Features

> **Status (2026-12-07):** the plan written on 2025-11-07. Items 3, 4, 5 and 7
> were built; item 6 is still the placeholder it was; the three migrations this
> plan awaited all exist and are applied (measured 2026-12-07 through the
> PostgREST schema: `import_biblical_texts`, `refresh_lightning_search`,
> `get_verse` and `explore_theme` are callable). Each section now carries its
> measured state. Evidence:
> [`docs/audits/2026-12-07-status-document-audit.md`](audits/2026-12-07-status-document-audit.md).

## ✅ Completed

1. **Mistral Embeddings** - Implemented in `app/api/generate-embedding/route.ts`
   (calls `mistral-embed`; returns a labelled mock vector only as a disclosed
   fallback when no key is configured).
2. **Transliteration** - Implemented in `app/api/translation/ai/route.ts` using:
   - `greek-transliteration`
   - `hebrew-transliteration`
   - `transliteration` (general fallback)

## ✅ Built since this plan was written

### 3. Cross-References Database Storage — built, then the write was withdrawn
**Status**: `cross_references` exists and holds 341,057 rows (2026-12-07).
**Files**:
- `supabase/migrations/20250107000000_cross_references.sql` — exists
- `lib/services/bible-data-service.ts` — implemented

**Corrected 2026-12-06**: the plan's four steps were implemented, then step 3
("save all fetched cross-references") was deliberately removed. A read never
writes generated rows; `persistGeneratedCrossReferences` is the only path and it
is behind `POST /api/admin/cross-references/regenerate`.

### 4. Historical Theology Database — built and populated
**Status**: `historical_texts` holds 10,440 rows (2026-12-07).
**Files**:
- `supabase/migrations/20250107000001_historical_theology_texts.sql` — exists
- `lib/agents/historical-agent.ts` — queries the table
- `scripts/import-ccel-texts.ts` — the importer this plan asked for, now present

### 5. Thematic Connections (Systematic Agent) — built
**Status**: `thematic_connections` exists; the agent queries it and upserts new
connections. It held 0 rows on 2026-12-07 because no run has stored one yet.
**Files**:
- `supabase/migrations/20250107000002_thematic_connections.sql` — exists
- `lib/agents/systematic-agent.ts` — implemented

### 6. Word-Based Cross-References — still a placeholder
**Status**: `findWordBasedCrossReferences` returns an empty array; the query was
never written. The corpus now carries the required occurrences — 142,096 Greek
and 305,507 Hebrew (2026-12-07) — so the blocker is code, not data.

### 7. ElevenLabs Voice Integration — built
**Status**: `lib/services/elevenlabs-service.ts` and
`app/api/voice/generate/route.ts` exist, with a 4,500-character request cap and
an `audio_cache` table. It needs `ELEVENLABS_API_KEY`; no user-facing voice
toggle is part of this document's scope.

## 📋 Database Schema Summary

### Tables Created:
1. **cross_references** - Stores verse-to-verse connections (341,057 rows)
2. **historical_texts** - Stores historical theology, one row per readable unit (10,440 rows)
3. **thematic_connections** - Stores AI-generated thematic links (0 rows to date)

All three tables exist in the live project and are queried by the code above.
The "RLS policies (public read, authenticated write)" line described the 2025
migrations; since `20261124120000_privilege_hardening.sql` new grants are made
explicitly per migration (`docs/guides/MIGRATION_TEMPLATE.md`).

## 🔄 Implementation Order (as it landed)

1. ✅ Create database migrations (DONE)
2. ✅ Update BibleDataService to read cross-refs (the write was later withdrawn)
3. ✅ Update systematic agent to save thematic connections
4. ✅ Create CCEL import script
5. ✅ Update historical agent to query the database
6. ✅ ElevenLabs integration
7. ⏳ Word-based cross-refs (still a placeholder)

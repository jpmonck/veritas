# Phase 1 Data Setup Guide

> **Status (2026-12-07):** a runbook written for the first import on 2025-11-07,
> re-measured on 2026-12-07. Two things are no longer true and are corrected
> inline: the `data/phase1/*.json` files were **removed in `7ef6949`** (2025-11-15)
> "Remove raw datasets and document rehydration", so `npm run import:phase1`
> cannot run from a clean checkout; and `get_recommended_content` was
> intentionally dropped on 2026-11-25. The live tables now hold far more than
> this guide's Phase 1 counts. Evidence:
> [`docs/audits/2026-12-07-status-document-audit.md`](audits/2026-12-07-status-document-audit.md).

## Overview

This guide walks through importing the Phase 1 MVP data into the Supabase
database. Phase 1 originally included:

- ✅ 30 key biblical verses covering major theological themes
- ✅ Top 8 Greek words
- ✅ Greek word occurrences for key verses
- ✅ Performance optimizations (lightning search, user learning)

**Measured 2026-12-07**, the live tables hold `biblical_texts` 118 rows,
`greek_words` 5,599, `greek_occurrences` 142,096, `hebrew_words` 8,723 and
`hebrew_occurrences` 305,507. The Phase 1 figures are the seed set, not the
current census.

## Prerequisites

1. Supabase project set up
2. All migrations applied (notably `20250104000000_performance_optimizations_and_imports.sql`). The former `20250103000000_biblical_texts_and_thematic_engine.sql` was a one-line psql error dump with no SQL and was removed on 2026-11-14; the thematic-engine objects it was named for are created by the other migrations and exist in the live project.
3. Environment variables configured:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`

## Quick Start

### 1. Apply Migrations

```bash
npx supabase db push
```

This created:
- Tables (`biblical_texts`, `greek_words`, `hebrew_words`, …)
- Import functions
- `lightning_search` and `enhanced_biblical_texts` (both exist, 118 rows each)
- Performance indexes
- Content templates

> `db push` against the live project is not 1:1 with the ledger; read the
> "Ledger parity" section of `AGENTS.md` before running it.

### 2. Import Phase 1 Data — **not runnable from this tree**

```bash
npm run import:phase1
```

`scripts/import-phase1-data.ts` reads five files under `data/phase1/`, and those
files were removed in `7ef6949`. The data is already in the database. The
historian's copy is in git history:

```bash
git show fb02517:data/phase1/biblical-texts.json | head
```

`scripts/restore-hebrew-annotation.ts` reads `hebrew-occurrences.json` from git
for exactly this reason and documents the removal.

The original steps were:
1. Import 30 biblical verses
2. Import 8 Greek words
3. Import Greek word occurrences
4. Enhance verses with thematic tags
5. Refresh lightning search

### 3. Verify Import

Run these queries in the Supabase SQL editor:

```sql
-- Check biblical texts
SELECT COUNT(*) FROM biblical_texts;
-- Measured 2026-12-07: 118

-- Check Greek words
SELECT COUNT(*) FROM greek_words;
-- Measured 2026-12-07: 5599

-- Check Greek occurrences
SELECT COUNT(*) FROM greek_occurrences;
-- Measured 2026-12-07: 142096

-- Test lightning search
SELECT * FROM get_verse('John', 1, 1);
-- Returns John 1:1

-- Test thematic exploration
SELECT * FROM explore_theme('grace');
-- Returns verses with grace themes
```

## Manual Import (Alternative)

The manual path below was written for the removed JSON files. It is kept as the
record of how the seed was shaped; it is not runnable without a copy of the
files from `fb02517`.

### 1. Import Biblical Texts

```sql
SELECT import_biblical_texts('[
  {"passage": "Genesis 1:1", "book": "Genesis", "chapter": 1, "verse": 1, "testament": "OT", "text_content": "In the beginning, God created the heavens and the earth.", "translation": "ESV"},
  -- ... the rest of the biblical-texts.json array
]'::jsonb);
```

### 2. Import Greek Words

```sql
SELECT import_greek_words('[
  {"strongs_number": "G3056", "lemma": "λόγος", ...},
  -- ... the rest of the greek-words.json array
]'::jsonb);
```

### 3. Import Greek Occurrences

```sql
SELECT import_greek_occurrences('[
  {"strongs_number": "G3056", "passage": "John 1:1", ...},
  -- ... the rest of the greek-occurrences.json array
]'::jsonb);
```

### 4. Enhance Texts

```sql
SELECT enhance_biblical_texts();
```

### 5. Refresh Lightning Search

```sql
SELECT refresh_lightning_search();
```

## Testing the System

### Test Verse Lookup

```sql
-- Fast verse lookup
SELECT * FROM get_verse('John', 1, 1, 'ESV');

-- Get multiple translations
SELECT * FROM lightning_search
WHERE book_name = 'John' AND chapter = 1 AND verse = 1;
```

### Test Thematic Search

```sql
-- Explore a theme
SELECT * FROM explore_theme('grace', 10);

-- Semantic search
SELECT * FROM semantic_bible_search('grace and salvation', 'thematic', 10);
```

### Test Cross-References

```sql
-- Find similar passages
SELECT * FROM cross_reference_semantic_search('John 3:16');
```

### Test User Recommendations — **removed**

```sql
-- No longer valid: get_recommended_content was dropped on 2026-11-25 by
-- 20261125130000_retire_get_recommended_content.sql.
-- SELECT * FROM get_recommended_content('USER_ID_HERE'::uuid, 5);
```

## What's Next?

1. **Expand Biblical Texts**: the corpus now has 31,290 cached translation rows
2. **Add More Greek Words**: 5,599 are stored
3. **Add Hebrew Data**: 8,723 words and 305,507 occurrences are stored
4. **Build UI Features**: the reader and lexicon surfaces already use them

## Troubleshooting

### Import Functions Not Found

Measured 2026-12-07 through the PostgREST schema: `import_biblical_texts`,
`import_greek_words`, `import_greek_occurrences`, `import_hebrew_words`,
`import_hebrew_occurrences`, `refresh_lightning_search`, `enhance_biblical_texts`,
`get_verse`, `explore_theme`, `semantic_bible_search` and
`cross_reference_semantic_search` are callable.
`import_aramaic_words` and `import_aramaic_occurrences` are **not** exposed, and
`get_recommended_content` was dropped. The list this guide used to print included
all three.

### Lightning Search Empty

`lightning_search` holds 118 rows (2026-12-07). Refresh it:

```sql
SELECT refresh_lightning_search();
```

### No Thematic Tags

Run the enhancement function:

```sql
SELECT enhance_biblical_texts();
```

### Performance Issues

```sql
\di+ lightning_search
ANALYZE biblical_texts;
ANALYZE enhanced_biblical_texts;
ANALYZE lightning_search;
```

## File Structure — removed

The original tree listed `data/phase1/*.json` and
`scripts/import-phase1-data.ts`. The script exists; **the five JSON files do
not**. They were deleted in `7ef6949` and survive in git history
(`git show fb02517:data/phase1/...`).

## Data Expansion Path

1. **Phase 1** (2025-11-07 seed): 30 verses + 8 Greek words
2. **Phase 2**: 500 verses + 500 Greek words
3. **Phase 3**: Full Bible + top Greek words
4. **Measured 2026-12-07**: 118 `biblical_texts` rows, 5,599 Greek words,
   142,096 Greek occurrences, 8,723 Hebrew words, 305,507 Hebrew occurrences,
   31,290 cached translation rows

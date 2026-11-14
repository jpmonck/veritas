# Phase 1 Data Setup Guide

## Overview

This guide walks you through importing the Phase 1 MVP data into your Supabase database. Phase 1 includes:

- ✅ 30 key biblical verses covering major theological themes
- ✅ Top 8 Greek words (covering essential theological concepts)
- ✅ Greek word occurrences for key verses
- ✅ Performance optimizations (lightning search, user learning, etc.)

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

This creates:
- All tables (biblical_texts, greek_words, etc.)
- Import functions
- Lightning search materialized view
- Performance indexes
- Content templates

### 2. Import Phase 1 Data

```bash
npm run import:phase1
```

This will:
1. Import 30 biblical verses
2. Import 8 Greek words
3. Import Greek word occurrences
4. Enhance verses with thematic tags
5. Refresh lightning search

### 3. Verify Import

Run these queries in Supabase SQL editor:

```sql
-- Check biblical texts
SELECT COUNT(*) FROM biblical_texts;
-- Should return: 30

-- Check Greek words
SELECT COUNT(*) FROM greek_words;
-- Should return: 8

-- Check Greek occurrences
SELECT COUNT(*) FROM greek_occurrences;
-- Should return: 4

-- Test lightning search
SELECT * FROM get_verse('John', 1, 1);
-- Should return John 1:1 with themes

-- Test thematic exploration
SELECT * FROM explore_theme('grace');
-- Should return verses with grace themes
```

## Manual Import (Alternative)

If you prefer to import manually via Supabase dashboard:

### 1. Import Biblical Texts

In Supabase SQL Editor:

```sql
SELECT import_biblical_texts('[
  {"passage": "Genesis 1:1", "book": "Genesis", "chapter": 1, "verse": 1, "testament": "OT", "text_content": "In the beginning, God created the heavens and the earth.", "translation": "ESV"},
  -- ... paste rest of biblical-texts.json array
]'::jsonb);
```

### 2. Import Greek Words

```sql
SELECT import_greek_words('[
  {"strongs_number": "G3056", "lemma": "λόγος", ...},
  -- ... paste rest of greek-words.json array
]'::jsonb);
```

### 3. Import Greek Occurrences

```sql
SELECT import_greek_occurrences('[
  {"strongs_number": "G3056", "passage": "John 1:1", ...},
  -- ... paste rest of greek-occurrences.json array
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

### Test User Recommendations (requires auth)

```sql
-- Get recommendations for user (replace with actual user_id)
SELECT * FROM get_recommended_content('USER_ID_HERE'::uuid, 5);
```

## What's Next?

After Phase 1 is working:

1. **Expand Biblical Texts**: Use `npm run populate:bible` to fetch all 31,173 verses
2. **Add More Greek Words**: Expand from 8 to 500+ most common words
3. **Add Hebrew Data**: Import Hebrew words and occurrences
4. **Build UI Features**: Use the fast functions in your React components

## Troubleshooting

### Import Functions Not Found

Make sure migrations are applied:
```bash
npx supabase db push
```

### Lightning Search Empty

Refresh the materialized view:
```bash
npm run refresh:lightning
```

Or in SQL:
```sql
SELECT refresh_lightning_search();
```

### No Thematic Tags

Run the enhancement function:
```sql
SELECT enhance_biblical_texts();
```

### Performance Issues

Check indexes exist:
```sql
\di+ lightning_search
```

Analyze tables:
```sql
ANALYZE biblical_texts;
ANALYZE enhanced_biblical_texts;
ANALYZE lightning_search;
```

## File Structure

```
data/
└── phase1/
    ├── biblical-texts.json      (30 verses)
    ├── greek-words.json          (8 words)
    └── greek-occurrences.json   (4 occurrences)

scripts/
└── import-phase1-data.ts        (Import script)
```

## Data Expansion Path

1. **Phase 1** (Current): 30 verses + 8 Greek words ✅
2. **Phase 2**: 500 verses + 500 Greek words + occurrences
3. **Phase 3**: Full Bible (31K verses) + Top 500 Greek words + occurrences
4. **Phase 4**: Complete coverage (all words, all verses)

The infrastructure scales beautifully - just add more data!


# Biblical Texts & Thematic Semantic Engine Setup

## Overview

This migration creates a **pure Supabase semantic search system** that doesn't require embeddings or external APIs. It uses pre-computed thematic tags, linguistic features, and theological concepts to provide fast, accurate semantic search.

## Migration Files

1. `20250103000000_biblical_texts_and_thematic_engine.sql` — **removed 2026-11-14.** The committed file was a single line of psql ERROR output, not SQL, so it could never be applied. The tables and functions below exist in the live project and are created by the other core migrations; do not recreate this filename.

## What's Created

### Tables

1. **`biblical_texts`** - Base table for Bible verses
2. **`thematic_dictionary`** - Theological terms with synonyms and categories
3. **`enhanced_biblical_texts`** - Verses with pre-computed thematic analysis
4. **`thematic_relationships`** - Relationships between theological concepts

### SQL Functions

1. **`semantic_bible_search(query, mode, max_results)`** - Main semantic search
2. **`cross_reference_semantic_search(passage)`** - Find similar passages
3. **`contextual_bible_search(theme, filters)`** - Context-aware search
4. **`enhance_biblical_texts()`** - Auto-tag verses with themes
5. **`populate_thematic_dictionary()`** - Initialize theological terms
6. **`populate_thematic_relationships()`** - Create theme relationships

## Setup Steps

### 1. Apply Migration

```bash
# Using Supabase CLI
npx supabase db push

# Or apply manually in Supabase dashboard SQL editor
```

### 2. Populate Thematic Dictionary

The migration automatically runs:
- `populate_thematic_dictionary()` - Populates 20+ key theological terms
- `populate_thematic_relationships()` - Creates theme relationships

### 3. Populate Biblical Texts

```bash
# Populate entire Bible from Bible API
npm run populate:bible

# Or populate specific translation
npm run populate:bible esv

# Or start from a specific book
npm run populate:bible esv Matthew
```

This will:
- Fetch all verses from `bible-api.com`
- Insert into `biblical_texts` table
- Automatically run `enhance_biblical_texts()` to add thematic tags

### 4. Enhance Texts (if needed)

If you've manually added verses, enhance them:

```bash
npm run enhance:texts
```

Or in SQL:
```sql
SELECT enhance_biblical_texts();
```

## Usage Examples

### From SQL

```sql
-- Simple semantic search
SELECT * FROM semantic_bible_search('grace and forgiveness');

-- Contextual search (Old Testament, Genesis)
SELECT * FROM contextual_bible_search(
  'covenant', 
  '{"testament": "OT", "book": "Genesis"}'::jsonb
);

-- Find similar passages
SELECT * FROM cross_reference_semantic_search('John 3:16');
```

### From TypeScript

The `semantic-bible-search.ts` service automatically uses these functions:

```typescript
import { semanticBibleSearch } from '@/lib/services/semantic-bible-search';

const results = await semanticBibleSearch.semanticSearch({
  query: 'divine love and grace',
  searchType: 'thematic',
  maxResults: 10
});
```

## How It Works

### Semantic Search Algorithm

1. **Query Processing**: Extracts keywords from search query
2. **Theme Mapping**: Maps keywords to theological themes using `thematic_dictionary`
3. **Multi-Factor Scoring**:
   - Thematic tag matches: 10 points each
   - Linguistic feature matches: 5 points each
   - Theological concept matches: 8 points each
   - Text content matches: 2 points each
   - Semantic weight bonus: 0.5x weight
4. **Ranking**: Orders by relevance score

### Thematic Tagging

Verses are automatically tagged based on:
- Direct term matches in text
- Synonym matches (from `thematic_dictionary`)
- Linguistic patterns (grace-language, covenant-language, etc.)
- Theological categories (soteriology, christology, etc.)

### Semantic Weight

Verses with more theologically important themes get higher weights, boosting them in search results.

## Performance Optimization

### Indexes Created

- GIN indexes on all array columns (thematic_tags, linguistic_features, etc.)
- B-tree indexes on passage, book/chapter/verse, semantic_weight
- Materialized view for popular searches

### Refresh Popular Searches

```sql
SELECT refresh_popular_searches();
```

## Advantages

✅ **Zero external dependencies** - No embedding APIs needed  
✅ **Instant results** - No API latency  
✅ **Completely free** - No embedding costs  
✅ **Transparent** - You control the semantic logic  
✅ **Fast** - Indexed and optimized  
✅ **Reliable** - Works offline  

## Customization

### Add More Themes

```sql
INSERT INTO thematic_dictionary (term, category, synonyms, theological_importance) 
VALUES ('sanctification', 'soteriology', 
  ARRAY['holiness', 'consecration', 'setting apart'], 8);
```

### Adjust Scoring

Edit the `semantic_bible_search` function to change point values for different match types.

### Add Relationships

```sql
INSERT INTO thematic_relationships (theme_a, theme_b, relationship_strength, relationship_type)
VALUES ('grace', 'sanctification', 8, 'developmental');
```

## Troubleshooting

### No Results

1. Ensure `biblical_texts` is populated: `SELECT COUNT(*) FROM biblical_texts;`
2. Run enhancement: `SELECT enhance_biblical_texts();`
3. Check thematic dictionary: `SELECT * FROM thematic_dictionary LIMIT 5;`

### Slow Queries

1. Check indexes exist: `\d enhanced_biblical_texts`
2. Refresh materialized view: `SELECT refresh_popular_searches();`
3. Analyze tables: `ANALYZE enhanced_biblical_texts;`

### Missing Themes

Add them to `thematic_dictionary` and re-run `enhance_biblical_texts()`.

## Next Steps

After setup, the semantic search will automatically work in:
- Semantic Search page (`/search/semantic`)
- Universal Search page (`/search/cosmic`)
- Main search interface (when configured)

The system gracefully falls back to embedding-based search if the pure Supabase functions aren't available yet.


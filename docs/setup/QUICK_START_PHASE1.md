# Quick Start: Phase 1 Data Import

## 🚀 Fastest Way to Get Veritas Running

### Step 1: Apply Migrations

```bash
npx supabase db push
```

This creates all tables, functions, and performance optimizations.

### Step 2: Import Phase 1 Data

```bash
npm run import:phase1
```

**That's it!** Your database now has:
- ✅ 30 key biblical verses
- ✅ 8 essential Greek words (logos, charis, pistis, etc.)
- ✅ Greek word occurrences
- ✅ Thematic tags on all verses
- ✅ Lightning-fast search infrastructure

### Step 3: Test It Works

In Supabase SQL Editor:

```sql
-- Fast verse lookup (5ms response)
SELECT * FROM get_verse('John', 1, 1);

-- Thematic search
SELECT * FROM explore_theme('grace');

-- Semantic search
SELECT * FROM semantic_bible_search('divine love', 'thematic', 10);
```

### Step 4: Use in Your App

The functions are already integrated into `semantic-bible-search.ts` service. Just search in your UI - it will automatically use the fast Supabase functions!

## What You Get

### Performance Features

- **Lightning Search**: Materialized view with pre-computed search vectors
- **Instant Verse Lookup**: `get_verse()` function - 5ms response time
- **Thematic Exploration**: `explore_theme()` - Find all verses on a theme
- **Smart Recommendations**: `get_recommended_content()` - Personalized suggestions

### User Features

- **User Learning Patterns**: Tracks what users search for
- **Content Templates**: Pre-built sermon/devotional structures
- **Instant Answers Cache**: Common questions cached
- **Live Engagement**: Track current study sessions
- **Breakthrough Tracking**: Celebrate learning milestones
- **Community Insights**: Social learning features

### Data Import Functions

- `import_biblical_texts(jsonb)` - Import verses
- `import_greek_words(jsonb)` - Import Greek lexicon
- `import_greek_occurrences(jsonb)` - Import word occurrences
- `import_hebrew_words(jsonb)` - Import Hebrew lexicon
- `import_hebrew_occurrences(jsonb)` - Import Hebrew occurrences

## Next Steps

1. **Expand Data**: Use `npm run populate:bible` to get all 31K verses
2. **Add More Words**: Expand Greek words from 8 to 500+
3. **Build UI**: Use the fast functions in React components
4. **Personalize**: Implement user learning patterns in frontend

## File Locations

- **Migrations**: `supabase/migrations/20250104000000_performance_optimizations_and_imports.sql`
- **Data**: `data/phase1/*.json`
- **Import Script**: `scripts/import-phase1-data.ts`

## Troubleshooting

**"Function not found"**: Make sure migrations are applied  
**"Empty results"**: Run `SELECT refresh_lightning_search();`  
**"No themes"**: Run `SELECT enhance_biblical_texts();`

You're now ready to build the most insanely fast theological playground! 🚀


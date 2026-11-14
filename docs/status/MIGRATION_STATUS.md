# Migration Status & Import Instructions

## Current Issue
The `import_biblical_texts` function (and other import functions) are defined in migrations but haven't been applied to your Supabase database yet.

## Step 1: Apply Migrations

You need to apply the migrations to your Supabase database. There are two ways:

### Option A: Supabase CLI (Recommended)
```bash
# Make sure you're linked to your Supabase project
npx supabase link --project-ref YOUR_PROJECT_REF

# Apply all migrations
npx supabase db push
```

### Option B: Supabase Dashboard
1. Go to your Supabase Dashboard
2. Navigate to SQL Editor
3. Copy and paste the contents of each migration file in order:
   - `20250101000000_semantic_bible_search.sql`
   - `20250102000000_cosmic_text_repository.sql`
   - ~~`20250103000000_biblical_texts_and_thematic_engine.sql`~~ (removed 2026-11-14: the file was a one-line psql error dump, not SQL)
   - `20250104000000_performance_optimizations_and_imports.sql` ⭐ (This one has the import functions)

## Step 2: Verify Functions Exist

After applying migrations, verify in Supabase SQL Editor:

```sql
-- Check if functions exist
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_schema = 'public' 
  AND routine_name LIKE 'import_%';
```

You should see:
- `import_biblical_texts`
- `import_greek_words`
- `import_greek_occurrences`
- `import_hebrew_words`
- `import_hebrew_occurrences`
- `import_aramaic_words`
- `import_aramaic_occurrences`

## Step 3: Run Import

Once migrations are applied, run:

```bash
npm run import:phase1
```

## Migration Files (in order)
1. `20250101000000_semantic_bible_search.sql` - Core semantic search tables
2. `20250102000000_cosmic_text_repository.sql` - Universal text repository
3. `20250103000000_biblical_texts_and_thematic_engine.sql` - Biblical texts & thematic engine (**removed 2026-11-14**: the committed file was a one-line psql error dump; its objects are created by the other migrations)
4. `20250104000000_performance_optimizations_and_imports.sql` - Performance & import functions ⭐

## Quick Check
To see if your migrations are applied, test this in Supabase SQL Editor:

```sql
-- This should return the function signature
SELECT pg_get_functiondef(oid) 
FROM pg_proc 
WHERE proname = 'import_biblical_texts';
```

If it returns nothing, the migrations haven't been applied yet.


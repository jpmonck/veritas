# Migration Status & Import Instructions

> **Status (2026-12-07):** an instruction sheet from 2025-11-07. Its premise —
> that the import functions had not been applied — is false today: measured
> through the PostgREST schema, `import_biblical_texts`,
> `import_greek_words`, `import_greek_occurrences`, `import_hebrew_words`,
> `import_hebrew_occurrences`, `refresh_lightning_search` and
> `enhance_biblical_texts` are all callable, and the tables they fill hold data.
> It also listed two Aramaic import functions that have **never** existed.
> Evidence:
> [`docs/audits/2026-12-07-status-document-audit.md`](../audits/2026-12-07-status-document-audit.md).

## Original issue (resolved)

The note said the `import_biblical_texts` functions were defined in migrations
but had not been applied. They are applied; `biblical_texts` holds 118 rows
(2026-12-07), and the occurrence tables hold 142,096 Greek and 305,507 Hebrew
rows.

## Step 1: Apply Migrations

Two ways were offered:

### Option A: Supabase CLI
```bash
# Make sure you're linked to your Supabase project
npx supabase link --project-ref YOUR_PROJECT_REF

# Apply all migrations
npx supabase db push
```

> Do not run this blindly: the directory is not 1:1 with the migration ledger.
> Read "Ledger parity" in `AGENTS.md`. Some files were applied out of band, and
> one was a psql error dump.

### Option B: Supabase Dashboard
1. Go to the Supabase Dashboard
2. Navigate to the SQL Editor
3. Copy and paste each migration file in order:
   - `20250101000000_semantic_bible_search.sql`
   - `20250102000000_cosmic_text_repository.sql`
   - ~~`20250103000000_biblical_texts_and_thematic_engine.sql`~~ (removed 2026-11-14: the file was a one-line psql error dump, not SQL)
   - `20250104000000_performance_optimizations_and_imports.sql` ⭐ (This one has the import functions)

## Step 2: Verify Functions Exist

```sql
-- Check if functions exist
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name LIKE 'import_%';
```

**Measured 2026-12-07**, the applied set is:
- `import_biblical_texts`
- `import_greek_words`
- `import_greek_occurrences`
- `import_hebrew_words`
- `import_hebrew_occurrences`

The original list also promised:
- `import_aramaic_words` — **does not exist**
- `import_aramaic_occurrences` — **does not exist**

Aramaic data is present — `aramaic_words` 641 rows and `aramaic_occurrences`
4,305 (2026-12-07) — but it is not loaded through an `import_aramaic_*` RPC, so
this guide should not have listed one.

## Step 3: Run Import

```bash
npm run import:phase1
```

**Corrected 2026-12-07**: this command reads `data/phase1/*.json`, which were
removed in `7ef6949`; it cannot run from a clean checkout. The data is already
imported. See `docs/PHASE1_DATA_SETUP.md`.

## Migration Files (in order)
1. `20250101000000_semantic_bible_search.sql` - Core semantic search tables
2. `20250102000000_cosmic_text_repository.sql` - Universal text repository (tables and functions exist; all five tables hold 0 rows)
3. `20250103000000_biblical_texts_and_thematic_engine.sql` - Biblical texts & thematic engine (**removed 2026-11-14**: the committed file was a one-line psql error dump; its objects are created by the other migrations)
4. `20250104000000_performance_optimizations_and_imports.sql` - Performance & import functions ⭐

## Quick Check

```sql
-- This should return the function signature
SELECT pg_get_functiondef(oid)
FROM pg_proc
WHERE proname = 'import_biblical_texts';
```

If it returns nothing, the function is genuinely absent. It returns a definition
on the live project (2026-12-07).

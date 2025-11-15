# 🚀 Quick Start: Automated Hebrew Lexicon Population

## TL;DR - Run This Command

```bash
npm run populate:hebrew-lexicon -- --source=openscriptures
```

That's it! This will automatically fetch and populate ~8,674 Hebrew words into your database.

## What This Does

1. ✅ Fetches complete Hebrew lexicon from Open Scriptures (GitHub)
2. ✅ Parses and transforms the data to match your database schema
3. ✅ Inserts all words in efficient batches
4. ✅ Shows real-time progress
5. ✅ Handles errors gracefully with fallback URLs

## Alternative: Use Local File

If you already have a Hebrew lexicon file:

```bash
# JSON file
npm run populate:hebrew-lexicon -- --source=json --file=./path/to/lexicon.json

# CSV file
npm run populate:hebrew-lexicon -- --source=csv --file=./path/to/lexicon.csv
```

## Download Data First (Optional)

If you want to download data files locally before importing:

```bash
npm run download:hebrew-data
```

This downloads data to `./data/hebrew-lexicon/` which you can then import.

## Expected Output

```
🎉 AUTOMATED HEBREW LEXICON POPULATION
═══════════════════════════════════════════════════

📊 Checking current database state...

📚 Current Hebrew words in database: 0 / ~8,674
   Progress: 0.0%

📥 Fetching Open Scriptures Hebrew Lexicon from GitHub...
   Trying: https://raw.githubusercontent.com/...
✅ Fetched 8674 words from Open Scriptures

🚀 Starting population of 8674 Hebrew words...

📊 Valid words: 8674 / 8674
✅ Batch 1: 100 imported, 0 updated (1.2% - 100/8674)
✅ Batch 2: 100 imported, 0 updated (2.3% - 200/8674)
...
✅ Batch 87: 74 imported, 0 updated (100.0% - 8674/8674)

═══════════════════════════════════════════════════
🎉 HEBREW LEXICON POPULATION COMPLETE!

✅ Successfully imported: 8674
❌ Errors: 0
📊 Total processed: 8674

📚 Current Hebrew words in database: 8674 / ~8,674
   Progress: 100.0%
```

## Troubleshooting

**Error: Missing Supabase credentials**
- Check your `.env.local` file has `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`

**Error: Could not fetch from any source**
- Check your internet connection
- Try downloading data first: `npm run download:hebrew-data`
- Use local file: `--source=json --file=./data/hebrew-lexicon/lexicon.json`

## Full Documentation

See `scripts/README-hebrew-lexicon.md` for complete documentation.

---

**That's it! Your Hebrew lexicon is now populated! 🎉**


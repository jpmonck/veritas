# 🎉 Automated Hebrew Lexicon Population

This guide explains how to automatically populate the complete Hebrew lexicon (~8,674 words) using TypeScript scripts. **No manual data entry required!**

## 🚀 Quick Start

### Option 1: Fetch from Open Scriptures (Recommended)

```bash
npm run populate:hebrew-lexicon -- --source=openscriptures
```

This will automatically:
1. Fetch the complete Hebrew lexicon from Open Scriptures GitHub repository
2. Parse and transform the data
3. Insert all ~8,674 words into your Supabase database

### Option 2: Use Local JSON File

```bash
# First, download the data
npm run download:hebrew-data

# Then populate from the downloaded file
npm run populate:hebrew-lexicon -- --source=json --file=./data/hebrew-lexicon/openscriptures-strongs-hebrew.json
```

### Option 3: Use Local CSV File

```bash
npm run populate:hebrew-lexicon -- --source=csv --file=./path/to/hebrew-lexicon.csv
```

## 📋 Available Data Sources

The script supports multiple data sources:

### 1. **Open Scriptures Hebrew Lexicon** (Default)
- **Source**: GitHub repository
- **Format**: JSON
- **Words**: ~8,674
- **Features**: Strong's numbers, lemmas, transliterations, definitions
- **Usage**: `--source=openscriptures`

### 2. **Strong's Hebrew Dictionary**
- **Source**: Alternative GitHub repositories
- **Format**: JSON/Text
- **Words**: ~8,674
- **Usage**: `--source=strongs`

### 3. **Local JSON File**
- **Format**: JSON array or object
- **Usage**: `--source=json --file=./path/to/file.json`

### 4. **Local CSV File**
- **Format**: Comma-separated values
- **Usage**: `--source=csv --file=./path/to/file.csv`

## 📊 Data Format

The script expects (and automatically transforms) data with these fields:

```typescript
{
  strongs_number: string;      // Required: "H1234" or "1234"
  lemma: string;               // Required: Hebrew word "בָּרָא"
  transliteration?: string;    // Optional: "bara"
  phonetic?: string;           // Optional: "bah-RAH"
  definition: string;          // Required: "to create"
  part_of_speech?: string;     // Optional: "verb", "noun", etc.
  gender?: string;             // Optional: "masculine", "feminine"
  grammatical_number?: string; // Optional: "singular", "plural"
  state?: string;              // Optional: "absolute", "construct"
  stem?: string;               // Optional: "qal", "piel", etc.
  conjugation?: string;        // Optional: "perfect", "imperfect", etc.
  semantic_domain?: string[];  // Optional: ["theology", "covenant"]
  frequency?: number;          // Optional: How often word appears
  cognates?: string[];         // Optional: Related words
}
```

## 🔧 Advanced Usage

### Save Fetched Data Locally

```bash
npm run populate:hebrew-lexicon -- --source=openscriptures --save=./data/hebrew-lexicon/backup.json
```

This will:
1. Fetch the data
2. Save it to the specified file
3. Populate the database

### Check Current Progress

The script automatically shows:
- Current number of words in database
- Progress percentage
- Success/error counts

### Batch Processing

The script automatically processes words in batches of 100 for optimal performance and includes progress indicators.

## 📥 Data Sources

### Free Hebrew Lexicon Downloads

You can manually download data from:

1. **Open Scriptures Hebrew Lexicon**
   - URL: https://github.com/openscriptures/HebrewLexicon
   - Format: Text/JSON
   - Complete: 8,674 words

2. **Strong's Hebrew Dictionary**
   - Available from multiple sources
   - Format: JSON/CSV
   - Complete: 8,674 entries

3. **BDB (Brown-Driver-Briggs)**
   - Comprehensive lexical database
   - May require parsing

4. **STEP Bible Lexical Database**
   - Academic-grade data
   - May have usage restrictions

## 🛠️ Troubleshooting

### Error: "Missing Supabase credentials"
- Ensure `.env.local` has `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`

### Error: "Could not fetch from any source"
- Check your internet connection
- Try downloading data manually first: `npm run download:hebrew-data`
- Use local file instead: `--source=json --file=./path/to/file.json`

### Error: "No valid words to insert"
- Check that your data file has the required fields: `strongs_number`, `lemma`, `definition`
- Verify the data format matches expected structure

### Slow Performance
- The script includes delays to avoid overwhelming the database
- Processing ~8,674 words typically takes 5-10 minutes
- You can monitor progress in real-time

## 📈 Expected Results

After running the script, you should have:
- **~8,674 Hebrew words** in the `hebrew_words` table
- All Strong's numbers (H1 - H8674)
- Lemmas, definitions, and morphological data
- Semantic domains and frequency information (where available)

## 🔄 Updating Existing Data

The script uses `upsert` operations, so:
- New words are inserted
- Existing words (by Strong's number) are updated
- Safe to run multiple times

## 📝 Example Output

```
🎉 AUTOMATED HEBREW LEXICON POPULATION
═══════════════════════════════════════════════════

📊 Checking current database state...

📚 Current Hebrew words in database: 0 / ~8,674
   Progress: 0.0%

📥 Fetching Open Scriptures Hebrew Lexicon from GitHub...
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

## 🎯 Next Steps

After populating the lexicon:

1. **Populate Hebrew Occurrences**: Use `scripts/populate-greek-occurrences.ts` as a template
2. **Generate Embeddings**: Run `npm run generate:embeddings` to enable semantic search
3. **Test Lexical Lookups**: Verify word lookups work in your application

## 💡 Tips

- **Backup First**: Consider backing up your database before large imports
- **Test with Small Data**: Try with a small JSON file first to verify the format
- **Monitor Progress**: The script shows real-time progress indicators
- **Check Logs**: Review error messages for any data quality issues

## 🔗 Related Scripts

- `scripts/ingest-hebrew-data.ts` - Manual ingestion (old method)
- `scripts/import-hebrew-phase.ts` - Phased import with progress tracking
- `scripts/populate-greek-occurrences.ts` - Similar script for Greek data

## 📚 References

- [Open Scriptures Hebrew Lexicon](https://github.com/openscriptures/HebrewLexicon)
- [Strong's Hebrew Dictionary](https://en.wikipedia.org/wiki/Strong%27s_Concordance)
- [BDB Lexicon](https://en.wikipedia.org/wiki/Brown%E2%80%93Driver%E2%80%93Briggs)

---

**Happy Lexicon Population! 🎉**


# 🚀 Systematic Import Guide

This guide shows you smart strategies to systematically import Hebrew/Greek data.

## Key Features

✅ **Multiple Source Strategies** - File, API, or Database  
✅ **Error Recovery** - Checkpoints let you resume failed imports  
✅ **Parallel Processing** - Fast batch imports with concurrency control  
✅ **Progress Tracking** - See exactly what's imported  
✅ **Data Validation** - Auto-filter invalid records  
✅ **Resume Capability** - Pick up where you left off  

## Quick Start

### 1. Import from JSON/CSV File

```bash
# Import Hebrew words dictionary
npm run import:systematic -- \
  --type=hebrew_words \
  --source=file \
  --path=./data/hebrew-words.json

# Import Hebrew occurrences for specific books
npm run import:systematic -- \
  --type=hebrew_occurrences \
  --source=file \
  --path=./data/torah-occurrences.json \
  --books=gen,exo,lev,num,deu
```

### 2. Import from API

```bash
npm run import:systematic -- \
  --type=hebrew_words \
  --source=api \
  --endpoint=https://api.example.com/hebrew-words
```

### 3. Customize Batch Settings

```bash
# Smaller batches, less concurrency (for slower databases)
npm run import:systematic -- \
  --type=hebrew_occurrences \
  --source=file \
  --path=./data.json \
  --batch=100 \
  --concurrency=2
```

## Import Strategies

### Strategy 1: File-Based Import (Recommended)

**Best for**: Large datasets, offline work, reliable sources

**Steps**:
1. Get your data as JSON or CSV
2. Format it according to schema (see data format below)
3. Run import script

**Example**:
```json
// hebrew-words.json
[
  {
    "strongs_number": "H3068",
    "lemma": "יהוה",
    "transliteration": "YHWH",
    "definition": "LORD, proper name of God",
    "part_of_speech": "noun",
    "frequency": 6828
  }
]
```

### Strategy 2: API Scraping with Retry

**Best for**: Public APIs, progressive fetching

**Features**:
- Automatic retry on failure (exponential backoff)
- Handles rate limiting
- Timeout protection

**Example**:
```bash
# Fetches from API with 3 retries
npm run import:systematic -- \
  --type=hebrew_words \
  --source=api \
  --endpoint=https://bible-api.com/hebrew-words \
  --batch=50
```

### Strategy 3: Database Export/Import

**Best for**: Migrating from another system

1. Export from source database
2. Convert to JSON format
3. Import using file strategy

## Error Recovery & Checkpoints

The system automatically saves checkpoints so you can resume:

**If import fails**:
```bash
# Just run the same command again - it resumes automatically
npm run import:systematic -- --type=hebrew_words --source=file --path=./data.json
```

**Checkpoint file**: `./import-checkpoint.json`

**What's saved**:
- Last processed batch index
- Total items processed
- Failed batch numbers (for retry)
- Timestamp

**Manual cleanup**:
```bash
rm import-checkpoint.json  # Start fresh
```

## Data Format Requirements

### Hebrew Words Format

```typescript
{
  strongs_number: "H3068",      // Required
  lemma: "יהוה",                 // Required (Hebrew script)
  transliteration: "YHWH",      // Optional
  definition: "LORD, proper name", // Required
  part_of_speech: "noun",        // Optional
  gender: "masculine",          // Optional
  stem: "qal",                  // Optional
  frequency: 6828               // Optional
}
```

### Hebrew Occurrences Format

```typescript
{
  strongs_number: "H3068",      // Required (links to words table)
  passage: "Genesis 1:1",       // Required
  book: "gen",                   // Required (abbreviated)
  chapter: 1,                    // Required (number)
  verse: 1,                      // Required (number)
  form: "יהוה",                  // Required (actual Hebrew text)
  position: 0                    // Optional (word order)
}
```

## Advanced Usage

### Filter by Books

```bash
# Only import Torah books
npm run import:systematic -- \
  --type=hebrew_occurrences \
  --source=file \
  --path=./data.json \
  --books=gen,exo,lev,num,deu
```

### Testing Mode

```bash
# Import only first 1000 items to test
npm run import:systematic -- \
  --type=hebrew_words \
  --source=file \
  --path=./data.json \
  --limit=1000
```

### No Resume Mode

```bash
# Start fresh, ignore checkpoint
npm run import:systematic -- \
  --type=hebrew_words \
  --source=file \
  --path=./data.json \
  --no-resume
```

## Monitoring Progress

### Real-time Progress

The script shows live progress:
```
✅ Processed: 45,231/138,000 (32.8%)
```

### Check What's Imported

```bash
npm run check:hebrew-progress
```

### SQL Queries

```sql
-- See import stats
SELECT 
  COUNT(*) as total_words,
  COUNT(DISTINCT strongs_number) as unique_words
FROM hebrew_words;

-- See occurrence stats by book
SELECT 
  book,
  COUNT(*) as occurrences,
  COUNT(DISTINCT passage) as verses
FROM hebrew_occurrences
GROUP BY book
ORDER BY occurrences DESC;
```

## Performance Tips

1. **Batch Size**: 
   - Small (100-200): Slower but safer for huge datasets
   - Medium (500): Good balance (default)
   - Large (1000+): Faster but more memory

2. **Concurrency**:
   - Low (2-3): Safer, less database load
   - Medium (5): Good balance (default)
   - High (10+): Faster but may hit rate limits

3. **File vs API**:
   - File: Faster, more reliable
   - API: Progressive, but slower and depends on API availability

## Troubleshooting

### Import Stuck?
- Check checkpoint file - it shows last processed index
- Database might be locked - check other connections
- Reduce concurrency if hitting rate limits

### Too Many Errors?
- Check data format matches schema
- Validate source data first
- Reduce batch size to isolate problematic records

### Memory Issues?
- Reduce batch size and concurrency
- Process in smaller chunks (use --limit)
- Process books separately (use --books filter)

## Example Workflow

```bash
# Step 1: Import word dictionary (one-time)
npm run import:systematic -- \
  --type=hebrew_words \
  --source=file \
  --path=./hebrew-words-full.json

# Step 2: Import Phase 1 (Torah) occurrences
npm run import:systematic -- \
  --type=hebrew_occurrences \
  --source=file \
  --path=./torah-occurrences.json \
  --books=gen,exo,lev,num,deu

# Step 3: Check progress
npm run check:hebrew-progress

# Step 4: Continue with next phase...
```

## Next Steps

1. **Get your data source** ready (JSON/CSV format)
2. **Test with small dataset** first (--limit=100)
3. **Run full import** with checkpoints enabled
4. **Verify results** using check:hebrew-progress
5. **Start using AIV** - it will work for imported books!

The systematic import system handles all the complexity - you just provide the data! 🎉


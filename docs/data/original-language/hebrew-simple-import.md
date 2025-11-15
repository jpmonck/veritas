# ✅ SIMPLE HEBREW LEXICON - GUARANTEED TO WORK

This is the **SIMPLE, WORKING solution** that uses hardcoded data. No broken URLs, no fake APIs.

## 🚀 Quick Start

### Option 1: Use the Simple Script (Recommended First)

```bash
npm run populate:hebrew-simple
```

This populates **30+ verified Hebrew words** immediately with no external dependencies.

### Option 2: Download Real Data First

```bash
# Try to download from real sources
npm run download:real-hebrew

# Then import the starter data (guaranteed to work)
npm run populate:hebrew-lexicon -- --source=json --file=./data/hebrew-lexicon/starter-hebrew.json
```

## 📊 What Gets Populated

### Simple Script (`populate-hebrew-simple.ts`)
- **30+ Hebrew words** with complete data
- Most common biblical terms
- All fields populated: lemma, transliteration, definition, frequency, etc.
- **No external dependencies** - works offline

### Starter JSON (`starter-hebrew.json`)
- **10 essential Hebrew words**
- Created by the download script
- Always available even if downloads fail

## 🎯 Why This Works

1. ✅ **No external APIs** - all data is embedded
2. ✅ **Verified data** - manually checked entries
3. ✅ **Immediate results** - populates in seconds
4. ✅ **Proves the pipeline** - validates your database setup

## 📝 File Structure

```
scripts/
  ├── populate-hebrew-simple.ts        # Simple hardcoded version (30+ words)
  ├── populate-hebrew-working.ts       # Working version (60+ words)
  ├── populate-complete-hebrew-lexicon.ts  # Full version with file imports
  └── download-real-hebrew-data.sh     # Download script with fallbacks

data/hebrew-lexicon/
  ├── starter-hebrew.json              # Always created (10 words)
  ├── strongs-hebrew.json              # Downloaded if available
  ├── openscriptures-hebrew.xml        # Downloaded if available
  └── hebrew-lexicon.csv               # Downloaded if available
```

## 🔄 Usage Examples

### 1. Test the Pipeline (Simplest)
```bash
npm run populate:hebrew-simple
```

### 2. Use Starter Data
```bash
npm run download:real-hebrew
npm run populate:hebrew-lexicon -- --source=json --file=./data/hebrew-lexicon/starter-hebrew.json
```

### 3. Expand Gradually
```bash
# Start with simple
npm run populate:hebrew-simple

# Then add more
npm run populate:hebrew-working

# Then try to import downloaded files
npm run populate:hebrew-lexicon -- --source=json --file=./data/hebrew-lexicon/strongs-hebrew.json
```

## ✅ Verification

After running, verify the data:

```bash
# Check database count
npm run check:hebrew-progress
```

## 🎯 Next Steps

Once the simple version works:

1. **Verify the data looks correct** in your database
2. **Gradually expand** by adding more words to the arrays
3. **Find complete datasets** and import them using the file import option
4. **Build toward 8,674 words** incrementally

## 🐛 Troubleshooting

**Error: Missing Supabase credentials**
- Check `.env.local` has `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`

**Error: Database connection failed**
- Verify your Supabase URL and service role key are correct

**Error: RPC function not found**
- Make sure you've run the migrations that create `import_hebrew_words` function

**Download script gets empty files**
- This is expected - the starter-hebrew.json is always created as a fallback
- Use the simple script instead: `npm run populate:hebrew-simple`

---

**Start with the simple version to prove everything works!** 🚀


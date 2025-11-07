# John 1 Quick Start Guide

## What You Need

To make AIV work for John 1, you need **verse-level word data** in this format:

### For Each Word in Each Verse:

```json
{
  "strongs_number": "G3056",     // Must match your greek_words table (you have G1-G1000)
  "form": "λόγος",                // The actual Greek word as it appears
  "book": "jhn",                   // Book code (lowercase)
  "chapter": 1,                    // Chapter number
  "verse": 1,                     // Verse number
  "passage": "John 1:1",          // Full reference
  "position": 5                    // Word order in verse (1, 2, 3, etc.)
}
```

## Required Fields

**Must have:**
- `strongs_number` - Must exist in your `greek_words` table (G1-G1000 ✅)
- `form` - The Greek word as it appears in the text
- `book` - "jhn" (lowercase)
- `chapter` - 1
- `verse` - 1, 2, 3, ... up to 51
- `passage` - "John 1:1", "John 1:2", etc.
- `position` - Word order (1st word = 1, 2nd word = 2, etc.)

**Nice to have:**
- `syntax_role` - "subject", "object", "predicate", etc.
- `context_window` - Surrounding text

## Example Data

See `docs/examples/john1-1-example.json` for a complete example of John 1:1.

## Data Sources

You can get this data from:

1. **SBLGNT (SBL Greek New Testament)** - Free, includes Strong's numbers
2. **BibleWorks/Logos/Accordance** - Commercial tools with export features
3. **OpenText.org** - Morphologically tagged Greek text
4. **Manual compilation** - If you have Greek text + Strong's numbers

## How to Import

Once you have your data in JSON format:

```bash
npm run import:john1 ./path/to/your/john1-data.json
```

The script will:
- ✅ Validate your data format
- ✅ Check that Strong's numbers exist in your `greek_words` table
- ✅ Import all occurrences into `greek_occurrences` table
- ✅ Show progress and summary

## Verification

After importing, check:

```sql
SELECT COUNT(*) FROM greek_occurrences 
WHERE book = 'jhn' AND chapter = 1;
```

You should see occurrences for all 51 verses of John 1.

## What Happens Next

Once imported:
1. AIV will automatically use this data when you select John 1
2. The database lookup will find the words
3. AI translation will work from the original Greek text

## Need Help?

- See `docs/guides/JOHN1_DATA_REQUIREMENTS.md` for detailed requirements
- Check `docs/examples/john1-1-example.json` for format example
- The import script validates data and shows helpful error messages


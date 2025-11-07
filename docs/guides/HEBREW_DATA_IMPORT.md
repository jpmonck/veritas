# Hebrew Data Phased Import Guide

## Overview

This guide helps you progressively import Hebrew data (words + occurrences) into your database for AIV to work with Old Testament passages.

## Data Requirements Summary

- **Hebrew Words**: ~8,500 unique words (dictionary)
- **Hebrew Occurrences**: ~430,000 word instances across ~23,145 verses
- **Aramaic**: Small subset in Daniel/Ezra (can be included with Hebrew)

## Phased Import Strategy

### Phase 1: Torah (Genesis - Deuteronomy) ⭐ START HERE
- **Books**: gen, exo, lev, num, deu
- **Verses**: ~5,853
- **Occurrences**: ~110,000
- **Why first**: Foundational books, most commonly referenced

### Phase 2: Historical Books
- **Books**: jos, jdg, rut, 1sa, 2sa, 1ki, 2ki, 1ch, 2ch, ezr, neh, est
- **Verses**: ~7,669
- **Occurrences**: ~145,000

### Phase 3: Wisdom Literature
- **Books**: job, psa, pro, ecc, sng
- **Verses**: ~3,186
- **Occurrences**: ~82,000
- **Note**: Psalms alone has ~2,461 verses

### Phase 4: Major Prophets
- **Books**: isa, jer, lam, ezk, dan
- **Verses**: ~4,701
- **Occurrences**: ~97,000
- **Note**: Daniel has Aramaic sections (chapters 2-7)

### Phase 5: Minor Prophets
- **Books**: hos, jol, amo, oba, jon, mic, nam, hab, zep, hag, zec, mal
- **Verses**: ~1,736
- **Occurrences**: ~35,000

## Step-by-Step Process

### Step 1: Import Dictionary (One-Time)

Import all Hebrew words first - this is the foundation:

```bash
# Use your data source to populate hebrew_words table
# Format: { strongs_number, lemma, transliteration, definition, part_of_speech, etc. }
```

**Required fields:**
- `strongs_number`: "H3068" (Hebrew), "H0000" (Aramaic)
- `lemma`: Hebrew word in original script (בְּרִית)
- `transliteration`: "berit"
- `definition`: "covenant, agreement"
- `part_of_speech`: "noun", "verb", etc.

### Step 2: Import Occurrences Phase by Phase

For each phase, import occurrences for those books:

**Example for Phase 1 (Torah):**

```typescript
// Your data format should be:
const torahOccurrences = [
  {
    strongs_number: "H3068",
    passage: "Genesis 1:1",
    book: "gen",
    chapter: 1,
    verse: 1,
    form: "בְּרֵאשִׁית", // Actual Hebrew text as it appears
    position: 0 // Word position in verse
  },
  // ... more occurrences
];

await importHebrewOccurrences(torahOccurrences, "phase1_torah");
```

### Step 3: Track Progress

```bash
npm run check:hebrew-progress
```

Or use the script's `checkProgress()` function to see:
- How many words imported
- How many occurrences by book
- Overall progress percentage

## Data Format Requirements

### Hebrew Words Format

```typescript
{
  strongs_number: "H3068",      // Required, unique
  lemma: "יהוה",                 // Required
  transliteration: "YHWH",      // Optional but recommended
  definition: "LORD, proper name of God", // Required
  part_of_speech: "noun",        // Optional
  gender: "masculine",          // Optional
  stem: "qal",                  // Optional (for verbs)
  frequency: 6828                // Optional but useful
}
```

### Hebrew Occurrences Format

```typescript
{
  strongs_number: "H3068",      // Links to hebrew_words
  passage: "Genesis 1:1",       // "Book Chapter:Verse"
  book: "gen",                   // Abbreviated book name
  chapter: 1,                    // Number
  verse: 1,                      // Number
  form: "יהוה",                  // Actual Hebrew text in verse
  position: 2                    // Word order (0-indexed)
}
```

## Book Name Abbreviations

Use these abbreviations in your `book` field:

| Book | Abbreviation | Book | Abbreviation |
|------|--------------|------|--------------|
| Genesis | `gen` | Isaiah | `isa` |
| Exodus | `exo` | Jeremiah | `jer` |
| Leviticus | `lev` | Lamentations | `lam` |
| Numbers | `num` | Ezekiel | `ezk` |
| Deuteronomy | `deu` | Daniel | `dan` |
| Joshua | `jos` | Hosea | `hos` |
| Judges | `jdg` | Joel | `jol` |
| Ruth | `rut` | Amos | `amo` |
| 1 Samuel | `1sa` | Obadiah | `oba` |
| 2 Samuel | `2sa` | Jonah | `jon` |
| 1 Kings | `1ki` | Micah | `mic` |
| 2 Kings | `2ki` | Nahum | `nah` |
| 1 Chronicles | `1ch` | Habakkuk | `hab` |
| 2 Chronicles | `2ch` | Zephaniah | `zep` |
| Ezra | `ezr` | Haggai | `hag` |
| Nehemiah | `neh` | Zechariah | `zec` |
| Esther | `est` | Malachi | `mal` |
| Job | `job` | Psalms | `psa` |
| Psalms | `psa` | Proverbs | `pro` |
| Ecclesiastes | `ecc` | Song of Songs | `sng` |

## Tips for Efficient Import

1. **Import words first**: The dictionary is small (~8,500) and needed for all occurrences
2. **Batch imports**: Process 100-500 records at a time
3. **Start with Torah**: Most commonly referenced, high value
4. **Track progress**: Use `checkProgress()` regularly
5. **Handle errors**: The script includes error handling - review failed batches

## Checking What's Already Imported

```sql
-- See which books have occurrences
SELECT book, COUNT(*) as occurrences 
FROM hebrew_occurrences 
GROUP BY book 
ORDER BY occurrences DESC;

-- Check word count
SELECT COUNT(*) FROM hebrew_words;

-- See progress by phase
SELECT 
  CASE 
    WHEN book IN ('gen','exo','lev','num','deu') THEN 'Phase 1: Torah'
    WHEN book IN ('jos','jdg','rut','1sa','2sa','1ki','2ki','1ch','2ch','ezr','neh','est') THEN 'Phase 2: History'
    WHEN book IN ('job','psa','pro','ecc','sng') THEN 'Phase 3: Wisdom'
    WHEN book IN ('isa','jer','lam','ezk','dan') THEN 'Phase 4: Major Prophets'
    WHEN book IN ('hos','jol','amo','oba','jon','mic','nam','hab','zep','hag','zec','mal') THEN 'Phase 5: Minor Prophets'
  END as phase,
  COUNT(*) as occurrences
FROM hebrew_occurrences
GROUP BY phase
ORDER BY phase;
```

## Next Steps

1. **Get your data source** - Ensure it matches the format above
2. **Run Phase 1 import** - Start with Torah
3. **Test AIV** - Try Genesis 1:1 or Exodus 3:14
4. **Continue phases** - Import next phase when ready
5. **Monitor** - AIV will work for imported books, fallback for others

The phased approach lets you start using AIV immediately with Phase 1 data, then expand coverage over time!


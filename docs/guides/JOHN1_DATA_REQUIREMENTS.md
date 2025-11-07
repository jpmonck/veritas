# John 1 Data Requirements for AIV

## Overview
To make AIV work for John 1, you need to populate the `greek_occurrences` table with verse-level word data. This document outlines exactly what data you need to source.

## Required Data Format

For each word in each verse of John 1, you need:

### Required Fields (Must Have):
1. **`strongs_number`** - The Strong's number (e.g., "G3056", "G1722")
   - Must match an entry in your `greek_words` table (you have G1-G1000)
   - Format: "G" followed by numbers (e.g., "G3056")

2. **`form`** - The actual Greek word as it appears in the verse
   - Greek text: λόγος, ἦν, ἐν, etc.
   - This is the inflected form (not the lemma)

3. **`book`** - Book code (e.g., "jhn" for John)
   - Must match the format used in your database

4. **`chapter`** - Chapter number (integer: 1)

5. **`verse`** - Verse number (integer: 1, 2, 3, etc.)

6. **`passage`** - Full reference (e.g., "John 1:1", "John 1:2")
   - Format: "John 1:1" (book name + chapter:verse)

7. **`position`** - Word order in the verse (integer: 1, 2, 3, etc.)
   - Position 1 = first word in verse
   - Position 2 = second word, etc.
   - This determines the order of words for AIV

### Optional Fields (Nice to Have):
8. **`syntax_role`** - Grammatical function (e.g., "subject", "object", "predicate")
9. **`context_window`** - Surrounding text for context

## Example: John 1:1

Here's what the data should look like for John 1:1:

```json
[
  {
    "strongs_number": "G3056",
    "form": "Ἐν",
    "book": "jhn",
    "chapter": 1,
    "verse": 1,
    "passage": "John 1:1",
    "position": 1
  },
  {
    "strongs_number": "G746",
    "form": "ἀρχῇ",
    "book": "jhn",
    "chapter": 1,
    "verse": 1,
    "passage": "John 1:1",
    "position": 2
  },
  {
    "strongs_number": "G225",
    "form": "ἦν",
    "book": "jhn",
    "chapter": 1,
    "verse": 1,
    "passage": "John 1:1",
    "position": 3
  },
  {
    "strongs_number": "G3588",
    "form": "ὁ",
    "book": "jhn",
    "chapter": 1,
    "verse": 1,
    "passage": "John 1:1",
    "position": 4
  },
  {
    "strongs_number": "G3056",
    "form": "λόγος",
    "book": "jhn",
    "chapter": 1,
    "verse": 1,
    "passage": "John 1:1",
    "position": 5
  }
  // ... continue for all words in John 1:1
]
```

## Data Sources

You can source this data from:

1. **BibleWorks/Logos format** - If you have these tools, they export verse-level data with Strong's numbers
2. **SBLGNT (SBL Greek New Testament)** - Free, includes Strong's tagging
3. **OpenText.org** - Greek text with morphological tagging
4. **STEP Bible API** - Free but unreliable (as you've seen)
5. **Unfolding Word** - Free but also unreliable
6. **Commercial Bible data** - Logos, Accordance, BibleWorks exports
7. **Manual entry** - If you have the Greek text and Strong's numbers

## Verification Checklist

Before importing, verify:
- [ ] Each word has a `strongs_number` that exists in your `greek_words` table (G1-G1000)
- [ ] Each verse has all words in order (position 1, 2, 3, etc.)
- [ ] Book code is "jhn" (lowercase, 3 letters)
- [ ] Chapter is 1 for all John 1 verses
- [ ] Verse numbers are correct (1, 2, 3, ... up to 51 for John 1)
- [ ] Passage format is "John 1:1", "John 1:2", etc.

## Import Format

Once you have the data, you can import it using the Supabase function:

```sql
SELECT import_greek_occurrences('[
  {
    "strongs_number": "G3056",
    "form": "Ἐν",
    "book": "jhn",
    "chapter": 1,
    "verse": 1,
    "passage": "John 1:1",
    "position": 1
  },
  ... more words ...
]'::jsonb);
```

Or via the API/script if you have it in JSON format.

## Quick Reference: John 1 Verse Count

John 1 has **51 verses** (John 1:1 through John 1:51), so you'll need word-level data for all 51 verses.

## What You Already Have

✅ **greek_words table** - G1-G1000 (word definitions)
✅ **Database schema** - Tables are set up correctly
✅ **Import function** - `import_greek_occurrences()` is ready

## What You Need

❌ **greek_occurrences data** - Verse-level word occurrences for John 1:1-51

Once you have this data in the format above, AIV will work for John 1!


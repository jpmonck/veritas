# Data Requirements for Veritas ex omnia - Biblical Database Population

## Overview

We need DeepSeek to generate comprehensive biblical data in specific JSON/CSV formats that can be directly ingested into our Supabase database. This document specifies exactly what data we need and in what format.

---

## 1. BIBLICAL TEXTS DATA

### Purpose
Populate the `biblical_texts` table with all 31,173 verses from the 66 canonical books of the Bible.

### Required Format: JSON Array

```json
[
  {
    "passage": "Genesis 1:1",
    "book": "Genesis",
    "chapter": 1,
    "verse": 1,
    "testament": "OT",
    "text_content": "In the beginning, God created the heavens and the earth.",
    "translation": "ESV"
  },
  {
    "passage": "John 3:16",
    "book": "John",
    "chapter": 3,
    "verse": 16,
    "testament": "NT",
    "text_content": "For God so loved the world, that he gave his only Son, that whoever believes in him should not perish but have eternal life.",
    "translation": "ESV"
  }
  // ... all 31,173 verses
]
```

### Requirements:
- ✅ All 66 books (Genesis through Revelation)
- ✅ All chapters and verses (use standard Protestant canon)
- ✅ ESV translation preferred (or KJV if ESV unavailable)
- ✅ Passage format: `"[Book] [Chapter]:[Verse]"` (e.g., "John 3:16")
- ✅ Testament: "OT" for Old Testament, "NT" for New Testament
- ✅ Book names: Use standard English names (Genesis, Exodus, Matthew, Mark, etc.)
- ✅ One JSON object per verse

### Output File
- `biblical-texts.json` - Single JSON file with array of all verses

---

## 2. GREEK WORD DATA

### Purpose
Populate the `greek_words` table with morphological and lexical data for New Testament Greek words.

### Required Format: JSON Array

```json
[
  {
    "strongs_number": "G3056",
    "lemma": "λόγος",
    "transliteration": "logos",
    "phonetic": "LOG-os",
    "definition": "word, speech, discourse, reason, principle",
    "part_of_speech": "noun",
    "gender": "masculine",
    "grammatical_case": null,
    "grammatical_number": null,
    "tense": null,
    "voice": null,
    "mood": null,
    "person": null,
    "semantic_domain": ["theology", "philosophy", "christology"],
    "frequency": 330,
    "cognates": ["λογικός", "λόγιον"],
    "nt_usage": {
      "total": 330,
      "books": ["John", "Revelation", "Hebrews", "Acts"],
      "top_passages": ["John 1:1", "Hebrews 4:12", "Revelation 19:13"]
    },
    "lxx_usage": {
      "total": 150,
      "top_passages": ["Genesis 1:1", "Psalm 33:6"]
    }
  },
  {
    "strongs_number": "G5485",
    "lemma": "χάρις",
    "transliteration": "charis",
    "phonetic": "KHAR-is",
    "definition": "grace, kindness, favor, goodwill",
    "part_of_speech": "noun",
    "gender": "feminine",
    "semantic_domain": ["soteriology", "theology", "ethics"],
    "frequency": 155,
    "cognates": ["χαρίζομαι", "χάρισμα"],
    "nt_usage": {
      "total": 155,
      "books": ["Romans", "Ephesians", "Titus"],
      "top_passages": ["Romans 3:24", "Ephesians 2:8", "Titus 2:11"]
    }
  }
  // ... all Greek words in NT (approximately 5,400 unique lemmas)
]
```

### Field Requirements:

#### Required Fields:
- `strongs_number`: Format "G####" (e.g., "G3056")
- `lemma`: Dictionary form in Greek characters
- `definition`: Primary English definition
- `part_of_speech`: "noun", "verb", "adjective", "adverb", "preposition", "conjunction", "particle", "pronoun", "article", "interjection"
- `frequency`: Total occurrences in New Testament

#### Morphological Fields (when applicable):
- `gender`: "masculine", "feminine", "neuter" (for nouns/adjectives)
- `grammatical_case`: "nominative", "genitive", "dative", "accusative", "vocative" (for nouns/adjectives)
- `grammatical_number`: "singular", "plural" (for nouns/adjectives/verbs)
- `tense`: "present", "imperfect", "future", "aorist", "perfect", "pluperfect" (for verbs)
- `voice`: "active", "middle", "passive" (for verbs)
- `mood`: "indicative", "subjunctive", "imperative", "optative", "infinitive", "participle" (for verbs)
- `person`: "first", "second", "third" (for verbs/pronouns)

#### Semantic Fields:
- `semantic_domain`: Array of categories like ["theology", "soteriology", "christology", "anthropology", "eschatology", "ethics", "covenant", "kingdom"]
- `cognates`: Array of related Greek words (same root)

#### Usage Data:
- `nt_usage`: Object with `total`, `books` (array of book names), `top_passages` (array of "Book Chapter:Verse" strings)
- `lxx_usage`: Same structure for Septuagint usage (optional but preferred)

#### Optional but Preferred:
- `transliteration`: English representation of pronunciation
- `phonetic`: Phonetic spelling guide

### Scope:
- ✅ All words that appear in the New Testament
- ✅ Include all Strong's numbers (G1-G5624, but many gaps)
- ✅ Prioritize: Most common 500 words (cover 80%+ of NT), then theological terms, then complete coverage

### Output File
- `greek-words.json` - JSON array of all Greek word entries

---

## 3. GREEK WORD OCCURRENCES

### Purpose
Populate the `greek_occurrences` table linking Greek words to specific passages.

### Required Format: JSON Array

```json
[
  {
    "strongs_number": "G3056",
    "passage": "John 1:1",
    "book": "John",
    "chapter": 1,
    "verse": 1,
    "form": "λόγος",
    "position": 2,
    "syntax_role": "subject",
    "context_window": "Ἐν ἀρχῇ ἦν ὁ λόγος καὶ ὁ λόγος ἦν πρὸς τὸν θεόν"
  },
  {
    "strongs_number": "G5485",
    "passage": "Romans 3:24",
    "book": "Romans",
    "chapter": 3,
    "verse": 24,
    "form": "χάριτι",
    "position": 4,
    "syntax_role": "modifier",
    "context_window": "δικαιούμενοι δωρεὰν τῇ αὐτοῦ χάριτι διὰ τῆς ἀπολυτρώσεως τῆς ἐν Χριστῷ Ἰησοῦ"
  }
  // ... all occurrences of all Greek words in all NT passages
]
```

### Field Requirements:
- `strongs_number`: "G####" format
- `passage`: "Book Chapter:Verse" format
- `book`: Standard English book name
- `chapter`: Integer
- `verse`: Integer
- `form`: The actual Greek word form as it appears in that passage (inflected form)
- `position`: Word position in verse (1, 2, 3, etc.)
- `syntax_role`: "subject", "object", "predicate", "modifier", "prepositional-phrase", "clause", etc.
- `context_window`: Greek text of entire verse for context

### Scope:
- ✅ Every occurrence of every Greek word in the New Testament
- ✅ This will be a large file (hundreds of thousands of entries)

### Output File
- `greek-occurrences.json` - JSON array of all Greek word occurrences

---

## 4. HEBREW WORD DATA

### Purpose
Populate the `hebrew_words` table with morphological and lexical data for Old Testament Hebrew words.

### Required Format: JSON Array

```json
[
  {
    "strongs_number": "H2617",
    "lemma": "חסד",
    "transliteration": "chesed",
    "phonetic": "kheh-SED",
    "definition": "lovingkindness, mercy, steadfast love, covenant loyalty",
    "part_of_speech": "noun",
    "gender": "masculine",
    "grammatical_number": null,
    "state": null,
    "stem": null,
    "conjugation": null,
    "semantic_domain": ["theology", "ethics", "covenant"],
    "frequency": 245,
    "cognates": ["חָסִיד"]
  },
  {
    "strongs_number": "H1285",
    "lemma": "בְּרִית",
    "transliteration": "berit",
    "phonetic": "beh-REET",
    "definition": "covenant, agreement, pact",
    "part_of_speech": "noun",
    "gender": "feminine",
    "semantic_domain": ["theology", "covenant"],
    "frequency": 285
  },
  {
    "strongs_number": "H8085",
    "lemma": "שָׁמַע",
    "transliteration": "shama",
    "phonetic": "shah-MAH",
    "definition": "to hear, listen, obey",
    "part_of_speech": "verb",
    "stem": "qal",
    "conjugation": "perfect",
    "semantic_domain": ["ethics", "theology"],
    "frequency": 1158,
    "cognates": ["שְׁמוּעָה"]
  }
  // ... all Hebrew words in OT (approximately 8,700 unique lemmas)
]
```

### Field Requirements:

#### Required Fields:
- `strongs_number`: Format "H####" (e.g., "H2617")
- `lemma`: Dictionary form in Hebrew characters (right-to-left)
- `definition`: Primary English definition
- `part_of_speech`: "noun", "verb", "adjective", "adverb", "preposition", "conjunction", "particle", "pronoun", "proper-noun"
- `frequency`: Total occurrences in Old Testament

#### Morphological Fields (when applicable):
- `gender`: "masculine", "feminine" (for nouns/adjectives)
- `grammatical_number`: "singular", "plural", "dual" (for nouns/adjectives/verbs)
- `state`: "absolute", "construct", "pronominal" (for nouns)
- `stem`: "qal", "niphal", "piel", "pual", "hiphil", "hophal", "hithpael", "polel", "polal", "hithpolel" (for verbs)
- `conjugation`: "perfect", "imperfect", "imperative", "infinitive", "participle", "cohortative", "jussive" (for verbs)

#### Semantic Fields:
- `semantic_domain`: Array like ["theology", "covenant", "ethics", "anthropology", "eschatology"]
- `cognates`: Array of related Hebrew words

#### Optional:
- `transliteration`: English representation
- `phonetic`: Phonetic guide

### Scope:
- ✅ All words that appear in the Old Testament
- ✅ Include all Strong's numbers (H1-H8674, but many gaps)
- ✅ Prioritize: Most common 1000 words, theological terms, then complete coverage

### Output File
- `hebrew-words.json` - JSON array of all Hebrew word entries

---

## 5. HEBREW WORD OCCURRENCES

### Purpose
Populate the `hebrew_occurrences` table linking Hebrew words to specific passages.

### Required Format: JSON Array

```json
[
  {
    "strongs_number": "H2617",
    "passage": "Psalm 23:6",
    "book": "Psalm",
    "chapter": 23,
    "verse": 6,
    "form": "חֶסֶד",
    "position": 5,
    "syntax_role": "object",
    "context_window": "אַךְ טוֹב וָחֶסֶד יִרְדְּפוּנִי כָּל יְמֵי חַיֵּי"
  }
  // ... all occurrences of all Hebrew words in all OT passages
]
```

### Field Requirements: (Same as Greek occurrences)
- `strongs_number`: "H####" format
- `passage`: "Book Chapter:Verse" format
- `book`: Standard English book name
- `chapter`: Integer
- `verse`: Integer
- `form`: The actual Hebrew word form as it appears (inflected form, right-to-left)
- `position`: Word position in verse
- `syntax_role`: Syntax analysis
- `context_window`: Hebrew text of entire verse

### Output File
- `hebrew-occurrences.json` - JSON array of all Hebrew word occurrences

---

## 6. ARAMAIC WORD DATA

### Purpose
Populate the `aramaic_words` table. Aramaic appears in limited sections: Daniel 2:4-7:28, Ezra 4:8-6:18, 7:12-26, Jeremiah 10:11.

### Required Format: JSON Array

```json
[
  {
    "strongs_number": "A1",
    "lemma": "[Aramaic lemma]",
    "transliteration": "transliteration",
    "definition": "English definition",
    "part_of_speech": "noun",
    "usage_context": ["Daniel", "Ezra"],
    "frequency": 15
  }
  // ... all Aramaic words (approximately 500 unique lemmas)
]
```

### Field Requirements:
- `strongs_number`: Format "A####" or "A1", "A2", etc.
- `lemma`: Aramaic dictionary form
- `definition`: English definition
- `part_of_speech`: Standard parts of speech
- `usage_context`: Array of books where it appears
- `frequency`: Total occurrences

### Output File
- `aramaic-words.json` - JSON array

---

## 7. ARAMAIC WORD OCCURRENCES

### Purpose
Populate the `aramaic_occurrences` table.

### Required Format: JSON Array (same structure as Hebrew occurrences)

```json
[
  {
    "strongs_number": "A1",
    "passage": "Daniel 2:4",
    "book": "Daniel",
    "chapter": 2,
    "verse": 4,
    "form": "[Aramaic form]",
    "position": 1,
    "context_window": "[Aramaic verse text]"
  }
]
```

### Output File
- `aramaic-occurrences.json` - JSON array

---

## 8. DATA VALIDATION REQUIREMENTS

### Quality Checks Needed:

1. **Passage References**:
   - All passages must be valid (e.g., no "Genesis 1:999")
   - Book names must match standard English names
   - Testament must be correct (OT vs NT)

2. **Strong's Numbers**:
   - Greek: Format "G####" where #### is 1-5624
   - Hebrew: Format "H####" where #### is 1-8674
   - Aramaic: Format "A####"
   - No duplicates

3. **Language Text**:
   - Greek: Must be valid Greek Unicode characters
   - Hebrew: Must be valid Hebrew Unicode characters (right-to-left)
   - Aramaic: Valid Aramaic/Syriac characters

4. **Morphological Consistency**:
   - Verbs should have tense/voice/mood/stem
   - Nouns should have gender
   - Fields should be null when not applicable

5. **Frequency Accuracy**:
   - Frequency must match actual occurrence count
   - Verify against authoritative sources

---

## 9. PRIORITY ORDER FOR GENERATION

If generating all data is too large, prioritize in this order:

### Phase 1: Essential (Start Here)
1. **Biblical Texts** - All 31,173 verses (most critical)
2. **Greek Words** - Top 500 most common NT words + theological terms
3. **Greek Occurrences** - For those 500 words only

### Phase 2: Important
4. **Hebrew Words** - Top 1000 most common OT words + theological terms
5. **Hebrew Occurrences** - For those 1000 words only

### Phase 3: Complete
6. **All remaining Greek words** (complete NT coverage)
7. **All remaining Hebrew words** (complete OT coverage)
8. **Aramaic data** (limited scope)

---

## 10. FILE STRUCTURE REQUEST

Please provide files in this structure:

```
biblical-data/
├── biblical-texts.json          (31,173 entries)
├── greek-words.json             (5,400+ entries)
├── greek-occurrences.json        (140,000+ entries)
├── hebrew-words.json             (8,700+ entries)
├── hebrew-occurrences.json       (400,000+ entries)
├── aramaic-words.json            (500+ entries)
└── aramaic-occurrences.json      (2,000+ entries)
```

---

## 11. EXAMPLE COMPLETE ENTRY

### For a Greek Word (Complete):

```json
{
  "strongs_number": "G5485",
  "lemma": "χάρις",
  "transliteration": "charis",
  "phonetic": "KHAR-is",
  "definition": "grace, kindness, favor, goodwill, blessing",
  "part_of_speech": "noun",
  "gender": "feminine",
  "grammatical_case": null,
  "grammatical_number": null,
  "tense": null,
  "voice": null,
  "mood": null,
  "person": null,
  "semantic_domain": ["soteriology", "theology", "ethics"],
  "frequency": 155,
  "cognates": ["χαρίζομαι", "χάρισμα", "εὐχαριστέω"],
  "nt_usage": {
    "total": 155,
    "books": ["Romans", "Ephesians", "Titus", "2 Corinthians", "Galatians"],
    "top_passages": [
      "Romans 3:24",
      "Ephesians 2:8",
      "Titus 2:11",
      "2 Corinthians 8:9",
      "Galatians 1:6"
    ]
  },
  "lxx_usage": {
    "total": 78,
    "top_passages": ["Psalm 45:2", "Proverbs 3:34"]
  }
}
```

---

## 12. DATA SOURCES TO REFERENCE

DeepSeek should use authoritative sources:
- Strong's Concordance (for Strong's numbers)
- BDAG (Bauer-Danker-Arndt-Gingrich) for Greek definitions
- BDB (Brown-Driver-Briggs) for Hebrew definitions
- SBL GNT / NA28 for Greek text
- BHS (Biblia Hebraica Stuttgartensia) for Hebrew text
- Open Bible API / Bible Gateway for English translations

---

## SUMMARY FOR DEEPSEEK

**What we need:**
1. Complete Bible text (31K+ verses) in JSON
2. Greek word database (~5.4K words) with full morphology
3. Greek occurrences (~140K+ entries) linking words to passages
4. Hebrew word database (~8.7K words) with full morphology  
5. Hebrew occurrences (~400K+ entries) linking words to passages
6. Aramaic data (limited scope, ~500 words)

**Format:** JSON arrays, one file per data type

**Priority:** Start with biblical texts + top Greek words, then expand

**Quality:** Must be accurate, validated against authoritative sources

This data will populate our Supabase database and power semantic search, word studies, and exegetical analysis throughout the Veritas platform.


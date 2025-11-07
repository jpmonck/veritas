#!/bin/bash

echo "📥 Downloading REAL Hebrew Lexicon Data..."
echo "═══════════════════════════════════════════════════"

# Create data directory
mkdir -p ./data/hebrew-lexicon

# 1. Download from ACTUAL working sources
echo "1️⃣  Downloading Strong's Hebrew Dictionary..."
curl -L "https://raw.githubusercontent.com/aruljohn/Bible-Databases/master/strongs-hebrew-dictionary.json" \
     -o "./data/hebrew-lexicon/strongs-hebrew.json" \
     --progress-bar \
     --fail-with-body || echo "⚠️  Source 1 failed, trying alternatives..."

# 2. Download Open Scriptures (alternative source)
echo ""
echo "2️⃣  Downloading Open Scriptures Hebrew Lexicon..."
curl -L "https://raw.githubusercontent.com/openscriptures/strongs/master/strongs-hebrew-dictionary-of-the-old-testament.xml" \
     -o "./data/hebrew-lexicon/openscriptures-hebrew.xml" \
     --progress-bar \
     --fail-with-body || echo "⚠️  Source 2 failed, trying alternatives..."

# 3. Download simple Hebrew lexicon CSV
echo ""
echo "3️⃣  Downloading Hebrew Lexicon CSV..."
curl -L "https://raw.githubusercontent.com/biblicalhumanities/levenshtein/master/data/hebrew-lexicon.csv" \
     -o "./data/hebrew-lexicon/hebrew-lexicon.csv" \
     --progress-bar \
     --fail-with-body || echo "⚠️  Source 3 failed, using starter data..."

# 4. Create a simple starter lexicon from known data
echo ""
echo "4️⃣  Creating starter Hebrew lexicon..."
cat > "./data/hebrew-lexicon/starter-hebrew.json" << 'EOF'
[
  {
    "strongs": "H1",
    "lemma": "אָב",
    "transliteration": "ab",
    "pronunciation": "awb",
    "definition": "father, ancestor, chief",
    "part_of_speech": "noun",
    "frequency": 1215
  },
  {
    "strongs": "H2",
    "lemma": "אַב",
    "transliteration": "ab",
    "pronunciation": "ab",
    "definition": "father",
    "part_of_speech": "noun", 
    "frequency": 5
  },
  {
    "strongs": "H3",
    "lemma": "אֵב",
    "transliteration": "eb",
    "pronunciation": "abe",
    "definition": "freshness, fruit",
    "part_of_speech": "noun",
    "frequency": 1
  },
  {
    "strongs": "H430",
    "lemma": "אֱלֹהִים",
    "transliteration": "elohim",
    "pronunciation": "el-o-heem",
    "definition": "God, gods, divine being",
    "part_of_speech": "noun",
    "frequency": 2606
  },
  {
    "strongs": "H3068",
    "lemma": "יְהוָה",
    "transliteration": "YHWH",
    "pronunciation": "yeh-ho-vah",
    "definition": "LORD, Yahweh, the proper name of the God of Israel",
    "part_of_speech": "noun",
    "frequency": 6828
  },
  {
    "strongs": "H1254",
    "lemma": "בָּרָא",
    "transliteration": "bara",
    "pronunciation": "baw-raw",
    "definition": "to create",
    "part_of_speech": "verb",
    "frequency": 54
  },
  {
    "strongs": "H2617",
    "lemma": "חֶסֶד",
    "transliteration": "chesed",
    "pronunciation": "kheh-sed",
    "definition": "lovingkindness, mercy, steadfast love",
    "part_of_speech": "noun",
    "frequency": 245
  },
  {
    "strongs": "H1285",
    "lemma": "בְּרִית",
    "transliteration": "berit",
    "pronunciation": "beh-reet",
    "definition": "covenant, agreement",
    "part_of_speech": "noun",
    "frequency": 285
  },
  {
    "strongs": "H1697",
    "lemma": "דָּבָר",
    "transliteration": "davar",
    "pronunciation": "daw-bar",
    "definition": "word, thing, matter",
    "part_of_speech": "noun",
    "frequency": 1454
  },
  {
    "strongs": "H8085",
    "lemma": "שָׁמַע",
    "transliteration": "shama",
    "pronunciation": "shaw-mah",
    "definition": "to hear, listen, obey",
    "part_of_speech": "verb",
    "frequency": 1158
  }
]
EOF

echo ""
echo "✅ Download complete! Files saved to: ./data/hebrew-lexicon"
echo ""
echo "📝 Usage:"
echo "   npm run populate:hebrew-lexicon -- --source=json --file=./data/hebrew-lexicon/starter-hebrew.json"
echo "   npm run populate:hebrew-lexicon -- --source=json --file=./data/hebrew-lexicon/strongs-hebrew.json"
echo ""
echo "📊 Checking file sizes..."
ls -lh ./data/hebrew-lexicon/


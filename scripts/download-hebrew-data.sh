#!/bin/bash
# Download Hebrew lexicon data from various sources
# This script downloads pre-made datasets for the Hebrew lexicon population

set -e

echo "📥 Downloading Hebrew Lexicon Data Sources..."
echo "═══════════════════════════════════════════════════"
echo ""

DATA_DIR="./data/hebrew-lexicon"
mkdir -p "$DATA_DIR"

# Open Scriptures Hebrew Lexicon
echo "1️⃣  Downloading Open Scriptures Hebrew Lexicon..."
curl -L "https://raw.githubusercontent.com/openscriptures/morphhb/master/strongs/strongs-hebrew.json" \
  -o "$DATA_DIR/openscriptures-strongs-hebrew.json" \
  || echo "⚠️  Failed to download Open Scriptures (may not exist at this URL)"

# Alternative: Strong's Hebrew Dictionary
echo "2️⃣  Downloading Strong's Hebrew Dictionary..."
curl -L "https://raw.githubusercontent.com/biblicalhumanities/hebrew-lexicon/master/lexicon.json" \
  -o "$DATA_DIR/strongs-hebrew.json" \
  || echo "⚠️  Failed to download Strong's dictionary (may not exist at this URL)"

# Open Scriptures Morphology data
echo "3️⃣  Downloading Open Scriptures Morphology data..."
curl -L "https://raw.githubusercontent.com/openscriptures/morphhb/master/strongs/HebrewLexicon.txt" \
  -o "$DATA_DIR/openscriptures-hebrew-lexicon.txt" \
  || echo "⚠️  Failed to download morphology data (may not exist at this URL)"

echo ""
echo "✅ Download complete! Files saved to: $DATA_DIR"
echo ""
echo "📝 Usage:"
echo "   npm run populate:hebrew-lexicon -- --source=json --file=$DATA_DIR/openscriptures-strongs-hebrew.json"
echo "   npm run populate:hebrew-lexicon -- --source=json --file=$DATA_DIR/strongs-hebrew.json"


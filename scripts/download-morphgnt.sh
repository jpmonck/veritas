#!/bin/bash
# Download all MorphGNT book files and combine them into sblgnt.txt

echo "📥 Downloading MorphGNT files..."

# Book files in the repository
BOOKS=(
  "61-Mt-morphgnt.txt"
  "62-Mk-morphgnt.txt"
  "63-Lk-morphgnt.txt"
  "64-Jn-morphgnt.txt"
  "65-Ac-morphgnt.txt"
  "66-Ro-morphgnt.txt"
  "67-1Co-morphgnt.txt"
  "68-2Co-morphgnt.txt"
  "69-Ga-morphgnt.txt"
  "70-Ep-morphgnt.txt"
  "71-Php-morphgnt.txt"
  "72-Col-morphgnt.txt"
  "73-1Th-morphgnt.txt"
  "74-2Th-morphgnt.txt"
  "75-1Ti-morphgnt.txt"
  "76-2Ti-morphgnt.txt"
  "77-Tit-morphgnt.txt"
  "78-Phm-morphgnt.txt"
  "79-Heb-morphgnt.txt"
  "80-Jas-morphgnt.txt"
  "81-1Pe-morphgnt.txt"
  "82-2Pe-morphgnt.txt"
  "83-1Jn-morphgnt.txt"
  "84-2Jn-morphgnt.txt"
  "85-3Jn-morphgnt.txt"
  "86-Jude-morphgnt.txt"
  "87-Re-morphgnt.txt"
)

BASE_URL="https://raw.githubusercontent.com/morphgnt/sblgnt/master"
OUTPUT_FILE="sblgnt.txt"

# Remove existing file
rm -f "$OUTPUT_FILE"

# Download and combine all books
for book in "${BOOKS[@]}"; do
  echo "  Downloading $book..."
  curl -s -L "$BASE_URL/$book" >> "$OUTPUT_FILE"
  if [ $? -eq 0 ]; then
    echo "    ✅ $book"
  else
    echo "    ❌ Failed to download $book"
  fi
done

echo ""
echo "✅ Combined file created: $OUTPUT_FILE"
wc -l "$OUTPUT_FILE"


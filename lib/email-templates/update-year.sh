#!/bin/bash

# Script to update copyright year in email templates
# Run this before deploying templates to Supabase

CURRENT_YEAR=$(date +%Y)

echo "Updating copyright year to $CURRENT_YEAR..."

# Update all HTML templates
for file in *.html; do
  if [ -f "$file" ]; then
    # Replace the template placeholder with current year
    sed -i '' "s/{{ now.Year | default \"2025\" }}/$CURRENT_YEAR/g" "$file"
    echo "  ✓ Updated $file"
  fi
done

echo "Done! Year updated to $CURRENT_YEAR in all templates."


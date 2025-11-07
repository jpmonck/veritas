# CCEL Import Guide

## Overview

This guide explains how to import historical theology texts from CCEL (Christian Classics Ethereal Library) into your Supabase database.

## Quick Start

### Batch Import (Recommended)

Import all predefined major works automatically:

```bash
npm run import:ccel -- --batch
```

This will import:
- **Augustine**: Confessions, City of God, On Christian Doctrine, Enchiridion, On the Trinity
- **Aquinas**: Summa Theologica, Summa Contra Gentiles
- **Calvin**: Institutes, Commentary on Romans
- **Luther**: Table Talk, Commentary on Galatians
- **Athanasius**: On the Incarnation
- **Chrysostom**: Homilies on John
- **Anselm**: Proslogion

### Import Specific Work

Import a single work from CCEL URL:

```bash
npm run import:ccel -- --url "https://www.ccel.org/ccel/augustine/confessions" \
  --author "Augustine of Hippo" \
  --work "Confessions" \
  --century 4 \
  --era early-church \
  --dates "354-430 AD"
```

### Import from Local File

If you've downloaded a CCEL text file:

```bash
npm run import:ccel -- --file ./data/augustine-confessions.html \
  --author "Augustine of Hippo" \
  --work "Confessions" \
  --century 4 \
  --era early-church \
  --dates "354-430 AD"
```

## Options

- `--batch` - Import predefined list of major works
- `--url <url>` - Fetch and import from CCEL URL
- `--file <path>` - Import from local HTML file
- `--author <name>` - Author name (required for --url and --file)
- `--work <title>` - Work title (required for --url and --file)
- `--century <number>` - Century number (e.g., 4 for 300s AD)
- `--era <era>` - Era: `early-church`, `medieval`, `reformation`, or `modern`
- `--dates <dates>` - Author dates (optional, e.g., "354-430 AD")

## How It Works

1. **Fetches or reads** text content from CCEL
2. **Extracts** plain text from HTML
3. **Splits** large works into manageable chunks (10,000 chars each)
4. **Extracts** Bible passage references automatically
5. **Infers** theological topics from content
6. **Generates** excerpts for previews
7. **Imports** into `historical_texts` table

## Features

- ✅ Automatic text extraction from HTML
- ✅ Automatic passage reference detection
- ✅ Topic inference from content
- ✅ Excerpt generation for previews
- ✅ Splits large works into sections
- ✅ Rate limiting (2 second delays between requests)
- ✅ Upsert logic (won't duplicate if re-run)

## Adding More Works

Edit `scripts/import-ccel-texts.ts` and add to the `CCEL_WORKS` array:

```typescript
{
  author: 'Author Name',
  author_dates: 'Birth-Death AD',
  century: 4, // 4 = 300s AD, 16 = 1500s AD
  era: 'early-church', // or 'medieval', 'reformation', 'modern'
  works: [
    { 
      title: 'Work Title', 
      abbrev: 'Abbrev.', 
      url: 'https://www.ccel.org/ccel/author/work' 
    },
  ],
}
```

## Troubleshooting

### "Failed to fetch" errors
- CCEL may rate-limit requests
- Try again after a few minutes
- Or download files manually and use `--file` option

### "Missing required metadata"
- Make sure you provide `--author`, `--work`, `--century`, and `--era` when using `--url` or `--file`

### Large works timing out
- The script automatically splits large works
- If still timing out, try importing smaller sections manually

## Next Steps

After importing, your historical agent will:
- Query the database for real historical texts
- Return actual quotes from Church Fathers
- Support full-text search across all imported works

## Finding CCEL URLs

1. Go to https://www.ccel.org
2. Browse by author or topic
3. Find the work you want
4. Copy the URL from the address bar
5. Use it with `--url` option


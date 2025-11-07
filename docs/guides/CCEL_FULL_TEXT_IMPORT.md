# CCEL Full Text Import Guide

## Problem

The current import script fetches CCEL URLs directly, but these often return:
- Table of contents pages (navigation)
- Landing/intro pages
- HTML with navigation elements, not actual text content

**Result**: We're getting 2,000-4,000 character excerpts instead of full texts.

## Solution Options

### Option 1: Use CCEL ThML Files (Recommended)

CCEL provides Theological Markup Language (ThML) files which contain the full text in structured format.

**Steps**:
1. Download ThML files from CCEL (bulk download available)
2. Parse ThML XML format
3. Extract full text content
4. Import into database

**ThML Download**: https://www.ccel.org/ThML/

### Option 2: Navigate to Chapter Pages

Instead of fetching the main page, we need to:
1. Parse the TOC page to find chapter links
2. Fetch each chapter individually
3. Combine chapters into full works

### Option 3: Use Pre-processed Text Files

If CCEL provides plain text or structured exports, use those directly.

### Option 4: Manual Import with Local Files

If you have the full texts locally:
1. Download/acquire full text files
2. Use the `--file` option to import

## Current Status

All 12 imported records are short (2,326-4,732 chars) and appear to be TOC/landing pages, not full texts.

## Next Steps

1. **Identify source**: Determine if you have access to:
   - ThML files
   - Full text files
   - API access
   - Local copies

2. **Update import method**: Modify script based on available source

3. **Re-import**: Delete current short records and import full texts

## Verification

To check if a text is full:
- **Short works** (treatises, letters): 5,000-50,000 chars
- **Medium works** (books): 50,000-200,000 chars  
- **Long works** (Institutes, Summa): 200,000-1,000,000+ chars

Current imports are all < 5,000 chars = definitely not full texts.


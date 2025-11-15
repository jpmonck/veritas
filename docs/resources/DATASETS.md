## Original-Language Dataset Checklist

Heavy corpora are no longer checked into the main repository. Rehydrate them locally only when you need to rerun the import/seeding scripts.

### Hebrew (BHSA / WLC / BDB)

1. Run the downloader:
   ```
   npm exec tsx scripts/find-hebrew-data.ts
   ```
   This fetches:
   - `data/hebrew-raw/bhsa-tf-4.zip` (Text-Fabric package)
   - `data/hebrew-raw/wlc/*.xml` (Westminster Leningrad morphology)
   - `data/hebrew-raw/open-scriptures-*.xml/json` (lexica + Strong's links)
   - `data/hebrew-raw/unabridged-bdb.*`
2. Unzip the BHSA package:
   ```
   unzip -d data/hebrew-raw/bhsa data/hebrew-raw/bhsa-tf-4.zip
   ```
3. Populate Supabase as usual:
   ```
   npm run populate:hebrew-lexicon
   npm exec tsx scripts/enrich-hebrew-with-bhsa.ts
   npm exec tsx scripts/populate-hebrew-occurrences.ts
   ```

### Greek (SBLGNT / occurrences)

1. Download the raw text:
   ```
   bash scripts/download-morphgnt.sh   # produces sblgnt.txt
   ```
2. (Optional) grab the SQLite tree if you need syntax info:
   ```
   curl -L -o sblgnt.sqlite https://github.com/biblicalhumanities/greek-new-testament/raw/master/syntax-trees/sblgnt.sqlite
   ```
3. Populate:
   ```
   npm exec tsx scripts/populate-greek-occurrences.ts sblgnt.txt
   ```

### Phase 1 Snapshots

The JSON snapshots that feed `scripts/import-phase1-data.ts` are generated on demand (see `scripts/expand-biblical-texts.ts`). Store them outside the repo (Supabase bucket, S3, etc.) and download before running:

```
wget <your-storage-url>/biblical-texts.json -O data/phase1/biblical-texts.json
```

### Tips

- All scripts derive dataset paths from `process.cwd()/data/...`, so keep the folder names exactly as above.
- Supabase now acts as the single source of truth; these assets are only needed for cold starts or reseeding.
- If Vercel builds ever warn about missing data, you can ignore it—API routes pull everything from the database, not from disk.


# Scripts Directory

This folder contains one-off utilities, data importers, and operational runbooks. Documentation for long-form guides now lives under [`docs/`](../docs/); this file simply points you to the right script for the job.

## Operational Scripts

| Purpose | Entry Point |
| --- | --- |
| Seed AIV foundational contexts | `seed-aiv-foundational-data.ts` |
| Generate or refresh Bible translations | `seed-bible-ai.ts`, `seed-genesis-ai.ts`, `seed-hot-passages.ts` |
| Populate lexical datasets | `populate-complete-greek-lexicon.ts`, `populate-complete-hebrew-lexicon.ts`, `populate-hebrew-occurrences.ts`, `populate-greek-occurrences.ts` |
| Load corpora / occurrences | `ingest-hebrew-data.ts`, `ingest-greek-data.ts`, `import-hebrew-phase.ts`, `import-phase1-data.ts` |
| Embeddings & semantic search | `generate-embeddings.ts`, `reset-embeddings.ts`, `systematic-import.ts`, `test-semantic-search.ts` |
| Geography & boundaries | `import-biblical-places.ts`, `import-boundaries*.sql`, `update-biblical-place-coordinates.ts` |
| Curriculum prerequisite report | `report-prerequisites.ts` (`npm run report:prerequisites`) |
| Stored-transliteration integrity audit / repair | `audit-transliteration-integrity.ts` (read-only, `--fail-on-contaminated` exits 2), `repair-transliteration-contamination.ts` (`--apply`) |

> ⚙️ When you add a new production script, list it here so infra and ops know where to look.

## Reference & Archive

- Legacy guides such as the Hebrew quick starts now live under [`docs/data/original-language/`](../docs/data/original-language/).
- Experimental utilities and prototypes remain in this folder (e.g. `test-*`, `debug-*`). Move anything no longer in use to `scripts/archive/` if you retire it in the future.

## Usage

Scripts are written in TypeScript and executed with `tsx`:

```bash
npx tsx scripts/seed-bible-ai.ts --book="John"
```

Most scripts expect Supabase credentials (`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) plus any provider keys (DeepSeek, OpenRouter, etc.). Check the script header for required flags.

For detailed runbooks, see:

- [`docs/guides/TRANSLATION_GUIDE.md`](../docs/guides/TRANSLATION_GUIDE.md)
- [`docs/data/original-language/hebrew-lexicon.md`](../docs/data/original-language/hebrew-lexicon.md)
- [`docs/setup/SUPABASE_CLI_SETUP.md`](../docs/setup/SUPABASE_CLI_SETUP.md)


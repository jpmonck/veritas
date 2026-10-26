# CCEL / Historical Texts Import Guide

## Overview

This guide explains how to import historical theology texts (CCEL, Project
Gutenberg) into the `historical_texts` table that the historical-theology agent
reads from.

The importer was rewritten on 2026-10-26. Its natural key, chunking, and
provenance contract changed, so older instructions in this file (10,000-character
chunks, "upsert logic, won't duplicate if re-run") were **wrong** and have been
replaced.

## Before you import

Run the provenance migration by hand in the Supabase SQL editor:

```
supabase/migrations/20261026110000_historical_texts_provenance.sql
```

It is transactional and re-runnable. It adds the provenance and key columns,
backfills legacy rows, dedupes existing duplicate groups in place (keeping the
row with the most provenance, then the longest text, then the newest, then the
lowest id), and installs the unique indexes. If a duplicate group survives, it
raises instead of proceeding.

**Do not run `scripts/cleanup-duplicate-historical-texts.ts` afterwards.** It
groups rows without `source_edition` and can delete a legitimate second edition
of the same work. Deduplication now lives inside the migration.

## Quick start

Always dry-run first. It fetches, parses, validates, and prints counts without
writing anything:

```bash
npm run import:ccel -- --batch --limit 1 --dry-run
```

Then a single real work:

```bash
npm run import:ccel -- --batch --limit 1
```

Then the catalog:

```bash
npm run import:ccel -- --batch
```

## Import a single source

```bash
npm run import:ccel -- --url "https://www.ccel.org/ccel/augustine/confessions" \
  --author "Augustine of Hippo" \
  --work "Confessions" \
  --century 4 \
  --era early-church \
  --public-domain \
  --public-domain-basis "Author died 430 AD; translation predates 1929"
```

`--public-domain` (or `--not-public-domain`) is **required** for `--url` and
`--file`. The importer will not write a row whose provenance it cannot state.

From a local file:

```bash
npm run import:ccel -- --file ./data/augustine-confessions.html \
  --author "Augustine of Hippo" \
  --work "Confessions" \
  --century 4 \
  --era early-church \
  --public-domain \
  --public-domain-basis "Public-domain edition downloaded from CCEL"
```

## Options

### Selection
- `--batch` — import every enabled work in the shared catalog
- `--only-author <substr>` / `--only-work <substr>` — restrict `--batch`
- `--limit <n>` — import at most n works
- `--url <url>` / `--file <path>` — a single source
- `--author`, `--work`/`--title`, `--century`, `--era`, `--dates` — metadata
  (required for `--url`/`--file`)
- `--edition <text>` — edition label; defaults to a deterministic source label
- `--translator <text>` — only when the source actually names the translator
  (otherwise the row stores the literal `not stated in source`)
- `--min-chars <n>` — fail-closed length floor (default 5000 for
  `--url`/`--file`)
- `--public-domain` | `--not-public-domain`, plus `--public-domain-basis <text>`

### Robustness
- `--dry-run` — fetch, parse, validate, print counts, write nothing
- `--resume` | `--no-resume` — use the per-volume state file (default: resume)
- `--force` — re-import volumes already marked complete
- `--prune-stale` — after a successful upsert, delete rows for the same work
  and edition that were not emitted this run (**destructive, opt-in**)
- `--reset-state` — delete the state file first
- `--state-file <path>` — default `.ccel-import-state.json` (gitignored)
- `--delay-ms <n>` — minimum spacing per host (default 2000)
- `--max-retries <n>` — retry budget (default 4)
- `--timeout-ms <n>` — per-request timeout (default 30000)

## How it works

1. Loads the shared catalog in `scripts/lib/ccel/catalog.ts`
2. Fetches with per-host rate limiting, exponential backoff with jitter, and
   `Retry-After` handling
3. Strips HTML and validates the result **before any write**
4. Chunks at a single constant, `DEFAULT_CHUNK_CHARS = 20_000`
5. Extracts Bible references, topics, and excerpts
6. Upserts on `import_key`, one explicit conflict target

## Fail-closed behaviour

The importer exits non-zero (code 2) and writes nothing when it sees a table of
contents page instead of a work, an error page, missing Gutenberg
`START`/`END` markers (a truncated download), a body shorter than
`--min-chars`, an empty body, or incomplete provenance. A partial import must
never look like a complete one.

## Provenance

Every imported row carries `source_url`, `source_edition`, `translator`,
`retrieved_at`, `public_domain`, `public_domain_rationale`, `content_sha256`,
`source_locator`, and `import_key`. The historical agent can therefore defend
every citation it makes.

## The natural key

```
import_key = sha256("v1" | author | work title | source edition | chunk locator)
```

Author and title are NFKC-normalised, whitespace-collapsed, and lowercased. The
edition is derived from source identity (for example
`Project Gutenberg eBook #3296`). The locator is a zero-padded chunk ordinal
from the single shared chunker. Content is deliberately **not** in the key: a
corrected text at the same locator updates the row, and `content_sha256` records
what changed.

Limitations worth knowing: ordinals shift if a source text is structurally
rewritten, and changing `CHUNK_CHARS` re-keys every volume. `--prune-stale`
exists for the first case.

## Adding works

Edit the catalog in `scripts/lib/ccel/catalog.ts`. Catalog validation fails if
one source URL is assigned to two works — that mistake silently attributed one
author's text to another previously.

## Troubleshooting

### "Failed to fetch"
CCEL rate-limits. Wait, lower `--delay-ms` pressure is already applied per host,
or download manually and use `--file`.

### "Missing required metadata"
`--author`, `--work`, `--century`, `--era` and a public-domain declaration are
required for `--url` and `--file`.

### Import stops partway
That is usually fail-closed validation, not a network error. Read the message;
resume with the same command (the state file skips completed volumes).

## Next steps

After importing, the historical agent queries `historical_texts` for real
quotations from the Church Fathers and Reformers, with citation provenance
available to the reader.

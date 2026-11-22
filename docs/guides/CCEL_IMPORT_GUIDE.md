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
`--min-chars`, an empty body, incomplete provenance, a document that does not
identify the catalog author/title (`source_identity_mismatch`), or one whose
stated title is a whole volume or collection rather than the single work
(`source_scope_mismatch`). A partial import must never look like a complete
one.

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

Every source must be proven to BE the work before a row is written. The
importer reads the document's own identity (Gutenberg `Author:`/`Title:`, CCEL
`Creator(s):`/`Title:`, an HTML page's title/byline) and fails closed on a
mismatch. Two practical consequences when adding a work:

- **A CCEL "Work info" page is not a source.** It is rejected by shape
  (`work_info_page`). Configure the page's own "Unicode Text (utf-8)" download,
  which holds the whole work. Do not use "Read Online": it is a paginated
  reader whose first page is a title page.
- **A whole volume is not a work.** Identity proves the document is by the
  right author about the right work; it does not prove the document contains
  only that work. The combined Confessions+Enchiridion volume, NPNF1-14
  (Homilies on John *and* Hebrews) and Anselm's four-work collection all pass
  identity, so the parser now applies a second, fail-closed **scope** check to
  the document's own stated title (`source_scope_mismatch`):

  | Rejected | Because |
  | --- | --- |
  | `Confessions and Enchiridion` | co-ordinates a different catalog work (`Enchiridion`) |
  | `NPNF1-14 ... John and ... Hebrews` | series-volume marker and a second work (`Epistle to the Hebrews`) |
  | `Proslogium; Monologium; ...; Cur Deus Homo` | lists several separate titles |

  Single works whose titles merely mention a related work, a translator or a
  volume number still pass: `Institutes of the Christian Religion (Vol. 1 of
  2)`, `A Commentary on St. Paul's Epistle to the Galatians`, `Of God and His
  Creatures`, `Handbook on Faith, Hope, and Love`.

  The check reads only the *declared* title. It cannot see a composite file
  whose title block claims a single work while the body appends another; that
  remains a human review step when adding a source.

  **Volume-only works.** When the host publishes a work only inside a volume,
  set `sections: { extractor: '<id>' }` on the `SourceCandidate` and add a named
  extractor to `scripts/lib/ccel/sections.ts`. The extractor must find the
  volume's own start and end headings, emit every section, and fail closed if an
  anchor or expected count is missing. In this mode the identity/scope gates read
  the slice's own heading, not the volume `Title:`; the raw whole-volume source
  stays in the catalog with its `disabledReason`. See
  `docs/audits/2026-11-22-ccel-section-extractors.md`.

## Troubleshooting

### "Failed to fetch"
CCEL rate-limits. The client already honours CCEL's declared `Crawl-delay`
(10 s); imports of large works therefore take a while. Or download manually and
use `--file`.

### "source identity mismatch"
The URL serves a different work than the catalog entry claims, and the importer
refused to store it. Check the URL against the catalog's author and title
rather than loosening the check.

### "source scope mismatch"
The title the document states about itself names a different catalog work, a
series volume or several works, so the download is a whole volume rather than
this work (for example the Outler "Confessions and Enchiridion" volume). Find a
standalone edition of the single work; do not remove the check or re-enable the
volume. The error's `titleSegments` detail lists the parts it found.

### "work_info_page"
The URL is a CCEL landing page, not the text. Use the work's plain-text
download URL.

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

/**
 * Import CCEL / Project Gutenberg historical theology texts.
 *
 * This is the single entry point for `historical_texts`. The parsing, catalog,
 * HTTP, key and persistence logic live in scripts/lib/ccel/; the old
 * `import-ccel-fulltexts.ts` is now a thin, deprecated shim over the same code.
 *
 * Usage:
 *   npm run import:ccel -- --batch
 *   npm run import:ccel -- --batch --limit 2 --dry-run   # bounded sample
 *   npm run import:ccel -- --url "https://www.ccel.org/ccel/augustine/confessions" \
 *     --author "Augustine of Hippo" --work "Confessions" --century 4 \
 *     --era early-church --dates "354-430 AD" --public-domain
 *   npm run import:ccel -- --file ./data/augustine-confessions.html \
 *     --author "Augustine of Hippo" --work "Confessions" --century 4 \
 *     --era early-church --public-domain --edition "CCEL: downloaded 2026-10-26"
 *
 * Key guarantees:
 *   - re-running upserts on the natural key (author + work + edition + chunk
 *     locator) instead of inserting duplicates;
 *   - a volume that fails to fetch/parse/write never produces partial rows, and
 *     the process exits nonzero (code 2);
 *   - every row carries source URL, source edition, translator, retrieval time,
 *     public-domain status, content hash and locator;
 *   - --dry-run validates without writing; --resume skips completed volumes.
 *
 * See docs/REMAINING_TASKS.md: it still says "not started"; that entry is stale.
 */

import { isEntryPoint, runCli } from './lib/ccel/cli'

if (isEntryPoint(import.meta.url, process.argv[1])) {
  runCli(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code
    })
    .catch((error: unknown) => {
      console.error('fatal:', error instanceof Error ? error.message : String(error))
      process.exitCode = 2
    })
}

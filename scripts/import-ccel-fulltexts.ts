/**
 * DEPRECATED: use `npm run import:ccel` (scripts/import-ccel-texts.ts).
 *
 * This file used to be a second, independent 800-line importer with its own
 * catalog, its own 50,000-character chunking, and its own INSERT path. Running it
 * after `import-ccel-texts.ts` produced a parallel set of rows under the same
 * author/work because the chunk ordinal (and therefore the old natural key)
 * differed. It is kept only so `npm run import:ccel-fulltexts` keeps working; it
 * now delegates to the same catalog, chunker and UPSERT path as the main script.
 */

import { isEntryPoint, runCli } from './lib/ccel/cli'

if (isEntryPoint(import.meta.url, process.argv[1])) {
  console.error(
    'note: import-ccel-fulltexts is deprecated and now runs the shared importer.\n' +
      '      Prefer: npm run import:ccel -- --batch\n',
  )

  runCli(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code
    })
    .catch((error: unknown) => {
      console.error('fatal:', error instanceof Error ? error.message : String(error))
      process.exitCode = 2
    })
}

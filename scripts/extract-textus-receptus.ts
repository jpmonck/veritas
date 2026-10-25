/**
 * Generate the Textus Receptus migration payload from STEPBible TAGNT.
 *
 *   npx tsx scripts/extract-textus-receptus.ts --check
 *   npx tsx scripts/extract-textus-receptus.ts --write
 *
 * `--check` derives the sixteen KJV-only verses and asserts their shape.
 * `--write` regenerates
 * `supabase/migrations/20261025130000_greek_occurrences_text_base.sql` from the
 * same derivation. The output is deterministic: re-running on unchanged
 * TAGNT produces identical bytes, so a diff means the source changed and the
 * provenance claim (`scripts/lib/textus-receptus.ts`) must be re-reviewed.
 *
 * The TAGNT files are downloaded into `data/stepbible/` when absent, exactly
 * as `scripts/load-stepbible-greek.ts` does. They are CC BY 4.0 and are never
 * committed; only the 206 derived rows are written into the migration.
 */
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import {
  download,
  parseFile,
  resolveCollisions,
} from './load-stepbible-greek'
import {
  TR_ONLY_VERSES,
  TR_SOURCE,
  TR_TOTAL_TOKENS,
  extractTextusReceptusVerses,
  trInsertSql,
  type TrVerse,
} from './lib/textus-receptus'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const MIGRATION = 'supabase/migrations/20261025130000_greek_occurrences_text_base.sql'

const MIGRATION_HEADER = `-- Textus Receptus prose for the sixteen KJV-only verses, with provenance.
--
-- ${TR_SOURCE.name}
-- ${TR_SOURCE.url}
-- Edition: ${TR_SOURCE.edition}
-- Licence: ${TR_SOURCE.licence}
-- Retrieved: ${TR_SOURCE.retrieved}
--
-- WHY THIS IS A SEPARATE BASE
--
-- greek_occurrences is built from TAGNT, whose word stream prefers the critical
-- (Nestle-Aland) reading at every position. A verse no critical edition prints
-- therefore had no rows at all: the KJV reader saw English with silently absent
-- Greek. These sixteen verses are exactly the verses whose TAGNT stream is
-- entirely non-Nestle (see scripts/lib/textus-receptus.ts). Their 206 tokens are
-- all attested by TAGNT's TR edition (Scrivener 1894).
--
-- text_base makes the tradition explicit and verse-level:
--   'na'  the verse is carried by the critical text (its token stream is the
--         NA-preferred TAGNT amalgam, so individual positions may be attested
--         only by TR/Byz; the loader keeps those rather than leave a hole).
--   'tr'  no critical edition prints the verse; every token is TR.
--
-- Readers default to 'na' and a TR-only verse then serves nothing. A KJV or
-- traditional read must opt in to 'na-or-tr', which still prefers the critical
-- text wherever it exists (lib/bible/text-base.ts, selectTextBase).
--
-- APPLIED? This migration is committed but NOT applied by the author. The REST
-- key cannot run DDL, so it must be applied from the Supabase SQL editor or the
-- CLI. Apply it before deploying code that selects text_base.
--
-- The payload below is generated; do not hand-edit. Regenerate with
--   npx tsx scripts/extract-textus-receptus.ts --write
-- The drift test (tests/bible/textus-receptus.test.ts) re-derives the payload
-- from TAGNT and fails if this file and the source disagree.

alter table greek_occurrences
  add column if not exists text_base text not null default 'na';

alter table greek_occurrences
  drop constraint if exists greek_occurrences_text_base_check;
alter table greek_occurrences
  add constraint greek_occurrences_text_base_check check (text_base in ('na', 'tr'));

comment on column greek_occurrences.text_base is
  'Verse-level Greek tradition: na = carried by the critical text (NA-preferred TAGNT amalgam); tr = verse omitted by the critical text and supplied in full from TAGNT''s TR edition (Scrivener 1894).';

create index if not exists idx_greek_occurrences_verse_text_base
  on greek_occurrences (book, chapter, verse, text_base);

-- A database loaded before this column existed may already hold these verses
-- under the default. They are the same non-Nestle TAGNT stream, so re-tag them
-- rather than accept critical-text provenance for text the critical text omits.
update greek_occurrences
set text_base = 'tr'
where text_base = 'na'
  and (book, chapter, verse) in (
${TR_ONLY_VERSES.map((verse) => `    ('${verse.book}', ${verse.chapter}, ${verse.verse})`).join(',\n')}
  );

-- The sixteen verses, 206 tokens, each positions 1..N. Links come from
-- greek_words.strongs_number, the same key the loader uses.
`

const MIGRATION_FOOTER = `
-- Fail closed: the rows must be exactly the declared verses and counts.
do $$
declare
  bad text;
begin
  select string_agg(
           format('%s %s:%s expected %s rows, found %s', e.book, e.chapter, e.verse, e.tokens, coalesce(a.n, 0)),
           '; ' order by e.book, e.chapter, e.verse
         )
    into bad
    from (values
${TR_ONLY_VERSES.map((verse) => `      ('${verse.book}', ${verse.chapter}, ${verse.verse}, ${verse.tokens})`).join(',\n')}
    ) as e(book, chapter, verse, tokens)
    left join (
      select book, chapter, verse, count(*)::int as n
      from greek_occurrences
      where text_base = 'tr'
      group by book, chapter, verse
    ) as a using (book, chapter, verse)
   where a.n is distinct from e.tokens;

  if bad is not null then
    raise exception 'Textus Receptus rows do not match the declared verses: %', bad
      using hint = 'Re-run scripts/extract-textus-receptus.ts --write and apply the regenerated migration, or investigate why a verse has extra or missing rows.';
  end if;

  select string_agg(
           format('%s %s:%s positions %s..%s for %s rows', book, chapter, verse, lo, hi, n),
           '; ' order by book, chapter, verse
         )
    into bad
    from (
      select book, chapter, verse, count(*)::int as n,
             min(position) as lo, max(position) as hi
      from greek_occurrences
      where text_base = 'tr'
      group by book, chapter, verse
      having min(position) <> 1 or max(position) <> count(*) or count(distinct position) <> count(*)
    ) as bad_runs;

  if bad is not null then
    raise exception 'Textus Receptus rows are not contiguous 1..N runs: %', bad
      using hint = 'Every verse must store one row per token, positions 1..N with no repeats (lib/bible/occurrence-coverage.ts enforces the same invariant for the NA corpus).';
  end if;
end $$;

-- greek_words.frequency is intentionally not recomputed here. It counts
-- occurrences across the whole table; the next full run of
-- scripts/load-stepbible-greek.ts recomputes it with these rows included.
`

export function migrationSql(verses: readonly TrVerse[]): string {
  return `${MIGRATION_HEADER}\n${trInsertSql(verses)}\n${MIGRATION_FOOTER}`
}

async function tagntPaths(): Promise<string[]> {
  const cached = TR_SOURCE.files.map((name) => `${ROOT}data/stepbible/${name}`)
  const present = await Promise.all(
    cached.map(async (path) => {
      const info = await stat(path).catch(() => null)
      return info && info.size > 1_000_000 ? path : null
    }),
  )
  if (present.every((path): path is string => path !== null)) return present
  return download()
}

async function main() {
  const write = process.argv.includes('--write')
  const paths = await tagntPaths()
  const tokens = resolveCollisions(
    (await Promise.all(paths.map(async (path) => parseFile(await readFile(path, 'utf8'))))).flatMap(
      (file) => file.tokens,
    ),
  )
  const verses = extractTextusReceptusVerses(tokens)
  const total = verses.reduce((sum, verse) => sum + verse.words.length, 0)
  console.log(`TR-only verses: ${verses.length}, tokens: ${total} (declared ${TR_TOTAL_TOKENS})`)
  for (const verse of verses) {
    console.log(`  ${verse.reference}: ${verse.words.length} tokens, ${verse.words[0].form} … ${verse.words.at(-1)!.form}`)
  }
  if (total !== TR_TOTAL_TOKENS) throw new Error('Token total does not match the declared 206')

  if (!write) {
    console.log('PASS: the sixteen TR verses are present and contiguous.')
    return
  }

  const sql = migrationSql(verses)
  const target = `${ROOT}${MIGRATION}`
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, sql, 'utf8')
  console.log(`Wrote ${MIGRATION} (${sql.length} bytes)`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
}

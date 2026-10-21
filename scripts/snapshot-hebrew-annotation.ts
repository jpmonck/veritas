/**
 * Emit SQL that takes a durable backup of the curated Hebrew annotation.
 *
 * WHY THIS SCRIPT EXISTS
 *
 * hebrew_occurrences has 74 unpositioned legacy rows (word_index IS NULL,
 * wlc_id IS NULL) from the phase-1 import_hebrew_occurrences RPC. They are the
 * only copy of curated annotation that cannot be regenerated: syntax_role and
 * context_window on all 74, grammatical_analysis on 33, semantic_tags on none.
 * The WLC importer writes neither syntax_role nor grammatical_analysis.
 *
 * Two migrations are staged to port that annotation onto positioned twins and
 * then DELETE the emptied source rows:
 *
 *   supabase/migrations/20261021140000_reconcile_unpositioned_hebrew_occurrences.sql
 *   supabase/migrations/20261021150000_reconcile_unpositioned_hebrew_by_form.sql
 *
 * The database is not reachable from this task (the hosted credentials are
 * known-bad), so this script emits SQL instead of running it. A human pastes the
 * output into the Supabase SQL editor and takes the snapshot BEFORE applying
 * either migration. After the sources are deleted, the table created here is the
 * last database copy; the other recovery source is git (fb02517:
 * data/phase1/hebrew-occurrences.json, which scripts/restore-hebrew-annotation.ts
 * reads).
 *
 * WHAT IT CAPTURES
 *
 * Every row that is unpositioned OR carries a curated field:
 *
 *   word_index IS NULL
 *   OR syntax_role IS NOT NULL
 *   OR discourse_function IS NOT NULL
 *   OR grammatical_analysis IS NOT NULL
 *   OR cardinality(semantic_tags) > 0
 *   OR manuscript_variants IS NOT NULL
 *
 * Before the migrations that is the 74 legacy rows. After them it is the
 * positioned twins that received the curation, so running the script again is
 * still a complete snapshot rather than an empty one. Row ids are captured so a
 * restore can target a row by id while the row still exists.
 *
 * IDEMPOTENCE
 *
 * The table is created IF NOT EXISTS and rows are inserted only when their id
 * is absent. Running it twice never overwrites the first capture (a later run
 * cannot replace an earlier, pre-migration value) and never duplicates rows.
 *
 * WHY `position` IS CAPTURED BUT MUST NOT BE TRUSTED
 *
 * The curated `position` is not a 1-indexed word position. Genesis 15:6 says 6
 * for צְדָקָה, which is WLC token 5; Genesis 2:7 says 10 for נֶפֶשׁ, token 15;
 * Genesis 1:1 has two entries whose form is both אֱלֹהִים, while elohim is token
 * 3. It is preserved for provenance only. Restoring from it would put
 * annotation on the wrong word.
 *
 * Usage:
 *   npx tsx scripts/snapshot-hebrew-annotation.ts
 *   npx tsx scripts/snapshot-hebrew-annotation.ts --out=/tmp/backup.sql
 *   npx tsx scripts/snapshot-hebrew-annotation.ts --table=hebrew_annotation_backup
 */
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const DEFAULT_TABLE = 'hebrew_occurrences_annotation_backup_20261021'
const TABLE_PATTERN = /^[a-z_][a-z0-9_]*$/

interface Options {
  table: string
  out: string | null
}

function parseArgs(argv: string[]): Options {
  const options: Options = { table: DEFAULT_TABLE, out: null }
  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') {
      console.log(
        [
          'Usage: npx tsx scripts/snapshot-hebrew-annotation.ts [options]',
          '',
          'Emits SQL only; it does not connect to a database.',
          `  --table=<name>   backup table name (default ${DEFAULT_TABLE})`,
          '  --out=<file>     write the SQL to a file instead of stdout',
        ].join('\n'),
      )
      process.exit(0)
    } else if (arg.startsWith('--table=')) options.table = arg.slice('--table='.length)
    else if (arg.startsWith('--out=')) options.out = arg.slice('--out='.length)
    else {
      console.error(`unknown argument: ${arg}`)
      process.exit(2)
    }
  }
  if (!TABLE_PATTERN.test(options.table)) {
    console.error(
      `invalid table name "${options.table}": use lower-case letters, digits and underscores, starting with a letter or underscore`,
    )
    process.exit(2)
  }
  return options
}

function buildSql(table: string): string {
  const qualified = `public.${table}`
  const predicate = `(
       ho.word_index is null
       or ho.syntax_role is not null
       or ho.discourse_function is not null
       or ho.grammatical_analysis is not null
       or coalesce(cardinality(ho.semantic_tags), 0) > 0
       or ho.manuscript_variants is not null
     )`
  const columns = [
    'id',
    'hebrew_word_id',
    'book',
    'chapter',
    'verse',
    'word_index',
    'wlc_id',
    'form',
    'position',
    'passage',
    'syntax_role',
    'discourse_function',
    'context_window',
    'grammatical_analysis',
    'semantic_tags',
    'manuscript_variants',
    'captured_at',
  ]
  const selected = [
    'ho.id',
    'ho.hebrew_word_id',
    'ho.book',
    'ho.chapter',
    'ho.verse',
    'ho.word_index',
    'ho.wlc_id',
    'ho.form',
    'ho.position',
    'ho.passage',
    'ho.syntax_role',
    'ho.discourse_function',
    'ho.context_window',
    'ho.grammatical_analysis',
    'ho.semantic_tags',
    'ho.manuscript_variants',
    'now() as captured_at',
  ]

  return `-- Durable backup of the curated Hebrew annotation.
--
-- Run this BEFORE supabase/migrations/20261021140000 and
-- 20261021150000. Both migrations port annotation off the unpositioned
-- hebrew_occurrences rows and then delete those rows. The unpositioned rows are
-- the only copy of syntax_role (all of them), context_window (all) and
-- grammatical_analysis (33 of 74); the WLC importer writes none of them.
--
-- The recovery source after this table is the table itself, plus git:
--   git show fb02517:data/phase1/hebrew-occurrences.json
--   npx tsx scripts/restore-hebrew-annotation.ts
--
-- This script is idempotent. The table is created once; a second run only adds
-- ids it has not captured, so an earlier capture is never overwritten.
--
-- The \`position\` column is captured for provenance only. It is NOT a 1-indexed word
-- position (Genesis 15:6 says 6 for token 5; Genesis 2:7 says 10 for token 15)
-- and must not be used to choose a target row.

create table if not exists ${qualified} as
select
  ${selected.join(',\n  ')}
from public.hebrew_occurrences ho
where ${predicate};

-- The id index makes the append below conflict-free and gives a targeted restore
-- a key while the original row still exists.
create unique index if not exists ${table}_id_key
  on ${qualified} (id);

create index if not exists ${table}_reference_idx
  on ${qualified} (book, chapter, verse, word_index);

insert into ${qualified} (
  ${columns.join(',\n  ')}
)
select
  ${selected.join(',\n  ')}
from public.hebrew_occurrences ho
where ${predicate}
  and not exists (
    select 1
    from ${qualified} b
    where b.id = ho.id
  )
on conflict (id) do nothing;

-- VERIFICATION. Run this and confirm before applying the migrations:
--
--   backup_rows                  rows now protected
--   backup_unpositioned          legacy rows captured (expected 74 before the migrations)
--   backup_positioned            positioned twins captured (expected 0 before them)
--   backup_syntax_role           rows carrying syntax_role
--   backup_context_window        rows carrying context_window
--   backup_grammatical_analysis  rows carrying grammatical_analysis (expected 33 before:
--                                only one row of each duplicated pair, the newer import,
--                                was stored with it)
--   backup_semantic_tags         rows with a non-empty semantic_tags array (expected 0)
--   annotated_not_captured       annotated source rows still missing from the backup
--                                (must be 0; if not, re-run the script)
--   unpositioned_not_captured    unpositioned source rows still missing from the backup
--                                (must be 0; if not, re-run the script)
select
  (select count(*) from ${qualified}) as backup_rows,
  (select count(*) from ${qualified} where word_index is null) as backup_unpositioned,
  (select count(*) from ${qualified} where word_index is not null) as backup_positioned,
  (select count(*) from ${qualified} where syntax_role is not null) as backup_syntax_role,
  (select count(*) from ${qualified} where context_window is not null) as backup_context_window,
  (select count(*) from ${qualified} where grammatical_analysis is not null) as backup_grammatical_analysis,
  (select count(*) from ${qualified} where coalesce(cardinality(semantic_tags), 0) > 0) as backup_semantic_tags,
  (select count(*) from ${qualified} where manuscript_variants is not null) as backup_manuscript_variants,
  (
    select count(*)
    from public.hebrew_occurrences ho
    where ${predicate}
      and not exists (select 1 from ${qualified} b where b.id = ho.id)
  ) as annotated_not_captured,
  (
    select count(*)
    from public.hebrew_occurrences ho
    where ho.word_index is null
      and not exists (select 1 from ${qualified} b where b.id = ho.id)
  ) as unpositioned_not_captured,
  (select min(captured_at) from ${qualified}) as first_captured_at,
  (select max(captured_at) from ${qualified}) as last_captured_at;

-- Per-book view of what is protected, for a human sanity check against the
-- 74 unpositioned rows (Genesis, Isaiah, Leviticus, Deuteronomy, Exodus and
-- Psalms carry the curated entries).
select
  book,
  count(*) as captured_rows,
  count(*) filter (where word_index is null) as unpositioned_rows,
  count(*) filter (where syntax_role is not null) as syntax_role_rows,
  count(*) filter (where grammatical_analysis is not null) as grammatical_analysis_rows
from ${qualified}
group by book
order by book;

-- A targeted restore works by id only while the row still exists:
--
--   update public.hebrew_occurrences t
--   set syntax_role = coalesce(t.syntax_role, b.syntax_role),
--       discourse_function = coalesce(t.discourse_function, b.discourse_function),
--       context_window = coalesce(t.context_window, b.context_window),
--       grammatical_analysis = coalesce(t.grammatical_analysis, b.grammatical_analysis),
--       semantic_tags = coalesce(t.semantic_tags, b.semantic_tags),
--       manuscript_variants = coalesce(t.manuscript_variants, b.manuscript_variants)
--   from ${qualified} b
--   where b.id = t.id;
--
-- Once 20261021140000/20261021150000 have deleted the sources, their ids are
-- gone and the restore must resolve the annotation onto positioned twins:
-- scripts/restore-hebrew-annotation.ts does that from the pointed WLC form and
-- never from \`position\`.
--
-- Keep this table until the verification SELECT above reports
-- annotated_not_captured = 0 and unpositioned_not_captured = 0 and the
-- post-migration audit looks right. Dropping it is a deliberate, separate act.
`
}

function main(): void {
  const options = parseArgs(process.argv.slice(2))
  const sql = buildSql(options.table)
  if (options.out) {
    const path = resolve(process.cwd(), options.out)
    writeFileSync(path, sql, 'utf8')
    console.error(`SQL written to ${path}`)
    console.error('Nothing was executed. Paste the file into the Supabase SQL editor.')
    return
  }
  process.stdout.write(sql)
}

try {
  main()
} catch (error) {
  console.error(`snapshot-hebrew-annotation: ${(error as Error).message}`)
  process.exit(1)
}

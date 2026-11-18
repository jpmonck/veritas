/**
 * Apply `20261027100000_hebrew_lexicon_state_and_aramaic_union.sql` to a real
 * Postgres instance and assert what the views do.
 *
 * WHY THIS EXISTS
 *
 * `migration-contract.test.ts` can only grep the SQL text: it would pass on a
 * file that names a column that does not exist, on a view that returns an empty
 * run, or on a verification block that never fires. Those are exactly the
 * failures the person applying the migration by hand would discover last. This
 * test starts a throwaway cluster, applies the migration twice, queries both
 * views, and proves the migration rolls back when the union is broken.
 *
 * SKIPPED WHEN THE BINARIES ARE ABSENT
 *
 * `initdb`/`pg_ctl`/`psql` are not a project dependency. When they are not on
 * PATH the whole file is skipped with a message rather than silently passing: a
 * skip in the report is honest, a fake green is not.
 *
 * `security_invoker` is a Postgres 15+ view reloption. Supabase runs 15+, so on
 * a 14.x server (the Homebrew default on this machine) the clause is stripped
 * for this run and the version is reported. Everything else — the tables,
 * constraints, both view bodies, the verification block, idempotency, and the
 * fail-closed cases — runs as written.
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const MIGRATION_PATH = resolve(
  process.cwd(),
  'supabase/migrations/20261027100000_hebrew_lexicon_state_and_aramaic_union.sql',
)

/** The later view, applied on top to name the mixed-plan state. */
const PARTIALLY_LINKED_PATH = resolve(
  process.cwd(),
  'supabase/migrations/20261118070000_hebrew_lexicon_states_partially_linked.sql',
)

const HAVE_BINARIES = ['initdb', 'pg_ctl', 'psql'].every(
  (binary) => spawnSync('which', [binary], { encoding: 'utf8' }).status === 0,
)

/** The columns the migration touches, with the live DDL's types and cascades. */
const SCHEMA = `
create extension if not exists pgcrypto;

create table public.hebrew_words (
  id uuid default gen_random_uuid() primary key,
  strongs_number text unique,
  lemma text,
  definition text
);
create table public.aramaic_words (
  id uuid default gen_random_uuid() primary key,
  strongs_number text unique,
  lemma text,
  definition text
);
create table public.hebrew_occurrences (
  id uuid default gen_random_uuid() primary key,
  hebrew_word_id uuid references public.hebrew_words(id) on delete cascade,
  passage text not null,
  book text not null,
  chapter integer not null,
  verse integer not null,
  form text not null,
  morphological_code text,
  word_index integer,
  context_window text
);
create table public.aramaic_occurrences (
  id uuid default gen_random_uuid() primary key,
  aramaic_word_id uuid references public.aramaic_words(id) on delete cascade,
  strongs_number text,
  passage text not null,
  book text not null,
  chapter integer not null,
  verse integer not null,
  form text not null,
  morphological_code text,
  word_index integer,
  context_window text
);
`

const LEXICON = `
insert into public.hebrew_words (id, strongs_number, lemma, definition) values
  ('00000000-0000-0000-0000-000000000001', 'H9002', '/וְ', 'and'),
  ('00000000-0000-0000-0000-000000000002', 'H9005', '/ל', 'to/for'),
  ('00000000-0000-0000-0000-000000000003', 'H9033', 'וֹ', 'him'),
  ('00000000-0000-0000-0000-000000000004', 'H4428', 'מֶלֶךְ', 'king'),
  ('00000000-0000-0000-0000-000000000005', 'H1841', 'דָּנִיֵּאל', 'Daniel');
insert into public.aramaic_words (id, strongs_number, lemma, definition) values
  ('00000000-0000-0000-0000-000000000011', 'H1841', 'דָּנִיֵּאל', 'Daniel');
`

/**
 * Daniel 2:4 and 2:5, chosen so the four gap causes are distinguishable: four
 * Hebrew words before the Aramaic starts, an Aramaic word with no aramaic_words
 * row, an unlinked Aramaic bound form, an unlinked Hebrew clitic chain, a
 * standalone run that is contiguous but short, and an unpositioned legacy row.
 */
const CORPUS = `
insert into public.hebrew_occurrences (hebrew_word_id, passage, book, chapter, verse, form, morphological_code, word_index)
select '00000000-0000-0000-0000-000000000004', 'Daniel 2:4', 'Daniel', 2, 4, 'מֶלֶךְ', 'HNcmsa', g
from generate_series(1, 4) g;
insert into public.hebrew_occurrences (hebrew_word_id, passage, book, chapter, verse, form, morphological_code, word_index)
values ('00000000-0000-0000-0000-000000000005', 'Daniel 2:4', 'Daniel', 2, 4, 'דָּנִיֵּאל', 'ANp', 5),
       (null, 'Daniel 2:4', 'Daniel', 2, 4, 'לִ֑/י', 'AR/Sp1cs', 6),
       (null, 'Daniel 2:4', 'Daniel', 2, 4, 'וְ/ל֖/וֹ', 'HC/R/Sp3ms', 7);
insert into public.aramaic_occurrences (aramaic_word_id, strongs_number, passage, book, chapter, verse, form, morphological_code, word_index)
select '00000000-0000-0000-0000-000000000011', 'H1841', 'Daniel 2:4', 'Daniel', 2, 4, 'דָּנִיֵּאל', 'ANp', g
from generate_series(5, 12) g;
insert into public.hebrew_occurrences (hebrew_word_id, passage, book, chapter, verse, form, morphological_code, word_index)
values ('00000000-0000-0000-0000-000000000005', 'Daniel 2:5', 'Daniel', 2, 5, 'דָּנִיֵּאל', 'ANp', 1),
       ('00000000-0000-0000-0000-000000000005', 'Daniel 2:5', 'Daniel', 2, 5, 'דָּנִיֵּאל', 'ANp', 2),
       ('00000000-0000-0000-0000-000000000005', 'Daniel 2:5', 'Daniel', 2, 5, 'דָּנִיֵּאל', 'ANp', 3);
insert into public.aramaic_occurrences (aramaic_word_id, strongs_number, passage, book, chapter, verse, form, morphological_code, word_index)
values ('00000000-0000-0000-0000-000000000011', 'H1841', 'Daniel 2:5', 'Daniel', 2, 5, 'דָּנִיֵּאל', 'ANp', 1),
       ('00000000-0000-0000-0000-000000000011', 'H1841', 'Daniel 2:5', 'Daniel', 2, 5, 'דָּנִיֵּאל', 'ANp', 2);
insert into public.aramaic_occurrences (aramaic_word_id, strongs_number, passage, book, chapter, verse, form, morphological_code, word_index)
values ('00000000-0000-0000-0000-000000000011', 'H1841', 'Daniel 2:4', 'Daniel', 2, 4, 'דָּנִיֵּאל', 'ANp', null);
`

let dataDir = ''
let workDir = ''
let socketDir = ''
let port = 0
let serverVersion = 0
let migrationSql = ''

function pgEnv(): NodeJS.ProcessEnv {
  return { ...process.env, PGCLIENTENCODING: 'UTF8' }
}

function runPsql(args: readonly string[], db = 'postgres', allowFailure = false) {
  const result = spawnSync(
    'psql',
    ['-h', socketDir, '-p', String(port), '-U', 'postgres', '-d', db, '-tA', ...args],
    { encoding: 'utf8', env: pgEnv() },
  )
  if (!allowFailure && result.status !== 0) {
    throw new Error(`psql ${args.join(' ')} failed: ${result.stderr || result.stdout}`)
  }
  return {
    status: result.status,
    stdout: result.stdout ?? '',
    output: `${result.stdout ?? ''}\n${result.stderr ?? ''}`,
  }
}

function psql(args: readonly string[], db = 'postgres'): string {
  return runPsql(args, db).stdout.trim()
}

function runFile(file: string, db = 'postgres', allowFailure = false) {
  return runPsql(['-v', 'ON_ERROR_STOP=1', '-f', file], db, allowFailure)
}

function applyMigration(db = 'postgres', allowFailure = false) {
  const file = join(workDir, 'migration.sql')
  writeFileSync(file, migrationSql)
  return runFile(file, db, allowFailure)
}

/** Create an empty database with the fixture schema, corpus and lexicon. */
function seedDatabase(name: string, corpus = true): void {
  runPsql(['-c', `create database ${name}`])
  const schema = join(workDir, `${name}-schema.sql`)
  writeFileSync(schema, `${SCHEMA}\n${LEXICON}\n${corpus ? CORPUS : ''}`)
  const result = runFile(schema, name)
  if (result.status !== 0) throw new Error(`seeding ${name} failed: ${result.output}`)
}

describe.skipIf(!HAVE_BINARIES)('20261027100000 applied to a real Postgres', () => {
  beforeAll(() => {
    dataDir = mkdtempSync(join(tmpdir(), 'veritas-pg-data-'))
    workDir = mkdtempSync(join(tmpdir(), 'veritas-pg-work-'))
    socketDir = join(workDir, 'sock')
    port = 55000 + Math.floor(Math.random() * 2000)

    execFileSync('initdb', ['-D', dataDir, '-U', 'postgres', '-A', 'trust', '--locale=C', '-E', 'UTF8'], {
      encoding: 'utf8',
      env: pgEnv(),
    })
    mkdirSync(socketDir)
    execFileSync(
      'pg_ctl',
      [
        '-D',
        dataDir,
        '-o',
        `-k ${socketDir} -p ${port} -c listen_addresses=''`,
        '-l',
        join(workDir, 'server.log'),
        'start',
        '-w',
      ],
      { encoding: 'utf8' },
    )

    serverVersion = Number(psql(['-c', 'show server_version_num']))
    const raw = readFileSync(MIGRATION_PATH, 'utf8')
    migrationSql = serverVersion >= 150000 ? raw : raw.replaceAll('with (security_invoker = true)', '')
    seedDatabase('veritas')
    console.log(
      `postgres ${serverVersion}` +
        (serverVersion >= 150000 ? '' : ' (<15: security_invoker stripped for this run)'),
    )
  }, 120_000)

  afterAll(() => {
    if (dataDir) spawnSync('pg_ctl', ['-D', dataDir, '-m', 'immediate', 'stop'], { encoding: 'utf8' })
    for (const dir of [dataDir, workDir]) {
      if (dir) rmSync(dir, { recursive: true, force: true })
    }
  })

  it('applies, is re-runnable, and creates all three objects', () => {
    expect(applyMigration('veritas').status).toBe(0)
    expect(applyMigration('veritas').status).toBe(0)

    expect(psql(['-c', "select to_regclass('public.hebrew_occurrence_morphemes') is not null"], 'veritas')).toBe('t')
    expect(psql(['-c', "select to_regclass('public.hebrew_occurrence_lexicon_states') is not null"], 'veritas')).toBe('t')
    expect(psql(['-c', "select to_regclass('public.aramaic_occurrence_union') is not null"], 'veritas')).toBe('t')
  })

  it('makes the union a contiguous 1..N verse and drops unpositioned rows', () => {
    const rows = psql(
      [
        '-c',
        `select chapter || ':' || verse || ':' || word_index || ':' || origin
           from public.aramaic_occurrence_union
          order by chapter, verse, word_index`,
      ],
      'veritas',
    )
      .split('\n')
      .filter(Boolean)

    expect(rows).toEqual([
      '2:4:1:backfill',
      '2:4:2:backfill',
      '2:4:3:backfill',
      '2:4:4:backfill',
      '2:4:5:primary',
      '2:4:6:primary',
      '2:4:7:primary',
      '2:4:8:primary',
      '2:4:9:primary',
      '2:4:10:primary',
      '2:4:11:primary',
      '2:4:12:primary',
      '2:5:1:primary',
      '2:5:2:primary',
      '2:5:3:backfill',
    ])
  })

  it('says unclassified until the backfill runs, then reflects the stored morphemes', () => {
    const status = () =>
      psql(
        [
          '-c',
          `select lexicon_status || ':' || morpheme_count || ':' || linked_morpheme_count
             from public.hebrew_occurrence_lexicon_states
            where chapter = 2 and verse = 4 and word_index = 7`,
        ],
        'veritas',
      )

    expect(status()).toBe('unclassified:0:0')

    psql(
      [
        '-c',
        `insert into public.hebrew_occurrence_morphemes
           (occurrence_id, morpheme_index, surface, morph_code, role, candidate_strongs, hebrew_word_id, state)
         select id, 1, 'וְ', 'HC', 'conjunction', 'H9002', '00000000-0000-0000-0000-000000000001'::uuid, 'linked'
           from public.hebrew_occurrences where chapter = 2 and verse = 4 and word_index = 7
         union all
         select id, 2, 'ל֖', 'R', 'preposition', 'H9005', '00000000-0000-0000-0000-000000000002'::uuid, 'linked'
           from public.hebrew_occurrences where chapter = 2 and verse = 4 and word_index = 7
         union all
         select id, 3, 'וֹ', 'Sp3ms', 'suffix_pronoun', 'H9033', '00000000-0000-0000-0000-000000000003'::uuid, 'linked'
           from public.hebrew_occurrences where chapter = 2 and verse = 4 and word_index = 7`,
      ],
      'veritas',
    )

    expect(status()).toBe('morpheme_linked:3:3')
  })

  it('reports a partial write as unresolved, never as morpheme_linked', () => {
    const status = () =>
      psql(
        [
          '-c',
          `select lexicon_status || ':' || morpheme_count || ':' || linked_morpheme_count
             from public.hebrew_occurrence_lexicon_states
            where chapter = 2 and verse = 4 and word_index = 7`,
        ],
        'veritas',
      )

    // One of the three named morphemes has no child row yet: the remaining two
    // both resolve, and calling that "morpheme_linked" would present an
    // incomplete split as complete.
    psql(
      [
        '-c',
        `delete from public.hebrew_occurrence_morphemes m
          using public.hebrew_occurrences o
          where m.occurrence_id = o.id and o.chapter = 2 and o.verse = 4
            and o.word_index = 7 and m.morpheme_index = 3`,
      ],
      'veritas',
    )
    expect(status()).toBe('unresolved:2:2')

    psql(
      [
        '-c',
        `insert into public.hebrew_occurrence_morphemes
           (occurrence_id, morpheme_index, surface, morph_code, role, candidate_strongs, hebrew_word_id, state)
         select id, 3, 'וֹ', 'Sp3ms', 'suffix_pronoun', 'H9033',
                '00000000-0000-0000-0000-000000000003'::uuid, 'linked'
           from public.hebrew_occurrences where chapter = 2 and verse = 4 and word_index = 7`,
      ],
      'veritas',
    )
    expect(status()).toBe('morpheme_linked:3:3')
  })

  it('fails closed on a mixed plan instead of claiming the components resolve', () => {
    psql(
      [
        '-c',
        `update public.hebrew_occurrence_morphemes m
            set state = 'no_lexicon_entry', hebrew_word_id = null
           from public.hebrew_occurrences o
          where m.occurrence_id = o.id and o.chapter = 2 and o.verse = 4
            and o.word_index = 7 and m.morpheme_index = 3`,
      ],
      'veritas',
    )
    expect(
      psql(
        [
          '-c',
          `select lexicon_status from public.hebrew_occurrence_lexicon_states
            where chapter = 2 and verse = 4 and word_index = 7`,
        ],
        'veritas',
      ),
    ).toBe('unresolved')

    psql(
      [
        '-c',
        `update public.hebrew_occurrence_morphemes m
            set state = 'linked',
                hebrew_word_id = '00000000-0000-0000-0000-000000000003'::uuid
           from public.hebrew_occurrences o
          where m.occurrence_id = o.id and o.chapter = 2 and o.verse = 4
            and o.word_index = 7 and m.morpheme_index = 3`,
      ],
      'veritas',
    )
  })

  it('still says no_lexicon_entry when every named component has no entry', () => {
    // Daniel 2:4 word 6 is the Aramaic clitic `לִ֑/י` (AR/Sp1cs): two named
    // components, no numbered entry in aramaic_words, so the absence is real.
    psql(
      [
        '-c',
        `insert into public.hebrew_occurrence_morphemes
           (occurrence_id, morpheme_index, surface, morph_code, role, candidate_strongs, hebrew_word_id, state)
         select id, 1, 'לִ֑', 'AR', 'preposition', null, null::uuid, 'no_lexicon_entry'
           from public.hebrew_occurrences where chapter = 2 and verse = 4 and word_index = 6
         union all
         select id, 2, 'י', 'Sp1cs', 'suffix_pronoun', null, null::uuid, 'no_lexicon_entry'
           from public.hebrew_occurrences where chapter = 2 and verse = 4 and word_index = 6`,
      ],
      'veritas',
    )
    expect(
      psql(
        [
          '-c',
          `select lexicon_status || ':' || morpheme_count || ':' || linked_morpheme_count
             from public.hebrew_occurrence_lexicon_states
            where chapter = 2 and verse = 4 and word_index = 6`,
        ],
        'veritas',
      ),
    ).toBe('no_lexicon_entry:2:0')
  })

  it('rolls back and creates nothing when the union has a duplicate position', () => {
    seedDatabase('broken_duplicate', false)
    psql(
      [
        '-c',
        `${CORPUS}
         insert into public.hebrew_occurrences
           (hebrew_word_id, passage, book, chapter, verse, form, morphological_code, word_index)
         values ('00000000-0000-0000-0000-000000000005', 'Daniel 2:5', 'Daniel', 2, 5, 'דָּנִיֵּאל', 'ANp', 4),
                ('00000000-0000-0000-0000-000000000005', 'Daniel 2:5', 'Daniel', 2, 5, 'דָּנִיֵּאל', 'ANp', 4);`,
      ],
      'broken_duplicate',
    )

    const failed = applyMigration('broken_duplicate', true)
    expect(failed.status).not.toBe(0)
    expect(failed.output).toMatch(/duplicate positions/)
    // The transaction rolled back: not one object from the migration survives.
    expect(psql(['-c', "select to_regclass('public.hebrew_occurrence_morphemes') is null"], 'broken_duplicate')).toBe('t')
    expect(psql(['-c', "select to_regclass('public.aramaic_occurrence_union') is null"], 'broken_duplicate')).toBe('t')
  })

  it('rolls back and creates nothing when the union has a hole', () => {
    seedDatabase('broken_hole', false)
    psql(
      [
        '-c',
        `${CORPUS}
         delete from public.hebrew_occurrences
          where book = 'Daniel' and chapter = 2 and verse = 5 and word_index = 3;
         insert into public.hebrew_occurrences
           (hebrew_word_id, passage, book, chapter, verse, form, morphological_code, word_index)
         values ('00000000-0000-0000-0000-000000000005', 'Daniel 2:5', 'Daniel', 2, 5, 'דָּנִיֵּאל', 'ANp', 5);`,
      ],
      'broken_hole',
    )

    const failed = applyMigration('broken_hole', true)
    expect(failed.status).not.toBe(0)
    expect(failed.output).toMatch(/not a contiguous 1\.\.N run/)
    expect(psql(['-c', "select to_regclass('public.aramaic_occurrence_union') is null"], 'broken_hole')).toBe('t')
  })

  it('does not renumber or rewrite the occurrence rows', () => {
    // The child table is all the migration adds to the corpus; the parent rows
    // keep their positions and forms.
    expect(
      psql(
        [
          '-c',
          `select count(*) || ':' || count(distinct word_index)
             from public.hebrew_occurrences
            where book = 'Daniel' and chapter = 2 and verse = 4`,
        ],
        'veritas',
      ),
    ).toBe('7:7')
  })

  it('names a mixed plan partially_linked once the newer view replaces the old one', () => {
    // Daniel 2:4 word 6 (`לִ֑/י`) still holds the two no-entry components the
    // previous test wrote. Resolving one of them makes the plan mixed: one
    // linked part, one known absence. The base view can only call that
    // `unresolved`, which reads as a suspected import gap.
    const status = () =>
      psql(
        [
          '-c',
          `select lexicon_status || ':' || morpheme_count || ':' || linked_morpheme_count
             from public.hebrew_occurrence_lexicon_states
            where chapter = 2 and verse = 4 and word_index = 6`,
        ],
        'veritas',
      )

    psql(
      [
        '-c',
        `update public.hebrew_occurrence_morphemes m
            set state = 'linked',
                hebrew_word_id = '00000000-0000-0000-0000-000000000002'::uuid
           from public.hebrew_occurrences o
          where m.occurrence_id = o.id and o.chapter = 2 and o.verse = 4
            and o.word_index = 6 and m.morpheme_index = 1`,
      ],
      'veritas',
    )
    expect(status()).toBe('unresolved:2:1')

    const raw = readFileSync(PARTIALLY_LINKED_PATH, 'utf8')
    const file = join(workDir, 'partially-linked.sql')
    writeFileSync(
      file,
      serverVersion >= 150000 ? raw : raw.replaceAll('with (security_invoker = true)', ''),
    )

    expect(runFile(file, 'veritas').status).toBe(0)
    expect(status()).toBe('partially_linked:2:1')

    // Re-runnable, and it does not disturb the states the base view could
    // already name.
    expect(runFile(file, 'veritas').status).toBe(0)
    expect(status()).toBe('partially_linked:2:1')
    expect(
      psql(
        [
          '-c',
          `select lexicon_status from public.hebrew_occurrence_lexicon_states
            where chapter = 2 and verse = 4 and word_index = 7`,
        ],
        'veritas',
      ),
    ).toBe('morpheme_linked')
  })
})

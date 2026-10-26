import { describe, expect, it } from 'vitest'

import {
  assertReadOnlyCatalogQuery,
  generateSql,
  MigrationParser,
  reportFromCatalogRows,
  type MigrationModel,
} from '@/scripts/reconcile-migration-ledger'

/**
 * Guards the constraint half of `parseAlterTable` in the migration reconciler.
 *
 * A named CHECK constraint is a pg_constraint row with no backing index, so the
 * index probe the parser already used for UNIQUE/PRIMARY KEY cannot see it. The
 * old parser dropped the `add constraint ... check` statement with a warning and
 * kept only the preceding `drop`, which left the model demanding that the
 * constraint be absent. The migration that introduced
 * `greek_occurrences_text_base_check` therefore produced a query that never
 * asked whether the constraint existed.
 *
 * These tests exercise the parser directly; no database is involved.
 */

function parse(sql: string): MigrationParser {
  const parser = new MigrationParser('20261025130000_greek_occurrences_text_base.sql')
  parser.parse(sql)
  parser.finalize()
  return parser
}

const ADD_CHECK = `
alter table greek_occurrences
  add constraint greek_occurrences_text_base_check
  check (text_base in ('na', 'tr'));
`

const DROP_CHECK = `
alter table greek_occurrences
  drop constraint if exists greek_occurrences_text_base_check;
`

describe('reconcile-migration-ledger constraint parsing', () => {
  it('models a named CHECK constraint as expected to exist', () => {
    const parser = parse(ADD_CHECK)

    expect([...parser.objects.values()]).toMatchObject([
      {
        kind: 'constraint',
        schema: null,
        table: 'greek_occurrences',
        name: 'greek_occurrences_text_base_check',
        expected: true,
        note: 'check constraint',
      },
    ])
    expect(parser.warnings).toEqual([])
  })

  it('lets a re-added CHECK constraint win over its preceding drop', () => {
    const parser = parse(`${DROP_CHECK}${ADD_CHECK}`)
    const objects = [...parser.objects.values()]

    // The bug: the drop was kept and the add discarded, leaving expected false.
    expect(objects).toHaveLength(1)
    expect(objects[0]).toMatchObject({
      kind: 'constraint',
      table: 'greek_occurrences',
      name: 'greek_occurrences_text_base_check',
      expected: true,
    })
  })

  it('still treats a drop-only constraint as expected to be absent', () => {
    const parser = parse(DROP_CHECK)

    expect([...parser.objects.values()]).toMatchObject([
      {
        kind: 'constraint',
        schema: null,
        table: 'greek_occurrences',
        name: 'greek_occurrences_text_base_check',
        expected: false,
        note: 'constraint dropped by this migration',
      },
    ])
  })

  it('keeps the existing UNIQUE constraint behaviour', () => {
    const parser = parse(`
      alter table greek_occurrences
        add constraint greek_occurrences_strongs_book_chapter_verse_key
        unique (strongs_number, book, chapter, verse);
    `)

    expect([...parser.objects.values()]).toMatchObject([
      {
        kind: 'index',
        schema: null,
        name: 'greek_occurrences_strongs_book_chapter_verse_key',
        expected: true,
        note: 'index backing constraint greek_occurrences_strongs_book_chapter_verse_key',
      },
    ])
  })

  it('keeps drop-then-readd of a UNIQUE constraint expected to exist', () => {
    const parser = parse(`
      alter table aramaic_occurrences
        drop constraint if exists aramaic_occurrences_unique;
      alter table aramaic_occurrences
        add constraint aramaic_occurrences_unique
        unique (aramaic_word_id, book, chapter, verse, wlc_id);
    `)

    expect([...parser.objects.values()]).toMatchObject([
      {
        kind: 'index',
        name: 'aramaic_occurrences_unique',
        expected: true,
      },
    ])
  })

  it('keeps add-then-drop of a UNIQUE constraint expected to be absent', () => {
    const parser = parse(`
      alter table aramaic_occurrences
        add constraint aramaic_occurrences_unique unique (aramaic_word_id);
      alter table aramaic_occurrences
        drop constraint if exists aramaic_occurrences_unique;
    `)

    expect([...parser.objects.values()]).toMatchObject([
      {
        kind: 'constraint',
        table: 'aramaic_occurrences',
        name: 'aramaic_occurrences_unique',
        expected: false,
      },
    ])
  })

  it('still warns about constraint kinds it cannot model', () => {
    const parser = parse(`
      alter table greek_occurrences
        add constraint greek_occurrences_word_fk
        foreign key (greek_word_id) references greek_words (id);
    `)

    expect([...parser.objects.values()]).toEqual([])
    expect(parser.warnings).toHaveLength(1)
    expect(parser.warnings[0]).toContain('constraint without an existence check was skipped')
  })

  it('emits a pg_constraint probe for the check constraint', () => {
    const parser = parse(ADD_CHECK)
    const model: MigrationModel = {
      version: '20261025130000',
      name: 'greek_occurrences_text_base',
      file: '20261025130000_greek_occurrences_text_base.sql',
      objects: [...parser.objects.values()],
      warnings: parser.warnings,
      unrecognized: parser.unrecognized,
      parseError: null,
      statementCount: parser.statementCount,
      hasDataStatements: parser.hasDataStatements,
      hasDoBlock: parser.hasDoBlock,
    }

    const sql = generateSql([model])

    // Without this branch the emitter falls through to `else false`, which would
    // report every check constraint as missing.
    expect(sql).toContain(
      "when 'constraint' then exists (select 1 from pg_catalog.pg_constraint",
    )
    expect(sql).toContain('r.relname = table_name and c.conname = bare_name')
    expect(sql).toContain("'constraint|public|greek_occurrences|greek_occurrences_text_base_check'")
    expect(sql).toMatch(/greek_occurrences_text_base_check'.*true::boolean/)
  })
})

/**
 * `--run`: the mode a scheduled job uses when it cannot paste a result back.
 *
 * These tests do not connect to a database. They pin the two properties that
 * make the mode safe to schedule: the generated query is a single SELECT, and
 * pg's result rows classify through the same code as the paste-back path (so
 * the two modes cannot drift).
 */

function modelFrom(sql: string): MigrationModel {
  const parser = parse(sql)
  return {
    version: '20260101000000',
    name: 'probe',
    file: '20260101000000_probe.sql',
    objects: [...parser.objects.values()],
    warnings: parser.warnings,
    unrecognized: parser.unrecognized,
    parseError: null,
    statementCount: parser.statementCount,
    hasDataStatements: parser.hasDataStatements,
    hasDoBlock: parser.hasDoBlock,
  }
}

function catalogRow(
  objectKey: string,
  exists: boolean,
  objectType = 'extension',
  objectName = 'pgcrypto',
): Record<string, unknown> {
  return {
    version: '20260101000000',
    migration: '20260101000000_probe.sql',
    object_type: objectType,
    object_name: objectName,
    expected_exists: true,
    object_key: objectKey,
    exists,
  }
}

describe('reconcile-migration-ledger --run', () => {
  it('accepts the generated catalog query as one read-only statement', () => {
    const sql = generateSql([modelFrom('create extension if not exists pgcrypto;')])

    expect(() => assertReadOnlyCatalogQuery(sql)).not.toThrow()
  })

  it('rejects a query that is not a single SELECT', () => {
    expect(() => assertReadOnlyCatalogQuery('delete from greek_occurrences')).toThrow(
      /WITH or SELECT/,
    )
    expect(() =>
      assertReadOnlyCatalogQuery('select 1; delete from greek_occurrences'),
    ).toThrow(/single statement/)
  })

  it('classifies pg result rows exactly like a pasted-back result', () => {
    const model = modelFrom('create extension if not exists pgcrypto;')

    const report = reportFromCatalogRows([model], [catalogRow('extension||pgcrypto', true)])

    expect(report).toContain('APPLIED')
    expect(report).toContain('20260101000000_probe.sql')
    // The backfill is printed for a human; `--run` never executes it.
    expect(report).toContain('Ledger backfill for the 1 APPLIED migration(s)')
  })

  it('reports NOT_APPLIED and UNKNOWN instead of rounding them up', () => {
    const absent = reportFromCatalogRows(
      [modelFrom('create extension if not exists pgcrypto;')],
      [catalogRow('extension||pgcrypto', false)],
    )
    expect(absent).toContain('NOT_APPLIED')

    const missing = reportFromCatalogRows(
      [modelFrom('create extension if not exists pgcrypto;')],
      [],
    )
    expect(missing).toContain('UNKNOWN')
  })

  it('reports PARTIAL when only some of a migration is present', () => {
    const model = modelFrom('create table public.audit_probe (id int);')

    const report = reportFromCatalogRows([model], [
      catalogRow('table|public|audit_probe', true, 'table', 'public.audit_probe'),
      catalogRow('column|public|audit_probe|id', false, 'column', 'public.audit_probe.id'),
    ])

    expect(report).toContain('PARTIAL')
  })
})

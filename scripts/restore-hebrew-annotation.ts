/**
 * Restore the curated Hebrew annotation onto its positioned occurrence rows.
 *
 * WHY THIS SCRIPT EXISTS
 *
 * The annotation on the 74 unpositioned hebrew_occurrences rows (word_index IS
 * NULL) is the only copy that exists: syntax_role and context_window on all 74,
 * grammatical_analysis on 33. The WLC importer writes neither syntax_role nor
 * grammatical_analysis, and the two staged migrations
 * (20261021140000, 20261021150000) port the annotation onto positioned twins
 * and DELETE the unpositioned sources. If a port is wrong, partially applied, or
 * the rows are lost in some other way, this is the tool that puts the curated
 * text back.
 *
 * RECOVERY SOURCE
 *
 * Not a file in the working tree. data/phase1/hebrew-occurrences.json was
 * removed in 7ef6949 and survives only in history; `git show
 * fb02517:data/phase1/hebrew-occurrences.json` yields 41 entries, and every one
 * has book, chapter, verse, passage, form, strongs_number, position,
 * syntax_role, context_window and grammatical_analysis. That is richer than the
 * database (grammatical_analysis on only 33 of 74 rows), so it is a complete
 * restore source. The JSON is read from git at run time and is never copied into
 * the repository.
 *
 * HOW AN ENTRY IS RESOLVED
 *
 * Vowel-sensitive form match within a verse, first. The literal reference and,
 * when VerseMap.xml maps it, its WLC reading are both searched. Exactly one
 * vowel-identical token resolves the entry; zero or more than one is reported
 * ambiguous and emits nothing. The pointed WLC token is printed as proof.
 *
 * `position` is never used to select: it is a curator guess that disagrees with
 * the pointed form in 11 of the 41 entries (Genesis 15:6 says 6, the word is
 * token 5; Genesis 2:7 says 10, the word is 15; Genesis 1:26 says 7, the word is
 * 4). It is reported only as corroboration or as a disagreement.
 *
 * Consonantal matching is deliberately not used. מֶלֶךְ (H4428) and מָלַךְ
 * (H4427) are both מלך; Psalm 47:8 is English numbering, Hebrew 47:8 token 2 is
 * melek and malak is Hebrew 47:9 token 1. Stripping niqqud would confidently
 * restore the annotation onto the wrong word. Only cantillation, meteg and the
 * WLC morpheme slash are dropped.
 *
 * WHAT IT EMITS
 *
 * One UPDATE per resolved target word, with coalesce() on every field, so a
 * non-null existing value is never overwritten. Ambiguous entries emit no SQL.
 * The script NEVER connects to a database: dry-run prints a report and a SQL
 * preview; --apply prints only the SQL, for a human to paste into the Supabase
 * SQL editor.
 *
 * Optional --actual=<file> compares against a supplied JSON export of the
 * current positioned rows (see the header of the emitted SQL for the query).
 * Without it the tool cannot see the database at all (credentials are not used),
 * so it reports resolution against the WLC source and leaves current-state
 * decisions to coalesce.
 *
 * Usage:
 *   npx tsx scripts/restore-hebrew-annotation.ts
 *   npx tsx scripts/restore-hebrew-annotation.ts --apply --out=/tmp/restore.sql
 *   npx tsx scripts/restore-hebrew-annotation.ts --actual=/tmp/positioned.json
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import {
  DEFAULT_JSON_PATH,
  DEFAULT_REVISION,
  DEFAULT_WLC_DIR,
  canonicalBookName,
  loadCuratedEntries,
  loadWlcCorpus,
  resolveAll,
  type CuratedEntry,
  type ResolvedEntry,
  type TargetWord,
} from './lib/hebrew-annotation'

const ROOT = process.cwd()

interface Options {
  apply: boolean
  wlc: string
  revision: string
  jsonPath: string
  actual: string | null
  out: string | null
}

interface ActualRow {
  book: string
  chapter: number
  verse: number
  wordIndex: number
  strongs: string | null
  form: string | null
  syntaxRole: string | null
  contextWindow: string | null
  grammaticalAnalysis: unknown
}

type AnnotationField = 'syntax_role' | 'context_window' | 'grammatical_analysis'

interface UpdateGroup {
  target: TargetWord
  entries: ResolvedEntry[]
  values: Partial<Record<AnnotationField, unknown>>
  conflicts: AnnotationField[]
  alreadySet: AnnotationField[]
  differentExisting: AnnotationField[]
  targetMissing: boolean
}

function parseArgs(argv: string[]): Options {
  const options: Options = {
    apply: false,
    wlc: DEFAULT_WLC_DIR,
    revision: DEFAULT_REVISION,
    jsonPath: DEFAULT_JSON_PATH,
    actual: null,
    out: null,
  }
  for (const arg of argv) {
    if (arg === '--apply') options.apply = true
    else if (arg === '--help' || arg === '-h') {
      console.log(
        [
          'Usage: npx tsx scripts/restore-hebrew-annotation.ts [options]',
          '',
          '  (default)          dry run: per-entry verdicts plus a SQL preview',
          '  --apply            print only the SQL (still never executes it)',
          '  --out=<file>       write the SQL to a file instead of stdout',
          `  --wlc=<dir>        WLC corpus directory (default ${DEFAULT_WLC_DIR})`,
          `  --rev=<revision>   git revision holding the curated JSON (default ${DEFAULT_REVISION})`,
          `  --path=<path>      path inside that revision (default ${DEFAULT_JSON_PATH})`,
          '  --actual=<file>    JSON export of current positioned rows for a real diff',
        ].join('\n'),
      )
      process.exit(0)
    } else if (arg.startsWith('--wlc=')) options.wlc = arg.slice('--wlc='.length)
    else if (arg.startsWith('--rev=')) options.revision = arg.slice('--rev='.length)
    else if (arg.startsWith('--path=')) options.jsonPath = arg.slice('--path='.length)
    else if (arg.startsWith('--actual=')) options.actual = arg.slice('--actual='.length)
    else if (arg.startsWith('--out=')) options.out = arg.slice('--out='.length)
    else {
      console.error(`unknown argument: ${arg}`)
      process.exit(2)
    }
  }
  return options
}

function loadActual(path: string): Map<string, ActualRow> {
  const absolute = resolve(ROOT, path)
  if (!existsSync(absolute)) throw new Error(`--actual file not found: ${absolute}`)
  const parsed: unknown = JSON.parse(readFileSync(absolute, 'utf8'))
  const rows = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { rows?: unknown }).rows)
      ? (parsed as { rows: unknown[] }).rows
      : null
  if (!rows) throw new Error('--actual must be a JSON array, or an object with a "rows" array')

  const map = new Map<string, ActualRow>()
  rows.forEach((raw, index) => {
    if (!raw || typeof raw !== 'object') throw new Error(`--actual row ${index} is not an object`)
    const row = raw as Record<string, unknown>
    const book = canonicalBookName(String(row.book ?? '')) ?? String(row.book ?? '')
    const chapter = Number(row.chapter)
    const verse = Number(row.verse)
    const wordIndex = Number(row.word_index ?? row.wordIndex)
    if (!book || !Number.isInteger(chapter) || !Number.isInteger(verse) || !Number.isInteger(wordIndex)) {
      throw new Error(`--actual row ${index} has no usable book/chapter/verse/word_index`)
    }
    const key = `${book}|${chapter}|${verse}|${wordIndex}`
    map.set(key, {
      book,
      chapter,
      verse,
      wordIndex,
      strongs: typeof row.strongs_number === 'string' ? row.strongs_number : null,
      form: typeof row.form === 'string' ? row.form : null,
      syntaxRole: typeof row.syntax_role === 'string' ? row.syntax_role : null,
      contextWindow: typeof row.context_window === 'string' ? row.context_window : null,
      grammaticalAnalysis: row.grammatical_analysis ?? null,
    })
  })
  return map
}

function targetKey(target: TargetWord): string {
  return `${target.book}|${target.chapter}|${target.verse}|${target.wordIndex}`
}

function entryLabel(entry: CuratedEntry): string {
  return `${entry.passage} ${entry.strongs_number} ${entry.form}`
}

function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    return `{${Object.keys(record)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`)
      .join(',')}}`
  }
  return JSON.stringify(value)
}

function sameValue(a: unknown, b: unknown): boolean {
  return canonicalJson(a) === canonicalJson(b)
}

function mergeGroups(resolved: ResolvedEntry[], actual: Map<string, ActualRow> | null): UpdateGroup[] {
  const groups = new Map<string, UpdateGroup>()

  for (const item of resolved) {
    const key = targetKey(item.target)
    let group = groups.get(key)
    if (!group) {
      group = {
        target: item.target,
        entries: [],
        values: {},
        conflicts: [],
        alreadySet: [],
        differentExisting: [],
        targetMissing: false,
      }
      groups.set(key, group)
    }
    group.entries.push(item)

    if (actual && !actual.has(key)) group.targetMissing = true
  }

  const fields: AnnotationField[] = ['syntax_role', 'context_window', 'grammatical_analysis']
  for (const group of groups.values()) {
    const current = actual?.get(targetKey(group.target)) ?? null
    for (const field of fields) {
      const values = group.entries
        .map((entry) => entry.entry[field])
        .filter((value): value is NonNullable<typeof value> => value !== null && value !== undefined)
      if (!values.length) continue

      const first = values[0]
      if (!values.every((value) => sameValue(value, first))) {
        group.conflicts.push(field)
        continue
      }

      if (current) {
        const existing =
          field === 'syntax_role'
            ? current.syntaxRole
            : field === 'context_window'
              ? current.contextWindow
              : current.grammaticalAnalysis
        if (existing !== null && existing !== undefined) {
          if (sameValue(existing, first)) group.alreadySet.push(field)
          else group.differentExisting.push(field)
          continue
        }
      }
      group.values[field] = first
    }
  }

  return [...groups.values()].sort(
    (a, b) =>
      a.target.book.localeCompare(b.target.book) ||
      a.target.chapter - b.target.chapter ||
      a.target.verse - b.target.verse ||
      a.target.wordIndex - b.target.wordIndex,
  )
}

function sqlString(value: string): string {
  return `'${value.replace(/'/g, "''")}'`
}

function sqlValue(field: AnnotationField, value: unknown): string {
  if (field === 'grammatical_analysis') return `${sqlString(JSON.stringify(value))}::jsonb`
  return sqlString(String(value))
}

function buildSql(groups: UpdateGroup[], options: Options, entryCount: number, wlcBooks: number): string {
  const updatable = groups.filter((group) => Object.keys(group.values).length > 0 && !group.targetMissing)
  const lines: string[] = []

  lines.push('-- Curated Hebrew annotation restore.')
  lines.push('--')
  lines.push(`-- Generated by scripts/restore-hebrew-annotation.ts from git ${options.revision}:${options.jsonPath}`)
  lines.push(`-- (${entryCount} curated entries) resolved against the WLC corpus at ${options.wlc} (${wlcBooks} books).`)
  lines.push('-- NOT executed by the generator. Paste this into the Supabase SQL editor.')
  lines.push('--')
  lines.push('-- Safety:')
  lines.push('--   * every assignment is coalesce(t.column, ...), so an existing non-null value is kept;')
  lines.push('--   * ambiguous entries are absent (they emitted no statement);')
  lines.push('--   * (book, chapter, verse, word_index) is unique under')
  lines.push('--     hebrew_occurrences_verse_word_index_key, so each statement touches one row;')
  lines.push('--   * the preflight below aborts before any write if a target or the index is missing.')
  lines.push('--')
  lines.push('-- Restore-source provenance: data/phase1/hebrew-occurrences.json was deleted from the')
  lines.push('-- working tree in 7ef6949. It survives in fb02517 and is the richest copy of the')
  lines.push('-- annotation (grammatical_analysis is missing from 8 of the 41 entries in the database).')
  lines.push('')
  lines.push('begin;')
  lines.push('')
  lines.push('do $$')
  lines.push('declare')
  lines.push('  missing text;')
  lines.push('begin')
  lines.push('  if not exists (')
  lines.push('    select 1')
  lines.push('    from pg_index i')
  lines.push('    join pg_class c on c.oid = i.indexrelid')
  lines.push("    where c.relname = 'hebrew_occurrences_verse_word_index_key'")
  lines.push('  ) then')
  lines.push("    raise exception 'hebrew_occurrences_verse_word_index_key is missing'")
  lines.push("      using hint = 'Apply 20261021120000_hebrew_occurrence_keys.sql first; without it a target may match more than one row.';")
  lines.push('  end if;')
  lines.push('')
  lines.push('  select string_agg(format(\'%s %s:%s#%s\', book, chapter, verse, word_index), \'; \' order by book, chapter, verse, word_index)')
  lines.push('    into missing')
  lines.push('  from (values')
  if (updatable.length) {
    updatable.forEach((group, index) => {
      const comma = index === updatable.length - 1 ? '' : ','
      lines.push(
        `    (${sqlString(group.target.book)}, ${group.target.chapter}, ${group.target.verse}, ${group.target.wordIndex})${comma}`,
      )
    })
  } else {
    lines.push("    (NULL::text, NULL::integer, NULL::integer, NULL::integer)")
  }
  lines.push('  ) as v(book, chapter, verse, word_index)')
  lines.push('  where book is not null')
  lines.push('    and not exists (')
  lines.push('      select 1')
  lines.push('      from public.hebrew_occurrences t')
  lines.push('      where t.book = v.book')
  lines.push('        and t.chapter = v.chapter')
  lines.push('        and t.verse = v.verse')
  lines.push('        and t.word_index = v.word_index')
  lines.push('    );')
  lines.push('')
  lines.push('  if missing is not null then')
  lines.push("    raise exception 'positioned targets missing: %', missing")
  lines.push("      using hint = 'Nothing has been written. Confirm the WLC importer populated these verses, then re-run the resolver.';")
  lines.push('  end if;')
  lines.push('end $$;')
  lines.push('')

  updatable.forEach((group, index) => {
    const target = group.target
    const assignments = (Object.keys(group.values) as AnnotationField[]).map(
      (field) => `  ${field} = coalesce(t.${field}, ${sqlValue(field, group.values[field])})`,
    )
    const curated = group.entries.map((entry) => entryLabel(entry.entry)).join('; ')
    lines.push(
      `-- ${index + 1}. ${target.book} ${target.chapter}:${target.verse} word_index ${target.wordIndex} ` +
        `(${target.form}${target.strongs ? `, ${target.strongs}` : ''}) <- curated ${curated}`,
    )
    for (const entry of group.entries) {
      if (entry.versification) lines.push(`--    versification: ${entry.versification}`)
      if (!entry.position.agrees) lines.push(`--    ${entry.position.note}`)
      if (!entry.strongsCheck.agrees) {
        lines.push(
          `--    STRONG'S DISAGREEMENT: curated ${entry.strongsCheck.curated}, ` +
            `target ${entry.strongsCheck.target ?? 'has no Strong\'s number'}. ` +
            'The pointed form is the evidence; the curated number is the likely error.',
        )
      }
    }
    if (group.alreadySet.length) lines.push(`--    already set, skipped: ${group.alreadySet.join(', ')}`)
    if (group.differentExisting.length) {
      lines.push(`--    existing value differs, left untouched: ${group.differentExisting.join(', ')}`)
    }
    if (group.conflicts.length) {
      lines.push(`--    curated entries disagree, field skipped: ${group.conflicts.join(', ')}`)
    }
    lines.push('update public.hebrew_occurrences as t')
    lines.push('set')
    lines.push(assignments.join(',\n'))
    lines.push('where t.book = ' + sqlString(target.book))
    lines.push(`  and t.chapter = ${target.chapter}`)
    lines.push(`  and t.verse = ${target.verse}`)
    lines.push(`  and t.word_index = ${target.wordIndex};`)
    lines.push('')
  })

  lines.push('-- Verification. Every expected field should read true; a false means the UPDATE')
  lines.push('-- did not land and the cause needs to be understood before committing.')
  lines.push('with expected(book, chapter, verse, word_index) as (')
  lines.push('  values')
  if (updatable.length) {
    updatable.forEach((group, index) => {
      const comma = index === updatable.length - 1 ? '' : ','
      lines.push(
        `    (${sqlString(group.target.book)}, ${group.target.chapter}, ${group.target.verse}, ${group.target.wordIndex})${comma}`,
      )
    })
  } else {
    lines.push("    (NULL::text, NULL::integer, NULL::integer, NULL::integer)")
  }
  lines.push(')')
  lines.push('select')
  lines.push('  t.book, t.chapter, t.verse, t.word_index,')
  lines.push('  (t.syntax_role is not null) as has_syntax_role,')
  lines.push('  (t.context_window is not null) as has_context_window,')
  lines.push('  (t.grammatical_analysis is not null) as has_grammatical_analysis')
  lines.push('from expected e')
  lines.push('join public.hebrew_occurrences t')
  lines.push('  on t.book = e.book and t.chapter = e.chapter and t.verse = e.verse')
  lines.push(' and t.word_index = e.word_index')
  lines.push('where e.book is not null')
  lines.push('order by t.book, t.chapter, t.verse, t.word_index;')
  lines.push('')
  lines.push('-- Review the verification rows first. The transaction is deliberately left open:')
  lines.push('-- run `commit;` when the rows are right, or `rollback;` when they are not.')
  lines.push('--')
  lines.push('-- commit;')
  lines.push('')
  lines.push('-- If --actual was not supplied, the current values were not inspected.')
  lines.push('-- To inspect them before applying, export the same rows with:')
  lines.push('--')
  lines.push('--   select json_agg(row_to_json(x)) from (')
  lines.push('--     select ho.book, ho.chapter, ho.verse, ho.word_index, ho.form,')
  lines.push('--            hw.strongs_number, ho.syntax_role, ho.context_window,')
  lines.push('--            ho.grammatical_analysis')
  lines.push('--     from public.hebrew_occurrences ho')
  lines.push('--     left join public.hebrew_words hw on hw.id = ho.hebrew_word_id')
  lines.push('--     where ho.word_index is not null')
  lines.push('--   ) x;')
  lines.push('--')
  lines.push('-- ... then re-run with --actual=<file>. The exported file is read locally; no')
  lines.push('-- credentials are used and no connection is opened.')
  lines.push('')

  return lines.join('\n')
}

function main(): void {
  const options = parseArgs(process.argv.slice(2))

  const entries = loadCuratedEntries({
    revision: options.revision,
    jsonPath: options.jsonPath,
    cwd: ROOT,
  })
  const corpus = loadWlcCorpus(options.wlc)
  const actual = options.actual ? loadActual(options.actual) : null
  const resolutions = resolveAll(entries, corpus)

  // A supplied current-state export is the authority on Strong's numbers when
  // it has one; otherwise the WLC lemma attribute is the same source the
  // importer used to choose hebrew_word_id.
  if (actual) {
    for (const item of resolutions) {
      if (item.status !== 'resolved') continue
      const current = actual.get(targetKey(item.target))
      if (!current?.strongs) continue
      item.strongsCheck = {
        curated: item.entry.strongs_number,
        target: current.strongs,
        agrees: current.strongs === item.entry.strongs_number,
        source: 'supplied current-state export',
      }
    }
  }

  const resolved = resolutions.filter((item): item is ResolvedEntry => item.status === 'resolved')
  const ambiguous = resolutions.filter((item) => item.status === 'ambiguous')
  const groups = mergeGroups(resolved, actual)

  const strongsDisagreements = resolved.filter((item) => !item.strongsCheck.agrees)
  const positionDisagreements = resolved.filter((item) => !item.position.agrees)
  const emitted = groups.filter((group) => Object.keys(group.values).length > 0 && !group.targetMissing)

  const sql = buildSql(groups, options, entries.length, corpus.books)

  if (options.out) {
    writeFileSync(resolve(ROOT, options.out), sql, 'utf8')
    console.error(`SQL written to ${resolve(ROOT, options.out)}`)
  }

  if (options.apply) {
    if (!options.out) process.stdout.write(sql)
    return
  }

  const out: string[] = []
  out.push('Hebrew annotation restore - dry run (nothing is executed, no database is contacted)')
  out.push(`  recovery source : git ${options.revision}:${options.jsonPath} (${entries.length} entries)`)
  out.push(`  pointed corpus  : ${corpus.dir} (${corpus.books} books)`)
  out.push(`  current state   : ${actual ? `${options.actual} (${actual.size} positioned rows)` : 'not supplied; coalesce decides'}`)
  out.push('')
  out.push(`resolved: ${resolved.length} entries -> ${groups.length} distinct positioned targets`)
  out.push(`ambiguous: ${ambiguous.length} entries (no SQL emitted)`)
  out.push('')

  for (const item of resolutions) {
    const entry = item.entry
    if (item.status === 'resolved') {
      const target = item.target
      out.push(
        `  resolved  ${entryLabel(entry)} -> ${target.book} ${target.chapter}:${target.verse} ` +
          `word_index ${target.wordIndex} (${target.form}${target.strongs ? `, ${target.strongs}` : ''}) ` +
          `[${item.match === 'exact' ? 'exact pointed form' : 'pointed form under proclitic'}]`,
      )
      if (item.versification) out.push(`            ${item.versification}`)
      if (!item.position.agrees) out.push(`            ${item.position.note}`)
      if (!item.strongsCheck.agrees) {
        out.push(
          `            STRONG'S DISAGREEMENT: curated ${item.strongsCheck.curated}, ` +
            `target ${item.strongsCheck.target ?? 'has no Strong\'s number'} (${item.strongsCheck.source})`,
        )
      }
    } else {
      out.push(`  ambiguous ${entryLabel(entry)} -> ${item.reason}`)
      if (item.nearMisses.length) {
        out.push(`            consonantal near miss (not evidence): ${item.nearMisses.join(', ')}`)
      }
    }
  }

  out.push('')
  out.push(`Strong's disagreements reported: ${strongsDisagreements.length}`)
  for (const item of strongsDisagreements) {
    const target = item.target
    out.push(
      `  ${entryLabel(item.entry)} -> ${target.book} ${target.chapter}:${target.verse} word_index ` +
        `${target.wordIndex}: curated ${item.strongsCheck.curated}, ` +
        `target ${item.strongsCheck.target ?? 'none'} (${item.strongsCheck.source})`,
    )
  }
  out.push('')
  out.push(`position disagreements ignored: ${positionDisagreements.length}`)

  if (actual) {
    out.push('')
    out.push('current-state diff (from --actual):')
    out.push(`  targets missing from the export : ${groups.filter((group) => group.targetMissing).length}`)
    out.push(`  fields already set              : ${groups.reduce((sum, group) => sum + group.alreadySet.length, 0)}`)
    out.push(`  fields with a different value   : ${groups.reduce((sum, group) => sum + group.differentExisting.length, 0)}`)
    out.push(`  curated-field conflicts         : ${groups.reduce((sum, group) => sum + group.conflicts.length, 0)}`)
  }

  out.push('')
  out.push(`UPDATE statements: ${emitted.length}`)
  out.push(
    options.out
      ? `SQL written to ${options.out}; review it before pasting into the SQL editor.`
      : 'SQL preview follows. Use --apply to print only the SQL, or --out=<file> to write it.',
  )

  if (!options.out) {
    out.push('')
    out.push(sql)
  }

  process.stdout.write(`${out.join('\n')}\n`)
}

try {
  main()
} catch (error) {
  console.error(`restore-hebrew-annotation: ${(error as Error).message}`)
  process.exit(1)
}

#!/usr/bin/env tsx
/**
 * Reconcile supabase/migrations/ with the live database catalog.
 *
 * WHY THIS EXISTS
 * ---------------
 * `supabase_migrations.schema_migrations` on the hosted project has exactly two
 * rows (20250101000000 and 20250102000000) while this directory contains 43
 * migration files. The rest were applied by hand through the Supabase SQL
 * editor over months, so the ledger is not a record of what ran. It is a record
 * of what the CLI once ran.
 *
 * The normal repair, `supabase db push`, is unsafe here and must never be run:
 * it compares the ledger against the directory and would replay the untracked
 * files. Until 2026-11-14 the third file in order,
 * 20250103000000_biblical_texts_and_thematic_engine.sql, was committed as a
 * single line of psql ERROR output ("ERROR: 42P13: cannot change return type of
 * existing function"), not SQL, so a push aborted almost immediately and left
 * the ledger half-updated. That file has been deleted; the directory now holds
 * only real SQL. The ledger gap remains, so a push would still replay files
 * whose objects already exist.
 *
 * Editing the ledger by guessing is worse than leaving it alone: a wrong row
 * tells the CLI a migration ran when it did not, and the next push will skip
 * real work. So this tool does the only honest thing available:
 *
 *   1. parse every migration and inventory the durable schema objects it
 *      creates (tables, columns, indexes, views, functions, types, triggers,
 *      policies, extensions) and the objects it drops;
 *   2. emit one pasteable SELECT over the Postgres catalogs that reports, per
 *      migration object, whether that object exists in the live database;
 *   3. classify each migration from the pasted-back rows: APPLIED,
 *      NOT_APPLIED, PARTIAL or UNAPPLICABLE (the corrupt file), and
 *   4. refuse to pretend for migrations that create no schema objects at all.
 *      Those are reported as DATA_ONLY_UNTESTABLE, because object existence
 *      cannot prove an UPDATE/INSERT ran.
 *
 * The tool never writes a ledger row and never modifies supabase/migrations/.
 * In its default modes it does not connect to a database at all: it produces
 * SQL and a human-readable report, and a human decides what to run. `--run`
 * connects to measure the catalog directly, inside a server-enforced READ ONLY
 * transaction, so a scheduled job can classify without a paste-back step. Even
 * then it only SELECTs; the backfill INSERT it prints is never executed here.
 *
 * LIMITS, STATED PLAINLY
 * ----------------------
 * - Existence of every object a migration creates is strong evidence the file
 *   ran, but not proof: an object can also be created by hand, by an earlier
 *   draft, or by another migration. This is why the report keeps the raw
 *   per-object rows visible and calls out PARTIAL instead of rounding up.
 * - A migration that only drops objects is classified from ABSENCE. Absence is
 *   weaker evidence than presence: the object might never have existed. The
 *   report marks those rows as "verified by absence".
 * - A migration that creates no durable objects (the Greek repair migrations)
 *   is DATA_ONLY_UNTESTABLE. The catalog cannot see an UPDATE. Those files are
 *   deliberately re-runnable, so leaving them out of the backfill is safe; this
 *   tool does not decide for you.
 * - Some migrations both create schema objects and change data (for example the
 *   reconcile migrations create a view AND run UPDATEs). Object existence
 *   proves only the schema half. Those are reported as APPLIED with an explicit
 *   "data effect not verified" note; the report lists them separately.
 * - DDL hidden in dynamic SQL (`EXECUTE 'create ...'`) is reported as a parse
 *   warning rather than guessed at. There is none in the current set.
 *
 * USAGE
 * -----
 *   npm run migrations:ledger-sql
 *     Writes ./migration-ledger.sql (gitignored). Paste that file into the
 *     Supabase SQL editor and run it. For stdout instead:
 *       npx tsx scripts/reconcile-migration-ledger.ts --sql > migration-ledger.sql
 *     (Use the direct tsx form when redirecting: `npm run` prints its own banner
 *     to stdout, which would put non-SQL lines at the top of the file.)
 *
 *   npm run migrations:ledger-report -- --actual=/path/to/result.json
 *     Accepts the JSON export, or the TSV/CSV clipboard copy of the result.
 *     Prints the classification table and a ready-to-run backfill INSERT that
 *     covers exactly the APPLIED migrations. Without --actual it reads
 *     ./migration-ledger-actual.json (gitignored).
 *
 *   npx tsx scripts/reconcile-migration-ledger.ts --json
 *     Dumps the parsed inventory (objects + warnings) without touching a DB.
 *
 *   npx tsx scripts/reconcile-migration-ledger.ts --run
 *     Executes the same catalog SELECT over DATABASE_URL / SUPABASE_DB_URL /
 *     POSTGRES_URL_NON_POOLING / POSTGRES_URL (or --database-url=<url>) and
 *     prints the classification and backfill. This is what the scheduled
 *     database-integrity workflow uses: a scheduled job cannot paste a result
 *     back by hand. The connection is opened in a server-enforced READ ONLY
 *     transaction, and the SELECT is asserted to be a single statement before
 *     it is sent. It still never runs the INSERT.
 */

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ObjectKind =
  | 'table'
  | 'column'
  | 'index'
  | 'constraint'
  | 'view'
  | 'function'
  | 'type'
  | 'trigger'
  | 'policy'
  | 'extension'

interface SchemaObject {
  kind: ObjectKind
  /** Schema the object lives in. null means "unqualified", resolved to public. */
  schema: string | null
  /** Bare object name (column name for kind === 'column'). */
  name: string
  /** Owning table for columns, triggers and policies. */
  table?: string
  /** true = the migration creates it; false = the migration drops it. */
  expected: boolean
  /** Why this row exists, surfaced in --json and parse warnings. */
  note?: string
}

export interface MigrationModel {
  version: string
  name: string
  file: string
  objects: SchemaObject[]
  warnings: string[]
  unrecognized: string[]
  parseError: string | null
  statementCount: number
  hasDataStatements: boolean
  hasDoBlock: boolean
}

type Classification =
  | 'APPLIED'
  | 'NOT_APPLIED'
  | 'PARTIAL'
  | 'UNAPPLICABLE'
  | 'DATA_ONLY_UNTESTABLE'
  | 'UNKNOWN'

interface ActualRow {
  version: string
  migration: string
  objectType: string
  objectName: string
  objectKey: string
  exists: boolean
  expectedExists: boolean | null
}

interface MigrationResult {
  model: MigrationModel
  status: Classification
  notes: string[]
  present: number
  checked: number
  missingRows: number
}

// ---------------------------------------------------------------------------
// SQL-lite scanner
// ---------------------------------------------------------------------------

interface SqlStatement {
  text: string
  line: number
}

const IDENT = String.raw`(?:"(?:[^"]|"")*"|[A-Za-z_][A-Za-z0-9_$]*)`
const QUALIFIED = String.raw`(${IDENT}(?:\s*\.\s*${IDENT})?)`

/** Split a migration into statements, respecting strings, comments and $$. */
function splitStatements(sql: string): SqlStatement[] {
  const out: SqlStatement[] = []
  let i = 0
  let start = 0
  let startLine = 1
  let line = 1
  let state: 'normal' | 'line' | 'block' | 'single' | 'double' | 'dollar' = 'normal'
  let dollarTag = ''
  let blockDepth = 0

  const push = (end: number) => {
    const text = sql.slice(start, end)
    if (text.trim()) out.push({ text, line: startLine })
    start = end + 1
    startLine = line
  }

  while (i < sql.length) {
    const ch = sql[i]
    const next = sql[i + 1]

    if (state === 'normal') {
      if (ch === '-' && next === '-') {
        state = 'line'
        i += 2
        continue
      }
      if (ch === '/' && next === '*') {
        state = 'block'
        blockDepth = 1
        i += 2
        continue
      }
      if (ch === "'") {
        state = 'single'
        i++
        continue
      }
      if (ch === '"') {
        state = 'double'
        i++
        continue
      }
      if (ch === '$') {
        const m = /^\$[A-Za-z_0-9]*\$/.exec(sql.slice(i))
        if (m) {
          state = 'dollar'
          dollarTag = m[0]
          i += dollarTag.length
          continue
        }
      }
      if (ch === ';') {
        push(i)
        i++
        continue
      }
      if (ch === '\n') line++
      i++
      continue
    }

    if (state === 'line') {
      if (ch === '\n') {
        line++
        state = 'normal'
      }
      i++
      continue
    }

    if (state === 'block') {
      if (ch === '/' && next === '*') {
        blockDepth++
        i += 2
      } else if (ch === '*' && next === '/') {
        blockDepth--
        i += 2
        if (blockDepth === 0) state = 'normal'
      } else {
        if (ch === '\n') line++
        i++
      }
      continue
    }

    if (state === 'single') {
      if (ch === "'" && next === "'") {
        i += 2
      } else if (ch === "'") {
        state = 'normal'
        i++
      } else {
        if (ch === '\n') line++
        i++
      }
      continue
    }

    if (state === 'double') {
      if (ch === '"' && next === '"') {
        i += 2
      } else if (ch === '"') {
        state = 'normal'
        i++
      } else {
        if (ch === '\n') line++
        i++
      }
      continue
    }

    // dollar-quoted string
    if (sql.startsWith(dollarTag, i)) {
      i += dollarTag.length
      state = 'normal'
    } else {
      if (ch === '\n') line++
      i++
    }
  }

  const tail = sql.slice(start)
  if (tail.trim()) out.push({ text: tail, line: startLine })
  return out
}

/** Remove SQL comments while preserving string and dollar-quoted contents. */
function stripSqlComments(text: string): string {
  let out = ''
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    const next = text[i + 1]

    if (ch === '-' && next === '-') {
      while (i < text.length && text[i] !== '\n') i++
      continue
    }
    if (ch === '/' && next === '*') {
      let depth = 1
      i += 2
      while (i < text.length && depth > 0) {
        if (text[i] === '/' && text[i + 1] === '*') {
          depth++
          i += 2
        } else if (text[i] === '*' && text[i + 1] === '/') {
          depth--
          i += 2
        } else {
          i++
        }
      }
      continue
    }
    if (ch === "'") {
      out += ch
      i++
      while (i < text.length) {
        if (text[i] === "'" && text[i + 1] === "'") {
          out += "''"
          i += 2
        } else if (text[i] === "'") {
          out += "'"
          i++
          break
        } else {
          out += text[i]
          i++
        }
      }
      continue
    }
    if (ch === '"') {
      out += ch
      i++
      while (i < text.length) {
        if (text[i] === '"' && text[i + 1] === '"') {
          out += '""'
          i += 2
        } else if (text[i] === '"') {
          out += '"'
          i++
          break
        } else {
          out += text[i]
          i++
        }
      }
      continue
    }
    if (ch === '$') {
      const m = /^\$[A-Za-z_0-9]*\$/.exec(text.slice(i))
      if (m) {
        const tag = m[0]
        const end = text.indexOf(tag, i + tag.length)
        if (end === -1) {
          out += text.slice(i)
          break
        }
        out += text.slice(i, end + tag.length)
        i = end + tag.length
        continue
      }
    }
    out += ch
    i++
  }
  return out
}

/** Blank out string literals (but not quoted identifiers) without changing length. */
function maskSqlLiterals(text: string): string {
  let out = ''
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    if (ch === "'") {
      out += ' '
      i++
      while (i < text.length) {
        if (text[i] === "'" && text[i + 1] === "'") {
          out += '  '
          i += 2
        } else if (text[i] === "'") {
          out += ' '
          i++
          break
        } else {
          out += text[i] === '\n' ? '\n' : ' '
          i++
        }
      }
      continue
    }
    if (ch === '$') {
      const m = /^\$[A-Za-z_0-9]*\$/.exec(text.slice(i))
      if (m) {
        const tag = m[0]
        const end = text.indexOf(tag, i + tag.length)
        if (end !== -1) {
          out += ' '.repeat(end + tag.length - i)
          i = end + tag.length
          continue
        }
      }
    }
    out += ch
    i++
  }
  return out
}

/** Split on a separator at parenthesis depth 0, respecting quotes. */
function splitTopLevel(text: string, separator: string): string[] {
  const parts: string[] = []
  let depth = 0
  let bracketDepth = 0
  let start = 0
  let i = 0

  while (i < text.length) {
    const ch = text[i]
    if (ch === "'") {
      i++
      while (i < text.length) {
        if (text[i] === "'" && text[i + 1] === "'") i += 2
        else if (text[i] === "'") {
          i++
          break
        } else i++
      }
      continue
    }
    if (ch === '"') {
      i++
      while (i < text.length) {
        if (text[i] === '"' && text[i + 1] === '"') i += 2
        else if (text[i] === '"') {
          i++
          break
        } else i++
      }
      continue
    }
    if (ch === '$') {
      const m = /^\$[A-Za-z_0-9]*\$/.exec(text.slice(i))
      if (m) {
        const end = text.indexOf(m[0], i + m[0].length)
        if (end !== -1) {
          i = end + m[0].length
          continue
        }
      }
    }
    if (ch === '(') {
      depth++
      i++
      continue
    }
    if (ch === ')') {
      depth--
      i++
      continue
    }
    if (ch === '[') {
      bracketDepth++
      i++
      continue
    }
    if (ch === ']') {
      bracketDepth--
      i++
      continue
    }
    if (ch === separator && depth === 0 && bracketDepth === 0) {
      parts.push(text.slice(start, i).trim())
      start = i + 1
    }
    i++
  }

  parts.push(text.slice(start).trim())
  return parts.filter((p) => p.length > 0)
}

/** Return the contents of the first parenthesised group starting at `open`. */
function extractParenBody(text: string, open: number): { body: string; end: number } | null {
  if (text[open] !== '(') return null
  let depth = 0
  let i = open
  while (i < text.length) {
    const ch = text[i]
    if (ch === "'") {
      i++
      while (i < text.length) {
        if (text[i] === "'" && text[i + 1] === "'") i += 2
        else if (text[i] === "'") {
          i++
          break
        } else i++
      }
      continue
    }
    if (ch === '"') {
      i++
      while (i < text.length) {
        if (text[i] === '"' && text[i + 1] === '"') i += 2
        else if (text[i] === '"') {
          i++
          break
        } else i++
      }
      continue
    }
    if (ch === '(') depth++
    else if (ch === ')') {
      depth--
      if (depth === 0) return { body: text.slice(open + 1, i), end: i }
    }
    i++
  }
  return null
}

function unquoteIdent(raw: string): string {
  const s = raw.trim()
  if (s.startsWith('"') && s.endsWith('"') && s.length >= 2) {
    return s.slice(1, -1).replace(/""/g, '"')
  }
  // Unquoted identifiers are folded to lower case by Postgres.
  return s.toLowerCase()
}

function splitQualifiedName(raw: string): { schema: string | null; name: string } {
  const parts: string[] = []
  let current = ''
  let i = 0
  while (i < raw.length) {
    const ch = raw[i]
    if (ch === '"') {
      current += ch
      i++
      while (i < raw.length) {
        current += raw[i]
        if (raw[i] === '"' && raw[i + 1] === '"') {
          current += '"'
          i += 2
        } else if (raw[i] === '"') {
          i++
          break
        } else {
          i++
        }
      }
      continue
    }
    if (ch === '.') {
      parts.push(current.trim())
      current = ''
      i++
      continue
    }
    current += ch
    i++
  }
  parts.push(current.trim())

  const decoded = parts.map(unquoteIdent)
  if (decoded.length === 1) return { schema: null, name: decoded[0] }
  return {
    schema: decoded[decoded.length - 2],
    name: decoded[decoded.length - 1],
  }
}

function objectKey(o: SchemaObject): string {
  const schema = o.schema ?? 'public'
  // Constraints are named per relation, not per schema: the same name can
  // legitimately exist on two tables. The relation therefore belongs in the key.
  if (
    o.kind === 'column' ||
    o.kind === 'constraint' ||
    o.kind === 'trigger' ||
    o.kind === 'policy'
  ) {
    return `${o.kind}|${schema}|${o.table ?? ''}|${o.name}`
  }
  if (o.kind === 'extension') return `${o.kind}||${o.name}`
  return `${o.kind}|${schema}|${o.name}`
}

function displayName(o: SchemaObject): string {
  const schema = o.schema ?? 'public'
  if (
    o.kind === 'column' ||
    o.kind === 'constraint' ||
    o.kind === 'trigger' ||
    o.kind === 'policy'
  ) {
    return `${schema}.${o.table ?? ''}.${o.name}`
  }
  if (o.kind === 'extension') return o.name
  return `${schema}.${o.name}`
}

// ---------------------------------------------------------------------------
// Migration parser
// ---------------------------------------------------------------------------

export class MigrationParser {
  readonly objects = new Map<string, SchemaObject>()
  readonly warnings: string[] = []
  readonly unrecognized: string[] = []
  statementCount = 0
  hasDataStatements = false
  hasDoBlock = false

  private readonly tempTables = new Set<string>()
  private readonly file: string

  constructor(file: string) {
    this.file = file
  }

  private warn(message: string): void {
    this.warnings.push(message)
  }

  private add(o: SchemaObject): void {
    // Drops of temporary tables are cleanup, not durable schema changes.
    if (o.kind === 'table' && !o.expected && this.tempTables.has(o.name.toLowerCase())) return
    this.objects.set(objectKey(o), o)
  }

  /**
   * Forget an object row that a later statement in the same migration replaces
   * under a different kind.
   *
   * The map is keyed by kind + name, so a named UNIQUE/PRIMARY KEY constraint is
   * an `index` row while a `drop constraint` is a `constraint` row: the two do
   * not overwrite each other. `drop constraint x; add constraint x unique (...)`
   * would otherwise keep a row demanding x be absent next to the add row, and
   * `add constraint x unique (...); drop constraint x` would keep an index row
   * that the DROP also removed. Only the opposite expectation is deleted, so a
   * create the file still makes can never be erased here.
   */
  private forgetSuperseded(
    kind: ObjectKind,
    schema: string | null,
    table: string | undefined,
    name: string,
    expected: boolean,
  ): void {
    const key = objectKey({ kind, schema, table, name, expected })
    const existing = this.objects.get(key)
    if (existing && existing.expected !== expected) this.objects.delete(key)
  }

  /** Remove drop rows that predate the CREATE TEMPORARY TABLE they clean up. */
  finalize(): void {
    for (const [key, o] of this.objects) {
      if (o.kind === 'table' && !o.expected && this.tempTables.has(o.name.toLowerCase())) {
        this.objects.delete(key)
      }
    }
  }

  parse(sql: string, baseLine = 1, depth = 0): void {
    for (const statement of splitStatements(sql)) {
      const text = stripSqlComments(statement.text).trim()
      if (!text) continue
      this.statementCount++

      if (/^create\b/i.test(text)) {
        if (!this.parseCreate(text, statement.line + baseLine - 1, depth)) {
          this.unrecognized.push(`line ${statement.line + baseLine - 1}: ${snippet(text)}`)
        }
        continue
      }
      if (/^alter\s+table\b/i.test(text)) {
        this.parseAlterTable(text, statement.line + baseLine - 1)
        continue
      }
      if (/^drop\b/i.test(text)) {
        this.parseDrop(text, statement.line + baseLine - 1)
        continue
      }
      if (/^(update|insert|delete|truncate|merge|copy)\b/i.test(text)) {
        this.hasDataStatements = true
        continue
      }
      if (/^do\b/i.test(text)) {
        this.hasDoBlock = true
        this.parseDoBlock(text, statement.line + baseLine - 1, depth)
        continue
      }
      if (/^execute\b/i.test(text) && /\b(create|alter|drop)\b/i.test(text)) {
        this.warn(
          `line ${statement.line + baseLine - 1}: dynamic DDL inside EXECUTE is not parsed`,
        )
        continue
      }

      // Inside a DO block, static DDL often sits after `then` / `else` / `begin`
      // in the same semicolon-delimited chunk. Scan for it rather than dropping
      // the whole chunk on the floor.
      if (depth > 0) {
        this.parseEmbeddedDdl(text, statement.line + baseLine - 1)
      }
    }
  }

  private parseEmbeddedDdl(text: string, line: number): void {
    const masked = maskSqlLiterals(text)
    const ddl = /\b(create|alter\s+table|drop)\b/gi
    let match: RegExpExecArray | null
    while ((match = ddl.exec(masked)) !== null) {
      const start = match.index
      const tail = text.slice(start)
      const kind = match[1].toLowerCase()
      if (kind === 'create') {
        if (!this.parseCreate(tail, line, 1)) {
          this.warn(`line ${line}: unrecognised CREATE inside a DO block: ${snippet(tail)}`)
        }
      } else if (kind === 'drop') {
        this.parseDrop(tail, line)
      } else {
        this.parseAlterTable(tail, line)
      }
      // Only one DDL statement can be present in a semicolon-delimited chunk.
      return
    }

    if (/\b(update|insert|delete|truncate)\b/i.test(masked)) {
      this.hasDataStatements = true
    }
    if (/\bexecute\b/i.test(masked) && /\b(create|alter|drop)\b/i.test(text)) {
      this.warn(`line ${line}: dynamic DDL inside EXECUTE is not parsed`)
    }
  }

  private parseDoBlock(text: string, line: number, depth: number): void {
    if (depth >= 2) {
      this.warn(`line ${line}: nested DO block ignored (recursion guard)`)
      return
    }
    const m = /^do\s+(\$[A-Za-z_0-9]*\$)/i.exec(text)
    if (!m) {
      this.warn(`line ${line}: DO block without a dollar-quoted body; inner DDL not inspected`)
      return
    }
    const tag = m[1]
    const start = m[0].length
    const end = text.indexOf(tag, start)
    if (end === -1) {
      this.warn(`line ${line}: unterminated DO block; inner DDL not inspected`)
      return
    }
    this.parse(text.slice(start, end), line, depth + 1)
  }

  private parseCreate(text: string, line: number, depth: number): boolean {
    if (/^create\s+(?:or\s+replace\s+)?(?:function|procedure)\b/i.test(text)) {
      const m = new RegExp(
        `^create\\s+(?:or\\s+replace\\s+)?(?:function|procedure)\\s+${QUALIFIED}\\s*\\(`,
        'i',
      ).exec(text)
      if (!m) return false
      const q = splitQualifiedName(m[1])
      if (q.schema === 'pg_temp') {
        this.warn(`line ${line}: session-local function ${q.name} in pg_temp is not a durable object`)
        return true
      }
      this.add({
        kind: 'function',
        schema: q.schema,
        name: q.name,
        expected: true,
      })
      return true
    }

    if (/^create\s+(?:(?:global|local)\s+)?(?:temp|temporary|unlogged)?\s*table\b/i.test(text)) {
      const m = new RegExp(
        `^create\\s+(?:(?:global|local)\\s+)?(?:(temp|temporary|unlogged)\\s+)?table\\s+(?:if\\s+not\\s+exists\\s+)?${QUALIFIED}`,
        'i',
      ).exec(text)
      if (!m) return false
      const modifier = (m[1] ?? '').toLowerCase()
      const q = splitQualifiedName(m[2])
      const isTemp = modifier === 'temp' || modifier === 'temporary'
      if (isTemp) {
        this.tempTables.add(q.name.toLowerCase())
        this.warn(`line ${line}: temporary table ${q.name} is session-scoped and not testable`)
        return true
      }

      this.add({
        kind: 'table',
        schema: q.schema,
        name: q.name,
        expected: true,
      })

      // Columns declared inline in CREATE TABLE.
      let cursor = m.index + m[0].length
      while (cursor < text.length && /\s/.test(text[cursor])) cursor++
      if (text[cursor] === '(') {
        const bodyInfo = extractParenBody(text, cursor)
        if (bodyInfo) {
          for (const part of splitTopLevel(bodyInfo.body, ',')) {
            if (/^(constraint|primary|unique|foreign|check|exclude|like)\b/i.test(part)) {
              continue
            }
            const cm = new RegExp(`^(${IDENT})`).exec(part)
            if (!cm) {
              this.warn(`line ${line}: could not parse column definition: ${snippet(part)}`)
              continue
            }
            this.add({
              kind: 'column',
              schema: q.schema,
              table: q.name,
              name: unquoteIdent(cm[1]),
              expected: true,
            })
          }
        }
      }
      return true
    }

    if (/^create\s+(?:unique\s+)?index\b/i.test(text)) {
      const m = new RegExp(
        `^create\\s+(unique\\s+)?index\\s+(?:concurrently\\s+)?(?:if\\s+not\\s+exists\\s+)?${QUALIFIED}\\s+on\\s+(?:only\\s+)?${QUALIFIED}`,
        'i',
      ).exec(text)
      if (!m) {
        this.warn(`line ${line}: unnamed or unparsable CREATE INDEX was skipped`)
        return true
      }
      const q = splitQualifiedName(m[2])
      const table = splitQualifiedName(m[3])
      if (this.tempTables.has(table.name.toLowerCase())) {
        this.warn(`line ${line}: index on temporary table ${table.name} is not testable`)
        return true
      }
      this.add({
        kind: 'index',
        schema: q.schema ?? table.schema,
        name: q.name,
        note: m[1] ? 'unique index' : 'index',
        expected: true,
      })
      return true
    }

    if (/^create\s+(?:or\s+replace\s+)?(?:(?:temp|temporary)\s+)?(?:materialized\s+)?view\b/i.test(text)) {
      const m = new RegExp(
        `^create\\s+(?:or\\s+replace\\s+)?(?:(temp|temporary)\\s+)?(?:(materialized)\\s+)?view\\s+(?:if\\s+not\\s+exists\\s+)?${QUALIFIED}`,
        'i',
      ).exec(text)
      if (!m) return false
      if (m[1]) {
        this.warn(`line ${line}: temporary view is session-scoped and not testable`)
        return true
      }
      const q = splitQualifiedName(m[3])
      this.add({
        kind: 'view',
        schema: q.schema,
        name: q.name,
        note: m[2] ? 'materialized view' : 'view',
        expected: true,
      })
      return true
    }

    if (/^create\s+type\b/i.test(text)) {
      const m = new RegExp(`^create\\s+type\\s+${QUALIFIED}`, 'i').exec(text)
      if (!m) return false
      const q = splitQualifiedName(m[1])
      this.add({ kind: 'type', schema: q.schema, name: q.name, expected: true })
      return true
    }

    if (/^create\s+(?:or\s+replace\s+)?(?:constraint\s+)?trigger\b/i.test(text)) {
      const m = new RegExp(
        `^create\\s+(?:or\\s+replace\\s+)?(?:constraint\\s+)?trigger\\s+(${IDENT})\\b[\\s\\S]*?\\bon\\s+${QUALIFIED}`,
        'i',
      ).exec(text)
      if (!m) return false
      const table = splitQualifiedName(m[2])
      if (this.tempTables.has(table.name.toLowerCase())) return true
      this.add({
        kind: 'trigger',
        schema: table.schema,
        table: table.name,
        name: unquoteIdent(m[1]),
        expected: true,
      })
      return true
    }

    if (/^create\s+policy\b/i.test(text)) {
      const m = new RegExp(`^create\\s+policy\\s+(${IDENT})\\s+on\\s+${QUALIFIED}`, 'i').exec(text)
      if (!m) return false
      const table = splitQualifiedName(m[2])
      if (this.tempTables.has(table.name.toLowerCase())) return true
      this.add({
        kind: 'policy',
        schema: table.schema,
        table: table.name,
        name: unquoteIdent(m[1]),
        expected: true,
      })
      return true
    }

    if (/^create\s+extension\b/i.test(text)) {
      const m = new RegExp(
        `^create\\s+extension\\s+(?:if\\s+not\\s+exists\\s+)?(${IDENT})`,
        'i',
      ).exec(text)
      if (!m) return false
      this.add({
        kind: 'extension',
        schema: null,
        name: unquoteIdent(m[1]),
        expected: true,
      })
      return true
    }

    // CREATE SCHEMA, CREATE SEQUENCE, etc. are not in this project's set.
    this.warn(`line ${line}: unrecognised CREATE statement: ${snippet(text)}`)
    return true
  }

  private parseAlterTable(text: string, line: number): void {
    const m = new RegExp(
      `^alter\\s+table\\s+(?:if\\s+exists\\s+)?(?:only\\s+)?${QUALIFIED}\\s+([\\s\\S]*)$`,
      'i',
    ).exec(text)
    if (!m) {
      this.warn(`line ${line}: unparsable ALTER TABLE was skipped`)
      return
    }
    const table = splitQualifiedName(m[1])
    if (this.tempTables.has(table.name.toLowerCase())) return

    for (const action of splitTopLevel(m[2], ',')) {
      if (/^add\s+constraint\b/i.test(action)) {
        const cm = new RegExp(
          `^add\\s+constraint\\s+(${IDENT})\\s+(unique|primary\\s+key)`,
          'i',
        ).exec(action)
        if (cm) {
          const name = unquoteIdent(cm[1])
          // A named UNIQUE/PRIMARY KEY constraint owns an index of the same name.
          // This branch has always recorded that index because it is what the
          // catalog query could prove; keep that shape. If the same file dropped
          // the constraint first, the drop is a `constraint` row with a different
          // key, so remove it explicitly: the add reinstates the object.
          this.forgetSuperseded('constraint', table.schema, table.name, name, true)
          this.add({
            kind: 'index',
            schema: table.schema,
            name,
            note: `index backing constraint ${name}`,
            expected: true,
          })
        } else {
          const check = new RegExp(
            `^add\\s+constraint\\s+(${IDENT})\\s+check\\b`,
            'i',
          ).exec(action)
          if (check) {
            // A named CHECK constraint is a row in pg_constraint identified by
            // its relation and name, and it owns no index. The index probe used
            // for UNIQUE/PRIMARY KEY therefore cannot see it, so dropping the
            // statement from the model (the old behaviour) left the query with
            // nothing to ask about the constraint. Record it as a `constraint`
            // object; `add` overwrites an earlier drop row because both share
            // this key, which is the last-write-wins order the DDL itself has.
            this.add({
              kind: 'constraint',
              schema: table.schema,
              table: table.name,
              name: unquoteIdent(check[1]),
              note: 'check constraint',
              expected: true,
            })
          } else {
            // FOREIGN KEY, EXCLUDE and any other named constraint stay
            // unmodelled. Guessing at their catalog representation would be
            // worse than saying so: the report must not silently omit them.
            this.warn(`line ${line}: constraint without an existence check was skipped: ${snippet(action)}`)
          }
        }
        continue
      }
      if (/^add\s+(?:primary\s+key|unique|foreign\s+key|check|exclude)\b/i.test(action)) {
        continue
      }
      if (/^add\s+column\b/i.test(action)) {
        const cm = new RegExp(
          `^add\\s+column\\s+(?:if\\s+not\\s+exists\\s+)?(${IDENT})`,
          'i',
        ).exec(action)
        if (!cm) {
          this.warn(`line ${line}: unparsable ADD COLUMN was skipped: ${snippet(action)}`)
          continue
        }
        this.add({
          kind: 'column',
          schema: table.schema,
          table: table.name,
          name: unquoteIdent(cm[1]),
          expected: true,
        })
        continue
      }
      if (/^add\b/i.test(action)) {
        // Legacy `ALTER TABLE t ADD col type` form (no COLUMN keyword).
        const cm = new RegExp(`^add\\s+(${IDENT})`, 'i').exec(action)
        if (cm) {
          this.add({
            kind: 'column',
            schema: table.schema,
            table: table.name,
            name: unquoteIdent(cm[1]),
            expected: true,
          })
        }
        continue
      }
      if (/^drop\s+column\b/i.test(action)) {
        const cm = new RegExp(
          `^drop\\s+column\\s+(?:if\\s+exists\\s+)?(${IDENT})`,
          'i',
        ).exec(action)
        if (cm) {
          this.add({
            kind: 'column',
            schema: table.schema,
            table: table.name,
            name: unquoteIdent(cm[1]),
            expected: false,
            note: 'dropped by this migration',
          })
        }
        continue
      }
      if (/^drop\s+constraint\b/i.test(action)) {
        const cm = new RegExp(
          `^drop\\s+constraint\\s+(?:if\\s+exists\\s+)?(${IDENT})`,
          'i',
        ).exec(action)
        if (cm) {
          const name = unquoteIdent(cm[1])
          // DROP CONSTRAINT names the constraint, not its type, so model it as a
          // constraint row in pg_constraint. That answers the only question the
          // report needs: is this name still attached to this relation? It also
          // covers CHECK constraints, which have no backing index at all. If an
          // earlier statement in this file added a UNIQUE/PRIMARY KEY under this
          // name, that add is an `index` row; DROP CONSTRAINT removes the index
          // too, so forget the now-superseded create.
          this.forgetSuperseded('index', table.schema, undefined, name, false)
          this.add({
            kind: 'constraint',
            schema: table.schema,
            table: table.name,
            name,
            expected: false,
            note: 'constraint dropped by this migration',
          })
        }
        continue
      }
      if (/^rename\b/i.test(action)) {
        this.warn(`line ${line}: RENAME is not modelled; object names after this point may be stale`)
      }
    }
  }

  private parseDrop(text: string, line: number): void {
    if (/^drop\s+table\b/i.test(text)) {
      const m = new RegExp(`^drop\\s+table\\s+(?:if\\s+exists\\s+)?([\\s\\S]+)$`, 'i').exec(text)
      if (!m) return
      for (const raw of this.dropNameList(m[1])) {
        const q = splitQualifiedName(raw)
        if (this.tempTables.has(q.name.toLowerCase())) continue
        this.add({
          kind: 'table',
          schema: q.schema,
          name: q.name,
          expected: false,
          note: 'dropped by this migration',
        })
      }
      return
    }

    if (/^drop\s+(?:materialized\s+)?view\b/i.test(text)) {
      const m = new RegExp(
        `^drop\\s+(?:materialized\\s+)?view\\s+(?:if\\s+exists\\s+)?([\\s\\S]+)$`,
        'i',
      ).exec(text)
      if (!m) return
      for (const raw of this.dropNameList(m[1])) {
        const q = splitQualifiedName(raw)
        this.add({
          kind: 'view',
          schema: q.schema,
          name: q.name,
          expected: false,
          note: 'dropped by this migration',
        })
      }
      return
    }

    if (/^drop\s+index\b/i.test(text)) {
      const m = new RegExp(
        `^drop\\s+index\\s+(?:concurrently\\s+)?(?:if\\s+exists\\s+)?([\\s\\S]+)$`,
        'i',
      ).exec(text)
      if (!m) return
      for (const raw of this.dropNameList(m[1])) {
        const q = splitQualifiedName(raw)
        this.add({
          kind: 'index',
          schema: q.schema,
          name: q.name,
          expected: false,
          note: 'dropped by this migration',
        })
      }
      return
    }

    if (/^drop\s+(?:function|procedure)\b/i.test(text)) {
      const m = new RegExp(
        `^drop\\s+(?:function|procedure)\\s+(?:if\\s+exists\\s+)?${QUALIFIED}`,
        'i',
      ).exec(text)
      if (!m) return
      const q = splitQualifiedName(m[1])
      if (q.schema === 'pg_temp') return
      this.add({
        kind: 'function',
        schema: q.schema,
        name: q.name,
        expected: false,
        note: 'dropped by this migration',
      })
      return
    }

    if (/^drop\s+type\b/i.test(text)) {
      const m = new RegExp(
        `^drop\\s+type\\s+(?:if\\s+exists\\s+)?${QUALIFIED}`,
        'i',
      ).exec(text)
      if (!m) return
      const q = splitQualifiedName(m[1])
      this.add({
        kind: 'type',
        schema: q.schema,
        name: q.name,
        expected: false,
        note: 'dropped by this migration',
      })
      return
    }

    if (/^drop\s+trigger\b/i.test(text)) {
      const m = new RegExp(
        `^drop\\s+trigger\\s+(?:if\\s+exists\\s+)?(${IDENT})\\s+on\\s+${QUALIFIED}`,
        'i',
      ).exec(text)
      if (!m) return
      const table = splitQualifiedName(m[2])
      if (this.tempTables.has(table.name.toLowerCase())) return
      this.add({
        kind: 'trigger',
        schema: table.schema,
        table: table.name,
        name: unquoteIdent(m[1]),
        expected: false,
        note: 'dropped by this migration',
      })
      return
    }

    if (/^drop\s+policy\b/i.test(text)) {
      const m = new RegExp(
        `^drop\\s+policy\\s+(?:if\\s+exists\\s+)?(${IDENT})\\s+on\\s+${QUALIFIED}`,
        'i',
      ).exec(text)
      if (!m) return
      const table = splitQualifiedName(m[2])
      if (this.tempTables.has(table.name.toLowerCase())) return
      this.add({
        kind: 'policy',
        schema: table.schema,
        table: table.name,
        name: unquoteIdent(m[1]),
        expected: false,
        note: 'dropped by this migration',
      })
      return
    }

    if (/^drop\s+extension\b/i.test(text)) {
      const m = new RegExp(
        `^drop\\s+extension\\s+(?:if\\s+exists\\s+)?(${IDENT})`,
        'i',
      ).exec(text)
      if (!m) return
      this.add({
        kind: 'extension',
        schema: null,
        name: unquoteIdent(m[1]),
        expected: false,
        note: 'dropped by this migration',
      })
      return
    }

    this.warn(`line ${line}: unrecognised DROP statement: ${snippet(text)}`)
  }

  private dropNameList(rest: string): string[] {
    const cleaned = rest.replace(/\s+(?:cascade|restrict)\s*$/i, '').trim()
    return splitTopLevel(cleaned, ',').map((s) => s.trim()).filter(Boolean)
  }
}

function snippet(text: string, max = 100): string {
  const oneLine = text.replace(/\s+/g, ' ').trim()
  return oneLine.length <= max ? oneLine : `${oneLine.slice(0, max - 1)}…`
}

// ---------------------------------------------------------------------------
// Inventory
// ---------------------------------------------------------------------------

const MIGRATIONS_DIR = join(process.cwd(), 'supabase', 'migrations')

function readMigrations(): MigrationModel[] {
  if (!existsSync(MIGRATIONS_DIR)) {
    throw new Error(`migrations directory not found: ${MIGRATIONS_DIR}`)
  }

  const files = readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort()

  const models: MigrationModel[] = []
  for (const file of files) {
    const m = /^(\d+)_(.+)\.sql$/.exec(file)
    if (!m) {
      throw new Error(`migration filename does not match <version>_<name>.sql: ${file}`)
    }
    const version = m[1]
    const name = m[2]
    const sql = readFileSync(join(MIGRATIONS_DIR, file), 'utf8')
    const parser = new MigrationParser(file)

    let parseError: string | null = null
    const leading = stripSqlComments(sql).trim()
    if (/^error\s*:\s*[0-9A-Z]{5}\s*:/i.test(leading)) {
      parseError =
        'file is committed psql ERROR output, not SQL; it cannot be parsed or applied (this is the file that makes `db push` abort)'
    } else {
      parser.parse(sql)
      parser.finalize()
    }

    if (!parseError && parser.objects.size === 0 && parser.unrecognized.length > 0) {
      parseError = `no schema objects could be parsed; unrecognised statements: ${parser.unrecognized
        .slice(0, 3)
        .join(' | ')}`
    }

    models.push({
      version,
      name,
      file,
      objects: [...parser.objects.values()],
      warnings: parser.warnings,
      unrecognized: parser.unrecognized,
      parseError,
      statementCount: parser.statementCount,
      hasDataStatements: parser.hasDataStatements,
      hasDoBlock: parser.hasDoBlock,
    })
  }
  return models
}

// ---------------------------------------------------------------------------
// SQL emission
// ---------------------------------------------------------------------------

function sqlLiteral(value: string): string {
  return `'${value.replace(/'/g, "''")}'`
}

export function generateSql(models: MigrationModel[]): string {
  const lines: string[] = []
  lines.push('-- Migration ledger reconciliation query.')
  lines.push('-- Generated by scripts/reconcile-migration-ledger.ts')
  lines.push('--')
  lines.push('-- Run this entire file in the Supabase SQL editor. It is a single SELECT:')
  lines.push('-- no psql meta-commands, no temporary tables, no writes.')
  lines.push('--')
  lines.push('-- One row per (migration, schema object). `exists` is the live catalog state.')
  lines.push('-- `expected_exists` is false only for objects the migration drops; for those,')
  lines.push('-- ABSENCE is the evidence that the migration ran.')
  lines.push('--')
  lines.push('-- Export or copy the result (JSON or TSV) and classify it with:')
  lines.push('--   npm run migrations:ledger-report -- --actual=/path/to/result.json')
  lines.push('--')

  const unparseable = models.filter((m) => m.parseError)
  if (unparseable.length > 0) {
    lines.push('-- Excluded as UNPARSEABLE (not queried):')
    for (const m of unparseable) lines.push(`--   ${m.file}`)
    lines.push('--')
  }
  const dataOnly = models.filter((m) => !m.parseError && m.objects.length === 0)
  if (dataOnly.length > 0) {
    lines.push('-- Creates no durable schema objects, so it cannot be tested here')
    lines.push('-- (DATA_ONLY_UNTESTABLE - the catalog cannot prove an UPDATE ran):')
    for (const m of dataOnly) lines.push(`--   ${m.file}`)
    lines.push('--')
  }

  const rows: string[] = []
  for (const model of models) {
    if (model.parseError) continue
    for (const o of model.objects) {
      const fields = inventoryFields(o)
      rows.push(
        `    (${[
          sqlLiteral(model.version),
          sqlLiteral(model.file),
          sqlLiteral(o.kind),
          sqlLiteral(displayName(o)),
          sqlLiteral(objectKey(o)),
          o.expected ? 'true' : 'false',
          sqlLiteral(fields.schema),
          sqlLiteral(fields.table),
          sqlLiteral(fields.name),
        ].join(', ')})`,
      )
    }
  }

  if (rows.length === 0) {
    throw new Error('no testable schema objects were found in any migration')
  }

  // The first row pins the column types; later rows can carry NULLs freely.
  const first = rows[0].trim()
  const typedFirst = first
    .replace(/^\(/, '(')
    .replace(
      /^\((.*)\)$/,
      (_all, inner: string) => {
        const parts = splitTopLevel(inner, ',')
        const types = ['text', 'text', 'text', 'text', 'text', 'boolean', 'text', 'text', 'text']
        const cast = parts.map((p, i) => {
          const value = p.trim()
          if (/^null$/i.test(value)) return `null::${types[i]}`
          return `${value}::${types[i]}`
        })
        return `(${cast.join(', ')})`
      },
    )
  rows[0] = `    ${typedFirst}`

  lines.push('with inventory (')
  lines.push('  version, migration, object_type, object_name, object_key,')
  lines.push('  expected_exists, schema_name, table_name, bare_name')
  lines.push(') as (')
  lines.push('  values')
  lines.push(rows.join(',\n'))
  lines.push(')')
  lines.push('select')
  lines.push('  version,')
  lines.push('  migration,')
  lines.push('  object_type,')
  lines.push('  object_name,')
  lines.push('  expected_exists,')
  lines.push('  object_key,')
  lines.push('  case object_type')
  lines.push(`    when 'table' then ${existenceExpressionByColumns('table')}`)
  lines.push(`    when 'column' then ${existenceExpressionByColumns('column')}`)
  lines.push(`    when 'index' then ${existenceExpressionByColumns('index')}`)
  lines.push(`    when 'constraint' then ${existenceExpressionByColumns('constraint')}`)
  lines.push(`    when 'view' then ${existenceExpressionByColumns('view')}`)
  lines.push(`    when 'function' then ${existenceExpressionByColumns('function')}`)
  lines.push(`    when 'type' then ${existenceExpressionByColumns('type')}`)
  lines.push(`    when 'trigger' then ${existenceExpressionByColumns('trigger')}`)
  lines.push(`    when 'policy' then ${existenceExpressionByColumns('policy')}`)
  lines.push(`    when 'extension' then ${existenceExpressionByColumns('extension')}`)
  lines.push('    else false')
  lines.push('  end as "exists"')
  lines.push('from inventory')
  lines.push('order by version, object_type, object_name;')
  lines.push('')
  return lines.join('\n')
}

interface InventoryFields {
  schema: string
  table: string
  name: string
}

function inventoryFields(o: SchemaObject): InventoryFields {
  const schema = o.schema ?? 'public'
  if (
    o.kind === 'column' ||
    o.kind === 'constraint' ||
    o.kind === 'trigger' ||
    o.kind === 'policy'
  ) {
    return { schema, table: o.table ?? '', name: o.name }
  }
  if (o.kind === 'extension') return { schema: '', table: '', name: o.name }
  return { schema, table: '', name: o.name }
}

/** Catalog predicate that reads the inventory CTE's columns. */
function existenceExpressionByColumns(kind: ObjectKind): string {
  switch (kind) {
    case 'table':
      return `exists (select 1 from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace where n.nspname = schema_name and c.relname = bare_name and c.relkind in ('r','p','f'))`
    case 'column':
      return `exists (select 1 from pg_catalog.pg_attribute a join pg_catalog.pg_class c on c.oid = a.attrelid join pg_catalog.pg_namespace n on n.oid = c.relnamespace where n.nspname = schema_name and c.relname = table_name and a.attname = bare_name and a.attnum > 0 and not a.attisdropped)`
    case 'index':
      return `exists (select 1 from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace where n.nspname = schema_name and c.relname = bare_name and c.relkind = 'i')`
    case 'constraint':
      // Constraint names are unique per relation, not per schema, so the probe
      // must join through the owning table as well as the namespace. contype is
      // deliberately not filtered: this kind is also used for DROP CONSTRAINT,
      // whose statement does not say whether the constraint was CHECK, UNIQUE
      // or PRIMARY KEY. Filtering to 'c' would make a surviving UNIQUE
      // constraint look absent and turn a failed drop into a false APPLIED.
      return `exists (select 1 from pg_catalog.pg_constraint c join pg_catalog.pg_class r on r.oid = c.conrelid join pg_catalog.pg_namespace n on n.oid = r.relnamespace where n.nspname = schema_name and r.relname = table_name and c.conname = bare_name)`
    case 'view':
      return `exists (select 1 from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace where n.nspname = schema_name and c.relname = bare_name and c.relkind in ('v','m'))`
    case 'function':
      return `exists (select 1 from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace where n.nspname = schema_name and p.proname = bare_name)`
    case 'type':
      return `exists (select 1 from pg_catalog.pg_type t join pg_catalog.pg_namespace n on n.oid = t.typnamespace where n.nspname = schema_name and t.typname = bare_name and t.typtype in ('e','c','d','r','m'))`
    case 'trigger':
      return `exists (select 1 from pg_catalog.pg_trigger t join pg_catalog.pg_class c on c.oid = t.tgrelid join pg_catalog.pg_namespace n on n.oid = c.relnamespace where n.nspname = schema_name and c.relname = table_name and t.tgname = bare_name and not t.tgisinternal)`
    case 'policy':
      return `exists (select 1 from pg_catalog.pg_policies p where p.schemaname = schema_name and p.tablename = table_name and p.policyname = bare_name)`
    case 'extension':
      return `exists (select 1 from pg_catalog.pg_extension e where e.extname = bare_name)`
  }
}

// ---------------------------------------------------------------------------
// Actual-result parsing
// ---------------------------------------------------------------------------

function parseJsonActual(text: string): ActualRow[] {
  const parsed = JSON.parse(text) as unknown
  let rawRows: unknown[]
  if (Array.isArray(parsed)) rawRows = parsed
  else if (parsed && typeof parsed === 'object' && Array.isArray((parsed as { rows?: unknown }).rows)) {
    rawRows = (parsed as { rows: unknown[] }).rows
  } else {
    throw new Error('JSON actual file must be an array of rows or an object with a "rows" array')
  }
  return rawRows.map((row, index) => normalizeActualRow(row, index))
}

function normalizeActualRow(row: unknown, index: number): ActualRow {
  if (!row || typeof row !== 'object') {
    throw new Error(`actual row ${index + 1} is not an object`)
  }
  const r = row as Record<string, unknown>
  const version = String(r.version ?? r.Version ?? '').trim()
  const migration = String(r.migration ?? r.Migration ?? r.file ?? '').trim()
  const objectType = String(r.object_type ?? r.objectType ?? r.type ?? '').trim()
  const objectName = String(r.object_name ?? r.objectName ?? r.name ?? '').trim()
  const objectKey = String(r.object_key ?? r.objectKey ?? '').trim()
  const existsRaw = r.exists ?? r.Exists
  const expectedRaw = r.expected_exists ?? r.expectedExists
  if (!version && !migration) {
    throw new Error(`actual row ${index + 1} has neither version nor migration`)
  }
  return {
    version: version || migration.match(/^(\d+)/)?.[1] || '',
    migration,
    objectType,
    objectName,
    objectKey,
    exists: toBoolean(existsRaw),
    expectedExists: expectedRaw === undefined || expectedRaw === null ? null : toBoolean(expectedRaw),
  }
}

function toBoolean(value: unknown): boolean {
  if (typeof value === 'boolean') return value
  const s = String(value ?? '').trim().toLowerCase()
  return s === 'true' || s === 't' || s === '1' || s === 'yes' || s === 'y'
}

function splitDelimitedLine(line: string, delimiter: string): string[] {
  const out: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
      continue
    }
    if (ch === delimiter && !inQuotes) {
      out.push(current)
      current = ''
      continue
    }
    current += ch
  }
  out.push(current)
  return out.map((s) => s.trim())
}

function parseDelimitedActual(text: string): ActualRow[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
  if (lines.length < 2) throw new Error('actual file has no data rows')
  const delimiter = lines[0].includes('\t') ? '\t' : ','
  const header = splitDelimitedLine(lines[0], delimiter).map((h) => h.toLowerCase())
  const columnIndex = (...names: string[]) => {
    for (const name of names) {
      const i = header.indexOf(name)
      if (i !== -1) return i
    }
    return -1
  }
  const versionI = columnIndex('version')
  const migrationI = columnIndex('migration', 'file')
  const typeI = columnIndex('object_type', 'type')
  const nameI = columnIndex('object_name', 'name')
  const keyI = columnIndex('object_key', 'key')
  const existsI = columnIndex('exists')
  if (existsI === -1) throw new Error('actual file has no "exists" column')

  const rows: ActualRow[] = []
  for (let lineNo = 1; lineNo < lines.length; lineNo++) {
    const cells = splitDelimitedLine(lines[lineNo], delimiter)
    const version = versionI === -1 ? '' : cells[versionI] ?? ''
    const migration = migrationI === -1 ? '' : cells[migrationI] ?? ''
    rows.push(
      normalizeActualRow(
        {
          version,
          migration,
          object_type: typeI === -1 ? '' : cells[typeI],
          object_name: nameI === -1 ? '' : cells[nameI],
          object_key: keyI === -1 ? '' : cells[keyI],
          exists: cells[existsI],
        },
        lineNo,
      ),
    )
  }
  return rows
}

function readActual(path: string): ActualRow[] {
  if (!existsSync(path)) throw new Error(`actual result file not found: ${path}`)
  const text = readFileSync(path, 'utf8').trim()
  if (!text) throw new Error(`actual result file is empty: ${path}`)
  if (text.startsWith('[') || text.startsWith('{')) return parseJsonActual(text)
  return parseDelimitedActual(text)
}

// ---------------------------------------------------------------------------
// Classification
// ---------------------------------------------------------------------------

function notesFor(model: MigrationModel): string[] {
  const notes: string[] = []
  if (model.parseError) notes.push(model.parseError)
  if (!model.parseError && model.objects.length === 0) {
    notes.push('no durable schema objects; applied-state cannot be inferred from the catalog')
    if (model.hasDataStatements) notes.push('file contains UPDATE/INSERT/DELETE')
  }
  if (model.hasDataStatements && model.objects.length > 0) {
    notes.push('also changes data; only the schema objects are verified')
  }
  if (model.hasDoBlock) notes.push('contains DO block; static DDL inside it is inspected')
  if (model.unrecognized.length > 0) {
    notes.push(`${model.unrecognized.length} unrecognised statement(s) - see --json`)
  }
  if (model.warnings.length > 0) {
    notes.push(`${model.warnings.length} parse warning(s) - see --json`)
  }
  return notes
}

function classify(models: MigrationModel[], actual: ActualRow[]): MigrationResult[] {
  const byVersion = new Map<string, Map<string, boolean>>()
  for (const row of actual) {
    const version = row.version || row.migration.match(/^(\d+)/)?.[1] || ''
    if (!version) continue
    let map = byVersion.get(version)
    if (!map) {
      map = new Map<string, boolean>()
      byVersion.set(version, map)
    }
    map.set(row.objectKey || `${row.objectType}|${row.objectName}`, row.exists)
  }

  const results: MigrationResult[] = []
  for (const model of models) {
    const notes = notesFor(model)
    if (model.parseError) {
      results.push({
        model,
        status: 'UNAPPLICABLE',
        notes,
        present: 0,
        checked: 0,
        missingRows: 0,
      })
      continue
    }
    if (model.objects.length === 0) {
      results.push({
        model,
        status: 'DATA_ONLY_UNTESTABLE',
        notes,
        present: 0,
        checked: 0,
        missingRows: 0,
      })
      continue
    }

    const rows = byVersion.get(model.version)
    if (!rows) {
      results.push({
        model,
        status: 'UNKNOWN',
        notes: [...notes, 'no rows for this version in the actual result'],
        present: 0,
        checked: model.objects.length,
        missingRows: model.objects.length,
      })
      continue
    }

    let present = 0
    let missingRows = 0
    for (const o of model.objects) {
      const direct = rows.get(objectKey(o))
      if (direct === undefined) {
        missingRows++
        continue
      }
      if (direct) present++
    }

    const creates = model.objects.filter((o) => o.expected)
    const drops = model.objects.filter((o) => !o.expected)
    let createdPresent = 0
    let dropsStillPresent = 0
    let absentDrops = 0
    for (const o of creates) if (rows.get(objectKey(o)) === true) createdPresent++
    for (const o of drops) {
      const exists = rows.get(objectKey(o))
      if (exists === true) dropsStillPresent++
      if (exists === false) absentDrops++
    }

    let status: Classification
    if (missingRows > 0) {
      status = 'UNKNOWN'
      notes.push(`${missingRows}/${model.objects.length} object(s) missing from the actual result`)
    } else if (creates.length === 0) {
      // Drop-only migration: absence is the evidence.
      if (absentDrops === drops.length) {
        status = 'APPLIED'
        notes.push(
          'verified by absence (drop-only; absence cannot distinguish "dropped" from "never created")',
        )
      } else if (absentDrops > 0) {
        status = 'PARTIAL'
      } else {
        status = 'NOT_APPLIED'
      }
    } else if (createdPresent === creates.length && dropsStillPresent === 0) {
      status = 'APPLIED'
    } else if (createdPresent === 0 && dropsStillPresent === 0) {
      status = 'NOT_APPLIED'
    } else {
      status = 'PARTIAL'
    }

    results.push({
      model,
      status,
      notes,
      present,
      checked: model.objects.length,
      missingRows,
    })
  }
  return results
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

function pad(value: string, width: number): string {
  return value.length >= width ? value : value + ' '.repeat(width - value.length)
}

function generateReport(results: MigrationResult[]): string {
  const lines: string[] = []
  const counts = new Map<Classification, number>()
  for (const r of results) counts.set(r.status, (counts.get(r.status) ?? 0) + 1)

  lines.push('Migration ledger reconciliation report')
  lines.push('======================================')
  lines.push(`Migrations parsed: ${results.length}`)
  for (const status of [
    'APPLIED',
    'NOT_APPLIED',
    'PARTIAL',
    'UNAPPLICABLE',
    'DATA_ONLY_UNTESTABLE',
    'UNKNOWN',
  ] as Classification[]) {
    lines.push(`  ${pad(status, 22)} ${counts.get(status) ?? 0}`)
  }
  lines.push('')

  lines.push('Status                 Objects  Notes')
  lines.push('(Objects is exist/total; for a drop-only migration it is absent/total.)')
  lines.push('-'.repeat(100))
  for (const r of results) {
    const dropOnly = r.checked > 0 && r.model.objects.every((o) => !o.expected)
    let objects = '-'
    if (r.checked > 0) {
      objects = dropOnly
        ? `${r.checked - r.present}/${r.checked} absent`
        : `${r.present}/${r.checked}`
    }
    lines.push(
      `${pad(r.status, 22)} ${pad(objects, 8)} ${r.model.file}${
        r.notes.length > 0 ? `  [${r.notes.join('; ')}]` : ''
      }`,
    )
  }
  lines.push('')

  const applied = results.filter((r) => r.status === 'APPLIED')
  const partial = results.filter((r) => r.status === 'PARTIAL')
  const dataOnly = results.filter((r) => r.status === 'DATA_ONLY_UNTESTABLE')
  const unparseable = results.filter((r) => r.status === 'UNAPPLICABLE')
  const unknown = results.filter((r) => r.status === 'UNKNOWN')

  if (partial.length > 0) {
    lines.push('PARTIAL migrations need a human look before the ledger is touched:')
    for (const r of partial) lines.push(`  ${r.model.file}`)
    lines.push('')
  }
  if (unknown.length > 0) {
    lines.push('UNKNOWN migrations had missing measurements; re-run the SQL and check the export:')
    for (const r of unknown) lines.push(`  ${r.model.file}`)
    lines.push('')
  }
  const dropOnlyApplied = applied.filter(
    (r) => r.model.objects.length > 0 && r.model.objects.every((o) => !o.expected),
  )
  if (dropOnlyApplied.length > 0) {
    lines.push('APPLIED by ABSENCE (drop-only migrations):')
    lines.push('Their objects are gone, which is what the migration does. Absence is weaker')
    lines.push('evidence than presence: the object may never have existed. Review these rows.')
    for (const r of dropOnlyApplied) lines.push(`  ${r.model.file}`)
    lines.push('')
  }

  const mixed = applied.filter((r) => r.model.hasDataStatements)
  if (mixed.length > 0) {
    lines.push('APPLIED migrations that ALSO change data:')
    lines.push('Their schema objects exist, but the data effect is not proven by the catalog.')
    lines.push('Review these before backfilling; they are included in the INSERT below.')
    for (const r of mixed) lines.push(`  ${r.model.file}`)
    lines.push('')
  }

  if (dataOnly.length > 0) {
    lines.push('DATA_ONLY_UNTESTABLE: the catalog cannot prove these ran.')
    lines.push('They create no durable schema objects. The user must decide; all current ones are')
    lines.push('re-runnable, which is why omitting them from the backfill is safe:')
    for (const r of dataOnly) lines.push(`  ${r.model.file}`)
    lines.push('')
  }
  if (unparseable.length > 0) {
    lines.push('UNAPPLICABLE: these files are not valid SQL and are never backfilled:')
    for (const r of unparseable) lines.push(`  ${r.model.file}`)
    lines.push('')
  }

  lines.push(`Ledger backfill for the ${applied.length} APPLIED migration(s):`)
  lines.push('-- Review this before running. It only inserts; it never deletes or updates.')
  if (applied.length === 0) {
    lines.push('-- (none)')
  } else {
    lines.push(
      'insert into supabase_migrations.schema_migrations (version, name, statements) values',
    )
    const values = applied.map((r) => {
      const marker =
        '-- reconciled by scripts/reconcile-migration-ledger.ts from live catalog state; not executed by the CLI'
      return `  (${sqlLiteral(r.model.version)}, ${sqlLiteral(
        r.model.name,
      )}, array[${sqlLiteral(marker)}]::text[])`
    })
    lines.push(values.join(',\n'))
    lines.push('on conflict (version) do nothing;')
  }
  lines.push('')
  lines.push(
    '-- Assumption: statements is text[] in Supabase CLI ledgers. The marker records that',
  )
  lines.push('-- this row was reconciled, not replayed by the CLI.')
  lines.push('')
  return lines.join('\n')
}

// ---------------------------------------------------------------------------
// Live catalog mode
// ---------------------------------------------------------------------------

/** The connection variables `--run` accepts, in preference order. */
function databaseUrl(): string | undefined {
  return (
    process.env.DATABASE_URL ??
    process.env.SUPABASE_DB_URL ??
    process.env.POSTGRES_URL_NON_POOLING ??
    process.env.POSTGRES_URL
  )
}

/**
 * The generated query is one `with ... select`.
 *
 * `--run` executes it inside a READ ONLY transaction, so a write would already
 * fail at the server. This check is the second lock: a second statement tacked
 * onto the string would also be inside that transaction and could be a write
 * that some future edit introduced, and a scheduled job must not rely on the
 * transaction setting alone. It also catches a future edit that makes the
 * query start with something other than WITH/SELECT.
 */
export function assertReadOnlyCatalogQuery(sql: string): void {
  const body = stripSqlComments(sql).trim()
  const withoutTrailing = body.replace(/;\s*$/, '')
  if (/;\s*\S/.test(withoutTrailing)) {
    throw new Error('the catalog query must be a single statement')
  }
  if (!/^(?:with|select)\b/i.test(withoutTrailing)) {
    throw new Error('the catalog query must start with WITH or SELECT')
  }
}

/**
 * Turn the pg result rows of `generateSql` into the classification the
 * paste-back path uses. The column names are the query's own aliases:
 * version, migration, object_type, object_name, expected_exists, object_key,
 * exists. Exported so the mapping is tested without a database.
 */
export function reportFromCatalogRows(
  models: MigrationModel[],
  rows: ReadonlyArray<Record<string, unknown>>,
): string {
  const actual = rows.map((row, index) => normalizeActualRow(row, index))
  return generateReport(classify(models, actual))
}

/**
 * What the live ledger says, as a note. The generated query proves objects by
 * their catalog existence; it never reads `schema_migrations`, so this is the
 * one place the ledger's own contents are reported. A ledger that is not a
 * record of what ran is the defect this tool was written for, so the count is
 * printed next to the catalog classification instead of being left implicit.
 */
async function readLedgerVersions(client: import('pg').Client): Promise<string> {
  try {
    const { rows } = await client.query<{ version: string }>(
      'select version from supabase_migrations.schema_migrations order by version',
    )
    const recorded = rows.map((row) => row.version)
    return (
      `Live migration ledger: ${recorded.length} recorded version(s)` +
      (recorded.length > 0 ? ` (latest ${recorded[recorded.length - 1]})` : '') +
      '. That is the ledger, not what ran; the classification below is what the catalog proves.'
    )
  } catch (error) {
    return (
      `Live migration ledger: not readable (${(error as Error).message.split('\n')[0]}); ` +
      'the classification below is catalog-only.'
    )
  }
}

/**
 * Execute the reconciliation query end-to-end against a Postgres connection.
 *
 * `begin transaction read only` is the enforcement, not a convention: Postgres
 * raises 25006 for any write in this transaction, and the read-only role the
 * workflow uses also sets `default_transaction_read_only`. The transaction is
 * rolled back explicitly so the connection cannot leave state behind even if a
 * future edit adds a statement.
 */
async function reconcileAgainstDatabase(
  models: MigrationModel[],
  url: string,
): Promise<string> {
  const sql = generateSql(models)
  assertReadOnlyCatalogQuery(sql)
  const { Client } = await import('pg')
  const client = new Client({ connectionString: url, connectionTimeoutMillis: 15000 })
  await client.connect()
  try {
    await client.query('begin transaction read only')
    await client.query("set local statement_timeout = '120s'")
    const { rows } = await client.query(sql)
    const report = reportFromCatalogRows(models, rows as Array<Record<string, unknown>>)
    const ledger = await readLedgerVersions(client)
    await client.query('rollback')
    return `${ledger}\n\n${report}`
  } finally {
    await client.end().catch(() => {})
  }
}

function inventoryJson(models: MigrationModel[]): string {
  return JSON.stringify(
    models.map((m) => ({
      version: m.version,
      name: m.name,
      file: m.file,
      parseError: m.parseError,
      statementCount: m.statementCount,
      hasDataStatements: m.hasDataStatements,
      hasDoBlock: m.hasDoBlock,
      objects: m.objects.map((o) => ({
        ...o,
        key: objectKey(o),
        display: displayName(o),
      })),
      warnings: m.warnings,
      unrecognized: m.unrecognized,
    })),
    null,
    2,
  )
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const args = process.argv.slice(2)
  const has = (flag: string) => args.includes(flag)
  const valueOf = (name: string): string | undefined => {
    // Last occurrence wins, so a caller can override a default appended by npm.
    for (let i = args.length - 1; i >= 0; i--) {
      const arg = args[i]
      if (arg.startsWith(`${name}=`)) return arg.slice(name.length + 1)
      if (arg === name) return args[i + 1]
    }
    return undefined
  }

  if (has('--help') || has('-h')) {
    process.stdout.write(
      [
        'Usage:',
        '  tsx scripts/reconcile-migration-ledger.ts [--sql] [--out=<file>]',
        '  tsx scripts/reconcile-migration-ledger.ts --report [--actual=<file>] [--out=<file>]',
        '  tsx scripts/reconcile-migration-ledger.ts --json [--out=<file>]',
        '  tsx scripts/reconcile-migration-ledger.ts --run [--database-url=<url>] [--out=<file>]',
        '',
        'Modes:',
        '  --sql     Emit the pasteable catalog query (default).',
        '  --report  Classify migrations from a pasted-back result and emit the backfill INSERT.',
        '  --run     Execute the catalog query read-only and classify from its rows.',
        '  --json    Dump the parsed inventory (objects, warnings, parse failures).',
        '',
        '--actual accepts JSON (array of rows or { "rows": [...] }) or the TSV/CSV',
        'clipboard copy of the SQL editor result.',
        '',
        '--report without --actual reads migration-ledger-actual.json if present.',
        '',
        '--run reads DATABASE_URL / SUPABASE_DB_URL / POSTGRES_URL_NON_POOLING /',
        'POSTGRES_URL unless --database-url is given. It never writes: the query',
        'runs in a READ ONLY transaction and the printed backfill is not executed.',
        '',
        'The other modes never connect to a database and never write ledger rows.',
      ].join('\n') + '\n',
    )
    return
  }

  const models = readMigrations()
  let output: string

  if (has('--json')) {
    output = inventoryJson(models)
  } else if (has('--report') || valueOf('--actual') !== undefined) {
    const actualPath = valueOf('--actual') ?? 'migration-ledger-actual.json'
    const actual = readActual(actualPath)
    output = generateReport(classify(models, actual))
  } else if (has('--run')) {
    const url = valueOf('--database-url') ?? databaseUrl()
    if (!url?.trim()) {
      throw new Error(
        '--run needs a Postgres connection string: set DATABASE_URL, SUPABASE_DB_URL, ' +
          'POSTGRES_URL_NON_POOLING or POSTGRES_URL, or pass --database-url=<url>',
      )
    }
    output = await reconcileAgainstDatabase(models, url)
  } else {
    output = generateSql(models)
  }

  const outPath = valueOf('--out')
  if (outPath) {
    writeFileSync(outPath, output)
    process.stderr.write(`wrote ${outPath}\n`)
  } else {
    process.stdout.write(output)
  }
}

/**
 * True when this file was started by Node (or tsx), false when a test or another
 * module imports it. Parsing the migration directory must stay a side effect of
 * the CLI only.
 */
function isDirectExecution(): boolean {
  const entry = process.argv[1]
  return entry !== undefined && import.meta.url === pathToFileURL(entry).href
}

if (isDirectExecution()) {
  main().catch((error) => {
    const message = error instanceof Error ? error.message : String(error)
    process.stderr.write(`reconcile-migration-ledger: ${message}\n`)
    process.exit(1)
  })
}

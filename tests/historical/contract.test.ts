import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const ROOT = process.cwd()
const MIGRATION = join(ROOT, 'supabase/migrations/20261026110000_historical_texts_provenance.sql')

function read(relative: string): string {
  return readFileSync(join(ROOT, relative), 'utf8')
}

describe('historical_texts migration contract', () => {
  const sql = readFileSync(MIGRATION, 'utf8')

  it('adds every required provenance column idempotently', () => {
    for (const column of [
      'source_edition',
      'translator',
      'retrieved_at',
      'public_domain',
      'public_domain_rationale',
      'content_sha256',
      'source_locator',
      'import_key',
    ]) {
      expect(sql.toLowerCase()).toContain(`add column if not exists ${column}`)
    }
  })

  it('dedupes before creating the unique indexes and documents the tiebreak', () => {
    const dedupeIndex = sql.indexOf('row_number() over')
    const indexIndex = sql.indexOf('create unique index if not exists historical_texts_legacy_key_uidx')

    expect(dedupeIndex).toBeGreaterThan(-1)
    expect(indexIndex).toBeGreaterThan(dedupeIndex)
    expect(sql).toContain('Dedupe tiebreak')
    expect(sql).toContain('length(full_text) desc')
  })

  it('fails loudly with a readable message instead of silently skipping', () => {
    expect(sql).toContain('raise exception using')
    expect(sql).toContain('refusing to create a unique index over dirty rows')
    expect(sql).toContain('find-duplicate-historical-texts.sql')
  })

  it('replaces the old chunk-ordinal constraint and enforces the new key', () => {
    expect(sql).toContain('drop constraint if exists unique_historical_text')
    expect(sql).toContain('create unique index if not exists historical_texts_import_key_uidx')
    expect(sql).toContain('on public.historical_texts (import_key)')
  })

  it('gates provenance for importer rows without rewriting legacy rows', () => {
    expect(sql).toContain('historical_texts_import_provenance_check')
    expect(sql).toContain('import_key is null')
    expect(sql).toContain(') not valid;')
  })
})

describe('single-entry-point contract', () => {
  const entry = read('scripts/import-ccel-texts.ts')
  const shim = read('scripts/import-ccel-fulltexts.ts')

  it('routes both npm scripts through the shared importer', () => {
    expect(entry).toContain("from './lib/ccel/cli'")
    expect(shim).toContain("from './lib/ccel/cli'")
    expect(entry).toContain('runCli')
    expect(shim).toContain('runCli')
  })

  it('removes the old SELECT-then-INSERT duplication path', () => {
    for (const source of [entry, shim]) {
      expect(source).not.toContain('.maybeSingle()')
      expect(source).not.toContain('.insert(')
      expect(source).not.toContain('.update(')
    }
  })

  it('marks the full-text script as a deprecated shim', () => {
    expect(shim).toContain('DEPRECATED')
    expect(shim).toContain('shared importer')
  })
})

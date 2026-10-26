/**
 * Guard for the audio_cache hardening migration.
 *
 * There is no PostgreSQL connection in this suite by design, so this asserts
 * the SQL text: the DDL that must be re-runnable (the original migration's bare
 * CREATE TRIGGER / CREATE POLICY and its duplicated UNIQUE both failed on a
 * second run), the key_version marker, and the absence of a backfill.
 *
 * The comments are stripped before structural assertions so prose cannot
 * satisfy them, but the raw SQL is used for the "explains why legacy rows
 * cannot be re-derived" assertions, which are the point of the file.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const MIGRATION = '20261026100000_audio_cache_hardening.sql'

const SQL = readFileSync(join(process.cwd(), 'supabase', 'migrations', MIGRATION), 'utf8')
const CODE = SQL.replace(/--[^\n]*/g, '')

describe('audio_cache hardening migration: re-runnable DDL', () => {
  it('guards the trigger with a DROP before CREATE', () => {
    const drop = CODE.search(/drop\s+trigger\s+if\s+exists\s+update_audio_cache_accessed_at/i)
    const create = CODE.search(/create\s+trigger\s+update_audio_cache_accessed_at/i)

    // The old migration had only the CREATE, so a second run errored with
    // "trigger ... already exists".
    expect(drop).toBeGreaterThanOrEqual(0)
    expect(create).toBeGreaterThan(drop)
    expect((CODE.match(/create\s+trigger/gi) ?? []).length).toBe(1)
  })

  it('does not recreate the cache-table policies that RLS no longer needs', () => {
    expect(CODE).toMatch(/drop\s+policy\s+if\s+exists\s+"Audio cache is viewable by everyone"/i)
    expect(CODE).toMatch(/drop\s+policy\s+if\s+exists\s+"Users can manage audio cache"/i)
    expect(CODE).not.toMatch(/create\s+policy/i)
  })

  it('keeps every CREATE/DROP/ADD statement guarded', () => {
    expect(CODE).toMatch(/create\s+table\s+if\s+not\s+exists\s+public\.audio_cache/i)
    expect(CODE).toMatch(/create\s+index\s+if\s+not\s+exists/i)
    expect(CODE).toMatch(/add\s+column\s+if\s+not\s+exists\s+key_version/i)
    expect(CODE).not.toMatch(/add\s+column\s+(?!if\s+not\s+exists)/i)
    expect(CODE).not.toMatch(/drop\s+(table|index|trigger|policy)\s+(?!if\s+exists)/i)
    expect(CODE).not.toMatch(/create\s+(?!or\s+replace|table\s+if\s+not\s+exists|index\s+if\s+not\s+exists|trigger)[a-z]+/i)
  })
})

describe('audio_cache hardening migration: one unique constraint', () => {
  it('does not declare content_hash UNIQUE inline', () => {
    // This was the original: content_hash TEXT NOT NULL UNIQUE, which created
    // audio_cache_content_hash_key alongside CONSTRAINT unique_content_hash.
    expect(CODE).not.toMatch(/content_hash\s+text\s+not\s+null\s+unique/i)
  })

  it('drops the duplicate constraint only if it materialised, and creates one only if missing', () => {
    // Postgres collapses two identical UNIQUE declarations in one CREATE TABLE
    // (verified on a clean database), so an unconditional DROP would remove the
    // only constraint and rebuild its index. The count guards both directions.
    expect(CODE).toMatch(/content_hash_uniques\s*>\s*1/i)
    expect(CODE).toMatch(/content_hash_uniques\s*=\s*0/i)
    expect(CODE).toMatch(/drop\s+constraint\s+unique_content_hash/i)
    expect((CODE.match(/unique\s*\(\s*content_hash\s*\)/gi) ?? []).length).toBe(1)
    expect(CODE).toMatch(/add\s+constraint\s+audio_cache_content_hash_key\s+unique\s*\(\s*content_hash\s*\)/i)
    // The DROP happens only behind an existence check on that constraint name.
    expect(CODE).toMatch(/exists\s*\([\s\S]{0,240}conname\s*=\s*'unique_content_hash'/i)
  })

  it('drops the index that duplicated the unique index', () => {
    expect(CODE).toMatch(/drop\s+index\s+if\s+exists\s+public\.idx_audio_cache_hash/i)
  })
})

describe('audio_cache hardening migration: key version marker', () => {
  it('adds key_version as an explicit marker, not a defaulted value', () => {
    expect(CODE).toMatch(/key_version\s+integer/i)
    // A DEFAULT 2 would relabel legacy rows as current; NULL is the marker.
    expect(CODE).not.toMatch(/key_version\s+integer\s+not\s+null\s+default\s+2/i)
    expect(CODE).not.toMatch(/key_version\s+integer\s+default\s+2/i)
  })

  it('explains that legacy rows cannot be re-derived and are never matched', () => {
    expect(SQL).toMatch(/CANNOT be re-derived/i)
    expect(SQL).toMatch(/key_version IS NULL/i)
    expect(SQL).toMatch(/never matched again/i)
  })

  it('does not rewrite or backfill rows, and only deletes via the retention sweep', () => {
    expect(CODE).not.toMatch(/\bupdate\s+public\.audio_cache\s+set\s+content_hash\b/i)
    expect(CODE).not.toMatch(/\bdrop\s+column\b/i)

    // The only DELETE is the 90-day retention sweep inside
    // cleanup_old_audio_cache(); a key_version purge is intentionally left as
    // a commented-out statement for the operator.
    const deletes = CODE.match(/delete\s+from\s+public\.audio_cache[^;]*/gi) ?? []
    expect(deletes).toHaveLength(1)
    expect(deletes[0]).toMatch(/interval\s+'90 days'/i)
    expect(CODE).not.toMatch(/delete\s+from\s+public\.audio_cache\s+where\s+key_version/i)
  })
})

describe('audio_cache hardening migration: RLS and retention', () => {
  it('enables RLS and leaves the table service-role only', () => {
    expect(CODE).toMatch(/alter\s+table\s+public\.audio_cache\s+enable\s+row\s+level\s+security/i)
    // No CREATE POLICY anywhere means anon/authenticated are denied, which is
    // what stops cache poisoning and bulk payload reads.
    expect((CODE.match(/create\s+policy/gi) ?? []).length).toBe(0)
  })

  it('schedules retention only when pg_cron is already installed', () => {
    expect(CODE).toMatch(/create\s+or\s+replace\s+function\s+cleanup_old_audio_cache/i)
    expect(CODE).toMatch(/from\s+pg_extension\s+where\s+extname\s*=\s*'pg_cron'/i)
    expect(CODE).toMatch(/cron\.schedule\('audio-cache-cleanup'/i)
    // Installing an extension from a migration would fail on hosts without it.
    expect(CODE).not.toMatch(/create\s+extension/i)
  })

  it('documents the storage decision on the base64 column', () => {
    expect(CODE).toMatch(/comment\s+on\s+column\s+public\.audio_cache\.audio_data_base64/i)
    expect(SQL).toMatch(/Supabase Storage/i)
  })
})

/**
 * Guard for the privilege-hardening migration.
 *
 * The defect this closes is not one table: `pg_default_acl` granted the whole
 * `arwdDxtm` set to `anon` and `authenticated` on every new `public` table, so
 * each migration that created a table re-created the exposure. The assertions
 * below pin the three things that make the fix real:
 *
 *   1. the default privileges themselves (tables, sequences, functions);
 *   2. that the existing tables lost the privileges their policies cannot
 *      exercise, per table class;
 *   3. that the four legacy SECURITY DEFINER functions got a pinned
 *      `search_path`.
 *
 * There is no database in CI, so this is an assertion about the SQL text. It
 * fails on wrong SQL, not merely on a missing file. The live before/after is
 * recorded in `docs/audits/2026-11-23-privilege-hardening.md`.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const FILE = join(
  process.cwd(),
  'supabase',
  'migrations',
  '20261124120000_privilege_hardening.sql',
)

/** Remove line comments so prose cannot satisfy a SQL assertion. */
const SQL = readFileSync(FILE, 'utf8').replace(/--[^\n]*/g, '')

/** Collapse whitespace so a multi-line statement compares as one line. */
function squash(value: string): string {
  return value.replace(/\s+/g, ' ')
}

const FLAT = squash(SQL)

describe('the privilege-hardening migration', () => {
  it('is transactional and re-runnable', () => {
    expect(SQL).toMatch(/^\s*begin;/i)
    expect(SQL).toMatch(/commit;\s*$/i)
  })

  describe('default privileges', () => {
    for (const kind of ['tables', 'sequences', 'functions']) {
      it(`revokes ALL on future ${kind} from anon and authenticated`, () => {
        expect(FLAT).toMatch(
          new RegExp(
            `alter default privileges in schema public revoke all on ${kind} from anon, authenticated`,
            'i',
          ),
        )
      })
    }

    it('revokes the built-in PUBLIC EXECUTE on future functions as well', () => {
      // PostgreSQL merges this with the hard-wired default for functions, so it
      // does not by itself make a new function private (measured 2026-11-23).
      // The explicit per-function revoke in the template is what does; this
      // assertion keeps the statement in the file and documents the intent.
      expect(FLAT).toMatch(
        /alter default privileges in schema public revoke execute on functions from public/i,
      )
    })

    it('leaves service_role in place as the trusted server role', () => {
      expect(FLAT).not.toMatch(/revoke[^;]*from[^;]*service_role/i)
    })

    it('attempts the supabase_admin grantor and says so when it cannot', () => {
      // `postgres` is not a member of the `supabase_admin` superuser role, so
      // the statement fails with 42501 rather than silently doing nothing.
      expect(FLAT).toMatch(
        /execute 'alter default privileges for role supabase_admin in schema public revoke all on tables from anon, authenticated'/i,
      )
      expect(FLAT).toMatch(/when insufficient_privilege then/i)
      expect(SQL).toMatch(/run this block as a superuser/i)
    })
  })

  describe('existing tables whose policies permit only SELECT', () => {
    const READER_ONLY = [
      'aramaic_words',
      'author_profiles',
      'community_forums',
      'confidence_factors',
      'cosmic_cross_references',
      'cosmic_temporal_development',
      'cosmic_thematic_universe',
      'cultural_concept_mappings',
      'greek_words',
      'hebrew_words',
      'historical_contexts',
      'passage_embeddings',
      'political_contexts',
      'political_semantics',
      'semantic_evolution',
      'translation_context_profiles',
      'translation_feedback',
      'translation_memory',
      'word_embeddings',
      'word_sense_disambiguation',
    ]

    const block = SQL.match(
      /revoke insert, update, delete on table([\s\S]*?)from anon, authenticated;/i,
    )?.[1]

    it('revokes INSERT, UPDATE and DELETE from exactly those tables', () => {
      expect(block, 'reader-only revoke block').toBeTruthy()
      const named = [...block!.matchAll(/public\.([a-z_]+)/gi)].map((m) => m[1])
      expect(named.sort()).toEqual([...READER_ONLY].sort())
    })

    it('keeps SELECT — every one of them has a public read policy', () => {
      expect(block!).not.toMatch(/select/i)
    })
  })

  describe('tables that keep some writes', () => {
    const EXPECTED: Array<[string, string]> = [
      ['community_annotations', 'delete'],
      ['community_event_rsvps', 'update'],
      ['community_group_members', 'update'],
      ['community_profiles', 'delete'],
      ['community_votes', 'update'],
      ['cosmic_source_manifest', 'insert, delete'],
      ['cosmic_text_repository', 'update, delete'],
      ['devotional_sent_log', 'insert, update, delete'],
      ['devotional_subscriptions', 'delete'],
      ['performance_metrics', 'update, delete'],
      ['personal_lexicon_revisions', 'update, delete'],
      ['semantic_searches', 'update, delete'],
      ['study_messages', 'update'],
      ['user_profiles', 'delete'],
    ]

    for (const [table, privileges] of EXPECTED) {
      it(`narrows public.${table} to ${privileges}-free`, () => {
        expect(FLAT).toMatch(
          new RegExp(
            `revoke ${privileges} on table public\\.${table} from anon, authenticated`,
            'i',
          ),
        )
      })
    }

    it('removes anonymous writes where the policy requires authenticated', () => {
      for (const table of ['cross_references', 'historical_texts', 'thematic_connections']) {
        expect(FLAT).toMatch(
          new RegExp(
            `revoke insert, update, delete on table public\\.${table} from anon;`,
            'i',
          ),
        )
      }
    })

    it('removes every anon privilege on sermon runs, which has no anon policy', () => {
      expect(FLAT).toMatch(
        /revoke select, insert, update, delete on table public\.sermon_runs from anon;/i,
      )
    })

    it('closes the private audio cache entirely to both client roles', () => {
      expect(FLAT).toMatch(/revoke all on table public\.audio_cache from anon, authenticated;/i)
    })
  })

  describe('privileges that bypass RLS', () => {
    it('sweeps TRUNCATE, REFERENCES, TRIGGER and MAINTAIN from owned relations', () => {
      expect(FLAT).toMatch(
        /revoke truncate, references, trigger, maintain on table public\.%I from anon, authenticated/i,
      )
      // The sweep must be limited to relations this role owns, or `postgres`
      // aborts the transaction on the PostGIS objects it does not own.
      expect(FLAT).toMatch(/pg_get_userbyid\(c\.relowner\) = 'postgres'/i)
    })

    it('does not write through an auto-updatable view', () => {
      expect(FLAT).toMatch(
        /revoke insert, update, delete on table public\.%I from anon, authenticated/i,
      )
      expect(FLAT).toMatch(/c\.relkind in \('v', 'm'\)/i)
    })

    it('never names the PostGIS relation the RLS batches are forbidden to alter', () => {
      expect(SQL).not.toMatch(/alter\s+table\s+public\.spatial_ref_sys\b/i)
    })
  })

  describe('SECURITY DEFINER search_path pinning', () => {
    const SIGNATURES = [
      'public.get_author_profile(text)',
      'public.get_boundaries_as_geojson(text)',
      'public.get_contextual_translation(text, jsonb)',
      'public.get_historical_context(text)',
    ]

    for (const signature of SIGNATURES) {
      it(`pins ${signature} to public, pg_temp`, () => {
        expect(FLAT).toMatch(
          new RegExp(
            `alter function ${signature.replace(/[().]/g, (c) => `\\${c}`)} set search_path = public, pg_temp;`,
            'i',
          ),
        )
      })
    }
  })
})

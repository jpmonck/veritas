# Privilege hardening — default ACLs, existing grants, definer functions

Date: 2026-11-23. Migration: `20261124120000_privilege_hardening.sql`
(ledger `version 20261123161814`). Template:
`docs/guides/MIGRATION_TEMPLATE.md`.

Backlog item: `docs/REMAINING_TASKS.md` P1, "stop the class recurring", plus
the P2 split-citation defect and the `hebrew_occurrence_morphemes` residue.

All measurements are from the live project `quxkresmbyfgfzaemadj` through the
Supabase MCP (`execute_sql`, `apply_migration`, `list_migrations`); there is no
local copy of the schema.

## 1. Before and after: `pg_default_acl` for `public`

Before (read 2026-11-23, before any change):

| grantor | obj type | ACL |
| --- | --- | --- |
| `postgres` | `r` (tables) | `anon=arwdDxtm`, `authenticated=arwdDxtm` — ALL |
| `postgres` | `S` (sequences) | `anon=rwU`, `authenticated=rwU` |
| `postgres` | `f` (functions) | `anon=X`, `authenticated=X` |
| `supabase_admin` | `r`, `S`, `f` in `public` | same shape |

After `20261124120000_privilege_hardening.sql`:

| grantor | obj type | ACL |
| --- | --- | --- |
| `postgres` | `r` (tables) | `{postgres=arwdDxtm,service_role=arwdDxtm}` |
| `postgres` | `S` (sequences) | `{postgres=rwU,service_role=rwU}` |
| `postgres` | `f` (functions) | `{postgres=X,service_role=X}` |
| `supabase_admin` | `r`, `S`, `f` in `public` | **unchanged** — see §7 |

`service_role` is kept deliberately: it is the trusted server role
(`rolbypassrls`) and every server route, import and cron job writes with it.

### Functions are the exception, measured

`ALTER DEFAULT PRIVILEGES ... REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC` **does not
remove** PostgreSQL's hard-wired `PUBLIC=X`. Measured in a transaction after the
migration:

```
before                        {postgres=X/postgres,service_role=X/postgres}
after revoke-public           {postgres=X/postgres,service_role=X/postgres}
create function _probe()      {=X/postgres,postgres=X/postgres,service_role=X/postgres}
```

The `anon`/`authenticated` entries are gone (that part worked), but `anon`
inherits `PUBLIC`, so a new function is still callable by anonymous users until
the migration revokes it explicitly. The template therefore ends every function
with `revoke all on function ... from public;` then grants the roles that need
it. This is the one part of the P1 goal that a default privilege cannot deliver;
it is enforced by convention plus the template, not by the database default.
No event trigger was installed: it would fire for `supabase_admin`'s extension
DDL too, and revoking PUBLIC on PostGIS functions would break `ST_Transform`
for anon callers.

## 2. Throwaway-object proof

Run after the migration, inside a transaction, then rolled back:

```sql
begin;
create table public._privilege_probe (id serial primary key, note text);
create view public._privilege_probe_view as select id, note from public._privilege_probe;
create function public._privilege_probe_fn() returns int language sql as 'select 1';
select relname, relacl ... where relname in ('_privilege_probe', '_privilege_probe_id_seq', '_privilege_probe_view');
rollback;
```

Result:

| object | ACL |
| --- | --- |
| `_privilege_probe` (table) | `{postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres}` |
| `_privilege_probe_id_seq` | `{postgres=rwU/postgres,service_role=rwU/postgres}` |
| `_privilege_probe_view` | `{postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres}` |
| `_privilege_probe_fn` (function) | `{=X/postgres,postgres=X/postgres,service_role=X/postgres}` |

No `anon` or `authenticated` entry on any of them. The function's `=X` is the
PUBLIC caveat above.

## 3. Existing tables: census and disposition

Measured over `relkind in ('r','p')` in `public`, grants read from `relacl`:

| measure | before | after |
| --- | ---: | ---: |
| tables | 81 | 81 |
| RLS enabled | 80 | 80 |
| tables with any client grant | 69 | 68 |
| tables with a client **write** grant | **50** | **27** |
| tables with a client DML grant | **49** | **27** |
| privilege annotations: INSERT / UPDATE / DELETE | 96 / 94 / 94 | 45 / 31 / 30 |
| privilege annotations: TRUNCATE+REFERENCES+TRIGGER+MAINTAIN | 378 | 8 |

**49 tables were tightened** — every table that held a write grant except
`spatial_ref_sys`. 23 lost every write; 26 kept exactly the writes their RLS
policies describe. The 31 tables that were already least-privilege were not
touched.

### 3a. Reader-only tables — INSERT/UPDATE/DELETE revoked from both roles (20)

`aramaic_words`, `author_profiles`, `community_forums`, `confidence_factors`,
`cosmic_cross_references`, `cosmic_temporal_development`,
`cosmic_thematic_universe`, `cultural_concept_mappings`, `greek_words`,
`hebrew_words`, `historical_contexts`, `passage_embeddings`,
`political_contexts`, `political_semantics`, `semantic_evolution`,
`translation_context_profiles`, `translation_feedback`, `translation_memory`,
`word_embeddings`, `word_sense_disambiguation`.

Proof the revoke is unused: each has exactly one policy and its `cmd` is
`SELECT` (or, for `community_forums`, `cosmic_*`, `author_profiles` and
`historical_contexts`, the single policy is a permissive SELECT `to public`).
RLS runs before the statement, so a write under these tables' policies was
always denied with `42501`. The roles are `NOLOGIN` and have no `CREATE` on
`public` (`has_schema_privilege` = false), so there is no direct-SQL path
either. `SELECT` is left untouched for the public read surfaces.

### 3b. Tables that keep some writes — narrowed to the policy set (19)

| table | revoked | why the grant was dead |
| --- | --- | --- |
| `community_annotations` | DELETE | no DELETE policy (INSERT + UPDATE own only) |
| `community_event_rsvps` | UPDATE | no UPDATE policy |
| `community_group_members` | UPDATE | no UPDATE policy |
| `community_profiles` | DELETE | no DELETE policy |
| `community_votes` | UPDATE | no UPDATE policy |
| `cosmic_source_manifest` | INSERT, DELETE (both); UPDATE (anon) | INSERT policy is `auth.role() in ('authenticated','service_role')`; UPDATE policy names authenticated/service_role |
| `cosmic_text_repository` | UPDATE, DELETE (both); INSERT (anon) | INSERT policy names authenticated/service_role only |
| `devotional_sent_log` | INSERT, UPDATE, DELETE | INSERT policy checks `auth.role() = 'service_role'`; no UPDATE/DELETE policy |
| `devotional_subscriptions` | DELETE | DELETE is only reachable through the `auth.role() = 'service_role'` ALL policy |
| `performance_metrics` | UPDATE, DELETE | append-only by design: INSERT + SELECT policies only |
| `personal_lexicon_revisions` | UPDATE, DELETE | append-only; INSERT + SELECT policies only |
| `semantic_searches` | UPDATE, DELETE | INSERT + SELECT policies only |
| `study_messages` | UPDATE | INSERT/SELECT/DELETE only |
| `user_profiles` | DELETE | INSERT/UPDATE/SELECT only |
| `cross_references` | INSERT, UPDATE, DELETE (**anon only**) | ALL policy is `auth.role() = 'authenticated'` |
| `historical_texts` | INSERT, UPDATE, DELETE (**anon only**) | ALL policy is `auth.role() = 'authenticated'` |
| `thematic_connections` | INSERT, UPDATE, DELETE (**anon only**) | ALL policy is `auth.role() = 'authenticated'` |
| `sermon_runs` | SELECT, INSERT, UPDATE, DELETE (**anon only**) | all four policies are `to authenticated` |
| `audio_cache` | ALL (both roles) | RLS enabled with **zero** policies; `lib/services/elevenlabs-service.ts` requires `SUPABASE_SERVICE_ROLE_KEY` and has no anon fallback |

The authenticated writes that remain are the browser paths in
`lib/community.ts`, `lib/services/personal-lexicon.ts`,
`lib/services/performance-monitor.ts` and `hooks/use-preferred-ui-language.ts`,
each of which is row-scoped by `auth.uid()`. They are unchanged.

### 3c. Privileges that bypass RLS

`TRUNCATE`, `REFERENCES`, `TRIGGER` and `MAINTAIN` have no RLS branch, so no
policy can justify them. One `DO` block revokes all four from `anon` and
`authenticated` on every relation in `public` owned by `postgres` (80 tables,
6 views, 3 matviews). Before the change the client roles held 378 such
annotations; after, 8 — all on `spatial_ref_sys`, which is not owned by
`postgres` and is excluded by the ownership predicate.

PostgREST never issues TRUNCATE, and `REFERENCES`/`TRIGGER` additionally need
`CREATE` on the schema, which neither role holds. No app code writes through a
view: every writer in `lib/` and `app/` names a table, so revoking the writes on
the auto-updatable views (`hebrew_unpositioned_occurrences`,
`lexicon_corpus_tokens`, `aramaic_occurrence_union`) removes no path.

### 3d. Left alone, with reasons

- **`spatial_ref_sys`** (PostGIS, owned by `supabase_admin`): still carries ALL,
  RLS off, `PUBLIC` SELECT. It cannot be altered by `postgres` (not the owner,
  not a member of `supabase_admin`), and two existing guard tests forbid a
  migration from naming it (`tests/migrations/corpus-tables-rls.test.ts`,
  `tests/migrations/user-data-rls.test.ts`). It is read-only reference data;
  nothing in the app writes it. The write grants are a real but small exposure
  (an `anon` PostgREST caller could DELETE reference rows), and closing it needs
  a superuser — listed in §7.
- **`supabase_admin` default privileges**: unchanged, same reason (§7).
- **`veritas_audit_ro`**: SELECT-only audit role; not a client role and not a
  write path. Its policies on the occurrence tables are untouched.
- **The three matviews**: `lexicon_word_verses` has never had a client grant
  (`/lexicon/analysis` reads it through service-role RPCs);
  `lightning_search` and `popular_thematic_searches` keep SELECT as public read
  surfaces and lost their write grants (which a matview cannot exercise anyway).

### 3e. Already least-privilege, untouched (31)

No client grant at all (12): `_aiv_damaged_regen_progress`,
`_aiv_damaged_regen_target`, `_aiv_xverse_progress`, `_aiv_xverse_target`,
`api_rate_limits`, `commentary_feedback`, `commentary_runs`,
`community_insights`, `hebrew_occurrences_annotation_backup_20261021`,
`live_engagement`, `user_breakthroughs`, `user_learning_patterns`.

SELECT only (19): `aramaic_occurrences`, `biblical_events`, `biblical_places`,
`biblical_texts`, `cached_translations`, `content_templates`,
`enhanced_biblical_texts`, `greek_occurrences`, `hebrew_occurrences`,
`historical_boundaries`, `instant_answers`, `lexicon_form_filings`,
`lexicon_reference_entries`, `lexicon_sources`, `scholar_works`,
`scholar_works_embeddings`, `thematic_dictionary`, `thematic_relationships`,
`translation_quality_reports`.

## 4. `security definer` findings

17 `SECURITY DEFINER` functions in `public` (the `pg_proc` census):

| function | search_path before | disposition |
| --- | --- | --- |
| `community_add_group_leader` | pinned `public` | untouched |
| `community_touch_thread` | pinned `public` | untouched |
| `consume_api_rate_limit` | pinned `public, pg_temp` | untouched; EXECUTE is `service_role` only |
| `get_recommended_content` | pinned `public, pg_temp` | untouched |
| `historical_work_index` | pinned `public` | untouched |
| `insert_biblical_place` | pinned | untouched; `service_role` only |
| `prune_api_rate_limits` | pinned | untouched; `service_role` only |
| `prune_performance_metrics` | pinned | untouched; `service_role` only |
| `update_biblical_place` | pinned | untouched; `service_role` only |
| `update_biblical_place_coordinates` | pinned | untouched; `service_role` only |
| `voice_captures_assert_entry_owner` | pinned | untouched; `service_role` only |
| `get_author_profile(text)` | **none** | now `public, pg_temp` |
| `get_boundaries_as_geojson(text)` | **none** | now `public, pg_temp` |
| `get_contextual_translation(text, jsonb)` | **none** | now `public, pg_temp` |
| `get_historical_context(text)` | **none** | now `public, pg_temp` |
| `st_estimatedextent` ×3 | none (PostGIS) | **not ours** — owned by `supabase_admin`; cannot be altered by `postgres`. Flagged, not fixed. |

The four unpinned functions each select from exactly one public table and call
no dynamic SQL; the tables are publicly readable (`author_profiles`,
`historical_boundaries`, `translation_memory`, `historical_contexts`), so the
search-path gap was a hardening defect rather than a live data leak. Their
EXECUTE grants are unchanged: the app calls them from server paths that fall
back to the anon key (`SUPABASE_SERVICE_ROLE_KEY || NEXT_PUBLIC_SUPABASE_ANON_KEY`),
and revoking anon would break those paths for no measurable gain.

No `SECURITY DEFINER` function in `public` grants write access to
`anon`/`authenticated`: the three definer write functions
(`insert_biblical_place`, `update_biblical_place`,
`update_biblical_place_coordinates`) are `service_role`-only, matching
`tests/migrations/definer-write-functions.test.ts`.

## 5. P2 — split `from core:` citation

Defect confirmed in `lib/services/personal-lexicon.ts`:

```ts
const live = index !== null ? candidate?.senses[index] : undefined
const text = cleanText(live) ?? cleanText(sense.coreSenseText)   // live wins
```

`coreSenseIndex` was resolved against the live core sense list, so an upstream
reorder silently re-pointed the citation. The stored `core_sense_text` snapshot
is the sense the user actually split from.

Fixed: `splitLineage` now prefers the snapshot and falls back to the live sense
only when the snapshot is null (rows written before it existed). The `index` is
still reported. Two tests pin it in `tests/personal-lexicon/phase2.test.ts`:

- "cites the stored core sense snapshot when the live list is reordered
  upstream" — core reordered to `[steadfast love, mercy, kindness]`, the
  citation stays `mercy` at index 0;
- "falls back to the live sense text for a row written before the snapshot
  existed".

Secondary effect: suppression matching uses the same lineage text, so a split
sense citing a now-hidden sense is hidden correctly after a reorder, where the
live-index resolution could miss it.

`docs/REMAINING_TASKS.md` P2 entry updated to record the fix.

## 6. P2 — rate-limit and quota tables

`api_rate_limits`: RLS on, **zero** policies, **zero** client grants — clean
before and after. `consume_api_rate_limit` and `prune_api_rate_limits` are
`SECURITY DEFINER`, search-path-pinned, and `EXECUTE` is `service_role` only
(`{postgres=X,service_role=X}`; verified over PostgREST as `anon`:
`42501 permission denied for function consume_api_rate_limit`). No change.

## 7. Dashboard / superuser actions still required

1. **`supabase_admin` default privileges** in `public`. `postgres` is not a
   member of that superuser role, so the migration's guarded block raises
   `NOTICE privilege hardening: skipped supabase_admin defaults...` instead of
   applying. A superuser connection must run:

   ```sql
   alter default privileges for role supabase_admin in schema public
     revoke all on tables from anon, authenticated;
   alter default privileges for role supabase_admin in schema public
     revoke all on sequences from anon, authenticated;
   alter default privileges for role supabase_admin in schema public
     revoke all on functions from anon, authenticated;
   ```

   This affects only objects `supabase_admin` creates in `public` — in practice
   the PostGIS extension. It is not on the request path.
2. **`spatial_ref_sys`** write grants (ALL to `anon`/`authenticated`, RLS off).
   Same ownership constraint, same superuser requirement:

   ```sql
   revoke insert, update, delete, truncate, references, trigger, maintain
     on table public.spatial_ref_sys from anon, authenticated;
   ```

   Not done by migration on purpose: the table is PostGIS-owned and two guard
   tests pin the decision not to alter it from `postgres`.

## 8. Verification

### Database

- `list_migrations` immediately before `apply_migration`; the new row is
  `version 20261123161814`, name `20261124120000_privilege_hardening`.
  Ledger 84 rows / 110 files (26 historical unledgered files unchanged).
- Post-state census: 27 tables with a client write grant (26 policy-backed +
  `spatial_ref_sys`), DML annotations 45/31/30, DDL-class 8.
- Row counts unchanged: `cached_translations` 31,289, `historical_texts` 9,488,
  `lexicon_word_verses` 375,541.

### Anon reads over PostgREST (live, publishable anon key)

All HTTP 200 with rows unless noted:

`cached_translations`, `historical_texts`, `biblical_texts`,
`enhanced_biblical_texts`, `hebrew_words`, `greek_words`,
`lexicon_reference_entries`, `lexicon_sources`, `lexicon_form_filings`,
`hebrew_occurrences`, `greek_occurrences`, `hebrew_occurrence_morphemes`,
`aramaic_occurrences`, `scholar_works` (**0 rows** — the table is empty; 0
before the change too), `thematic_dictionary`, `thematic_relationships`,
`translation_quality_reports`.

Views / matviews: `lexicon_corpus_tokens`, `aramaic_occurrence_union`,
`hebrew_occurrence_lexicon_states` (rows), `hebrew_unpositioned_occurrences`
(0 rows), `hebrew_verse_word_gaps` (0 rows), `lightning_search` (rows),
`popular_thematic_searches` (0 rows). `lexicon_word_verses` answers **42501** as
anon — unchanged from before; the app reads it through service-role RPCs.

RPCs as anon: `historical_work_index` 200 with the library rows;
`get_author_profile` 200; `consume_api_rate_limit` 401
(`permission denied for function`) — correct, service-role only.

### Local pages (`next dev`, production data, no 500s)

`/` 200, `/read/psalms/1` 200, `/lexicon` 200, `/lexicon/greek` 200,
`/scholar/historical-texts` 200, `/explore` 200,
`/scholar/historical-texts/augustine-of-hippo/confessions/1/0` 200 (deep
article), `/lexicon/H2617` 200, `/lexicon/G26` 200, `/lexicon/analysis` 200,
`/credits` 200, `/read/john/1` 200.

Reads depend only on SELECT grants and policies, neither of which the migration
narrowed for any table the app reads; the "before" equivalent is the grant
census in §3, where every retained grant matches the policy set.

### Test suite

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **253 files / 3,904 tests passed** (was 252 / 3,869; +1
  file `tests/migrations/privilege-hardening.test.ts` with 33 assertions, +2
  tests in `tests/personal-lexicon/phase2.test.ts`).

### Signed-in write paths

Read, not exercised (no credentials). Every remaining authenticated write is
row-scoped by `auth.uid()` and unchanged by this migration, including the two
`app/api` routes that read `sermon_runs` (`/api/sermons/recent` and
`/api/voice/generate` both use the caller's session client, so they run as
`authenticated`, whose four policies are `to authenticated`).

Server writes use `service_role`, which kept every grant. Measured after the
migration: there is **no** table in `public` where `service_role` lacks SELECT,
INSERT, UPDATE or DELETE. The one path that could have broken — `audio_cache` —
is service-role only by construction.

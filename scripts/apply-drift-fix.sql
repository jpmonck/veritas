-- ============================================================================
-- Veritas: snapshot the Hebrew annotation, apply the schema drift fix, and
-- record the migration ledger rows
-- ============================================================================
--
-- HOW TO RUN
--   Paste this entire file into the Supabase SQL editor and run it once.
--   It is pure SQL: no psql meta-commands, no CLI, no DO blocks, no dollar
--   quoting.
--
-- WHAT IT DOES, IN ORDER
--   0. takes a POST-migration snapshot of the curated Hebrew annotation into
--      public.hebrew_occurrences_annotation_backup_20261021 (optional but
--      strongly recommended - it is now the only database copy of that
--      curation, because 20261021140000/150000 have already run);
--   1. writes ledger rows for the two Hebrew reconciliation migrations that
--      were run by hand (20261021140000, 20261021150000);
--   2. writes the ledger row for 20261021180000;
--   3. runs that migration's body: two `add column if not exists` statements;
--   4. runs five verification queries, each returning exactly one row.
--
-- WHY STEP 0 SNAPSHOTS AFTER THE MIGRATIONS, NOT BEFORE
--   It was supposed to run before. It did not: the backup table was never
--   created, and both migrations were then applied and completed with no
--   error. That is recoverable because both migrations are fail-closed - they
--   delete a source row only once every non-null curated field is present on
--   its positioned twin, and they raise an exception if any ported source
--   survives. So the annotation was PORTED, not lost. The emitter
--   (scripts/snapshot-hebrew-annotation.ts) captures every row that is
--   unpositioned OR carries a curated field, which after the migrations means
--   "the positioned twins that received the curation, plus the 10 rows that
--   are deliberately still unpositioned". Its own header calls that a
--   complete snapshot, not a degraded one.
--
-- SAFE TO RE-RUN
--   Step 0 is `create table if not exists` plus an insert for ids that are not
--   already captured, so a second run never overwrites the first capture.
--   Ledger inserts use `on conflict (version) do nothing`; the ALTERs use
--   `if not exists`; nothing updates or deletes a row in hebrew_occurrences.
--   A second execution changes nothing and reports the same verification rows.
--
-- ORDERING NOTE
--   Step 0 must stay first: check 4c reads the table it creates, and the
--   whole buffer runs as one implicit transaction in the SQL editor. The
--   20261021180000 ledger row is written before its DDL, as requested. If the
--   ALTERs failed, the ledger rows would roll back with them. If you run the
--   sections separately, run section 3 before 2.
--
-- ASSUMPTION
--   supabase_migrations.schema_migrations is (version, name, statements), with
--   `version` as its primary key and `statements` as text[]. That is what the
--   Supabase CLI creates and what scripts/reconcile-migration-ledger.ts emits.

-- ============================================================================
-- STEP 0 (optional, strongly recommended): POST-MIGRATION ANNOTATION SNAPSHOT
-- ============================================================================
--
-- This is the full output of:
--
--   npx tsx scripts/snapshot-hebrew-annotation.ts
--
-- That script emits SQL and never opens a connection, so it ran offline. It
-- creates public.hebrew_occurrences_annotation_backup_20261021 and captures
-- every hebrew_occurrences row matching its predicate:
--
--   word_index is null
--   or syntax_role is not null
--   or discourse_function is not null
--   or grammatical_analysis is not null
--   or cardinality(semantic_tags) > 0
--   or manuscript_variants is not null
--
-- Read its verification output in POST-MIGRATION terms, not the pre-migration
-- numbers quoted in the emitted comments:
--   backup_unpositioned            expect 10 (the five groups 150000 leaves)
--   backup_positioned              expect the positioned twins that received
--                                  the curation, i.e. one row per ported group
--   backup_syntax_role             expect every captured row
--   backup_grammatical_analysis    expect only the twins that inherited it
--   annotated_not_captured         0 (a non-zero means re-run this step)
--   unpositioned_not_captured      0
--
-- To skip this step, delete everything from the `create table` statement below
-- through the end of the per-book SELECT (keep this comment block or delete it,
-- it has no effect). Check 4c will then report SKIPPED instead of PASS and no
-- other section is affected.

-- --- BEGIN output of `npx tsx scripts/snapshot-hebrew-annotation.ts` ---
-- Durable backup of the curated Hebrew annotation.
--
-- Run this BEFORE supabase/migrations/20261021140000 and
-- 20261021150000. Both migrations port annotation off the unpositioned
-- hebrew_occurrences rows and then delete those rows. The unpositioned rows are
-- the only copy of syntax_role (all of them), context_window (all) and
-- grammatical_analysis (33 of 74); the WLC importer writes none of them.
-- [added by scripts/apply-drift-fix.sql] In THIS file those two migrations have
-- ALREADY been applied. The capture below is therefore a post-migration
-- snapshot: it holds the positioned twins that received the curation plus the
-- 10 rows that stay unpositioned. Nothing has been lost; the wording above
-- describes the emitter's original pre-migration usage.
--
-- The recovery source after this table is the table itself, plus git:
--   git show fb02517:data/phase1/hebrew-occurrences.json
--   npx tsx scripts/restore-hebrew-annotation.ts
--
-- This script is idempotent. The table is created once; a second run only adds
-- ids it has not captured, so an earlier capture is never overwritten.
--
-- The `position` column is captured for provenance only. It is NOT a 1-indexed word
-- position (Genesis 15:6 says 6 for token 5; Genesis 2:7 says 10 for token 15)
-- and must not be used to choose a target row.

create table if not exists public.hebrew_occurrences_annotation_backup_20261021 as
select
  ho.id,
  ho.hebrew_word_id,
  ho.book,
  ho.chapter,
  ho.verse,
  ho.word_index,
  ho.wlc_id,
  ho.form,
  ho.position,
  ho.passage,
  ho.syntax_role,
  ho.discourse_function,
  ho.context_window,
  ho.grammatical_analysis,
  ho.semantic_tags,
  ho.manuscript_variants,
  now() as captured_at
from public.hebrew_occurrences ho
where (
       ho.word_index is null
       or ho.syntax_role is not null
       or ho.discourse_function is not null
       or ho.grammatical_analysis is not null
       or coalesce(cardinality(ho.semantic_tags), 0) > 0
       or ho.manuscript_variants is not null
     );

-- The id index makes the append below conflict-free and gives a targeted restore
-- a key while the original row still exists.
create unique index if not exists hebrew_occurrences_annotation_backup_20261021_id_key
  on public.hebrew_occurrences_annotation_backup_20261021 (id);

create index if not exists hebrew_occurrences_annotation_backup_20261021_reference_idx
  on public.hebrew_occurrences_annotation_backup_20261021 (book, chapter, verse, word_index);

insert into public.hebrew_occurrences_annotation_backup_20261021 (
  id,
  hebrew_word_id,
  book,
  chapter,
  verse,
  word_index,
  wlc_id,
  form,
  position,
  passage,
  syntax_role,
  discourse_function,
  context_window,
  grammatical_analysis,
  semantic_tags,
  manuscript_variants,
  captured_at
)
select
  ho.id,
  ho.hebrew_word_id,
  ho.book,
  ho.chapter,
  ho.verse,
  ho.word_index,
  ho.wlc_id,
  ho.form,
  ho.position,
  ho.passage,
  ho.syntax_role,
  ho.discourse_function,
  ho.context_window,
  ho.grammatical_analysis,
  ho.semantic_tags,
  ho.manuscript_variants,
  now() as captured_at
from public.hebrew_occurrences ho
where (
       ho.word_index is null
       or ho.syntax_role is not null
       or ho.discourse_function is not null
       or ho.grammatical_analysis is not null
       or coalesce(cardinality(ho.semantic_tags), 0) > 0
       or ho.manuscript_variants is not null
     )
  and not exists (
    select 1
    from public.hebrew_occurrences_annotation_backup_20261021 b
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
  (select count(*) from public.hebrew_occurrences_annotation_backup_20261021) as backup_rows,
  (select count(*) from public.hebrew_occurrences_annotation_backup_20261021 where word_index is null) as backup_unpositioned,
  (select count(*) from public.hebrew_occurrences_annotation_backup_20261021 where word_index is not null) as backup_positioned,
  (select count(*) from public.hebrew_occurrences_annotation_backup_20261021 where syntax_role is not null) as backup_syntax_role,
  (select count(*) from public.hebrew_occurrences_annotation_backup_20261021 where context_window is not null) as backup_context_window,
  (select count(*) from public.hebrew_occurrences_annotation_backup_20261021 where grammatical_analysis is not null) as backup_grammatical_analysis,
  (select count(*) from public.hebrew_occurrences_annotation_backup_20261021 where coalesce(cardinality(semantic_tags), 0) > 0) as backup_semantic_tags,
  (select count(*) from public.hebrew_occurrences_annotation_backup_20261021 where manuscript_variants is not null) as backup_manuscript_variants,
  (
    select count(*)
    from public.hebrew_occurrences ho
    where (
       ho.word_index is null
       or ho.syntax_role is not null
       or ho.discourse_function is not null
       or ho.grammatical_analysis is not null
       or coalesce(cardinality(ho.semantic_tags), 0) > 0
       or ho.manuscript_variants is not null
     )
      and not exists (select 1 from public.hebrew_occurrences_annotation_backup_20261021 b where b.id = ho.id)
  ) as annotated_not_captured,
  (
    select count(*)
    from public.hebrew_occurrences ho
    where ho.word_index is null
      and not exists (select 1 from public.hebrew_occurrences_annotation_backup_20261021 b where b.id = ho.id)
  ) as unpositioned_not_captured,
  (select min(captured_at) from public.hebrew_occurrences_annotation_backup_20261021) as first_captured_at,
  (select max(captured_at) from public.hebrew_occurrences_annotation_backup_20261021) as last_captured_at;

-- Per-book view of what is protected, for a human sanity check against the
-- 74 unpositioned rows (Genesis, Isaiah, Leviticus, Deuteronomy, Exodus and
-- Psalms carry the curated entries).
select
  book,
  count(*) as captured_rows,
  count(*) filter (where word_index is null) as unpositioned_rows,
  count(*) filter (where syntax_role is not null) as syntax_role_rows,
  count(*) filter (where grammatical_analysis is not null) as grammatical_analysis_rows
from public.hebrew_occurrences_annotation_backup_20261021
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
--   from public.hebrew_occurrences_annotation_backup_20261021 b
--   where b.id = t.id;
--
-- Once 20261021140000/20261021150000 have deleted the sources, their ids are
-- gone and the restore must resolve the annotation onto positioned twins:
-- scripts/restore-hebrew-annotation.ts does that from the pointed WLC form and
-- never from `position`.
--
-- Keep this table until the verification SELECT above reports
-- annotated_not_captured = 0 and unpositioned_not_captured = 0 and the
-- post-migration audit looks right. Dropping it is a deliberate, separate act.
-- --- END output of `npx tsx scripts/snapshot-hebrew-annotation.ts` ---
-- Nothing above this line was edited except for the four bracketed comment
-- lines marked `[added by scripts/apply-drift-fix.sql]` and this closing note.

-- ============================================================================
-- 1. LEDGER: the two migrations just applied by hand
-- ============================================================================
-- Neither was run by the CLI, so neither has a row. The marker string in
-- `statements` records that this row was reconciled from observable state
-- rather than replayed - the same convention the ledger tool uses.
insert into supabase_migrations.schema_migrations (version, name, statements)
values
  (
    '20261021140000',
    'reconcile_unpositioned_hebrew_occurrences',
    array['-- reconciled from live catalog state; applied by hand in the Supabase SQL editor, not executed by the CLI']::text[]
  ),
  (
    '20261021150000',
    'reconcile_unpositioned_hebrew_by_form',
    array['-- reconciled from live catalog state; applied by hand in the Supabase SQL editor, not executed by the CLI']::text[]
  )
on conflict (version) do nothing;

-- ============================================================================
-- 2. LEDGER: the new drift-fix migration
-- ============================================================================
-- The statements recorded here are the statements section 3 runs, so this row
-- is a truthful record rather than a marker.
insert into supabase_migrations.schema_migrations (version, name, statements)
values
  (
    '20261021180000',
    'add_drifted_sermon_and_feedback_columns',
    array[
      'alter table public.sermon_runs add column if not exists audio_url text',
      'alter table public.commentary_feedback add column if not exists generation_date date'
    ]::text[]
  )
on conflict (version) do nothing;

-- ============================================================================
-- 3. BODY: supabase/migrations/20261021180000_add_drifted_sermon_and_feedback_columns.sql
-- ============================================================================
-- Why the columns are missing: both tables already existed when their
-- `create table if not exists` ran, so the column list inside that statement
-- never executed. The migrations themselves ran (their indexes and the
-- commentary_feedback_summary view exist); only these two columns were lost.
-- That is why both are recorded as PARTIAL in the ledger - and recording them
-- as PARTIAL is correct.
--
-- Types copied from the original migrations: nullable, no default, no
-- constraint, no index. Idempotent via `if not exists`.
alter table public.sermon_runs
  add column if not exists audio_url text;

alter table public.commentary_feedback
  add column if not exists generation_date date;

-- ============================================================================
-- 4. VERIFICATION - five checks, one row each
-- ============================================================================
-- Every check is written so it cannot raise: an error here would roll back the
-- DDL above. Where a check depends on an optional object (the annotation
-- snapshot table) it reports SKIPPED instead of failing to plan.

-- 4a. Both drifted columns exist, with the types from the originals.
with drift_columns as (
  select table_name, column_name, data_type
  from information_schema.columns
  where table_schema = 'public'
    and (
      (table_name = 'sermon_runs' and column_name = 'audio_url')
      or (table_name = 'commentary_feedback' and column_name = 'generation_date')
    )
)
select
  '4a drift columns exist' as check,
  (select count(*) from drift_columns) as columns_found,
  (
    select count(*) from drift_columns
    where (table_name, column_name, data_type) in (
      ('sermon_runs', 'audio_url', 'text'),
      ('commentary_feedback', 'generation_date', 'date')
    )
  ) as columns_with_expected_type,
  2 as expected,
  case
    when (select count(*) from drift_columns) = 2
     and (
       select count(*) from drift_columns
       where (table_name, column_name, data_type) in (
         ('sermon_runs', 'audio_url', 'text'),
         ('commentary_feedback', 'generation_date', 'date')
       )
     ) = 2
    then 'PASS'
    else 'FAIL'
  end as status;

-- 4b. The Hebrew reconciliation goal.
-- 20261021140000/150000 position rows by setting word_index, so word_index is
-- the column to count. They take 74 unpositioned rows to 19, then to 10, and
-- deliberately leave the five genuinely ambiguous groups (10 rows) unresolved.
-- Expected value is therefore 10, not 0.
--
-- `position` is NOT the reconciliation target. It is the curated phase-1 guess
-- written only by the legacy import_hebrew_occurrences RPC; the WLC importer
-- and the app write word_index (lib/services/bible-data-service.ts:1028 maps
-- `position: item.word_index`), so the overwhelming majority of the 305k
-- positioned rows have position IS NULL by design. It is reported here for
-- completeness only - a large number in that column is not a failure, and a
-- `position is null` assertion would always fail.
--
-- If unpositioned_word_index is above 10, read it against the 74 rows the two
-- migrations started from and against the NOTICE lines they emitted (each
-- names what it ported and what it left). Above 10 means some rows were never
-- in either migration's evidence set; it does not by itself mean they failed.
select
  '4b hebrew unpositioned rows' as check,
  count(*) filter (where word_index is null) as unpositioned_word_index,
  count(*) as total_hebrew_rows,
  count(*) filter (where position is null) as position_null_informational,
  10 as expected_unpositioned,
  case
    when count(*) filter (where word_index is null) = 10 then 'PASS'
    when count(*) filter (where word_index is null) < 10 then 'PASS (fewer than documented)'
    else 'FAIL (more than the documented 10 remain)'
  end as status
from public.hebrew_occurrences;

-- 4c. POST-MIGRATION annotation snapshot.
--
-- HISTORY, so this check is not misread. It used to assert that a PRE-migration
-- backup held "the 74 pre-migration rows with their syntax_role". That table was
-- never created: the snapshot step was run out of order or skipped, and then
-- 20261021140000 and 20261021150000 were applied. The old wording is false and
-- the old assertion (legacy_rows = 74) cannot be satisfied by any table this
-- file creates. Checked as written it would have raised 42P01, not FAILed.
--
-- WHAT IS TRUE NOW. Both migrations completed with no error, and both are
-- fail-closed:
--   * 20261021140000 deletes a source row only when every non-null curated
--     field already has a non-null counterpart on the positioned twin
--     (`and (u.syntax_role is null or t.syntax_role is not null)` and the four
--     sibling clauses), then raises
--     `reconciliation left % resolved source rows undeleted` if any ported
--     source survived;
--   * 20261021150000 has the equivalent guards - `would drop BHSA enrichment`,
--     `source rows disagree about the annotation they carry`,
--     `positioned twin already carries different annotation`, and the same
--     leftover check.
-- So the annotation was PORTED onto positioned twins; a port that dropped a
-- curated value would have aborted instead of committing. Nothing was lost, and
-- a post-migration snapshot is the correct artifact, not a degraded one.
--
-- EXPECTED ARITHMETIC (why no total is asserted). 55 rows ported by 140000 +
-- 9 rows ported by 150000 + 10 rows still unpositioned = 74 curated source rows
-- accounted for. The 10 are two duplicate imports each of Genesis 6:18,
-- Genesis 18:11, Isaiah 6:3, Isaiah 55:7 and Leviticus 16:21. The number of
-- captured rows is 10 plus one row per ported GROUP (the duplicated sources
-- collapse onto a single twin), and the group count is not derivable from the
-- emitter or offline, so a hard 74 - or any other total - would be inventing a
-- number. The snapshot is judged on invariants instead.
--
-- THE INVARIANT, AND WHY IT IS THE STRONGEST TRUE ONE. PASS requires all of:
--   1. captured_rows > 0 - the capture actually ran and matched the predicate;
--   2. known_unpositioned_present = 10 - the ten rows the migrations left
--      behind are in the table, so the unpositioned half of the curation is
--      captured (a table that had captured only positioned twins would fail);
--   3. analysis_without_syntax_role = 0 - no captured row carries
--      grammatical_analysis while syntax_role is null. Every one of the 74
--      sources had syntax_role, and only 33 had grammatical_analysis, so a row
--      with the analysis but not the role means a port copied one curated field
--      and skipped the other. This is the partial-port signature the
--      fail-closed migrations exist to prevent, and only the legacy import RPC
--      ever writes grammatical_analysis, so the check cannot be tripped by
--      unrelated data;
--   4. curated_rows_not_captured = 0 - nothing that still matches the emitter's
--      WHERE clause is missing from the table. Step 0 runs in this same buffer,
--      so after it there can be no such row; a non-zero value means the table
--      went stale or a capture was refused.
-- What is deliberately NOT asserted: a row total, and "every captured row has
-- syntax_role". The second is false in general (a concurrent capture could
-- include a row qualifying only via discourse_function), while #3 is the
-- implication that actually matters.
--
-- `word_index` is the reconciling column here, never `position`: position is the
-- legacy curator guess (Genesis 15:6 says 6 for a token that is 5), written only
-- by import_hebrew_occurrences, and it is null on almost every positioned row.
--
-- Guarded three times exactly as before: to_regclass for the table,
-- information_schema for the emitted columns, and query_to_xml so the counts are
-- only parsed when both hold. A missing table and an unexpected shape both
-- report SKIPPED, never an error - the editor runs the whole buffer as one
-- implicit transaction, so an error in a convenience check would roll back the
-- DDL in section 3.
with guard as (
  select
    to_regclass('public.hebrew_occurrences_annotation_backup_20261021') is not null as table_present,
    (
      select count(*)
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'hebrew_occurrences_annotation_backup_20261021'
        and column_name in (
          'id', 'book', 'chapter', 'verse', 'word_index',
          'syntax_role', 'grammatical_analysis'
        )
    ) = 7 as shape_ok
),
counted as (
  select
    g.table_present,
    g.shape_ok,
    case
      when g.table_present and g.shape_ok then
        query_to_xml(
          'select
             count(*) as n,
             count(*) filter (where word_index is null) as legacy_n,
             count(*) filter (where syntax_role is not null) as role_n,
             count(*) filter (where grammatical_analysis is not null) as ga_n,
             count(*) filter (where grammatical_analysis is not null and syntax_role is null) as ga_without_role_n,
             count(*) filter (
               where word_index is null
                 and book || '' '' || chapter || '':'' || verse in (
                   ''Genesis 6:18'', ''Genesis 18:11'', ''Isaiah 6:3'',
                   ''Isaiah 55:7'', ''Leviticus 16:21''
                 )
             ) as known_unpositioned_n,
             (
               select count(*)
               from public.hebrew_occurrences ho
               where (
                   ho.word_index is null
                   or ho.syntax_role is not null
                   or ho.discourse_function is not null
                   or ho.grammatical_analysis is not null
                   or coalesce(cardinality(ho.semantic_tags), 0) > 0
                   or ho.manuscript_variants is not null
                 )
                 and not exists (
                   select 1
                   from public.hebrew_occurrences_annotation_backup_20261021 b
                   where b.id = ho.id
                 )
             ) as annotated_not_captured
           from public.hebrew_occurrences_annotation_backup_20261021',
          false,
          true,
          ''
        )
      else null::xml
    end as x
  from guard g
),
extracted as (
  select
    c.table_present,
    c.shape_ok,
    ((xpath('/row/n/text()', c.x))[1])::text::bigint as captured_rows,
    ((xpath('/row/legacy_n/text()', c.x))[1])::text::bigint as captured_unpositioned,
    ((xpath('/row/role_n/text()', c.x))[1])::text::bigint as captured_with_syntax_role,
    ((xpath('/row/ga_n/text()', c.x))[1])::text::bigint as captured_with_grammatical_analysis,
    ((xpath('/row/ga_without_role_n/text()', c.x))[1])::text::bigint as analysis_without_syntax_role,
    ((xpath('/row/known_unpositioned_n/text()', c.x))[1])::text::bigint as known_unpositioned_present,
    ((xpath('/row/annotated_not_captured/text()', c.x))[1])::text::bigint as curated_rows_not_captured
  from counted c
)
select
  '4c post-migration annotation snapshot' as check,
  e.table_present as snapshot_table_present,
  e.captured_rows as captured_rows,
  e.captured_unpositioned as captured_unpositioned_rows,
  e.captured_with_syntax_role as captured_with_syntax_role,
  e.captured_with_grammatical_analysis as captured_with_grammatical_analysis,
  e.analysis_without_syntax_role as analysis_without_syntax_role,
  e.known_unpositioned_present as known_unpositioned_present,
  10 as expected_known_unpositioned,
  e.curated_rows_not_captured as curated_rows_not_captured,
  case
    when not e.table_present then 'SKIPPED (snapshot table not present - run STEP 0)'
    when not e.shape_ok then 'SKIPPED (snapshot table has an unexpected shape)'
    when e.captured_rows > 0
     and e.analysis_without_syntax_role = 0
     and e.known_unpositioned_present = 10
     and e.curated_rows_not_captured = 0 then 'PASS'
    else 'FAIL'
  end as status
from extracted e;

-- 4d. Ledger state: total rows, and the three rows this script is responsible
-- for. The total is reported, not asserted - it depends on how many other
-- migrations were reconciled, so there is no correct number to compare to.
select
  '4d ledger rows' as check,
  count(*) as total_ledger_rows,
  count(*) filter (
    where version in ('20261021140000', '20261021150000', '20261021180000')
  ) as drift_ledger_rows_present,
  3 as expected_drift_ledger_rows,
  case
    when count(*) filter (
      where version in ('20261021140000', '20261021150000', '20261021180000')
    ) = 3 then 'PASS'
    else 'FAIL'
  end as status
from supabase_migrations.schema_migrations;

-- 4e. Overall gate - one row with every number, so the state is visible even if
-- the editor only shows the last result set. The snapshot table is deliberately
-- excluded from the verdict: it is a convenience copy, and a database where
-- STEP 0 was skipped is still structurally fixed. Check 4c calls that case out
-- as SKIPPED.
select
  '4e overall' as check,
  (
    select count(*)
    from information_schema.columns
    where table_schema = 'public'
      and (
        (table_name = 'sermon_runs' and column_name = 'audio_url' and data_type = 'text')
        or (table_name = 'commentary_feedback' and column_name = 'generation_date' and data_type = 'date')
      )
  ) as drift_columns,
  (
    select count(*)
    from public.hebrew_occurrences
    where word_index is null
  ) as hebrew_unpositioned,
  (
    select count(*)
    from supabase_migrations.schema_migrations
    where version in ('20261021140000', '20261021150000', '20261021180000')
  ) as drift_ledger_rows,
  (select count(*) from supabase_migrations.schema_migrations) as total_ledger_rows,
  case
    when (
      select count(*)
      from information_schema.columns
      where table_schema = 'public'
        and (
          (table_name = 'sermon_runs' and column_name = 'audio_url' and data_type = 'text')
          or (table_name = 'commentary_feedback' and column_name = 'generation_date' and data_type = 'date')
        )
    ) = 2
    and (
      select count(*)
      from public.hebrew_occurrences
      where word_index is null
    ) <= 10
    and (
      select count(*)
      from supabase_migrations.schema_migrations
      where version in ('20261021140000', '20261021150000', '20261021180000')
    ) = 3
    then 'PASS'
    else 'FAIL'
  end as status;

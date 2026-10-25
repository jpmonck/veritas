-- Translation quality report version 2: stop persisting a blended quality score.
--
-- `translation_quality_reports.overall_score` held a 0-100 number produced either
-- by an LLM judging another LLM or, without an API key, by averaging four
-- keyword heuristics. Readers treated it as a measurement of translation
-- fidelity. No oracle for fidelity exists (docs/runtime-ai-verification.md §7),
-- so version 2 writes explicit NULL to all five score columns and records
-- computed signals plus model prose in `qa_summary` instead.
--
-- The columns are kept, not dropped: dropping them would destroy the only record
-- of what older reports claimed. Existing rows are not rewritten or backfilled;
-- absence of `qa_summary.reportVersion >= 2` identifies them as legacy, and the
-- service reads their numbers into `report.legacyScores`, never into the new
-- signal shape.
--
-- This migration is additive and idempotent. It must be applied by the user; the
-- REST service key cannot run DDL.

comment on column translation_quality_reports.overall_score is
  'Legacy only (qa_summary.reportVersion < 2). A blended LLM opinion or heuristic average, not a measurement of translation fidelity. NULL on version-2 rows.';

comment on column translation_quality_reports.lexical_score is
  'Legacy only (qa_summary.reportVersion < 2). A model opinion, not a computed coverage ratio. NULL on version-2 rows.';

comment on column translation_quality_reports.discourse_score is
  'Legacy only (qa_summary.reportVersion < 2). A model opinion, not a measurement. NULL on version-2 rows.';

comment on column translation_quality_reports.doctrinal_score is
  'Legacy only (qa_summary.reportVersion < 2). A model opinion, not a measurement. NULL on version-2 rows.';

comment on column translation_quality_reports.readability_score is
  'Legacy only (qa_summary.reportVersion < 2). A blended model opinion and Flesch index, not a measurement. NULL on version-2 rows.';

-- The database half of the invariant the service enforces by writing NULL. A
-- version-2 report must never carry a score a reader could mistake for a
-- measurement. The version lives in qa_summary JSONB because no new column is
-- required and the REST client writes rows before DDL is necessarily applied.
alter table if exists translation_quality_reports
  drop constraint if exists translation_quality_v2_has_no_blended_scores;

alter table if exists translation_quality_reports
  add constraint translation_quality_v2_has_no_blended_scores
  check (
    coalesce(qa_summary->>'reportVersion', '') <> '2'
    or (
      overall_score is null
      and lexical_score is null
      and discourse_score is null
      and doctrinal_score is null
      and readability_score is null
    )
  );

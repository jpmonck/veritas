-- Reconcile the unpositioned Hebrew occurrence rows.
--
-- WHY THIS MIGRATION EXISTS
--
-- hebrew_occurrences has 305,581 rows. 305,507 are positioned (word_index is a
-- contiguous 1..N run for their verse and the count matches the WLC token
-- count exactly). The other 74 have word_index IS NULL and wlc_id IS NULL.
--
-- They are the residue of the legacy import_hebrew_occurrences RPC
-- (20250104000000_performance_optimizations_and_imports.sql:604), called by
-- scripts/import-phase1-data.ts against data/phase1/hebrew-occurrences.json.
-- That file was removed from the repo in 7ef6949, but it is recoverable from
-- history: it holds 41 curated entries, and every one of them was inserted
-- here. 33 of the 41 (book, chapter, verse, word_id) groups were inserted
-- twice, 8 (the Psalms entries) once: 33 * 2 + 8 = 74. The duplicated forms
-- and the RPC's column list explain the signature - the old function writes
-- neither word_index nor wlc_id.
--
-- The TEXT is therefore duplicated: each of these rows is a surplus copy of a
-- token that already has a correct positioned row. But the ANNOTATION is not
-- duplicated. All 74 rows carry syntax_role and context_window, 33 carry
-- grammatical_analysis, and the WLC importer writes neither syntax_role nor
-- grammatical_analysis. Deleting them outright would destroy the only copy of
-- that curation. Leaving them is not neutral either: any reader that does not
-- filter on word_index renders the same word twice (Genesis 1:1, 2:7 and
-- Deuteronomy 6:18 are live examples).
--
-- THE MATCHING RULE (and why every simpler rule is wrong)
--
-- A positioned twin is identified only when the evidence is unique:
--
--   1. Candidates are the positioned rows of the same (book, chapter, verse)
--      whose Hebrew word joins to the same hebrew_words.strongs_number as the
--      unpositioned row. Matching on the word id alone is not enough: the
--      hosted lexicon has more than one row for some Strong's numbers
--      (H3372/H3373, H2403/H2399), so a strongs-level join finds twins that an
--      id-level join misses.
--   2. Exactly one candidate -> certain.
--   3. More than one candidate (the lemma repeats in the verse, e.g. Isaiah
--      6:3 has three H6918 tokens; Genesis 1:5 has H7121 at #1 and #6) ->
--      certain only if exactly one candidate's consonantal form equals the
--      source form. Otherwise it stays ambiguous.
--      With a single candidate the guard is only that one stripped form is a
--      SUFFIX of the other: the curated form omits an attached preposition or
--      conjunction (רוּחַ vs וְ/רוּחַ), never a different inflection. A source
--      whose consonants are not a suffix of the candidate's stays ambiguous,
--      which is why the four rows below are not ported.
--   4. No candidate -> ambiguous. The source reference may simply be wrong:
--      the phase-1 file numbers Psalms by the English versification, so
--      "Psalm 36:8" (נַחַל) and "Psalm 47:8" (מָלַךְ) point at verses that do
--      not contain those words in the Hebrew numbering; Genesis 1:1's H3068
--      entry is labelled with the form אֱלֹהִים even though YHWH is absent
--      from the verse.
--
-- Form similarity is used as a GUARD, not as a licence. A unique form match
-- with no strongs match is not enough: Psalm 47:8's מָלַךְ (H4427, verb) has
-- the same consonants as the verse's מֶלֶךְ (H4428, noun), and Genesis 2:15's
-- לְעָבְדָהּ is annotated H8104 even though the verse's H8104 token is
-- לְשָׁמְרָהּ ("to guard", not "to serve"). Porting on form alone would move
-- annotation onto the wrong word in both cases.
--
--   Concretely, the rule ports 30 of the 41 groups (55 of the 74 rows). The
--   remaining 11 groups (19 rows) keep their annotation and stay unpositioned:
--
--     Genesis 1:1 (H3068 entry)   no H3068 token in the verse
--     Genesis 1:5                 two H7121 candidates, but only #1 matches
--                                 exactly -> resolved, so not listed here
--     Genesis 2:15                H8104 token is a different root (see above)
--     Genesis 6:18                unique H935, but the source form is an
--                                 inflection the verse does not contain
--     Genesis 18:11               unique H2205, same inflection problem
--     Genesis 22:12               H3372 source vs the verse's H3373 token
--     Isaiah 6:3                  three identical H6918 candidates
--     Isaiah 55:7                 unique H7725, inflection problem
--     Leviticus 16:21             unique H5771, but the verse's token is the
--                                 construct עֲוֺנֹת, not the suffixed form
--     Psalms 36:8                 wrong versification, no נַחַל
--     Psalms 47:8                 wrong versification, H4427 vs H4428
--     Psalms 51:7                 H2403 source vs the verse's H2399 token
--
-- The four "inflection" rows are probably recoverable by a Human who can read
-- the verse and the morphology. This migration deliberately does not guess:
-- an automatic merge that is wrong here is silent corruption, whereas leaving
-- them annotated is merely unfinished.
--
-- VERIFIED OUTCOME
--
-- The logic was run against a throwaway local PostgreSQL replica loaded with
-- the hosted rows (never against the hosted database): 55 rows ported and
-- deleted, 19 left unpositioned, 305,581 -> 305,526 rows, every curated
-- syntax_role/grammatical_analysis preserved on either a positioned twin or a
-- surviving source row. A second run ported 0 and deleted 0.
--
-- WHAT HAPPENS TO THE REMAINDER
--
-- They are left in place, with every annotation field intact, and are excluded
-- from reads. Every query that can return these rows to a user now filters
-- `word_index IS NOT NULL`:
--
--   lib/services/bible-data-service.ts        verse word list (the duplicate)
--   app/api/translation/ai/route.ts           AI word context
--   lib/services/lexicon-catalog.ts           occurrence count, occurrence
--                                             list and verse reading
--   lib/services/concept-mapper-service.ts    concept-map occurrences
--   lib/services/chapter-lexicon.ts           chapter word rows
--   lib/services/bhsa-discourse-service.ts    BHSA discourse lookup
--
-- They are visible for audit through the view hebrew_unpositioned_occurrences,
-- so "excluded" never means "lost". The health route still counts them, which
-- is correct: it reports stored rows, not rendered words.
--
-- THE NOT NULL QUESTION
--
-- word_index is intentionally NOT set NOT NULL at the end. 19 rows legitimately
-- remain unpositioned, and the migration cannot truthfully assert the absence
-- of what it chose not to resolve. When those 19 are adjudicated, the
-- constraint becomes a one-line migration.
--
-- IDEMPOTENCE AND FAILURE MODE
--
-- Every step is re-runnable: the temp tables are rebuilt from the current
-- table, the UPDATE is coalesce-only (a second run changes nothing), and the
-- DELETE is restricted to rows whose annotation is already present on the
-- twin. Unexpected conflicts (a twin that already carries a DIFFERENT
-- syntax_role, discourse_function, grammatical_analysis, semantic_tags or
-- manuscript_variants) abort before any write, so the migration cannot
-- overwrite curation or delete an unported row.
--
-- context_window is the one deliberate exception to "port everything". The WLC
-- importer already writes a 3-word window on every positioned row
-- (populate-hebrew-occurrences.ts getContextWindow). coalesce therefore keeps
-- that window and the curated whole-verse window is not copied. It is a
-- verbatim quotation of the verse, not an editorial judgement, and it is
-- reproducible from (book, chapter, verse); syntax_role and
-- grammatical_analysis - the fields that cannot be regenerated - are the ones
-- this migration is protecting.

-- Strip cantillation, points and punctuation, and the WLC morpheme slash, so
-- that a pointed/slashed WLC form can be compared with a curated form:
--   הַ/דָּבָר֙  ->  הדבר
--   הַדָּבָר    ->  הדבר
create or replace function pg_temp.hebrew_bare(value text)
returns text
language sql
immutable
as $fn$
  select translate(coalesce(value, ''), U&'\0591\0592\0593\0594\0595\0596\0597\0598\0599\059A\059B\059C\059D\059E\059F\05A0\05A1\05A2\05A3\05A4\05A5\05A6\05A7\05A8\05A9\05AA\05AB\05AC\05AD\05AE\05AF\05B0\05B1\05B2\05B3\05B4\05B5\05B6\05B7\05B8\05B9\05BA\05BB\05BC\05BD\05BE\05BF\05C0\05C1\05C2\05C3\05C4\05C5\05C6\05C7/', '')
$fn$;

-- The twin selection assumes one positioned row per (book, chapter, verse,
-- word_index). Without the index from 20261021120000 a duplicate position
-- could match twice and the migration would have to guess. Refuse instead.
do $$
begin
  if not exists (
    select 1
    from pg_index i
    join pg_class c on c.oid = i.indexrelid
    where c.relname = 'hebrew_occurrences_verse_word_index_key'
  ) then
    raise exception
      'hebrew_occurrences_verse_word_index_key is missing'
      using hint = 'Apply 20261021120000_hebrew_occurrence_keys.sql first. Position uniqueness is what makes the twin selection deterministic.';
  end if;
end $$;

drop table if exists _reconcile_unpositioned;
drop table if exists _reconcile_candidates;
drop table if exists _reconcile_matches;
drop table if exists _reconcile_ports;

create temporary table _reconcile_unpositioned as
select
  u.id,
  u.book,
  u.chapter,
  u.verse,
  u.hebrew_word_id,
  hw.strongs_number,
  pg_temp.hebrew_bare(u.form) as nform,
  u.form,
  u.syntax_role,
  u.discourse_function,
  u.context_window,
  u.grammatical_analysis,
  u.semantic_tags,
  u.manuscript_variants,
  u.bhsa_slot,
  u.bhsa_lexeme,
  u.bhsa_lexeme_cons,
  u.bhsa_sp,
  u.bhsa_pdp,
  u.bhsa_frequency,
  coalesce(cardinality(u.bhsa_clause_domains), 0) as n_bhsa_domains,
  coalesce(cardinality(u.bhsa_clause_relations), 0) as n_bhsa_relations,
  coalesce(cardinality(u.bhsa_phrase_functions), 0) as n_bhsa_functions
from hebrew_occurrences u
left join hebrew_words hw on hw.id = u.hebrew_word_id
where u.word_index is null;

create temporary table _reconcile_candidates as
select
  c.id,
  c.book,
  c.chapter,
  c.verse,
  c.word_index,
  hw.strongs_number,
  pg_temp.hebrew_bare(c.form) as nform
from hebrew_occurrences c
join hebrew_words hw on hw.id = c.hebrew_word_id
where c.word_index is not null;

create index on _reconcile_candidates (book, chapter, verse, strongs_number);

create temporary table _reconcile_matches as
select
  u.id as source_id,
  c.id as target_id,
  (u.nform = c.nform) as exact
from _reconcile_unpositioned u
join _reconcile_candidates c
  on c.book = u.book
 and c.chapter = u.chapter
 and c.verse = u.verse
 and c.strongs_number = u.strongs_number
 and u.nform <> ''
 and c.nform <> ''
 and (u.nform = c.nform or u.nform like '%' || c.nform or c.nform like '%' || u.nform);

-- One row per resolvable source: the single strongs/form match, or the single
-- exact-form candidate when the lemma repeats.
create temporary table _reconcile_ports as
with scored as (
  select
    u.id as source_id,
    count(m.target_id) as n_matches,
    count(*) filter (where m.exact) as n_exact,
    (array_agg(m.target_id) filter (where m.target_id is not null))[1] as sole_target,
    (array_agg(m.target_id) filter (where m.exact))[1] as exact_target
  from _reconcile_unpositioned u
  left join _reconcile_matches m on m.source_id = u.id
  group by u.id
)
select
  s.source_id,
  case when s.n_matches = 1 then s.sole_target else s.exact_target end as target_id
from scored s
where s.n_matches = 1
   or (s.n_matches > 1 and s.n_exact = 1);

-- Do not touch a source that carries BHSA enrichment: those columns are not
-- part of the annotation this migration knows how to port, and deleting the
-- row would drop them. Such a row simply stays unpositioned.
delete from _reconcile_ports p
using _reconcile_unpositioned u
where u.id = p.source_id
  and (
    u.bhsa_slot is not null
    or u.bhsa_lexeme is not null
    or u.bhsa_lexeme_cons is not null
    or u.bhsa_sp is not null
    or u.bhsa_pdp is not null
    or u.bhsa_frequency is not null
    or u.n_bhsa_domains > 0
    or u.n_bhsa_relations > 0
    or u.n_bhsa_functions > 0
  );

-- Fail closed before writing anything if two sources that map to the same
-- twin disagree, or if a twin already carries a different judgement.
do $$
declare
  conflicts text;
begin
  select string_agg(
           format('target %s field %s (%s distinct values)', target_id, field, n),
           '; ' order by target_id, field)
    into conflicts
  from (
    select p.target_id, 'syntax_role' as field, count(distinct s.syntax_role) as n
    from _reconcile_ports p join hebrew_occurrences s on s.id = p.source_id
    group by p.target_id having count(distinct s.syntax_role) > 1
    union all
    select p.target_id, 'discourse_function', count(distinct s.discourse_function)
    from _reconcile_ports p join hebrew_occurrences s on s.id = p.source_id
    group by p.target_id having count(distinct s.discourse_function) > 1
    union all
    select p.target_id, 'grammatical_analysis', count(distinct s.grammatical_analysis)
    from _reconcile_ports p join hebrew_occurrences s on s.id = p.source_id
    group by p.target_id having count(distinct s.grammatical_analysis) > 1
    union all
    select p.target_id, 'semantic_tags', count(distinct s.semantic_tags)
    from _reconcile_ports p join hebrew_occurrences s on s.id = p.source_id
    group by p.target_id having count(distinct s.semantic_tags) > 1
    union all
    select p.target_id, 'manuscript_variants', count(distinct s.manuscript_variants)
    from _reconcile_ports p join hebrew_occurrences s on s.id = p.source_id
    group by p.target_id having count(distinct s.manuscript_variants) > 1
  ) x;

  if conflicts is not null then
    raise exception 'unpositioned rows disagree about the annotation they carry: %', conflicts
      using hint = 'Nothing has been written. Resolve the conflicting source rows by hand, then re-run.';
  end if;

  select string_agg(
           format('%s vs twin %s field %s', p.source_id, p.target_id, f.field),
           '; ' order by p.source_id)
    into conflicts
  from _reconcile_ports p
  join hebrew_occurrences s on s.id = p.source_id
  join hebrew_occurrences t on t.id = p.target_id
  cross join lateral (values
    ('syntax_role', s.syntax_role is not null and t.syntax_role is not null and s.syntax_role is distinct from t.syntax_role),
    ('discourse_function', s.discourse_function is not null and t.discourse_function is not null and s.discourse_function is distinct from t.discourse_function),
    ('grammatical_analysis', s.grammatical_analysis is not null and t.grammatical_analysis is not null and s.grammatical_analysis is distinct from t.grammatical_analysis),
    ('semantic_tags', s.semantic_tags is not null and t.semantic_tags is not null and s.semantic_tags is distinct from t.semantic_tags),
    ('manuscript_variants', s.manuscript_variants is not null and t.manuscript_variants is not null and s.manuscript_variants is distinct from t.manuscript_variants)
  ) as f(field, conflict)
  where f.conflict;

  if conflicts is not null then
    raise exception 'positioned twin already carries different annotation: %', conflicts
      using hint = 'Nothing has been written. coalesce cannot merge two non-null values without choosing one, and choosing is forbidden here.';
  end if;
end $$;

-- Port. coalesce (never overwrite) for every curated field. context_window is
-- included for completeness; in practice the twin already has the importer's
-- window, which wins by design.
update hebrew_occurrences t
set syntax_role = coalesce(t.syntax_role, src.syntax_role),
    discourse_function = coalesce(t.discourse_function, src.discourse_function),
    context_window = coalesce(t.context_window, src.context_window),
    grammatical_analysis = coalesce(t.grammatical_analysis, src.grammatical_analysis),
    semantic_tags = coalesce(t.semantic_tags, src.semantic_tags),
    manuscript_variants = coalesce(t.manuscript_variants, src.manuscript_variants)
from (
  select distinct on (p.target_id)
    p.target_id,
    s.syntax_role,
    s.discourse_function,
    s.context_window,
    s.grammatical_analysis,
    s.semantic_tags,
    s.manuscript_variants
  from _reconcile_ports p
  join hebrew_occurrences s on s.id = p.source_id
  order by p.target_id,
           (s.syntax_role is not null) desc,
           (s.discourse_function is not null) desc,
           (s.grammatical_analysis is not null) desc,
           (s.context_window is not null) desc,
           s.id
) src
where t.id = src.target_id;

-- Delete only sources whose annotation is now present on the twin. Every
-- non-null source field must have a non-null counterpart; the conflict checks
-- above guarantee that the values agree whenever both sides were non-null.
delete from hebrew_occurrences u
using _reconcile_ports p, hebrew_occurrences t
where u.id = p.source_id
  and t.id = p.target_id
  and u.word_index is null
  and (u.syntax_role is null or t.syntax_role is not null)
  and (u.discourse_function is null or t.discourse_function is not null)
  and (u.context_window is null or t.context_window is not null)
  and (u.grammatical_analysis is null or t.grammatical_analysis is not null)
  and (u.semantic_tags is null or t.semantic_tags is not null)
  and (u.manuscript_variants is null or t.manuscript_variants is not null);

-- Nothing that was resolved may remain. This also makes a partial delete a
-- hard error rather than a silent half-finished cleanup.
do $$
declare
  leftover int;
  ported int;
  skipped int;
  skipped_refs text;
begin
  select count(*) into leftover
  from _reconcile_ports p
  join hebrew_occurrences u on u.id = p.source_id;

  if leftover > 0 then
    raise exception 'reconciliation left % resolved source rows undeleted', leftover
      using hint = 'The annotation was ported; inspect hebrew_unpositioned_occurrences and delete manually once the cause is understood.';
  end if;

  select count(*) into ported from _reconcile_ports;
  select count(*) into skipped
  from _reconcile_unpositioned u
  where not exists (select 1 from _reconcile_ports p where p.source_id = u.id);

  select string_agg(format('%s %s:%s (%s)', book, chapter, verse, form), ', ' order by book, chapter, verse, form)
    into skipped_refs
  from (
    select distinct u.book, u.chapter, u.verse, u.form
    from _reconcile_unpositioned u
    where not exists (select 1 from _reconcile_ports p where p.source_id = u.id)
  ) s;

  raise notice 'hebrew occurrence reconciliation: % rows ported and deleted, % rows left unpositioned', ported, skipped;
  if skipped > 0 then
    raise notice 'left unpositioned (annotation preserved, excluded from reads): %', skipped_refs;
  end if;
end $$;

-- Auditing surface for the rows this migration refused to guess about.
create or replace view hebrew_unpositioned_occurrences as
select
  id,
  hebrew_word_id,
  passage,
  book,
  chapter,
  verse,
  form,
  syntax_role,
  discourse_function,
  context_window,
  grammatical_analysis,
  semantic_tags,
  manuscript_variants,
  position,
  created_at
from hebrew_occurrences
where word_index is null;

comment on view hebrew_unpositioned_occurrences is
  'Legacy rows from the phase-1 import RPC that have no word position. Their annotation is curated and must be preserved; reads of hebrew_occurrences must filter word_index IS NOT NULL so these never render as extra words.';

-- Hebrew occurrence keys.
--
-- Two problems this addresses.
--
-- 1. Schema drift. A unique index on
--    (hebrew_word_id, book, chapter, verse, wlc_id) exists in the hosted
--    database but no migration creates it, so an environment built from
--    supabase/migrations/ alone is missing it. The importer used to rely on
--    that index for ON CONFLICT. On a drifted environment the same statement
--    fails with 42P10 ("no unique or exclusion constraint matching the
--    ON CONFLICT specification") instead of doing what production does, which
--    is a confusing way to discover the environment is not production.
--
--    The column is drift too: no migration adds hebrew_occurrences.wlc_id
--    (only aramaic_occurrences has one), yet both Hebrew importers write it.
--    A database built from supabase/migrations/ alone therefore fails below
--    with "column wlc_id does not exist" instead of quietly omitting the
--    index. That is deliberate. Mirroring production is the job here; adding
--    a nullable column that no migration ever populates would only pretend
--    the environment is complete.
--
--    The index is also semantically wrong as a de-duplication key: 5,951
--    rows legitimately have hebrew_word_id = NULL (WLC prepositions and
--    pronominal suffixes such as lamed-vav, whose lemma attribute is "l" and
--    which have no Hebrew lexicon entry). Postgres treats NULLs as distinct
--    in a unique index, so those rows never conflict - a re-import would
--    silently insert a second copy at the same word_index and break the
--    verse's 1..N sequence. The importer now filters existing positions in
--    application code and uses a plain insert, so this index is kept only to
--    match production rather than as the correctness mechanism.
--
-- 2. Position uniqueness is unenforced. (book, chapter, verse, word_index) is
--    the invariant every fidelity check depends on: a verse should have
--    exactly one row per word. Nothing in the database enforced it, so the
--    damage from a bad import was invisible until an audit tripped over it.
--
-- TRAP, for the next person writing a pre-flight duplicate scan:
-- GROUP BY counts NULLs as equal; a unique index does not.
--
-- A scan for duplicates written as
--   select hebrew_word_id, book, chapter, verse, wlc_id, count(*)
--   from hebrew_occurrences group by 1,2,3,4,5 having count(*) > 1
-- reports pairs whose wlc_id is NULL. Those pairs are not conflicting rows.
-- A B-tree unique index compares every key column and NULL is never equal to
-- NULL, so a row with wlc_id IS NULL cannot conflict with any other row;
-- GROUP BY, by contrast, folds all NULLs into a single group. The two queries
-- answer different questions, and index (2) below builds cleanly over exactly
-- those rows. To ask the index's question, group by the index key without
-- NULLs: (book, chapter, verse, word_index) with word_index IS NOT NULL.
--
-- The same asymmetry means index (1) cannot police the 74 legacy rows that
-- still have word_index IS NULL (leftovers from the import_hebrew_occurrences
-- RPC, which writes neither word_index nor wlc_id). They are surplus copies
-- of tokens that already have a correct positioned row, so both indexes
-- ignore them. Deleting them is a data cleanup, not a schema change, and is
-- out of scope here; a NOT NULL on word_index is the real fix once they go.

do $$
declare
  duplicate_positions text;
begin
  -- The guarded form of this block used to skip index creation when
  -- duplicates were present. That is fail-open: the migration reports success,
  -- no index is created, and the invariant stays unenforced with no signal.
  -- Refuse instead, and name the offending positions so the operator knows
  -- what to renumber or delete.
  select string_agg(
           format('%s %s:%s word_index %s (%s rows)', book, chapter, verse, word_index, n),
           '; ' order by book, chapter, verse, word_index
         )
    into duplicate_positions
    from (
      select book, chapter, verse, word_index, count(*) as n
      from hebrew_occurrences
      where word_index is not null
      group by book, chapter, verse, word_index
      having count(*) > 1
      order by book, chapter, verse, word_index
      limit 10
    ) duplicates;

  if duplicate_positions is not null then
    raise exception
      'hebrew_occurrences has rows claiming the same word position: %',
      duplicate_positions
      using hint = 'Each (book, chapter, verse, word_index) must be unique and each verse must be a contiguous 1..N run. Remove or renumber the surplus rows, then re-run this migration. Skipping the index is not an option: it would silently leave position uniqueness unenforced.';
  end if;

  create unique index if not exists hebrew_occurrences_verse_word_index_key
    on hebrew_occurrences (book, chapter, verse, word_index);
end $$;

-- Deliberately unguarded. A plain CREATE UNIQUE INDEX is already fail-closed:
-- if two rows with a non-NULL wlc_id collided, the build would abort with
-- 23505 and force someone to look at the data. Wrapping it in the guarded
-- block above would only convert that loud failure into a silent skip, which
-- is the defect being fixed in index (1). Note that NULL wlc_id makes the
-- index inert rather than wrong: it mirrors production and catches duplicate
-- inserts of positioned tokens, and it cannot enforce anything for the 74
-- legacy rows that have no wlc_id.
create unique index if not exists hebrew_occurrences_word_verse_wlc_key
  on hebrew_occurrences (hebrew_word_id, book, chapter, verse, wlc_id);

-- Every verse should be a contiguous run of word_index 1..N. Surfaces any
-- verse that is not, so a partial import is visible as a query rather than
-- waiting for a course audit to notice a missing word. Like index (1) this is
-- blind to rows with word_index IS NULL, and a duplicated position would make
-- max(word_index) - count(*) understate the gap; index (1) is what rules the
-- latter out.
create or replace view hebrew_verse_word_gaps as
select
  book,
  chapter,
  verse,
  max(word_index) as last_index,
  count(*) as stored_words,
  max(word_index) - count(*) as missing_words
from hebrew_occurrences
where word_index is not null
group by book, chapter, verse
having max(word_index) <> count(*);

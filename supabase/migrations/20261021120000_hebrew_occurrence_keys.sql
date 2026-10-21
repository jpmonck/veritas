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
--    The guard below mirrors the Greek equivalent in
--    20261018090000_greek_occurrence_tokens.sql.

do $$
begin
  if not exists (
    select 1
    from hebrew_occurrences
    where word_index is not null
    group by book, chapter, verse, word_index
    having count(*) > 1
  ) then
    create unique index if not exists hebrew_occurrences_verse_word_index_key
      on hebrew_occurrences (book, chapter, verse, word_index);
  end if;
end $$;

create unique index if not exists hebrew_occurrences_word_verse_wlc_key
  on hebrew_occurrences (hebrew_word_id, book, chapter, verse, wlc_id);

-- Every verse should be a contiguous run of word_index 1..N. Surfaces any
-- verse that is not, so a partial import is visible as a query rather than
-- waiting for a course audit to notice a missing word.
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

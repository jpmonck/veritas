-- Covering indexes for word-based (lexical) cross-references.
--
-- Consumer: lib/services/lexical-cross-references.ts.
--
-- That service asks two shapes of question:
--
--   A. "the first N tokens of word W, in canonical-ish order"
--        select book, chapter, verse, <position>, <word key>
--        from   <occurrence table>
--        where  <word key> in (...)
--        order  by book, chapter, verse, <position>
--        limit  N
--      PostgREST also asks for an exact count over the same filter.
--
--   B. "which row sits at this exact position?"
--        where book = $1 and chapter = $2 and verse = $3 and <position> = $4
--
-- Shape A is the one that needs new indexes. Before this migration the only
-- index on the filter column is single-column:
--
--   greek_occurrences      idx_occurrences_strongs (strongs_number)
--   hebrew_occurrences     idx_hebrew_occurrences_word (hebrew_word_id)
--   aramaic_occurrences    idx_aramaic_occurrences_strongs (strongs_number)
--
-- so the planner can find the rows but must then (a) visit the heap for
-- book/chapter/verse and (b) sort them before the LIMIT. For G3588 (20,754
-- tokens) that is thousands of heap fetches and a full sort for a 400-row
-- window. Appending the ordering columns turns the same lookup into an
-- index-only scan that stops after N entries. The columns after the filter also
-- serve `book = $1` (shape A with a book filter) without a second index.
--
-- Hebrew has a second reason: `hebrew_occurrences` has no `strongs_number`
-- column at all. A word lookup must go through `hebrew_word_id`, so the
-- composite index below is the only covering path for Hebrew.
--
-- Shape B is already covered for Greek and Hebrew:
--
--   greek_occurrences_verse_position_key      (book, chapter, verse, position)
--   hebrew_occurrences_verse_word_index_key   (book, chapter, verse, word_index)
--
-- and is NOT covered for Aramaic. Its only unique index leads with
-- `aramaic_word_id`, so a lookup by verse and word position cannot use it as a
-- prefix. The last index below fixes that; it is deliberately NOT unique
-- because the Aramaic table is known to be non-contiguous and contains
-- backfilled Hebrew words (docs/REMAINING_TASKS.md section 2), so two rows can
-- legitimately claim the same (book, chapter, verse, word_index) until that
-- data work is done. A unique index would fail the migration instead of
-- exposing a query.
--
-- WHY FOUR INDEXES AND NOT A MATERIALIZED VIEW
--
-- A materialized per-verse view would make the grouped ranking a single scan,
-- but it would need a refresh after every import and would drift silently in
-- between. These indexes cost one write path per occurrence insert and are
-- correct the moment an occurrence row lands.
--
-- All statements are re-runnable (`if not exists`). Nothing here is applied by
-- the migration that adds the service; it is an operator step.

create index if not exists greek_occurrences_strongs_canonical_idx
  on greek_occurrences (strongs_number, book, chapter, verse, position);

comment on index greek_occurrences_strongs_canonical_idx is
  'Covers word-based cross-reference windows: filter by strongs_number, order by book/chapter/verse/position, select those same columns.';

create index if not exists hebrew_occurrences_word_canonical_idx
  on hebrew_occurrences (hebrew_word_id, book, chapter, verse, word_index);

comment on index hebrew_occurrences_word_canonical_idx is
  'Covers Hebrew word-based cross-reference windows. Hebrew occurrences have no strongs_number column, so hebrew_word_id is the only filter path.';

create index if not exists aramaic_occurrences_strongs_canonical_idx
  on aramaic_occurrences (strongs_number, book, chapter, verse, word_index);

comment on index aramaic_occurrences_strongs_canonical_idx is
  'Covers Aramaic word-based cross-reference windows.';

create index if not exists aramaic_occurrences_verse_word_index_idx
  on aramaic_occurrences (book, chapter, verse, word_index);

comment on index aramaic_occurrences_verse_word_index_idx is
  'Serves the exact occurrence lookup and the per-verse linkage report for Aramaic. The existing unique index leads with aramaic_word_id, so it cannot answer a lookup by verse and position.';

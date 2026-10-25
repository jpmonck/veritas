-- Reconcile the last ten unpositioned Hebrew/Aramaic occurrence rows.
--
-- WHY THIS MIGRATION EXISTS
--
-- The live audit (`npm run audit:occurrences` with the service-role REST key
-- exported, 2026-10-25) reported ten UNPOSITIONED verses:
--
--   hebrew_occurrences        Genesis 6:18, Genesis 18:11, Isaiah 6:3,
--                             Isaiah 55:7, Leviticus 16:21  (two rows each)
--   aramaic_occurrences       Daniel 2:4, Daniel 2:37, Daniel 3:25,
--                             Daniel 7:13, Ezra 4:8          (seven rows)
--
-- Every one is a legacy row with word_index IS NULL. An unpositioned row is
-- invisible to every ordered read and to the oracle, so the verse renders
-- short and no check outside this audit notices. The question this migration
-- had to answer first was not "how do I set word_index" but "is this row a
-- duplicate of a word that is already stored, or the only copy of a word that
-- is missing?".
--
-- THE TWO PREDECESSORS, AND WHY THEY STOPPED HERE
--
-- 20261021140000 ported 55 rows by matching Strong's number and then using
-- consonantal form as a guard. 20261021150000 ported 9 more by requiring the
-- pointed form to match (vowel-sensitive, prefix-tolerant). Both refused the
-- five Hebrew verses below because the curated `form` is a DIFFERENT
-- INFLECTION of the verse's word, not the same pointed token:
--
--   Genesis 6:18   curated תָּבוֹא (yiqtol)       vs וּ/בָאתָ (weqatal)
--   Genesis 18:11  curated זָקֵן (singular)       vs זְקֵנִים (plural)
--   Isaiah 6:3     curated קָדוֹשׁ                vs three קָדוֹשׁ tokens
--   Isaiah 55:7    curated יָשׁוּב (yiqtol)       vs וְ/יָשֹׁב (weqatal)
--   Leviticus 16:21 curated עֲוֹנֹתָם (+3mp suffix) vs עֲוֺנֹת (construct)
--
-- Under a form-first rule that refusal was correct. Under the evidence this
-- migration uses, it is not necessary. The legacy importer did not invent the
-- word from its consonants: it stored a `hebrew_word_id` pointing at a row in
-- `hebrew_words`. The WLC importer independently resolved the verse's token to
-- the SAME lexicon row. The link, not the pointing, is the identity:
--
--   Genesis 6:18    word id 8d9e03d7… appears at word_index 1..13 exactly once,
--                   at 5 (וּ/בָאתָ, HC/Vqq2ms). The curated grammatical
--                   analysis says qal perfect 2ms, which is that token's parse
--                   (the curated `form` is the dictionary/yiqtol spelling of
--                   the same lexeme, not a second word).
--   Genesis 18:11   word id d125c97d… is the only occurrence, at 3 (זְקֵנִים,
--                   HAampa). The curated analysis says masculine plural, which
--                   is that token's morphology; the curated singular form is
--                   a mis-transcription of the same lexeme.
--   Isaiah 55:7     word id 5247de7a… is the only occurrence, at 7 (וְ/יָשֹׁב,
--                   HC/Vqi3ms). The curated analysis says imperfect 3ms, which
--                   is that token's parse.
--   Leviticus 16:21 word id dd989ae8… is the only occurrence, at 14 (עֲוֺנֹת,
--                   HNcbpc). The curated analysis says construct masculine
--                   plural, which is the token's morphology; its `suffix` field
--                   also says 3mp, which the pointed token does not carry.
--   Isaiah 6:3      word id cfd2e957… appears three times, at 6, 7 and 8, and
--                   all three are the same word: קָדוֹשׁ, HAamsa. No rule can
--                   pick one on textual grounds, and none needs to: the
--                   annotation ("predicate adjective") is true of the repeated
--                   word whichever copy receives it. The migration picks the
--                   first and fails closed unless the three are provably
--                   indistinguishable.
--
-- So these are duplicate leftovers, not genuine gaps. The proof is not a
-- similarity score: it is that the unpositioned row and its positioned twin
-- are the same `hebrew_words` row, and the verse is already a complete 1..N
-- run without the unpositioned copies. The only exception to "only one
-- candidate" is a repeated lexeme, and there the guard is stronger, not weaker
-- (same stripped form AND same morphology at every candidate).
--
-- The ten Hebrew copies are two imports of five curated entries (the same
-- 2-per-pair residue as 20261021140000): one copy predates grammatical_analysis
-- and one carries it. There is no conflict to resolve — NULL is not a
-- competing value — and the richer copy is the one whose fields are ported.
--
-- THE ARAMAIC FIVE ARE A DIFFERENT CASE, AND MUST NOT BE "FIXED" BY COPYING
-- HEBREW
--
-- `aramaic_occurrences` is a deliberate partial derivative of
-- `hebrew_occurrences`: the Aramaic importer writes only words with
-- Aramaic morphology that also have an `aramaic_words` row, while the Hebrew
-- importer writes every WLC token. The served verse is the union of the two
-- tables, Aramaic row wins at a shared word_index, and the Hebrew row fills
-- the rest (`mergeOccurrenceRows`). Because it is a union, adding Hebrew rows
-- to the Aramaic table would duplicate texts, not complete them.
--
-- The seven Aramaic legacy rows carry no annotation at all: syntax_role NULL,
-- semantic_tags empty, every bhsa_* column NULL, and the table has no
-- grammatical_analysis column. They were written by the phase-1 importer from
-- a coarser tokenisation and are not the source of any rendered word. They
-- fall into three cases, each checked below:
--
--   duplicate   Daniel 7:13's אֱנָשׁ (H606) is word 10 exactly; בַּר (H1247)
--               is the bare form of word 9's כְּ/בַר. Both positioned Aramaic
--               rows already exist. Delete the copies.
--   backfill    Daniel 3:25's אֱלָהִין is the bare form of word 21. That word
--               is absent from `aramaic_occurrences` because H426 is absent
--               from `aramaic_words` (a structural gap, not a data loss), and
--               the union already serves word 21 from `hebrew_occurrences`.
--               The legacy row points at H446, the WRONG lexicon row; promoting
--               it would put the wrong lexeme at 21 AND make the Aramaic row
--               win the union over the correct Hebrew backfill. Delete it; the
--               long-term fix is to add H426 to `aramaic_words` and re-import.
--   absent      Daniel 2:4 (אַלַּךְ H443 and אֱלָהּ H446), Daniel 2:37 (מַלְכוּ
--               H4430) and Ezra 4:8 (אֱלָהּ H446) are not tokens of their
--               verses under WLC. Their `wlc_id` values (w1, w5, w6, w7) are
--               indices within a legacy phrase, not verse positions: Dan 2:37
--               w6 would land on אֱלָהּ, a different word. Delete them.
--
-- In every Aramaic case the invariant is the union, not this table alone:
-- deleting a row that has no word_index cannot change a union keyed by
-- word_index. The migration asserts the union is already a complete 1..N run
-- before any delete, so "the verse loses a word" is excluded by construction.
--
-- WHAT IS PORTED
--
-- syntax_role, discourse_function, context_window, grammatical_analysis,
-- semantic_tags and manuscript_variants are coalesced onto the positioned twin
-- (target value wins, NULL is filled). context_window is the one field that is
-- normally already present: the WLC importer writes a 3-word window, so the
-- curated whole-verse window is not copied over it. `position` is deliberately
-- not ported: it is a curator guess that disagrees with the token in every one
-- of these five groups (Genesis 6:18 says 4, the word is 5; Genesis 18:11 says
-- 7, the word is 3; Isaiah 6:3 says 3, the word is 6/7/8; Isaiah 55:7 says 3,
-- the word is 7; Leviticus 16:21 says 9, the word is 14). The word_index is
-- established by the lexicon link and the morphology, never by `position`.
--
-- One discrepancy is preserved rather than rewritten: Leviticus 16:21's
-- curated grammatical_analysis says state=construct AND suffix=3mp. The
-- positioned token is construct without a suffix, so the suffix describes the
-- curated form עֲוֹנֹתָם, not the stored word. The row is ported verbatim
-- because it is the only copy of that curation and rewriting a curator's
-- judgement is not this migration's job; a notice names it so the error stays
-- discoverable.
--
-- FAILURE MODE AND IDEMPOTENCE
--
-- Every target and every source is checked before any write. If a target has
-- moved, changed lexeme or morphology, if a source row has acquired BHSA
-- enrichment, if two sources disagree about a non-NULL field, or if a twin
-- already carries a different non-NULL value, the migration raises and writes
-- nothing. Deletion is restricted to rows whose annotation is verifiably
-- present on the target. A second run finds zero sources (already deleted) and
-- zero unpositioned rows, ports 0 and deletes 0.
--
-- No Greek row is touched. No table or column is altered. This is data
-- reconciliation only.

-- Strip cantillation, meteg and punctuation, and the WLC morpheme slash, while
-- KEEPING vowel points, dagesh and the shin/sin dot:
--   קָד֧וֹשׁ -> קָדוֹשׁ
--   קָדוֹשׁ -> קָדוֹשׁ   (equal: the three Isaiah 6:3 candidates are identical)
create or replace function pg_temp.hebrew_strip_marks(value text)
returns text
language sql
immutable
as $fn$
  select replace(translate(coalesce(value, ''), U&'\0591\0592\0593\0594\0595\0596\0597\0598\0599\059A\059B\059C\059D\059E\059F\05A0\05A1\05A2\05A3\05A4\05A5\05A6\05A7\05A8\05A9\05AA\05AB\05AC\05AD\05AE\05AF\05BD\05C0\05C3\05C6\05F3\05F4/', ''), '/', '')
$fn$;

-- Strip every mark (vowels included) and the WLC slash, leaving consonants:
--   אֱלָהִין -> אלהין
--   כְּ/בַר   -> כבר
-- This is only used to answer "does this consonant string occur in the verse",
-- never to identify a Hebrew lexeme (the lexicon link does that).
create or replace function pg_temp.hebrew_bare(value text)
returns text
language sql
immutable
as $fn$
  select translate(coalesce(value, ''), U&'\0591\0592\0593\0594\0595\0596\0597\0598\0599\059A\059B\059C\059D\059E\059F\05A0\05A1\05A2\05A3\05A4\05A5\05A6\05A7\05A8\05A9\05AA\05AB\05AC\05AD\05AE\05AF\05B0\05B1\05B2\05B3\05B4\05B5\05B6\05B7\05B8\05B9\05BA\05BB\05BC\05BD\05BE\05BF\05C0\05C1\05C2\05C3\05C4\05C5\05C6\05C7\05F3\05F4/', '')
$fn$;

-- The target selection assumes one positioned row per (book, chapter, verse,
-- word_index). Without that index a second row could occupy the target and the
-- choice would stop being deterministic. Refuse instead of guessing.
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
      using hint = 'Apply 20261021120000_hebrew_occurrence_keys.sql first. Position uniqueness is what makes the target selection deterministic.';
  end if;
end $$;

-- The ten affected verses and the authoritative token count. Hebrew counts are
-- the WLC ketiv token count; Aramaic is the union (Aramaic rows plus the
-- Hebrew rows that backfill the positions the Aramaic table structurally
-- omits). These numbers are asserted before and after the writes.
drop table if exists _reconcile_final_expected;
create temporary table _reconcile_final_expected (
  book text not null,
  chapter integer not null,
  verse integer not null,
  language text not null check (language in ('hebrew', 'aramaic')),
  word_count integer not null,
  primary key (book, chapter, verse, language)
);

insert into _reconcile_final_expected (book, chapter, verse, language, word_count) values
  ('Genesis', 6, 18, 'hebrew', 13),
  ('Genesis', 18, 11, 'hebrew', 10),
  ('Isaiah', 6, 3, 'hebrew', 14),
  ('Isaiah', 55, 7, 'hebrew', 15),
  ('Leviticus', 16, 21, 'hebrew', 31),
  ('Daniel', 2, 4, 'aramaic', 12),
  ('Daniel', 2, 37, 'aramaic', 13),
  ('Daniel', 3, 25, 'aramaic', 21),
  ('Daniel', 7, 13, 'aramaic', 18),
  ('Ezra', 4, 8, 'aramaic', 13);

-- The five Hebrew groups. The identity is source_strongs only for finding the
-- rows; the target is selected by the lexicon id those rows share, not by the
-- Strong's number alone (the hosted lexicon has duplicate Strong's numbers).
-- target_morphological_code is the WLC parse that proves the target is the
-- word the curated grammatical_analysis describes.
drop table if exists _reconcile_final_hebrew_groups;
create temporary table _reconcile_final_hebrew_groups (
  group_id serial primary key,
  book text not null,
  chapter integer not null,
  verse integer not null,
  source_strongs text not null,
  expected_sources integer not null,
  target_word_index integer not null,
  target_morphological_code text not null,
  evidence text not null
);

insert into _reconcile_final_hebrew_groups (
  book, chapter, verse, source_strongs, expected_sources,
  target_word_index, target_morphological_code, evidence
) values
  ('Genesis', 6, 18, 'H935', 2, 5, 'HC/Vqq2ms',
   'The verse has one H935 lexeme. WLC token 5 is וּ/בָאתָ (HC/Vqq2ms); the curated grammatical_analysis (qal perfect 2ms) is that token''s parse. The curated form תָּבוֹא is the same lexeme in another inflection, not a second word.'),
  ('Genesis', 18, 11, 'H2205', 2, 3, 'HAampa',
   'The verse has one H2205 lexeme. WLC token 3 is זְקֵנִים (HAampa); the curated grammatical_analysis (masculine plural) is that token''s morphology. The curated singular זָקֵן is the same lexeme.'),
  ('Isaiah', 6, 3, 'H6918', 2, 6, 'HAamsa',
   'H6918 occurs three times, at 6, 7 and 8, all קָדוֹשׁ (HAamsa). The three are indistinguishable after cantillation is removed, so the annotation is true of the repeated word whichever copy receives it; the first is chosen deterministically.'),
  ('Isaiah', 55, 7, 'H7725', 2, 7, 'HC/Vqi3ms',
   'The verse has one H7725 lexeme. WLC token 7 is וְ/יָשֹׁב (HC/Vqi3ms); the curated grammatical_analysis (qal imperfect 3ms) is that token''s parse.'),
  ('Leviticus', 16, 21, 'H5771', 2, 14, 'HNcbpc',
   'The verse has one H5771 lexeme. WLC token 14 is עֲוֺנֹת (HNcbpc). The curated form carries a 3mp suffix that the stored token does not; the suffix field describes the curated spelling, so it is ported verbatim and reported rather than rewritten.');

-- The lexicon row the unpositioned copies point at, and how many copies there
-- are. A null or split word id is a hard failure: it would mean the copies are
-- not provably the same lexeme.
drop table if exists _reconcile_final_hebrew_source_ids;
create temporary table _reconcile_final_hebrew_source_ids as
select
  g.group_id,
  count(*) as n_rows,
  count(distinct u.hebrew_word_id) as n_word_ids,
  (array_agg(distinct u.hebrew_word_id))[1] as word_id
from _reconcile_final_hebrew_groups g
join hebrew_occurrences u
  on u.book = g.book
 and u.chapter = g.chapter
 and u.verse = g.verse
 and u.word_index is null
join hebrew_words hw
  on hw.id = u.hebrew_word_id
 and hw.strongs_number = g.source_strongs
group by g.group_id;

-- Every positioned row in the group's verse that joins the same lexicon row.
-- Inner join on purpose: zero rows is a failure the guard names explicitly.
drop table if exists _reconcile_final_hebrew_candidates;
create temporary table _reconcile_final_hebrew_candidates as
select
  g.group_id,
  t.id as target_id,
  t.word_index,
  t.form,
  pg_temp.hebrew_strip_marks(t.form) as form_stripped,
  t.morphological_code,
  hw.strongs_number,
  t.syntax_role,
  t.discourse_function,
  t.context_window,
  t.grammatical_analysis,
  t.semantic_tags,
  t.manuscript_variants
from _reconcile_final_hebrew_groups g
join _reconcile_final_hebrew_source_ids s on s.group_id = g.group_id
join hebrew_occurrences t
  on t.book = g.book
 and t.chapter = g.chapter
 and t.verse = g.verse
 and t.word_index is not null
 and t.hebrew_word_id = s.word_id
left join hebrew_words hw on hw.id = t.hebrew_word_id;

-- One target per group: the lowest position. For four groups there is exactly
-- one candidate, so this is not a choice; for Isaiah 6:3 the guard below has
-- already proved the candidates identical.
drop table if exists _reconcile_final_hebrew_targets;
create temporary table _reconcile_final_hebrew_targets as
select distinct on (c.group_id)
  c.group_id,
  c.target_id,
  c.word_index,
  c.form_stripped,
  c.morphological_code,
  c.strongs_number,
  c.syntax_role,
  c.discourse_function,
  c.context_window,
  c.grammatical_analysis,
  c.semantic_tags,
  c.manuscript_variants
from _reconcile_final_hebrew_candidates c
order by c.group_id, c.word_index;

-- The unpositioned copies, with the target they rejoin. Every field that can
-- be ported is carried here so the UPDATE and the verification read the same
-- snapshot.
drop table if exists _reconcile_final_hebrew_sources;
create temporary table _reconcile_final_hebrew_sources as
select
  g.group_id,
  t.target_id,
  u.id as source_id,
  u.form as stored_form,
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
from _reconcile_final_hebrew_groups g
join _reconcile_final_hebrew_targets t on t.group_id = g.group_id
join _reconcile_final_hebrew_source_ids s on s.group_id = g.group_id
join hebrew_occurrences u
  on u.book = g.book
 and u.chapter = g.chapter
 and u.verse = g.verse
 and u.word_index is null
 and u.hebrew_word_id = s.word_id;

-- Groups that still have copies to reconcile. On a second run this is empty,
-- and the checks that depend on the source snapshot are skipped; the
-- unconditional checks at the bottom still prove the end state.
drop table if exists _reconcile_final_hebrew_pending;
create temporary table _reconcile_final_hebrew_pending as
select distinct s.group_id
from _reconcile_final_hebrew_sources s;

-- Fail closed before writing anything.
do $$
declare
  problems text;
  conflicts text;
begin
  -- 1. Each group either still has exactly its expected number of copies over
  --    exactly one lexicon row, or has none at all because an earlier run
  --    already reconciled it. "None at all" is only accepted when no
  --    unpositioned row remains in the verse; otherwise a source went missing
  --    for a reason this migration does not understand.
  select string_agg(
           format('group %s (%s %s:%s): %s source rows over %s lexicon rows (expected %s)',
                  g.group_id, g.book, g.chapter, g.verse,
                  coalesce(s.n_rows, 0), coalesce(s.n_word_ids, 0), g.expected_sources),
           '; ' order by g.group_id)
    into problems
  from _reconcile_final_hebrew_groups g
  left join _reconcile_final_hebrew_source_ids s on s.group_id = g.group_id
  where (
          coalesce(s.n_rows, 0) > 0
          and (s.n_rows <> g.expected_sources or s.n_word_ids <> 1)
        )
     or (
          coalesce(s.n_rows, 0) = 0
          and exists (
            select 1
            from hebrew_occurrences u
            where u.word_index is null
              and u.book = g.book
              and u.chapter = g.chapter
              and u.verse = g.verse
          )
        );

  if problems is not null then
    raise exception 'unpositioned Hebrew copies are not the expected ones: %', problems
      using hint = 'Nothing has been written. A re-import, a manual edit or a duplicated lexicon row changed the evidence this migration was derived from.';
  end if;

  -- 2. Exactly one candidate position per group, and for the repeated-lexeme
  --    case the candidates must be textually and morphologically identical.
  --    That is what makes picking the first one safe.
  select string_agg(
           format('group %s: %s candidate(s), %s distinct pointed forms, %s distinct morphologies, first at %s (expected %s)',
                  g.group_id, c.n, c.n_forms, c.n_morphs, c.first_position, g.target_word_index),
           '; ' order by g.group_id)
    into problems
  from (
    select
      g.group_id,
      count(c.target_id) as n,
      count(distinct c.form_stripped) as n_forms,
      count(distinct c.morphological_code) as n_morphs,
      min(c.word_index) as first_position
    from _reconcile_final_hebrew_groups g
    left join _reconcile_final_hebrew_candidates c on c.group_id = g.group_id
    group by g.group_id
  ) c
  join _reconcile_final_hebrew_groups g on g.group_id = c.group_id
  where (
          c.n < 1
          or c.n_forms <> 1
          or c.n_morphs <> 1
          or c.first_position <> g.target_word_index
        )
    and exists (
      select 1 from _reconcile_final_hebrew_pending p where p.group_id = g.group_id
    );

  if problems is not null then
    raise exception 'positioned Hebrew twins are not the expected ones: %', problems
      using hint = 'Nothing has been written. If a new positioned row appeared, re-derive the target; if candidate forms differ, the curated row is ambiguous and must stay unpositioned.';
  end if;

  -- 3. The target is the right lexeme and the parse the curated annotation
  --    describes. This is the check that replaces the predecessors'
  --    form-equality rule without weakening it: the word is identified by
  --    lexicon link + WLC morphology, not by the curated spelling.
  select string_agg(
           format('group %s: target strongs %s (expected %s), morphology %s (expected %s)',
                  g.group_id, hw.strongs_number, g.source_strongs,
                  t.morphological_code, g.target_morphological_code),
           '; ' order by g.group_id)
    into problems
  from _reconcile_final_hebrew_groups g
  left join hebrew_occurrences t
    on t.book = g.book
   and t.chapter = g.chapter
   and t.verse = g.verse
   and t.word_index = g.target_word_index
  left join hebrew_words hw on hw.id = t.hebrew_word_id
  where t.id is null
     or hw.strongs_number is distinct from g.source_strongs
     or t.morphological_code is distinct from g.target_morphological_code;

  if problems is not null then
    raise exception 'Hebrew target does not match the evidence: %', problems
      using hint = 'Nothing has been written. The target moved or was re-pointed since this mapping was derived.';
  end if;

  -- 4. BHSA enrichment is not in the port list. Refuse rather than delete a
  --    row whose bhsa_* columns would be lost.
  select string_agg(format('group %s source %s', s.group_id, s.source_id), '; ' order by s.group_id, s.source_id)
    into problems
  from _reconcile_final_hebrew_sources s
  where s.bhsa_slot is not null
     or s.bhsa_lexeme is not null
     or s.bhsa_lexeme_cons is not null
     or s.bhsa_sp is not null
     or s.bhsa_pdp is not null
     or s.bhsa_frequency is not null
     or s.n_bhsa_domains > 0
     or s.n_bhsa_relations > 0
     or s.n_bhsa_functions > 0;

  if problems is not null then
    raise exception 'Hebrew reconciliation would drop BHSA enrichment: %', problems
      using hint = 'Nothing has been written. Port the BHSA columns first or resolve these rows by hand.';
  end if;

  -- 5. Two copies of the same target must not disagree. count(DISTINCT ...)
  --    ignores NULLs, so the older copy without grammatical_analysis cannot
  --    masquerade as a conflict.
  select string_agg(
           format('group %s field %s has %s distinct values', s.group_id, f.field, f.n),
           '; ' order by s.group_id, f.field)
    into conflicts
  from (
    select group_id, 'syntax_role' as field, count(distinct syntax_role) as n from _reconcile_final_hebrew_sources group by group_id having count(distinct syntax_role) > 1
    union all
    select group_id, 'discourse_function', count(distinct discourse_function) from _reconcile_final_hebrew_sources group by group_id having count(distinct discourse_function) > 1
    union all
    select group_id, 'grammatical_analysis', count(distinct grammatical_analysis) from _reconcile_final_hebrew_sources group by group_id having count(distinct grammatical_analysis) > 1
    union all
    select group_id, 'semantic_tags', count(distinct semantic_tags) from _reconcile_final_hebrew_sources group by group_id having count(distinct semantic_tags) > 1
    union all
    select group_id, 'manuscript_variants', count(distinct manuscript_variants) from _reconcile_final_hebrew_sources group by group_id having count(distinct manuscript_variants) > 1
  ) f
  join _reconcile_final_hebrew_sources s on s.group_id = f.group_id;

  if conflicts is not null then
    raise exception 'unpositioned Hebrew copies disagree about the annotation they carry: %', conflicts
      using hint = 'Nothing has been written. Resolve the conflicting source rows by hand.';
  end if;

  -- 6. A twin that already carries a different non-NULL judgement must not be
  --    overwritten by coalesce.
  select string_agg(
           format('group %s field %s', conflict.group_id, conflict.field),
           '; ' order by conflict.group_id, conflict.field)
    into conflicts
  from (
    select distinct s.group_id, f.field
    from _reconcile_final_hebrew_sources s
    join _reconcile_final_hebrew_targets t on t.group_id = s.group_id
    cross join lateral (values
      ('syntax_role', s.syntax_role is not null and t.syntax_role is not null and s.syntax_role is distinct from t.syntax_role),
      ('discourse_function', s.discourse_function is not null and t.discourse_function is not null and s.discourse_function is distinct from t.discourse_function),
      ('grammatical_analysis', s.grammatical_analysis is not null and t.grammatical_analysis is not null and s.grammatical_analysis is distinct from t.grammatical_analysis),
      ('semantic_tags', s.semantic_tags is not null and t.semantic_tags is not null and s.semantic_tags is distinct from t.semantic_tags),
      ('manuscript_variants', s.manuscript_variants is not null and t.manuscript_variants is not null and s.manuscript_variants is distinct from t.manuscript_variants)
    ) as f(field, conflict)
    where f.conflict
  ) conflict;

  if conflicts is not null then
    raise exception 'positioned Hebrew twin already carries different annotation: %', conflicts
      using hint = 'Nothing has been written. coalesce cannot merge two non-null values without choosing one, and choosing is forbidden here.';
  end if;
end $$;

-- Port. coalesce only: a twin's existing value always wins. The DISTINCT ON
-- picks the richer copy of each duplicated pair, which is the copy that
-- carries grammatical_analysis.
update hebrew_occurrences t
set syntax_role = coalesce(t.syntax_role, src.syntax_role),
    discourse_function = coalesce(t.discourse_function, src.discourse_function),
    context_window = coalesce(t.context_window, src.context_window),
    grammatical_analysis = coalesce(t.grammatical_analysis, src.grammatical_analysis),
    semantic_tags = coalesce(t.semantic_tags, src.semantic_tags),
    manuscript_variants = coalesce(t.manuscript_variants, src.manuscript_variants)
from (
  select distinct on (s.group_id)
    s.target_id,
    s.syntax_role,
    s.discourse_function,
    s.context_window,
    s.grammatical_analysis,
    s.semantic_tags,
    s.manuscript_variants
  from _reconcile_final_hebrew_sources s
  order by s.group_id,
           (s.syntax_role is not null) desc,
           (s.discourse_function is not null) desc,
           (s.grammatical_analysis is not null) desc,
           (s.context_window is not null) desc,
           s.source_id
) src
where t.id = src.target_id;

-- Delete only copies whose every non-NULL field is now present on the target.
-- The conflict checks above guarantee that where both sides were non-NULL the
-- values agree; this predicate is the proof that nothing was dropped.
delete from hebrew_occurrences u
using _reconcile_final_hebrew_sources s, hebrew_occurrences t
where u.id = s.source_id
  and t.id = s.target_id
  and u.word_index is null
  and (u.syntax_role is null or t.syntax_role is not null)
  and (u.discourse_function is null or t.discourse_function is not null)
  and (u.context_window is null or t.context_window is not null)
  and (u.grammatical_analysis is null or t.grammatical_analysis is not null)
  and (u.semantic_tags is null or t.semantic_tags is not null)
  and (u.manuscript_variants is null or t.manuscript_variants is not null);

-- A resolved source that survived the DELETE is a half-finished cleanup, not
-- a success.
do $$
declare
  leftover integer;
  ported integer;
  already integer;
begin
  select count(*) into leftover
  from _reconcile_final_hebrew_sources s
  join hebrew_occurrences u on u.id = s.source_id;

  if leftover > 0 then
    raise exception 'Hebrew reconciliation left % resolved source rows undeleted', leftover
      using hint = 'The annotation was ported; inspect hebrew_unpositioned_occurrences and delete manually once the cause is understood.';
  end if;

  select count(*) into ported from _reconcile_final_hebrew_sources;
  select count(*) into already
  from _reconcile_final_hebrew_groups g
  where not exists (select 1 from _reconcile_final_hebrew_sources s where s.group_id = g.group_id);

  raise notice 'Hebrew reconciliation: % row(s) ported and deleted, % group(s) already done', ported, already;
end $$;

-- The curated Leviticus suffix is preserved, not corrected. Say so once, so
-- the discrepancy is in the migration output and not only in this comment.
do $$
begin
  if exists (
    select 1
    from hebrew_occurrences t
    where t.book = 'Leviticus' and t.chapter = 16 and t.verse = 21 and t.word_index = 14
      and t.grammatical_analysis ? 'suffix'
  ) then
    raise notice 'Leviticus 16:21: the curated grammatical_analysis carries suffix=3mp, but the stored token עֲוֺנֹת is construct without a suffix. The field was ported verbatim; it describes the curated spelling, not the stored token.';
  end if;
end $$;

-- The five Aramaic verses. `kind` records which proof applies and is checked
-- below; it never changes the action, because every row here is unpositioned
-- and therefore outside the union.
drop table if exists _reconcile_final_aramaic_groups;
create temporary table _reconcile_final_aramaic_groups (
  group_id serial primary key,
  book text not null,
  chapter integer not null,
  verse integer not null,
  source_strongs text not null,
  source_bare text not null,
  expected_sources integer not null,
  kind text not null check (kind in ('duplicate', 'backfilled', 'absent')),
  target_word_index integer,
  evidence text not null
);

insert into _reconcile_final_aramaic_groups (
  book, chapter, verse, source_strongs, source_bare, expected_sources,
  kind, target_word_index, evidence
) values
  ('Daniel', 2, 4, 'H443', 'אלך', 1, 'absent', null,
   'WLC Dan.2.4 has no such word. The row''s wlc_id is w1, an index inside a legacy phrase, not a verse position; positioning it would add a word the verse does not have.'),
  ('Daniel', 2, 4, 'H446', 'אלה', 1, 'absent', null,
   'WLC Dan.2.4 has no such word. wlc_id w5 does not point at the fifth WLC token either; the legacy tokenisation is unrelated to the stored one.'),
  ('Daniel', 2, 37, 'H4430', 'מלכו', 1, 'absent', null,
   'The verse''s H4430 tokens are מַלְכָּא / מֶלֶךְ / מַלְכַיָּא at 2, 3 and 4; the curated מַלְכוּ is a different form and occurs nowhere in the verse. Its wlc_id w6 would land on אֱלָהּ, a different word.'),
  ('Daniel', 3, 25, 'H446', 'אלהין', 1, 'backfilled', 21,
   'Word 21 is אֱלָהִין (H426). It is absent from aramaic_occurrences because H426 is absent from aramaic_words, and the union serves it from hebrew_occurrences. This legacy row points at H446, so promoting it would put the wrong lexeme at 21 and override the correct Hebrew backfill.'),
  ('Daniel', 7, 13, 'H606', 'אנש', 1, 'duplicate', 10,
   'WLC Dan.7.13 word 10 is אֱנָשׁ (H606), already positioned in aramaic_occurrences. The legacy row is the same lexeme without prefixes.'),
  ('Daniel', 7, 13, 'H1247', 'בר', 1, 'duplicate', 9,
   'WLC Dan.7.13 word 9 is כְּ/בַר (H1247), already positioned in aramaic_occurrences. The legacy row is the bare form of the same token.'),
  ('Ezra', 4, 8, 'H446', 'אלה', 1, 'absent', null,
   'WLC Ezra 4:8 has no such word. wlc_id w7 points at אִגְּרָה, a different word; the legacy tokenisation is unrelated to the stored one.');

-- The unpositioned Aramaic copies. The bare-form equality is what pins the row
-- to the group; `aramaic_occurrences.strongs_number` is stored directly, but a
-- future row with the same Strong's number and a different form must not be
-- swept in.
drop table if exists _reconcile_final_aramaic_sources;
create temporary table _reconcile_final_aramaic_sources as
select
  g.group_id,
  g.kind,
  g.target_word_index,
  u.id as source_id,
  u.form as stored_form,
  u.strongs_number,
  pg_temp.hebrew_bare(u.form) as bare,
  u.syntax_role,
  u.semantic_tags,
  u.bhsa_slot,
  u.bhsa_lexeme,
  u.bhsa_lexeme_cons,
  u.bhsa_sp,
  u.bhsa_pdp,
  u.bhsa_frequency,
  coalesce(cardinality(u.bhsa_clause_domains), 0) as n_bhsa_domains,
  coalesce(cardinality(u.bhsa_clause_relations), 0) as n_bhsa_relations,
  coalesce(cardinality(u.bhsa_phrase_functions), 0) as n_bhsa_functions
from _reconcile_final_aramaic_groups g
join aramaic_occurrences u
  on u.book = g.book
 and u.chapter = g.chapter
 and u.verse = g.verse
 and u.word_index is null
 and u.strongs_number = g.source_strongs
 and pg_temp.hebrew_bare(u.form) = g.source_bare;

-- Fail closed before deleting anything. The union check is the load-bearing
-- one: an unpositioned row is not part of the union, so a union that is already
-- complete 1..N cannot lose a word when the row is deleted.
do $$
declare
  problems text;
  duplicates text;
begin
  -- 1. Source counts, with the same "zero means an earlier run did it" rule as
  --    the Hebrew side, narrowed to the verse.
  select string_agg(
           format('group %s (%s %s:%s): %s source row(s), expected %s',
                  g.group_id, g.book, g.chapter, g.verse, coalesce(s.n, 0), g.expected_sources),
           '; ' order by g.group_id)
    into problems
  from _reconcile_final_aramaic_groups g
  left join (
    select group_id, count(*) as n
    from _reconcile_final_aramaic_sources
    group by group_id
  ) s on s.group_id = g.group_id
  where (
          coalesce(s.n, 0) > 0 and s.n <> g.expected_sources
        )
     or (
          coalesce(s.n, 0) = 0
          and exists (
            select 1
            from aramaic_occurrences u
            where u.word_index is null
              and u.book = g.book
              and u.chapter = g.chapter
              and u.verse = g.verse
          )
        );

  if problems is not null then
    raise exception 'unpositioned Aramaic copies are not the expected ones: %', problems
      using hint = 'Nothing has been written. A re-import or manual edit changed the evidence this migration was derived from.';
  end if;

  -- 2. These rows must carry nothing worth preserving. If one has acquired
  --    syntax_role, semantic tags or BHSA enrichment, deleting it would lose
  --    curation; stop and make a human decide where it belongs.
  select string_agg(
           format('group %s source %s (syntax_role=%s, tags=%s, bhsa_slot=%s)',
                  s.group_id, s.source_id, s.syntax_role, s.semantic_tags, s.bhsa_slot),
           '; ' order by s.group_id, s.source_id)
    into problems
  from _reconcile_final_aramaic_sources s
  where s.syntax_role is not null
     or coalesce(cardinality(s.semantic_tags), 0) > 0
     or s.bhsa_slot is not null
     or s.bhsa_lexeme is not null
     or s.bhsa_lexeme_cons is not null
     or s.bhsa_sp is not null
     or s.bhsa_pdp is not null
     or s.bhsa_frequency is not null
     or s.n_bhsa_domains > 0
     or s.n_bhsa_relations > 0
     or s.n_bhsa_functions > 0;

  if problems is not null then
    raise exception 'Aramaic reconciliation would drop annotation: %', problems
      using hint = 'Nothing has been written. These rows were expected to be annotation-free legacy residue; inspect them before retrying.';
  end if;

  -- 3. The union of positioned aramaic_occurrences and positioned
  --    hebrew_occurrences must already be a complete 1..N run of the WLC
  --    count. This is the invariant the DELETE relies on.
  select string_agg(
           format('%s %s:%s: union %s row(s), %s distinct position(s), first %s, last %s (expected 1..%s)',
                  e.book, e.chapter, e.verse, coalesce(u.n, 0), coalesce(u.nd, 0),
                  coalesce(u.lo, 0), coalesce(u.hi, 0), e.word_count),
           '; ' order by e.book, e.chapter, e.verse)
    into problems
  from _reconcile_final_expected e
  left join (
    select book, chapter, verse,
           count(*) as n,
           count(distinct word_index) as nd,
           min(word_index) as lo,
           max(word_index) as hi
    from (
      select book, chapter, verse, word_index
      from aramaic_occurrences
      where word_index is not null
      union
      select book, chapter, verse, word_index
      from hebrew_occurrences
      where word_index is not null
    ) positioned
    group by book, chapter, verse
  ) u on u.book = e.book and u.chapter = e.chapter and u.verse = e.verse
  where e.language = 'aramaic'
    and (
      coalesce(u.n, 0) <> e.word_count
      or coalesce(u.nd, 0) <> e.word_count
      or u.lo <> 1
      or u.hi <> e.word_count
    );

  if problems is not null then
    raise exception 'the Aramaic union is not complete before reconciliation: %', problems
      using hint = 'Nothing has been written. Deleting an unpositioned row is only safe when the union already serves every word.';
  end if;

  -- 4. Prove each classification. A duplicate must have a positioned Aramaic
  --    row at its target; a backfilled word must have a positioned Hebrew row
  --    at its target and no Aramaic row there; an absent word must not occur
  --    in either table in that verse. If a new import supplies it, abort
  --    instead of deleting a row that is now the only copy.
  select string_agg(
           format('group %s (%s %s:%s, %s): %s', g.group_id, g.book, g.chapter, g.verse, g.kind, f.detail),
           '; ' order by g.group_id)
    into duplicates
  from _reconcile_final_aramaic_groups g
  join _reconcile_final_aramaic_sources s on s.group_id = g.group_id
  cross join lateral (
    select
      case g.kind
        when 'duplicate' then
          case
            when exists (
              select 1
              from aramaic_occurrences t
              where t.book = g.book and t.chapter = g.chapter and t.verse = g.verse
                and t.word_index = g.target_word_index
                and pg_temp.hebrew_bare(t.form) <> ''
                and strpos(pg_temp.hebrew_bare(t.form), s.bare) > 0
            ) then null
            else 'no positioned Aramaic twin at word ' || coalesce(g.target_word_index::text, '?')
          end
        when 'backfilled' then
          case
            when exists (
              select 1
              from hebrew_occurrences t
              where t.book = g.book and t.chapter = g.chapter and t.verse = g.verse
                and t.word_index = g.target_word_index
                and pg_temp.hebrew_bare(t.form) = s.bare
            )
            and not exists (
              select 1
              from aramaic_occurrences t
              where t.book = g.book and t.chapter = g.chapter and t.verse = g.verse
                and t.word_index = g.target_word_index
            ) then null
            else 'the backfill at word ' || coalesce(g.target_word_index::text, '?') || ' is missing or already Aramaic'
          end
        else
          case
            when exists (
              select 1
              from aramaic_occurrences t
              where t.book = g.book and t.chapter = g.chapter and t.verse = g.verse
                and t.word_index is not null
                and (
                  pg_temp.hebrew_bare(t.form) = s.bare
                  or right(pg_temp.hebrew_bare(t.form), length(s.bare)) = s.bare
                )
            ) or exists (
              select 1
              from hebrew_occurrences t
              where t.book = g.book and t.chapter = g.chapter and t.verse = g.verse
                and t.word_index is not null
                and (
                  pg_temp.hebrew_bare(t.form) = s.bare
                  or right(pg_temp.hebrew_bare(t.form), length(s.bare)) = s.bare
                )
            ) then 'the word now occurs in the positioned text; reinspect before deleting'
            else null
          end
      end as detail
  ) f
  where f.detail is not null;

  if duplicates is not null then
    raise exception 'Aramaic reconciliation proof failed: %', duplicates
      using hint = 'Nothing has been written. Re-derive the classification from the current rows.';
  end if;
end $$;

-- Delete the copies. The union was proved complete above and a row without a
-- word_index contributes nothing to it, so this cannot shorten a verse.
delete from aramaic_occurrences u
using _reconcile_final_aramaic_sources s
where u.id = s.source_id
  and u.word_index is null;

-- A source that survived is a half-finished cleanup.
do $$
declare
  leftover integer;
  deleted integer;
begin
  select count(*) into leftover
  from _reconcile_final_aramaic_sources s
  join aramaic_occurrences u on u.id = s.source_id;

  if leftover > 0 then
    raise exception 'Aramaic reconciliation left % source rows undeleted', leftover
      using hint = 'Inspect these rows; they carried no annotation and should have been removed.';
  end if;

  select count(*) into deleted from _reconcile_final_aramaic_sources;
  raise notice 'Aramaic reconciliation: % legacy row(s) deleted', deleted;
end $$;

-- FINAL VERIFICATION. Every assertion is fail-closed: the migration either
-- leaves the database in the state described here or it raises and (inside the
-- SQL editor's transaction) leaves nothing changed.
do $$
declare
  problems text;
  unpositioned integer;
  hebrew_unpositioned integer;
  aramaic_unpositioned integer;
begin
  -- 1. Zero unpositioned rows remain in every affected verse, in both tables.
  select string_agg(
           format('%s %s:%s has %s unpositioned row(s)', source, book, chapter, verse, n),
           '; ' order by source, book, chapter, verse)
    into problems
  from (
    select 'hebrew_occurrences' as source, book, chapter, verse, count(*) as n
    from hebrew_occurrences
    where word_index is null
      and (book, chapter, verse) in (
        select book, chapter, verse from _reconcile_final_expected
      )
    group by book, chapter, verse
    union all
    select 'aramaic_occurrences', book, chapter, verse, count(*)
    from aramaic_occurrences
    where word_index is null
      and (book, chapter, verse) in (
        select book, chapter, verse from _reconcile_final_expected
      )
    group by book, chapter, verse
  ) leftovers;

  if problems is not null then
    raise exception 'affected verses still carry unpositioned rows: %', problems;
  end if;

  -- 2. hebrew_occurrences is a contiguous 1..N run of the WLC count in all ten
  --    verses. For the five Aramaic verses this is also the proof that the
  --    Hebrew table alone lost nothing.
  select string_agg(
           format('%s %s:%s: %s row(s), %s distinct position(s), first %s, last %s (expected 1..%s)',
                  e.book, e.chapter, e.verse, coalesce(h.n, 0), coalesce(h.nd, 0),
                  coalesce(h.lo, 0), coalesce(h.hi, 0), e.word_count),
           '; ' order by e.book, e.chapter, e.verse)
    into problems
  from _reconcile_final_expected e
  left join (
    select book, chapter, verse,
           count(*) as n,
           count(distinct word_index) as nd,
           min(word_index) as lo,
           max(word_index) as hi
    from hebrew_occurrences
    where word_index is not null
    group by book, chapter, verse
  ) h on h.book = e.book and h.chapter = e.chapter and h.verse = e.verse
  where coalesce(h.n, 0) <> e.word_count
     or coalesce(h.nd, 0) <> e.word_count
     or h.lo <> 1
     or h.hi <> e.word_count;

  if problems is not null then
    raise exception 'hebrew_occurrences is not a complete 1..N run after reconciliation: %', problems;
  end if;

  -- 3. The Aramaic union is a contiguous 1..N run in the five Aramaic verses,
  --    of the count the served verse must have.
  select string_agg(
           format('%s %s:%s: union %s row(s), %s distinct position(s), first %s, last %s (expected 1..%s)',
                  e.book, e.chapter, e.verse, coalesce(u.n, 0), coalesce(u.nd, 0),
                  coalesce(u.lo, 0), coalesce(u.hi, 0), e.word_count),
           '; ' order by e.book, e.chapter, e.verse)
    into problems
  from _reconcile_final_expected e
  left join (
    select book, chapter, verse,
           count(*) as n,
           count(distinct word_index) as nd,
           min(word_index) as lo,
           max(word_index) as hi
    from (
      select book, chapter, verse, word_index
      from aramaic_occurrences
      where word_index is not null
      union
      select book, chapter, verse, word_index
      from hebrew_occurrences
      where word_index is not null
    ) positioned
    group by book, chapter, verse
  ) u on u.book = e.book and u.chapter = e.chapter and u.verse = e.verse
  where e.language = 'aramaic'
    and (
      coalesce(u.n, 0) <> e.word_count
      or coalesce(u.nd, 0) <> e.word_count
      or u.lo <> 1
      or u.hi <> e.word_count
    );

  if problems is not null then
    raise exception 'the Aramaic union is not a complete 1..N run after reconciliation: %', problems;
  end if;

  -- 4. Every curated field that existed on a source is now on its target.
  --    The sources are a temp snapshot, so this reads the ported state even
  --    though the rows themselves are gone.
  select string_agg(
           format('group %s target %s is missing %s', s.group_id, s.target_id, f.field),
           '; ' order by s.group_id, f.field)
    into problems
  from _reconcile_final_hebrew_sources s
  join hebrew_occurrences t on t.id = s.target_id
  cross join lateral (values
    ('syntax_role', s.syntax_role is not null and t.syntax_role is null),
    ('discourse_function', s.discourse_function is not null and t.discourse_function is null),
    ('context_window', s.context_window is not null and t.context_window is null),
    ('grammatical_analysis', s.grammatical_analysis is not null and t.grammatical_analysis is null),
    ('semantic_tags', coalesce(cardinality(s.semantic_tags), 0) > 0 and coalesce(cardinality(t.semantic_tags), 0) = 0),
    ('manuscript_variants', s.manuscript_variants is not null and t.manuscript_variants is null)
  ) as f(field, missing)
  where f.missing;

  if problems is not null then
    raise exception 'ported Hebrew annotation is not present on its target: %', problems;
  end if;

  -- 4b. Unconditional end-state check. The snapshot above is empty on a second
  --     run, so it cannot prove the annotation survived an earlier execution.
  --     Every group's target is named by its word_index and must carry the two
  --     curated fields that make the row useful. A complete run with an
  --     unannotated word is a regression, not a pass.
  select string_agg(
           format('group %s target word %s is missing %s', g.group_id, g.target_word_index, f.field),
           '; ' order by g.group_id, f.field)
    into problems
  from _reconcile_final_hebrew_groups g
  join hebrew_occurrences t
    on t.book = g.book
   and t.chapter = g.chapter
   and t.verse = g.verse
   and t.word_index = g.target_word_index
  cross join lateral (values
    ('syntax_role', t.syntax_role is null),
    ('grammatical_analysis', t.grammatical_analysis is null)
  ) as f(field, missing)
  where f.missing;

  if problems is not null then
    raise exception 'Hebrew targets are missing the annotation they should carry: %', problems
      using hint = 'If the legacy rows were removed by hand before this migration ran, restore them or re-apply the curation; a complete verse with an unannotated word is not the end state this migration promises.';
  end if;

  -- 5. Report the global state. This migration removes the last unpositioned
  --    rows in these tables, so the notice should say zero; if another verse
  --    has acquired one since the audit, it is named rather than hidden.
  select count(*) into hebrew_unpositioned from hebrew_occurrences where word_index is null;
  select count(*) into aramaic_unpositioned from aramaic_occurrences where word_index is null;
  unpositioned := hebrew_unpositioned + aramaic_unpositioned;

  raise notice 'occurrence reconciliation complete: % hebrew row(s) and % aramaic row(s) still unpositioned in total',
    hebrew_unpositioned, aramaic_unpositioned;
  if unpositioned > 0 then
    raise notice 'remaining unpositioned rows: %', (
      select string_agg(format('%s %s:%s (%s)', source, book, chapter, verse, n), '; ' order by source, book, chapter, verse)
      from (
        select 'hebrew' as source, book, chapter, verse, count(*) as n
        from hebrew_occurrences where word_index is null group by book, chapter, verse
        union all
        select 'aramaic', book, chapter, verse, count(*)
        from aramaic_occurrences where word_index is null group by book, chapter, verse
      ) r
    );
  end if;
end $$;

-- The audit view is now empty. Keep it as the surface for any future
-- unpositioned row, and say plainly that the five groups the previous comment
-- described were resolved here. The view is not recreated: its column list is
-- part of an applied migration and replacing it could drop a column a reader
-- selected.
do $$
begin
  if to_regclass('public.hebrew_unpositioned_occurrences') is not null then
    execute $c$
      comment on view public.hebrew_unpositioned_occurrences is
        'Legacy phase-1 rows with no word position. Empty after 20261025140000, which reconciled the last ten (Genesis 6:18, Genesis 18:11, Isaiah 6:3, Isaiah 55:7, Leviticus 16:21) by proving each unpositioned row and its positioned twin are the same hebrew_words row, porting the curation and deleting the copy. Reads of hebrew_occurrences must still filter word_index IS NOT NULL so a future legacy row never renders as an extra word. The Aramaic legacy rows (Daniel 2:4, 2:37, 3:25, 7:13; Ezra 4:8) were annotation-free residue and were deleted; aramaic_occurrences remains a partial derivative, and the served verse remains the union with hebrew_occurrences.'
    $c$;
  end if;
end $$;

-- Reconcile the remaining unpositioned Hebrew occurrences by pointed form.
--
-- WHY THIS IS A NEW MIGRATION, NOT AN EDIT
--
-- 20261021140000_reconcile_unpositioned_hebrew_occurrences.sql matched a
-- source row to a positioned twin by Strong's number FIRST and only used the
-- form to break a tie. That is backwards. For three of the groups it left
-- behind, the curated Strong's number is simply wrong, so the correct token
-- was never in the candidate set and the form test never ran:
--
--   Genesis 1:1   curated {H3068, אֱלֹהִים}; there is no YHWH in the verse.
--                 The word is אֱלֹהִים at token 3 (H430), and a second
--                 curated entry already labels that token H430.
--   Genesis 2:15  curated {H8104, לְעָבְדָהּ}; the form is עבד (H5647) at
--                 token 9. The verse's H8104 token is לְשָׁמְרָהּ.
--   Genesis 22:12 curated {H3372, יְרֵא}; the token is the adjective H3373
--                 at 15, not the verb H3372.
--
-- The predecessor is already committed. It may or may not have been applied
-- to the hosted database: the repository carries no applied-migration record,
-- the CLI cache has no history, and this work is offline-only, so there is no
-- way to confirm. Editing a migration that may have run is worse than adding
-- one, so this migration is new and numbered after it. It is also safe if the
-- predecessor has already run: it only touches rows that are still
-- unpositioned, and a second execution is a no-op.
--
-- THE RULE: FORM FIRST, VOWEL SENSITIVE
--
-- A source resolves only when exactly one positioned row in the evidence
-- verse has the SAME POINTED FORM. Cantillation, meteg and the WLC morpheme
-- slash are ignored; vowel points, dagesh and the shin/sin dot are not. The
-- only tolerated difference is attached prefix material, because the curated
-- form sometimes omits a conjunction or preposition that WLC spells as a
-- separate morpheme (רוּחַ vs וְ/רוּחַ).
--
-- Vowel sensitivity is not pedantry. Stripping points collapses מָלַךְ
-- (malak, H4427) and מֶלֶךְ (melek, H4428) to מלך and produces a false unique
-- match for Psalm 47:8 at token 2 - and that token is melek. Psalm 47:8 is
-- the English numbering: the Hebrew verse 47:8 has melek, and מָלַךְ is in
-- Hebrew 47:9. A blanket "+1 for Psalms" is equally wrong: Psalm 51:7 in this
-- data set is the Hebrew verse that holds חֵטְא (English 51:5), so it must
-- not be shifted. The offset is therefore explicit per row below, not applied
-- by book.
--
-- WHAT THIS MIGRATION RESOLVES
--
-- Six of the eleven groups the predecessor left ambiguous resolve here:
--
--   Genesis 1:1   H3068 pair -> token 3  (אֱלֹהִים, H430)   strongs is wrong
--   Genesis 2:15  H8104 pair -> token 9  (לְעָבְדָהּ, H5647) strongs is wrong
--   Genesis 22:12 H3372 pair -> token 15 (יְרֵא, H3373)      strongs is wrong
--   Psalms 36:8   H5158     -> 36:9 #4  (וְנַחַל, H5158)     +1 versification
--   Psalms 47:8   H4427     -> 47:9 #1  (מָלַךְ, H4427)      +1 versification
--   Psalms 51:7   H2403     -> 51:7 #4  (וּבְחֵטְא, H2399)   strongs is wrong
--
-- Nine rows, because the three Genesis groups were imported twice and the
-- three Psalms groups once: 3 * 2 + 3 = 9. The remaining ten rows (five
-- groups: Genesis 6:18, Genesis 18:11, Isaiah 6:3, Isaiah 55:7, Leviticus
-- 16:21) have no vowel-identical candidate and stay unpositioned. They are
-- not deleted, and the view at the bottom says why each one is still here.
--
-- THE FOUR GROUPS THE PREDECESSOR PORTS ANYWAY
--
-- Under its consonantal rule the predecessor also ports Genesis 4:1,
-- Isaiah 40:31, Isaiah 53:5 and Psalm 1:1. The pointed forms do not match:
-- וַיֵּדַע vs יָדַע (different conjugation), קֹוֵי vs קוֹיֵ (holam haser vs
-- male), עֲוֹנֹת vs עֲוֺנֹת (holam male vs haser), and בַּדֶּרֶךְ vs
-- וּבְדֶרֶךְ (the verse has no article, so no dagesh in ד). This migration
-- does NOT reverse those ports. The source rows are gone once the predecessor
-- has run, so "un-porting" would mean reconstructing rows and guessing which
-- fields the twin already owned; that is more destructive than leaving a
-- defensible same-lexeme annotation in place. They are recorded here as a
-- review item, not silently blessed.
--
-- WHAT IS NOT PORTED
--
-- `position` is deliberately not ported. The curated position is a curator
-- guess that disagrees with the pointed form in 11 of the 41 groups: Genesis
-- 2:15 says 6 but the word is token 9; Genesis 22:12 says 6 but it is 15;
-- Genesis 1:26 says 7 but it is 4. It is evidence, not authority. The
-- predecessor already discarded it for its 55 rows; this migration does the
-- same for consistency, and the per-group verification below is what makes
-- the word_index safe. The view still exposes `position` for rows that remain
-- unpositioned, so the value is not silently lost for those ten rows.
--
-- THE DUPLICATED PAIRS ARE NOT IDENTICAL
--
-- The earlier audit described the duplicated rows as carrying identical
-- annotation. They do not: 33 of the 74 rows carry grammatical_analysis and
-- the other 41 do not. The pairs are two imports of the same entry through
-- different versions of import_hebrew_occurrences - the version in
-- 20250104000000 writes syntax_role/context_window, the version that replaced
-- it in 20250105000000 also writes position/grammatical_analysis. So one copy
-- per pair is the richer row and the other is the older row; the eight Psalms
-- singletons are all old rows. That is not a coalesce conflict (NULL is not a
-- competing value), but it does mean the "identical" claim was wrong. Both
-- this migration and the predecessor pick the richer copy explicitly
-- (ORDER BY ... (grammatical_analysis IS NOT NULL) DESC) and every conflict
-- check below uses count(DISTINCT ...), which ignores NULLs, so a NULL copy
-- cannot shadow a populated one and two populated copies with different
-- values still abort.
--
-- FAILURE MODE
--
-- Every mapping is hard-coded with the WLC token that proves it. Before any
-- write, the migration checks that each expected source exists (or, on a
-- re-run, that no unpositioned row for that reference remains), that each
-- target is exactly one row at that word_index, that its Strong's number is
-- the expected one, and that its pointed form matches the curated form under
-- the prefix tolerance. Conflicting sources, a twin with a different non-null
-- annotation, or any BHSA enrichment on a source abort before a write.
-- Annotation is ported with coalesce; a source is deleted only after every
-- non-null field is verifiably present on the twin.

-- Strip cantillation, meteg and punctuation, and the WLC morpheme slash, while
-- KEEPING vowel points, dagesh and the shin/sin dot. Equality of the result is
-- what makes a match vowel-sensitive:
--   הַ/דָּבָר֙  ->  הַדָּבָר
--   הַדָּבָר    ->  הַדָּבָר   (equal)
--   מֶלֶךְ      ->  מֶלֶךְ    (not equal to מָלַךְ)
create or replace function pg_temp.hebrew_strip_marks(value text)
returns text
language sql
immutable
as $fn$
  select replace(translate(coalesce(value, ''), U&'\0591\0592\0593\0594\0595\0596\0597\0598\0599\059A\059B\059C\059D\059E\059F\05A0\05A1\05A2\05A3\05A4\05A5\05A6\05A7\05A8\05A9\05AA\05AB\05AC\05AD\05AE\05AF\05BD\05C0\05C3\05C6\05F3\05F4/', ''), '/', '')
$fn$;

-- True when the candidate has the same pointed form as the curated form, or
-- carries up to four extra code points of prefix material in front of it.
-- Four is the bound for two proclitics plus their points (וּבְ = 4), which is
-- the most this data set needs (Psalms 51:7, וּ/בְ/חֵטְא). The resolver that
-- produced the mappings below was stricter than this - it compared full
-- pointed tokens and enumerated the prefix - so this function is an assertion
-- about a mapping, not the matching rule itself.
create or replace function pg_temp.hebrew_form_matches(curated text, candidate text)
returns boolean
language sql
immutable
as $fn$
  select
    c <> ''
    and (
      c = s
      or (
        length(c) > length(s)
        and length(c) - length(s) <= 4
        and right(c, length(s)) = s
      )
    )
  from (
    select pg_temp.hebrew_strip_marks(curated) as s,
           pg_temp.hebrew_strip_marks(candidate) as c
  ) forms
$fn$;

-- Target selection is by (book, chapter, verse, word_index). Without the
-- unique index a second row could occupy the target position and the
-- migration would have to choose. Refuse instead.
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
      using hint = 'Apply 20261021120000_hebrew_occurrence_keys.sql first. The target word_index must be unique.';
  end if;
end $$;

drop table if exists _reconcile_form_groups;
create temporary table _reconcile_form_groups (
  group_id serial primary key,
  source_book text not null,
  source_chapter integer not null,
  source_verse integer not null,
  source_strongs text not null,
  source_form text not null,
  expected_sources integer not null,
  target_book text not null,
  target_chapter integer not null,
  target_verse integer not null,
  target_word_index integer not null,
  target_strongs text not null,
  evidence text not null
);

insert into _reconcile_form_groups (
  source_book, source_chapter, source_verse, source_strongs, source_form,
  expected_sources, target_book, target_chapter, target_verse,
  target_word_index, target_strongs, evidence
) values
  ('Genesis', 1, 1, 'H3068', 'אֱלֹהִים', 2,
   'Genesis', 1, 1, 3, 'H430',
   'WLC Gen.1.1 token 3 = אֱלֹהִים, lemma H430. The verse has no YHWH token; the curated H3068 label is wrong and duplicates the H430 entry, whose annotation is identical, so the twin will already carry it if the predecessor ported that entry first.'),
  ('Genesis', 2, 15, 'H8104', 'לְעָבְדָהּ', 2,
   'Genesis', 2, 15, 9, 'H5647',
   'WLC Gen.2.15 token 9 = לְעָבְדָהּ, lemma H5647 (עבד). H8104 is token 10, לְשָׁמְרָהּ.'),
  ('Genesis', 22, 12, 'H3372', 'יְרֵא', 2,
   'Genesis', 22, 12, 15, 'H3373',
   'WLC Gen.22.12 token 15 = יְרֵא, lemma H3373 (adjective). H3372 is the verb; same consonants, different word class.'),
  ('Psalms', 36, 8, 'H5158', 'נַחַל', 1,
   'Psalms', 36, 9, 4, 'H5158',
   'English 36:8 = Hebrew 36:9. WLC Ps.36.9 token 4 = וְנַחַל, lemma H5158. Hebrew 36:8 contains no נחל.'),
  ('Psalms', 47, 8, 'H4427', 'מָלַךְ', 1,
   'Psalms', 47, 9, 1, 'H4427',
   'English 47:8 = Hebrew 47:9. WLC Ps.47.9 token 1 = מָלַךְ, lemma H4427, HVqp3ms. The מֶלֶךְ at Ps.47.8 token 2 is H4428 and must not match.'),
  ('Psalms', 51, 7, 'H2403', 'חֵטְא', 1,
   'Psalms', 51, 7, 4, 'H2399',
   'Hebrew 51:7 (English 51:5), so no offset here. WLC Ps.51.7 token 4 = וּבְחֵטְא, lemma H2399. Curated H2403 is wrong for this token.');

drop table if exists _reconcile_form_targets;
create temporary table _reconcile_form_targets as
select
  g.group_id,
  t.id as target_id,
  t.form as target_form,
  hw.strongs_number as target_strongs_actual,
  pg_temp.hebrew_strip_marks(t.form) as target_form_stripped,
  t.syntax_role,
  t.discourse_function,
  t.context_window,
  t.grammatical_analysis,
  t.semantic_tags,
  t.manuscript_variants
from _reconcile_form_groups g
join hebrew_occurrences t
  on t.word_index = g.target_word_index
 and t.book = g.target_book
 and t.chapter = g.target_chapter
 and t.verse = g.target_verse
left join hebrew_words hw on hw.id = t.hebrew_word_id;

drop table if exists _reconcile_form_sources;
create temporary table _reconcile_form_sources as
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
from _reconcile_form_groups g
join _reconcile_form_targets t on t.group_id = g.group_id
join hebrew_occurrences u
  on u.word_index is null
 and u.book = g.source_book
 and u.chapter = g.source_chapter
 and u.verse = g.source_verse
 and u.form = g.source_form
join hebrew_words hw
  on hw.id = u.hebrew_word_id
 and hw.strongs_number = g.source_strongs;

-- Fail closed before writing anything.
do $$
declare
  problems text;
  conflicts text;
begin
  -- Every group must have exactly one target row.
  select string_agg(format('group %s: %s target rows', g.group_id, coalesce(t.n, 0)), '; ' order by g.group_id)
    into problems
  from _reconcile_form_groups g
  left join (
    select group_id, count(*) as n from _reconcile_form_targets group by group_id
  ) t on t.group_id = g.group_id
  where coalesce(t.n, 0) <> 1;

  if problems is not null then
    raise exception 'form reconciliation has no unique target: %', problems
      using hint = 'Nothing has been written. Re-derive the target word_index before re-running.';
  end if;

  -- The target's Strong's number and pointed form must be the expected ones.
  select string_agg(
           format('group %s (%s %s:%s): expected %s, target is %s / %s',
                  g.group_id, g.source_book, g.source_chapter, g.target_verse,
                  g.target_strongs, t.target_strongs_actual, t.target_form_stripped),
           '; ' order by g.group_id)
    into problems
  from _reconcile_form_groups g
  join _reconcile_form_targets t on t.group_id = g.group_id
  where t.target_strongs_actual is distinct from g.target_strongs
     or not pg_temp.hebrew_form_matches(g.source_form, t.target_form);

  if problems is not null then
    raise exception 'form reconciliation target does not match the evidence: %', problems
      using hint = 'Nothing has been written. A target moved or was re-pointed since this mapping was derived.';
  end if;

  -- Each group either still has its expected source rows, or no source row
  -- for that reference remains (an earlier run ported and deleted them).
  select string_agg(format('group %s: %s source rows (expected %s)', g.group_id, coalesce(s.n, 0), g.expected_sources), '; ' order by g.group_id)
    into problems
  from _reconcile_form_groups g
  left join (
    select group_id, count(*) as n from _reconcile_form_sources group by group_id
  ) s on s.group_id = g.group_id
  where coalesce(s.n, 0) <> g.expected_sources
    and not (
      coalesce(s.n, 0) = 0
      and not exists (
        select 1 from hebrew_occurrences u
        where u.word_index is null
          and u.book = g.source_book
          and u.chapter = g.source_chapter
          and u.verse = g.source_verse
          and u.form = g.source_form
      )
    );

  if problems is not null then
    raise exception 'form reconciliation source rows are missing or surprising: %', problems
      using hint = 'Nothing has been written. A partially deleted group or a re-imported duplicate both land here.';
  end if;

  -- BHSA enrichment is not part of the port list. Refuse rather than delete
  -- a row whose bhsa_* columns would be lost.
  select string_agg(format('group %s source %s', s.group_id, s.source_id), '; ' order by s.group_id, s.source_id)
    into problems
  from _reconcile_form_sources s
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
    raise exception 'form reconciliation would drop BHSA enrichment: %', problems
      using hint = 'Nothing has been written. Port the BHSA columns first or resolve these rows by hand.';
  end if;

  -- Two source rows for the same target must not disagree. count(DISTINCT)
  -- ignores NULLs, so the older copy of a duplicated pair (no
  -- grammatical_analysis) cannot masquerade as a conflict.
  select string_agg(format('group %s field %s has %s distinct values', s.group_id, f.field, f.n), '; ' order by s.group_id, f.field)
    into conflicts
  from (
    select group_id, 'syntax_role' as field, count(distinct syntax_role) as n from _reconcile_form_sources group by group_id having count(distinct syntax_role) > 1
    union all
    select group_id, 'discourse_function', count(distinct discourse_function) from _reconcile_form_sources group by group_id having count(distinct discourse_function) > 1
    union all
    select group_id, 'grammatical_analysis', count(distinct grammatical_analysis) from _reconcile_form_sources group by group_id having count(distinct grammatical_analysis) > 1
    union all
    select group_id, 'semantic_tags', count(distinct semantic_tags) from _reconcile_form_sources group by group_id having count(distinct semantic_tags) > 1
    union all
    select group_id, 'manuscript_variants', count(distinct manuscript_variants) from _reconcile_form_sources group by group_id having count(distinct manuscript_variants) > 1
  ) f
  join _reconcile_form_sources s on s.group_id = f.group_id;

  if conflicts is not null then
    raise exception 'source rows disagree about the annotation they carry: %', conflicts
      using hint = 'Nothing has been written. Resolve the conflicting source rows by hand.';
  end if;

  -- A twin that already carries a non-null judgement must not be overwritten.
  select string_agg(format('group %s field %s', s.group_id, f.field), '; ' order by s.group_id, f.field)
    into conflicts
  from _reconcile_form_sources s
  join _reconcile_form_targets t on t.group_id = s.group_id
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
      using hint = 'Nothing has been written. coalesce cannot merge two non-null values without choosing one.';
  end if;
end $$;

-- Port. coalesce (never overwrite) for every curated field. context_window is
-- included for completeness; the twin usually already has the importer's
-- window, which wins by design. The DISTINCT ON keeps the richest copy of a
-- duplicated pair: the newer import is the one with grammatical_analysis.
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
  from _reconcile_form_sources s
  order by s.group_id,
           (s.syntax_role is not null) desc,
           (s.discourse_function is not null) desc,
           (s.grammatical_analysis is not null) desc,
           (s.context_window is not null) desc,
           s.source_id
) src
where t.id = src.target_id;

-- Delete only sources whose annotation is now present on the twin. Every
-- non-null source field must have a non-null counterpart; the conflict checks
-- above guarantee that the values agree whenever both sides were non-null.
delete from hebrew_occurrences u
using _reconcile_form_sources s, hebrew_occurrences t
where u.id = s.source_id
  and t.id = s.target_id
  and u.word_index is null
  and (u.syntax_role is null or t.syntax_role is not null)
  and (u.discourse_function is null or t.discourse_function is not null)
  and (u.context_window is null or t.context_window is not null)
  and (u.grammatical_analysis is null or t.grammatical_analysis is not null)
  and (u.semantic_tags is null or t.semantic_tags is not null)
  and (u.manuscript_variants is null or t.manuscript_variants is not null);

-- Nothing that was resolved may remain. A partial delete is a hard error.
do $$
declare
  leftover integer;
  ported integer;
  already integer;
  remaining_refs text;
begin
  select count(*) into leftover
  from _reconcile_form_sources s
  join hebrew_occurrences u on u.id = s.source_id;

  if leftover > 0 then
    raise exception 'reconciliation left % resolved source rows undeleted', leftover
      using hint = 'The annotation was ported; inspect hebrew_unpositioned_occurrences and delete manually once the cause is understood.';
  end if;

  select count(*) into ported from _reconcile_form_sources;
  select count(*) into already
  from _reconcile_form_groups g
  where not exists (select 1 from _reconcile_form_sources s where s.group_id = g.group_id);

  select string_agg(format('%s %s:%s (%s)', book, chapter, verse, form), ', ' order by book, chapter, verse, form)
    into remaining_refs
  from (
    select distinct u.book, u.chapter, u.verse, u.form
    from hebrew_occurrences u
    where u.word_index is null
  ) r;

  raise notice 'form reconciliation: % rows ported and deleted, % groups had no source left, % rows still unpositioned',
    ported, already, (select count(*) from hebrew_occurrences where word_index is null);
  if remaining_refs is not null then
    raise notice 'still unpositioned (annotation preserved, excluded from reads): %', remaining_refs;
  end if;
end $$;

-- Auditing surface for the rows this migration refused to guess about.
-- The appended columns make the row self-explanatory: strongs_number is what a
-- reviewer needs to see the mismatch, hebrew_word_lemma gives the lexeme
-- without a join, and reconciliation_note records the precise reason the
-- pointed form did not match.
--
-- `position` is the CURATED position from data/phase1/hebrew-occurrences.json
-- (recoverable from fb02517). It is not a WLC token index and must not be used
-- as one: it disagrees with the pointed form in 11 of the 41 curated groups.
--
-- CAVEAT ON THE PRE-EXISTING COLUMNS: for the 41 old-import rows (the eight
-- Psalms rows plus one copy of each duplicated pair), grammatical_analysis and
-- position are NULL because the RPC that inserted them predates those
-- columns. For the ten rows that remain after this migration, that is the
-- whole row, so "the annotation is visible here" means syntax_role,
-- context_window, and - where the row was imported after 20250105000000 -
-- grammatical_analysis. Nothing that was ever stored is hidden by this view.
create or replace view hebrew_unpositioned_occurrences as
select
  ho.id,
  ho.hebrew_word_id,
  ho.passage,
  ho.book,
  ho.chapter,
  ho.verse,
  ho.form,
  ho.syntax_role,
  ho.discourse_function,
  ho.context_window,
  ho.grammatical_analysis,
  ho.semantic_tags,
  ho.manuscript_variants,
  ho.position,
  ho.created_at,
  hw.strongs_number,
  hw.lemma as hebrew_word_lemma,
  case
    when ho.book = 'Genesis' and ho.chapter = 6 and ho.verse = 18
      then 'curated תָּבוֹא is not in the verse; the H935 token is וּבָאתָ (2ms perfect with waw), a different inflection'
    when ho.book = 'Genesis' and ho.chapter = 18 and ho.verse = 11
      then 'curated זָקֵן is singular; the verse has זְקֵנִים (plural predicate adjective)'
    when ho.book = 'Isaiah' and ho.chapter = 6 and ho.verse = 3
      then 'three identically pointed H6918 tokens at word_index 6, 7 and 8; no unique candidate'
    when ho.book = 'Isaiah' and ho.chapter = 55 and ho.verse = 7
      then 'curated יָשׁוּב (yiqtol) vs the verse וְיָשֹׁב (weqatal); same consonants, different vocalisation'
    when ho.book = 'Leviticus' and ho.chapter = 16 and ho.verse = 21
      then 'curated עֲוֹנֹתָם (holam male + 3mp suffix) vs the verse עֲוֺנֹת (holam haser, construct)'
    else 'unresolved by the pointed-form rule; see migration 20261021150000'
  end as reconciliation_note
from hebrew_occurrences ho
left join hebrew_words hw on hw.id = ho.hebrew_word_id
where ho.word_index is null;

comment on view hebrew_unpositioned_occurrences is
  'Legacy rows from the phase-1 import RPC that have no word position. Their annotation is curated and must be preserved; reads of hebrew_occurrences must filter word_index IS NOT NULL so these never render as extra words. Their syntax_role, grammatical_analysis and context_window are invisible to every UI read path by design; this view is the only audit surface. After 20261021150000 the ten remaining rows are the five genuinely ambiguous groups, each with a reconciliation_note. The four groups ported by 20261021140000 under its looser consonantal rule (Genesis 4:1, Isaiah 40:31, Isaiah 53:5, Psalm 1:1) are not represented here because their source rows were deleted; they are a separate review item.';

comment on column hebrew_unpositioned_occurrences.position is
  'Curated position from data/phase1/hebrew-occurrences.json. Not a WLC token index; it disagrees with the pointed form in 11 of 41 curated groups (Genesis 2:15 says 6, the word is token 9). Do not use it to resolve a row.';

-- Residual reader, recorded rather than silently left. get_authorial_fingerprints
-- counts hebrew_occurrences without a word_index filter, so the ten legacy rows
-- still inflate tokenCount/uniqueLemmas/hapaxCount for Genesis, Isaiah and
-- Leviticus. It does not expose the curated annotation, so it is not part of
-- the dead-curation problem, but it is a fidelity gap. Replacing that 400-line
-- function is out of scope for this migration; the comment makes the overcount
-- discoverable instead of silent.
comment on function get_authorial_fingerprints(text[]) is
  'Authorial style metrics. KNOWN GAP: the hebrew_base CTE counts hebrew_occurrences rows with word_index IS NULL, so the ten legacy unpositioned rows still inflate tokenCount, uniqueLemmas and hapaxCount for their books. Filter ho.word_index IS NOT NULL in a follow-up.';

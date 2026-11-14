-- Reconcile the two lexicon workstreams' accounts of the corpus.
--
-- 1. Gesenius alignment. The import shipped with a second rule: when no exact
--    headword match existed, attach the entry if the lemma's unpointed skeleton
--    matched exactly one Gesenius headword. The 2026-11-14 audit of the 1,365
--    numbers that rule produced shows it is not a Strong's alignment. It
--    attached:
--      H5083 נָדָן "gift"        -> Gesenius נָדַן "sheath"
--      H3070 יִרְאֶה (Jireh)     -> Gesenius יִרְאָה "fear"
--      H7461 רַעַד "trembling" (n) -> Gesenius רָעַד "to tremble" (v)
--      H3928 לִמֻּד "taught"      -> Gesenius לָמַד "to chastise"
--    and reused one entry across up to seven numbers Strong's distinguishes
--    (בֹּר under H1247/1248/1249/1250/1251/1252/1253). Uniqueness among
--    Gesenius headwords does not imply uniqueness among Strong's numbers, so
--    the rule is withdrawn and the source record must stop claiming it.
--
-- 2. Aramaic census. `lexicon_aramaic_summary` counted every hebrew_occurrences
--    row, including the 5,951 with no lexicon link, while every other analysis
--    function reads `lexicon_word_verses` (built from the linked-only
--    `lexicon_corpus_tokens`). That made the page state 4,828 Aramaic tokens
--    beside figures computed over 4,731. The summary now uses the same census
--    as the panels and reports the unlinked A-coded tokens separately, so no
--    surface presents two denominators as one.

update public.lexicon_sources
set
  alignment_note = 'Matched only when the folded Gesenius headword equals the folded stored lemma (Unicode NFKC plus Hebrew presentation-form folding). Consonantal-only and ambiguous matches are not attached.',
  notes = 'Headword-keyed, not Strong''s-keyed. An entry is attached only when the Gesenius headword equals this number''s stored lemma after Unicode NFKC and Hebrew presentation-form folding. A consonantal-only match is not attached: a unique Gesenius headword is not a unique Strong''s word, and the 2026-11-14 audit found it attaching a different lexeme (H5083 "gift" to נָדַן "sheath"; H3070 Jireh to יִרְאָה "fear") and reusing one entry across up to seven numbers Strong''s distinguishes. Only numbers stored in hebrew_words are matched; A-prefixed aramaic_words rows are never matched, though Gesenius''s own Chaldee entries can match the Aramaic lexemes that live in hebrew_words under H-numbers. The digitisation carries OCR artefacts (for example "fich" where the German reads "sich"); they are reproduced, not corrected.',
  updated_at = now()
where id = 'gesenius';

comment on function public.lexicon_aramaic_summary() is
  'Aramaic census over the same linked-token view as the analysis panels: Aramaic tokens and verses from lexicon_corpus_tokens, plus the count of A-coded tokens that are unlinked and therefore excluded. Never read aramaic_occurrence_union as a language census: it is a positional union that includes backfilled H-coded rows and omits Genesis 31:47.';

create or replace function public.lexicon_aramaic_summary()
returns jsonb
language sql
stable
set search_path to 'public'
as $function$
  with t as (
    select book, chapter, verse, language
    from public.lexicon_corpus_tokens
    where language in ('hebrew', 'aramaic')
  ),
  v as (
    select book, chapter, verse,
      count(*) filter (where language = 'aramaic') as a,
      count(*) filter (where language = 'hebrew') as h
    from t group by book, chapter, verse
  ),
  unlinked as (
    select count(*)::int as n
    from public.hebrew_occurrences
    where hebrew_word_id is null
      and upper(left(btrim(coalesce(morphological_code, '')), 1)) = 'A'
  )
  select jsonb_build_object(
    'hebrewTokens', (select count(*)::int from t where language = 'hebrew'),
    'aramaicTokens', (select count(*)::int from t where language = 'aramaic'),
    'aramaicVerses', (select count(*)::int from v where a > 0),
    'mixedVerses', (select count(*)::int from v where a > 0 and h > 0),
    'corpusVerses', (select count(*)::int from v),
    'unlinkedAramaicTokens', (select n from unlinked)
  );
$function$;

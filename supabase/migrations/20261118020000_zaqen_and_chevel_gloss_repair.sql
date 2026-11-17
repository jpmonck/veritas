-- The second entry of the class the 2026-11-18 H7462 repair belongs to, found
-- by `scripts/audit-lexicon-gloss-support.ts` (not by the Beth-eked sweep):
-- a `hebrew_words` row serving another number's head gloss.
--
-- H2204 (זָקֵן, "to be old, grow old") carried H2206's head — "beard, chin,
-- old age" — and H2206's part of speech, noun. All 27 of its occurrences in
-- `lexicon_corpus_tokens` are verbs (morphologies `HVqp3ms`, `HVhi3ms`,
-- `HC/Vqw3ms`, …; forms זָקֵן / וַיִּזְקַן), and the entry's own reference works
-- gloss it "be or become old" (BDB), "be old" (TBESH), "to be old" (Strong's).
-- H2204 was created 2025-11-03, four days before the H1044→H7462 overwrite, so
-- this is not that window; it is the older face of the same class.
--
-- Four cached rows had already copied the bad head into reader-visible prose,
-- each as a word study whose definition was exactly "beard, chin, old age":
--
--   1 Chronicles 23:1  "David was old and full of days"
--   1 Kings 1:15       "David was very old"
--   1 Samuel 12:2      "I am old and gray"
--   Ruth 1:12          "I am too old to have a husband"
--
-- In all four the surrounding fields are right — `significance`,
-- `contextualMeaning` and `semanticDomains` speak of age, honour and decline,
-- never of a beard — so only `definition` is replaced, with the sense the
-- verses actually use. Nothing else on those rows moves, and no
-- `needsRegeneration` flag is set: the English was not generated from a
-- defective source, one copied gloss field was.
--
-- H2256 (חֶבֶל, "cord, rope, territory") led with "Mahalab", a place name.
-- Its 62 occurrences are all common nouns (`HNcmsa`, `HR/Ncbsc`, `HC/Ncbpa`,
-- …) and its own reference works lead "cord, territory, band" (BDB). The name
-- is a homograph of the same number (`H2256M = a name of H0303 Ahlab`), listed
-- in the entry's own `Variants:` line; it does not belong in the head. No
-- cached row had copied it, so this is a lexicon-only correction. The body of
-- the entry, which still records the name and every homograph sense, is
-- untouched.
--
-- Idempotent: each statement is guarded on the damaged value.

update public.hebrew_words
set definition = 'to be old, grow old',
    part_of_speech = 'verb',
    updated_at = now()
where strongs_number = 'H2204'
  and (definition like 'beard, chin%' or part_of_speech <> 'verb');

update public.hebrew_words
set definition = regexp_replace(definition, '^Mahalab;[^\n]*', 'cord, territory, band'),
    updated_at = now()
where strongs_number = 'H2256'
  and definition like 'Mahalab;%';

update public.cached_translations ct
set word_studies = (
      select jsonb_agg(
        case
          when element ->> 'definition' = 'beard, chin, old age'
            then jsonb_set(element, '{definition}', '"old, aged; to be old, grow old"'::jsonb)
          else element
        end
        order by ordinality
      )
      from jsonb_array_elements(ct.word_studies) with ordinality as t(element, ordinality)
    ),
    updated_at = now()
where ct.id in (
    '2c2489b9-33d0-4b09-9b71-0c9b85d4c81c',  -- 1 Chronicles 23:1
    '18e597c5-7d4d-4ec5-a3b3-61863bcd3b1f',  -- 1 Kings 1:15
    '7907dbca-4675-4266-bd2c-773f62bd3bdd',  -- 1 Samuel 12:2
    'fe5ebee5-28d6-4401-a961-59eb892c0532'   -- Ruth 1:12
  )
  and jsonb_typeof(ct.word_studies) = 'array'
  and ct.word_studies::text like '%beard, chin, old age%';

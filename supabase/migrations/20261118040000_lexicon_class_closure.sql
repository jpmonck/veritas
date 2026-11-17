-- Close the lexicon-entry inconsistency class opened by the 2025-11-07
-- overwrite of H7462.
--
-- `scripts/audit-lexicon-structural.ts` judges every entry twice: do the written
-- forms cited under its number cover its lemma, and is its lemma one of the
-- reference headwords for that number? The intersection for 2026-11-18 is three
-- entries, plus 33 `aramaic_words` rows that no Aramaic occurrence cites.
--
-- Every statement is idempotent and guarded by the old value, so replaying this
-- file after a repair writes nothing.

-- ---------------------------------------------------------------------------
-- 1. H5868: the row was assembled from two entries. Its `phonetic` was already
--    `ah-yawm'` (עֲיָם), but its lemma, transliteration and definition came from
--    a neighbouring word (עוֹנָה, "iniquities; heat"). The number's only
--    occurrence is Isaiah 11:15 בַּ/עְיָ֣ם, and Strong's/BDB both head the number
--    with עֲיָם ("dubious; possibly glow"; Strong's usage "mighty").
-- ---------------------------------------------------------------------------
update public.hebrew_words
set lemma = 'עֲיָם',
    transliteration = 'a.yam',
    definition = E'glow, strength\n\nprobable meaning "glow" (BDB) or "strength" (Strong''s); of doubtful origin and authenticity. Construct עֲיָם at Isaiah 11:15 (בָּעְיָם רוּחוֹ), where many read בְּעֹצֶם ("with might").',
    part_of_speech = 'noun',
    updated_at = now()
where strongs_number = 'H5868'
  and lemma = 'עוֹנָה';

-- ---------------------------------------------------------------------------
-- 2. H1113 in `aramaic_words`: the row said בִּזְבָּז "spoil, plunder", a different
--    lexeme that had been numbered onto H1113. All seven Aramaic occurrences
--    (Daniel 5, 7) write בֵּלְשַׁאצַּר, and every reference work heads H1113 with
--    that name. The Hebrew row was already correct. This is the number the
--    reader is told the word is, so the Aramaic row must carry the name.
-- ---------------------------------------------------------------------------
update public.aramaic_words
set lemma = 'בֵּלְשַׁאצַּר',
    transliteration = 'be.le.shats.tsar',
    phonetic = 'beh-leh-shats-tsar',
    definition = E'Belshazzar\n\nBelshazzar = "Bel protect the king"; king of Babylon at the time of its fall (Daniel 5; 7). Aramaic of בֵּלְשַׁאצַּר H1112.',
    part_of_speech = 'noun',
    updated_at = now()
where strongs_number = 'H1113'
  and lemma = 'בִּזְבָּז';

-- ---------------------------------------------------------------------------
-- 3. H783 in `aramaic_words`: the row said אֲתָה "to come" (the true row for that
--    verb is H858). All six Aramaic occurrences (Ezra 4–7) write אַרְתַּחְשַׁשְׂתְּא,
--    and every reference work heads H783 with Artaxerxes.
-- ---------------------------------------------------------------------------
update public.aramaic_words
set lemma = 'אַרְתַּחְשַׁשְׂתְּא',
    transliteration = 'ar.tach.shash.te',
    phonetic = 'ar-takh-shash-teh',
    definition = E'Artaxerxes\n\nArtaxerxes = Persian emperor (465–424 BC), son and successor of Xerxes; named in Ezra 4–7. Aramaic of אַרְתַּחְשַׁשְׂתְּא H783.',
    part_of_speech = 'noun',
    updated_at = now()
where strongs_number = 'H783'
  and lemma = 'אֲתָה';

-- ---------------------------------------------------------------------------
-- 4. Remove the misfiled `aramaic_words` rows.
--
--    Each of these 33 rows is cited by no Aramaic occurrence (`aramaic_occurrences`
--    by id, `aramaic_occurrence_union` by number) and either:
--
--    a) carries a lemma that is not any reference headword for its number — the
--       alphabetically shifted Aramaic import that also produced H450 "Elijah"
--       (H450 is Eliada) and H653 "darkness" (H653 is a Hebrew word); or
--    b) duplicates the number's Hebrew entry, which is used in Hebrew verses
--       (H452 Elijah, H639 אַף, H693/694 אָרַב, H723 אֻרְוָה …).
--
--    H1751 דּוּק and H2402 חַטָּאָה are deliberately kept: both are Aramaic words
--    with a reference headword that agrees, zero Hebrew occurrences, and simply
--    no tagged Aramaic occurrence (catalog-only). The corpus tags the two verses
--    their reference entries cite under other numbers — Daniel 2:35 דָּקוּ is
--    H1855 (דְּקַק) and Ezra 6:17 חֲטָאָה is H2409 — which is why the citation
--    count is zero; it is not evidence of misfiling. See the audit doc.
--
--    The `not exists` guard is the safety rail: a row that acquires a citation
--    is never deleted. `aramaic_occurrences.aramaic_word_id` is ON DELETE
--    CASCADE, and no row in the list has a child.
-- ---------------------------------------------------------------------------
delete from public.aramaic_words w
where w.strongs_number in (
    'H1097', 'H1180', 'H443', 'H4432', 'H444', 'H445', 'H446', 'H447',
    'H448', 'H449', 'H450', 'H451', 'H452', 'H525', 'H570', 'H571',
    'H639', 'H653', 'H669', 'H693', 'H694', 'H723', 'H729', 'H731',
    'H732', 'H736', 'H740', 'H769', 'H780', 'H781', 'H782', 'H792',
    'H796'
  )
  and not exists (
    select 1 from public.aramaic_occurrences o where o.aramaic_word_id = w.id
  );

-- ---------------------------------------------------------------------------
-- 5. Retire the stale lexicon transliterations the verifier ledger still cites.
--
--    `beteqedharoim` was H7462's contaminated transliteration; two cached rows
--    (Micah 5:6, Psalms 80:13) recorded their transliteration checks against it.
--    `bizbaz` was H1113's pre-repair Aramaic transliteration; Daniel 5:30
--    recorded one. These are not reader prose, so the prose digest must not
--    move, and nothing here touches `grade`, `checked`, `matched`, the
--    annotation count or any claim list: only the stale indexed value inside
--    the `note` string is replaced with the repaired one.
--
--    `raah` is the folded form of H7462's repaired transliteration `ra.ah`;
--    `beleshatstsar` is the folded form of H1113's `be.le.shats.tsar`. The
--    other value in each parenthetical is the occurrence-level transliteration
--    and is left alone.
-- ---------------------------------------------------------------------------
update public.cached_translations
set metadata = replace(metadata::text, 'beteqedharoim, ', 'raah, ')::jsonb
where id in (
    'c950527c-d0ad-4fb2-b3ef-6f557fd12d33', -- Micah 5:6
    'ceeea9114-727b-4b91-8961-84f688fae14f'  -- Psalms 80:13
  )
  and metadata::text like '%beteqedharoim%';

update public.cached_translations
set metadata = replace(metadata::text, '(bizbaz, belsassar)', '(beleshatstsar, belsassar)')::jsonb
where id = '20882d0a-ee77-4cdf-8f03-ef06cb66800e' -- Daniel 5:30
  and metadata::text like '%bizbaz%';

-- The one reader-visible "reading undetermined" token in the Hebrew corpus.
--
-- 2 Chronicles 25:17 writes לך (word_index 15, morph HVqv2ms) in
--   ... מֶלֶךְ יִשְׂרָאֵל לֵאמֹר לֵךְ נִתְרָאֶה פָנִים
-- a Qal imperative 2ms of הלך, "come, let us look one another in the face".
-- The occurrence carries no hebrew_word_id (5,951 rows do not, by design) and
-- its single morpheme row was left `unresolved` by the backfill, so the card
-- had no entry to read and said the reading was undetermined.
--
-- The filing is the corpus's own precedent, not a guess: the identical written
-- form and morph code at Numbers 23:13 (form 'לך', HVqv2ms) is linked to H3212
-- (יָלַךְ), the Strong's entry that files this verb's imperative in this corpus
-- (1,044 occurrences). H1980 (הָלַךְ, 504 occurrences) is the other Strong's
-- number for the same verb and would gloss the row identically; it is recorded
-- in `docs/audits/2026-11-18-lexicon-bucket4.md` so an editor can flip this one
-- row if they prefer it. No definition is authored here — the link only lets
-- the card read the existing H3212 row, whose own gloss is untouched.
--
-- `candidate_strongs` is left NULL, matching every other `role = 'lexical'`
-- row: the foreign key carries the identity, and the reader payload's
-- `strongsNumber` reads the joined `hebrew_words` row, never this column.
--
-- Idempotent: guarded on `state = 'unresolved'`, so a replay writes nothing.

update public.hebrew_occurrence_morphemes m
set state = 'linked',
    hebrew_word_id = (
      select w.id from public.hebrew_words w where w.strongs_number = 'H3212' limit 1
    )
where m.occurrence_id = '0822a837-3373-4cb5-a15f-01c7232bd046'
  and m.morpheme_index = 1
  and m.state = 'unresolved'
  and exists (select 1 from public.hebrew_words w where w.strongs_number = 'H3212');

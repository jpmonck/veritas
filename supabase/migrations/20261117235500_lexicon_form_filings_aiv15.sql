-- `aiv-15` (2026-11-17): six more filings for the residue the `aiv-14` pass
-- could not settle.
--
-- `docs/audits/2026-11-17-aiv-14-version-bump.md` adjudicated the 22 rows the
-- `aiv-14` bump downgraded. The 19 `unresolved_is_right` rows are a verifier
-- policy defect and are fixed in code (`aiv-15`'s elision/normalised-order
-- check). The rows below are a different shape: the prose is right, the *index*
-- is wrong or empty, and no amount of phrase policy can see it. They are the
-- same two classes the `20261117230000` migration named — a Hebrew homograph
-- whose identity lives in the points, and a citation form the running text never
-- spells — measured against the live corpus on 2026-11-17.
--
-- Verified against the occurrence tables (English numbering, as the verifier
-- asks it):
--
--   · 2 Kings 12:2 heads הוֹרָה; the stored verse is 12:3 and writes
--     הוֹרָ֔/הוּ, filed under H3384 (יָרָא). No occurrence row spells the
--     absolute form, so the index answers "no entry".
--   · Psalms 64:4 heads יֹרוּהוּ; the verse writes יֹ֝רֻ֗/הוּ, also H3384.
--   · Psalms 48:12 heads הַקִּיפוּהָ; the verse writes וְ/הַקִּיפ֑וּ/הָ, H5362.
--   · Psalms 42:7's insight prints מִשְׁבָּרִים; the verse writes
--     מִשְׁבָּרֶ֥י/ךָ, H4867 (מִשְׁבָּר), but the stripped key משברים is also the
--     key of שֶׁבֶר H7667, so the index alone resolves the wrong entry.
--   · Psalms 7:8 prints תֻּמִּי; the verse is 7:9, וּ/כְ/תֻמִּ֣/י, H8537 (תֹּם),
--     while the stripped key תמי is also the key of תָּמַם H8552.
--   · Ephesians 5:33 heads φοβέομαι; the verse prints φοβῆται, G5399, whose
--     corpus lemma is spelled φοβέω.
--
-- A filing is evidence, not an override: `lexicon_forms_for` unions it with the
-- occurrence index, so an index answer survives and two answers make the form
-- ambiguous — the verifier's `unresolved`, never a pass. Nothing here rewrites
-- an occurrence row, and each key is the whole asserted form, never a stem.
--
-- Idempotent: `insert ... on conflict do nothing`. The table is created by
-- `20261117230000_lexicon_form_filings`, which is re-run first if it is absent.

insert into public.lexicon_form_filings (language, asserted_form, strongs_number, reason) values
  (
    'hebrew',
    'הוֹרָה',
    'H3384',
    '2 Kings 12:2''s study heads הוֹרָה ("instructed", hiphil of ירה H3384); the stored verse writes הוֹרָ֔/הוּ, which is filed under H3384, and no occurrence row spells the absolute form, so the written-form index answers "no entry" and a correct prose claim was contradicted.'
  ),
  (
    'hebrew',
    'יֹרוּהוּ',
    'H3384',
    'Psalms 64:4''s study heads יֹרוּהוּ ("they shoot at him"); the stored verse writes יֹ֝רֻ֗/הוּ under H3384 and no occurrence row spells the headword, so the written-form index answers "no entry".'
  ),
  (
    'hebrew',
    'הַקִּיפוּהָ',
    'H5362',
    'Psalms 48:12''s study heads הַקִּיפוּהָ ("go all around her"); the stored verse writes וְ/הַקִּיפ֑וּ/הָ under H5362 (נָקַף) and no occurrence row spells the form without the waw, so the written-form index answers "no entry".'
  ),
  (
    'hebrew',
    'מִשְׁבָּרִים',
    'H4867',
    'Psalms 42:7''s insight prints מִשְׁבָּרִים ("breakers"); the verse writes מִשְׁבָּרֶ֥י/ךָ under H4867 (מִשְׁבָּר), but the stripped key משברים is also the key of שֶׁבֶר H7667, so the index alone resolves the wrong entry.'
  ),
  (
    'greek',
    'φοβέομαι',
    'G5399',
    'Ephesians 5:33''s study heads φοβέομαι ("fear"); the verse prints φοβῆται, whose entry is G5399 and whose lemma this corpus spells φοβέω, so the written-form index answers "no entry" and a correct prose claim was contradicted.'
  )
on conflict do nothing;

-- Psalms 7:8's form is taken verbatim from the payload the verifier reads rather
-- than transcribed here: the pointed string is six code points, and typing it by
-- hand is how the first application of this migration filed a seven-code-point
-- variant that matched nothing. The gloss is the only parenthesised Hebrew in
-- `insights[1]`, so the extraction is exact, and it is empty-safe.
insert into public.lexicon_form_filings (language, asserted_form, strongs_number, reason)
select
  'hebrew',
  form,
  'H8537',
  'Psalms 7:8 prints ' || form || ' ("my integrity"); the stored verse is 7:9, וּ/כְ/תֻמִּ֣/י, under H8537 (תֹּם), while the stripped key תמי is also the key of תָּמַם H8552, so the index alone resolves the wrong entry. Form copied from the payload.'
from (
  select (regexp_match(insights->>1, '\((ת[^)]*)\)'))[1] as form
  from public.cached_translations
  where reference = 'Psalms 7:8'
) derived
where form is not null
on conflict do nothing;

-- Textus Receptus prose for the sixteen KJV-only verses, with provenance.
--
-- STEPBible TAGNT (Translators Amalgamated Greek New Testament)
-- https://github.com/STEPBible/STEPBible-Data/tree/master/Translators%20Amalgamated%20OT%2BNT
-- Edition: TR (Scrivener 1894)
-- Licence: CC BY 4.0 (STEPBible.org, based on work at Tyndale House Cambridge)
-- Retrieved: 2026-10-25
--
-- WHY THIS IS A SEPARATE BASE
--
-- greek_occurrences is built from TAGNT, whose word stream prefers the critical
-- (Nestle-Aland) reading at every position. A verse no critical edition prints
-- therefore had no rows at all: the KJV reader saw English with silently absent
-- Greek. These sixteen verses are exactly the verses whose TAGNT stream is
-- entirely non-Nestle (see scripts/lib/textus-receptus.ts). Their 206 tokens are
-- all attested by TAGNT's TR edition (Scrivener 1894).
--
-- text_base makes the tradition explicit and verse-level:
--   'na'  the verse is carried by the critical text (its token stream is the
--         NA-preferred TAGNT amalgam, so individual positions may be attested
--         only by TR/Byz; the loader keeps those rather than leave a hole).
--   'tr'  no critical edition prints the verse; every token is TR.
--
-- Readers default to 'na' and a TR-only verse then serves nothing. A KJV or
-- traditional read must opt in to 'na-or-tr', which still prefers the critical
-- text wherever it exists (lib/bible/text-base.ts, selectTextBase).
--
-- APPLIED? This migration is committed but NOT applied by the author. The REST
-- key cannot run DDL, so it must be applied from the Supabase SQL editor or the
-- CLI. Apply it before deploying code that selects text_base.
--
-- The payload below is generated; do not hand-edit. Regenerate with
--   npx tsx scripts/extract-textus-receptus.ts --write
-- The drift test (tests/bible/textus-receptus.test.ts) re-derives the payload
-- from TAGNT and fails if this file and the source disagree.

alter table greek_occurrences
  add column if not exists text_base text not null default 'na';

alter table greek_occurrences
  drop constraint if exists greek_occurrences_text_base_check;
alter table greek_occurrences
  add constraint greek_occurrences_text_base_check check (text_base in ('na', 'tr'));

comment on column greek_occurrences.text_base is
  'Verse-level Greek tradition: na = carried by the critical text (NA-preferred TAGNT amalgam); tr = verse omitted by the critical text and supplied in full from TAGNT''s TR edition (Scrivener 1894).';

create index if not exists idx_greek_occurrences_verse_text_base
  on greek_occurrences (book, chapter, verse, text_base);

-- A database loaded before this column existed may already hold these verses
-- under the default. They are the same non-Nestle TAGNT stream, so re-tag them
-- rather than accept critical-text provenance for text the critical text omits.
update greek_occurrences
set text_base = 'tr'
where text_base = 'na'
  and (book, chapter, verse) in (
    ('Matthew', 17, 21),
    ('Matthew', 18, 11),
    ('Matthew', 23, 14),
    ('Mark', 7, 16),
    ('Mark', 9, 44),
    ('Mark', 9, 46),
    ('Mark', 11, 26),
    ('Mark', 15, 28),
    ('Luke', 17, 36),
    ('Luke', 23, 17),
    ('John', 5, 4),
    ('Acts', 8, 37),
    ('Acts', 15, 34),
    ('Acts', 24, 7),
    ('Acts', 28, 29),
    ('Romans', 16, 24)
  );

-- The sixteen verses, 206 tokens, each positions 1..N. Links come from
-- greek_words.strongs_number, the same key the loader uses.

insert into greek_occurrences
  (greek_word_id, passage, book, chapter, verse, form, position, strongs_number,
   morphological_code, verse_text, context_window, text_base)
values
  ((select id from greek_words where strongs_number = 'G3778'), 'Matthew 17:21', 'Matthew', 17, 21, 'Τοῦτο', 1, 'G3778', 'D-NSN', 'Τοῦτο', 'Τοῦτο δὲ τὸ γένος οὐκ ἐκπορεύεται εἰ μὴ ἐν προσευχῇ καὶ νηστείᾳ.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G1161'), 'Matthew 17:21', 'Matthew', 17, 21, 'δὲ', 2, 'G1161', 'CONJ', 'δὲ', 'Τοῦτο δὲ τὸ γένος οὐκ ἐκπορεύεται εἰ μὴ ἐν προσευχῇ καὶ νηστείᾳ.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Matthew 17:21', 'Matthew', 17, 21, 'τὸ', 3, 'G3588', 'T-NSN', 'τὸ', 'Τοῦτο δὲ τὸ γένος οὐκ ἐκπορεύεται εἰ μὴ ἐν προσευχῇ καὶ νηστείᾳ.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G1085'), 'Matthew 17:21', 'Matthew', 17, 21, 'γένος', 4, 'G1085', 'N-NSN', 'γένος', 'Τοῦτο δὲ τὸ γένος οὐκ ἐκπορεύεται εἰ μὴ ἐν προσευχῇ καὶ νηστείᾳ.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3756'), 'Matthew 17:21', 'Matthew', 17, 21, 'οὐκ', 5, 'G3756', 'PRT-N', 'οὐκ', 'Τοῦτο δὲ τὸ γένος οὐκ ἐκπορεύεται εἰ μὴ ἐν προσευχῇ καὶ νηστείᾳ.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G1607'), 'Matthew 17:21', 'Matthew', 17, 21, 'ἐκπορεύεται', 6, 'G1607', 'V-PNI-3S', 'ἐκπορεύεται', 'Τοῦτο δὲ τὸ γένος οὐκ ἐκπορεύεται εἰ μὴ ἐν προσευχῇ καὶ νηστείᾳ.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G1487'), 'Matthew 17:21', 'Matthew', 17, 21, 'εἰ', 7, 'G1487', 'COND', 'εἰ', 'Τοῦτο δὲ τὸ γένος οὐκ ἐκπορεύεται εἰ μὴ ἐν προσευχῇ καὶ νηστείᾳ.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3361'), 'Matthew 17:21', 'Matthew', 17, 21, 'μὴ', 8, 'G3361', 'PRT-N', 'μὴ', 'Τοῦτο δὲ τὸ γένος οὐκ ἐκπορεύεται εἰ μὴ ἐν προσευχῇ καὶ νηστείᾳ.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G1722'), 'Matthew 17:21', 'Matthew', 17, 21, 'ἐν', 9, 'G1722', 'PREP', 'ἐν', 'Τοῦτο δὲ τὸ γένος οὐκ ἐκπορεύεται εἰ μὴ ἐν προσευχῇ καὶ νηστείᾳ.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G4335'), 'Matthew 17:21', 'Matthew', 17, 21, 'προσευχῇ', 10, 'G4335', 'N-DSF', 'προσευχῇ', 'Τοῦτο δὲ τὸ γένος οὐκ ἐκπορεύεται εἰ μὴ ἐν προσευχῇ καὶ νηστείᾳ.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G2532'), 'Matthew 17:21', 'Matthew', 17, 21, 'καὶ', 11, 'G2532', 'CONJ', 'καὶ', 'Τοῦτο δὲ τὸ γένος οὐκ ἐκπορεύεται εἰ μὴ ἐν προσευχῇ καὶ νηστείᾳ.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3521'), 'Matthew 17:21', 'Matthew', 17, 21, 'νηστείᾳ.¶', 12, 'G3521', 'N-DSF', 'νηστείᾳ.¶', 'Τοῦτο δὲ τὸ γένος οὐκ ἐκπορεύεται εἰ μὴ ἐν προσευχῇ καὶ νηστείᾳ.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G2064'), 'Matthew 18:11', 'Matthew', 18, 11, 'ἦλθεν', 1, 'G2064', 'V-2AAI-3S', 'ἦλθεν', 'ἦλθεν γὰρ ὁ υἱὸς τοῦ ἀνθρώπου σῶσαι τὸ ἀπολωλός.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G1063'), 'Matthew 18:11', 'Matthew', 18, 11, 'γὰρ', 2, 'G1063', 'CONJ', 'γὰρ', 'ἦλθεν γὰρ ὁ υἱὸς τοῦ ἀνθρώπου σῶσαι τὸ ἀπολωλός.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Matthew 18:11', 'Matthew', 18, 11, 'ὁ', 3, 'G3588', 'T-NSM', 'ὁ', 'ἦλθεν γὰρ ὁ υἱὸς τοῦ ἀνθρώπου σῶσαι τὸ ἀπολωλός.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G5207'), 'Matthew 18:11', 'Matthew', 18, 11, 'υἱὸς', 4, 'G5207', 'N-NSM', 'υἱὸς', 'ἦλθεν γὰρ ὁ υἱὸς τοῦ ἀνθρώπου σῶσαι τὸ ἀπολωλός.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Matthew 18:11', 'Matthew', 18, 11, 'τοῦ', 5, 'G3588', 'T-GSM', 'τοῦ', 'ἦλθεν γὰρ ὁ υἱὸς τοῦ ἀνθρώπου σῶσαι τὸ ἀπολωλός.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G444'), 'Matthew 18:11', 'Matthew', 18, 11, 'ἀνθρώπου', 6, 'G444', 'N-GSM', 'ἀνθρώπου', 'ἦλθεν γὰρ ὁ υἱὸς τοῦ ἀνθρώπου σῶσαι τὸ ἀπολωλός.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G4982'), 'Matthew 18:11', 'Matthew', 18, 11, 'σῶσαι', 7, 'G4982', 'V-AAN', 'σῶσαι', 'ἦλθεν γὰρ ὁ υἱὸς τοῦ ἀνθρώπου σῶσαι τὸ ἀπολωλός.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Matthew 18:11', 'Matthew', 18, 11, 'τὸ', 8, 'G3588', 'T-ASN', 'τὸ', 'ἦλθεν γὰρ ὁ υἱὸς τοῦ ἀνθρώπου σῶσαι τὸ ἀπολωλός.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G622'), 'Matthew 18:11', 'Matthew', 18, 11, 'ἀπολωλός.¶', 9, 'G622', 'V-2RAP-ASN', 'ἀπολωλός.¶', 'ἦλθεν γὰρ ὁ υἱὸς τοῦ ἀνθρώπου σῶσαι τὸ ἀπολωλός.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3759'), 'Matthew 23:14', 'Matthew', 23, 14, 'Οὐαὶ', 1, 'G3759', 'INJ', 'Οὐαὶ', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G4771'), 'Matthew 23:14', 'Matthew', 23, 14, 'ὑμῖν', 2, 'G4771', 'P-2DP', 'ὑμῖν', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G1122'), 'Matthew 23:14', 'Matthew', 23, 14, 'γραμματεῖς', 3, 'G1122', 'N-VPM', 'γραμματεῖς', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G2532'), 'Matthew 23:14', 'Matthew', 23, 14, 'καὶ', 4, 'G2532', 'CONJ', 'καὶ', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G5330'), 'Matthew 23:14', 'Matthew', 23, 14, 'Φαρισαῖοι', 5, 'G5330', 'N-VPM-T', 'Φαρισαῖοι', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G5273'), 'Matthew 23:14', 'Matthew', 23, 14, 'ὑποκριταί', 6, 'G5273', 'N-VPM', 'ὑποκριταί', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G3754'), 'Matthew 23:14', 'Matthew', 23, 14, 'ὅτι', 7, 'G3754', 'CONJ', 'ὅτι', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G2719'), 'Matthew 23:14', 'Matthew', 23, 14, 'κατεσθίετε', 8, 'G2719', 'V-PAI-2P', 'κατεσθίετε', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Matthew 23:14', 'Matthew', 23, 14, 'τὰς', 9, 'G3588', 'T-APF', 'τὰς', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G3614'), 'Matthew 23:14', 'Matthew', 23, 14, 'οἰκίας', 10, 'G3614', 'N-APF', 'οἰκίας', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Matthew 23:14', 'Matthew', 23, 14, 'τῶν', 11, 'G3588', 'T-GPF', 'τῶν', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G5503'), 'Matthew 23:14', 'Matthew', 23, 14, 'χηρῶν', 12, 'G5503', 'N-GPF', 'χηρῶν', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G2532'), 'Matthew 23:14', 'Matthew', 23, 14, 'καὶ', 13, 'G2532', 'CONJ', 'καὶ', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G4392'), 'Matthew 23:14', 'Matthew', 23, 14, 'προφάσει', 14, 'G4392', 'N-DSF', 'προφάσει', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G3112'), 'Matthew 23:14', 'Matthew', 23, 14, 'μακρὰν', 15, 'G3112', 'ADV', 'μακρὰν', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G4336'), 'Matthew 23:14', 'Matthew', 23, 14, 'προσευχόμενοι', 16, 'G4336', 'V-PNP-NPM', 'προσευχόμενοι', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G1223'), 'Matthew 23:14', 'Matthew', 23, 14, 'διὰ', 17, 'G1223', 'PREP', 'διὰ', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G3778'), 'Matthew 23:14', 'Matthew', 23, 14, 'τοῦτο', 18, 'G3778', 'D-ASN', 'τοῦτο', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G2983'), 'Matthew 23:14', 'Matthew', 23, 14, 'λήψεσθε', 19, 'G2983', 'V-FDI-2P', 'λήψεσθε', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G4055'), 'Matthew 23:14', 'Matthew', 23, 14, 'περισσότερον', 20, 'G4055', 'A-ASN-C', 'περισσότερον', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G2917'), 'Matthew 23:14', 'Matthew', 23, 14, 'κρίμα', 21, 'G2917', 'N-ASN', 'κρίμα', 'Οὐαὶ ὑμῖν γραμματεῖς καὶ Φαρισαῖοι ὑποκριταί ὅτι κατεσθίετε τὰς οἰκίας τῶν χηρῶν καὶ προφάσει μακρὰν προσευχόμενοι διὰ τοῦτο λήψεσθε περισσότερον κρίμα', 'tr'),
  ((select id from greek_words where strongs_number = 'G1487'), 'Mark 7:16', 'Mark', 7, 16, 'Εἴ', 1, 'G1487', 'COND', 'Εἴ', 'Εἴ τις ἔχει ὦτα ἀκούειν ἀκουέτω', 'tr'),
  ((select id from greek_words where strongs_number = 'G5100'), 'Mark 7:16', 'Mark', 7, 16, 'τις', 2, 'G5100', 'X-NSM', 'τις', 'Εἴ τις ἔχει ὦτα ἀκούειν ἀκουέτω', 'tr'),
  ((select id from greek_words where strongs_number = 'G2192'), 'Mark 7:16', 'Mark', 7, 16, 'ἔχει', 3, 'G2192', 'V-PAI-3S', 'ἔχει', 'Εἴ τις ἔχει ὦτα ἀκούειν ἀκουέτω', 'tr'),
  ((select id from greek_words where strongs_number = 'G3775'), 'Mark 7:16', 'Mark', 7, 16, 'ὦτα', 4, 'G3775', 'N-APN', 'ὦτα', 'Εἴ τις ἔχει ὦτα ἀκούειν ἀκουέτω', 'tr'),
  ((select id from greek_words where strongs_number = 'G191'), 'Mark 7:16', 'Mark', 7, 16, 'ἀκούειν', 5, 'G191', 'V-PAN', 'ἀκούειν', 'Εἴ τις ἔχει ὦτα ἀκούειν ἀκουέτω', 'tr'),
  ((select id from greek_words where strongs_number = 'G191'), 'Mark 7:16', 'Mark', 7, 16, 'ἀκουέτω', 6, 'G191', 'V-PAM-3S', 'ἀκουέτω', 'Εἴ τις ἔχει ὦτα ἀκούειν ἀκουέτω', 'tr'),
  ((select id from greek_words where strongs_number = 'G3699'), 'Mark 9:44', 'Mark', 9, 44, 'ὅπου', 1, 'G3699', 'CONJ', 'ὅπου', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Mark 9:44', 'Mark', 9, 44, 'ὁ', 2, 'G3588', 'T-NSM', 'ὁ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G4663'), 'Mark 9:44', 'Mark', 9, 44, 'σκώληξ', 3, 'G4663', 'N-NSM', 'σκώληξ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G846'), 'Mark 9:44', 'Mark', 9, 44, 'αὐτῶν', 4, 'G846', 'P-GPM', 'αὐτῶν', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G3756'), 'Mark 9:44', 'Mark', 9, 44, 'οὐ', 5, 'G3756', 'PRT-N', 'οὐ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G5053'), 'Mark 9:44', 'Mark', 9, 44, 'τελευτᾷ', 6, 'G5053', 'V-PAI-3S', 'τελευτᾷ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G2532'), 'Mark 9:44', 'Mark', 9, 44, 'καὶ', 7, 'G2532', 'CONJ', 'καὶ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Mark 9:44', 'Mark', 9, 44, 'τὸ', 8, 'G3588', 'T-ASN', 'τὸ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G4442'), 'Mark 9:44', 'Mark', 9, 44, 'πῦρ', 9, 'G4442', 'N-ASN', 'πῦρ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G3756'), 'Mark 9:44', 'Mark', 9, 44, 'οὐ', 10, 'G3756', 'PRT-N', 'οὐ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G4570'), 'Mark 9:44', 'Mark', 9, 44, 'σβέννυται', 11, 'G4570', 'V-PPI-3S', 'σβέννυται', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G3699'), 'Mark 9:46', 'Mark', 9, 46, 'ὅπου', 1, 'G3699', 'CONJ', 'ὅπου', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Mark 9:46', 'Mark', 9, 46, 'ὁ', 2, 'G3588', 'T-NSM', 'ὁ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G4663'), 'Mark 9:46', 'Mark', 9, 46, 'σκώληξ', 3, 'G4663', 'N-NSM', 'σκώληξ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G846'), 'Mark 9:46', 'Mark', 9, 46, 'αὐτῶν', 4, 'G846', 'P-GPM', 'αὐτῶν', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G3756'), 'Mark 9:46', 'Mark', 9, 46, 'οὐ', 5, 'G3756', 'PRT-N', 'οὐ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G5053'), 'Mark 9:46', 'Mark', 9, 46, 'τελευτᾷ', 6, 'G5053', 'V-PAI-3S', 'τελευτᾷ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G2532'), 'Mark 9:46', 'Mark', 9, 46, 'καὶ', 7, 'G2532', 'CONJ', 'καὶ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Mark 9:46', 'Mark', 9, 46, 'τὸ', 8, 'G3588', 'T-NSN', 'τὸ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G4442'), 'Mark 9:46', 'Mark', 9, 46, 'πῦρ', 9, 'G4442', 'N-NSN', 'πῦρ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G3756'), 'Mark 9:46', 'Mark', 9, 46, 'οὐ', 10, 'G3756', 'PRT-N', 'οὐ', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G4570'), 'Mark 9:46', 'Mark', 9, 46, 'σβέννυται', 11, 'G4570', 'V-PPI-3S', 'σβέννυται', 'ὅπου ὁ σκώληξ αὐτῶν οὐ τελευτᾷ καὶ τὸ πῦρ οὐ σβέννυται', 'tr'),
  ((select id from greek_words where strongs_number = 'G1487'), 'Mark 11:26', 'Mark', 11, 26, 'εἰ', 1, 'G1487', 'COND', 'εἰ', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G1161'), 'Mark 11:26', 'Mark', 11, 26, 'δὲ', 2, 'G1161', 'CONJ', 'δὲ', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G4771'), 'Mark 11:26', 'Mark', 11, 26, 'ὑμεῖς', 3, 'G4771', 'P-2NP', 'ὑμεῖς', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3756'), 'Mark 11:26', 'Mark', 11, 26, 'οὖκ', 4, 'G3756', 'PRT-N', 'οὖκ', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G863'), 'Mark 11:26', 'Mark', 11, 26, 'ἀφίετε', 5, 'G863', 'V-PAI-2P', 'ἀφίετε', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3761'), 'Mark 11:26', 'Mark', 11, 26, 'οὐδὲ', 6, 'G3761', 'CONJ-N', 'οὐδὲ', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Mark 11:26', 'Mark', 11, 26, 'ὁ', 7, 'G3588', 'T-NSM', 'ὁ', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3962'), 'Mark 11:26', 'Mark', 11, 26, 'πατὴρ', 8, 'G3962', 'N-NSM', 'πατὴρ', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G4771'), 'Mark 11:26', 'Mark', 11, 26, 'ὑμῶν', 9, 'G4771', 'P-2GP', 'ὑμῶν', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Mark 11:26', 'Mark', 11, 26, 'ὁ', 10, 'G3588', 'T-NSM', 'ὁ', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G1722'), 'Mark 11:26', 'Mark', 11, 26, 'ἐν', 11, 'G1722', 'PREP', 'ἐν', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Mark 11:26', 'Mark', 11, 26, 'τοῖς', 12, 'G3588', 'T-DPM', 'τοῖς', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3772'), 'Mark 11:26', 'Mark', 11, 26, 'οὐρανοῖς', 13, 'G3772', 'N-DPM', 'οὐρανοῖς', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G863'), 'Mark 11:26', 'Mark', 11, 26, 'ἀφήσει', 14, 'G863', 'V-FAI-3S', 'ἀφήσει', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Mark 11:26', 'Mark', 11, 26, 'τὰ', 15, 'G3588', 'T-APN', 'τὰ', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3900'), 'Mark 11:26', 'Mark', 11, 26, 'παραπτώματα', 16, 'G3900', 'N-APN', 'παραπτώματα', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G4771'), 'Mark 11:26', 'Mark', 11, 26, 'ὑμῶν.¶', 17, 'G4771', 'P-2GP', 'ὑμῶν.¶', 'εἰ δὲ ὑμεῖς οὖκ ἀφίετε οὐδὲ ὁ πατὴρ ὑμῶν ὁ ἐν τοῖς οὐρανοῖς ἀφήσει τὰ παραπτώματα ὑμῶν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G2532'), 'Mark 15:28', 'Mark', 15, 28, 'καὶ', 1, 'G2532', 'CONJ', 'καὶ', 'καὶ ἐπληρώθη ἡ γραφὴ ἡ λέγουσα καὶ μετὰ ἀνόμων ἐλογίσθη', 'tr'),
  ((select id from greek_words where strongs_number = 'G4137'), 'Mark 15:28', 'Mark', 15, 28, 'ἐπληρώθη', 2, 'G4137', 'V-API-3S', 'ἐπληρώθη', 'καὶ ἐπληρώθη ἡ γραφὴ ἡ λέγουσα καὶ μετὰ ἀνόμων ἐλογίσθη', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Mark 15:28', 'Mark', 15, 28, 'ἡ', 3, 'G3588', 'T-NSF', 'ἡ', 'καὶ ἐπληρώθη ἡ γραφὴ ἡ λέγουσα καὶ μετὰ ἀνόμων ἐλογίσθη', 'tr'),
  ((select id from greek_words where strongs_number = 'G1124'), 'Mark 15:28', 'Mark', 15, 28, 'γραφὴ', 4, 'G1124', 'N-NSF', 'γραφὴ', 'καὶ ἐπληρώθη ἡ γραφὴ ἡ λέγουσα καὶ μετὰ ἀνόμων ἐλογίσθη', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Mark 15:28', 'Mark', 15, 28, 'ἡ', 5, 'G3588', 'T-NSF', 'ἡ', 'καὶ ἐπληρώθη ἡ γραφὴ ἡ λέγουσα καὶ μετὰ ἀνόμων ἐλογίσθη', 'tr'),
  ((select id from greek_words where strongs_number = 'G3004'), 'Mark 15:28', 'Mark', 15, 28, 'λέγουσα', 6, 'G3004', 'V-PAP-NSF', 'λέγουσα', 'καὶ ἐπληρώθη ἡ γραφὴ ἡ λέγουσα καὶ μετὰ ἀνόμων ἐλογίσθη', 'tr'),
  ((select id from greek_words where strongs_number = 'G2532'), 'Mark 15:28', 'Mark', 15, 28, 'καὶ', 7, 'G2532', 'CONJ', 'καὶ', 'καὶ ἐπληρώθη ἡ γραφὴ ἡ λέγουσα καὶ μετὰ ἀνόμων ἐλογίσθη', 'tr'),
  ((select id from greek_words where strongs_number = 'G3326'), 'Mark 15:28', 'Mark', 15, 28, 'μετὰ', 8, 'G3326', 'PREP', 'μετὰ', 'καὶ ἐπληρώθη ἡ γραφὴ ἡ λέγουσα καὶ μετὰ ἀνόμων ἐλογίσθη', 'tr'),
  ((select id from greek_words where strongs_number = 'G459'), 'Mark 15:28', 'Mark', 15, 28, 'ἀνόμων', 9, 'G459', 'A-GPM', 'ἀνόμων', 'καὶ ἐπληρώθη ἡ γραφὴ ἡ λέγουσα καὶ μετὰ ἀνόμων ἐλογίσθη', 'tr'),
  ((select id from greek_words where strongs_number = 'G3049'), 'Mark 15:28', 'Mark', 15, 28, 'ἐλογίσθη', 10, 'G3049', 'V-API-3S', 'ἐλογίσθη', 'καὶ ἐπληρώθη ἡ γραφὴ ἡ λέγουσα καὶ μετὰ ἀνόμων ἐλογίσθη', 'tr'),
  ((select id from greek_words where strongs_number = 'G1417'), 'Luke 17:36', 'Luke', 17, 36, 'δύο', 1, 'G1417', 'A-NUI', 'δύο', 'δύο ἐν ἀγρῷ εἷς παραλημφθήσεται καὶ ὁ ἕτερος ἀφεθήσεται', 'tr'),
  ((select id from greek_words where strongs_number = 'G1722'), 'Luke 17:36', 'Luke', 17, 36, 'ἐν', 2, 'G1722', 'PREP', 'ἐν', 'δύο ἐν ἀγρῷ εἷς παραλημφθήσεται καὶ ὁ ἕτερος ἀφεθήσεται', 'tr'),
  ((select id from greek_words where strongs_number = 'G68'), 'Luke 17:36', 'Luke', 17, 36, 'ἀγρῷ', 3, 'G68', 'N-DSM', 'ἀγρῷ', 'δύο ἐν ἀγρῷ εἷς παραλημφθήσεται καὶ ὁ ἕτερος ἀφεθήσεται', 'tr'),
  ((select id from greek_words where strongs_number = 'G1520'), 'Luke 17:36', 'Luke', 17, 36, 'εἷς', 4, 'G1520', 'A-NSM', 'εἷς', 'δύο ἐν ἀγρῷ εἷς παραλημφθήσεται καὶ ὁ ἕτερος ἀφεθήσεται', 'tr'),
  ((select id from greek_words where strongs_number = 'G3880'), 'Luke 17:36', 'Luke', 17, 36, 'παραλημφθήσεται', 5, 'G3880', 'V-FPI-3S', 'παραλημφθήσεται', 'δύο ἐν ἀγρῷ εἷς παραλημφθήσεται καὶ ὁ ἕτερος ἀφεθήσεται', 'tr'),
  ((select id from greek_words where strongs_number = 'G2532'), 'Luke 17:36', 'Luke', 17, 36, 'καὶ', 6, 'G2532', 'CONJ', 'καὶ', 'δύο ἐν ἀγρῷ εἷς παραλημφθήσεται καὶ ὁ ἕτερος ἀφεθήσεται', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Luke 17:36', 'Luke', 17, 36, 'ὁ', 7, 'G3588', 'T-NSM', 'ὁ', 'δύο ἐν ἀγρῷ εἷς παραλημφθήσεται καὶ ὁ ἕτερος ἀφεθήσεται', 'tr'),
  ((select id from greek_words where strongs_number = 'G2087'), 'Luke 17:36', 'Luke', 17, 36, 'ἕτερος', 8, 'G2087', 'A-NSM', 'ἕτερος', 'δύο ἐν ἀγρῷ εἷς παραλημφθήσεται καὶ ὁ ἕτερος ἀφεθήσεται', 'tr'),
  ((select id from greek_words where strongs_number = 'G863'), 'Luke 17:36', 'Luke', 17, 36, 'ἀφεθήσεται', 9, 'G863', 'V-FPI-3S', 'ἀφεθήσεται', 'δύο ἐν ἀγρῷ εἷς παραλημφθήσεται καὶ ὁ ἕτερος ἀφεθήσεται', 'tr'),
  ((select id from greek_words where strongs_number = 'G318'), 'Luke 23:17', 'Luke', 23, 17, 'ἀνάγκην', 1, 'G318', 'N-ASF', 'ἀνάγκην', 'ἀνάγκην δέ εἶχεν ἀπολύειν αὐτοῖς κατὰ ἑορτὴν ἕνα', 'tr'),
  ((select id from greek_words where strongs_number = 'G1161'), 'Luke 23:17', 'Luke', 23, 17, 'δέ', 2, 'G1161', 'CONJ', 'δέ', 'ἀνάγκην δέ εἶχεν ἀπολύειν αὐτοῖς κατὰ ἑορτὴν ἕνα', 'tr'),
  ((select id from greek_words where strongs_number = 'G2192'), 'Luke 23:17', 'Luke', 23, 17, 'εἶχεν', 3, 'G2192', 'V-IAI-3S', 'εἶχεν', 'ἀνάγκην δέ εἶχεν ἀπολύειν αὐτοῖς κατὰ ἑορτὴν ἕνα', 'tr'),
  ((select id from greek_words where strongs_number = 'G630'), 'Luke 23:17', 'Luke', 23, 17, 'ἀπολύειν', 4, 'G630', 'V-PAN', 'ἀπολύειν', 'ἀνάγκην δέ εἶχεν ἀπολύειν αὐτοῖς κατὰ ἑορτὴν ἕνα', 'tr'),
  ((select id from greek_words where strongs_number = 'G846'), 'Luke 23:17', 'Luke', 23, 17, 'αὐτοῖς', 5, 'G846', 'P-DPM', 'αὐτοῖς', 'ἀνάγκην δέ εἶχεν ἀπολύειν αὐτοῖς κατὰ ἑορτὴν ἕνα', 'tr'),
  ((select id from greek_words where strongs_number = 'G2596'), 'Luke 23:17', 'Luke', 23, 17, 'κατὰ', 6, 'G2596', 'PREP', 'κατὰ', 'ἀνάγκην δέ εἶχεν ἀπολύειν αὐτοῖς κατὰ ἑορτὴν ἕνα', 'tr'),
  ((select id from greek_words where strongs_number = 'G1859'), 'Luke 23:17', 'Luke', 23, 17, 'ἑορτὴν', 7, 'G1859', 'N-ASF', 'ἑορτὴν', 'ἀνάγκην δέ εἶχεν ἀπολύειν αὐτοῖς κατὰ ἑορτὴν ἕνα', 'tr'),
  ((select id from greek_words where strongs_number = 'G1520'), 'Luke 23:17', 'Luke', 23, 17, 'ἕνα', 8, 'G1520', 'A-ASM', 'ἕνα', 'ἀνάγκην δέ εἶχεν ἀπολύειν αὐτοῖς κατὰ ἑορτὴν ἕνα', 'tr'),
  ((select id from greek_words where strongs_number = 'G32'), 'John 5:4', 'John', 5, 4, 'ἄγγελος', 1, 'G32', 'N-NSM', 'ἄγγελος', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G1063'), 'John 5:4', 'John', 5, 4, 'γὰρ', 2, 'G1063', 'CONJ', 'γὰρ', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G2596'), 'John 5:4', 'John', 5, 4, 'κατὰ', 3, 'G2596', 'PREP', 'κατὰ', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G2540'), 'John 5:4', 'John', 5, 4, 'καιρὸν', 4, 'G2540', 'N-ASM', 'καιρὸν', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G2597'), 'John 5:4', 'John', 5, 4, 'κατέβαινεν', 5, 'G2597', 'V-IAI-3S', 'κατέβαινεν', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G1722'), 'John 5:4', 'John', 5, 4, 'ἐν', 6, 'G1722', 'PREP', 'ἐν', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'John 5:4', 'John', 5, 4, 'τῇ', 7, 'G3588', 'T-DSF', 'τῇ', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G2861'), 'John 5:4', 'John', 5, 4, 'κολυμβήθρᾳ', 8, 'G2861', 'N-DSF', 'κολυμβήθρᾳ', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G2532'), 'John 5:4', 'John', 5, 4, 'καὶ', 9, 'G2532', 'CONJ', 'καὶ', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G5015'), 'John 5:4', 'John', 5, 4, 'ἐτάρασσε', 10, 'G5015', 'V-IAI-3S', 'ἐτάρασσε', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'John 5:4', 'John', 5, 4, 'τὸ', 11, 'G3588', 'T-ASN', 'τὸ', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G5204'), 'John 5:4', 'John', 5, 4, 'ὕδωρ', 12, 'G5204', 'N-ASN', 'ὕδωρ', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'John 5:4', 'John', 5, 4, 'ὁ', 13, 'G3588', 'T-NSM', 'ὁ', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3767'), 'John 5:4', 'John', 5, 4, 'οὖν', 14, 'G3767', 'CONJ', 'οὖν', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G4413'), 'John 5:4', 'John', 5, 4, 'πρῶτος', 15, 'G4413', 'A-NSM-S', 'πρῶτος', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G1684'), 'John 5:4', 'John', 5, 4, 'ἐμβὰς', 16, 'G1684', 'V-2AAP-NSM', 'ἐμβὰς', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3326'), 'John 5:4', 'John', 5, 4, 'μετὰ', 17, 'G3326', 'PREP', 'μετὰ', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'John 5:4', 'John', 5, 4, 'τὴν', 18, 'G3588', 'T-ASF', 'τὴν', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G5016'), 'John 5:4', 'John', 5, 4, 'ταραχὴν', 19, 'G5016', 'N-ASF', 'ταραχὴν', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'John 5:4', 'John', 5, 4, 'τοῦ', 20, 'G3588', 'T-GSN', 'τοῦ', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G5204'), 'John 5:4', 'John', 5, 4, 'ὕδατος', 21, 'G5204', 'N-GSN', 'ὕδατος', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G5199'), 'John 5:4', 'John', 5, 4, 'ὑγιὴς', 22, 'G5199', 'A-NSM', 'ὑγιὴς', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G1096'), 'John 5:4', 'John', 5, 4, 'ἐγίνετο', 23, 'G1096', 'V-INI-3S', 'ἐγίνετο', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3739'), 'John 5:4', 'John', 5, 4, 'ᾧ', 24, 'G3739', 'R-DSN', 'ᾧ', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G1221'), 'John 5:4', 'John', 5, 4, 'δήποτε', 25, 'G1221', 'PRT', 'δήποτε', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G2722'), 'John 5:4', 'John', 5, 4, 'κατειχετο', 26, 'G2722', 'V-IPI-3S', 'κατειχετο', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3553'), 'John 5:4', 'John', 5, 4, 'νοσήματι.¶', 27, 'G3553', 'N-DSN', 'νοσήματι.¶', 'ἄγγελος γὰρ κατὰ καιρὸν κατέβαινεν ἐν τῇ κολυμβήθρᾳ καὶ ἐτάρασσε τὸ ὕδωρ ὁ οὖν πρῶτος ἐμβὰς μετὰ τὴν ταραχὴν τοῦ ὕδατος ὑγιὴς ἐγίνετο ᾧ δήποτε κατειχετο νοσήματι.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G2036'), 'Acts 8:37', 'Acts', 8, 37, 'εἶπε', 1, 'G2036', 'V-2AAI-3S', 'εἶπε', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G1161'), 'Acts 8:37', 'Acts', 8, 37, 'δὲ', 2, 'G1161', 'CONJ', 'δὲ', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Acts 8:37', 'Acts', 8, 37, 'ὁ', 3, 'G3588', 'T-NSM', 'ὁ', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G5376'), 'Acts 8:37', 'Acts', 8, 37, 'Φίλιππος', 4, 'G5376', 'N-NSM-P', 'Φίλιππος', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G1487'), 'Acts 8:37', 'Acts', 8, 37, 'εἰ', 5, 'G1487', 'COND', 'εἰ', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G4100'), 'Acts 8:37', 'Acts', 8, 37, 'πιστεύεις', 6, 'G4100', 'V-PAI-2S', 'πιστεύεις', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G1537'), 'Acts 8:37', 'Acts', 8, 37, 'ἐξ', 7, 'G1537', 'PREP', 'ἐξ', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G3650'), 'Acts 8:37', 'Acts', 8, 37, 'ὅλης', 8, 'G3650', 'A-GSF', 'ὅλης', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Acts 8:37', 'Acts', 8, 37, 'τῆς', 9, 'G3588', 'T-GSF', 'τῆς', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G2588'), 'Acts 8:37', 'Acts', 8, 37, 'καρδίας', 10, 'G2588', 'N-GSF', 'καρδίας', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G1832'), 'Acts 8:37', 'Acts', 8, 37, 'ἔξεστιν', 11, 'G1832', 'V-PAI-3S', 'ἔξεστιν', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G611'), 'Acts 8:37', 'Acts', 8, 37, 'ἀποκριθεὶς', 12, 'G611', 'V-AOP-NSM', 'ἀποκριθεὶς', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G1161'), 'Acts 8:37', 'Acts', 8, 37, 'δὲ', 13, 'G1161', 'CONJ', 'δὲ', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G2036'), 'Acts 8:37', 'Acts', 8, 37, 'εἶπε', 14, 'G2036', 'V-2AAI-3S', 'εἶπε', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G4100'), 'Acts 8:37', 'Acts', 8, 37, 'πιστεύω', 15, 'G4100', 'V-PAI-1S', 'πιστεύω', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Acts 8:37', 'Acts', 8, 37, 'τὸν', 16, 'G3588', 'T-ASM', 'τὸν', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G5207'), 'Acts 8:37', 'Acts', 8, 37, 'υἱὸν', 17, 'G5207', 'N-ASM', 'υἱὸν', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Acts 8:37', 'Acts', 8, 37, 'τοῦ', 18, 'G3588', 'T-GSM', 'τοῦ', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G2316'), 'Acts 8:37', 'Acts', 8, 37, 'θεοῦ', 19, 'G2316', 'N-GSM-T', 'θεοῦ', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G1511'), 'Acts 8:37', 'Acts', 8, 37, 'εἶναι', 20, 'G1511', 'V-PAN', 'εἶναι', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Acts 8:37', 'Acts', 8, 37, 'τὸν', 21, 'G3588', 'T-ASM', 'τὸν', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G2424'), 'Acts 8:37', 'Acts', 8, 37, 'Ἰησοῦν', 22, 'G2424', 'N-ASM-P', 'Ἰησοῦν', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G5547'), 'Acts 8:37', 'Acts', 8, 37, 'Χριστόν', 23, 'G5547', 'N-ASM-T', 'Χριστόν', 'εἶπε δὲ ὁ Φίλιππος εἰ πιστεύεις ἐξ ὅλης τῆς καρδίας ἔξεστιν ἀποκριθεὶς δὲ εἶπε πιστεύω τὸν υἱὸν τοῦ θεοῦ εἶναι τὸν Ἰησοῦν Χριστόν', 'tr'),
  ((select id from greek_words where strongs_number = 'G1380'), 'Acts 15:34', 'Acts', 15, 34, 'ἔδοξεν', 1, 'G1380', 'V-AAI-3S', 'ἔδοξεν', 'ἔδοξεν δὲ τῷ Σίλᾳ ἐπιμεῖναι αὐτοῦ', 'tr'),
  ((select id from greek_words where strongs_number = 'G1161'), 'Acts 15:34', 'Acts', 15, 34, 'δὲ', 2, 'G1161', 'CONJ', 'δὲ', 'ἔδοξεν δὲ τῷ Σίλᾳ ἐπιμεῖναι αὐτοῦ', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Acts 15:34', 'Acts', 15, 34, 'τῷ', 3, 'G3588', 'T-DSM', 'τῷ', 'ἔδοξεν δὲ τῷ Σίλᾳ ἐπιμεῖναι αὐτοῦ', 'tr'),
  ((select id from greek_words where strongs_number = 'G4609'), 'Acts 15:34', 'Acts', 15, 34, 'Σίλᾳ', 4, 'G4609', 'N-DSM-P', 'Σίλᾳ', 'ἔδοξεν δὲ τῷ Σίλᾳ ἐπιμεῖναι αὐτοῦ', 'tr'),
  ((select id from greek_words where strongs_number = 'G1961'), 'Acts 15:34', 'Acts', 15, 34, 'ἐπιμεῖναι', 5, 'G1961', 'V-AAN', 'ἐπιμεῖναι', 'ἔδοξεν δὲ τῷ Σίλᾳ ἐπιμεῖναι αὐτοῦ', 'tr'),
  ((select id from greek_words where strongs_number = 'G847'), 'Acts 15:34', 'Acts', 15, 34, 'αὐτοῦ', 6, 'G847', 'ADV', 'αὐτοῦ', 'ἔδοξεν δὲ τῷ Σίλᾳ ἐπιμεῖναι αὐτοῦ', 'tr'),
  ((select id from greek_words where strongs_number = 'G3928'), 'Acts 24:7', 'Acts', 24, 7, 'παρελθὼν', 1, 'G3928', 'V-2AAP-NSM', 'παρελθὼν', 'παρελθὼν δὲ Λυσίας ὁ χιλίαρχος μετὰ πολλῆς βίας ἐκ τῶν χειρῶν ἡμῶν ἀπήγαγε', 'tr'),
  ((select id from greek_words where strongs_number = 'G1161'), 'Acts 24:7', 'Acts', 24, 7, 'δὲ', 2, 'G1161', 'CONJ', 'δὲ', 'παρελθὼν δὲ Λυσίας ὁ χιλίαρχος μετὰ πολλῆς βίας ἐκ τῶν χειρῶν ἡμῶν ἀπήγαγε', 'tr'),
  ((select id from greek_words where strongs_number = 'G3079'), 'Acts 24:7', 'Acts', 24, 7, 'Λυσίας', 3, 'G3079', 'N-NSM-P', 'Λυσίας', 'παρελθὼν δὲ Λυσίας ὁ χιλίαρχος μετὰ πολλῆς βίας ἐκ τῶν χειρῶν ἡμῶν ἀπήγαγε', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Acts 24:7', 'Acts', 24, 7, 'ὁ', 4, 'G3588', 'T-NSM', 'ὁ', 'παρελθὼν δὲ Λυσίας ὁ χιλίαρχος μετὰ πολλῆς βίας ἐκ τῶν χειρῶν ἡμῶν ἀπήγαγε', 'tr'),
  ((select id from greek_words where strongs_number = 'G5506'), 'Acts 24:7', 'Acts', 24, 7, 'χιλίαρχος', 5, 'G5506', 'N-NSM', 'χιλίαρχος', 'παρελθὼν δὲ Λυσίας ὁ χιλίαρχος μετὰ πολλῆς βίας ἐκ τῶν χειρῶν ἡμῶν ἀπήγαγε', 'tr'),
  ((select id from greek_words where strongs_number = 'G3326'), 'Acts 24:7', 'Acts', 24, 7, 'μετὰ', 6, 'G3326', 'PREP', 'μετὰ', 'παρελθὼν δὲ Λυσίας ὁ χιλίαρχος μετὰ πολλῆς βίας ἐκ τῶν χειρῶν ἡμῶν ἀπήγαγε', 'tr'),
  ((select id from greek_words where strongs_number = 'G4183'), 'Acts 24:7', 'Acts', 24, 7, 'πολλῆς', 7, 'G4183', 'A-GSF', 'πολλῆς', 'παρελθὼν δὲ Λυσίας ὁ χιλίαρχος μετὰ πολλῆς βίας ἐκ τῶν χειρῶν ἡμῶν ἀπήγαγε', 'tr'),
  ((select id from greek_words where strongs_number = 'G970'), 'Acts 24:7', 'Acts', 24, 7, 'βίας', 8, 'G970', 'N-GSF', 'βίας', 'παρελθὼν δὲ Λυσίας ὁ χιλίαρχος μετὰ πολλῆς βίας ἐκ τῶν χειρῶν ἡμῶν ἀπήγαγε', 'tr'),
  ((select id from greek_words where strongs_number = 'G1537'), 'Acts 24:7', 'Acts', 24, 7, 'ἐκ', 9, 'G1537', 'PREP', 'ἐκ', 'παρελθὼν δὲ Λυσίας ὁ χιλίαρχος μετὰ πολλῆς βίας ἐκ τῶν χειρῶν ἡμῶν ἀπήγαγε', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Acts 24:7', 'Acts', 24, 7, 'τῶν', 10, 'G3588', 'T-GPF', 'τῶν', 'παρελθὼν δὲ Λυσίας ὁ χιλίαρχος μετὰ πολλῆς βίας ἐκ τῶν χειρῶν ἡμῶν ἀπήγαγε', 'tr'),
  ((select id from greek_words where strongs_number = 'G5495'), 'Acts 24:7', 'Acts', 24, 7, 'χειρῶν', 11, 'G5495', 'N-GPF', 'χειρῶν', 'παρελθὼν δὲ Λυσίας ὁ χιλίαρχος μετὰ πολλῆς βίας ἐκ τῶν χειρῶν ἡμῶν ἀπήγαγε', 'tr'),
  ((select id from greek_words where strongs_number = 'G3165'), 'Acts 24:7', 'Acts', 24, 7, 'ἡμῶν', 12, 'G3165', 'P-1GP', 'ἡμῶν', 'παρελθὼν δὲ Λυσίας ὁ χιλίαρχος μετὰ πολλῆς βίας ἐκ τῶν χειρῶν ἡμῶν ἀπήγαγε', 'tr'),
  ((select id from greek_words where strongs_number = 'G520'), 'Acts 24:7', 'Acts', 24, 7, 'ἀπήγαγε', 13, 'G520', 'V-2AAI-3S', 'ἀπήγαγε', 'παρελθὼν δὲ Λυσίας ὁ χιλίαρχος μετὰ πολλῆς βίας ἐκ τῶν χειρῶν ἡμῶν ἀπήγαγε', 'tr'),
  ((select id from greek_words where strongs_number = 'G2532'), 'Acts 28:29', 'Acts', 28, 29, 'Καὶ', 1, 'G2532', 'CONJ', 'Καὶ', 'Καὶ ταῦτα αὐτοῦ εἰπόντος ἀπῆλθον οἱ Ἰουδαῖοι πολλὴν ἔχοντες ἐν ἑαυτοῖς συζήτησιν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3778'), 'Acts 28:29', 'Acts', 28, 29, 'ταῦτα', 2, 'G3778', 'D-APN', 'ταῦτα', 'Καὶ ταῦτα αὐτοῦ εἰπόντος ἀπῆλθον οἱ Ἰουδαῖοι πολλὴν ἔχοντες ἐν ἑαυτοῖς συζήτησιν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G846'), 'Acts 28:29', 'Acts', 28, 29, 'αὐτοῦ', 3, 'G846', 'P-GSM', 'αὐτοῦ', 'Καὶ ταῦτα αὐτοῦ εἰπόντος ἀπῆλθον οἱ Ἰουδαῖοι πολλὴν ἔχοντες ἐν ἑαυτοῖς συζήτησιν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G2036'), 'Acts 28:29', 'Acts', 28, 29, 'εἰπόντος', 4, 'G2036', 'V-2AAP-GSM', 'εἰπόντος', 'Καὶ ταῦτα αὐτοῦ εἰπόντος ἀπῆλθον οἱ Ἰουδαῖοι πολλὴν ἔχοντες ἐν ἑαυτοῖς συζήτησιν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G565'), 'Acts 28:29', 'Acts', 28, 29, 'ἀπῆλθον', 5, 'G565', 'V-2AAI-3P', 'ἀπῆλθον', 'Καὶ ταῦτα αὐτοῦ εἰπόντος ἀπῆλθον οἱ Ἰουδαῖοι πολλὴν ἔχοντες ἐν ἑαυτοῖς συζήτησιν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Acts 28:29', 'Acts', 28, 29, 'οἱ', 6, 'G3588', 'T-NPM', 'οἱ', 'Καὶ ταῦτα αὐτοῦ εἰπόντος ἀπῆλθον οἱ Ἰουδαῖοι πολλὴν ἔχοντες ἐν ἑαυτοῖς συζήτησιν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G2453'), 'Acts 28:29', 'Acts', 28, 29, 'Ἰουδαῖοι', 7, 'G2453', 'A-NPM-PG', 'Ἰουδαῖοι', 'Καὶ ταῦτα αὐτοῦ εἰπόντος ἀπῆλθον οἱ Ἰουδαῖοι πολλὴν ἔχοντες ἐν ἑαυτοῖς συζήτησιν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G4183'), 'Acts 28:29', 'Acts', 28, 29, 'πολλὴν', 8, 'G4183', 'A-ASF', 'πολλὴν', 'Καὶ ταῦτα αὐτοῦ εἰπόντος ἀπῆλθον οἱ Ἰουδαῖοι πολλὴν ἔχοντες ἐν ἑαυτοῖς συζήτησιν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G2192'), 'Acts 28:29', 'Acts', 28, 29, 'ἔχοντες', 9, 'G2192', 'V-PAP-NPM', 'ἔχοντες', 'Καὶ ταῦτα αὐτοῦ εἰπόντος ἀπῆλθον οἱ Ἰουδαῖοι πολλὴν ἔχοντες ἐν ἑαυτοῖς συζήτησιν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G1722'), 'Acts 28:29', 'Acts', 28, 29, 'ἐν', 10, 'G1722', 'PREP', 'ἐν', 'Καὶ ταῦτα αὐτοῦ εἰπόντος ἀπῆλθον οἱ Ἰουδαῖοι πολλὴν ἔχοντες ἐν ἑαυτοῖς συζήτησιν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G1438'), 'Acts 28:29', 'Acts', 28, 29, 'ἑαυτοῖς', 11, 'G1438', 'F-3DPM', 'ἑαυτοῖς', 'Καὶ ταῦτα αὐτοῦ εἰπόντος ἀπῆλθον οἱ Ἰουδαῖοι πολλὴν ἔχοντες ἐν ἑαυτοῖς συζήτησιν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G4803'), 'Acts 28:29', 'Acts', 28, 29, 'συζήτησιν.¶', 12, 'G4803', 'N-ASF', 'συζήτησιν.¶', 'Καὶ ταῦτα αὐτοῦ εἰπόντος ἀπῆλθον οἱ Ἰουδαῖοι πολλὴν ἔχοντες ἐν ἑαυτοῖς συζήτησιν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Romans 16:24', 'Romans', 16, 24, 'Ἡ', 1, 'G3588', 'T-NSF', 'Ἡ', 'Ἡ χάρις τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ μετὰ πάντων ὑμῶν ἀμήν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G5485'), 'Romans 16:24', 'Romans', 16, 24, 'χάρις', 2, 'G5485', 'N-NSF', 'χάρις', 'Ἡ χάρις τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ μετὰ πάντων ὑμῶν ἀμήν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3588'), 'Romans 16:24', 'Romans', 16, 24, 'τοῦ', 3, 'G3588', 'T-GSM', 'τοῦ', 'Ἡ χάρις τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ μετὰ πάντων ὑμῶν ἀμήν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G2962'), 'Romans 16:24', 'Romans', 16, 24, 'κυρίου', 4, 'G2962', 'N-GSM-T', 'κυρίου', 'Ἡ χάρις τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ μετὰ πάντων ὑμῶν ἀμήν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3165'), 'Romans 16:24', 'Romans', 16, 24, 'ἡμῶν', 5, 'G3165', 'P-1GP', 'ἡμῶν', 'Ἡ χάρις τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ μετὰ πάντων ὑμῶν ἀμήν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G2424'), 'Romans 16:24', 'Romans', 16, 24, 'Ἰησοῦ', 6, 'G2424', 'N-GSM-P', 'Ἰησοῦ', 'Ἡ χάρις τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ μετὰ πάντων ὑμῶν ἀμήν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G5547'), 'Romans 16:24', 'Romans', 16, 24, 'Χριστοῦ', 7, 'G5547', 'N-GSM-T', 'Χριστοῦ', 'Ἡ χάρις τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ μετὰ πάντων ὑμῶν ἀμήν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3326'), 'Romans 16:24', 'Romans', 16, 24, 'μετὰ', 8, 'G3326', 'PREP', 'μετὰ', 'Ἡ χάρις τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ μετὰ πάντων ὑμῶν ἀμήν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G3956'), 'Romans 16:24', 'Romans', 16, 24, 'πάντων', 9, 'G3956', 'A-GPM', 'πάντων', 'Ἡ χάρις τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ μετὰ πάντων ὑμῶν ἀμήν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G4771'), 'Romans 16:24', 'Romans', 16, 24, 'ὑμῶν', 10, 'G4771', 'P-2GP', 'ὑμῶν', 'Ἡ χάρις τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ μετὰ πάντων ὑμῶν ἀμήν.¶', 'tr'),
  ((select id from greek_words where strongs_number = 'G281'), 'Romans 16:24', 'Romans', 16, 24, 'ἀμήν.¶', 11, 'G281', 'INJ-HEB', 'ἀμήν.¶', 'Ἡ χάρις τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ μετὰ πάντων ὑμῶν ἀμήν.¶', 'tr')
on conflict (book, chapter, verse, position) do nothing;

-- Fail closed: the rows must be exactly the declared verses and counts.
do $$
declare
  bad text;
begin
  select string_agg(
           format('%s %s:%s expected %s rows, found %s', e.book, e.chapter, e.verse, e.tokens, coalesce(a.n, 0)),
           '; ' order by e.book, e.chapter, e.verse
         )
    into bad
    from (values
      ('Matthew', 17, 21, 12),
      ('Matthew', 18, 11, 9),
      ('Matthew', 23, 14, 21),
      ('Mark', 7, 16, 6),
      ('Mark', 9, 44, 11),
      ('Mark', 9, 46, 11),
      ('Mark', 11, 26, 17),
      ('Mark', 15, 28, 10),
      ('Luke', 17, 36, 9),
      ('Luke', 23, 17, 8),
      ('John', 5, 4, 27),
      ('Acts', 8, 37, 23),
      ('Acts', 15, 34, 6),
      ('Acts', 24, 7, 13),
      ('Acts', 28, 29, 12),
      ('Romans', 16, 24, 11)
    ) as e(book, chapter, verse, tokens)
    left join (
      select book, chapter, verse, count(*)::int as n
      from greek_occurrences
      where text_base = 'tr'
      group by book, chapter, verse
    ) as a using (book, chapter, verse)
   where a.n is distinct from e.tokens;

  if bad is not null then
    raise exception 'Textus Receptus rows do not match the declared verses: %', bad
      using hint = 'Re-run scripts/extract-textus-receptus.ts --write and apply the regenerated migration, or investigate why a verse has extra or missing rows.';
  end if;

  select string_agg(
           format('%s %s:%s positions %s..%s for %s rows', book, chapter, verse, lo, hi, n),
           '; ' order by book, chapter, verse
         )
    into bad
    from (
      select book, chapter, verse, count(*)::int as n,
             min(position) as lo, max(position) as hi
      from greek_occurrences
      where text_base = 'tr'
      group by book, chapter, verse
      having min(position) <> 1 or max(position) <> count(*) or count(distinct position) <> count(*)
    ) as bad_runs;

  if bad is not null then
    raise exception 'Textus Receptus rows are not contiguous 1..N runs: %', bad
      using hint = 'Every verse must store one row per token, positions 1..N with no repeats (lib/bible/occurrence-coverage.ts enforces the same invariant for the NA corpus).';
  end if;
end $$;

-- greek_words.frequency is intentionally not recomputed here. It counts
-- occurrences across the whole table; the next full run of
-- scripts/load-stepbible-greek.ts recomputes it with these rows included.

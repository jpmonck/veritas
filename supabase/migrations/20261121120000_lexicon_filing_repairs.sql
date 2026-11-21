-- One lexicon lemma repair, and three audited form filings, for the four
-- `contradicted` rows the 2026-11-21 pass left red on a filing defect.
--
-- No occurrence row is rewritten, no Strong's number is remapped, and no
-- verifier rule changes. Each change is one row, and each is justified by the
-- reference work's own headword plus the verse token the row cites. Evidence:
-- `docs/audits/2026-11-21-filing-repairs.md`.
--
-- 1. G5381's lemma is misspelled in this corpus.
--
--    `lexicon_reference_entries` (TBESG) heads the entry `φιλοξενία`
--    ("hospitality", "love of strangers, hospitality: Rom.12:13, Heb.13:2"),
--    derived from `φιλόξενος`, and the two occurrence rows print
--    `φιλοξενίας` (Hebrews 13:2) and `φιλοξενίαν` (Romans 12:13) — both with ξ.
--    The corpus filed the lemma as `φιλονεξία` / `philonexia`, a ν/ξ
--    transposition of the reference work's own headword. That is a typo in the
--    filed form, not a variant reading, and it is the only σ/ξ difference in
--    the whole G5381 row. The definition ("hospitableness") and derivation
--    (from G5382 φιλόξενος) already name the correct word.
--
--    The guard leaves the row alone if the misspelling is ever corrected by
--    another pass, so this statement is idempotent and cannot clobber a later
--    editorial decision.
--
-- 2-4. Three asserted forms the written-form index cannot reach, each authored
--      by the same reference work as the *alternate spelling of the entry's own
--      headword*. `lexicon_form_filings` is the table built for exactly this
--      shape: an exact, audited mapping from a form a study asserts to the
--      entry the corpus files it under. It is evidence unioned with the index,
--      never an override, so it cannot remove an index answer.
--
--      · φαιλόνης → G5341. TBESG heads G5341 `φελόνης, φαιλόνης` and writes
--        "φελόνης (Rec. φαιλ-)" for 2Ti.4:13; the verse token is `φαιλόνην`,
--        filed under G5341. The citation is the verse's own spelling in the
--        nominative.
--      · λεγεῶνα → G3003. TBESG heads G3003 `λεγεών` and writes
--        "λεγιών (Rec. -εών) ... Mrk.5:9, 15"; the corpus lemma is already
--        `λεγεών` and the verse token is `λεγιῶνα`, filed under G3003. The
--        citation is a case cell of the corpus's own lemma.
--      · πραΰτης → G4236. TBESG heads G4236 `πραότης` and its body reads
--        "πρᾳότης, πραότης, see: πραΰτης ... late form of πραοτης", listing
--        2Co.10:1, 2Ti.2:25 and Jas.3:13 — the three verses whose tokens this
--        corpus files under G4236. G4240 (`πραΰτης`) carries the *same*
--        duplicate entry in the same reference work, so the index already
--        answers G4240 for the asserted form; the filing adds G4236 and the
--        union therefore reports two entries. That is deliberate: the two
--        numbers are one lexeme, and the verifier's `ambiguous` outcome
--        (`unresolved`, never `supported`) is the honest grade. No number is
--        remapped and no occurrence row is touched.
--
-- Idempotent: a guarded UPDATE, `on conflict do nothing`.

update public.greek_words
set lemma = 'φιλοξενία',
    transliteration = 'philoxenia',
    updated_at = now()
where strongs_number = 'G5381'
  and lemma = 'φιλονεξία';

insert into public.lexicon_form_filings (language, asserted_form, strongs_number, reason) values
  (
    'greek',
    'φαιλόνης',
    'G5341',
    '2 Timothy 4:13 writes the cloak as φαιλόνην, filed under G5341; TBESG heads that entry "φελόνης, φαιλόνης" and glosses "φελόνης (Rec. φαιλ-)". The citation is the verse''s own spelling in the nominative, not a different word.'
  ),
  (
    'greek',
    'λεγεῶνα',
    'G3003',
    'Mark 5:15 writes λεγιῶνα, filed under G3003 whose corpus lemma is λεγεών; TBESG heads G3003 λεγεών and writes "λεγιών (Rec. -εών) ... Mrk.5:9, 15". λεγεῶνα is the accusative singular of the corpus''s own lemma, a case cell the written-form index cannot reach because no verse prints it.'
  ),
  (
    'greek',
    'πραΰτης',
    'G4236',
    '2 Corinthians 10:1, 2 Timothy 2:25 and James 3:13 assert πραΰτης; their tokens (πραΰτητος / πραΰτητι) this corpus files under G4236, whose TBESG entry heads πραότης and reads "see: πραΰτης ... late form of πραοτης", listing those verses. G4240 carries the same duplicate entry, so the index already answers G4240 and this filing makes the identity ambiguous — the verifier grades unresolved, never supported. No Strong''s number is remapped.'
  )
on conflict do nothing;

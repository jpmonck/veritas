-- Bucket 4 of the 2026-11-18 contradicted-219 triage: the Greek citation forms
-- the written-form index cannot reach.
--
-- `docs/audits/2026-11-18-lexicon-bucket4.md` adjudicated the 29 rows bucket 4
-- called lexicon/data defects. Fourteen of them are one shape, and it is the
-- shape `20261117230000_lexicon_form_filings.sql` was built for: the study
-- writes the lexicon's **citation form**, the corpus stores a different
-- spelling of that entry's lemma, and the verse prints an inflected form. No
-- occurrence row spells the citation form, so `lexicon_forms_for` answers
-- "no entry" and `corpusLexeme` in `lib/verification/verify.ts` reports the
-- claim `absent` — a correct claim, contradicted.
--
-- The proof for each row is the same three-part test, run live on 2026-11-18:
--
--   · what the study asserts      (the payload's `word_studies[].word` or the
--                                  parenthetical in `insights[]`);
--   · what the corpus files it under (`greek_words.strongs_number` with its own
--                                  `lemma` spelling, and the verse's token);
--   · both are one lexeme, and the difference is the spelling convention
--                                  between Strong's/TAGNT and the study.
--
-- Nothing here re-keys an occurrence row. A filing is evidence, never an
-- override: `lexicon_forms_for` unions it with the occurrence index, so a form
-- the index already resolves keeps its answer. That is why the three rows whose
-- asserted form *does* resolve are absent from this list — `πραΰτης` resolves
-- to G4240, `προεῖπον` to G4277 and `τελῶναι` to G5057, so a filing would make
-- them ambiguous rather than prove them (see the audit doc).
--
-- Table seeded by `20261117230000_lexicon_form_filings.sql`; extended by
-- `20261117235500_lexicon_form_filings_aiv15.sql`.
--
-- Idempotent: `insert ... on conflict do nothing` on
-- `(language, asserted_form, strongs_number)`.

insert into public.lexicon_form_filings (language, asserted_form, strongs_number, reason) values
  (
    'greek',
    'γαμίζω',
    'G1061',
    '1 Corinthians 7:38 and Matthew 24:38 study γαμίζω ("give in marriage"); the entry is G1061, whose corpus lemma this table spells γαμίσκω, and the verses print γαμίζων / γαμίζοντες. Strong''s heads G1061 γαμίζω, so the written-form index answers "no entry" for a correct claim.'
  ),
  (
    'greek',
    'στρατεύω',
    'G4754',
    '1 Timothy 1:18 study στρατεύω ("wage war"); the entry is G4754, whose lemma this corpus spells στρατεύομαι (deponent citation), and the verse prints στρατεύῃ. No occurrence row spells the active citation form.'
  ),
  (
    'greek',
    'λακέω',
    'G2997',
    'Acts 1:18 study λακέω ("burst asunder"); the entry is G2997, whose TAGNT lemma is λάσχω, and the verse prints ἐλάκησεν (aorist of λακέω). Strong''s heads G2997 λακέω, so the index misses the headword by the -κ-/-σχ- spelling split.'
  ),
  (
    'greek',
    'πίμπλημι',
    'G4130',
    'Acts 9:17 study πίμπλημι ("be filled"); the entry is G4130, whose corpus lemma is πλήθω, and the verse prints πλησθῇς. Strong''s G4130 heads πλήθω and names πίμπλημι as its alternate form; the study wrote the alternate.'
  ),
  (
    'greek',
    'κράβαττος',
    'G2895',
    'Mark 2:9 study κράβαττος ("pallet"); the entry is G2895, whose corpus lemma is κράββατος, and the verse prints κράβαττόν. The corpus itself files both spellings under the number (κράβαττον at Mark 2:12, κράββατον at John 5:12), so only the headword is unreachable.'
  ),
  (
    'greek',
    'μαμωνᾶς',
    'G3126',
    'Matthew 6:24 and Luke 16:9 study μαμωνᾶς ("mammon"); the entry is G3126, whose corpus lemma is μαμμωνᾶς, and the verses print μαμωνᾷ / μαμωνᾶ. The single/double mu is a source spelling convention, not a different word.'
  ),
  (
    'greek',
    'βατταλογέω',
    'G945',
    'Matthew 6:7 states "The rare verb βατταλογέω (hapax in the NT)"; the entry is G945, whose corpus lemma is βαττολογέω, and the verse prints βατταλογήσητε. The study''s -ττα- spelling is the one the verse itself uses.'
  ),
  (
    'greek',
    'ἄρσην',
    'G730',
    'Romans 1:27 study ἄρσην ("male"); the entry is G730, whose corpus lemma is ἄῤῥην (rough breathing and doubled rho), and the verse prints ἄρσενες / ἄρσεσιν. The corpus files ἄρσεν, ἄρσενα, ἄρσενες under G730, so only the smooth-breathing citation form is unreachable.'
  ),
  (
    'greek',
    'τετρααρχέω',
    'G5075',
    'Luke 3:1 study τετρααρχέω ("be tetrarch"); the entry is G5075, whose corpus lemma is τετραρχέω, and the verse prints τετρααρχοῦντος. The -ααρχ- spelling is the one this edition prints.'
  ),
  (
    'greek',
    'διελογίζομαι',
    'G1260',
    'Mark 8:16 study διελογίζομαι ("reason among themselves"); the entry is G1260, whose corpus lemma is διαλογίζομαι, and the verse prints διελογίζοντο. The corpus files διελογίζετο and διελογίζοντο under G1260 alongside διαλογίζεσθε, so the compounded citation form is the only unreachable spelling.'
  ),
  (
    'greek',
    'προεφητεύω',
    'G4395',
    'Jude 1:14 study προεφητεύω ("prophesy"); the entry is G4395, whose corpus lemma is προφητεύω, and the verse prints προεφήτευσεν. The study wrote the prothetic-augment citation some lexicons print for the compound.'
  ),
  (
    'greek',
    'στασιαστής',
    'G4955',
    'Mark 15:7''s insight states "The term στασιαστής (sustasiastēs)"; the entry is G4955, whose Strong''s/TBESG headword is the compound συστασιαστής, and the verse prints στασιαστῶν. LSJ heads the number στασιαστής, so the simplex citation is a correct name for the entry the verse carries.'
  ),
  (
    'greek',
    'συστασιαστής',
    'G4955',
    'Mark 15:7''s word study asserts συστασιαστής, the Strong''s and TBESG headword for G4955 ("a fellow-insurgent"; TBESG gloss "insurrectionist"). The verse prints στασιαστῶν, the simplex form, and no occurrence row spells the compound headword, so the headword itself is unreachable.'
  )
on conflict do nothing;

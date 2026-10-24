import type { CourseLesson, LessonCheck, LessonStep } from './types'

function read(chapter: number): string {
  return `/word/read?book=${encodeURIComponent('Romans')}&chapter=${chapter}&translation=ESV`
}

function romans(spec: {
  slug: string
  title: string
  aim: string
  practices: string[]
  reference: string
  chapter: number
  noteTitle: string
  note: string
  /** Additional notes after the main one, for a numbered-textual caveat. */
  extraNotes?: { title: string; body: string }[]
  steps: LessonStep[]
  checks: LessonCheck[]
}): CourseLesson {
  return {
    slug: spec.slug,
    title: spec.title,
    aim: spec.aim,
    practices: spec.practices,
    passage: { reference: spec.reference, href: read(spec.chapter) },
    status: 'ready',
    stageId: 'corpus',
    notes: [{ title: spec.noteTitle, body: spec.note }, ...(spec.extraNotes ?? [])],
    steps: spec.steps,
    checks: spec.checks,
  }
}

/**
 * The second body of the Greek Corpus stage.
 *
 * Jonah is Swete's Septuagint: translation Greek, narrative, moving by καί.
 * Romans is a Greek letter written as an argument, moving by γάρ and δέ. The
 * lessons below quote the New Testament text in STEPBible TAGNT, the same
 * witness the Reader, Syntax, Exegesis, Research, and Workbench stages use, so
 * every form is audited in the `greek` row of check:fidelity while the Jonah
 * lessons stay in `greek-lxx`. The point of the stage is the comparison, and
 * each lesson names it explicitly.
 */
export const greekCorpusRomansLessons: CourseLesson[] = [
  romans({
    slug: 'corpus-romans-letter-opening',
    title: 'A letter opens, where a story began',
    aim: 'Read Romans 1:1–7 as one sentence whose main clause waits for the greeting, and compare it with Jonah’s opening line.',
    practices: ['Παῦλος δοῦλος Χριστοῦ Ἰησοῦ', 'The main clause arrives at χάρις ὑμῖν καὶ εἰρήνη'],
    reference: 'Romans 1:1–7',
    chapter: 1,
    noteTitle: 'Apposition before the verb',
    note: 'Jonah begins Καὶ ἐγένετο λόγος Κυρίου πρὸς Ἰωνᾶν: a conjunction, a verb of becoming, and the story is moving. Romans begins with a name and a slave, then a stack of descriptions — κλητὸς ἀπόστολος ἀφωρισμένος, τοῦ γενομένου, τοῦ ὁρισθέντος — and no main verb until χάρις ὑμῖν καὶ εἰρήνη in verse 7. The letter’s first sentence is its argument in miniature: the gospel was promised, the Son is described, the nations are included. Greek letter openings often delay the greeting this way; Hebrew narrative does not.',
    steps: [
      {
        title: 'The sender and his slave',
        body: 'Παῦλος names the sender. δοῦλος Χριστοῦ Ἰησοῦ is an apposition, not a verb. κλητὸς ἀπόστολος is a second apposition. The sentence still has no main verb.',
        lines: [
          {
            form: 'Παῦλος δοῦλος Χριστοῦ Ἰησοῦ',
            sound: 'POW-los DOO-los khrees-TOO ee-ay-SOO',
            gloss: 'Paul, a slave of Christ Jesus',
            note: 'Apposition. No verb yet.',
            href: '/lexicon/G1401',
          },
          {
            form: 'κλητὸς ἀπόστολος ἀφωρισμένος εἰς εὐαγγέλιον θεοῦ',
            sound: 'klay-TOS a-POS-to-los a-fo-reez-ME-nos ice ev-an-GHE-lee-on the-OO',
            gloss: 'called an apostle, set apart for the gospel of God',
            note: 'Two more descriptions of Paul. ἀφωρισμένος is a participle agreeing with him.',
            href: '/lexicon/G652',
          },
        ],
      },
      {
        title: 'The greeting at last',
        body: 'The main clause is χάρις ὑμῖν καὶ εἰρήνη. Everything before it has described God, the Son, and Paul. Jonah 1:1 has no such delay: Καὶ ἐγένετο is already the main verb.',
        lines: [
          {
            form: 'χάρις ὑμῖν καὶ εἰρήνη',
            sound: 'KHA-ris hee-MEEN kahee ay-RAY-nay',
            gloss: 'grace to you and peace',
            note: 'The main clause of the sentence. The verb is omitted; a Greek greeting often leaves εἰμί or εἴη unwritten.',
            href: '/lexicon/G5485',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Where does the main clause of Romans 1:1–7 finally arrive?', answer: 'At χάρις ὑμῖν καὶ εἰρήνη in verse 7. Everything before it describes the sender, the gospel, and the Son.' },
      { prompt: 'How does Jonah 1:1 begin, and how is that different?', answer: 'Καὶ ἐγένετο λόγος Κυρίου. A conjunction and a narrative verb, where Romans opens with a name and appositives.' },
      { prompt: 'What does ἀφωρισμένος describe?', answer: 'Paul, set apart for the gospel. It is a participle agreeing with Παῦλος.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-not-ashamed',
    title: 'Not ashamed, for it is power',
    aim: 'Follow the two γάρ clauses that turn the gospel into an argument, and read the Habakkuk citation they land on.',
    practices: ['οὐ γὰρ ἐπαισχύνομαι τὸ εὐαγγέλιον', 'The citation ὁ δὲ δίκαιος ἐκ πίστεως ζήσεται'],
    reference: 'Romans 1:16–17',
    chapter: 1,
    noteTitle: 'γάρ, twice',
    note: 'Jonah’s clauses are strung with καί: καὶ ἐγένετο, καὶ ἀνέστη, καὶ κατέβη. Paul argues with γάρ. οὐ γὰρ ἐπαισχύνομαι introduces the claim; δύναμις γὰρ θεοῦ ἐστιν gives the reason; the citation ὁ δὲ δίκαιος ἐκ πίστεως ζήσεται gives the proof. The citation is Habakkuk 2:4 in the Greek of the Septuagint. The same three words ἐκ πίστεως will carry the argument through chapter 4.',
    steps: [
      {
        title: 'The claim and its reason',
        body: 'The first γάρ attaches a reason to what precedes. The second γάρ gives the reason for the first claim. Neither clause is narrative.',
        lines: [
          {
            form: 'οὐ γὰρ ἐπαισχύνομαι τὸ εὐαγγέλιον',
            sound: 'oo gar e-pice-KHOO-no-mahee to ev-an-GHE-lee-on',
            gloss: 'for I am not ashamed of the gospel',
            note: 'γάρ attaches the reason to what comes before.',
            href: '/lexicon/G1870',
          },
          {
            form: 'δύναμις γὰρ θεοῦ ἐστιν εἰς σωτηρίαν',
            sound: 'DOO-na-mis gar the-OO ES-tin ice so-tay-REE-an',
            gloss: 'for it is the power of God for salvation',
            note: 'The second γάρ gives the reason for not being ashamed.',
            href: '/lexicon/G1411',
          },
        ],
      },
      {
        title: 'The proof text',
        body: 'καθὼς γέγραπται introduces scripture. The quotation is Habakkuk 2:4. ἐκ πίστεως is the phrase the argument will repeat.',
        lines: [
          {
            form: 'καθὼς γέγραπται',
            sound: 'ka-THOS GHE-ghrap-tay',
            gloss: 'as it is written',
            note: 'The standard formula for citing scripture.',
            href: '/lexicon/G1125',
          },
          {
            form: 'ὁ δὲ δίκαιος ἐκ πίστεως ζήσεται',
            sound: 'ho de DEE-kai-os ek PIS-te-os ZAY-se-tai',
            gloss: 'the righteous one shall live from faith',
            note: 'Habakkuk 2:4. The citation closes the paragraph.',
            href: '/lexicon/G1342',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What work does γάρ do twice in Romans 1:16–17?', answer: 'It gives a reason: Paul is not ashamed because the gospel is God’s power, and that power is for salvation.' },
      { prompt: 'How does Paul’s connective differ from Jonah’s?', answer: 'Jonah strings clauses with καί; Paul argues with γάρ.' },
      { prompt: 'What is the source of ὁ δὲ δίκαιος ἐκ πίστεως ζήσεται?', answer: 'Habakkuk 2:4, quoted in its Greek form.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-invisible-things',
    title: 'What is seen of the invisible',
    aim: 'Compare Paul’s εἰς τό with the infinitive, which names a result here, with the LXX’s τοῦ with the infinitive, which names a purpose.',
    practices: ['εἰς τὸ εἶναι αὐτοὺς ἀναπολογήτους', 'τοῦ φυγεῖν in Jonah 1:3'],
    reference: 'Romans 1:18–20',
    chapter: 1,
    noteTitle: 'Result, not purpose',
    note: 'The Jonah lessons met τοῦ with the genitive infinitive as purpose: ἀνέστη Ἰωνᾶς τοῦ φυγεῖν, he rose to flee (1:3); τοῦ κουφισθῆναι, to lighten the ship (1:5). Paul uses a different case: εἰς τὸ εἶναι αὐτοὺς ἀναπολογήτους, so that they are without excuse. Here εἰς τό with the accusative infinitive names the result. The same page of Greek shows both constructions, and the case of the article is the difference.',
    steps: [
      {
        title: 'The passive verb',
        body: 'ἀποκαλύπτεται is present passive: it is being revealed. The participle κατεχόντων is genitive plural, agreeing with ἀνθρώπων.',
        lines: [
          {
            form: 'Ἀποκαλύπτεται γὰρ ὀργὴ θεοῦ',
            sound: 'a-po-ka-LOOP-te-tai gar or-GHAY the-OO',
            gloss: 'for the wrath of God is revealed',
            note: 'Present passive.',
            href: '/lexicon/G601',
          },
          {
            form: 'τῶν τὴν ἀλήθειαν ἐν ἀδικίᾳ κατεχόντων',
            sound: 'ton tayn a-LAY-thay-an en a-dee-KEE-a ka-te-KHON-ton',
            gloss: 'who suppress the truth in unrighteousness',
            note: 'Genitive participle agreeing with ἀνθρώπων.',
            href: '/lexicon/G2722',
          },
        ],
      },
      {
        title: 'Result, not purpose',
        body: 'εἰς τὸ εἶναι is an articular infinitive. Compare τοῦ φυγεῖν in Jonah 1:3: there the article is genitive and the sense is purpose. Here the article is accusative after εἰς and the sense is result.',
        lines: [
          {
            form: 'εἰς τὸ εἶναι αὐτοὺς ἀναπολογήτους',
            sound: 'ice to EE-nai ow-TOOS a-na-po-lo-GHAY-toos',
            gloss: 'so that they are without excuse',
            note: 'εἰς τό + accusative infinitive: result. Compare τοῦ + genitive infinitive for purpose.',
            href: '/lexicon/G379',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What does εἰς τὸ εἶναι name here?', answer: 'A result: so that they are without excuse.' },
      { prompt: 'What does τοῦ φυγεῖν name in Jonah 1:3?', answer: 'Purpose: Jonah rose in order to flee.' },
      { prompt: 'What case is the article in each construction?', answer: 'εἰς τό is accusative; τοῦ is genitive.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-now-revealed',
    title: 'But now, apart from law',
    aim: 'Read νυνί δέ as the turn of the argument, and follow one sentence from δικαιοσύνη to ἱλαστήριον.',
    practices: ['νυνὶ δὲ χωρὶς νόμου', 'The perfect πεφανέρωται'],
    reference: 'Romans 3:21–26',
    chapter: 3,
    noteTitle: 'The turn of the argument',
    note: 'νυνί δέ marks the turn: but now. The noun δικαιοσύνη θεοῦ is the subject of πεφανέρωται, a perfect passive: it stands revealed. The sentence then runs through a participle (δικαιούμενοι), a relative clause (ὃν προέθετο), and a predicate noun (ἱλαστήριον) before it reaches its period. Jonah’s sentences move by καί and aorist verbs; this one moves by subordination.',
    steps: [
      {
        title: 'The turn',
        body: 'νυνί is stronger than νῦν in this letter’s argument. δέ marks the contrast with what came before.',
        lines: [
          {
            form: 'νυνὶ δὲ χωρὶς νόμου δικαιοσύνη θεοῦ πεφανέρωται',
            sound: 'noo-NEE de kho-REES NO-moo dee-kai-o-SOO-nay the-OO pe-fa-NE-ro-tai',
            gloss: 'but now, apart from law, the righteousness of God has been revealed',
            note: 'Perfect passive πεφανέρωται: it stands revealed.',
            href: '/lexicon/G1343',
          },
        ],
      },
      {
        title: 'Justified freely',
        body: 'δικαιούμενοι is a present passive participle, plural, agreeing with the people being justified. δωρεάν is an adverb: freely. The relative ὃν points back to Christ.',
        lines: [
          {
            form: 'δικαιούμενοι δωρεὰν τῇ αὐτοῦ χάριτι',
            sound: 'dee-kai-OO-me-noi do-re-AN tay ow-TOO KHA-ree-tee',
            gloss: 'being justified freely by his grace',
            note: 'Present passive participle.',
            href: '/lexicon/G1344',
          },
          {
            form: 'ὃν προέθετο ὁ θεὸς ἱλαστήριον',
            sound: 'hon pro-E-the-to ho the-OS ee-la-STAY-ree-on',
            gloss: 'whom God put forward as a propitiation',
            note: 'Relative clause. ἱλαστήριον is the predicate noun.',
            href: '/lexicon/G2435',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What does νυνί δέ mark?', answer: 'The turn of the argument: but now, in contrast to what came before.' },
      { prompt: 'What form is πεφανέρωται?', answer: 'Perfect passive: has been revealed, and stands revealed.' },
      { prompt: 'What does the relative ὃν point back to?', answer: 'Christ Jesus, whom God put forward as ἱλαστήριον.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-may-it-never-be',
    title: 'May it never be',
    aim: 'Set Paul’s optative μὴ γένοιτο beside Jonah’s optative ἔλθοι, and hear the same mood do opposite work.',
    practices: ['μὴ γένοιτο, a refusal', 'ἔλθοι in Jonah 2:8, a wish'],
    reference: 'Romans 3:27–31',
    chapter: 3,
    noteTitle: 'One mood, two jobs',
    note: 'Jonah 2:8 prays ἔλθοι πρὸς σὲ ἡ εὐχή μου: may my prayer come. That optative expresses a wish. Paul’s μὴ γένοιτο is also an optative — γένοιτο, from γίνομαι — but it refuses a conclusion: may it never be. The mood is the same; the job is the opposite. The questions around it (Ποῦ οὖν ἡ καύχησις;) are the argument’s machinery.',
    steps: [
      {
        title: 'The questions',
        body: 'Paul asks where boasting has gone. The answer is ἐξεκλείσθη: it was shut out.',
        lines: [
          {
            form: 'Ποῦ οὖν ἡ καύχησις',
            sound: 'poo oon hay KOW-khay-sis',
            gloss: 'where then is boasting?',
            note: 'A rhetorical question. The answer follows.',
            href: '/lexicon/G2746',
          },
          {
            form: 'ἐξεκλείσθη',
            sound: 'ex-e-KLICE-thay',
            gloss: 'it was shut out',
            note: 'Aorist passive.',
            href: '/lexicon/G1576',
          },
        ],
      },
      {
        title: 'The refusal',
        body: 'μὴ γένοιτο answers the suggestion that faith abolishes law. The optative refuses it. ἀλλά turns to the positive claim.',
        lines: [
          {
            form: 'μὴ γένοιτο',
            sound: 'may GHE-noi-to',
            gloss: 'may it never be',
            note: 'Aorist optative of γίνομαι, used to reject a conclusion.',
            href: '/lexicon/G1096',
          },
          {
            form: 'νόμον ἱστάνομεν',
            sound: 'NO-mon his-TA-no-men',
            gloss: 'we establish the law',
            note: 'Present indicative. The positive counterpart to the refusal.',
            href: '/lexicon/G2476',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is γένοιτο, and what does it do?', answer: 'Aorist optative. It refuses the conclusion: may it never be.' },
      { prompt: 'What mood is ἔλθοι in Jonah 2:8, and what does it do?', answer: 'Aorist optative. It expresses a wish: may my prayer come.' },
      { prompt: 'What is the difference between the two uses?', answer: 'Same mood, opposite work: one asks for something, the other rejects something.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-abraham-believed',
    title: 'Abraham believed God',
    aim: 'Watch Paul quote Genesis 15:6 in its Greek form, and let λογίζομαι carry the argument.',
    practices: ['ἐπίστευσεν δὲ Ἀβραὰμ τῷ θεῷ', 'λογίζομαι, the chapter’s keyword'],
    reference: 'Romans 4:1–8',
    chapter: 4,
    noteTitle: 'One quotation, one verb',
    note: 'Paul quotes Genesis 15:6: ἐπίστευσεν δὲ Ἀβραὰμ τῷ θεῷ καὶ ἐλογίσθη αὐτῷ εἰς δικαιοσύνην. The Hebrew is וְהֶאֱמִן בַּיהוָה וַיַּחְשְׁבֶהָ לּוֹ צְדָקָה: Abraham believed in the LORD, and it was reckoned to him as righteousness. The LXX’s verb is λογίζομαι, to reckon or count. Paul returns to that verb in verses 4, 5, 6, 8, 9, 10, 11, and again at 22–24. One quotation supplies the vocabulary for the whole chapter.',
    steps: [
      {
        title: 'The quotation',
        body: 'πιστεύω takes the dative here: Abraham believed God. The second clause is aorist passive: it was reckoned.',
        lines: [
          {
            form: 'ἐπίστευσεν δὲ Ἀβραὰμ τῷ θεῷ',
            sound: 'e-PIS-tev-sen de a-bra-AM to the-O',
            gloss: 'and Abraham believed God',
            note: 'πιστεύω with the dative. Genesis 15:6 in Greek.',
            href: '/lexicon/G4100',
          },
          {
            form: 'καὶ ἐλογίσθη αὐτῷ εἰς δικαιοσύνην',
            sound: 'kahee e-lo-GHEES-thay ow-TO ice dee-kai-o-SOO-nayn',
            gloss: 'and it was reckoned to him as righteousness',
            note: 'Aorist passive of λογίζομαι.',
            href: '/lexicon/G3049',
          },
        ],
      },
      {
        title: 'The verb returns',
        body: 'Paul applies the quotation to the worker and the non-worker. The same verb, λογίζομαι, is repeated.',
        lines: [
          {
            form: 'λογίζεται ἡ πίστις αὐτοῦ εἰς δικαιοσύνην',
            sound: 'lo-GHEE-ze-tai hay PIS-tis ow-TOO ice dee-kai-o-SOO-nayn',
            gloss: 'his faith is reckoned as righteousness',
            note: 'Present middle/passive. The quotation’s verb, applied to the believer.',
            href: '/lexicon/G3049',
          },
          {
            form: 'μακάριοι ὧν ἀφέθησαν αἱ ἀνομίαι',
            sound: 'ma-KA-ree-oi hon a-FE-thay-san hai a-no-MEE-ai',
            gloss: 'blessed are those whose lawless deeds were forgiven',
            note: 'Psalm 32:1 in Greek. ἀφέθησαν is aorist passive.',
            href: '/lexicon/G3107',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What verse does Paul quote in Romans 4:3?', answer: 'Genesis 15:6: Abraham believed God, and it was reckoned to him as righteousness.' },
      { prompt: 'What is the Greek verb for reckoned, and what does it carry?', answer: 'λογίζομαι. It is the quotation’s verb and the chapter’s keyword.' },
      { prompt: 'What Hebrew verb stands behind λογίζομαι in Genesis 15:6?', answer: 'חשב, to reckon or count.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-sign-and-seal',
    title: 'A sign, and a seal',
    aim: 'Read σημεῖον … σφραγῖδα as two nouns in apposition, and compare Paul’s ἐν with the LXX’s ἐν.',
    practices: ['σημεῖον ἔλαβεν περιτομῆς σφραγῖδα', 'ἐν περιτομῇ ὄντι, a state not a place'],
    reference: 'Romans 4:9–12',
    chapter: 4,
    noteTitle: 'The same preposition, another job',
    note: 'In Romans 4:11 Paul writes σημεῖον ἔλαβεν περιτομῆς σφραγῖδα: he received the sign of circumcision, a seal. The second noun restates the first. The phrase ἐν περιτομῇ ὄντι in verse 10 is a state, not a place: while he was in circumcision. Jonah’s ἐν is locative — ἐν τῇ κοιλίᾳ τοῦ κήτους, in the belly of the monster. The preposition is the same and the case is the same; the sense is different.',
    steps: [
      {
        title: 'In circumcision or in uncircumcision',
        body: 'The question is when the reckoning happened. The answer is a state, expressed by ἐν with the dative.',
        lines: [
          {
            form: 'ἐν περιτομῇ ὄντι ἢ ἐν ἀκροβυστίᾳ',
            sound: 'en pe-ree-to-MAY ON-tee ay en a-kro-boos-TEE-a',
            gloss: 'while he was in circumcision or in uncircumcision',
            note: 'ἐν + dative of state. ὄντι is the participle of εἰμί.',
            href: '/lexicon/G4061',
          },
        ],
      },
      {
        title: 'Sign and seal',
        body: 'σημεῖον and σφραγῖδα are the same thing named twice. The second is in apposition. Then εἰς τὸ εἶναι names the result: that he might be the father of all who believe.',
        lines: [
          {
            form: 'σημεῖον ἔλαβεν περιτομῆς σφραγῖδα',
            sound: 'say-MAY-on E-la-ven pe-ree-to-MAYS sfra-GHEE-da',
            gloss: 'he received the sign of circumcision, a seal',
            note: 'σφραγῖδα restates σημεῖον.',
            href: '/lexicon/G4592',
          },
          {
            form: 'εἰς τὸ εἶναι αὐτὸν πατέρα πάντων',
            sound: 'ice to EE-nai ow-TON pa-TE-ra PAN-ton',
            gloss: 'so that he might be the father of all',
            note: 'εἰς τό + accusative infinitive, the result construction met in Romans 1:20.',
            href: '/lexicon/G3962',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the relation of σφραγῖδα to σημεῖον?', answer: 'Apposition: the seal restates the sign.' },
      { prompt: 'What does ἐν περιτομῇ ὄντι mean?', answer: 'While he was in circumcision: a state, not a place.' },
      { prompt: 'What does Jonah’s ἐν τῇ κοιλίᾳ τοῦ κήτους name?', answer: 'A place: in the belly of the monster.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-before-god',
    title: 'Before God, who calls',
    aim: 'Read κατέναντι and the participle ὡς ὄντα, and see how Paul names God by what he does.',
    practices: ['κατέναντι with the genitive', 'καλοῦντος τὰ μὴ ὄντα ὡς ὄντα'],
    reference: 'Romans 4:13–17',
    chapter: 4,
    noteTitle: 'The God who calls',
    note: 'The promise came not through law but through the righteousness of faith. Paul grounds it in scripture: κατέναντι οὗ ἐπίστευσεν θεοῦ, before God in whom he believed. κατέναντι is a compound preposition, over against, stronger than the simple ἐνώπιον. The description that follows uses two present participles: τοῦ ζῳοποιοῦντος τοὺς νεκρούς, who gives life to the dead, and καλοῦντος τὰ μὴ ὄντα ὡς ὄντα, who calls the things that are not as though they were. LXX Jonah names God by what he commanded (προσέταξεν); Paul names him by what he continually does.',
    steps: [
      {
        title: 'Not through law',
        body: 'The promise is the subject. διὰ νόμου and διὰ δικαιοσύνης πίστεως are the two alternatives.',
        lines: [
          {
            form: 'οὐ γὰρ διὰ νόμου ἡ ἐπαγγελία',
            sound: 'oo gar dee-A NO-moo hay e-pan-ghe-LEE-a',
            gloss: 'for the promise was not through law',
            note: 'γάρ gives the reason.',
            href: '/lexicon/G1860',
          },
          {
            form: 'διὰ δικαιοσύνης πίστεως',
            sound: 'dee-A dee-kai-o-SOO-nays PIS-te-os',
            gloss: 'through the righteousness of faith',
            note: 'The alternative, with the same preposition.',
            href: '/lexicon/G1343',
          },
        ],
      },
      {
        title: 'Before God',
        body: 'κατέναντι takes the genitive. The two participles describe God’s action.',
        lines: [
          {
            form: 'κατέναντι οὗ ἐπίστευσεν θεοῦ',
            sound: 'ka-TE-nan-tee hoo e-PIS-tev-sen the-OO',
            gloss: 'before God in whom he believed',
            note: 'κατέναντι + genitive.',
            href: '/lexicon/G2713',
          },
          {
            form: 'καλοῦντος τὰ μὴ ὄντα ὡς ὄντα',
            sound: 'ka-LOON-tos ta may ON-ta hos ON-ta',
            gloss: 'who calls the things that are not as though they were',
            note: 'Present participle with ὡς + participle.',
            href: '/lexicon/G2564',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case does κατέναντι take?', answer: 'The genitive: κατέναντι … θεοῦ.' },
      { prompt: 'How do the two participles describe God?', answer: 'As the one who gives life to the dead and calls the things that are not as though they were.' },
      { prompt: 'How does that compare with Jonah’s προστάσσω?', answer: 'Jonah’s God commands each creature; Paul’s God calls what does not exist into being.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-chain-of-hope',
    title: 'Tribulation, endurance, hope',
    aim: 'Follow Paul’s chain of δέ clauses from tribulation to hope, and compare it with Jonah’s chain of καί clauses.',
    practices: ['ἡ θλῖψις ὑπομονήν, ἡ ὑπομονὴ δοκιμήν', 'Each noun becomes the next subject'],
    reference: 'Romans 5:1–5',
    chapter: 5,
    noteTitle: 'A chain, not a list',
    note: 'Jonah 1:3 runs on καί: καὶ ἀνέστη, καὶ κατέβη, καὶ εὗρεν. Each καί adds the next event. Romans 5:3–5 runs on δέ and a repeated noun: ἡ θλῖψις ὑπομονήν, ἡ ὑπομονὴ δοκιμήν, ἡ δὲ δοκιμὴ ἐλπίδα, ἡ δὲ ἐλπὶς οὐ καταισχύνει. The repetition is the argument: each clause takes the last noun as its subject. καταισχύνει is present: hope does not put to shame. The reason is the love of God, poured out.',
    steps: [
      {
        title: 'Peace with God',
        body: 'Δικαιωθέντες is an aorist passive participle, plural: having been justified. εἰρήνην ἔχομεν is the main clause.',
        lines: [
          {
            form: 'Δικαιωθέντες οὖν ἐκ πίστεως',
            sound: 'dee-kai-o-THEN-tes oon ek PIS-te-os',
            gloss: 'therefore, having been justified by faith',
            note: 'Aorist passive participle, plural.',
            href: '/lexicon/G1344',
          },
          {
            form: 'εἰρήνην ἔχομεν πρὸς τὸν θεόν',
            sound: 'ay-RAY-nayn E-kho-men pros ton the-ON',
            gloss: 'we have peace with God',
            note: 'πρός + accusative, as in John 1:1.',
            href: '/lexicon/G1515',
          },
        ],
      },
      {
        title: 'The chain',
        body: 'Each noun becomes the subject of the next clause. The last link is hope, and hope does not shame.',
        lines: [
          {
            form: 'ἡ θλῖψις ὑπομονὴν κατεργάζεται',
            sound: 'hay THLEEP-sis hoo-po-mo-NAYN ka-ter-GHA-ze-tai',
            gloss: 'tribulation produces endurance',
            note: 'The first link.',
            href: '/lexicon/G2347',
          },
          {
            form: 'ἡ δὲ ἐλπὶς οὐ καταισχύνει',
            sound: 'hay de el-PIS oo ka-tahee-SKHOO-nay',
            gloss: 'and hope does not put to shame',
            note: 'The last link. δέ carries the chain.',
            href: '/lexicon/G1680',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What joins the clauses in Romans 5:3–5?', answer: 'δέ, with each noun repeated as the next subject.' },
      { prompt: 'What joins the clauses in Jonah 1:3?', answer: 'καί, adding one event after another.' },
      { prompt: 'What is the ground of the hope?', answer: 'The love of God poured into our hearts through the Holy Spirit.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-one-and-many',
    title: 'One, and the many',
    aim: 'Read ὥσπερ … οὕτως as Paul’s comparison, and let the aorist ἥμαρτον name the act of the many.',
    practices: ['ὥσπερ … οὕτως', 'ἐφ᾽ ᾧ πάντες ἥμαρτον'],
    reference: 'Romans 5:12–19',
    chapter: 5,
    noteTitle: 'The comparison frame',
    note: 'Paul builds the Adam–Christ comparison on ὥσπερ … οὕτως, the Greek pair that renders Hebrew כַּאֲשֶׁר … כֵּן. The comparison is not decorative; it is the argument. In verse 12 ἥμαρτον is aorist: all sinned, the act viewed as a whole. ἐφ᾽ ᾧ is a compressed phrase, inasmuch as or on the ground that. The many (οἱ πολλοί) are set over against the one. Jonah’s comparisons are visual — the ship, the monster, the plant — and run through the narrative; Paul’s is a single grammatical frame.',
    steps: [
      {
        title: 'Through one man',
        body: 'ὥσπερ opens the comparison. εἰσῆλθεν is aorist: entered. ἐφ᾽ ᾧ compresses the ground of the statement.',
        lines: [
          {
            form: 'ὥσπερ δι᾽ ἑνὸς ἀνθρώπου ἡ ἁμαρτία εἰς τὸν κόσμον εἰσῆλθεν',
            sound: 'HOS-per dee he-NOS an-THRO-poo hay ha-mar-TEE-a ice ton KOS-mon ay-SAYL-then',
            gloss: 'just as sin entered the world through one man',
            note: 'ὥσπερ opens the comparison.',
            href: '/lexicon/G5618',
          },
          {
            form: 'ἐφ᾽ ᾧ πάντες ἥμαρτον',
            sound: 'ef HO PAN-tes HAY-mar-ton',
            gloss: 'inasmuch as all sinned',
            note: 'Aorist. ἐφ᾽ ᾧ is a compressed causal phrase.',
            href: '/lexicon/G264',
          },
        ],
      },
      {
        title: 'So also through one',
        body: 'οὕτως answers ὥσπερ. The second half of the comparison lands on οἱ πολλοί.',
        lines: [
          {
            form: 'οὕτως καὶ δι᾽ ἑνὸς δικαιώματος',
            sound: 'HOO-tos kahee dee he-NOS dee-kai-O-ma-tos',
            gloss: 'so also through one act of righteousness',
            note: 'The answer to ὥσπερ.',
            href: '/lexicon/G1345',
          },
          {
            form: 'δίκαιοι κατασταθήσονται οἱ πολλοί',
            sound: 'DEE-kai-oi ka-ta-sta-THAY-son-tai hoy pol-LOI',
            gloss: 'the many will be made righteous',
            note: 'Future passive of καθίστημι.',
            href: '/lexicon/G2525',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What pair of words frames Paul’s comparison?', answer: 'ὥσπερ … οὕτως, just as … so also.' },
      { prompt: 'What tense is ἥμαρτον?', answer: 'Aorist: all sinned, viewed as one act.' },
      { prompt: 'What Hebrew pair does ὥσπερ … οὕτως render?', answer: 'כַּאֲשֶׁר … כֵּן, the comparison frame of the Hebrew Bible.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-buried-with-him',
    title: 'Buried with him',
    aim: 'Compare Paul’s ἵνα purpose clause with the LXX’s τοῦ with the infinitive, on the same page of the argument.',
    practices: ['ἵνα with the aorist subjunctive', 'τοῦ φυγεῖν in Jonah 1:3'],
    reference: 'Romans 6:1–4',
    chapter: 6,
    noteTitle: 'Two ways to say purpose',
    note: 'Jonah 1:3 expresses purpose with the genitive article and infinitive: ἀνέστη Ἰωνᾶς τοῦ φυγεῖν, he rose to flee. Paul expresses purpose with ἵνα and a subjunctive: ἵνα … περιπατήσωμεν, in order that we might walk. Both are purpose; the grammar is different. The chapter’s first question uses ἵνα too — ἐπιμένωμεν … ἵνα ἡ χάρις πλεονάσῃ — and Paul refuses it with μὴ γένοιτο.',
    steps: [
      {
        title: 'The question',
        body: 'ἐπιμένωμεν is a deliberative subjunctive: should we remain? The ἵνα clause states the supposed purpose.',
        lines: [
          {
            form: 'ἐπιμένωμεν τῇ ἁμαρτίᾳ',
            sound: 'e-pee-ME-no-men tay ha-mar-TEE-a',
            gloss: 'should we remain in sin',
            note: 'Deliberative subjunctive.',
            href: '/lexicon/G1961',
          },
          {
            form: 'ἵνα ἡ χάρις πλεονάσῃ',
            sound: 'HEE-na hay KHA-ris ple-o-NA-say',
            gloss: 'in order that grace might abound',
            note: 'ἵνα + aorist subjunctive, purpose.',
            href: '/lexicon/G5485',
          },
        ],
      },
      {
        title: 'Buried, raised, walking',
        body: 'συνετάφημεν is aorist passive: we were buried with him. The ἵνα clause states the purpose of the burial.',
        lines: [
          {
            form: 'συνετάφημεν οὖν αὐτῷ διὰ τοῦ βαπτίσματος',
            sound: 'see-ne-TA-fay-men oon ow-TO dee-A too bap-TEES-ma-tos',
            gloss: 'we were therefore buried with him through baptism',
            note: 'Aorist passive compound verb.',
            href: '/lexicon/G4916',
          },
          {
            form: 'ἵνα … καὶ ἡμεῖς ἐν καινότητι ζωῆς περιπατήσωμεν',
            sound: 'HEE-na kahee hay-MICE en kai-NO-tay-tee dzo-ACE pe-ree-pa-TAY-so-men',
            gloss: 'so that we too might walk in newness of life',
            note: 'ἵνα + aorist subjunctive, purpose. The ellipsis marks the ὥσπερ clause, ὥσπερ ἠγέρθη Χριστὸς ἐκ νεκρῶν … οὕτως, which stands between ἵνα and its apodosis.',
            href: '/lexicon/G4043',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'How does Paul express purpose in Romans 6:4?', answer: 'ἵνα with an aorist subjunctive: so that we might walk.' },
      { prompt: 'How does Jonah 1:3 express purpose?', answer: 'τοῦ with the genitive infinitive: τοῦ φυγεῖν, to flee.' },
      { prompt: 'What does μὴ γένοιτο refuse?', answer: 'The suggestion that grace might be served by remaining in sin.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-instruments',
    title: 'Instruments of righteousness',
    aim: 'Read the imperative and the prohibition, and the ὑπό with the accusative that closes the paragraph.',
    practices: ['μὴ βασιλευέτω, third person', 'παραστήσατε, second person plural'],
    reference: 'Romans 6:12–14',
    chapter: 6,
    noteTitle: 'Who is addressed',
    note: 'Jonah’s imperative was third person: ἀναβήτω, let it come up. Paul addresses the Roman believers directly. μὴ βασιλευέτω is third person — let sin not reign — but παραστήσατε is second person plural aorist imperative: present yourselves. The paragraph closes with two ὑπό phrases: οὐ γάρ ἐστε ὑπὸ νόμον ἀλλὰ ὑπὸ χάριν, you are not under law but under grace. ὑπό with the accusative names the power in charge.',
    steps: [
      {
        title: 'Let sin not reign',
        body: 'The prohibition is third person. μή with the present imperative forbids a continuing action.',
        lines: [
          {
            form: 'μὴ οὖν βασιλευέτω ἡ ἁμαρτία',
            sound: 'may oon ba-see-LEV-e-to hay ha-mar-TEE-a',
            gloss: 'therefore let sin not reign',
            note: 'Third person present imperative with μή.',
            href: '/lexicon/G936',
          },
          {
            form: 'ἐν τῷ θνητῷ ὑμῶν σώματι',
            sound: 'en to thnay-TO hee-MON SO-ma-tee',
            gloss: 'in your mortal body',
            note: 'The sphere of the reign.',
            href: '/lexicon/G2349',
          },
        ],
      },
      {
        title: 'Present yourselves',
        body: 'παραστήσατε is aorist imperative, second person plural. The same verb was παριστάνετε, present imperative, in the prohibition. ὑπὸ νόμον and ὑπὸ χάριν are the two powers.',
        lines: [
          {
            form: 'παραστήσατε ἑαυτοὺς τῷ θεῷ',
            sound: 'pa-ra-STAY-sa-te he-ow-TOOS to the-O',
            gloss: 'present yourselves to God',
            note: 'Aorist imperative, second person plural.',
            href: '/lexicon/G3936',
          },
          {
            form: 'οὐ γάρ ἐστε ὑπὸ νόμον ἀλλ᾽ ὑπὸ χάριν',
            sound: 'oo gar ES-te hoo-PO NO-mon al-LA hoo-PO KHA-rin',
            gloss: 'for you are not under law but under grace',
            note: 'ὑπό + accusative of the power in charge.',
            href: '/lexicon/G5259',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What person and number is παραστήσατε?', answer: 'Second person plural, aorist imperative.' },
      { prompt: 'What does μή with the present imperative forbid?', answer: 'A continuing action: let sin not go on reigning.' },
      { prompt: 'What case does ὑπό take in ὑπὸ χάριν?', answer: 'The accusative. Grace is the power in charge.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-the-good-i-will',
    title: 'The good that I will',
    aim: 'Read Paul’s turn to the first person as argument, and the articular infinitive τὸ θέλειν.',
    practices: ['οἴδαμεν, then ἐγώ', 'τὸ θέλειν, the willing'],
    reference: 'Romans 7:14–20',
    chapter: 7,
    noteTitle: 'The willing as a noun',
    note: 'The paragraph opens with οἴδαμεν, we know, then turns to ἐγώ. The reader met first-person verbs in John and Luke, where someone speaks; here the I is an argument, as Paul reasons about law, flesh, and will. τὸ θέλειν is an articular infinitive, the willing — a thing, not a clause. Verse 19 sets the two verbs side by side: ὃ θέλω ποιῶ ἀγαθόν, the good I will I do not do; ὃ οὐ θέλω κακόν, the evil I do not will I practise. θέλω and ποιῶ carry the paragraph.',
    steps: [
      {
        title: 'The law is spiritual',
        body: 'The paragraph opens in the first person plural, then turns to the singular. The confession that follows is ἐγώ.',
        lines: [
          {
            form: 'Οἴδαμεν γὰρ ὅτι ὁ νόμος πνευματικός ἐστιν',
            sound: 'OY-da-men gar HO-tee ho NO-mos pnev-ma-tee-KOS ES-tin',
            gloss: 'for we know that the law is spiritual',
            note: 'First person plural. The turn to ἐγώ comes in the next clause.',
            href: '/lexicon/G1492',
          },
          {
            form: 'ἐγὼ δὲ σάρκινός εἰμι',
            sound: 'e-GO de SAR-kee-NOS EE-mee',
            gloss: 'but I am fleshly',
            note: 'First person singular. The contrast is between the law and the speaker.',
            href: '/lexicon/G4560',
          },
        ],
      },
      {
        title: 'The willing and the doing',
        body: 'τὸ θέλειν is the articular infinitive: the willing. The two clauses in verse 19 use the same relative ὅ.',
        lines: [
          {
            form: 'τὸ γὰρ θέλειν παράκειταί μοι',
            sound: 'to gar THE-lein pa-RA-kay-TAI moy',
            gloss: 'for the willing lies near me',
            note: 'Articular infinitive, used as a noun.',
            href: '/lexicon/G2309',
          },
          {
            form: 'οὐ γὰρ ὃ θέλω ποιῶ ἀγαθόν',
            sound: 'oo gar ho THE-lo po-YO a-ga-THON',
            gloss: 'for I do not do the good that I will',
            note: 'The first half of the pair.',
            href: '/lexicon/G4160',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is τὸ θέλειν?', answer: 'An articular infinitive used as a noun: the willing.' },
      { prompt: 'What does the turn to ἐγώ do in this paragraph?', answer: 'It carries an argument, not a story: Paul reasons about himself as a test case.' },
      { prompt: 'What two verbs does verse 19 set against each other?', answer: 'θέλω, I will, and ποιῶ, I do.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-genitive-chain',
    title: 'The law of the Spirit of life',
    aim: 'Read a chain of genitives in Romans 8:2, and compare it with the LXX’s genitive chains in Jonah.',
    practices: ['ὁ νόμος τοῦ πνεύματος τῆς ζωῆς', 'ἡ κραυγὴ τῆς κακίας αὐτῆς'],
    reference: 'Romans 8:1–4',
    chapter: 8,
    noteTitle: 'Genitives all the way down',
    note: 'Greek renders a Hebrew construct chain with a chain of genitives. Jonah has ἡ κραυγὴ τῆς κακίας αὐτῆς, the cry of her wickedness, and ἐκ τῆς κοιλίας τοῦ κήτους, out of the belly of the monster. Paul writes ὁ νόμος τοῦ πνεύματος τῆς ζωῆς, the law of the Spirit of life: three nouns in a row, each genitive depending on the one before. The chain is not decoration; it identifies which law sets free. τὸ ἀδύνατον τοῦ νόμου in verse 3 is another genitive, the impossible thing of the law.',
    steps: [
      {
        title: 'No condemnation',
        body: 'οὐδέν is the subject. ἄρα and νῦν mark the inference and the time. The dative phrase describes those in Christ.',
        lines: [
          {
            form: 'οὐδὲν ἄρα νῦν κατάκριμα',
            sound: 'oo-DEN A-ra noon ka-TA-kree-ma',
            gloss: 'there is therefore now no condemnation',
            note: 'οὐδέν is the subject; the verb is omitted.',
            href: '/lexicon/G2631',
          },
          {
            form: 'τοῖς ἐν Χριστῷ Ἰησοῦ',
            sound: 'tice en khrees-TO ee-ay-SOO',
            gloss: 'for those in Christ Jesus',
            note: 'ἐν + dative.',
            href: '/lexicon/G5547',
          },
        ],
      },
      {
        title: 'The chain',
        body: 'Each genitive depends on the noun before it. ἠλευθέρωσέν is aorist: set free.',
        lines: [
          {
            form: 'ὁ γὰρ νόμος τοῦ πνεύματος τῆς ζωῆς',
            sound: 'ho gar NO-mos too PNEV-ma-tos tace dzo-ACE',
            gloss: 'for the law of the Spirit of life',
            note: 'Three nouns, two genitives.',
            href: '/lexicon/G3551',
          },
          {
            form: 'ἠλευθέρωσέν σε ἀπὸ τοῦ νόμου τῆς ἁμαρτίας',
            sound: 'ay-lef-THE-ro-SEN se a-PO too NO-moo tace ha-mar-TEE-as',
            gloss: 'set you free from the law of sin',
            note: 'A second genitive chain, with ἀπό.',
            href: '/lexicon/G1659',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'How many genitives are in ὁ νόμος τοῦ πνεύματος τῆς ζωῆς?', answer: 'Two: τοῦ πνεύματος and τῆς ζωῆς, each depending on the noun before it.' },
      { prompt: 'How does the LXX Jonah use the same pattern?', answer: 'ἡ κραυγὴ τῆς κακίας αὐτῆς and ἡ κοιλία τοῦ κήτους: Hebrew construct chains rendered by Greek genitives.' },
      { prompt: 'What does ἠλευθέρωσέν σε mean?', answer: 'He set you free. Aorist.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-adoption',
    title: 'A spirit of adoption',
    aim: 'Read υἱοθεσία, a word Jonah’s Greek never uses, and the cry Αββα ὁ πατήρ.',
    practices: ['πνεῦμα υἱοθεσίας', 'Αββα ὁ πατήρ, Aramaic and Greek'],
    reference: 'Romans 8:14–17',
    chapter: 8,
    noteTitle: 'A word the LXX Jonah does not have',
    note: 'υἱοθεσία, adoption, is Paul’s word for a legal relation. The LXX Jonah has no such noun: Jonah is called δοῦλος, a slave, and the sailors become worshippers. Paul contrasts πνεῦμα δουλείας, a spirit of slavery, with πνεῦμα υἱοθεσίας, a spirit of adoption. The cry that follows is Aramaic plus Greek: Αββα ὁ πατήρ, Abba, Father. The article ὁ is written, so the Greek is not a bare translation but a second naming.',
    steps: [
      {
        title: 'Led by the Spirit',
        body: 'ὅσοι is the relative: as many as. ἄγονται is present passive: are led. The sentence has no article before υἱοί.',
        lines: [
          {
            form: 'ὅσοι γὰρ πνεύματι θεοῦ ἄγονται',
            sound: 'HO-soi gar PNEV-ma-tee the-OO A-gon-tai',
            gloss: 'for as many as are led by the Spirit of God',
            note: 'πνεύματι is dative of means.',
            href: '/lexicon/G71',
          },
          {
            form: 'οὗτοι υἱοί θεοῦ εἰσιν',
            sound: 'HOO-toi hwee-OI the-OO EE-sin',
            gloss: 'these are sons of God',
            note: 'Predicate nominative, no article. TAGNT prints θεοῦ before εἰσιν.',
            href: '/lexicon/G5207',
          },
        ],
      },
      {
        title: 'Adoption and the cry',
        body: 'ἐλάβετε is aorist: you received. υἱοθεσίας is a genitive. κράζομεν is present: we cry.',
        lines: [
          {
            form: 'ἐλάβετε πνεῦμα υἱοθεσίας',
            sound: 'e-LA-be-te PNEV-ma hwee-o-the-SEE-as',
            gloss: 'you received a spirit of adoption',
            note: 'υἱοθεσία is the noun.',
            href: '/lexicon/G5206',
          },
          {
            form: 'Αββα ὁ πατήρ',
            sound: 'AB-ba ho pa-TAYR',
            gloss: 'Abba, Father',
            note: 'Aramaic Αββα, then the Greek article and noun.',
            href: '/lexicon/G5',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What does υἱοθεσία mean, and how does it contrast with δουλεία?', answer: 'Adoption, over against slavery. Paul sets πνεῦμα δουλείας beside πνεῦμα υἱοθεσίας.' },
      { prompt: 'What is unusual about Αββα ὁ πατήρ?', answer: 'An Aramaic word followed by its Greek equivalent, with the article written.' },
      { prompt: 'What noun does the LXX Jonah use for Jonah’s relation to God?', answer: 'δοῦλος, a slave, in Jonah 1:9.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-who-separates',
    title: 'Who will separate us',
    aim: 'Read the rhetorical questions of Romans 8:31–35 and the participle that answers them.',
    practices: ['τίς ἐγκαλέσει, τίς χωρίσει', 'ὑπερνικῶμεν διὰ τοῦ ἀγαπήσαντος'],
    reference: 'Romans 8:31–39',
    chapter: 8,
    noteTitle: 'Questions the argument asks itself',
    note: 'Jonah’s questions come from speakers inside a story: Τί σὺ ῥέγχεις; What are you doing, sleeper? Paul’s questions are the argument’s own voice: τίς ἐγκαλέσει; τίς ὁ κατακρίνων; τίς ἡμᾶς χωρίσει; Each expects the answer no one. The answer arrives in verse 37 as a participle: διὰ τοῦ ἀγαπήσαντος ἡμᾶς, through the one who loved us. Verse 38 turns to a list joined by οὔτε.',
    steps: [
      {
        title: 'Who can accuse?',
        body: 'τίς is the interrogative. ὁ δικαιῶν is a participle used as a noun: the one who justifies.',
        lines: [
          {
            form: 'τίς ἐγκαλέσει κατὰ ἐκλεκτῶν θεοῦ',
            sound: 'tis en-ga-LE-say ka-TA ek-lek-TON the-OO',
            gloss: 'who will bring a charge against God’s elect?',
            note: 'Future indicative in a rhetorical question.',
            href: '/lexicon/G1458',
          },
          {
            form: 'θεὸς ὁ δικαιῶν',
            sound: 'the-OS ho dee-kai-ON',
            gloss: 'God is the one who justifies',
            note: 'Participial phrase, no verb.',
            href: '/lexicon/G1344',
          },
        ],
      },
      {
        title: 'Who can separate?',
        body: 'χωρίσει is future: will separate. The answer is ὑπερνικῶμεν, we prevail.',
        lines: [
          {
            form: 'τίς ἡμᾶς χωρίσει ἀπὸ τῆς ἀγάπης τοῦ Χριστοῦ',
            sound: 'tis hay-MAS kho-REE-say a-PO tace a-GA-pace too khrees-TOO',
            gloss: 'who will separate us from the love of Christ?',
            note: 'Future indicative; the answer is no one.',
            href: '/lexicon/G5563',
          },
          {
            form: 'ὑπερνικῶμεν διὰ τοῦ ἀγαπήσαντος ἡμᾶς',
            sound: 'hoo-per-nee-KO-men dee-A too a-ga-PAY-san-tos hay-MAS',
            gloss: 'we prevail through the one who loved us',
            note: 'ὑπερνικῶμεν is present; the participle is aorist.',
            href: '/lexicon/G5245',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What answer do Paul’s τίς questions expect?', answer: 'No one. They are rhetorical, and the argument supplies the answer.' },
      { prompt: 'How do they differ from Jonah’s questions?', answer: 'Jonah’s questions are spoken by characters in the story; Paul’s are the argument’s own voice.' },
      { prompt: 'What form is ἀγαπήσαντος?', answer: 'Aorist participle, genitive, with the article: the one who loved us.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-great-sorrow',
    title: 'Great sorrow, and a wish',
    aim: 'Set Paul’s λύπη μεγάλη beside Jonah’s λύπην μεγάλην, and read the relative chain that follows.',
    practices: ['λύπη μοί ἐστιν μεγάλη', 'ηὐχόμην, a wish in the imperfect'],
    reference: 'Romans 9:1–5',
    chapter: 9,
    noteTitle: 'The same noun in two bodies',
    note: 'Jonah 4:1 says Καὶ ἐλυπήθη Ἰωνᾶς λύπην μεγάλην: Jonah was grieved with a great grief, over a plant. Romans 9:2 says λύπη μοί ἐστιν μεγάλη: great sorrow is mine, over his own people. The same noun, λύπη, sits in each body’s own construction — Jonah’s cognate accusative λύπην μεγάλην, Paul’s nominative λύπη … μεγάλη. Paul then adds ηὐχόμην, I could wish, and a chain of relative clauses: ὧν ἡ υἱοθεσία καὶ ἡ δόξα καὶ αἱ διαθῆκαι.',
    steps: [
      {
        title: 'Truth and sorrow',
        body: 'Ἀλήθειαν λέγω ἐν Χριστῷ is a strong assertion. The participle συμμαρτυρούσης agrees with συνειδήσεως.',
        lines: [
          {
            form: 'Ἀλήθειαν λέγω ἐν Χριστῷ',
            sound: 'a-LAY-thay-an LE-go en khrees-TO',
            gloss: 'I am speaking the truth in Christ',
            note: 'The object comes first for emphasis.',
            href: '/lexicon/G225',
          },
          {
            form: 'λύπη μοί ἐστιν μεγάλη',
            sound: 'LOO-pay MOY ES-tin me-GA-lay',
            gloss: 'great sorrow is mine',
            note: 'λύπη, the noun Jonah 4:1 also uses.',
            href: '/lexicon/G3077',
          },
        ],
      },
      {
        title: 'A wish, and a chain',
        body: 'ηὐχόμην is imperfect: I was wishing. The relative ὧν begins a list of privileges, each with the article.',
        lines: [
          {
            form: 'ηὐχόμην γὰρ ἀνάθεμα εἶναι',
            sound: 'ay-KHO-mayn gar a-NA-the-ma EE-nai',
            gloss: 'for I could wish to be accursed',
            note: 'Imperfect of εὔχομαι, a wish.',
            href: '/lexicon/G2172',
          },
          {
            form: 'ὧν ἡ υἱοθεσία καὶ ἡ δόξα',
            sound: 'hon hay hwee-o-the-SEE-a kahee hay DOX-a',
            gloss: 'whose is the adoption and the glory',
            note: 'Relative ὧν with a chain of articles.',
            href: '/lexicon/G5206',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What noun do Romans 9:2 and Jonah 4:1 share?', answer: 'λύπη, sorrow or grief.' },
      { prompt: 'What is the difference between the two constructions?', answer: 'Jonah has the cognate accusative λύπην μεγάλην; Paul has the nominative λύπη … μεγάλη.' },
      { prompt: 'What does ηὐχόμην express?', answer: 'A wish, in the imperfect: I could wish.' },
    ],
  }),
  romans({
    slug: 'corpus-romans-glory',
    title: 'Glory, where Jonah ends with a question',
    aim: 'Read the letter’s closing doxology, and compare the two bodies’ last lines.',
    practices: ['τῷ δυναμένῳ ὑμᾶς στηρίξαι', 'ᾧ ἡ δόξα εἰς τοὺς αἰῶνας'],
    // The doxology's placement is edition-dependent: WEB prints it at
    // 14:24–26, while KJV/ESV/NRSV print it at 16:25–27. The citation leads
    // with the traditional number because `check:fidelity` resolves Greek
    // references against TAGNT, which stores the doxology at 16:25–27 and has
    // no Romans 14:24–26; the parenthetical keeps a WEB reader from reading
    // the label as WEB's own numbering. The chapter and the reader link follow
    // the traditional number, which is where ESV prints it; the note says so.
    reference: 'Romans 16:25–27 (WEB: 14:24–26)',
    chapter: 16,
    noteTitle: 'Two endings',
    note: 'Jonah ends with God’s question: ἐγὼ δὲ οὐ φείσομαι ὑπὲρ Νινευὴ τῆς πόλεως τῆς μεγάλης …; Shall I not pity Nineveh? Romans ends with a doxology: μόνῳ σοφῷ θεῷ διὰ Ἰησοῦ Χριστοῦ, ᾧ ἡ δόξα εἰς τοὺς αἰῶνας. The dative ᾧ is the relative pronoun: to whom be glory. The letter’s last sentence is one long participial frame — τῷ δυναμένῳ ὑμᾶς στηρίξαι … φανερωθέντος δὲ νῦν — and it lands on the doxology. The two endings are a fair summary of the two bodies: a narrative that ends in a question, and an argument that ends in praise.',
    extraNotes: [
      {
        title: 'Where the doxology sits',
        body: 'The doxology is not in the same place in every edition. WEB, the app’s English text, prints it at Romans 14:24–26; KJV, ESV, and NRSV print it at 16:25–27, and the reader link opens ESV. The Greek words are the same; the editions differ over where to place them, so the citation names its numbering rather than pretending there is one answer. Read the passage in the edition you have open, and let the number tell you which ending you are seeing.',
      },
    ],
    steps: [
      {
        title: 'The one who is able',
        body: 'τῷ δυναμένῳ is a dative participle with the article, naming the one to whom the doxology is given. στηρίξαι is an aorist infinitive: to establish.',
        lines: [
          {
            form: 'τῷ δὲ δυναμένῳ ὑμᾶς στηρίξαι',
            sound: 'to de dee-na-ME-no hee-MAS stay-REE-xai',
            gloss: 'to the one who is able to establish you',
            note: 'Dative participle with an aorist infinitive.',
            href: '/lexicon/G1410',
          },
          {
            form: 'κατὰ τὸ εὐαγγέλιόν μου',
            sound: 'ka-TA to ev-an-GHE-lee-ON moo',
            gloss: 'according to my gospel',
            note: 'κατά + accusative.',
            href: '/lexicon/G2098',
          },
        ],
      },
      {
        title: 'Glory',
        body: 'φανερωθέντος is an aorist passive participle, genitive, agreeing with μυστηρίου. The doxology is μόνῳ σοφῷ θεῷ … ᾧ ἡ δόξα.',
        lines: [
          {
            form: 'φανερωθέντος δὲ νῦν',
            sound: 'fa-ne-ro-THEN-tos de noon',
            gloss: 'but now revealed',
            note: 'Aorist passive participle, genitive.',
            href: '/lexicon/G5319',
          },
          {
            form: 'ᾧ ἡ δόξα εἰς τοὺς αἰῶνας',
            sound: 'ho hay DOX-a ice toos ai-ON-as',
            gloss: 'to whom be glory forever',
            note: 'Relative dative. The verb is omitted.',
            href: '/lexicon/G1391',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'How does Jonah end?', answer: 'With God’s question about pity for Nineveh: οὐ φείσομαι ὑπὲρ Νινευή;' },
      { prompt: 'How does Romans end?', answer: 'In KJV/ESV/NRSV it ends with a doxology at 16:25–27: to the only wise God, through Jesus Christ, be glory forever. WEB prints that doxology at 14:24–26 and ends Romans 16 at 16:24 with the grace benediction; WEB 16:25 is only a footnote slot.' },
      { prompt: 'What does ᾧ refer to?', answer: 'God, the only wise God, to whom the glory is given.' },
    ],
  }),
]

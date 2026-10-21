import type { CourseLesson, LessonCheck, LessonStep } from './types'

function read(chapter: number): string {
  return `/word/read?book=${encodeURIComponent('Galatians')}&chapter=${chapter}&translation=ESV`
}

function exegesis(spec: {
  slug: string
  title: string
  aim: string
  practices: string[]
  reference: string
  chapter: number
  noteTitle: string
  note: string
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
    stageId: 'exegesis',
    notes: [{ title: spec.noteTitle, body: spec.note }],
    steps: spec.steps,
    checks: spec.checks,
  }
}

export const greekExegesisLessons: CourseLesson[] = [
  exegesis({
    slug: 'ex-father-who-raised',
    title: 'The Father who raised him',
    aim: 'See that τοῦ ἐγείραντος belongs with πατρὸς, so the Father is the one who raised him.',
    practices: ['The participle sits with the Father', 'A greeting with no finite verb'],
    reference: 'Galatians 1:1',
    chapter: 1,
    noteTitle: 'Which name the raising belongs to',
    note: 'διὰ governs two genitives, Ἰησοῦ Χριστοῦ and θεοῦ πατρὸς. Both names are genitive, so the case by itself does not say who raised him. ἐγείραντος is an aorist participle, and it is genitive too. The article τοῦ stands immediately after πατρὸς and attaches the raising to the Father. The verse has no finite verb. The grave on πατρὸς is an acute that softened because τοῦ follows.',
    steps: [
      {
        title: 'Through Jesus Christ and God the Father',
        body: 'The positive line is διὰ with the genitive. καὶ joins Jesus Christ and God the Father. It does not start a new sentence.',
        lines: [
          {
            form: 'διὰ Ἰησοῦ Χριστοῦ καὶ θεοῦ πατρὸς',
            sound: 'dee-A ee-ay-SOO khris-TOO kahee the-OO pa-TROS',
            gloss: 'through Jesus Christ and God the Father',
            note: 'Both names are genitive after διά.',
            href: '/lexicon/G1223',
          },
        ],
      },
      {
        title: 'The one who raised him',
        body: 'ἐγείραντος is aorist: the raising is a completed act. αὐτὸν is the one who was raised. The article after πατρὸς makes the Father the one who raised him.',
        lines: [
          {
            form: 'πατρὸς τοῦ ἐγείραντος αὐτὸν ἐκ νεκρῶν',
            sound: 'pa-TROS too e-GHEE-ran-tos ow-TON ek ne-KRON',
            gloss: 'the Father who raised him from the dead',
            note: 'Aorist participle. The verse has no finite verb.',
            href: '/lexicon/G1453',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Who raised him, and what shows it?', answer: 'God the Father. τοῦ ἐγείραντος stands with πατρὸς.' },
      { prompt: 'Is ἐγείραντος the main verb?', answer: 'No. It is an aorist participle. Galatians 1:1 has no finite verb.' },
      { prompt: 'Why is the accent on πατρὸς a grave?', answer: 'It is an acute that softened because τοῦ follows.' },
    ],
  }),
  exegesis({
    slug: 'ex-age-that-stands',
    title: 'The age that stands present',
    aim: 'Hear ἐνεστῶτος as a perfect participle: the age has already come to stand as the present one.',
    practices: ['The perfect participle ἐνεστῶτος', 'ἐξέληται sits inside the ὅπως clause'],
    reference: 'Galatians 1:4',
    chapter: 1,
    noteTitle: 'Present, as a finished arrival',
    note: 'English calls it the present evil age. ἐνεστῶτος is the perfect participle of ἐνίστημι: the age has set in and stands as the one now here. The article τοῦ puts both ἐνεστῶτος and πονηροῦ with αἰῶνος. ἐξέληται is aorist middle subjunctive, and it sits inside the ὅπως clause, so it is not an independent main verb. The line still hangs on the aorist participle δόντος, the one who gave himself. Abbott-Smith takes the middle of ἐξαιρέω as rescue.',
    steps: [
      {
        title: 'The age, the one that has set in',
        body: 'Read the article twice. The second τοῦ tells you that “present” and “evil” both describe this age. The perfect says the age is not on its way. It stands as already present.',
        lines: [
          {
            form: 'ἐκ τοῦ αἰῶνος τοῦ ἐνεστῶτος πονηροῦ',
            sound: 'ek too ahee-O-nos too e-nes-TO-tos po-nay-ROO',
            gloss: 'out of the present evil age',
            note: 'Perfect participle: it stands as present.',
            href: '/lexicon/G1764',
          },
        ],
      },
      {
        title: 'The verb inside the ὅπως clause',
        body: 'ἐξέληται means he might rescue us. It is the verb of the ὅπως clause, the purpose of the giving. The giving itself is the participle δόντος, aorist: he gave himself.',
        lines: [
          {
            form: 'τοῦ δόντος ἑαυτὸν ὑπὲρ τῶν ἁμαρτιῶν ἡμῶν ὅπως ἐξέληται ἡμᾶς',
            sound: 'too DON-tos he-ow-TON hoo-PER ton ha-mar-tee-ON hay-MON HO-poce e-XE-lay-tahee hay-MAS',
            gloss: 'who gave himself for our sins, so that he might rescue us',
            note: 'ἐξέληται is inside the ὅπως clause.',
            href: '/lexicon/G1807',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἐνεστῶτος, and what does the English “present” keep?', answer: 'Perfect participle. The age has set in and stands as the present one. English “present” keeps that sense.' },
      { prompt: 'Is ἐξέληται an independent main verb?', answer: 'No. It is aorist middle subjunctive inside the ὅπως clause.' },
    ],
  }),
  exegesis({
    slug: 'ex-transferring-yourselves',
    title: 'You are transferring yourselves',
    aim: 'Hear μετατίθεσθε as present middle: the deserting is underway, and they are in the act.',
    practices: ['Present middle μετατίθεσθε', 'Θαυμάζω is the main verb'],
    reference: 'Galatians 1:6',
    chapter: 1,
    noteTitle: 'A move that is still going on',
    note: 'Θαυμάζω is present: I am amazed. ὅτι gives the content of the amazement, not a purpose. Inside that ὅτι, μετατίθεσθε is present middle. The form puts the action with them: you are transferring yourselves, away from the one who called you and on toward a different gospel. English “you are turning” can sound like a shove from outside. The Greek middle keeps the move in their hands, and the present says it is underway. μετατίθεσθε is not the main verb.',
    steps: [
      {
        title: 'I am amazed that',
        body: 'The sentence’s verb is Θαυμάζω. What he is amazed at follows ὅτι. That ὅτι is content.',
        lines: [
          {
            form: 'Θαυμάζω ὅτι οὕτως ταχέως μετατίθεσθε',
            sound: 'thow-MA-dzo HO-tee HOO-toce ta-KHE-oce me-ta-TEE-thes-the',
            gloss: 'I am amazed that so quickly you are transferring yourselves',
            note: 'Θαυμάζω is the main verb.',
            href: '/lexicon/G2296',
          },
        ],
      },
      {
        title: 'The present middle',
        body: 'μετατίθεσθε is not a past decision told as over. It is present. From ἀπὸ the one who called them, toward εἰς another gospel: the middle is a transfer they are making.',
        lines: [
          {
            form: 'μετατίθεσθε ἀπὸ τοῦ καλέσαντος ὑμᾶς ἐν χάριτι Χριστοῦ εἰς ἕτερον εὐαγγέλιον',
            sound: 'me-ta-TEE-thes-the a-PO too ka-LE-san-tos hoo-MAS en KHA-ree-tee khris-TOO ice HE-te-ron yoo-ang-GHE-lee-on',
            gloss: 'you are transferring yourselves from the one who called you in the grace of Christ to a different gospel',
            note: 'Present middle, inside the ὅτι clause.',
            href: '/lexicon/G3346',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Galatians 1:6?', answer: 'Θαυμάζω. μετατίθεσθε is inside the ὅτι clause.' },
      { prompt: 'What does the present middle add?', answer: 'They are transferring themselves, and the move is underway.' },
      { prompt: 'Is ὅτι purpose?', answer: 'No. It is the content of the amazement.' },
    ],
  }),
  exegesis({
    slug: 'ex-different-not-another',
    title: 'A different gospel, not another',
    aim: 'Keep ἕτερον and ἄλλο as two words. English uses one word, “another,” for both.',
    practices: ['ἕτερον for a different kind', 'ἄλλο for another of the same kind'],
    reference: 'Galatians 1:6–7',
    chapter: 1,
    noteTitle: 'Two words the English folds together',
    note: 'ἕτερον εὐαγγέλιον names a gospel of another kind. The next line says ὃ οὐκ ἔστιν ἄλλο: which is not another one of the same kind. Thayer marks ἕτερος as other of a different kind, and ἄλλος as another besides, of the same kind. ἔστιν is inside the relative ὃ, so it is not the main verb of verse 6. That main verb remains Θαυμάζω. In verse 7 the verb of “there are some who trouble you” is εἰσιν.',
    steps: [
      {
        title: 'A different kind',
        body: 'ἕτερον is the word in the amazement. It says the gospel they are moving toward is different in kind.',
        lines: [
          {
            form: 'ἕτερον εὐαγγέλιον',
            sound: 'HE-te-ron yoo-ang-GHE-lee-on',
            gloss: 'a different gospel',
            note: 'Different in kind.',
            href: '/lexicon/G2087',
          },
        ],
      },
      {
        title: 'Not another of the same kind',
        body: 'ἄλλο is the other word. The relative says this different gospel is not a second gospel of the same kind. ἔστιν belongs to ὃ.',
        lines: [
          {
            form: 'ὃ οὐκ ἔστιν ἄλλο',
            sound: 'ho ook ES-tin AL-lo',
            gloss: 'which is not another',
            note: 'ἔστιν is inside the relative.',
            href: '/lexicon/G243',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between ἕτερον and ἄλλο?', answer: 'ἕτερον is a different kind. ἄλλο is another of the same kind. Thayer keeps those senses apart.' },
      { prompt: 'Which verb is inside the relative ὃ?', answer: 'ἔστιν. The main verb of verse 6 is still Θαυμάζω.' },
    ],
  }),
  exegesis({
    slug: 'ex-let-him-be-anathema',
    title: 'Let that one be anathema',
    aim: 'Keep the curse as the sentence’s act, and hear the preaching inside the ἐὰν clause as present.',
    practices: ['ἔστω is the main verb', 'Present εὐαγγελίζηται inside the ἐὰν clause'],
    reference: 'Galatians 1:8',
    chapter: 1,
    noteTitle: 'The command is the curse',
    note: 'ἀνάθεμα ἔστω puts the curse word first. ἔστω is a third-person imperative: let that one be an accursed thing. That is the main verb. εὐαγγελίζηται is present subjunctive inside the ἐὰν clause: if someone is in the act of preaching. A verb inside the ἐὰν clause is not the main verb. εὐηγγελισάμεθα is aorist, and it sits inside the relative ὃ: beside the gospel we preached, a completed announcement. The English “preach” covers both. The Greek present is an ongoing announcement, and the Greek aorist is the gospel already preached.',
    steps: [
      {
        title: 'If someone is preaching',
        body: 'The ἐὰν clause imagines us, or an angel, in the act of preaching something beside what was preached. The preaching verb is present. The gospel already given is aorist, inside the relative ὃ.',
        lines: [
          {
            form: 'ἐὰν ἡμεῖς ἢ ἄγγελος ἐξ οὐρανοῦ εὐαγγελίζηται ὑμῖν παρ᾽ ὃ εὐηγγελισάμεθα ὑμῖν',
            sound: 'e-AN hay-MICE ay ANG-ghe-los ex oo-ra-NOO yoo-ang-ghe-LEE-dzay-tahee hoo-MIN par ho yoo-ay-ngghe-lee-SA-me-tha hoo-MIN',
            gloss: 'if we or an angel from heaven is preaching to you beside what we preached to you',
            note: 'Present subjunctive inside the ἐὰν clause. Aorist inside the relative.',
            href: '/lexicon/G2097',
          },
        ],
      },
      {
        title: 'Anathema let him be',
        body: 'The sentence lands on the imperative. The curse is named before the verb.',
        lines: [
          {
            form: 'ἀνάθεμα ἔστω',
            sound: 'a-NA-the-ma ES-to',
            gloss: 'let him be anathema',
            note: 'ἔστω is the main verb.',
            href: '/lexicon/G1510',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'ἔστω. εὐαγγελίζηται is inside the ἐὰν clause.' },
      { prompt: 'What tense is the preaching inside the ἐὰν clause, and what is the English sense?', answer: 'Present subjunctive: someone is preaching. The English sense is a gospel being announced beside the one already preached.' },
      { prompt: 'Where does εὐηγγελισάμεθα sit?', answer: 'Inside the relative ὃ. It is aorist: the gospel we preached.' },
    ],
  }),
  exegesis({
    slug: 'ex-if-i-were-pleasing',
    title: 'If I were pleasing people',
    aim: 'Hear ἤρεσκον and ἤμην as imperfects with ἂν: this is contrary to fact.',
    practices: ['Imperfect ἤρεσκον', 'ἂν with ἤμην'],
    reference: 'Galatians 1:10',
    chapter: 1,
    noteTitle: 'An unreal pleasing',
    note: 'The questions use present verbs, πείθω and ζητῶ. The εἰ clause changes tense. ἤρεσκον is imperfect: I were pleasing people. ἤμην is imperfect: I would be. ἂν marks the conclusion as unreal. The English “trying to please” is the sense of that imperfect. The Greek word is the imperfect of ἀρέσκω, pleasing. There is no second verb that means “try.” The grave on ἂν is an acute that softened. εἰ is not ἐὰν. The imperfect with ἂν is the contrary-to-fact pattern. ἤμην is the main verb of the conclusion.',
    steps: [
      {
        title: 'The imperfect in the if',
        body: 'ἔτι ἤρεσκον looks at a continued pleasing. The sentence says this is not the case.',
        lines: [
          {
            form: 'εἰ ἔτι ἀνθρώποις ἤρεσκον',
            sound: 'ee E-tee an-THRO-poice AY-res-kon',
            gloss: 'if I were still pleasing people',
            note: 'Imperfect of ἀρέσκω.',
            href: '/lexicon/G700',
          },
        ],
      },
      {
        title: 'I would not be',
        body: 'Χριστοῦ δοῦλος is the predicate: Christ’s slave. οὐκ ἂν ἤμην is the unreal conclusion.',
        lines: [
          {
            form: 'Χριστοῦ δοῦλος οὐκ ἂν ἤμην',
            sound: 'khris-TOO DOO-los ook an AY-mayn',
            gloss: 'I would not be a slave of Christ',
            note: 'ἤμην is the main verb of the conclusion.',
            href: '/lexicon/G1510',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἤρεσκον, and what does the English “trying” keep?', answer: 'Imperfect, I were pleasing. The English “trying to please” is that sense. The Greek verb is pleasing, with ἂν.' },
      { prompt: 'What is the main verb of the conclusion?', answer: 'ἤμην, imperfect, with ἂν.' },
      { prompt: 'Why is this not an ἐὰν clause?', answer: 'The conjunction is εἰ, with two imperfects and ἂν. It is contrary to fact.' },
    ],
  }),
  exegesis({
    slug: 'ex-no-verb-after-alla',
    title: 'No new verb after the but',
    aim: 'See that ἀλλὰ is followed by a genitive phrase, not by a new finite verb.',
    practices: ['Aorist passive ἐδιδάχθην', 'Genitive ἀποκαλύψεως Ἰησοῦ Χριστοῦ'],
    reference: 'Galatians 1:12',
    chapter: 1,
    noteTitle: 'The positive side names a source',
    note: 'The finite verbs are παρέλαβον, I received, and ἐδιδάχθην, I was taught. Both are aorist. ἐδιδάχθην is passive: the teaching was done to him, a completed event. After ἀλλὰ the Greek does not write another finite verb. It writes δι᾽ ἀποκαλύψεως Ἰησοῦ Χριστοῦ, through a revelation of Jesus Christ. The genitive ties Jesus Christ to the revelation. English often inserts “I received it” on that side. The Greek line adds the genitive and leaves the verb unrepeated.',
    steps: [
      {
        title: 'I was taught',
        body: 'ἐδιδάχθην is aorist passive. The sentence’s receiving and being taught are completed acts.',
        lines: [
          {
            form: 'παρέλαβον αὐτὸ οὔτε ἐδιδάχθην',
            sound: 'pa-RE-la-bon ow-TO OO-te e-dee-DAKH-thayn',
            gloss: 'I received it, nor was I taught it',
            note: 'Both aorist. ἐδιδάχθην is passive.',
            href: '/lexicon/G1321',
          },
        ],
      },
      {
        title: 'Through a revelation',
        body: 'The contrast is a preposition and a genitive. Jesus Christ is genitive with ἀποκαλύψεως.',
        lines: [
          {
            form: 'ἀλλὰ δι᾽ ἀποκαλύψεως Ἰησοῦ Χριστοῦ',
            sound: 'al-LA dee a-po-ka-LOOPS-e-oce ee-ay-SOO khris-TOO',
            gloss: 'but through a revelation of Jesus Christ',
            note: 'No new finite verb. Genitive on the revelation.',
            href: '/lexicon/G602',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What finite verbs does the verse write?', answer: 'παρέλαβον and ἐδιδάχθην. After ἀλλὰ there is no new finite verb.' },
      { prompt: 'What does the genitive Ἰησοῦ Χριστοῦ add?', answer: 'It ties Jesus Christ to ἀποκαλύψεως. The English sense is a revelation of Jesus Christ.' },
      { prompt: 'What tense and voice is ἐδιδάχθην?', answer: 'Aorist passive: I was taught, a completed act.' },
    ],
  }),
  exegesis({
    slug: 'ex-immediately-i-did-not',
    title: 'Immediately, I did not consult',
    aim: 'Read εὐθέως οὐ in that order: the next thing was that he did not consult.',
    practices: ['Word order εὐθέως οὐ', 'προσανεθέμην is the main verb'],
    reference: 'Galatians 1:15–16',
    chapter: 1,
    noteTitle: 'The adverb stands on the refusal',
    note: 'ὅτε εὐδόκησεν is the when-clause: when God was pleased. ἀποκαλύψαι is the infinitive of that pleasure, to reveal. ἵνα εὐαγγελίζωμαι is purpose, in order that I might preach, and the verb is present subjunctive. A verb inside the ἵνα clause is not the main verb. The main clause is εὐθέως οὐ προσανεθέμην. The adverb comes first, then the negative. The aorist middle says he did not lay the matter before flesh and blood. σαρκὶ and αἵματι are datives, with no preposition between the verb and them.',
    steps: [
      {
        title: 'In order that I might preach',
        body: 'This ἵνα is purpose. εὐαγγελίζωμαι is present subjunctive: an ongoing announcing among the nations. It belongs to the when-clause, not to the main clause.',
        lines: [
          {
            form: 'ἵνα εὐαγγελίζωμαι αὐτὸν ἐν τοῖς ἔθνεσιν',
            sound: 'HEE-na yoo-ang-ghe-LEE-dzo-mahee ow-TON en toice ETH-ne-sin',
            gloss: 'in order that I might preach him among the nations',
            note: 'Purpose. Not the main verb.',
            href: '/lexicon/G2443',
          },
        ],
      },
      {
        title: 'Immediately not',
        body: 'The main verb is the aorist middle προσανεθέμην. εὐθέως modifies that whole refusal. The datives name the people he did not consult.',
        lines: [
          {
            form: 'εὐθέως οὐ προσανεθέμην σαρκὶ καὶ αἵματι',
            sound: 'yoo-THE-oce oo pro-sa-ne-THE-mayn sar-KEE kahee HAHEE-ma-tee',
            gloss: 'immediately I did not consult flesh and blood',
            note: 'προσανεθέμην is the main verb. Datives, no preposition.',
            href: '/lexicon/G4323',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of the sentence?', answer: 'προσανεθέμην. εὐδόκησεν is inside the ὅτε clause, and εὐαγγελίζωμαι is inside the ἵνα clause.' },
      { prompt: 'What does the order εὐθέως οὐ add?', answer: 'Immediately, he did not consult. The adverb stands on the refusal.' },
      { prompt: 'Is ἵνα purpose here?', answer: 'Yes. In order that I might preach. The verb inside it is present subjunctive.' },
    ],
  }),
  exegesis({
    slug: 'ex-the-one-who-persecutes',
    title: 'The one who persecutes',
    aim: 'Hear ὁ διώκων as a present participle with ποτε, and the report’s verb as present.',
    practices: ['Subject ὁ διώκων', 'ἦσαν is the main verb'],
    reference: 'Galatians 1:23',
    chapter: 1,
    noteTitle: 'A present participle, and a separate “once”',
    note: 'The churches’ verb is the periphrastic imperfect ἀκούοντες ἦσαν: they were hearing. ὅτι gives the content they heard. Inside it, the subject is not a name. It is ὁ διώκων, the article with a present participle, the one who persecutes, and ποτε marks that as former. English “he who used to persecute” puts the past into the participle. The Greek participle stays present, and ποτε does the “once.” εὐαγγελίζεται is also present: he is now announcing the faith. That verb is inside the ὅτι clause, so it is not the main verb. ἐπόρθει is imperfect inside the relative ἥν: the faith he was destroying.',
    steps: [
      {
        title: 'They were hearing that',
        body: 'ἦσαν carries the sentence. The report follows ὅτι.',
        lines: [
          {
            form: 'ἀκούοντες ἦσαν ὅτι',
            sound: 'a-KOO-on-tes AY-san HO-tee',
            gloss: 'they were hearing that',
            note: 'ἦσαν is the main verb.',
            href: '/lexicon/G1510',
          },
        ],
      },
      {
        title: 'The persecuting one now announces',
        body: 'The subject of the report is the participle phrase. εὐαγγελίζεται is present. The destroying in the relative is imperfect.',
        lines: [
          {
            form: 'ὁ διώκων ἡμᾶς ποτε νῦν εὐαγγελίζεται τὴν πίστιν ἥν ποτε ἐπόρθει',
            sound: 'ho dee-O-kon hay-MAS PO-te noon yoo-ang-ghe-LEE-dze-tahee tayn PIS-tin hayn PO-te e-POR-thee',
            gloss: 'the one who once persecutes us is now preaching the faith he once was destroying',
            note: 'Both report-verbs sit inside the ὅτι clause or the relative.',
            href: '/lexicon/G1377',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'ἦσαν. εὐαγγελίζεται is inside the ὅτι clause.' },
      { prompt: 'What does ποτε add to the present participle διώκων?', answer: 'It marks the persecuting as former. The participle itself is present: the one who persecutes.' },
      { prompt: 'What tense is εὐαγγελίζεται?', answer: 'Present. He is announcing the faith. The English sense is: he is now preaching.' },
    ],
  }),
  exegesis({
    slug: 'ex-running-or-ran',
    title: 'I am running, or I ran',
    aim: 'Keep both tenses: present τρέχω and aorist ἔδραμον.',
    practices: ['Present and aorist of the same verb', 'Both sit inside the fear clause'],
    reference: 'Galatians 2:2',
    chapter: 2,
    noteTitle: 'The race, now and then',
    note: 'The verse’s own verbs are ἀνέβην and ἀνεθέμην, both aorist: I went up, and I laid before them the gospel. κηρύσσω is present inside the relative ὃ. The fear is μή πως: lest somehow. Inside it Paul writes two tenses of one verb. τρέχω is present, I am running. ἔδραμον is aorist, I ran. English “running or had run” is the sense. The Greek keeps the present race and the past run side by side. Neither of those is the main verb.',
    steps: [
      {
        title: 'I went up, and I laid it before them',
        body: 'These aorists carry the verse. The gospel he preaches is named inside the relative ὃ, and that preaching verb is present.',
        lines: [
          {
            form: 'ἀνέβην δὲ κατὰ ἀποκάλυψιν καὶ ἀνεθέμην',
            sound: 'a-NE-bayn de ka-TA a-po-KA-loo-psin kahee a-ne-THE-mayn',
            gloss: 'I went up by revelation and laid before them',
            note: 'The verse’s aorist verbs.',
            href: '/lexicon/G305',
          },
        ],
      },
      {
        title: 'Lest I am running, or I ran',
        body: 'The fear looks both ways. Present for the race he is in. Aorist for the race already run.',
        lines: [
          {
            form: 'μή πως εἰς κενὸν τρέχω ἢ ἔδραμον',
            sound: 'may pos ice ke-NON TRE-kho ay E-dra-mon',
            gloss: 'lest somehow I am running, or I ran, in vain',
            note: 'Not the main verbs. Present, then aorist.',
            href: '/lexicon/G5143',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What are the main verbs of Galatians 2:2?', answer: 'ἀνέβην and ἀνεθέμην.' },
      { prompt: 'What two tenses does the fear clause use for the race?', answer: 'Present τρέχω, I am running, and aorist ἔδραμον, I ran.' },
      { prompt: 'Where does κηρύσσω sit?', answer: 'Inside the relative ὃ. It is present.' },
    ],
  }),
  exegesis({
    slug: 'ex-they-will-enslave',
    title: 'In order that they will enslave',
    aim: 'Hear καταδουλώσουσιν as a future inside the ἵνα clause, and do not make it the main verb.',
    practices: ['Future after ἵνα', 'No independent finite verb in the verse'],
    reference: 'Galatians 2:4',
    chapter: 2,
    noteTitle: 'A purpose stated as a future',
    note: 'The verse is a διὰ phrase: because of the false brothers. παρεισῆλθον is inside the qualitative relative οἵτινες. ἔχομεν is inside the relative ἣν. καταδουλώσουσιν is future indicative, they will enslave, and it sits inside the ἵνα clause. Burton notes ἵνα here with a future: the purpose is stated as what they will do, in order that they will enslave us. That future is not the main verb. The verse has no independent finite verb.',
    steps: [
      {
        title: 'The sort who slipped in',
        body: 'οἵτινες introduces the people. Their coming in is the verb of that relative, aorist παρεισῆλθον.',
        lines: [
          {
            form: 'οἵτινες παρεισῆλθον',
            sound: 'HOY-tee-nes par-ee-SAYL-thon',
            gloss: 'the very sort who slipped in',
            note: 'παρεισῆλθον is inside the οἵτινες clause.',
            href: '/lexicon/G3748',
          },
        ],
      },
      {
        title: 'In order that they will enslave us',
        body: 'The purpose is confident. The verb is future, not a subjunctive “might.” It still belongs to ἵνα.',
        lines: [
          {
            form: 'ἵνα ἡμᾶς καταδουλώσουσιν',
            sound: 'HEE-na hay-MAS ka-ta-doo-LO-soo-sin',
            gloss: 'in order that they will enslave us',
            note: 'Future indicative inside the ἵνα clause. Not the main verb.',
            href: '/lexicon/G2615',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is καταδουλώσουσιν, and where does it sit?', answer: 'Future indicative, inside the ἵνα clause. Burton notes the future with ἵνα: in order that they will enslave us.' },
      { prompt: 'Is καταδουλώσουσιν the main verb of the verse?', answer: 'No. παρεισῆλθον is inside the οἵτινες clause, ἔχομεν is inside the relative ἣν, and καταδουλώσουσιν is inside the ἵνα clause. The verse has no independent finite verb.' },
    ],
  }),
  exegesis({
    slug: 'ex-god-takes-no-face',
    title: 'God does not take a face',
    aim: 'See the fronted object πρόσωπον, the subject ὁ θεὸς, and the genitive ἀνθρώπου.',
    practices: ['Word order of the face', 'θεὸς is the subject'],
    reference: 'Galatians 2:6',
    chapter: 2,
    noteTitle: 'Face first, then God',
    note: 'English says God shows no partiality. The Greek writes πρόσωπον first, the face, then the subject ὁ θεὸς, then the genitive ἀνθρώπου, of a person, then οὐ λαμβάνει. The main verb of this clause is λαμβάνει. θεὸς is nominative, so God is the subject. ἀνθρώπου is genitive: a person’s face, not a second subject. The grave on θεὸς is an acute that softened because ἀνθρώπου follows. Earlier in the verse, ἦσαν is inside the ὁποῖοί clause, and διαφέρει is the verb of “it makes no difference to me.”',
    steps: [
      {
        title: 'Whatever they were',
        body: 'ὁποῖοί ποτε ἦσαν is a side clause: whatever sort they were. That imperfect is not the verb of the face clause.',
        lines: [
          {
            form: 'ὁποῖοί ποτε ἦσαν',
            sound: 'ho-POY-oy PO-te AY-san',
            gloss: 'whatever they were',
            note: 'ἦσαν is inside the ὁποῖοί clause.',
            href: '/lexicon/G3697',
          },
        ],
      },
      {
        title: 'A face, God does not take',
        body: 'Read the Greek order. The object is first. God is the subject. The person is genitive.',
        lines: [
          {
            form: 'πρόσωπον ὁ θεὸς ἀνθρώπου οὐ λαμβάνει',
            sound: 'PRO-so-pon ho the-OS an-THRO-poo oo lam-BA-nee',
            gloss: 'a face, God does not take, of a person',
            note: 'λαμβάνει is the main verb. Subject θεὸς.',
            href: '/lexicon/G2983',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is the subject of λαμβάνει?', answer: 'ὁ θεὸς. πρόσωπον is the object, fronted. ἀνθρώπου is genitive.' },
      { prompt: 'What does the Greek order add to “God shows no partiality”?', answer: 'It puts πρόσωπον first and keeps ἀνθρώπου as the genitive, a person’s face.' },
      { prompt: 'Where does ἦσαν sit?', answer: 'Inside the ὁποῖοί clause. It is not the verb of the face clause.' },
    ],
  }),
  exegesis({
    slug: 'ex-i-stand-entrusted',
    title: 'I stand entrusted',
    aim: 'Hear πεπίστευμαι as perfect passive: the entrusting stands, and the verb sits inside the ὅτι clause.',
    practices: ['Perfect passive πεπίστευμαι', 'The participle waits for ἔδωκαν'],
    reference: 'Galatians 2:7–9',
    chapter: 2,
    noteTitle: 'A completed trust that remains',
    note: 'πεπίστευμαι is perfect passive: I have been entrusted, and that entrusting stands. English “I had been entrusted” is the sense. The Greek perfect keeps the trust in force. The genitive τῆς ἀκροβυστίας names the sphere, the uncircumcision. Peter’s side is the genitive τῆς περιτομῆς, with no new verb written. πεπίστευμαι is inside the ὅτι clause, so it is not the main verb. ἰδόντες is a participle. The finite verb those participles lead to is ἔδωκαν in 2:9.',
    steps: [
      {
        title: 'I have been entrusted',
        body: 'The perfect looks at a trust that still stands. The gospel of the uncircumcision is the thing entrusted.',
        lines: [
          {
            form: 'ὅτι πεπίστευμαι τὸ εὐαγγέλιον τῆς ἀκροβυστίας',
            sound: 'HO-tee pe-PIS-tyoo-mahee to yoo-ang-GHE-lee-on tays a-kro-boos-TEE-as',
            gloss: 'that I have been entrusted with the gospel of the uncircumcision',
            note: 'Perfect passive, inside the ὅτι clause.',
            href: '/lexicon/G4100',
          },
        ],
      },
      {
        title: 'The verb the participle waits for',
        body: 'ἰδόντες does not finish the sentence. In 2:9 the pillars ἔδωκαν the right hand of fellowship. That aorist is the main verb of the larger sentence.',
        lines: [
          {
            form: 'δεξιὰς ἔδωκαν',
            sound: 'de-xee-AS E-do-kan',
            gloss: 'they gave the right hand',
            note: 'Main verb of the sentence that began with ἰδόντες.',
            href: '/lexicon/G1325',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is πεπίστευμαι, and what does the English “had been entrusted” keep?', answer: 'Perfect passive. The entrusting stands. The English past is the sense of a trust already given.' },
      { prompt: 'Is πεπίστευμαι the main verb?', answer: 'No. It is inside the ὅτι clause. The participle ἰδόντες leads to ἔδωκαν.' },
    ],
  }),
  exegesis({
    slug: 'ex-stood-condemned',
    title: 'He stood already condemned',
    aim: 'Hear κατεγνωσμένος ἦν as a perfect that already stood, inside the ὅτι clause.',
    practices: ['Perfect periphrastic κατεγνωσμένος ἦν', 'ἀντέστην is the main verb'],
    reference: 'Galatians 2:11',
    chapter: 2,
    noteTitle: 'The verdict was already standing',
    note: 'ἀντέστην is aorist: I stood against him, to his face. That is the main verb. ὅτι gives the ground. Inside it, κατεγνωσμένος is the perfect passive participle of καταγινώσκω, and ἦν is the imperfect of εἰμί. Together they say he was in the state of having been condemned. The condemnation already stood. It is not a new verdict inside the verb ἀντέστην. English “he stood condemned” keeps that sense.',
    steps: [
      {
        title: 'I stood against him',
        body: 'The confrontation is aorist. αὐτῷ is dative, to him. The face phrase says it was face to face.',
        lines: [
          {
            form: 'κατὰ πρόσωπον αὐτῷ ἀντέστην',
            sound: 'ka-TA PRO-so-pon ow-TO an-TES-tayn',
            gloss: 'I stood against him to his face',
            note: 'ἀντέστην is the main verb.',
            href: '/lexicon/G436',
          },
        ],
      },
      {
        title: 'Because he stood condemned',
        body: 'The perfect participle names a completed condemnation still in force. The imperfect ἦν puts him in that state.',
        lines: [
          {
            form: 'ὅτι κατεγνωσμένος ἦν',
            sound: 'HO-tee ka-teg-nos-ME-nos ayn',
            gloss: 'because he stood condemned',
            note: 'Inside the ὅτι clause. Perfect participle with imperfect εἰμί.',
            href: '/lexicon/G2607',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'ἀντέστην. κατεγνωσμένος ἦν is inside the ὅτι clause.' },
      { prompt: 'What does the perfect κατεγνωσμένος add?', answer: 'The condemnation already stood. He was in that finished state. English “stood condemned” keeps the sense.' },
    ],
  }),
  exegesis({
    slug: 'ex-faith-of-jesus',
    title: 'A genitive, then we believed',
    aim: 'Keep the genitive πίστεως Ἰησοῦ Χριστοῦ distinct from εἰς with ἐπιστεύσαμεν.',
    practices: ['Genitive on πίστεως', 'Aorist ἐπιστεύσαμεν with εἰς'],
    reference: 'Galatians 2:16',
    chapter: 2,
    noteTitle: 'Two constructions side by side',
    note: 'The line first writes διὰ πίστεως Ἰησοῦ Χριστοῦ, through faith of Jesus Christ. That is a genitive. It does not contain the preposition εἰς. A few words later the verb arrives: ἐπιστεύσαμεν, aorist, we believed, with εἰς and the accusative Χριστὸν Ἰησοῦν. English often turns both into “faith in.” The Greek adds the genitive first, and the preposition only with the verb. Burton leaves the genitive as its own construction beside that verb. ἐπιστεύσαμεν is the main verb. δικαιοῦται is present passive inside the first ὅτι clause. ἐὰν μὴ means except, and it holds no verb. δικαιωθῶμεν is aorist passive subjunctive inside the ἵνα clause, purpose: in order that we might be justified. δικαιωθήσεται is future passive inside the second ὅτι clause.',
    steps: [
      {
        title: 'Through faith of Jesus Christ',
        body: 'Read the genitive as it stands. The name is in the genitive with πίστεως. The justification verb of this clause is inside the ὅτι clause.',
        lines: [
          {
            form: 'διὰ πίστεως Ἰησοῦ Χριστοῦ',
            sound: 'dee-A PIS-te-oce ee-ay-SOO khris-TOO',
            gloss: 'through faith of Jesus Christ',
            note: 'Genitive. No εἰς in this phrase.',
            href: '/lexicon/G4102',
          },
        ],
      },
      {
        title: 'We believed into Christ',
        body: 'Here the preposition appears, with the aorist verb. This is the sentence’s main verb. The purpose clause that follows is ἵνα, in order that we might be justified.',
        lines: [
          {
            form: 'ἡμεῖς εἰς Χριστὸν Ἰησοῦν ἐπιστεύσαμεν ἵνα',
            sound: 'hay-MICE ice khris-TON ee-ay-SOON e-pis-TYOO-sa-men HEE-na',
            gloss: 'we believed into Christ Jesus, in order that',
            note: 'ἐπιστεύσαμεν is the main verb. δικαιωθῶμεν is inside the ἵνα clause.',
            href: '/lexicon/G4100',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is Ἰησοῦ Χριστοῦ with the first πίστεως?', answer: 'Genitive. The phrase is through faith of Jesus Christ. εἰς comes later, with ἐπιστεύσαμεν.' },
      { prompt: 'What is the main verb?', answer: 'ἐπιστεύσαμεν. δικαιοῦται is inside the ὅτι clause, and δικαιωθῶμεν is inside the ἵνα clause.' },
      { prompt: 'Is ἵνα purpose here?', answer: 'Yes. In order that we might be justified. δικαιωθῶμεν is aorist passive subjunctive inside it.' },
    ],
  }),
  exegesis({
    slug: 'ex-through-law-to-law',
    title: 'Through law, to law',
    aim: 'Hear one noun in two cases: genitive νόμου and dative νόμῳ, with no article on either.',
    practices: ['Genitive after διὰ', 'Dative νόμῳ with ἀπέθανον'],
    reference: 'Galatians 2:19',
    chapter: 2,
    noteTitle: 'The same noun, two cases',
    note: 'διὰ νόμου is genitive: through law. νόμῳ is dative: to law. Neither has the article. English “through the law” and “to the law” supplies “the.” The Greek leaves both bare. ἀπέθανον is aorist, I died, and it is the main verb. ζήσω is aorist subjunctive inside the ἵνα clause, purpose: in order that I might live, with the dative θεῷ, to God. That verb is not the main verb.',
    steps: [
      {
        title: 'Through law I died to law',
        body: 'Read the two cases in order. The preposition takes the genitive. The dative has no preposition of its own.',
        lines: [
          {
            form: 'διὰ νόμου νόμῳ ἀπέθανον',
            sound: 'dee-A NO-moo NO-mo a-PE-tha-non',
            gloss: 'through law I died to law',
            note: 'Genitive, then dative. No article. ἀπέθανον is the main verb.',
            href: '/lexicon/G3551',
          },
        ],
      },
      {
        title: 'In order that I might live to God',
        body: 'ἵνα is purpose. θεῷ is dative, the one to whom the living is directed. The verb is aorist subjunctive.',
        lines: [
          {
            form: 'ἵνα θεῷ ζήσω',
            sound: 'HEE-na the-O DZAY-so',
            gloss: 'in order that I might live to God',
            note: 'Inside the ἵνα clause. Not the main verb.',
            href: '/lexicon/G2198',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What two cases of law stand in the line?', answer: 'Genitive νόμου after διὰ, and dative νόμῳ. Neither has the article.' },
      { prompt: 'What is the main verb?', answer: 'ἀπέθανον. ζήσω is inside the ἵνα clause, purpose: in order that I might live to God.' },
    ],
  }),
  exegesis({
    slug: 'ex-christ-lives',
    title: 'Christ is the one who lives',
    aim: 'See that Χριστός is the subject of ζῇ, and ἐγώ is the subject only of the first ζῶ.',
    practices: ['Subject Χριστός', 'The ζῶ inside the relative ὃ'],
    reference: 'Galatians 2:20',
    chapter: 2,
    noteTitle: 'Which noun lives',
    note: 'The first clause is ζῶ δὲ οὐκέτι ἐγώ: I live no longer, and ἐγώ is the subject being set aside. The next verb is ζῇ. Its subject is Χριστός, placed after the verb. ἐμοὶ is dative with ἐν: in me. Christ is the one who lives. Further on, ὃ ζῶ is a relative, the life which I now live, so that ζῶ is not the main verb. The main verb of the faith clause is the later ζῶ: in faith I live.',
    steps: [
      {
        title: 'I no longer, Christ lives',
        body: 'Two clauses, two subjects. The pronoun is the subject only where οὐκέτι sets “I” aside. Christ is nominative with ζῇ.',
        lines: [
          {
            form: 'ζῶ δὲ οὐκέτι ἐγώ ζῇ δὲ ἐν ἐμοὶ Χριστός',
            sound: 'dzo de ook-E-tee e-GO dzay de en e-MOY khris-TOS',
            gloss: 'I no longer live, and Christ lives in me',
            note: 'Χριστός is the subject of ζῇ.',
            href: '/lexicon/G5547',
          },
        ],
      },
      {
        title: 'The life which I now live',
        body: 'The ζῶ after ὃ is inside the relative. The faith clause has its own ζῶ.',
        lines: [
          {
            form: 'ὃ δὲ νῦν ζῶ ἐν σαρκί ἐν πίστει ζῶ',
            sound: 'ho de noon dzo en sar-KEE en PIS-tee dzo',
            gloss: 'the life I now live in the flesh, I live in faith',
            note: 'The first ζῶ is inside the relative ὃ. ζῶ is the main verb of that clause.',
            href: '/lexicon/G2198',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is the subject of ζῇ?', answer: 'Χριστός. ἐμοὶ is dative, in me. ἐγώ is the subject of the first ζῶ.' },
      { prompt: 'Which ζῶ is inside a relative?', answer: 'The ζῶ after ὃ. The main verb of the faith clause is ζῶ.' },
    ],
  }),
  exegesis({
    slug: 'ex-for-nothing',
    title: 'He died for nothing',
    aim: 'Hear δωρεὰν as an adverb immediately before the aorist ἀπέθανεν, and see that the if-clause has no verb.',
    practices: ['Adverb δωρεὰν', 'A verbless εἰ clause'],
    reference: 'Galatians 2:21',
    chapter: 2,
    noteTitle: 'The if-clause writes no verb',
    note: 'The opening verb is ἀθετῶ, present: I do not set aside the grace of God. Then εἰ διὰ νόμου δικαιοσύνη: if through law, righteousness. No finite verb is written there. English “if righteousness were through the law” supplies “were.” The conclusion is Χριστὸς δωρεὰν ἀπέθανεν. Χριστὸς is the subject. δωρεὰν is an adverb, for nothing, as a gift, and it stands immediately before the aorist ἀπέθανεν, the main verb of that conclusion. Abbott-Smith gives δωρεάν as freely, for nothing. The grave on δωρεὰν is an acute that softened because ἀπέθανεν follows.',
    steps: [
      {
        title: 'If righteousness through law',
        body: 'The protasis is a noun and a prepositional phrase. You do not add a Greek verb that the line does not have.',
        lines: [
          {
            form: 'εἰ γὰρ διὰ νόμου δικαιοσύνη',
            sound: 'ee gar dee-A NO-moo dee-kahee-o-SOO-nay',
            gloss: 'for if righteousness is through law',
            note: 'No finite verb in the if-clause. English supplies one.',
            href: '/lexicon/G1343',
          },
        ],
      },
      {
        title: 'Christ died for nothing',
        body: 'The adverb sits against the aorist. Christ is the subject of the dying.',
        lines: [
          {
            form: 'Χριστὸς δωρεὰν ἀπέθανεν',
            sound: 'khris-TOS do-re-AN a-PE-tha-nen',
            gloss: 'Christ died for nothing',
            note: 'ἀπέθανεν is the main verb of the conclusion. Adverb δωρεὰν.',
            href: '/lexicon/G1432',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is missing from εἰ διὰ νόμου δικαιοσύνη?', answer: 'A finite verb. The Greek writes if, through law, righteousness.' },
      { prompt: 'What is δωρεὰν, and what verb does it stand against?', answer: 'An adverb, for nothing. It stands immediately before the aorist ἀπέθανεν. Χριστὸς is the subject.' },
      { prompt: 'Why is the accent on δωρεὰν a grave?', answer: 'It is an acute that softened because ἀπέθανεν follows.' },
    ],
  }),
  exegesis({
    slug: 'ex-portrayed-crucified',
    title: 'Portrayed, crucified as a finished fact',
    aim: 'Hear ἐσταυρωμένος as a perfect participle: the crucifixion stands complete in the portrayal.',
    practices: ['Perfect passive ἐσταυρωμένος', 'προεγράφη is the verb of that clause'],
    reference: 'Galatians 3:1',
    chapter: 3,
    noteTitle: 'Not a crucifixion still in process',
    note: 'The question’s verb is ἐβάσκανεν, aorist: who bewitched you. The relative οἷς describes the Galatians as people before whose eyes Jesus Christ προεγράφη, aorist passive: was portrayed. ἐσταυρωμένος agrees with Ἰησοῦς Χριστὸς. It is perfect passive: having been crucified, in a state that stands. A present participle would be a crucifixion still going on. The perfect says the portrayal showed him as one already crucified. προεγράφη is the main verb of that relative clause. The participle is not a second main verb.',
    steps: [
      {
        title: 'Before whose eyes he was portrayed',
        body: 'Ἰησοῦς Χριστὸς is the subject. The aorist passive is the portrayal, a completed public writing-up.',
        lines: [
          {
            form: 'Ἰησοῦς Χριστὸς προεγράφη',
            sound: 'ee-ay-SOOS khris-TOS pro-e-GRA-fay',
            gloss: 'Jesus Christ was portrayed',
            note: 'προεγράφη is the verb of the relative clause.',
            href: '/lexicon/G4270',
          },
        ],
      },
      {
        title: 'As one who stands crucified',
        body: 'The participle is perfect. The cross is not told as unfinished in this line.',
        lines: [
          {
            form: 'ἐσταυρωμένος',
            sound: 'e-stow-ro-ME-nos',
            gloss: 'crucified, as a standing fact',
            note: 'Perfect passive participle. Agrees with Jesus Christ.',
            href: '/lexicon/G4717',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἐσταυρωμένος, and what does “crucified” keep?', answer: 'Perfect passive participle. The crucifixion stands complete in the portrayal. English “crucified” keeps that finished sense.' },
      { prompt: 'What is the verb of the relative clause, and which noun is its subject?', answer: 'προεγράφη, aorist passive. The subject is Ἰησοῦς Χριστὸς.' },
    ],
  }),
  exegesis({
    slug: 'ex-works-of-law',
    title: 'Works of law, with no article',
    aim: 'Hear ἔργων νόμου and ἀκοῆς πίστεως as bare genitives.',
    practices: ['No article on law or faith', 'Aorist ἐλάβετε'],
    reference: 'Galatians 3:2',
    chapter: 3,
    noteTitle: 'Two genitive pairs, neither with the article',
    note: 'The question’s main verb is ἐλάβετε, aorist: you received the Spirit. θέλω is the verb of the wish, and μαθεῖν is an infinitive, not a main verb. The choice is ἐξ ἔργων νόμου or ἐξ ἀκοῆς πίστεως. No article stands on works, law, hearing, or faith. English “the works of the law” and “hearing with faith” adds the article and, in the second pair, the word “with.” The Greek is from works of law, or from hearing of faith. Both second nouns are genitive.',
    steps: [
      {
        title: 'From works of law',
        body: 'Read the pair without supplying an article. Law is genitive with works.',
        lines: [
          {
            form: 'ἐξ ἔργων νόμου',
            sound: 'ex ER-gon NO-moo',
            gloss: 'from works of law',
            note: 'No article on either noun.',
            href: '/lexicon/G2041',
          },
        ],
      },
      {
        title: 'Or from hearing of faith',
        body: 'The same shape. Hearing is the noun. Faith is genitive with it. The receiving is aorist.',
        lines: [
          {
            form: 'ἐλάβετε ἢ ἐξ ἀκοῆς πίστεως',
            sound: 'e-LA-be-te ay ex a-ko-ACE PIS-te-oce',
            gloss: 'did you receive, or from hearing of faith',
            note: 'ἐλάβετε is the main verb. Genitive πίστεως.',
            href: '/lexicon/G189',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the Greek not put on ἔργων νόμου or ἀκοῆς πίστεως?', answer: 'The article. Both are bare genitive pairs: works of law, hearing of faith.' },
      { prompt: 'What is the main verb of the question?', answer: 'ἐλάβετε, aorist. μαθεῖν is an infinitive.' },
    ],
  }),
  exegesis({
    slug: 'ex-begun-and-completed',
    title: 'Begun by the Spirit, completed by the flesh',
    aim: 'Hear the datives πνεύματι and σαρκὶ with no preposition, and the aorist beginning against a present completion.',
    practices: ['Bare datives', 'Aorist participle, present verb'],
    reference: 'Galatians 3:3',
    chapter: 3,
    noteTitle: 'The case does the “by”',
    note: 'The first question’s verb is ἐστε. The second question’s main verb is ἐπιτελεῖσθε, present middle or passive: are you now being brought to completion. ἐναρξάμενοι is an aorist middle participle: having begun. It is not the main verb. πνεύματι and σαρκὶ are datives with no preposition written. The English “by the Spirit” and “by the flesh” is the sense of those datives. The aorist says the beginning is a step already taken. The present says the completing is the course they are on now.',
    steps: [
      {
        title: 'Having begun by the Spirit',
        body: 'The participle is aorist. The dative has no preposition. Spirit is the means of the beginning.',
        lines: [
          {
            form: 'ἐναρξάμενοι πνεύματι',
            sound: 'e-nar-XA-me-noy PNYOO-ma-tee',
            gloss: 'having begun by the Spirit',
            note: 'Aorist participle. Bare dative.',
            href: '/lexicon/G1728',
          },
        ],
      },
      {
        title: 'Are you now being completed by the flesh',
        body: 'The main verb is present. Flesh is the other bare dative, set against the Spirit.',
        lines: [
          {
            form: 'νῦν σαρκὶ ἐπιτελεῖσθε',
            sound: 'noon sar-KEE e-pee-te-LIS-the',
            gloss: 'are you now being completed by the flesh',
            note: 'ἐπιτελεῖσθε is the main verb. Present.',
            href: '/lexicon/G2005',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are πνεύματι and σαρκὶ, and what English sense do they carry?', answer: 'Dative, with no preposition. The sense is by the Spirit and by the flesh.' },
      { prompt: 'What is the main verb, and what tense is the beginning?', answer: 'ἐπιτελεῖσθε is present. ἐναρξάμενοι is an aorist participle, not the main verb.' },
    ],
  }),
  exegesis({
    slug: 'ex-god-justifies',
    title: 'God justifies, in the present',
    aim: 'Hear δικαιοῖ as present, and see that its subject is ὁ θεός, not ἡ γραφὴ.',
    practices: ['Present δικαιοῖ inside the ὅτι clause', 'Subject θεός after the object'],
    reference: 'Galatians 3:8',
    chapter: 3,
    noteTitle: 'The present, and the delayed subject',
    note: 'προϊδοῦσα is a feminine participle, so it agrees with ἡ γραφὴ. Scripture is the subject of the main verb προευηγγελίσατο, aorist: Scripture announced the good news beforehand. Inside the first ὅτι, δικαιοῖ is present: justifies. English “would justify” is the sense of what Scripture foresaw. The Greek tense is present. The subject of that present is ὁ θεός, written after the object τὰ ἔθνη. Scripture foresees. God justifies. ἐνευλογηθήσονται is future passive inside the second ὅτι clause, so it is not the main verb either.',
    steps: [
      {
        title: 'Scripture, having foreseen',
        body: 'The participle is feminine with γραφὴ. The announcing is the sentence’s verb, aorist.',
        lines: [
          {
            form: 'προϊδοῦσα δὲ ἡ γραφὴ',
            sound: 'pro-ee-DOO-sa de hay gra-FAY',
            gloss: 'and the Scripture, having foreseen',
            note: 'Feminine participle with γραφὴ. Main verb is προευηγγελίσατο.',
            href: '/lexicon/G4308',
          },
        ],
      },
      {
        title: 'God justifies the nations',
        body: 'The verb is present, inside the ὅτι clause. The subject stands after the nations. Do not give this verb to Scripture.',
        lines: [
          {
            form: 'ὅτι ἐκ πίστεως δικαιοῖ τὰ ἔθνη ὁ θεός',
            sound: 'HO-tee ek PIS-te-oce dee-kahee-OY ta ETH-nay ho the-OS',
            gloss: 'that God justifies the nations from faith',
            note: 'Present δικαιοῖ. Subject θεός. Inside the ὅτι clause.',
            href: '/lexicon/G1344',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is δικαιοῖ, and what is the English sense?', answer: 'Present: justifies. English “would justify” is the sense of what Scripture foresaw.' },
      { prompt: 'Which noun is the subject of δικαιοῖ, and which is the subject of προευηγγελίσατο?', answer: 'ὁ θεός justifies. ἡ γραφὴ is the subject of προευηγγελίσατο.' },
      { prompt: 'Where does ἐνευλογηθήσονται sit?', answer: 'Inside the second ὅτι. It is future passive, not the main verb.' },
    ],
  }),
  exegesis({
    slug: 'ex-the-righteous-will-live',
    title: 'The righteous one, from faith, will live',
    aim: 'Read the order ὁ δίκαιος ἐκ πίστεως ζήσεται without adding a comma the Greek does not write.',
    practices: ['ἐκ πίστεως stands between subject and verb', 'Future ζήσεται inside the ὅτι clause'],
    reference: 'Galatians 3:11',
    chapter: 3,
    noteTitle: 'The phrase sits between',
    note: 'Both finite verbs of the verse sit inside the two ὅτι clauses. δικαιοῦται is present passive inside the first ὅτι clause. The assertion is δῆλον, it is clear, and the verb “is” is not written. ζήσεται is future, will live, inside the second ὅτι clause, so it is not an independent main verb. The order is subject, then ἐκ πίστεως, then the future verb. Burton notes that the phrase stands where it can go with the righteous one or with the living. The Greek gives the order. It does not write a comma that would decide it. The English sense of the line is that the righteous one will live, and faith is in the line.',
    steps: [
      {
        title: 'It is clear',
        body: 'δῆλον is the word the sentence rests on. The justification clause is the content of the first ὅτι.',
        lines: [
          {
            form: 'ὅτι δὲ ἐν νόμῳ οὐδεὶς δικαιοῦται',
            sound: 'HO-tee de en NO-mo oo-DICE dee-kahee-OO-tahee',
            gloss: 'that by law no one is justified',
            note: 'δικαιοῦται is inside the ὅτι clause.',
            href: '/lexicon/G1344',
          },
        ],
      },
      {
        title: 'Subject, from faith, will live',
        body: 'Keep ἐκ πίστεως where the Greek puts it, between δίκαιος and the future ζήσεται.',
        lines: [
          {
            form: 'ὁ δίκαιος ἐκ πίστεως ζήσεται',
            sound: 'ho DEE-kahee-os ek PIS-te-oce DZAY-se-tahee',
            gloss: 'the righteous one from faith will live',
            note: 'Future, inside the ὅτι clause. The order is the point.',
            href: '/lexicon/G2198',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Where does ἐκ πίστεως stand?', answer: 'Between ὁ δίκαιος and the future ζήσεται. The Greek writes no comma that would pin it to only one of them.' },
      { prompt: 'Is ζήσεται an independent main verb?', answer: 'No. It is future, inside the ὅτι clause. The sentence’s word is δῆλον, with no finite verb written beside it.' },
    ],
  }),
  exegesis({
    slug: 'ex-became-a-curse',
    title: 'He became curse',
    aim: 'Hear κατάρα with no article, while τῆς κατάρας has the article.',
    practices: ['Anarthrous κατάρα', 'γενόμενος agrees with Χριστὸς'],
    reference: 'Galatians 3:13',
    chapter: 3,
    noteTitle: 'Curse, not “the curse” as a title',
    note: 'Χριστὸς is the subject of ἐξηγόρασεν, aorist: Christ redeemed us. τῆς κατάρας has the article: out of the curse of the law. γενόμενος is an aorist participle, nominative, so it agrees with Christ: having become. κατάρα has no article. He became curse, a predicate noun, not “the curse” as a titled office. γέγραπται is perfect, and it sits inside the ὅτι clause, so it is not the main verb. The main verb is ἐξηγόρασεν.',
    steps: [
      {
        title: 'Out of the curse',
        body: 'This curse has the article. It is the curse that belongs to the law, genitive νόμου.',
        lines: [
          {
            form: 'ἐξηγόρασεν ἐκ τῆς κατάρας τοῦ νόμου',
            sound: 'ex-ay-GO-ra-sen ek tays ka-TA-ras too NO-moo',
            gloss: 'redeemed us out of the curse of the law',
            note: 'The article is on this curse. ἐξηγόρασεν is the main verb.',
            href: '/lexicon/G2671',
          },
        ],
      },
      {
        title: 'Having become curse',
        body: 'The participle agrees with Christ. The predicate has no article.',
        lines: [
          {
            form: 'γενόμενος ὑπὲρ ἡμῶν κατάρα',
            sound: 'ghe-NO-me-nos hoo-PER hay-MON ka-TA-ra',
            gloss: 'having become a curse for us',
            note: 'No article on κατάρα. Aorist participle with Χριστὸς.',
            href: '/lexicon/G1096',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between the two uses of curse?', answer: 'τῆς κατάρας has the article, the curse of the law. κατάρα has no article: he became curse.' },
      { prompt: 'What is the main verb, and what agrees with Χριστὸς?', answer: 'ἐξηγόρασεν is the main verb. γενόμενος is an aorist participle agreeing with Christ. γέγραπται is inside the ὅτι clause.' },
    ],
  }),
  exegesis({
    slug: 'ex-the-seed-not-the-seeds',
    title: 'To the seed, not to the seeds',
    aim: 'Hear dative singular σπέρματι against dative plural σπέρμασιν.',
    practices: ['Singular σπέρματι', 'Plural σπέρμασιν'],
    reference: 'Galatians 3:16',
    chapter: 3,
    noteTitle: 'The number is the argument',
    note: 'ἐρρέθησαν is aorist passive: the promises were spoken. That is one main verb, and its subject is αἱ ἐπαγγελίαι. λέγει is the other main verb: it does not say. What it does not say is τοῖς σπέρμασιν, to the seeds, dative plural. What it says is τῷ σπέρματί, to your seed, dative singular. English “offspring” hides the plural ending. The Greek number is written on the noun. ἐστιν is inside the relative ὅς, so it is not the main verb. Χριστός is the predicate of that relative: the singular seed is Christ.',
    steps: [
      {
        title: 'Not to the seeds',
        body: 'The plural dative is the reading he refuses. ὡς ἐπὶ πολλῶν says that plural would mean many.',
        lines: [
          {
            form: 'οὐ λέγει καὶ τοῖς σπέρμασιν ὡς ἐπὶ πολλῶν',
            sound: 'oo LE-ghee kahee toice SPER-ma-sin hos e-PEE pol-LON',
            gloss: 'he does not say, and to the seeds, as of many',
            note: 'Dative plural. λέγει is a main verb.',
            href: '/lexicon/G4690',
          },
        ],
      },
      {
        title: 'And to your seed',
        body: 'The singular dative is the reading he keeps. The relative identifies that singular, and its verb is inside the relative ὅς.',
        lines: [
          {
            form: 'τῷ σπέρματί σου ὅς ἐστιν Χριστός',
            sound: 'to SPER-ma-tee soo hos ES-tin khris-TOS',
            gloss: 'and to your seed, who is Christ',
            note: 'Dative singular. ἐστιν is inside the relative ὅς.',
            href: '/lexicon/G4690',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between σπέρματι and σπέρμασιν?', answer: 'σπέρματι is dative singular. σπέρμασιν is dative plural. The number is the point.' },
      { prompt: 'What are the main verbs, and where does ἐστιν sit?', answer: 'ἐρρέθησαν and λέγει are the main verbs. ἐστιν is inside the relative ὅς.' },
    ],
  }),
  exegesis({
    slug: 'ex-has-become-guardian',
    title: 'The law has become our guardian',
    aim: 'Hear γέγονεν as perfect: the law stands as having become the guardian.',
    practices: ['Perfect γέγονεν', 'δικαιωθῶμεν inside the ἵνα clause'],
    reference: 'Galatians 3:24',
    chapter: 3,
    noteTitle: 'A role that stands',
    note: 'English “the law was our guardian” is a simple past. γέγονεν is perfect: it has become, and that becoming stands. ἡμῶν is genitive, our. παιδαγωγὸς is the predicate. The grave on παιδαγωγὸς is an acute that softened because ἡμῶν follows. γέγονεν is the main verb. δικαιωθῶμεν is aorist passive subjunctive inside the ἵνα clause, purpose: in order that we might be justified from faith. That verb is not the main verb.',
    steps: [
      {
        title: 'Has become our guardian',
        body: 'The perfect is the tense to name. The genitive ἡμῶν is “our,” with no separate verb of possession.',
        lines: [
          {
            form: 'ὁ νόμος παιδαγωγὸς ἡμῶν γέγονεν',
            sound: 'ho NO-mos pahee-da-go-GOS hay-MON GHE-go-nen',
            gloss: 'the law has become our guardian',
            note: 'Perfect. γέγονεν is the main verb.',
            href: '/lexicon/G1096',
          },
        ],
      },
      {
        title: 'In order that we might be justified',
        body: 'ἵνα is purpose. The justification is the goal of the guardian’s work, not the main verb of the sentence.',
        lines: [
          {
            form: 'ἵνα ἐκ πίστεως δικαιωθῶμεν',
            sound: 'HEE-na ek PIS-te-oce dee-kahee-o-THO-men',
            gloss: 'in order that we might be justified from faith',
            note: 'δικαιωθῶμεν is inside the ἵνα clause.',
            href: '/lexicon/G2443',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is γέγονεν, and what does English “was” keep?', answer: 'Perfect: has become. English “was our guardian” keeps the past sense. The Greek perfect says the role stands as a completed becoming.' },
      { prompt: 'What is the main verb, and what is ἵνα?', answer: 'γέγονεν is the main verb. ἵνα is purpose, in order that we might be justified, and δικαιωθῶμεν sits inside it.' },
      { prompt: 'Why is the accent on παιδαγωγὸς a grave?', answer: 'It is an acute that softened because ἡμῶν follows.' },
    ],
  }),
  exegesis({
    slug: 'ex-you-are-one',
    title: 'You are one',
    aim: 'Hear εἷς as masculine singular: one person, after male and female.',
    practices: ['Masculine singular εἷς', 'Plural subject ὑμεῖς with ἐστε'],
    reference: 'Galatians 3:28',
    chapter: 3,
    noteTitle: 'One, in the masculine singular',
    note: 'ἔνι means there is not. It is the verb of the three earlier clauses. The closing clause has its own verb, ἐστε. The subject ὑμεῖς is plural. The predicate εἷς is masculine singular, not the neuter “one thing” and not a feminine “one.” It follows ἄρσεν καὶ θῆλυ, male and female. The Greek adds a masculine singular person as what you all are. English “you are all one” keeps the sense and hides the gender of εἷς.',
    steps: [
      {
        title: 'There is not male and female',
        body: 'ἔνι carries those denials. ἄρσεν and θῆλυ are the last pair, joined by καὶ.',
        lines: [
          {
            form: 'οὐκ ἔνι ἄρσεν καὶ θῆλυ',
            sound: 'ook EN-ee AR-sen kahee THAY-loo',
            gloss: 'there is not male and female',
            note: 'ἔνι is the verb of this denial.',
            href: '/lexicon/G1762',
          },
        ],
      },
      {
        title: 'You are one',
        body: 'The predicate is masculine singular. The “you” is plural. The verb is ἐστε.',
        lines: [
          {
            form: 'πάντες γὰρ ὑμεῖς εἷς ἐστε',
            sound: 'PAN-tes gar hoo-MICE hice ES-te',
            gloss: 'for you all are one',
            note: 'εἷς is masculine singular. ἐστε is the main verb of this clause.',
            href: '/lexicon/G1520',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What gender and number is εἷς?', answer: 'Masculine singular. One person, not a neuter thing. The subject ὑμεῖς is plural.' },
      { prompt: 'What is the verb of the closing clause?', answer: 'ἐστε. ἔνι is the verb of the earlier denials.' },
    ],
  }),
  exegesis({
    slug: 'ex-the-son-became',
    title: 'The Son is the one who became',
    aim: 'See that γενόμενον is accusative with υἱὸν, so the Son, not θεὸς, is the one who became.',
    practices: ['Accusative γενόμενον', 'ἐξαπέστειλεν is the main verb'],
    reference: 'Galatians 4:4',
    chapter: 4,
    noteTitle: 'The case shows who was born',
    note: 'ὅτε ἦλθεν is the when-clause: when the fullness of the time came. The main verb is ἐξαπέστειλεν, aorist: God sent out. ὁ θεὸς is nominative, the subject of that sending. τὸν υἱὸν is accusative, the one sent. γενόμενον is an aorist participle, and it is accusative too, so it agrees with the Son: having become from a woman, having become under law. English “born of woman, born under the law” is the sense. The Greek participle is “having become,” and its case puts that becoming on the Son. God remains the subject of ἐξαπέστειλεν.',
    steps: [
      {
        title: 'God sent the Son',
        body: 'The verb comes before the subject. God is nominative. The Son is accusative.',
        lines: [
          {
            form: 'ἐξαπέστειλεν ὁ θεὸς τὸν υἱὸν',
            sound: 'ex-a-PE-stee-len ho the-OS ton hwee-ON',
            gloss: 'God sent out his Son',
            note: 'ἐξαπέστειλεν is the main verb. Subject θεὸς.',
            href: '/lexicon/G1821',
          },
        ],
      },
      {
        title: 'Having become from a woman',
        body: 'Both participles are accusative. They match the Son. They do not match the nominative God.',
        lines: [
          {
            form: 'γενόμενον ἐκ γυναικός γενόμενον ὑπὸ νόμον',
            sound: 'ghe-NO-me-non ek goo-nahee-KOS ghe-NO-me-non hoo-PO NO-mon',
            gloss: 'having become of a woman, having become under law',
            note: 'Accusative with υἱὸν. Aorist participles.',
            href: '/lexicon/G1096',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun does γενόμενον agree with, and how do you know?', answer: 'The Son, τὸν υἱὸν. The participle is accusative. θεὸς is nominative, the subject of ἐξαπέστειλεν.' },
      { prompt: 'What is the main verb, and where does ἦλθεν sit?', answer: 'ἐξαπέστειλεν is the main verb. ἦλθεν is the verb of the ὅτε clause.' },
    ],
  }),
  exegesis({
    slug: 'ex-the-spirit-cries',
    title: 'The Spirit is the one crying',
    aim: 'Hear κρᾶζον as neuter, agreeing with τὸ πνεῦμα.',
    practices: ['Neuter κρᾶζον', 'ἐξαπέστειλεν is the main verb'],
    reference: 'Galatians 4:6',
    chapter: 4,
    noteTitle: 'The crying word matches the Spirit',
    note: 'ὅτι ἐστε is “because you are sons.” ἐστε sits inside the ὅτι clause, so it is not the main verb. The main verb is ἐξαπέστειλεν, aorist: God sent out the Spirit. κρᾶζον is a present participle, neuter, so it agrees with τὸ πνεῦμα, not with the masculine υἱοί and not with θεὸς. The Spirit is the one crying. The cry is αββα ὁ πατήρ. In this text αββα carries no accent. πατήρ has the article: the Father.',
    steps: [
      {
        title: 'God sent the Spirit',
        body: 'The subject is God. The Spirit is accusative, the one sent into our hearts.',
        lines: [
          {
            form: 'ἐξαπέστειλεν ὁ θεὸς τὸ πνεῦμα',
            sound: 'ex-a-PE-stee-len ho the-OS to PNYOO-ma',
            gloss: 'God sent out the Spirit',
            note: 'ἐξαπέστειλεν is the main verb.',
            href: '/lexicon/G1821',
          },
        ],
      },
      {
        title: 'Crying, Abba, the Father',
        body: 'The participle is neuter. That is how the Greek says the Spirit cries. The Father has the article.',
        lines: [
          {
            form: 'κρᾶζον αββα ὁ πατήρ',
            sound: 'KRA-dzon AB-ba ho pa-TAYR',
            gloss: 'crying, Abba, the Father',
            note: 'Neuter participle with πνεῦμα. αββα is unaccented in this text.',
            href: '/lexicon/G2896',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun does κρᾶζον agree with?', answer: 'τὸ πνεῦμα, the Spirit. The participle is neuter. The sons and God are not the ones crying.' },
      { prompt: 'What is the main verb?', answer: 'ἐξαπέστειλεν. ἐστε is inside the ὅτι clause.' },
    ],
  }),
  exegesis({
    slug: 'ex-known-by-god',
    title: 'Having been known by God',
    aim: 'Hear γνωσθέντες as aorist passive: a completed being-known, with God as the agent.',
    practices: ['Aorist passive γνωσθέντες', 'ἐπιστρέφετε is the main verb'],
    reference: 'Galatians 4:9',
    chapter: 4,
    noteTitle: 'The aorist replaces the active',
    note: 'γνόντες is aorist active: having known God. μᾶλλον δὲ corrects it. γνωσθέντες is aorist passive: having been known. ὑπὸ θεοῦ names the agent, by God. English “to be known by God” can sound like a present state only. The Greek participle is aorist: a being-known that has taken place. The main verb of the sentence is ἐπιστρέφετε, present: how are you turning again. θέλετε is inside the relative οἷς, and δουλεύειν is an infinitive, so neither is the main verb.',
    steps: [
      {
        title: 'Having known, or rather having been known',
        body: 'The second participle is passive and aorist. God is the agent, genitive after ὑπὸ.',
        lines: [
          {
            form: 'γνόντες θεόν μᾶλλον δὲ γνωσθέντες ὑπὸ θεοῦ',
            sound: 'GNON-tes the-ON MAL-lon de gnos-THEN-tes hoo-PO the-OO',
            gloss: 'having known God, or rather having been known by God',
            note: 'Aorist passive. Agent θεοῦ.',
            href: '/lexicon/G1097',
          },
        ],
      },
      {
        title: 'How are you turning again',
        body: 'This present is the sentence’s question. The participles tell the ground of the rebuke.',
        lines: [
          {
            form: 'πῶς ἐπιστρέφετε πάλιν',
            sound: 'pos e-pee-STRE-fe-te PA-lin',
            gloss: 'how are you turning again',
            note: 'ἐπιστρέφετε is the main verb.',
            href: '/lexicon/G1994',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense and voice is γνωσθέντες?', answer: 'Aorist passive: having been known. ὑπὸ θεοῦ marks God as the agent. English “to be known” keeps the sense.' },
      { prompt: 'What is the main verb?', answer: 'ἐπιστρέφετε. θέλετε is inside the relative οἷς, and the participles are not the main verb.' },
    ],
  }),
  exegesis({
    slug: 'ex-has-been-born',
    title: 'He has been born',
    aim: 'Hear γεγέννηται as perfect passive, written once, with the son of the slave.',
    practices: ['Perfect γεγέννηται', 'No second finite verb for the free woman'],
    reference: 'Galatians 4:23',
    chapter: 4,
    noteTitle: 'The birth stands',
    note: 'English “was born” is a simple past. γεγέννηται is perfect passive: he has been born, and that birth stands as a completed fact. It is written with ὁ μὲν, the son from the slave woman, κατὰ σάρκα, according to the flesh. The other son, the one from the free woman, is followed by δι᾽ ἐπαγγελίας, through promise. That clause does not repeat a finite verb. The perfect is the tense the verse actually writes, and it belongs to the first son.',
    steps: [
      {
        title: 'The one from the slave woman',
        body: 'The subject is the article ὁ. The perfect is the verb. Flesh is the manner.',
        lines: [
          {
            form: 'ὁ μὲν ἐκ τῆς παιδίσκης κατὰ σάρκα γεγέννηται',
            sound: 'ho men ek tays pahee-DIS-kace ka-TA SAR-ka ghe-GHEN-nay-tahee',
            gloss: 'the one from the slave woman has been born according to the flesh',
            note: 'Perfect passive. This is the written verb.',
            href: '/lexicon/G1080',
          },
        ],
      },
      {
        title: 'The one from the free woman',
        body: 'The contrast names the mother and the means. It does not write a second finite verb.',
        lines: [
          {
            form: 'ὁ δὲ ἐκ τῆς ἐλευθέρας δι᾽ ἐπαγγελίας',
            sound: 'ho de ek tays e-lyoo-THE-ras dee e-pang-ghe-LEE-as',
            gloss: 'and the one from the free woman, through promise',
            note: 'No finite verb repeated.',
            href: '/lexicon/G1658',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is γεγέννηται, and what does “was born” keep?', answer: 'Perfect passive: has been born. English “was born” keeps the past sense. The Greek perfect says the birth stands.' },
      { prompt: 'Does the free woman’s clause write its own finite verb?', answer: 'No. It gives δι᾽ ἐπαγγελίας. The perfect is written with the son of the slave woman.' },
    ],
  }),
  exegesis({
    slug: 'ex-will-certainly-not-inherit',
    title: 'He will certainly not inherit',
    aim: 'Hear οὐ μὴ with the future κληρονομήσει as a strong denial.',
    practices: ['οὐ μὴ with the future', 'Subject ὁ υἱὸς'],
    reference: 'Galatians 4:30',
    chapter: 4,
    noteTitle: 'The doubled negative',
    note: 'The question’s verb is λέγει: what does the Scripture say. The command ἔκβαλε is aorist imperative: cast out. Then οὐ γὰρ μὴ κληρονομήσει. κληρονομήσει is future: he will inherit. οὐ μὴ with that future is a strong denial, stronger than a single οὐ. English “shall not inherit” is the sense. The Greek writes the future, and it writes both negatives. The subject is ὁ υἱὸς, the son of the slave woman. κληρονομήσει is the main verb of that γὰρ clause.',
    steps: [
      {
        title: 'Cast out',
        body: 'The quotation opens with an aorist command. That imperative is the verb of the command.',
        lines: [
          {
            form: 'ἔκβαλε τὴν παιδίσκην',
            sound: 'EK-ba-le tayn pahee-DIS-kayn',
            gloss: 'cast out the slave woman',
            note: 'Aorist imperative.',
            href: '/lexicon/G1544',
          },
        ],
      },
      {
        title: 'He will certainly not inherit',
        body: 'Read both negatives with the future. The son is the subject, nominative, after the verb.',
        lines: [
          {
            form: 'οὐ γὰρ μὴ κληρονομήσει ὁ υἱὸς',
            sound: 'oo gar may klay-ro-no-MAY-see ho hwee-OS',
            gloss: 'for the son will certainly not inherit',
            note: 'Future with οὐ μὴ. Main verb of this clause.',
            href: '/lexicon/G2816',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is κληρονομήσει, and what do οὐ μὴ add?', answer: 'Future. The two negatives make a strong denial: he will certainly not inherit. English “shall not” keeps the sense.' },
      { prompt: 'Who is the subject?', answer: 'ὁ υἱὸς, the son of the slave woman.' },
    ],
  }),
  exegesis({
    slug: 'ex-for-freedom',
    title: 'For freedom, Christ freed us',
    aim: 'Hear the fronted dative τῇ ἐλευθερίᾳ, and see that Χριστὸς is the subject.',
    practices: ['Dative ἐλευθερίᾳ', 'Subject Χριστὸς after ἡμᾶς'],
    reference: 'Galatians 5:1',
    chapter: 5,
    noteTitle: 'The dative stands first',
    note: 'τῇ ἐλευθερίᾳ is dative, and it stands first. English “for freedom” is the sense of that dative. ἡμᾶς is the object, us, and it comes before the subject. Χριστὸς is nominative, so Christ is the subject of ἠλευθέρωσεν. The verb is aorist: he freed us. That is the main verb of this clause. στήκετε begins the next sentence, a present imperative: keep standing. It is not the verb of the freeing.',
    steps: [
      {
        title: 'For freedom',
        body: 'The article and the noun are dative. Nothing in the case is an accusative object of the verb. The freedom is the end for which Christ freed us.',
        lines: [
          {
            form: 'τῇ ἐλευθερίᾳ',
            sound: 'tay e-lyoo-the-REE-a',
            gloss: 'for freedom',
            note: 'Dative, fronted.',
            href: '/lexicon/G1657',
          },
        ],
      },
      {
        title: 'Christ freed us',
        body: 'Read the order: us, then Christ, then the aorist. Christ is the subject even though he is not first.',
        lines: [
          {
            form: 'ἡμᾶς Χριστὸς ἠλευθέρωσεν',
            sound: 'hay-MAS khris-TOS ay-lyoo-THE-ro-sen',
            gloss: 'Christ freed us',
            note: 'ἠλευθέρωσεν is the main verb. Subject Χριστὸς.',
            href: '/lexicon/G1659',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is ἐλευθερίᾳ, and what is the English sense?', answer: 'Dative. For freedom. It stands first.' },
      { prompt: 'Which noun is the subject of ἠλευθέρωσεν?', answer: 'Χριστὸς. ἡμᾶς is the object, written before the subject. The verb is aorist.' },
      { prompt: 'Is στήκετε the verb of the freeing?', answer: 'No. It starts the next command: keep standing.' },
    ],
  }),
  exegesis({
    slug: 'ex-you-were-severed',
    title: 'You were severed',
    aim: 'Hear κατηργήθητε as aorist, and δικαιοῦσθε as present inside the οἵτινες clause.',
    practices: ['Aorist passive κατηργήθητε', 'Present δικαιοῦσθε inside the relative'],
    reference: 'Galatians 5:4',
    chapter: 5,
    noteTitle: 'A finished severance, an ongoing claim',
    note: 'κατηργήθητε is aorist passive: you were severed from Christ. English “you are severed” is the sense of the result. The Greek tense is aorist, a severance that took place. ἐξεπέσατε is also aorist: you fell from grace. Those two are the main verbs. δικαιοῦσθε is present, you are being justified, and it sits inside the οἵτινες clause, the very ones who. A verb inside that relative is not the main verb. English “would be justified” is the sense of their stance in law. The Greek tense of that stance is present.',
    steps: [
      {
        title: 'You were severed from Christ',
        body: 'The aorist passive is the sentence’s first blow. ἀπὸ Χριστοῦ names the person they were cut off from.',
        lines: [
          {
            form: 'κατηργήθητε ἀπὸ Χριστοῦ',
            sound: 'ka-tayr-GHAY-thay-te a-PO khris-TOO',
            gloss: 'you were severed from Christ',
            note: 'Aorist passive. A main verb.',
            href: '/lexicon/G2673',
          },
        ],
      },
      {
        title: 'You who are being justified in law',
        body: 'The present is their ongoing relation to law. It identifies who was severed. It does not replace the aorist.',
        lines: [
          {
            form: 'οἵτινες ἐν νόμῳ δικαιοῦσθε',
            sound: 'HOY-tee-nes en NO-mo dee-kahee-OOS-the',
            gloss: 'you who are being justified in law',
            note: 'Present, inside the οἵτινες clause.',
            href: '/lexicon/G1344',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is κατηργήθητε, and what does “are severed” keep?', answer: 'Aorist passive: you were severed. English “are severed” keeps the sense of the result.' },
      { prompt: 'Where does δικαιοῦσθε sit, and what tense is it?', answer: 'Inside the οἵτινες clause. It is present: you are being justified. It is not the main verb.' },
    ],
  }),
  exegesis({
    slug: 'ex-you-will-not-complete',
    title: 'You will not complete the desire',
    aim: 'Hear οὐ μὴ τελέσητε as aorist subjunctive: the desire will not be carried through.',
    practices: ['Aorist subjunctive with οὐ μὴ', 'Present imperative περιπατεῖτε'],
    reference: 'Galatians 5:16',
    chapter: 5,
    noteTitle: 'Keep walking, and do not complete it',
    note: 'Λέγω is the verb of address: I say. The command is περιπατεῖτε, present imperative: keep walking, with the dative πνεύματι, by the Spirit. τελέσητε is aorist subjunctive with οὐ μὴ: you will certainly not complete the desire of the flesh. The aorist looks at the desire not being brought to its end. English “you will not gratify” is the sense. The strong denial is its own clause, joined by καὶ. It is not a purpose clause, and it does not use ἵνα. περιπατεῖτε is the verb of the command. τελέσητε is the verb of the denial.',
    steps: [
      {
        title: 'Keep walking by the Spirit',
        body: 'The imperative is present. The dative has no preposition: by the Spirit.',
        lines: [
          {
            form: 'πνεύματι περιπατεῖτε',
            sound: 'PNYOO-ma-tee pe-ree-pa-TEE-te',
            gloss: 'keep walking by the Spirit',
            note: 'Present imperative. Bare dative.',
            href: '/lexicon/G4043',
          },
        ],
      },
      {
        title: 'You will certainly not complete it',
        body: 'The desire is the object. The verb is aorist subjunctive with the doubled negative.',
        lines: [
          {
            form: 'ἐπιθυμίαν σαρκὸς οὐ μὴ τελέσητε',
            sound: 'e-pee-thoo-MEE-an sar-KOS oo may te-LE-say-te',
            gloss: 'you will certainly not complete the desire of the flesh',
            note: 'Aorist subjunctive. Verb of the denial.',
            href: '/lexicon/G5055',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is τελέσητε, and what is the English sense?', answer: 'Aorist subjunctive with οὐ μὴ. You will certainly not complete the desire. English “will not gratify” keeps that sense.' },
      { prompt: 'What is the verb of the command?', answer: 'περιπατεῖτε, present imperative. πνεύματι is a dative, by the Spirit.' },
    ],
  }),
  exegesis({
    slug: 'ex-works-and-one-fruit',
    title: 'Works, and one fruit',
    aim: 'Hear plural τὰ ἔργα against singular ὁ καρπὸς.',
    practices: ['Plural works of the flesh', 'Singular fruit of the Spirit'],
    reference: 'Galatians 5:19–22',
    chapter: 5,
    noteTitle: 'Many works, one fruit',
    note: 'ἐστιν is the verb of the flesh list: the works are manifest. τὰ ἔργα is neuter plural, works, with the genitive τῆς σαρκὸς, of the flesh. ἐστιν is the verb of the other list. ὁ καρπὸς is masculine singular, the fruit, with the genitive τοῦ πνεύματός, of the Spirit. The list that follows, love and joy and peace, is many names for that one fruit. English can say “fruit” in the singular and still be heard as a pile of virtues. The Greek noun is singular, set against the plural works.',
    steps: [
      {
        title: 'The works of the flesh',
        body: 'The article τὰ is plural with ἔργα. The genitive says whose works.',
        lines: [
          {
            form: 'ἐστιν τὰ ἔργα τῆς σαρκὸς',
            sound: 'ES-tin ta ER-ga tays sar-KOS',
            gloss: 'the works of the flesh are',
            note: 'Neuter plural. Verb ἐστιν.',
            href: '/lexicon/G2041',
          },
        ],
      },
      {
        title: 'The fruit of the Spirit',
        body: 'The article ὁ is singular with καρπὸς. One fruit. The genitive says whose.',
        lines: [
          {
            form: 'ὁ δὲ καρπὸς τοῦ πνεύματός ἐστιν',
            sound: 'ho de kar-POS too PNYOO-ma-tos ES-tin',
            gloss: 'and the fruit of the Spirit is',
            note: 'Masculine singular. Verb ἐστιν.',
            href: '/lexicon/G2590',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What number is ἔργα, and what number is καρπὸς?', answer: 'ἔργα is plural, the works. καρπὸς is singular, the fruit.' },
      { prompt: 'What do the genitives add?', answer: 'τῆς σαρκὸς is of the flesh. τοῦ πνεύματός is of the Spirit.' },
    ],
  }),
  exegesis({
    slug: 'ex-they-crucified-the-flesh',
    title: 'They crucified the flesh',
    aim: 'Hear οἱ with the genitive as the subject, and ἐσταύρωσαν as aorist active.',
    practices: ['Article plus genitive as subject', 'Aorist active ἐσταύρωσαν'],
    reference: 'Galatians 5:24',
    chapter: 5,
    noteTitle: 'Those of Christ, and an aorist',
    note: 'The subject is οἱ τοῦ Χριστοῦ Ἰησοῦ: the ones of Christ Jesus. The article with the genitive does that work. English “those who belong to Christ Jesus” adds a verb of belonging. The Greek writes no such verb. The verb of the clause is ἐσταύρωσαν, aorist active: they crucified the flesh. English “have crucified” is the sense. The Greek tense is aorist, a past act, not the perfect of a state that stands, and the voice is active: they did it. σάρκα is the object, written before the verb.',
    steps: [
      {
        title: 'The ones of Christ Jesus',
        body: 'The article is the subject. The genitive names whose they are. No participle and no verb of belonging is written.',
        lines: [
          {
            form: 'οἱ δὲ τοῦ Χριστοῦ Ἰησοῦ',
            sound: 'hoy de too khris-TOO ee-ay-SOO',
            gloss: 'and those of Christ Jesus',
            note: 'Article plus genitive. This is the subject.',
            href: '/lexicon/G5547',
          },
        ],
      },
      {
        title: 'They crucified the flesh',
        body: 'The object stands first. The verb is aorist active.',
        lines: [
          {
            form: 'τὴν σάρκα ἐσταύρωσαν',
            sound: 'tayn SAR-ka e-STOW-ro-san',
            gloss: 'they crucified the flesh',
            note: 'Aorist active. ἐσταύρωσαν is the main verb.',
            href: '/lexicon/G4717',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is the subject, and what verb of belonging does the Greek write?', answer: 'οἱ with the genitive τοῦ Χριστοῦ Ἰησοῦ. It writes no verb of belonging.' },
      { prompt: 'What tense and voice is ἐσταύρωσαν?', answer: 'Aorist active: they crucified the flesh. English “have crucified” keeps the sense of that act.' },
    ],
  }),
  exegesis({
    slug: 'ex-by-the-spirit-again',
    title: 'By the Spirit, and by the Spirit',
    aim: 'Hear the dative πνεύματι twice, the second time in front of στοιχῶμεν.',
    practices: ['Bare dative, twice', 'Hortatory στοιχῶμεν'],
    reference: 'Galatians 5:25',
    chapter: 5,
    noteTitle: 'The same dative, moved forward',
    note: 'εἰ ζῶμεν is present indicative: if we live. πνεύματι is dative, by the Spirit, with no preposition. The main exhortation is στοιχῶμεν, present subjunctive: let us keep in line. The same dative is written again, in front of that verb, and καὶ ties the second dative to the verb. English “if we live by the Spirit, let us also keep in step with the Spirit” is the sense. The Greek adds the repeated bare dative, and it puts the second one before the verb.',
    steps: [
      {
        title: 'If we live by the Spirit',
        body: 'The if-clause verb is present. The dative is the means.',
        lines: [
          {
            form: 'εἰ ζῶμεν πνεύματι',
            sound: 'ee DZO-men PNYOO-ma-tee',
            gloss: 'if we live by the Spirit',
            note: 'Present indicative. Bare dative.',
            href: '/lexicon/G2198',
          },
        ],
      },
      {
        title: 'By the Spirit let us also walk',
        body: 'The dative is repeated and fronted. The verb is a present exhortation.',
        lines: [
          {
            form: 'πνεύματι καὶ στοιχῶμεν',
            sound: 'PNYOO-ma-tee kahee stoy-KHO-men',
            gloss: 'by the Spirit let us also keep in line',
            note: 'στοιχῶμεν is the main exhortation. Dative fronted.',
            href: '/lexicon/G4748',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is πνεύματι, and how many times is it written?', answer: 'Dative, twice, with no preposition. The second stands before στοιχῶμεν.' },
      { prompt: 'What is the verb of the exhortation?', answer: 'στοιχῶμεν, present subjunctive. ζῶμεν is the verb of the εἰ clause.' },
    ],
  }),

  exegesis({
    slug: 'ex-mend-you-all',
    title: 'You all mend, each one watches',
    aim: 'Hear καταρτίζετε as plural, and σκοπῶν as singular.',
    practices: ['Plural καταρτίζετε', 'Singular σκοπῶν'],
    reference: 'Galatians 6:1',
    chapter: 6,
    noteTitle: 'The command is plural, the watching is singular',
    note: 'ὑμεῖς οἱ πνευματικοὶ καταρτίζετε τὸν τοιοῦτον is plural: you, the spiritual ones, keep mending this person. καταρτίζετε is present imperative, and it is the main verb. προλημφθῇ sits inside ἐὰν, so that overtaking is not the main verb. σκοπῶν is a singular participle, and the caution is σὺ πειρασθῇς, you singular. The watching narrows to each one. πειρασθῇς is the verb of the μὴ caution, not the main verb. The grave on σεαυτὸν is an acute that softened because μὴ follows. Abbott-Smith takes καταρτίζω as to mend thoroughly.',
    steps: [
      {
        title: 'You all, keep mending',
        body: 'ὑμεῖς and καταρτίζετε are plural. This is the sentence verb. The grave on καταρτίζετε is an acute that softened because τὸν follows.',
        lines: [
          {
            form: 'ὑμεῖς οἱ πνευματικοὶ καταρτίζετε τὸν τοιοῦτον',
            sound: 'hoo-MICE hoy pnyoo-ma-tee-KOY ka-tar-TIDZ-e-te ton toy-OO-ton',
            gloss: 'you, the spiritual ones, keep mending this one',
            note: 'Present imperative. Plural. The main verb.',
            href: '/lexicon/G2675',
          },
        ],
      },
      {
        title: 'Looking, you singular',
        body: 'σκοπῶν is singular. So is σὺ πειρασθῇς. The participle is not a second main verb.',
        lines: [
          {
            form: 'σκοπῶν σεαυτὸν μὴ καὶ σὺ πειρασθῇς',
            sound: 'sko-PON se-ow-TON MAY kahee SOO pee-ras-THACE',
            gloss: 'looking to yourself, lest you too be tried',
            note: 'Singular participle. πειρασθῇς is inside the caution.',
            href: '/lexicon/G4648',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Galatians 6:1?', answer: 'καταρτίζετε, present imperative. προλημφθῇ sits inside ἐὰν. σκοπῶν is a participle. πειρασθῇς is the verb of the caution.' },
      { prompt: 'What number is καταρτίζετε, and what number is σκοπῶν?', answer: 'καταρτίζετε is plural, with ὑμεῖς. σκοπῶν and σὺ πειρασθῇς are singular.' },
      { prompt: 'Why is the accent on σεαυτὸν a grave?', answer: 'It is an acute that softened because μὴ follows.' },
    ],
  }),
  exegesis({
    slug: 'ex-you-will-fulfill',
    title: 'You will fulfill',
    aim: 'Hear ἀναπληρώσετε as future: the fulfilling follows the carrying.',
    practices: ['Imperative βαστάζετε', 'Future ἀναπληρώσετε'],
    reference: 'Galatians 6:2',
    chapter: 6,
    noteTitle: 'The second verb is future',
    note: 'ἀλλήλων τὰ βάρη βαστάζετε is the command: keep carrying the heavy loads of one another. βαστάζετε is present imperative, the verb of that clause. καὶ οὕτως ἀναπληρώσετε τὸν νόμον τοῦ Χριστοῦ is future: and in this way you will fulfill the law of Christ. ἀναπληρώσετε is the verb of the second clause. Both verbs stand in the main line. Neither sits inside ὅτι, ἵνα, ἐάν, a relative, or ὅπου.',
    steps: [
      {
        title: 'Keep carrying the heavy loads',
        body: 'The object stands first. βαστάζετε is the verb of this clause.',
        lines: [
          {
            form: 'ἀλλήλων τὰ βάρη βαστάζετε',
            sound: 'al-LAY-lon ta BA-ray bas-TADZ-e-te',
            gloss: 'keep carrying the heavy loads of one another',
            note: 'Present imperative. Verb of this clause.',
            href: '/lexicon/G941',
          },
        ],
      },
      {
        title: 'You will fulfill the law of Christ',
        body: 'ἀναπληρώσετε is future indicative. The fulfilling is what will follow.',
        lines: [
          {
            form: 'καὶ οὕτως ἀναπληρώσετε τὸν νόμον τοῦ Χριστοῦ',
            sound: 'kahee HOO-toce a-na-play-RO-se-te ton NO-mon too khris-TOO',
            gloss: 'and in this way you will fulfill the law of Christ',
            note: 'Future indicative. Verb of this clause.',
            href: '/lexicon/G378',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἀναπληρώσετε, and which clause does it govern?', answer: 'Future indicative. It is the verb of the second clause, καὶ οὕτως ἀναπληρώσετε.' },
      { prompt: 'What is the verb of the first clause?', answer: 'βαστάζετε, present imperative.' },
    ],
  }),
  exegesis({
    slug: 'ex-misleads-his-mind',
    title: 'He misleads his own mind',
    aim: 'Hear φρεναπατᾷ as mind-misleading, with ὤν as a participle.',
    practices: ['Participle ὤν', 'Main verb φρεναπατᾷ'],
    reference: 'Galatians 6:3',
    chapter: 6,
    noteTitle: 'A participle of being nothing',
    note: 'The sentence verb is φρεναπατᾷ: he misleads his own mind. μηδὲν ὤν is a participle standing with the one who thinks he is something: being nothing. δοκεῖ is the verb inside εἰ. εἶναί is the infinitive. The grave on μηδὲν is an acute that softened because ὤν follows. Thayer takes φρεναπατάω as to be a mind-misleader.',
    steps: [
      {
        title: 'Being nothing',
        body: 'ὤν is a present participle. It is not a finite verb of its own.',
        lines: [
          {
            form: 'μηδὲν ὤν',
            sound: 'may-DEN ON',
            gloss: 'being nothing',
            note: 'Participle. Grave on μηδὲν because ὤν follows.',
            href: '/lexicon/G1510',
          },
        ],
      },
      {
        title: 'He misleads his own mind',
        body: 'φρεναπατᾷ is present indicative. This is the main verb.',
        lines: [
          {
            form: 'φρεναπατᾷ ἑαυτόν',
            sound: 'fre-na-pa-TA he-ow-TON',
            gloss: 'he misleads his own mind',
            note: 'Present indicative. The main verb.',
            href: '/lexicon/G5422',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb, and what is ὤν?', answer: 'φρεναπατᾷ is the main verb. ὤν is a participle. δοκεῖ sits inside εἰ. εἶναί is an infinitive.' },
      { prompt: 'What does φρεναπατᾷ add?', answer: 'It names a misleading of the mind. Thayer takes φρεναπατάω as a mind-misleader.' },
    ],
  }),
  exegesis({
    slug: 'ex-his-own-pack',
    title: 'His own pack',
    aim: 'Hear φορτίον as his own pack, and βαστάσει as future.',
    practices: ['Noun φορτίον', 'Future βαστάσει'],
    reference: 'Galatians 6:5',
    chapter: 6,
    noteTitle: 'A pack, and a future',
    note: 'ἕκαστος γὰρ τὸ ἴδιον φορτίον βαστάσει. βαστάσει is future: each one will carry his own pack. It is the main verb. φορτίον is a pack. Galatians 6:2 wrote βάρη for the heavy loads they carry now. This line writes a different noun, and the verb is future. Thayer takes φορτίον as a load, a piece of freight.',
    steps: [
      {
        title: 'His own pack',
        body: 'φορτίον is the noun. βάρη in 6:2 is a different word.',
        lines: [
          {
            form: 'τὸ ἴδιον φορτίον',
            sound: 'to ID-ee-on for-TEE-on',
            gloss: 'his own pack',
            note: 'A different noun from βάρη in Galatians 6:2.',
            href: '/lexicon/G5413',
          },
        ],
      },
      {
        title: 'He will carry it',
        body: 'βαστάσει is future indicative, the main verb.',
        lines: [
          {
            form: 'ἕκαστος γὰρ τὸ ἴδιον φορτίον βαστάσει',
            sound: 'HEK-as-tos gar to ID-ee-on for-TEE-on bas-TA-see',
            gloss: 'for each one will carry his own pack',
            note: 'Future indicative. The main verb.',
            href: '/lexicon/G941',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb, and what tense is it?', answer: 'βαστάσει, future indicative.' },
      { prompt: 'How does φορτίον differ from the noun in Galatians 6:2?', answer: '6:2 writes βάρη, the heavy loads. This verse writes φορτίον, his own pack. Thayer takes φορτίον as a load, a piece of freight.' },
    ],
  }),
  exegesis({
    slug: 'ex-this-he-will-reap',
    title: 'This he will reap',
    aim: 'Hear θερίσει as the sentence verb, with σπείρῃ inside ἐὰν.',
    practices: ['σπείρῃ inside ἐὰν', 'Future θερίσει'],
    reference: 'Galatians 6:7',
    chapter: 6,
    noteTitle: 'The sowing sits inside ἐάν',
    note: 'ὃ γὰρ ἐὰν σπείρῃ ἄνθρωπος τοῦτο καὶ θερίσει. σπείρῃ sits inside the relative ὃ and inside ἐὰν, so the sowing is not the sentence verb. The sentence verb is θερίσει, future: this he will also reap. The earlier clause has its own verb, μυκτηρίζεται, present passive. πλανᾶσθε is the opening prohibition.',
    steps: [
      {
        title: 'Whatever he sows',
        body: 'σπείρῃ is subjunctive. It sits inside ὃ and inside ἐὰν.',
        lines: [
          {
            form: 'ὃ γὰρ ἐὰν σπείρῃ ἄνθρωπος',
            sound: 'ho gar e-AN SPEE-ray AN-thro-pos',
            gloss: 'for whatever a person sows',
            note: 'Subjunctive inside ἐὰν and inside the relative. Not the main verb.',
            href: '/lexicon/G4687',
          },
        ],
      },
      {
        title: 'This he will reap',
        body: 'θερίσει is future indicative. This is the main verb of the sentence.',
        lines: [
          {
            form: 'τοῦτο καὶ θερίσει',
            sound: 'TOO-to kahee the-REE-see',
            gloss: 'this he will also reap',
            note: 'Future indicative. The main verb.',
            href: '/lexicon/G2325',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Is σπείρῃ the main verb?', answer: 'No. It sits inside ἐὰν and inside the relative ὃ. θερίσει is the sentence verb, future.' },
      { prompt: 'What verb does the earlier clause use?', answer: 'μυκτηρίζεται, present passive. πλανᾶσθε is the opening prohibition.' },
    ],
  }),
  exegesis({
    slug: 'ex-into-then-out-of',
    title: 'Into the flesh, out of the flesh',
    aim: 'Hear εἰς on the way in and ἐκ on the way out, with both harvest verbs inside ὅτι.',
    practices: ['εἰς then ἐκ', 'Both harvest verbs inside ὅτι'],
    reference: 'Galatians 6:8',
    chapter: 6,
    noteTitle: 'The direction turns',
    note: 'ὅτι opens the explanation of the reaping in 6:7. ὁ σπείρων εἰς τὴν σάρκα ἑαυτοῦ ἐκ τῆς σαρκὸς θερίσει φθοράν. He sows into his own flesh. He reaps decay out of the flesh. The Spirit line makes the same turn: ὁ δὲ σπείρων εἰς τὸ πνεῦμα ἐκ τοῦ πνεύματος θερίσει ζωὴν αἰώνιον. Both θερίσει forms sit inside ὅτι, so they are not a new main verb. σπείρων is a participle, and so is the second σπείρων. The grave on σαρκὸς is an acute that softened because θερίσει follows. The grave on ζωὴν softened because αἰώνιον follows.',
    steps: [
      {
        title: 'Sowing into his own flesh',
        body: 'σπείρων is a participle. εἰς marks where he sows.',
        lines: [
          {
            form: 'ὁ σπείρων εἰς τὴν σάρκα ἑαυτοῦ',
            sound: 'ho SPEE-ron ice TAYN SAR-ka he-ow-TOO',
            gloss: 'the one who sows into his own flesh',
            note: 'Participle. εἰς is into.',
            href: '/lexicon/G4687',
          },
        ],
      },
      {
        title: 'Reaping out of the flesh',
        body: 'ἐκ marks what he reaps out of. θερίσει sits inside ὅτι.',
        lines: [
          {
            form: 'ἐκ τῆς σαρκὸς θερίσει φθοράν',
            sound: 'ek TAYS sar-KOS the-REE-see ftho-RAN',
            gloss: 'out of the flesh he will reap decay',
            note: 'Inside ὅτι. Grave on σαρκὸς because θερίσει follows.',
            href: '/lexicon/G2325',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Where do the two θερίσει forms sit?', answer: 'Inside ὅτι. They explain the reaping whose verb is θερίσει in 6:7. They are not a new main verb. σπείρων is a participle.' },
      { prompt: 'What change of direction does the line write?', answer: 'He sows εἰς the flesh. He reaps ἐκ the flesh. The Spirit line does the same with πνεῦμα and πνεύματος.' },
    ],
  }),
  exegesis({
    slug: 'ex-i-wrote',
    title: 'I wrote with how large letters',
    aim: 'Hear ἔγραψα as aorist, and πηλίκοις as how large.',
    practices: ['Aorist ἔγραψα', 'πηλίκοις, how large'],
    reference: 'Galatians 6:11',
    chapter: 6,
    noteTitle: 'The writing verb is aorist',
    note: 'Ἴδετε is a separate imperative clause: look. The writing clause has its own verb, ἔγραψα, aorist: I wrote. ἔγραψα is the main verb of that sentence. πηλίκοις asks how large, and γράμμασιν is the dative, the letters in which he wrote. τῇ ἐμῇ χειρί is the dative of his own hand. Neither verb sits inside ὅτι, ἵνα, ἐάν, a relative, or ὅπου.',
    steps: [
      {
        title: 'Look',
        body: 'Ἴδετε is an aorist imperative in a clause of its own.',
        lines: [
          {
            form: 'Ἴδετε',
            sound: 'ID-e-te',
            gloss: 'Look',
            note: 'A separate imperative clause.',
            href: '/lexicon/G1492',
          },
        ],
      },
      {
        title: 'I wrote with how large letters',
        body: 'ἔγραψα is aorist indicative. It is the main verb of the writing.',
        lines: [
          {
            form: 'πηλίκοις ὑμῖν γράμμασιν ἔγραψα',
            sound: 'pay-LEE-koice hoo-MIN GRAM-ma-sin E-graps-a',
            gloss: 'I wrote to you with how large letters',
            note: 'Aorist indicative. The main verb of this clause.',
            href: '/lexicon/G1125',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of the writing, and what tense is it?', answer: 'ἔγραψα, aorist. Ἴδετε is a separate imperative clause.' },
      { prompt: 'What does πηλίκοις ask?', answer: 'How large the letters are. γράμμασιν is the dative of those letters.' },
    ],
  }),
  exegesis({
    slug: 'ex-in-order-that-not',
    title: 'In order that they might not be persecuted',
    aim: 'Hear ἵνα as purpose, and ἀναγκάζουσιν as the main verb.',
    practices: ['Main verb ἀναγκάζουσιν', 'Purpose ἵνα'],
    reference: 'Galatians 6:12',
    chapter: 6,
    noteTitle: 'Purpose, and the verb that compels',
    note: 'ὅσοι θέλουσιν sits inside the relative, so θέλουσιν is not the main verb. The main verb is ἀναγκάζουσιν: these people compel you to get circumcised. περιτέμνεσθαι is the infinitive. ἵνα τῷ σταυρῷ τοῦ Χριστοῦ μὴ διώκωνται is purpose: in order that they might not be persecuted for the cross of Christ. διώκωνται sits inside ἵνα, so it is not the main verb. Smyth marks ἵνα as the purpose particle.',
    steps: [
      {
        title: 'These people compel you',
        body: 'ἀναγκάζουσιν is present indicative. It is the main verb.',
        lines: [
          {
            form: 'οὗτοι ἀναγκάζουσιν ὑμᾶς περιτέμνεσθαι',
            sound: 'HOO-toy a-nang-KADZ-oo-sin hoo-MAS pe-ree-TEM-nes-thahee',
            gloss: 'these people compel you to get circumcised',
            note: 'Present indicative. The main verb.',
            href: '/lexicon/G315',
          },
        ],
      },
      {
        title: 'In order that they might not be persecuted',
        body: 'ἵνα is purpose. διώκωνται is the verb inside it.',
        lines: [
          {
            form: 'ἵνα τῷ σταυρῷ τοῦ Χριστοῦ μὴ διώκωνται',
            sound: 'HEE-na to stow-RO too khris-TOO MAY dee-O-kon-tahee',
            gloss: 'in order that they might not be persecuted for the cross of Christ',
            note: 'Inside ἵνα. Purpose. Not the main verb.',
            href: '/lexicon/G2443',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'ἀναγκάζουσιν. θέλουσιν sits inside ὅσοι. διώκωνται sits inside ἵνα.' },
      { prompt: 'What kind of ἵνα is this?', answer: 'Purpose: in order that they might not be persecuted. Smyth marks ἵνα as the purpose particle.' },
    ],
  }),
  exegesis({
    slug: 'ex-may-it-not-be',
    title: 'May it not come to be',
    aim: 'Hear γένοιτο as a wish, and the perfect as inside the relative.',
    practices: ['Optative γένοιτο', 'Perfect inside οὗ'],
    reference: 'Galatians 6:14',
    chapter: 6,
    noteTitle: 'A wish, then a perfect inside the relative',
    note: 'The main verb is γένοιτο, aorist optative: may it not come to be for me to boast, except in the cross. καυχᾶσθαι is the infinitive. δι᾽ οὗ ἐμοὶ κόσμος ἐσταύρωται κἀγὼ κόσμῳ is a relative clause. The perfect ἐσταύρωται sits inside that relative, so it is not the wish’s verb. The world stands crucified to me. κἀγὼ κόσμῳ writes no second verb: and I to the world. The grave on the first ἐμοὶ softened because δὲ follows. The grave on the second ἐμοὶ softened because κόσμος follows. Burton treats μὴ γένοιτο as an optative of wishing.',
    steps: [
      {
        title: 'May it not come to be',
        body: 'γένοιτο is aorist optative. It is the main verb.',
        lines: [
          {
            form: 'ἐμοὶ δὲ μὴ γένοιτο καυχᾶσθαι',
            sound: 'e-MOY de MAY GHE-noy-to kow-KHAS-thahee',
            gloss: 'may it not come to be for me to boast',
            note: 'Aorist optative. The main verb. Grave on ἐμοὶ because δὲ follows.',
            href: '/lexicon/G1096',
          },
        ],
      },
      {
        title: 'The world stands crucified to me',
        body: 'ἐσταύρωται is perfect, inside the relative. κἀγὼ κόσμῳ adds no new verb.',
        lines: [
          {
            form: 'δι᾽ οὗ ἐμοὶ κόσμος ἐσταύρωται κἀγὼ κόσμῳ',
            sound: 'dee HOO e-MOY KOS-mos e-STOW-ro-tahee ka-GO KOS-mo',
            gloss: 'through which the world stands crucified to me, and I to the world',
            note: 'Perfect inside the relative οὗ. The second half has no verb.',
            href: '/lexicon/G4717',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: 'γένοιτο, aorist optative. ἐσταύρωται is perfect inside the relative δι᾽ οὗ. Burton treats the optative as a wish.' },
      { prompt: 'What verb does κἀγὼ κόσμῳ write?', answer: 'None. The perfect is not written again.' },
      { prompt: 'Why is the accent on ἐμοὶ a grave?', answer: 'It is an acute that softened because δὲ follows.' },
    ],
  }),
  exegesis({
    slug: 'ex-peace-without-a-verb',
    title: 'Peace, with no verb',
    aim: 'Hear the peace as a line with no finite verb, and στοιχήσουσιν inside ὅσοι.',
    practices: ['Future inside ὅσοι', 'A blessing with no finite verb'],
    reference: 'Galatians 6:16',
    chapter: 6,
    noteTitle: 'The blessing writes no verb',
    note: 'ὅσοι τῷ κανόνι τούτῳ στοιχήσουσιν puts the only finite verb inside the relative. στοιχήσουσιν is future: as many as will keep in line with this rule. It is not the verb of the blessing. The line then writes εἰρήνη ἐπ᾽ αὐτοὺς καὶ ἔλεος, peace upon them and mercy, with no finite verb. The grave on αὐτοὺς is an acute that softened because καὶ follows.',
    steps: [
      {
        title: 'As many as will keep in line',
        body: 'στοιχήσουσιν is future. It sits inside ὅσοι.',
        lines: [
          {
            form: 'ὅσοι τῷ κανόνι τούτῳ στοιχήσουσιν',
            sound: 'HO-soy to ka-NO-nee TOO-to stoy-KHAY-soo-sin',
            gloss: 'as many as will keep in line with this rule',
            note: 'Future, inside the relative. Not the verb of the blessing.',
            href: '/lexicon/G4748',
          },
        ],
      },
      {
        title: 'Peace upon them, and mercy',
        body: 'The blessing writes no finite verb.',
        lines: [
          {
            form: 'εἰρήνη ἐπ᾽ αὐτοὺς καὶ ἔλεος',
            sound: 'ee-RAY-nay ep ow-TOOCE kahee E-le-os',
            gloss: 'peace upon them, and mercy',
            note: 'No finite verb. Grave on αὐτοὺς because καὶ follows.',
            href: '/lexicon/G1515',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Where is στοιχήσουσιν, and what tense is it?', answer: 'Future, inside ὅσοι. It is not the verb of the peace line.' },
      { prompt: 'What finite verb does εἰρήνη ἐπ᾽ αὐτοὺς καὶ ἔλεος write?', answer: 'None.' },
    ],
  }),
  exegesis({
    slug: 'ex-carrying-the-marks',
    title: 'I am carrying the marks',
    aim: 'Hear βαστάζω as present: he is carrying the marks of Jesus.',
    practices: ['Imperative παρεχέτω', 'Present βαστάζω'],
    reference: 'Galatians 6:17',
    chapter: 6,
    noteTitle: 'The marks are being carried now',
    note: 'κόπους μοι μηδεὶς παρεχέτω is the first clause. παρεχέτω is a third-person present imperative: let no one keep causing me troubles. The next clause has its own verb, βαστάζω, present: I am carrying the marks of Jesus in my body. The present says the carrying is going on. Neither verb sits inside ὅτι, ἵνα, ἐάν, a relative, or ὅπου. The grave on σώματί is an acute that softened because μου follows.',
    steps: [
      {
        title: 'Let no one keep causing troubles',
        body: 'παρεχέτω is third-person present imperative, the verb of this clause.',
        lines: [
          {
            form: 'κόπους μοι μηδεὶς παρεχέτω',
            sound: 'KO-pooce moy may-DICE pa-re-KHE-to',
            gloss: 'let no one keep causing me troubles',
            note: 'Third-person present imperative. Verb of this clause.',
            href: '/lexicon/G3930',
          },
        ],
      },
      {
        title: 'I am carrying the marks',
        body: 'βαστάζω is present indicative, the verb of this clause.',
        lines: [
          {
            form: 'τὰ στίγματα τοῦ Ἰησοῦ ἐν τῷ σώματί μου βαστάζω',
            sound: 'ta STIG-ma-ta too ee-ay-SOO en to SO-ma-tee moo bas-TADZ-o',
            gloss: 'I am carrying the marks of Jesus in my body',
            note: 'Present indicative. Grave on σώματί because μου follows.',
            href: '/lexicon/G941',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is βαστάζω?', answer: 'Present. He is carrying the marks. It is the verb of its own clause.' },
      { prompt: 'What is the verb of the first clause?', answer: 'παρεχέτω, third-person present imperative.' },
    ],
  }),
  exegesis({
    slug: 'ex-with-your-spirit',
    title: 'With your spirit',
    aim: 'Hear the closing as a line with no finite verb, grace with your spirit.',
    practices: ['No finite verb', 'μετὰ with the genitive'],
    reference: 'Galatians 6:18',
    chapter: 6,
    noteTitle: 'The grace stands, with no verb',
    note: 'Ἡ χάρις τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ μετὰ τοῦ πνεύματος ὑμῶν ἀδελφοί ἀμήν. The closing writes no finite verb. The grace stands with your spirit. μετὰ takes the genitive πνεύματος. ἀδελφοί is the address. The grave on μετὰ is an acute that softened because τοῦ follows. The grave on ἀδελφοί softened because ἀμήν follows.',
    steps: [
      {
        title: 'The grace of our Lord',
        body: 'The line names the grace and writes no verb.',
        lines: [
          {
            form: 'Ἡ χάρις τοῦ κυρίου ἡμῶν Ἰησοῦ Χριστοῦ',
            sound: 'hay KHA-ris too koo-REE-oo hay-MON ee-ay-SOO khris-TOO',
            gloss: 'the grace of our Lord Jesus Christ',
            note: 'No finite verb.',
            href: '/lexicon/G5485',
          },
        ],
      },
      {
        title: 'With your spirit',
        body: 'μετὰ takes the genitive. The grave softened because τοῦ follows.',
        lines: [
          {
            form: 'μετὰ τοῦ πνεύματος ὑμῶν ἀδελφοί ἀμήν',
            sound: 'me-TA too PNYOO-ma-tos hoo-MON a-del-FOY a-MAYN',
            gloss: 'with your spirit, brothers. Amen.',
            note: 'Genitive after μετὰ. Grave on μετὰ because τοῦ follows.',
            href: '/lexicon/G3326',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What finite verb does the closing write?', answer: 'None.' },
      { prompt: 'What case follows μετὰ?', answer: 'The genitive, πνεύματος. The grave on μετὰ softened because τοῦ follows.' },
    ],
  }),
]

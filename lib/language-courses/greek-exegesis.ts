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
    aim: 'See that {{1:1:15}} {{1:1:16}} belongs with {{1:1:14}}, so the Father is the one who raised him.',
    practices: ['The participle sits with the Father', 'A greeting with no finite verb'],
    reference: 'Galatians 1:1',
    chapter: 1,
    noteTitle: 'Which name the raising belongs to',
    note: '{{1:1:9}} governs two genitives, {{1:1:10}} {{1:1:11}} and {{1:1:13}} {{1:1:14}}. Both names are genitive, so the case by itself does not say who raised him. {{1:1:16}} is an aorist participle, and it is genitive too. The article {{1:1:15}} stands immediately after {{1:1:14}} and attaches the raising to the Father. The verse has no finite verb. The grave on {{1:1:14}} is an acute that softened because {{1:1:15}} follows.',
    steps: [
      {
        title: 'Through Jesus Christ and God the Father',
        body: 'The positive line is {{1:1:9}} with the genitive. {{1:1:12}} joins Jesus Christ and God the Father. It does not start a new sentence.',
        lines: [
          {
            form: '{{1:1:9-15}}',
            sound: 'di-a ee-ay-SOO khris-TOO kye the-OO pa-tros',
            gloss: 'through Jesus Christ and God the Father',
            note: 'Both names are genitive after διά.',
            href: '/lexicon/G1223',
          },
        ],
      },
      {
        title: 'The one who raised him',
        body: '{{1:1:16}} is aorist: the raising is a completed act. {{1:1:17}} is the one who was raised. The article after {{1:1:14}} makes the Father the one who raised him.',
        lines: [
          {
            form: '{{1:1:14-20}}',
            sound: 'pa-tros too e-GAY-ran-tos ow-ton ek ne-KRON',
            gloss: 'the Father who raised him from the dead',
            note: 'Aorist participle. The verse has no finite verb.',
            href: '/lexicon/G1453',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Who raised him, and what shows it?', answer: 'God the Father. {{1:1:15}} {{1:1:16}} stands with {{1:1:14}}.' },
      { prompt: 'Is {{1:1:16}} the main verb?', answer: 'No. It is an aorist participle. Galatians 1:1 has no finite verb.' },
      { prompt: 'Why is the accent on {{1:1:14}} a grave?', answer: 'It is an acute that softened because {{1:1:15}} follows.' },
    ],
  }),
  exegesis({
    slug: 'ex-age-that-stands',
    title: 'The age that stands present',
    aim: 'Hear {{1:4:14}} as a perfect participle: the age has already come to stand as the present one.',
    practices: ['The perfect participle {{1:4:14}}', '{{1:4:8}} sits inside {{1:4:7}}'],
    reference: 'Galatians 1:4',
    chapter: 1,
    noteTitle: 'Present, as a finished arrival',
    note: 'English calls it the present evil age. {{1:4:14}} is the perfect participle of ἐνίστημι: the age has set in and stands as the one now here. The article {{1:4:13}} puts both {{1:4:14}} and {{1:4:15}} with {{1:4:12}}. {{1:4:8}} is aorist middle subjunctive, and it sits inside {{1:4:7}}, so it is not an independent main verb. The line still hangs on the aorist participle {{1:4:1}}, the one who gave himself. Abbott-Smith takes the middle of ἐξαιρέω as rescue.',
    steps: [
      {
        title: 'The age, the one that has set in',
        body: 'Read the article twice. The second {{1:4:13}} tells you that “present” and “evil” both describe this age. The perfect says the age is not on its way. It stands as already present.',
        lines: [
          {
            form: '{{1:4:11-16}}',
            sound: 'ek too ai-OH-nos too e-nes-TOH-tos po-nay-ROO',
            gloss: 'out of the present evil age',
            note: 'Perfect participle: it stands as present.',
            href: '/lexicon/G1764',
          },
        ],
      },
      {
        title: 'The verb inside ὅπως',
        body: '{{1:4:8}} means he might rescue us. It is the verb of the {{1:4:7}} clause, the purpose of the giving. The giving itself is the participle {{1:4:1}}, aorist: he gave himself.',
        lines: [
          {
            form: '{{1:4:0-9}}',
            sound: 'too DON-tos he-ow-TON hu-PER tohn ha-mar-tee-OHN hay-MOHN HO-pohs e-XE-lay-tai hay-MAS',
            gloss: 'who gave himself for our sins, so that he might rescue us',
            note: '{{1:4:8}} is inside {{1:4:7}}.',
            href: '/lexicon/G1807',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is {{1:4:14}}, and what does the English “present” keep?', answer: 'Perfect participle. The age has set in and stands as the present one. English “present” keeps that sense.' },
      { prompt: 'Is {{1:4:8}} an independent main verb?', answer: 'No. It is aorist middle subjunctive inside {{1:4:7}}.' },
    ],
  }),
  exegesis({
    slug: 'ex-transferring-yourselves',
    title: 'You are transferring yourselves',
    aim: 'Hear {{1:6:4}} as present middle: the deserting is underway, and they are in the act.',
    practices: ['Present middle {{1:6:4}}', '{{1:6:0}} is the main verb'],
    reference: 'Galatians 1:6',
    chapter: 1,
    noteTitle: 'A move that is still going on',
    note: '{{1:6:0}} is present: I am amazed. {{1:6:1}} gives the content of the amazement, not a purpose. Inside that {{1:6:1}}, {{1:6:4}} is present middle. The form puts the action with them: you are transferring yourselves, away from the one who called you and on toward a different gospel. English “you are turning” can sound like a shove from outside. The Greek middle keeps the move in their hands, and the present says it is underway. {{1:6:4}} is not the main verb.',
    steps: [
      {
        title: 'I am amazed that',
        body: 'The sentence’s verb is {{1:6:0}}. What he is amazed at follows {{1:6:1}}. That {{1:6:1}} is content.',
        lines: [
          {
            form: '{{1:6:0-5}}',
            sound: 'thow-MA-zoh HO-ti HOO-tohs ta-KHE-ohs me-ta-TI-thes-the',
            gloss: 'I am amazed that so quickly you are transferring yourselves',
            note: '{{1:6:0}} is the main verb.',
            href: '/lexicon/G2296',
          },
        ],
      },
      {
        title: 'The present middle',
        body: '{{1:6:4}} is not a past decision told as over. It is present. From {{1:6:5}} the one who called them, toward {{1:6:12}} another gospel: the middle is a transfer they are making.',
        lines: [
          {
            form: '{{1:6:4-15}}',
            sound: 'me-ta-TI-thes-the a-PO too ka-LE-san-tos hu-MAS en KHA-ri-ti khris-TOO ays HE-te-ron eu-an-GE-li-on',
            gloss: 'you are transferring yourselves from the one who called you in the grace of Christ to a different gospel',
            note: 'Present middle, inside {{1:6:1}}.',
            href: '/lexicon/G3346',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of Galatians 1:6?', answer: '{{1:6:0}}. {{1:6:4}} is inside {{1:6:1}}.' },
      { prompt: 'What does the present middle add?', answer: 'They are transferring themselves, and the move is underway.' },
      { prompt: 'Is {{1:6:1}} purpose?', answer: 'No. It is the content of the amazement.' },
    ],
  }),
  exegesis({
    slug: 'ex-different-not-another',
    title: 'A different gospel, not another',
    aim: 'Keep {{1:6:13}} and {{1:7:3}} as two words. English uses one word, “another,” for both.',
    practices: ['{{1:6:13}} for a different kind', '{{1:7:3}} for another of the same kind'],
    reference: 'Galatians 1:6–7',
    chapter: 1,
    noteTitle: 'Two words the English folds together',
    note: '{{1:6:13}} {{1:6:14}} names a gospel of another kind. The next line says {{1:7:0}} {{1:7:1}} {{1:7:2}} {{1:7:3}}: which is not another one of the same kind. Thayer marks ἕτερος as other of a different kind, and ἄλλος as another besides, of the same kind. {{1:7:2}} is inside the relative {{1:7:0}}, so it is not the main verb of verse 6. That main verb remains {{1:6:0}}. In verse 7 the verb of “there are some who trouble you” is {{1:7:7}}.',
    steps: [
      {
        title: 'A different kind',
        body: '{{1:6:13}} is the word in the amazement. It says the gospel they are moving toward is different in kind.',
        lines: [
          {
            form: '{{1:6:13-15}}',
            sound: 'HE-te-ron eu-an-GE-li-on',
            gloss: 'a different gospel',
            note: 'Different in kind.',
            href: '/lexicon/G2087',
          },
        ],
      },
      {
        title: 'Not another of the same kind',
        body: '{{1:7:3}} is the other word. The relative says this different gospel is not a second gospel of the same kind. {{1:7:2}} belongs to {{1:7:0}}.',
        lines: [
          {
            form: '{{1:7:0-4}}',
            sound: 'ho ook ES-tin AL-lo',
            gloss: 'which is not another',
            note: '{{1:7:2}} is inside the relative.',
            href: '/lexicon/G243',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between {{1:6:13}} and {{1:7:3}}?', answer: '{{1:6:13}} is a different kind. {{1:7:3}} is another of the same kind. Thayer keeps those senses apart.' },
      { prompt: 'Which verb is inside {{1:7:0}}?', answer: '{{1:7:2}}. The main verb of verse 6 is still {{1:6:0}}.' },
    ],
  }),
  exegesis({
    slug: 'ex-let-him-be-anathema',
    title: 'Let that one be anathema',
    aim: 'Keep the curse as the sentence’s act, and hear the preaching inside {{1:8:2}} as present.',
    practices: ['{{1:8:15}} is the main verb', 'Present {{1:8:8}} inside {{1:8:2}}'],
    reference: 'Galatians 1:8',
    chapter: 1,
    noteTitle: 'The command is the curse',
    note: '{{1:8:14}} {{1:8:15}} puts the curse word first. {{1:8:15}} is a third-person imperative: let that one be an accursed thing. That is the main verb. {{1:8:8}} is present subjunctive inside {{1:8:2}}: if someone is in the act of preaching. A verb inside {{1:8:2}} is not the main verb. {{1:8:12}} is aorist, and it sits inside the relative {{1:8:11}}: beside the gospel we preached, a completed announcement. The English “preach” covers both. The Greek present is an ongoing announcement, and the Greek aorist is the gospel already preached.',
    steps: [
      {
        title: 'If someone is preaching',
        body: 'The {{1:8:2}} clause imagines us, or an angel, in the act of preaching something beside what was preached. The preaching verb is present. The gospel already given is aorist, inside {{1:8:11}}.',
        lines: [
          {
            form: '{{1:8:2-14}}',
            sound: 'e-AN hay-MAYS ay AN-ge-los ex oo-ra-NOO eu-an-ge-LI-zay-tai hu-MIN par ho eu-ay-ge-li-SA-me-tha hu-MIN',
            gloss: 'if we or an angel from heaven is preaching to you beside what we preached to you',
            note: 'Present subjunctive inside {{1:8:2}}. Aorist inside the relative.',
            href: '/lexicon/G2097',
          },
        ],
      },
      {
        title: 'Anathema let him be',
        body: 'The sentence lands on the imperative. The curse is named before the verb.',
        lines: [
          {
            form: '{{1:8:14-16}}',
            sound: 'a-NA-the-ma HES-toh',
            gloss: 'let him be anathema',
            note: '{{1:8:15}} is the main verb.',
            href: '/lexicon/G1510',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: '{{1:8:15}}. {{1:8:8}} is inside {{1:8:2}}.' },
      { prompt: 'What tense is the preaching inside {{1:8:2}}, and what is the English sense?', answer: 'Present subjunctive: someone is preaching. The English sense is a gospel being announced beside the one already preached.' },
      { prompt: 'Where does {{1:8:12}} sit?', answer: 'Inside the relative {{1:8:11}}. It is aorist: the gospel we preached.' },
    ],
  }),
  exegesis({
    slug: 'ex-if-i-were-pleasing',
    title: 'If I were pleasing people',
    aim: 'Hear {{1:10:14}} and {{1:10:19}} as imperfects with {{1:10:18}}: this is contrary to fact.',
    practices: ['Imperfect {{1:10:14}}', '{{1:10:18}} with {{1:10:19}}'],
    reference: 'Galatians 1:10',
    chapter: 1,
    noteTitle: 'An unreal pleasing',
    note: 'The questions use present verbs, {{1:10:3}} and {{1:10:8}}. The {{1:10:11}} clause changes tense. {{1:10:14}} is imperfect: I were pleasing people. {{1:10:19}} is imperfect: I would be. {{1:10:18}} marks the conclusion as unreal. The English “trying to please” is the sense of that imperfect. The Greek word is the imperfect of ἀρέσκω, pleasing. There is no second verb that means “try.” The grave on {{1:10:18}} is an acute that softened. {{1:10:11}} is not {{1:8:2}}. The imperfect with {{1:10:18}} is the contrary-to-fact pattern. {{1:10:19}} is the main verb of the conclusion.',
    steps: [
      {
        title: 'The imperfect in the if',
        body: '{{1:10:12}} {{1:10:14}} looks at a continued pleasing. The sentence says this is not the case.',
        lines: [
          {
            form: '{{1:10:11-15}}',
            sound: 'ay E-ti an-THROH-pois AY-res-kon',
            gloss: 'if I were still pleasing people',
            note: 'Imperfect of ἀρέσκω.',
            href: '/lexicon/G700',
          },
        ],
      },
      {
        title: 'I would not be',
        body: '{{1:10:15}} {{1:10:16}} is the predicate: Christ’s slave. {{1:10:17}} {{1:10:18}} {{1:10:19}} is the unreal conclusion.',
        lines: [
          {
            form: '{{1:10:15-20}}',
            sound: 'khris-TOO DOO-los ook an AY-mayn',
            gloss: 'I would not be a slave of Christ',
            note: '{{1:10:19}} is the main verb of the conclusion.',
            href: '/lexicon/G1510',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is {{1:10:14}}, and what does the English “trying” keep?', answer: 'Imperfect, I were pleasing. The English “trying to please” is that sense. The Greek verb is pleasing, with {{1:10:18}}.' },
      { prompt: 'What is the main verb of the conclusion?', answer: '{{1:10:19}}, imperfect, with {{1:10:18}}.' },
      { prompt: 'Why is this not an {{1:8:2}} clause?', answer: 'The conjunction is {{1:10:11}}, with two imperfects and {{1:10:18}}. It is contrary to fact.' },
    ],
  }),
  exegesis({
    slug: 'ex-no-verb-after-alla',
    title: 'No new verb after the but',
    aim: 'See that {{1:12:9}} is followed by a genitive phrase, not by a new finite verb.',
    practices: ['Aorist passive {{1:12:8}}', 'Genitive {{1:12:11}} {{1:12:12}} {{1:12:13}}'],
    reference: 'Galatians 1:12',
    chapter: 1,
    noteTitle: 'The positive side names a source',
    note: 'The finite verbs are {{1:12:5}}, I received, and {{1:12:8}}, I was taught. Both are aorist. {{1:12:8}} is passive: the teaching was done to him, a completed event. After {{1:12:9}} the Greek does not write another finite verb. It writes {{1:12:10}} {{1:12:11}} {{1:12:12}} {{1:12:13}}, through a revelation of Jesus Christ. The genitive ties Jesus Christ to the revelation. English often inserts “I received it” on that side. The Greek line adds the genitive and leaves the verb unrepeated.',
    steps: [
      {
        title: 'I was taught',
        body: '{{1:12:8}} is aorist passive. The sentence’s receiving and being taught are completed acts.',
        lines: [
          {
            form: '{{1:12:5-9}}',
            sound: 'pa-RE-la-bon ow-TO OO-te e-di-DAKH-thayn',
            gloss: 'I received it, nor was I taught it',
            note: 'Both aorist. {{1:12:8}} is passive.',
            href: '/lexicon/G1321',
          },
        ],
      },
      {
        title: 'Through a revelation',
        body: 'The contrast is a preposition and a genitive. Jesus Christ is genitive with {{1:12:11}}.',
        lines: [
          {
            form: '{{1:12:9-14}}',
            sound: 'al-la di a-po-ka-LUP-se-ohs ee-ay-SOO khris-TOO',
            gloss: 'but through a revelation of Jesus Christ',
            note: 'No new finite verb. Genitive on the revelation.',
            href: '/lexicon/G602',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What finite verbs does the verse write?', answer: '{{1:12:5}} and {{1:12:8}}. After {{1:12:9}} there is no new finite verb.' },
      { prompt: 'What does the genitive {{1:12:12}} {{1:12:13}} add?', answer: 'It ties Jesus Christ to {{1:12:11}}. The English sense is a revelation of Jesus Christ.' },
      { prompt: 'What tense and voice is {{1:12:8}}?', answer: 'Aorist passive: I was taught, a completed act.' },
    ],
  }),
  exegesis({
    slug: 'ex-immediately-i-did-not',
    title: 'Immediately, I did not consult',
    aim: 'Read {{1:16:12}} {{1:16:13}} in that order: the next thing was that he did not consult.',
    practices: ['Word order {{1:16:12}} {{1:16:13}}', '{{1:16:14}} is the main verb'],
    reference: 'Galatians 1:15–16',
    chapter: 1,
    noteTitle: 'The adverb stands on the refusal',
    note: '{{1:15:0}} {{1:15:2}} is the when-clause: when God was pleased. {{1:16:0}} is the infinitive of that pleasure, to reveal. {{1:16:6}} {{1:16:7}} is purpose, in order that I might preach, and the verb is present subjunctive. A verb inside {{1:16:6}} is not the main verb. The main clause is {{1:16:12}} {{1:16:13}} {{1:16:14}}. The adverb comes first, then the negative. The aorist middle says he did not lay the matter before flesh and blood. {{1:16:15}} and {{1:16:17}} are datives, with no preposition between the verb and them.',
    steps: [
      {
        title: 'In order that I might preach',
        body: 'This {{1:16:6}} is purpose. {{1:16:7}} is present subjunctive: an ongoing announcing among the nations. It belongs to the when-clause, not to the main clause.',
        lines: [
          {
            form: '{{1:16:6-12}}',
            sound: 'HEE-na eu-an-ge-LI-zoh-mai ow-TON en tois ETH-ne-sin',
            gloss: 'in order that I might preach him among the nations',
            note: 'Purpose. Not the main verb.',
            href: '/lexicon/G2443',
          },
        ],
      },
      {
        title: 'Immediately not',
        body: 'The main verb is the aorist middle {{1:16:14}}. {{1:16:12}} modifies that whole refusal. The datives name the people he did not consult.',
        lines: [
          {
            form: '{{1:16:12-18}}',
            sound: 'eu-THE-ohs oo pro-sa-ne-THE-mayn sar-ki kye HAI-ma-ti',
            gloss: 'immediately I did not consult flesh and blood',
            note: '{{1:16:14}} is the main verb. Datives, no preposition.',
            href: '/lexicon/G4323',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of the sentence?', answer: '{{1:16:14}}. {{1:15:2}} is inside {{1:15:0}}, and {{1:16:7}} is inside {{1:16:6}}.' },
      { prompt: 'What does the order {{1:16:12}} {{1:16:13}} add?', answer: 'Immediately, he did not consult. The adverb stands on the refusal.' },
      { prompt: 'Is {{1:16:6}} purpose here?', answer: 'Yes. In order that I might preach. The verb inside it is present subjunctive.' },
    ],
  }),
  exegesis({
    slug: 'ex-the-one-who-persecutes',
    title: 'The one who persecutes',
    aim: 'Hear {{1:23:5}} {{1:23:6}} as a present participle with {{1:23:8}}, and the report’s verb as present.',
    practices: ['Subject {{1:23:5}} {{1:23:6}}', '{{1:23:3}} is the main verb'],
    reference: 'Galatians 1:23',
    chapter: 1,
    noteTitle: 'A present participle, and a separate “once”',
    note: 'The churches’ verb is the periphrastic imperfect {{1:23:2}} {{1:23:3}}: they were hearing. {{1:23:4}} gives the content they heard. Inside it, the subject is not a name. It is {{1:23:5}} {{1:23:6}}, the article with a present participle, the one who persecutes, and {{1:23:8}} marks that as former. English “he who used to persecute” puts the past into the participle. The Greek participle stays present, and {{1:23:8}} does the “once.” {{1:23:10}} is also present: he is now announcing the faith. That verb is inside {{1:23:4}}, so it is not the main verb. {{1:23:15}} is imperfect inside the relative {{1:23:13}}: the faith he was destroying.',
    steps: [
      {
        title: 'They were hearing that',
        body: '{{1:23:3}} carries the sentence. The report follows {{1:23:4}}.',
        lines: [
          {
            form: '{{1:23:2-5}}',
            sound: 'a-KOO-on-tes AY-san HO-ti',
            gloss: 'they were hearing that',
            note: '{{1:23:3}} is the main verb.',
            href: '/lexicon/G1510',
          },
        ],
      },
      {
        title: 'The persecuting one now announces',
        body: 'The subject of the report is the participle phrase. {{1:23:10}} is present. The destroying in the relative is imperfect.',
        lines: [
          {
            form: '{{1:23:5-16}}',
            sound: 'ho di-OH-kohn hay-MAS po-te nun eu-an-ge-LI-ze-tai tayn PIS-tin hayn po-te e-POR-thay',
            gloss: 'the one who once persecutes us is now preaching the faith he once was destroying',
            note: 'Both report-verbs sit inside {{1:23:4}} or the relative.',
            href: '/lexicon/G1377',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: '{{1:23:3}}. {{1:23:10}} is inside {{1:23:4}}.' },
      { prompt: 'What does {{1:23:8}} add to the present participle {{1:23:6}}?', answer: 'It marks the persecuting as former. The participle itself is present: the one who persecutes.' },
      { prompt: 'What tense is {{1:23:10}}?', answer: 'Present. He is announcing the faith. The English sense is: he is now preaching.' },
    ],
  }),
  exegesis({
    slug: 'ex-running-or-ran',
    title: 'I am running, or I ran',
    aim: 'Keep both tenses: present {{2:2:23}} and aorist {{2:2:25}}.',
    practices: ['Present and aorist of the same verb', 'Both sit inside the fear clause'],
    reference: 'Galatians 2:2',
    chapter: 2,
    noteTitle: 'The race, now and then',
    note: 'The verse’s own verbs are {{2:2:0}} and {{2:2:5}}, both aorist: I went up, and I laid before them the gospel. {{2:2:10}} is present inside the relative {{2:2:9}}. The fear is {{2:2:19}} {{2:2:20}}: lest somehow. Inside it Paul writes two tenses of one verb. {{2:2:23}} is present, I am running. {{2:2:25}} is aorist, I ran. English “running or had run” is the sense. The Greek keeps the present race and the past run side by side. Neither of those is the main verb.',
    steps: [
      {
        title: 'I went up, and I laid it before them',
        body: 'These aorists carry the verse. The gospel he preaches is named inside {{2:2:9}}, and that preaching verb is present.',
        lines: [
          {
            form: '{{2:2:0}} {{2:2:5}}',
            sound: 'a-NE-bayn a-ne-THE-mayn',
            gloss: 'I went up, I laid before',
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
            form: '{{2:2:19-26}}',
            sound: 'may pohs ays ke-NON TRE-khoh ay E-dra-mon',
            gloss: 'lest somehow I am running, or I ran, in vain',
            note: 'Not the main verbs. Present, then aorist.',
            href: '/lexicon/G5143',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What are the main verbs of Galatians 2:2?', answer: '{{2:2:0}} and {{2:2:5}}.' },
      { prompt: 'What two tenses does the fear clause use for the race?', answer: 'Present {{2:2:23}}, I am running, and aorist {{2:2:25}}, I ran.' },
      { prompt: 'Where does {{2:2:10}} sit?', answer: 'Inside the relative {{2:2:9}}. It is present.' },
    ],
  }),
  exegesis({
    slug: 'ex-they-will-enslave',
    title: 'In order that they will enslave',
    aim: 'Hear {{2:4:18}} as a future inside {{2:4:16}}, and do not make it the main verb.',
    practices: ['Future after {{2:4:16}}', 'No independent finite verb in the verse'],
    reference: 'Galatians 2:4',
    chapter: 2,
    noteTitle: 'A purpose stated as a future',
    note: 'The verse is a {{2:4:0}} phrase: because of the false brothers. {{2:4:6}} is inside the qualitative relative {{2:4:5}}. {{2:4:12}} is inside the relative {{2:4:11}}. {{2:4:18}} is future indicative, they will enslave, and it sits inside {{2:4:16}}. Burton notes {{2:4:16}} here with a future: the purpose is stated as what they will do, in order that they will enslave us. That future is not the main verb. The verse has no independent finite verb.',
    steps: [
      {
        title: 'The sort who slipped in',
        body: '{{2:4:5}} introduces the people. Their coming in is the verb of that relative, aorist {{2:4:6}}.',
        lines: [
          {
            form: '{{2:4:5-7}}',
            sound: 'HOI-ti-nes par-ay-SAYL-thon',
            gloss: 'the very sort who slipped in',
            note: '{{2:4:6}} is inside {{2:4:5}}.',
            href: '/lexicon/G3748',
          },
        ],
      },
      {
        title: 'In order that they will enslave us',
        body: 'The purpose is confident. The verb is future, not a subjunctive “might.” It still belongs to {{2:4:16}}.',
        lines: [
          {
            form: '{{2:4:16-19}}',
            sound: 'HEE-na hay-MAS ka-ta-doo-LOH-soo-sin',
            gloss: 'in order that they will enslave us',
            note: 'Future indicative inside {{2:4:16}}. Not the main verb.',
            href: '/lexicon/G2615',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is {{2:4:18}}, and where does it sit?', answer: 'Future indicative, inside {{2:4:16}}. Burton notes the future with {{2:4:16}}: in order that they will enslave us.' },
      { prompt: 'Is {{2:4:18}} the main verb of the verse?', answer: 'No. {{2:4:6}} is inside {{2:4:5}}, {{2:4:12}} is inside {{2:4:11}}, and {{2:4:18}} is inside {{2:4:16}}. The verse has no independent finite verb.' },
    ],
  }),
  exegesis({
    slug: 'ex-god-takes-no-face',
    title: 'God does not take a face',
    aim: 'See the fronted object {{2:6:12}}, the subject {{2:6:13}} {{2:6:14}}, and the genitive {{2:6:15}}.',
    practices: ['Word order of the face', '{{2:6:14}} is the subject'],
    reference: 'Galatians 2:6',
    chapter: 2,
    noteTitle: 'Face first, then God',
    note: 'English says God shows no partiality. The Greek writes {{2:6:12}} first, the face, then the subject {{2:6:13}} {{2:6:14}}, then the genitive {{2:6:15}}, of a person, then {{2:6:16}} {{2:6:17}}. The main verb of this clause is {{2:6:17}}. {{2:6:14}} is nominative, so God is the subject. {{2:6:15}} is genitive: a person’s face, not a second subject. The grave on {{2:6:14}} is an acute that softened because {{2:6:15}} follows. Earlier in the verse, {{2:6:8}} is inside {{2:6:6}}, and {{2:6:11}} is the verb of “it makes no difference to me.”',
    steps: [
      {
        title: 'Whatever they were',
        body: '{{2:6:6}} {{2:6:7}} {{2:6:8}} is a side clause: whatever sort they were. That imperfect is not the verb of the face clause.',
        lines: [
          {
            form: '{{2:6:6-9}}',
            sound: 'ho-POI-oi po-te AY-san',
            gloss: 'whatever they were',
            note: '{{2:6:8}} is inside {{2:6:6}}.',
            href: '/lexicon/G3697',
          },
        ],
      },
      {
        title: 'A face, God does not take',
        body: 'Read the Greek order. The object is first. God is the subject. The person is genitive.',
        lines: [
          {
            form: '{{2:6:12-18}}',
            sound: 'PRO-soh-pon ho the-os an-THROH-poo oo lam-BA-nay',
            gloss: 'a face, God does not take, of a person',
            note: '{{2:6:17}} is the main verb. Subject {{2:6:14}}.',
            href: '/lexicon/G2983',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is the subject of {{2:6:17}}?', answer: '{{2:6:13}} {{2:6:14}}. {{2:6:12}} is the object, fronted. {{2:6:15}} is genitive.' },
      { prompt: 'What does the Greek order add to “God shows no partiality”?', answer: 'It puts {{2:6:12}} first and keeps {{2:6:15}} as the genitive, a person’s face.' },
      { prompt: 'Where does {{2:6:8}} sit?', answer: 'Inside {{2:6:6}}. It is not the verb of the face clause.' },
    ],
  }),
  exegesis({
    slug: 'ex-i-stand-entrusted',
    title: 'I stand entrusted',
    aim: 'Hear {{2:7:4}} as perfect passive: the entrusting stands, and the verb sits inside {{2:7:3}}.',
    practices: ['Perfect passive {{2:7:4}}', 'The participle waits for {{2:9:17}}'],
    reference: 'Galatians 2:7',
    chapter: 2,
    noteTitle: 'A completed trust that remains',
    note: '{{2:7:4}} is perfect passive: I have been entrusted, and that entrusting stands. English “I had been entrusted” is the sense. The Greek perfect keeps the trust in force. The genitive {{2:7:7}} {{2:7:8}} names the sphere, the uncircumcision. Peter’s side is the genitive {{2:7:11}} {{2:7:12}}, with no new verb written. {{2:7:4}} is inside {{2:7:3}}, so it is not the main verb. {{2:7:2}} is a participle. The finite verb those participles lead to is {{2:9:17}} in 2:9.',
    steps: [
      {
        title: 'I have been entrusted',
        body: 'The perfect looks at a trust that still stands. The gospel of the uncircumcision is the thing entrusted.',
        lines: [
          {
            form: '{{2:7:3-9}}',
            sound: 'HO-ti pe-PIS-teu-mai to eu-an-GE-li-on tays a-kro-bus-TEE-as',
            gloss: 'that I have been entrusted with the gospel of the uncircumcision',
            note: 'Perfect passive, inside {{2:7:3}}.',
            href: '/lexicon/G4100',
          },
        ],
      },
      {
        title: 'The verb the participle waits for',
        body: '{{2:7:2}} does not finish the sentence. In 2:9 the pillars {{2:9:17}} the right hand of fellowship. That aorist is the main verb of the larger sentence.',
        lines: [
          {
            form: '{{2:9:16-18}}',
            sound: 'de-xi-AS E-doh-kan',
            gloss: 'they gave the right hand',
            note: 'Main verb of the sentence that began with {{2:7:2}}.',
            href: '/lexicon/G1325',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is {{2:7:4}}, and what does the English “had been entrusted” keep?', answer: 'Perfect passive. The entrusting stands. The English past is the sense of a trust already given.' },
      { prompt: 'Is {{2:7:4}} the main verb?', answer: 'No. It is inside {{2:7:3}}. The participle {{2:7:2}} leads to {{2:9:17}}.' },
    ],
  }),
  exegesis({
    slug: 'ex-stood-condemned',
    title: 'He stood already condemned',
    aim: 'Hear {{2:11:11}} {{2:11:12}} as a perfect that already stood, inside {{2:11:10}}.',
    practices: ['Perfect periphrastic {{2:11:11}} {{2:11:12}}', '{{2:11:9}} is the main verb'],
    reference: 'Galatians 2:11',
    chapter: 2,
    noteTitle: 'The verdict was already standing',
    note: '{{2:11:9}} is aorist: I stood against him, to his face. That is the main verb. {{2:11:10}} gives the ground. Inside it, {{2:11:11}} is the perfect passive participle of καταγινώσκω, and {{2:11:12}} is the imperfect of εἰμί. Together they say he was in the state of having been condemned. The condemnation already stood. It is not a new verdict inside the verb {{2:11:9}}. English “he stood condemned” keeps that sense.',
    steps: [
      {
        title: 'I stood against him',
        body: 'The confrontation is aorist. {{2:11:8}} is dative, to him. The face phrase says it was face to face.',
        lines: [
          {
            form: '{{2:11:6-10}}',
            sound: 'ka-TA PRO-soh-pon ow-TOH an-TES-tayn',
            gloss: 'I stood against him to his face',
            note: '{{2:11:9}} is the main verb.',
            href: '/lexicon/G436',
          },
        ],
      },
      {
        title: 'Because he stood condemned',
        body: 'The perfect participle names a completed condemnation still in force. The imperfect {{2:11:12}} puts him in that state.',
        lines: [
          {
            form: '{{2:11:10-13}}',
            sound: 'HO-ti ka-teg-nohs-ME-nos ayn',
            gloss: 'because he stood condemned',
            note: 'Inside {{2:11:10}}. Perfect participle with imperfect εἰμί.',
            href: '/lexicon/G2607',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb?', answer: '{{2:11:9}}. {{2:11:11}} {{2:11:12}} is inside {{2:11:10}}.' },
      { prompt: 'What does the perfect {{2:11:11}} add?', answer: 'The condemnation already stood. He was in that finished state. English “stood condemned” keeps the sense.' },
    ],
  }),
  exegesis({
    slug: 'ex-faith-of-jesus',
    title: 'A genitive, then we believed',
    aim: 'Keep the genitive {{2:16:12}} {{2:16:13}} {{2:16:14}} distinct from {{2:16:17}} with {{2:16:20}}.',
    practices: ['Genitive on {{2:16:12}}', 'Aorist {{2:16:20}} with {{2:16:17}}'],
    reference: 'Galatians 2:16',
    chapter: 2,
    noteTitle: 'Two constructions side by side',
    note: 'The line first writes {{2:16:11}} {{2:16:12}} {{2:16:13}} {{2:16:14}}, through faith of Jesus Christ. That is a genitive. It does not contain the preposition {{2:16:17}}. A few words later the verb arrives: {{2:16:20}}, aorist, we believed, with {{2:16:17}} and the accusative {{2:16:18}} {{2:16:19}}. English often turns both into “faith in.” The Greek adds the genitive first, and the preposition only with the verb. Burton leaves the genitive as its own construction beside that verb. {{2:16:20}} is the main verb. {{2:16:4}} is present passive inside the first {{2:16:2}}. {{2:16:9}} {{2:16:10}} means except, and it holds no verb. {{2:16:22}} is aorist passive subjunctive inside {{2:16:21}}, purpose: in order that we might be justified. {{2:16:36}} is future passive inside the second {{2:16:31}}.',
    steps: [
      {
        title: 'Through faith of Jesus Christ',
        body: 'Read the genitive as it stands. The name is in the genitive with {{2:16:12}}. The justification verb of this clause is inside {{2:16:2}}.',
        lines: [
          {
            form: '{{2:16:11-15}}',
            sound: 'di-a PIS-te-ohs ee-ay-SOO khris-TOO',
            gloss: 'through faith of Jesus Christ',
            note: 'Genitive. No {{2:16:17}} in this phrase.',
            href: '/lexicon/G4102',
          },
        ],
      },
      {
        title: 'We believed into Christ',
        body: 'Here the preposition appears, with the aorist verb. This is the sentence’s main verb. The purpose clause that follows is {{2:16:21}}, in order that we might be justified.',
        lines: [
          {
            form: '{{2:16:16-22}}',
            sound: 'hay-MAYS ays khris-TON ee-ay-SOON e-pis-TEU-sa-men HEE-na',
            gloss: 'we believed into Christ Jesus, in order that',
            note: '{{2:16:20}} is the main verb. {{2:16:22}} is inside {{2:16:21}}.',
            href: '/lexicon/G4100',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is {{2:16:13}} {{2:16:14}} with the first {{2:16:12}}?', answer: 'Genitive. The phrase is through faith of Jesus Christ. {{2:16:17}} comes later, with {{2:16:20}}.' },
      { prompt: 'What is the main verb?', answer: '{{2:16:20}}. {{2:16:4}} is inside {{2:16:2}}, and {{2:16:22}} is inside {{2:16:21}}.' },
      { prompt: 'Is {{2:16:21}} purpose here?', answer: 'Yes. In order that we might be justified. {{2:16:22}} is aorist passive subjunctive inside it.' },
    ],
  }),
  exegesis({
    slug: 'ex-through-law-to-law',
    title: 'Through law, to law',
    aim: 'Hear one noun in two cases: genitive {{2:19:3}} and dative {{2:19:4}}, with no article on either.',
    practices: ['Genitive after {{2:19:2}}', 'Dative {{2:19:4}} with {{2:19:5}}'],
    reference: 'Galatians 2:19',
    chapter: 2,
    noteTitle: 'The same noun, two cases',
    note: '{{2:19:2}} {{2:19:3}} is genitive: through law. {{2:19:4}} is dative: to law. Neither has the article. English “through the law” and “to the law” supplies “the.” The Greek leaves both bare. {{2:19:5}} is aorist, I died, and it is the main verb. {{2:19:8}} is aorist subjunctive inside {{2:19:6}}, purpose: in order that I might live, with the dative {{2:19:7}}, to God. That verb is not the main verb.',
    steps: [
      {
        title: 'Through law I died to law',
        body: 'Read the two cases in order. The preposition takes the genitive. The dative has no preposition of its own.',
        lines: [
          {
            form: '{{2:19:2-6}}',
            sound: 'di-a NO-moo NOH-moh a-PE-tha-non',
            gloss: 'through law I died to law',
            note: 'Genitive, then dative. No article. {{2:19:5}} is the main verb.',
            href: '/lexicon/G3551',
          },
        ],
      },
      {
        title: 'In order that I might live to God',
        body: '{{2:19:6}} is purpose. {{2:19:7}} is dative, the one to whom the living is directed. The verb is aorist subjunctive.',
        lines: [
          {
            form: '{{2:19:6-9}}',
            sound: 'HEE-na the-OH ZAY-soh',
            gloss: 'in order that I might live to God',
            note: 'Inside {{2:19:6}}. Not the main verb.',
            href: '/lexicon/G2198',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What two cases of law stand in the line?', answer: 'Genitive {{2:19:3}} after {{2:19:2}}, and dative {{2:19:4}}. Neither has the article.' },
      { prompt: 'What is the main verb?', answer: '{{2:19:5}}. {{2:19:8}} is inside {{2:19:6}}, purpose: in order that I might live to God.' },
    ],
  }),
  exegesis({
    slug: 'ex-christ-lives',
    title: 'Christ is the one who lives',
    aim: 'See that {{2:20:8}} is the subject of {{2:20:4}}, and {{2:20:3}} is the subject only of the first {{2:20:0}}.',
    practices: ['Subject {{2:20:8}}', 'The {{2:20:12}} inside {{2:20:9}}'],
    reference: 'Galatians 2:20',
    chapter: 2,
    noteTitle: 'Which noun lives',
    note: 'The first clause is {{2:20:0}} {{2:20:1}} {{2:20:2}} {{2:20:3}}: I live no longer, and {{2:20:3}} is the subject being set aside. The next verb is {{2:20:4}}. Its subject is {{2:20:8}}, placed after the verb. {{2:20:7}} is dative with {{2:20:6}}: in me. Christ is the one who lives. Further on, {{2:20:9}} {{2:20:12}} is a relative, the life which I now live, so that {{2:20:12}} is not the main verb. The main verb of the faith clause is the later {{2:20:17}}: in faith I live.',
    steps: [
      {
        title: 'I no longer, Christ lives',
        body: 'Two clauses, two subjects. The pronoun is the subject only where {{2:20:2}} sets “I” aside. Christ is nominative with {{2:20:4}}.',
        lines: [
          {
            form: '{{2:20:0-9}}',
            sound: 'zoh de ook-E-ti e-GOH zay de en e-MOI khris-TOS',
            gloss: 'I no longer live, and Christ lives in me',
            note: '{{2:20:8}} is the subject of {{2:20:4}}.',
            href: '/lexicon/G5547',
          },
        ],
      },
      {
        title: 'The life which I now live',
        body: 'The {{2:20:12}} after {{2:20:9}} is inside the relative. The faith clause has its own {{2:20:17}}.',
        lines: [
          {
            form: '{{2:20:9-18}}',
            sound: 'ho de nun zoh en sar-KI en PIS-tay zoh',
            gloss: 'the life I now live in the flesh, I live in faith',
            note: 'The first {{2:20:12}} is inside {{2:20:9}}. {{2:20:17}} is the main verb of that clause.',
            href: '/lexicon/G2198',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun is the subject of {{2:20:4}}?', answer: '{{2:20:8}}. {{2:20:7}} is dative, in me. {{2:20:3}} is the subject of the first {{2:20:0}}.' },
      { prompt: 'Which {{2:20:0}} is inside a relative?', answer: 'The {{2:20:12}} after {{2:20:9}}. The main verb of the faith clause is {{2:20:17}}.' },
    ],
  }),
  exegesis({
    slug: 'ex-for-nothing',
    title: 'He died for nothing',
    aim: 'Hear {{2:21:13}} as an adverb immediately before the aorist {{2:21:14}}, and see that the if-clause has no verb.',
    practices: ['Adverb {{2:21:13}}', 'A verbless {{2:21:6}} clause'],
    reference: 'Galatians 2:21',
    chapter: 2,
    noteTitle: 'The if-clause writes no verb',
    note: 'The opening verb is {{2:21:1}}, present: I do not set aside the grace of God. Then {{2:21:6}} {{2:21:8}} {{2:21:9}} {{2:21:10}}: if through law, righteousness. No finite verb is written there. English “if righteousness were through the law” supplies “were.” The conclusion is {{2:21:12}} {{2:21:13}} {{2:21:14}}. {{2:21:12}} is the subject. {{2:21:13}} is an adverb, for nothing, as a gift, and it stands immediately before the aorist {{2:21:14}}, the main verb of that conclusion. Abbott-Smith gives δωρεάν as freely, for nothing. The grave on {{2:21:13}} is an acute that softened because {{2:21:14}} follows.',
    steps: [
      {
        title: 'If righteousness through law',
        body: 'The protasis is a noun and a prepositional phrase. You do not add a Greek verb that the line does not have.',
        lines: [
          {
            form: '{{2:21:6-11}}',
            sound: 'ay gar di-a NO-moo di-kai-o-SU-nay',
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
            form: '{{2:21:12-15}}',
            sound: 'khris-TOS doh-re-an a-PE-tha-nen',
            gloss: 'Christ died for nothing',
            note: '{{2:21:14}} is the main verb of the conclusion. Adverb {{2:21:13}}.',
            href: '/lexicon/G1432',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is missing from {{2:21:6}} {{2:21:8}} {{2:21:9}} {{2:21:10}}?', answer: 'A finite verb. The Greek writes if, through law, righteousness.' },
      { prompt: 'What is {{2:21:13}}, and what verb does it stand against?', answer: 'An adverb, for nothing. It stands immediately before the aorist {{2:21:14}}. {{2:21:12}} is the subject.' },
      { prompt: 'Why is the accent on {{2:21:13}} a grave?', answer: 'It is an acute that softened because {{2:21:14}} follows.' },
    ],
  }),
  exegesis({
    slug: 'ex-portrayed-crucified',
    title: 'Portrayed, crucified as a finished fact',
    aim: 'Hear {{3:1:12}} as a perfect participle: the crucifixion stands complete in the portrayal.',
    practices: ['Perfect passive {{3:1:12}}', '{{3:1:11}} is the verb of that clause'],
    reference: 'Galatians 3:1',
    chapter: 3,
    noteTitle: 'Not a crucifixion still in process',
    note: 'The question’s verb is {{3:1:5}}, aorist: who bewitched you. The relative {{3:1:6}} describes the Galatians as people before whose eyes Jesus Christ {{3:1:11}}, aorist passive: was portrayed. {{3:1:12}} agrees with {{3:1:9}} {{3:1:10}}. It is perfect passive: having been crucified, in a state that stands. A present participle would be a crucifixion still going on. The perfect says the portrayal showed him as one already crucified. {{3:1:11}} is the main verb of that relative clause. The participle is not a second main verb.',
    steps: [
      {
        title: 'Before whose eyes he was portrayed',
        body: '{{3:1:9}} {{3:1:10}} is the subject. The aorist passive is the portrayal, a completed public writing-up.',
        lines: [
          {
            form: '{{3:1:9-12}}',
            sound: 'ee-ay-SOOS khris-TOS pro-e-GRA-phay',
            gloss: 'Jesus Christ was portrayed',
            note: '{{3:1:11}} is the verb of the relative clause.',
            href: '/lexicon/G4270',
          },
        ],
      },
      {
        title: 'As one who stands crucified',
        body: 'The participle is perfect. The cross is not told as unfinished in this line.',
        lines: [
          {
            form: '{{3:1:12}}',
            sound: 'e-stow-roh-ME-nos',
            gloss: 'crucified, as a standing fact',
            note: 'Perfect passive participle. Agrees with Jesus Christ.',
            href: '/lexicon/G4717',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is {{3:1:12}}, and what does “crucified” keep?', answer: 'Perfect passive participle. The crucifixion stands complete in the portrayal. English “crucified” keeps that finished sense.' },
      { prompt: 'What is the verb of the relative clause, and which noun is its subject?', answer: '{{3:1:11}}, aorist passive. The subject is {{3:1:9}} {{3:1:10}}.' },
    ],
  }),
  exegesis({
    slug: 'ex-works-of-law',
    title: 'Works of law, with no article',
    aim: 'Hear {{3:2:7}} {{3:2:8}} and {{3:2:14}} {{3:2:15}} as bare genitives.',
    practices: ['No article on law or faith', 'Aorist {{3:2:11}}'],
    reference: 'Galatians 3:2',
    chapter: 3,
    noteTitle: 'Two genitive pairs, neither with the article',
    note: 'The question’s main verb is {{3:2:11}}, aorist: you received the Spirit. {{3:2:2}} is the verb of the wish, and {{3:2:3}} is an infinitive, not a main verb. The choice is {{3:2:6}} {{3:2:7}} {{3:2:8}} or {{3:2:13}} {{3:2:14}} {{3:2:15}}. No article stands on works, law, hearing, or faith. English “the works of the law” and “hearing with faith” adds the article and, in the second pair, the word “with.” The Greek is from works of law, or from hearing of faith. Both second nouns are genitive.',
    steps: [
      {
        title: 'From works of law',
        body: 'Read the pair without supplying an article. Law is genitive with works.',
        lines: [
          {
            form: '{{3:2:6-9}}',
            sound: 'ex ER-gohn NO-moo',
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
            form: '{{3:2:11-16}}',
            sound: 'e-LA-be-te ay ex a-ko-AYS PIS-te-ohs',
            gloss: 'did you receive, or from hearing of faith',
            note: '{{3:2:11}} is the main verb. Genitive {{3:2:15}}.',
            href: '/lexicon/G189',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the Greek not put on {{3:2:7}} {{3:2:8}} or {{3:2:14}} {{3:2:15}}?', answer: 'The article. Both are bare genitive pairs: works of law, hearing of faith.' },
      { prompt: 'What is the main verb of the question?', answer: '{{3:2:11}}, aorist. {{3:2:3}} is an infinitive.' },
    ],
  }),
  exegesis({
    slug: 'ex-begun-and-completed',
    title: 'Begun by the Spirit, completed by the flesh',
    aim: 'Hear the datives {{3:3:4}} and {{3:3:6}} with no preposition, and the aorist beginning against a present completion.',
    practices: ['Bare datives', 'Aorist participle, present verb'],
    reference: 'Galatians 3:3',
    chapter: 3,
    noteTitle: 'The case does the “by”',
    note: 'The first question’s verb is {{3:3:2}}. The second question’s main verb is {{3:3:7}}, present middle or passive: are you now being brought to completion. {{3:3:3}} is an aorist middle participle: having begun. It is not the main verb. {{3:3:4}} and {{3:3:6}} are datives with no preposition written. The English “by the Spirit” and “by the flesh” is the sense of those datives. The aorist says the beginning is a step already taken. The present says the completing is the course they are on now.',
    steps: [
      {
        title: 'Having begun by the Spirit',
        body: 'The participle is aorist. The dative has no preposition. Spirit is the means of the beginning.',
        lines: [
          {
            form: '{{3:3:3-5}}',
            sound: 'e-nar-XA-me-noi PNEU-ma-ti',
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
            form: '{{3:3:5-8}}',
            sound: 'nun sar-KI e-pi-te-LEES-the',
            gloss: 'are you now being completed by the flesh',
            note: '{{3:3:7}} is the main verb. Present.',
            href: '/lexicon/G2005',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are {{3:3:4}} and {{3:3:6}}, and what English sense do they carry?', answer: 'Dative, with no preposition. The sense is by the Spirit and by the flesh.' },
      { prompt: 'What is the main verb, and what tense is the beginning?', answer: '{{3:3:7}} is present. {{3:3:3}} is an aorist participle, not the main verb.' },
    ],
  }),
  exegesis({
    slug: 'ex-god-justifies',
    title: 'God justifies, in the present',
    aim: 'Hear {{3:8:7}} as present, and see that its subject is {{3:8:10}} {{3:8:11}}, not {{3:8:2}} {{3:8:3}}.',
    practices: ['Present {{3:8:7}} inside {{3:8:4}}', 'Subject {{3:8:11}} after the object'],
    reference: 'Galatians 3:8',
    chapter: 3,
    noteTitle: 'The present, and the delayed subject',
    note: '{{3:8:0}} is a feminine participle, so it agrees with {{3:8:2}} {{3:8:3}}. Scripture is the subject of the main verb {{3:8:12}}, aorist: Scripture announced the good news beforehand. Inside the first {{3:8:4}}, {{3:8:7}} is present: justifies. English “would justify” is the sense of what Scripture foresaw. The Greek tense is present. The subject of that present is {{3:8:10}} {{3:8:11}}, written after the object {{3:8:8}} {{3:8:9}}. Scripture foresees. God justifies. {{3:8:16}} is future passive inside the second {{3:8:15}}, so it is not the main verb either.',
    steps: [
      {
        title: 'Scripture, having foreseen',
        body: 'The participle is feminine with {{3:8:3}}. The announcing is the sentence’s verb, aorist.',
        lines: [
          {
            form: '{{3:8:0-4}}',
            sound: 'pro-i-DOO-sa de hay gra-PHAY',
            gloss: 'and the Scripture, having foreseen',
            note: 'Feminine participle with {{3:8:3}}. Main verb is {{3:8:12}}.',
            href: '/lexicon/G4308',
          },
        ],
      },
      {
        title: 'God justifies the nations',
        body: 'The verb is present, inside {{3:8:4}}. The subject stands after the nations. Do not give this verb to Scripture.',
        lines: [
          {
            form: '{{3:8:4-12}}',
            sound: 'HO-ti ek PIS-te-ohs di-kai-OI ta ETH-nay ho the-OS',
            gloss: 'that God justifies the nations from faith',
            note: 'Present {{3:8:7}}. Subject {{3:8:11}}. Inside {{3:8:4}}.',
            href: '/lexicon/G1344',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is {{3:8:7}}, and what is the English sense?', answer: 'Present: justifies. English “would justify” is the sense of what Scripture foresaw.' },
      { prompt: 'Which noun is the subject of {{3:8:7}}, and which is the subject of {{3:8:12}}?', answer: '{{3:8:10}} {{3:8:11}} justifies. {{3:8:2}} {{3:8:3}} is the subject of {{3:8:12}}.' },
      { prompt: 'Where does {{3:8:16}} sit?', answer: 'Inside the second {{3:8:15}}. It is future passive, not the main verb.' },
    ],
  }),
  exegesis({
    slug: 'ex-the-righteous-will-live',
    title: 'The righteous one, from faith, will live',
    aim: 'Read the order {{3:11:11}} {{3:11:12}} {{3:11:13}} {{3:11:14}} {{3:11:15}} without adding a comma the Greek does not write.',
    practices: ['{{3:11:13}} {{3:11:14}} stands between subject and verb', 'Future {{3:11:15}} inside {{3:11:10}}'],
    reference: 'Galatians 3:11',
    chapter: 3,
    noteTitle: 'The phrase sits between',
    note: 'Both finite verbs of the verse sit inside {{3:11:0}} or {{3:11:10}}. {{3:11:5}} is present passive inside the first {{3:11:0}}. The assertion is {{3:11:9}}, it is clear, and the verb “is” is not written. {{3:11:15}} is future, will live, inside the second {{3:11:10}}, so it is not an independent main verb. The order is subject, then {{3:11:13}} {{3:11:14}}, then the future verb. Burton notes that the phrase stands where it can go with the righteous one or with the living. The Greek gives the order. It does not write a comma that would decide it. The English sense of the line is that the righteous one will live, and faith is in the line.',
    steps: [
      {
        title: 'It is clear',
        body: '{{3:11:9}} is the word the sentence rests on. The justification clause is the content of the first {{3:11:0}}.',
        lines: [
          {
            form: '{{3:11:0-6}}',
            sound: 'HO-ti de en NO-moh oo-DAYS di-kai-OO-tai',
            gloss: 'that by law no one is justified',
            note: '{{3:11:5}} is inside {{3:11:0}}.',
            href: '/lexicon/G1344',
          },
        ],
      },
      {
        title: 'Subject, from faith, will live',
        body: 'Keep {{3:11:13}} {{3:11:14}} where the Greek puts it, between {{3:11:12}} and the future {{3:11:15}}.',
        lines: [
          {
            form: '{{3:11:11-16}}',
            sound: 'ho DI-kai-os ek PIS-te-ohs ZAY-se-tai',
            gloss: 'the righteous one from faith will live',
            note: 'Future, inside {{3:11:10}}. The order is the point.',
            href: '/lexicon/G2198',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Where does {{3:11:13}} {{3:11:14}} stand?', answer: 'Between {{3:11:11}} {{3:11:12}} and the future {{3:11:15}}. The Greek writes no comma that would pin it to only one of them.' },
      { prompt: 'Is {{3:11:15}} an independent main verb?', answer: 'No. It is future, inside {{3:11:10}}. The sentence’s word is {{3:11:9}}, with no finite verb written beside it.' },
    ],
  }),
  exegesis({
    slug: 'ex-became-a-curse',
    title: 'He became curse',
    aim: 'Hear {{3:13:11}} with no article, while {{3:13:4}} {{3:13:5}} has the article.',
    practices: ['Anarthrous {{3:13:11}}', '{{3:13:8}} agrees with {{3:13:0}}'],
    reference: 'Galatians 3:13',
    chapter: 3,
    noteTitle: 'Curse, not “the curse” as a title',
    note: '{{3:13:0}} is the subject of {{3:13:2}}, aorist: Christ redeemed us. {{3:13:4}} {{3:13:5}} has the article: out of the curse of the law. {{3:13:8}} is an aorist participle, nominative, so it agrees with Christ: having become. {{3:13:11}} has no article. He became curse, a predicate noun, not “the curse” as a titled office. {{3:13:13}} is perfect, and it sits inside {{3:13:12}}, so it is not the main verb. The main verb is {{3:13:2}}.',
    steps: [
      {
        title: 'Out of the curse',
        body: 'This curse has the article. It is the curse that belongs to the law, genitive {{3:13:7}}.',
        lines: [
          {
            form: '{{3:13:2-8}}',
            sound: 'ex-ay-GO-ra-sen ek tays ka-TA-ras too NO-moo',
            gloss: 'redeemed us out of the curse of the law',
            note: 'The article is on this curse. {{3:13:2}} is the main verb.',
            href: '/lexicon/G2671',
          },
        ],
      },
      {
        title: 'Having become curse',
        body: 'The participle agrees with Christ. The predicate has no article.',
        lines: [
          {
            form: '{{3:13:8-12}}',
            sound: 'ge-NO-me-nos hu-PER hay-MOHN ka-TA-ra',
            gloss: 'having become a curse for us',
            note: 'No article on {{3:13:11}}. Aorist participle with {{3:13:0}}.',
            href: '/lexicon/G1096',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between the two uses of curse?', answer: '{{3:13:4}} {{3:13:5}} has the article, the curse of the law. {{3:13:11}} has no article: he became curse.' },
      { prompt: 'What is the main verb, and what agrees with {{3:13:0}}?', answer: '{{3:13:2}} is the main verb. {{3:13:8}} is an aorist participle agreeing with Christ. {{3:13:13}} is inside {{3:13:12}}.' },
    ],
  }),
  exegesis({
    slug: 'ex-the-seed-not-the-seeds',
    title: 'To the seed, not to the seeds',
    aim: 'Hear dative singular {{3:16:8}} against dative plural {{3:16:14}}.',
    practices: ['Singular {{3:16:8}}', 'Plural {{3:16:14}}'],
    reference: 'Galatians 3:16',
    chapter: 3,
    noteTitle: 'The number is the argument',
    note: '{{3:16:3}} is aorist passive: the promises were spoken. That is one main verb, and its subject is {{3:16:4}} {{3:16:5}}. {{3:16:11}} is the other main verb: it does not say. What it does not say is {{3:16:13}} {{3:16:14}}, to the seeds, dative plural. What it says is {{3:16:23}} {{3:16:24}}, to your seed, dative singular. English “offspring” hides the plural ending. The Greek number is written on the noun. {{3:16:27}} is inside the relative {{3:16:26}}, so it is not the main verb. {{3:16:28}} is the predicate of that relative: the singular seed is Christ.',
    steps: [
      {
        title: 'Not to the seeds',
        body: 'The plural dative is the reading he refuses. {{3:16:15}} {{3:16:16}} {{3:16:17}} says that plural would mean many.',
        lines: [
          {
            form: '{{3:16:10-18}}',
            sound: 'oo LE-gay kye tois SPER-ma-sin hohs e-PI pol-LOHN',
            gloss: 'he does not say, and to the seeds, as of many',
            note: 'Dative plural. {{3:16:11}} is a main verb.',
            href: '/lexicon/G4690',
          },
        ],
      },
      {
        title: 'And to your seed',
        body: 'The singular dative is the reading he keeps. The relative identifies that singular, and its verb is inside {{3:16:26}}.',
        lines: [
          {
            form: '{{3:16:23-29}}',
            sound: 'toh SPER-ma-ti soo hos ES-tin khris-TOS',
            gloss: 'and to your seed, who is Christ',
            note: 'Dative singular. {{3:16:27}} is inside {{3:16:26}}.',
            href: '/lexicon/G4690',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between {{3:16:8}} and {{3:16:14}}?', answer: '{{3:16:8}} is dative singular. {{3:16:14}} is dative plural. The number is the point.' },
      { prompt: 'What are the main verbs, and where does {{3:16:27}} sit?', answer: '{{3:16:3}} and {{3:16:11}} are the main verbs. {{3:16:27}} is inside {{3:16:26}}.' },
    ],
  }),
  exegesis({
    slug: 'ex-has-become-guardian',
    title: 'The law has become our guardian',
    aim: 'Hear {{3:24:5}} as perfect: the law stands as having become the guardian.',
    practices: ['Perfect {{3:24:5}}', '{{3:24:11}} inside {{3:24:8}}'],
    reference: 'Galatians 3:24',
    chapter: 3,
    noteTitle: 'A role that stands',
    note: 'English “the law was our guardian” is a simple past. {{3:24:5}} is perfect: it has become, and that becoming stands. {{3:24:4}} is genitive, our. {{3:24:3}} is the predicate. The grave on {{3:24:3}} is an acute that softened because {{3:24:4}} follows. {{3:24:5}} is the main verb. {{3:24:11}} is aorist passive subjunctive inside {{3:24:8}}, purpose: in order that we might be justified from faith. That verb is not the main verb.',
    steps: [
      {
        title: 'Has become our guardian',
        body: 'The perfect is the tense to name. The genitive {{3:24:4}} is “our,” with no separate verb of possession.',
        lines: [
          {
            form: '{{3:24:1-6}}',
            sound: 'ho NO-mos pai-da-goh-gos hay-MOHN GE-go-nen',
            gloss: 'the law has become our guardian',
            note: 'Perfect. {{3:24:5}} is the main verb.',
            href: '/lexicon/G1096',
          },
        ],
      },
      {
        title: 'In order that we might be justified',
        body: '{{3:24:8}} is purpose. The justification is the goal of the guardian’s work, not the main verb of the sentence.',
        lines: [
          {
            form: '{{3:24:8-12}}',
            sound: 'HEE-na ek PIS-te-ohs di-kai-oh-THOH-men',
            gloss: 'in order that we might be justified from faith',
            note: '{{3:24:11}} is inside {{3:24:8}}.',
            href: '/lexicon/G2443',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is {{3:24:5}}, and what does English “was” keep?', answer: 'Perfect: has become. English “was our guardian” keeps the past sense. The Greek perfect says the role stands as a completed becoming.' },
      { prompt: 'What is the main verb, and what is {{3:24:8}}?', answer: '{{3:24:5}} is the main verb. {{3:24:8}} is purpose, in order that we might be justified, and {{3:24:11}} sits inside it.' },
      { prompt: 'Why is the accent on {{3:24:3}} a grave?', answer: 'It is an acute that softened because {{3:24:4}} follows.' },
    ],
  }),
  exegesis({
    slug: 'ex-you-are-one',
    title: 'You are one',
    aim: 'Hear {{3:28:18}} as masculine singular: one person, after male and female.',
    practices: ['Masculine singular {{3:28:18}}', 'Plural subject {{3:28:17}} with {{3:28:19}}'],
    reference: 'Galatians 3:28',
    chapter: 3,
    noteTitle: 'One, in the masculine singular',
    note: '{{3:28:1}} means there is not. It is the verb of the three earlier clauses. The closing clause has its own verb, {{3:28:19}}. The subject {{3:28:17}} is plural. The predicate {{3:28:18}} is masculine singular, not the neuter “one thing” and not a feminine “one.” It follows {{3:28:12}} {{3:28:13}} {{3:28:14}}, male and female. The Greek adds a masculine singular person as what you all are. English “you are all one” keeps the sense and hides the gender of {{3:28:18}}.',
    steps: [
      {
        title: 'There is not male and female',
        body: '{{3:28:1}} carries those denials. {{3:28:12}} and {{3:28:14}} are the last pair, joined by {{3:28:13}}.',
        lines: [
          {
            form: '{{3:28:10-15}}',
            sound: 'ook EN-i AR-sen kye THAY-lu',
            gloss: 'there is not male and female',
            note: '{{3:28:1}} is the verb of this denial.',
            href: '/lexicon/G1762',
          },
        ],
      },
      {
        title: 'You are one',
        body: 'The predicate is masculine singular. The “you” is plural. The verb is {{3:28:19}}.',
        lines: [
          {
            form: '{{3:28:15-20}}',
            sound: 'PAN-tes gar hu-MAYS hees es-te',
            gloss: 'for you all are one',
            note: '{{3:28:18}} is masculine singular. {{3:28:19}} is the main verb of this clause.',
            href: '/lexicon/G1520',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What gender and number is {{3:28:18}}?', answer: 'Masculine singular. One person, not a neuter thing. The subject {{3:28:17}} is plural.' },
      { prompt: 'What is the verb of the closing clause?', answer: '{{3:28:19}}. {{3:28:1}} is the verb of the earlier denials.' },
    ],
  }),
  exegesis({
    slug: 'ex-the-son-became',
    title: 'The Son is the one who became',
    aim: 'See that {{4:4:13}} is accusative with {{4:4:11}}, so the Son, not {{4:4:9}}, is the one who became.',
    practices: ['Accusative {{4:4:13}}', '{{4:4:7}} is the main verb'],
    reference: 'Galatians 4:4',
    chapter: 4,
    noteTitle: 'The case shows who was born',
    note: '{{4:4:0}} {{4:4:2}} is the when-clause: when the fullness of the time came. The main verb is {{4:4:7}}, aorist: God sent out. {{4:4:8}} {{4:4:9}} is nominative, the subject of that sending. {{4:4:10}} {{4:4:11}} is accusative, the one sent. {{4:4:13}} is an aorist participle, and it is accusative too, so it agrees with the Son: having become from a woman, having become under law. English “born of woman, born under the law” is the sense. The Greek participle is “having become,” and its case puts that becoming on the Son. God remains the subject of {{4:4:7}}.',
    steps: [
      {
        title: 'God sent the Son',
        body: 'The verb comes before the subject. God is nominative. The Son is accusative.',
        lines: [
          {
            form: '{{4:4:7-12}}',
            sound: 'ex-a-PE-stay-len ho the-OS ton hwee-ON',
            gloss: 'God sent out his Son',
            note: '{{4:4:7}} is the main verb. Subject {{4:4:9}}.',
            href: '/lexicon/G1821',
          },
        ],
      },
      {
        title: 'Having become from a woman',
        body: 'Both participles are accusative. They match the Son. They do not match the nominative God.',
        lines: [
          {
            form: '{{4:4:13-19}}',
            sound: 'ge-NO-me-non ek gu-nai-KOS ge-NO-me-non hu-PO NO-mon',
            gloss: 'having become of a woman, having become under law',
            note: 'Accusative with {{4:4:11}}. Aorist participles.',
            href: '/lexicon/G1096',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun does {{4:4:13}} agree with, and how do you know?', answer: 'The Son, {{4:4:10}} {{4:4:11}}. The participle is accusative. {{4:4:9}} is nominative, the subject of {{4:4:7}}.' },
      { prompt: 'What is the main verb, and where does {{4:4:2}} sit?', answer: '{{4:4:7}} is the main verb. {{4:4:2}} is the verb of the {{4:4:0}} clause.' },
    ],
  }),
  exegesis({
    slug: 'ex-the-spirit-cries',
    title: 'The Spirit is the one crying',
    aim: 'Hear {{4:6:16}} as neuter, agreeing with {{4:6:7}} {{4:6:8}}.',
    practices: ['Neuter {{4:6:16}}', '{{4:6:4}} is the main verb'],
    reference: 'Galatians 4:6',
    chapter: 4,
    noteTitle: 'The crying word matches the Spirit',
    note: '{{4:6:0}} {{4:6:2}} is “because you are sons.” {{4:6:2}} sits inside {{4:6:0}}, so it is not the main verb. The main verb is {{4:6:4}}, aorist: God sent out the Spirit. {{4:6:16}} is a present participle, neuter, so it agrees with {{4:6:7}} {{4:6:8}}, not with the masculine {{4:6:3}} and not with {{4:6:6}}. The Spirit is the one crying. The cry is {{4:6:17}} {{4:6:18}} {{4:6:19}}. In this text {{4:6:17}} carries no accent. {{4:6:19}} has the article: the Father.',
    steps: [
      {
        title: 'God sent the Spirit',
        body: 'The subject is God. The Spirit is accusative, the one sent into our hearts.',
        lines: [
          {
            form: '{{4:6:4-9}}',
            sound: 'ex-a-PE-stay-len ho the-OS to PNEU-ma',
            gloss: 'God sent out the Spirit',
            note: '{{4:6:4}} is the main verb.',
            href: '/lexicon/G1821',
          },
        ],
      },
      {
        title: 'Crying, Abba, the Father',
        body: 'The participle is neuter. That is how the Greek says the Spirit cries. The Father has the article.',
        lines: [
          {
            form: '{{4:6:16-20}}',
            sound: 'KRA-zon ab-ba ho pa-TAYR',
            gloss: 'crying, Abba, the Father',
            note: 'Neuter participle with {{4:6:8}}. {{4:6:17}} is unaccented in this text.',
            href: '/lexicon/G2896',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which noun does {{4:6:16}} agree with?', answer: '{{4:6:7}} {{4:6:8}}, the Spirit. The participle is neuter. The sons and God are not the ones crying.' },
      { prompt: 'What is the main verb?', answer: '{{4:6:4}}. {{4:6:2}} is inside {{4:6:0}}.' },
    ],
  }),
  exegesis({
    slug: 'ex-known-by-god',
    title: 'Having been known by God',
    aim: 'Hear {{4:9:6}} as aorist passive: a completed being-known, with God as the agent.',
    practices: ['Aorist passive {{4:9:6}}', '{{4:9:10}} is the main verb'],
    reference: 'Galatians 4:9',
    chapter: 4,
    noteTitle: 'The aorist replaces the active',
    note: '{{4:9:2}} is aorist active: having known God. {{4:9:4}} {{4:9:5}} corrects it. {{4:9:6}} is aorist passive: having been known. {{4:9:7}} {{4:9:8}} names the agent, by God. English “to be known by God” can sound like a present state only. The Greek participle is aorist: a being-known that has taken place. The main verb of the sentence is {{4:9:10}}, present: how are you turning again. {{4:9:22}} is inside the relative {{4:9:18}}, and {{4:9:21}} is an infinitive, so neither is the main verb.',
    steps: [
      {
        title: 'Having known, or rather having been known',
        body: 'The second participle is passive and aorist. God is the agent, genitive after {{4:9:7}}.',
        lines: [
          {
            form: '{{4:9:2-9}}',
            sound: 'GNON-tes the-ON MAL-lon de gnohs-THEN-tes hu-PO the-OO',
            gloss: 'having known God, or rather having been known by God',
            note: 'Aorist passive. Agent {{4:9:8}}.',
            href: '/lexicon/G1097',
          },
        ],
      },
      {
        title: 'How are you turning again',
        body: 'This present is the sentence’s question. The participles tell the ground of the rebuke.',
        lines: [
          {
            form: '{{4:9:9-12}}',
            sound: 'pohs e-pi-STRE-fe-te PA-lin',
            gloss: 'how are you turning again',
            note: '{{4:9:10}} is the main verb.',
            href: '/lexicon/G1994',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense and voice is {{4:9:6}}?', answer: 'Aorist passive: having been known. {{4:9:7}} {{4:9:8}} marks God as the agent. English “to be known” keeps the sense.' },
      { prompt: 'What is the main verb?', answer: '{{4:9:10}}. {{4:9:22}} is inside {{4:9:18}}, and the participles are not the main verb.' },
    ],
  }),
  exegesis({
    slug: 'ex-has-been-born',
    title: 'He has been born',
    aim: 'Hear {{4:23:8}} as perfect passive, written once, with the son of the slave.',
    practices: ['Perfect {{4:23:8}}', 'No second finite verb for the free woman'],
    reference: 'Galatians 4:23',
    chapter: 4,
    noteTitle: 'The birth stands',
    note: 'English “was born” is a simple past. {{4:23:8}} is perfect passive: he has been born, and that birth stands as a completed fact. It is written with {{4:23:1}} {{4:23:2}}, the son from the slave woman, {{4:23:6}} {{4:23:7}}, according to the flesh. The other son, {{4:23:9}} from the free woman, is followed by {{4:23:14}} {{4:23:15}}, through promise. That clause does not repeat a finite verb. The perfect is the tense the verse actually writes, and it belongs to the first son.',
    steps: [
      {
        title: 'The one from the slave woman',
        body: 'The subject is the article {{4:23:1}}. The perfect is the verb. Flesh is the manner.',
        lines: [
          {
            form: '{{4:23:1-9}}',
            sound: 'ho men ek tays pai-DIS-kays ka-TA SAR-ka ge-GEN-nay-tai',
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
            form: '{{4:23:9-16}}',
            sound: 'ho de ek tays e-leu-THE-ras di e-pan-ge-LEE-as',
            gloss: 'and the one from the free woman, through promise',
            note: 'No finite verb repeated.',
            href: '/lexicon/G1658',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is {{4:23:8}}, and what does “was born” keep?', answer: 'Perfect passive: has been born. English “was born” keeps the past sense. The Greek perfect says the birth stands.' },
      { prompt: 'Does the free woman’s clause write its own finite verb?', answer: 'No. It gives {{4:23:14}} {{4:23:15}}. The perfect is written with the son of the slave woman.' },
    ],
  }),
  exegesis({
    slug: 'ex-will-certainly-not-inherit',
    title: 'He will certainly not inherit',
    aim: 'Hear {{4:30:12}} {{4:30:14}} with the future {{4:30:15}} as a strong denial.',
    practices: ['{{4:30:12}} {{4:30:14}} with the future', 'Subject {{4:30:16}} {{4:30:17}}'],
    reference: 'Galatians 4:30',
    chapter: 4,
    noteTitle: 'The doubled negative',
    note: 'The question’s verb is {{4:30:2}}: what does the Scripture say. The command {{4:30:5}} is aorist imperative: cast out. Then {{4:30:12}} {{4:30:13}} {{4:30:14}} {{4:30:15}}. {{4:30:15}} is future: he will inherit. {{4:30:12}} {{4:30:14}} with that future is a strong denial, stronger than a single {{4:30:12}}. English “shall not inherit” is the sense. The Greek writes the future, and it writes both negatives. The subject is {{4:30:16}} {{4:30:17}}, the son of the slave woman. {{4:30:15}} is the main verb of that {{4:30:13}} clause.',
    steps: [
      {
        title: 'Cast out',
        body: 'The quotation opens with an aorist command. That imperative is the verb of the command.',
        lines: [
          {
            form: '{{4:30:5-8}}',
            sound: 'EK-ba-le tayn pai-DIS-kayn',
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
            form: '{{4:30:12-18}}',
            sound: 'oo gar may klay-ro-no-MAY-say ho hwee-OS',
            gloss: 'for the son will certainly not inherit',
            note: 'Future with {{4:30:12}} {{4:30:14}}. Main verb of this clause.',
            href: '/lexicon/G2816',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is {{4:30:15}}, and what do {{4:30:12}} {{4:30:14}} add?', answer: 'Future. The two negatives make a strong denial: he will certainly not inherit. English “shall not” keeps the sense.' },
      { prompt: 'Who is the subject?', answer: '{{4:30:16}} {{4:30:17}}, the son of the slave woman.' },
    ],
  }),
  exegesis({
    slug: 'ex-for-freedom',
    title: 'For freedom, Christ freed us',
    aim: 'Hear the fronted dative {{5:1:0}} {{5:1:1}}, and see that {{5:1:3}} is the subject.',
    practices: ['Dative {{5:1:1}}', 'Subject {{5:1:3}} after {{5:1:2}}'],
    reference: 'Galatians 5:1',
    chapter: 5,
    noteTitle: 'The dative stands first',
    note: '{{5:1:0}} {{5:1:1}} is dative, and it stands first. English “for freedom” is the sense of that dative. {{5:1:2}} is the object, us, and it comes before the subject. {{5:1:3}} is nominative, so Christ is the subject of {{5:1:4}}. The verb is aorist: he freed us. That is the main verb of this clause. {{5:1:5}} begins the next sentence, a present imperative: keep standing. It is not the verb of the freeing.',
    steps: [
      {
        title: 'For freedom',
        body: 'The article and the noun are dative. Nothing in the case is an accusative object of the verb. The freedom is the end for which Christ freed us.',
        lines: [
          {
            form: '{{5:1:0-2}}',
            sound: 'tay e-leu-the-REE-a',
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
            form: '{{5:1:2-5}}',
            sound: 'hay-MAS khris-TOS ay-leu-THE-roh-sen',
            gloss: 'Christ freed us',
            note: '{{5:1:4}} is the main verb. Subject {{5:1:3}}.',
            href: '/lexicon/G1659',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is {{5:1:1}}, and what is the English sense?', answer: 'Dative. For freedom. It stands first.' },
      { prompt: 'Which noun is the subject of {{5:1:4}}?', answer: '{{5:1:3}}. {{5:1:2}} is the object, written before the subject. The verb is aorist.' },
      { prompt: 'Is {{5:1:5}} the verb of the freeing?', answer: 'No. It starts the next command: keep standing.' },
    ],
  }),
  exegesis({
    slug: 'ex-you-were-severed',
    title: 'You were severed',
    aim: 'Hear {{5:4:0}} as aorist, and {{5:4:6}} as present inside {{5:4:3}}.',
    practices: ['Aorist passive {{5:4:0}}', 'Present {{5:4:6}} inside the relative'],
    reference: 'Galatians 5:4',
    chapter: 5,
    noteTitle: 'A finished severance, an ongoing claim',
    note: '{{5:4:0}} is aorist passive: you were severed from Christ. English “you are severed” is the sense of the result. The Greek tense is aorist, a severance that took place. {{5:4:9}} is also aorist: you fell from grace. Those two are the main verbs. {{5:4:6}} is present, you are being justified, and it sits inside {{5:4:3}}, the very ones who. A verb inside that relative is not the main verb. English “would be justified” is the sense of their stance in law. The Greek tense of that stance is present.',
    steps: [
      {
        title: 'You were severed from Christ',
        body: 'The aorist passive is the sentence’s first blow. {{5:4:1}} {{5:4:2}} names the person they were cut off from.',
        lines: [
          {
            form: '{{5:4:0-3}}',
            sound: 'ka-tayr-GAY-thay-te a-PO khris-TOO',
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
            form: '{{5:4:3-7}}',
            sound: 'HOI-ti-nes en NO-moh di-kai-OOS-the',
            gloss: 'you who are being justified in law',
            note: 'Present, inside {{5:4:3}}.',
            href: '/lexicon/G1344',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is {{5:4:0}}, and what does “are severed” keep?', answer: 'Aorist passive: you were severed. English “are severed” keeps the sense of the result.' },
      { prompt: 'Where does {{5:4:6}} sit, and what tense is it?', answer: 'Inside {{5:4:3}}. It is present: you are being justified. It is not the main verb.' },
    ],
  }),
  exegesis({
    slug: 'ex-you-will-not-complete',
    title: 'You will not complete the desire',
    aim: 'Hear {{5:16:7}} {{5:16:8}} {{5:16:9}} as aorist subjunctive: the desire will not be carried through.',
    practices: ['Aorist subjunctive with {{5:16:7}} {{5:16:8}}', 'Present imperative {{5:16:3}}'],
    reference: 'Galatians 5:16',
    chapter: 5,
    noteTitle: 'Keep walking, and do not complete it',
    note: '{{5:16:0}} is the verb of address: I say. The command is {{5:16:3}}, present imperative: keep walking, with the dative {{5:16:2}}, by the Spirit. {{5:16:9}} is aorist subjunctive with {{5:16:7}} {{5:16:8}}: you will certainly not complete the desire of the flesh. The aorist looks at the desire not being brought to its end. English “you will not gratify” is the sense. The strong denial is its own clause, joined by {{5:16:4}}. It is not inside {{5:16:7}} as a purpose word, and it is not inside ἵνα. {{5:16:3}} is the verb of the command. {{5:16:9}} is the verb of the denial.',
    steps: [
      {
        title: 'Keep walking by the Spirit',
        body: 'The imperative is present. The dative has no preposition: by the Spirit.',
        lines: [
          {
            form: '{{5:16:2-4}}',
            sound: 'PNEU-ma-ti pe-ri-pa-TAY-te',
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
            form: '{{5:16:5-10}}',
            sound: 'e-pi-thu-MEE-an sar-KOS oo may te-LE-say-te',
            gloss: 'you will certainly not complete the desire of the flesh',
            note: 'Aorist subjunctive. Verb of the denial.',
            href: '/lexicon/G5055',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is {{5:16:9}}, and what is the English sense?', answer: 'Aorist subjunctive with {{5:16:7}} {{5:16:8}}. You will certainly not complete the desire. English “will not gratify” keeps that sense.' },
      { prompt: 'What is the verb of the command?', answer: '{{5:16:3}}, present imperative. {{5:16:2}} is a dative, by the Spirit.' },
    ],
  }),
  exegesis({
    slug: 'ex-works-and-one-fruit',
    title: 'Works, and one fruit',
    aim: 'Hear plural {{5:19:3}} {{5:19:4}} against singular {{5:22:0}} {{5:22:2}}.',
    practices: ['Plural works of the flesh', 'Singular fruit of the Spirit'],
    reference: 'Galatians 5:19–22',
    chapter: 5,
    noteTitle: 'Many works, one fruit',
    note: '{{5:19:2}} is the verb of the flesh list: the works are manifest. {{5:19:3}} {{5:19:4}} is neuter plural, works, with the genitive {{5:19:5}} {{5:19:6}}, of the flesh. {{5:22:5}} is the verb of the other list. {{5:22:0}} {{5:22:2}} is masculine singular, the fruit, with the genitive {{5:22:3}} {{5:22:4}}, of the Spirit. The list that follows, love and joy and peace, is many names for that one fruit. English can say “fruit” in the singular and still be heard as a pile of virtues. The Greek noun is singular, set against the plural works.',
    steps: [
      {
        title: 'The works of the flesh',
        body: 'The article {{5:19:3}} is plural with {{5:19:4}}. The genitive says whose works.',
        lines: [
          {
            form: '{{5:19:2-7}}',
            sound: 'ES-tin ta ER-ga tays sar-KOS',
            gloss: 'the works of the flesh are',
            note: 'Neuter plural. Verb {{5:19:2}}.',
            href: '/lexicon/G2041',
          },
        ],
      },
      {
        title: 'The fruit of the Spirit',
        body: 'The article {{5:22:0}} is singular with {{5:22:2}}. One fruit. The genitive says whose.',
        lines: [
          {
            form: '{{5:22:0-6}}',
            sound: 'ho de kar-POS too PNEU-ma-tos ES-tin',
            gloss: 'and the fruit of the Spirit is',
            note: 'Masculine singular. Verb {{5:22:5}}.',
            href: '/lexicon/G2590',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What number is {{5:19:4}}, and what number is {{5:22:2}}?', answer: '{{5:19:4}} is plural, the works. {{5:22:2}} is singular, the fruit.' },
      { prompt: 'What do the genitives add?', answer: '{{5:19:5}} {{5:19:6}} is of the flesh. {{5:22:3}} {{5:22:4}} is of the Spirit.' },
    ],
  }),
  exegesis({
    slug: 'ex-they-crucified-the-flesh',
    title: 'They crucified the flesh',
    aim: 'Hear {{5:24:0}} with the genitive as the subject, and {{5:24:7}} as aorist active.',
    practices: ['Article plus genitive as subject', 'Aorist active {{5:24:7}}'],
    reference: 'Galatians 5:24',
    chapter: 5,
    noteTitle: 'Those of Christ, and an aorist',
    note: 'The subject is {{5:24:0}} {{5:24:2}} {{5:24:3}} {{5:24:4}}: the ones of Christ Jesus. The article with the genitive does that work. English “those who belong to Christ Jesus” adds a verb of belonging. The Greek writes no such verb. The verb of the clause is {{5:24:7}}, aorist active: they crucified the flesh. English “have crucified” is the sense. The Greek tense is aorist, a past act, not the perfect of a state that stands, and the voice is active: they did it. {{5:24:6}} is the object, written before the verb.',
    steps: [
      {
        title: 'The ones of Christ Jesus',
        body: 'The article is the subject. The genitive names whose they are. No participle and no verb of belonging is written.',
        lines: [
          {
            form: '{{5:24:0-5}}',
            sound: 'hoi de too khris-TOO ee-ay-SOO',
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
            form: '{{5:24:5-8}}',
            sound: 'tayn SAR-ka e-STOW-roh-san',
            gloss: 'they crucified the flesh',
            note: 'Aorist active. {{5:24:7}} is the main verb.',
            href: '/lexicon/G4717',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is the subject, and what verb of belonging does the Greek write?', answer: '{{5:24:0}} with the genitive {{5:24:2}} {{5:24:3}} {{5:24:4}}. It writes no verb of belonging.' },
      { prompt: 'What tense and voice is {{5:24:7}}?', answer: 'Aorist active: they crucified the flesh. English “have crucified” keeps the sense of that act.' },
    ],
  }),
  exegesis({
    slug: 'ex-by-the-spirit-again',
    title: 'By the Spirit, and by the Spirit',
    aim: 'Hear the dative {{5:25:2}} twice, the second time in front of {{5:25:5}}.',
    practices: ['Bare dative, twice', 'Hortatory {{5:25:5}}'],
    reference: 'Galatians 5:25',
    chapter: 5,
    noteTitle: 'The same dative, moved forward',
    note: '{{5:25:0}} {{5:25:1}} is present indicative: if we live. {{5:25:2}} is dative, by the Spirit, with no preposition. The main exhortation is {{5:25:5}}, present subjunctive: let us keep in line. The same dative is written again, in front of that verb, and {{5:25:4}} ties the second dative to the verb. English “if we live by the Spirit, let us also keep in step with the Spirit” is the sense. The Greek adds the repeated bare dative, and it puts the second one before the verb.',
    steps: [
      {
        title: 'If we live by the Spirit',
        body: 'The if-clause verb is present. The dative is the means.',
        lines: [
          {
            form: '{{5:25:0-3}}',
            sound: 'ay ZOH-men PNEU-ma-ti',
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
            form: '{{5:25:3-6}}',
            sound: 'PNEU-ma-ti kye stoi-KHOH-men',
            gloss: 'by the Spirit let us also keep in line',
            note: '{{5:25:5}} is the main exhortation. Dative fronted.',
            href: '/lexicon/G4748',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is {{5:25:2}}, and how many times is it written?', answer: 'Dative, twice, with no preposition. The second stands before {{5:25:5}}.' },
      { prompt: 'What is the verb of the exhortation?', answer: '{{5:25:5}}, present subjunctive. {{5:25:1}} is the verb of the {{5:25:0}} clause.' },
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
            sound: 'hu-MAYS hoi pneu-ma-ti-KOI ka-tar-TID-ze-te ton toi-OO-ton',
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
            sound: 'sko-POHN se-ow-TON MAY kye SU pay-ras-THAYS',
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
            sound: 'al-LAY-lohn ta BA-ray bas-TAZ-e-te',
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
            sound: 'kye HOO-tohs a-na-play-ROH-se-te ton NO-mon too khris-TOO',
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
            sound: 'may-DEN OHN',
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
            sound: 'HEK-as-tos gar to ID-ee-on for-TEE-on bas-TA-say',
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
            sound: 'ho gar e-AN SPAY-ray AN-throh-pos',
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
            sound: 'TOO-to kye the-RI-say',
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
            sound: 'ho SPAY-rohn ays TAYN SAR-ka he-ow-TOO',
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
            sound: 'ek TAYS sar-KOS the-RI-say ftho-RAN',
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
            sound: 'pay-LEE-kois hu-MIN GRAM-ma-sin E-grap-sa',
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
            sound: 'HOO-toi a-nan-GAD-zoo-sin hu-MAS pe-ri-TEM-nes-thai',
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
            sound: 'HI-na toh stow-ROH too khris-TOO MAY dee-OH-kohn-tai',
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
            sound: 'e-MOI de MAY GE-noi-to kow-KHAS-thai',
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
            sound: 'di HOO e-MOI KOS-mos e-STOW-roh-tai ka-GOH KOS-moh',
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
            sound: 'HO-soi toh ka-NO-ni too-TOH stoi-KHAY-soo-sin',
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
            sound: 'ay-RAY-nay ep ow-TOOS kye E-le-os',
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
            sound: 'KO-poos moi may-DIS pa-re-KHE-toh',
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
            sound: 'ta STIG-ma-ta too ee-ay-SOO en toh SOH-ma-ti moo bas-TAZ-oh',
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
            sound: 'hay KHA-ris too ku-REE-oo hay-MOHN ee-ay-SOO khris-TOO',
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
            sound: 'me-TA too PNEU-ma-tos hu-MOHN a-del-FOI a-MAYN',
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

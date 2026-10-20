import type { CourseLesson, LessonCheck, LessonStep } from './types'

function read(chapter: number): string {
  return `/word/read?book=John&chapter=${chapter}&translation=VUL`
}

function researchLesson(spec: {
  slug: string
  title: string
  aim: string
  practices: string[]
  chapter: number
  verse: number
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
    passage: { reference: `John ${spec.chapter}:${spec.verse}`, href: read(spec.chapter) },
    status: 'ready',
    stageId: 'research',
    notes: [{ title: spec.noteTitle, body: spec.note }],
    steps: spec.steps,
    checks: spec.checks,
  }
}

const answer = [
  'The verb before ut does not tell you whether the ut is purpose or content.',
  'est takes a content ut in John 6:29, where it says what the work of God is, and a purpose ut in John 9:36, where it says why the question is asked; faciemus in John 6:28 is purpose, and facere in John 11:37 names what he might bring about; venit in John 16:2 says what the hour is, while the purpose in John 1:31 belongs to veni after the ut; dedi in John 13:15 is purpose, and dederant in John 11:56 is what the order was.',
  'The ut after rogavit in this line is the thing asked, and the ut after abierant, pono, dicebant, sanctifico, and tradidit is purpose, but nesciebam stands before a purpose that belongs to veni, essent stands before a purpose that belongs to venturi, and in John 14:31 the purpose verb facio comes after ut.',
].join(' ')

export const latinResearchLessons: CourseLesson[] = [
  researchLesson({
    slug: 'res-i-did-not-know-him',
    title: 'I did not know him',
    aim: 'Hear a purpose ut whose coming verb stands after ut.',
    practices: ['nesciebam stands before ut', 'veni carries the purpose'],
    chapter: 1,
    verse: 31,
    noteTitle: 'The verb before ut is not the coming',
    note: 'nesciebam is imperfect indicative: I did not know him. It is the verb before ut. manifestetur is present subjunctive. The purpose belongs to veni, which comes after ut: for this I came, baptizing in water. Allen and Greenough treat ut with the subjunctive as purpose. The Clementine line is Latin. It is a bridge across John. It is not the original of the gospel.',
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. sc before i in nesciebam is sh. The imperfect keeps the stress on the long e.',
        lines: [
          {
            form: 'et ego nesciebam eum, sed ut manifestetur in Israël, propterea veni ego in aqua baptizans.',
            sound: 'et EH-goh neh-shee-EH-bahm EH-oom, sed oot mah-nee-fehs-TEH-toor in EES-rah-el, prop-TEH-reh-ah VEH-nee EH-goh in AH-kwah bahp-TEE-dzahns',
            gloss: 'and I did not know him, but that he might be manifested in Israel, for this reason I came baptizing in water.',
            note: 'manifestetur is present subjunctive. The purpose belongs to veni. aqua is ablative after in.',
            href: '/lexicon/L12283',
          },
        ],
      },
      {
        title: 'Which verb',
        body: 'The verb immediately before ut does not name the coming. veni does, and it stands later in the line.',
        lines: [
          { form: 'nesciebam', sound: 'neh-shee-EH-bahm', gloss: 'I did not know', note: 'Imperfect indicative. The verb before ut. sc before i is sh.', href: '/lexicon/L12283' },
          { form: 'ut manifestetur', sound: 'oot mah-nee-fehs-TEH-toor', gloss: 'that he might be manifested', note: 'Purpose. Present subjunctive.' },
          { form: 'veni', sound: 'VEH-nee', gloss: 'I came', note: 'Perfect indicative. It stands after ut and carries the purpose.', href: '/lexicon/L12411' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb carries the purpose ut in John 1:31?', answer: 'veni. He came so that the one he speaks of might be manifested in Israel. nesciebam stands before ut and means he did not know him.' },
      { prompt: 'How do you say nesciebam and manifestetur?', answer: 'neh-shee-EH-bahm. sc before i is sh, and the long e of the imperfect takes the stress. mah-nee-fehs-TEH-toor. The subjunctive e takes the stress.' },
    ],
  }),
  researchLesson({
    slug: 'res-they-had-gone-to-buy',
    title: 'They had gone to buy food',
    aim: 'Hear a purpose ut after a verb of going.',
    practices: ['abierant is the going', 'emerent is the aim'],
    chapter: 4,
    verse: 8,
    noteTitle: 'The going and its aim',
    note: 'Keep enim. abierant is pluperfect indicative: they had gone. civitatem is accusative, the place they had gone into. ut cibos emerent is imperfect subjunctive, the purpose of that going. Allen and Greenough treat ut with the subjunctive as purpose. In this line the verb before ut names the act whose aim the ut gives.',
    steps: [
      {
        title: 'The line',
        body: 'Say the parenthesis as the Clementine text has it. sc before i in discipuli is sh. c before i in civitatem and cibos is ch.',
        lines: [
          {
            form: '(Discipuli enim ejus abierant in civitatem ut cibos emerent.)',
            sound: 'dee-SHEE-poo-lee EH-neem EH-yoos ah-bee-EH-rahnt in chee-vee-TAH-tem oot CHEE-bohs eh-MEH-rent',
            gloss: 'For his disciples had gone away into the city to buy food.',
            note: 'Keep enim. emerent is imperfect subjunctive, the purpose of abierant. civitatem is accusative.',
            href: '/lexicon/L12763',
          },
        ],
      },
      {
        title: 'The verb and the ut',
        body: 'The pluperfect states the going. The subjunctive states the aim.',
        lines: [
          { form: 'abierant', sound: 'ah-bee-EH-rahnt', gloss: 'they had gone', note: 'Pluperfect indicative. The verb before ut.' },
          { form: 'ut cibos emerent', sound: 'oot CHEE-bohs eh-MEH-rent', gloss: 'that they might buy food', note: 'Purpose. cibos is accusative. c before i is ch.', href: '/lexicon/L12877' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut cibos emerent do after abierant?', answer: 'It gives the purpose of the going. They had gone into the city in order to buy food. emerent is imperfect subjunctive.' },
      { prompt: 'How do you say discipuli and civitatem?', answer: 'dee-SHEE-poo-lee. sc before i is sh. chee-vee-TAH-tem. c before i is ch, and the form is accusative.' },
    ],
  }),
  researchLesson({
    slug: 'res-about-to-come-and-seize',
    title: 'About to come and seize him',
    aim: 'Hear a purpose of coming when the finite verb before ut is essent.',
    practices: ['venturi names the coming', 'essent is not the aim'],
    chapter: 6,
    verse: 15,
    noteTitle: 'essent stands in front of the aim',
    note: 'The finite verb before ut is essent, imperfect subjunctive of sum, inside quia. venturi names the coming: they were about to come. ut raperent eum, et facerent eum regem is the purpose of that coming. Both purpose verbs are imperfect subjunctive. eum is accusative. Allen and Greenough treat that ut as purpose. essent by itself is they were. The aim belongs to the coming.',
    steps: [
      {
        title: 'The line',
        body: 'Say the clause from quia through regem. g before e in regem is j. c before e in facerent is ch.',
        lines: [
          {
            form: 'quia venturi essent ut raperent eum, et facerent eum regem',
            sound: 'KWEE-ah ven-TOO-ree EHS-sent oot rah-PEH-rent EH-oom, et fah-CHEH-rent EH-oom REH-jem',
            gloss: 'that they were about to come so that they might seize him and make him king',
            note: 'raperent and facerent are the purpose. essent is the finite verb before ut. g before e is j.',
            href: '/lexicon/L12411',
          },
        ],
      },
      {
        title: 'The verb and the ut',
        body: 'venturi essent is one periphrasis. The purpose hangs on the coming, not on the bare meaning of essent.',
        lines: [
          { form: 'venturi essent', sound: 'ven-TOO-ree EHS-sent', gloss: 'they were about to come', note: 'essent is imperfect subjunctive inside quia.', href: '/lexicon/L10071' },
          { form: 'ut raperent eum, et facerent eum regem', sound: 'oot rah-PEH-rent EH-oom, et fah-CHEH-rent EH-oom REH-jem', gloss: 'that they might seize him and make him king', note: 'Purpose of the coming. eum is accusative. regem is accusative.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the finite verb before ut, and what is the purpose?', answer: 'essent is the finite verb before ut. The purpose is ut raperent eum, et facerent eum regem, and it belongs to the coming, venturi.' },
      { prompt: 'How do you say facerent and regem?', answer: 'fah-CHEH-rent. c before e is ch, and the subjunctive e takes the stress. REH-jem. g before e is j.' },
    ],
  }),
  researchLesson({
    slug: 'res-what-shall-we-do',
    title: 'What shall we do',
    aim: 'Hear a purpose ut after faciemus.',
    practices: ['faciemus is future indicative', 'operemur is the aim'],
    chapter: 6,
    verse: 28,
    noteTitle: 'An aim of doing',
    note: 'faciemus is future indicative: what shall we do. ut operemur opera Dei is present subjunctive, the purpose. opera is accusative, the object of the deponent operemur. Dei is genitive. Allen and Greenough treat ut with the subjunctive as purpose. The verb before ut is a verb of doing, and in this line the ut is an aim.',
    steps: [
      {
        title: 'The line',
        body: 'Say the question. c before i in faciemus is ch.',
        lines: [
          {
            form: 'Quid faciemus ut operemur opera Dei?',
            sound: 'kwid fah-chee-EH-moos oot oh-peh-REH-moor OH-peh-rah DEH-ee',
            gloss: 'What shall we do, that we may work the works of God?',
            note: 'operemur is present subjunctive, the purpose of faciemus. opera is accusative.',
            href: '/lexicon/L11641',
          },
        ],
      },
      {
        title: 'The verb and the ut',
        body: 'The future asks about the doing. The subjunctive names the aim of that doing.',
        lines: [
          { form: 'faciemus', sound: 'fah-chee-EH-moos', gloss: 'shall we do', note: 'Future indicative. c before i is ch.', href: '/lexicon/L11641' },
          { form: 'ut operemur opera Dei', sound: 'oot oh-peh-REH-moor OH-peh-rah DEH-ee', gloss: 'that we may work the works of God', note: 'Purpose. Present subjunctive. Dei is genitive.', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut operemur do after faciemus?', answer: 'It gives the purpose. What shall we do in order that we may work the works of God. operemur is present subjunctive.' },
      { prompt: 'What case is opera, and what case is Dei?', answer: 'opera is accusative, the object of operemur. Dei is genitive, of God.' },
    ],
  }),
  researchLesson({
    slug: 'res-this-is-the-work',
    title: 'This is the work of God',
    aim: 'Hear a content ut after est, filling opus.',
    practices: ['est is the verb before ut', 'credatis tells what the work is'],
    chapter: 6,
    verse: 29,
    noteTitle: 'What the work is',
    note: 'est is present indicative. ut credatis in eum quem misit ille tells what the work is. credatis is present subjunctive. eum is accusative after in. quem is accusative, the object of misit. Bennett treats this substantive ut as filling out the noun. The verb before ut is est. The ut is the content of opus.',
    steps: [
      {
        title: 'The line',
        body: 'Say the reply. The ut begins the account of what the work is.',
        lines: [
          {
            form: 'Hoc est opus Dei, ut credatis in eum quem misit ille.',
            sound: 'hok est OH-poos DEH-ee, oot kreh-DAH-tees in EH-oom kwem MEE-seet EEL-leh',
            gloss: 'This is the work of God, that you believe in him whom he sent.',
            note: 'credatis is present subjunctive. The ut fills opus. Dei is genitive.',
            href: '/lexicon/L10071',
          },
        ],
      },
      {
        title: 'The verb and the ut',
        body: 'est names what something is. The ut clause is that something, the work.',
        lines: [
          { form: 'est opus Dei', sound: 'est OH-poos DEH-ee', gloss: 'is the work of God', note: 'opus is nominative. Dei is genitive.', href: '/lexicon/L10269' },
          { form: 'ut credatis in eum quem misit ille', sound: 'oot kreh-DAH-tees in EH-oom kwem MEE-seet EEL-leh', gloss: 'that you believe in him whom he sent', note: 'Content of opus. eum and quem are accusative.', href: '/lexicon/L16033' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ut clause tell in John 6:29?', answer: 'What the work of God is: that you believe in him whom he sent. It is content. est is the verb before ut.' },
      { prompt: 'What case are eum and quem?', answer: 'Accusative. eum follows in. quem is the object of misit.' },
    ],
  }),
  researchLesson({
    slug: 'res-they-were-saying-this',
    title: 'They were saying this',
    aim: 'Hear a purpose ut after a verb of saying.',
    practices: ['Hoc is what they said', 'possent is the aim'],
    chapter: 8,
    verse: 6,
    noteTitle: 'Saying, and the aim of the saying',
    note: 'Keep autem. dicebant is imperfect indicative. Hoc is accusative, the thing they were saying. tentantes is nominative, agreeing with the subject. ut possent accusare eum is imperfect subjunctive, the purpose of the saying. eum is accusative. Allen and Greenough treat that ut as purpose. A verb of saying stands before this ut, and the ut is an aim, while Hoc is what was said.',
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence through the purpose. Keep autem. c before e in dicebant is ch. cc before u in accusare stays k.',
        lines: [
          {
            form: 'Hoc autem dicebant tentantes eum, ut possent accusare eum.',
            sound: 'hok OW-tem dee-CHEH-bahnt ten-TAHN-tehs EH-oom, oot POS-sent ahk-koo-SAH-reh EH-oom',
            gloss: 'But they were saying this, testing him, so that they might be able to accuse him.',
            note: 'Keep autem. possent is imperfect subjunctive, the purpose of dicebant.',
            href: '/lexicon/L10278',
          },
        ],
      },
      {
        title: 'The verb and the ut',
        body: 'The saying has an object, Hoc. The ut clause is the aim of saying it.',
        lines: [
          { form: 'dicebant', sound: 'dee-CHEH-bahnt', gloss: 'they were saying', note: 'Imperfect indicative. c before e is ch.', href: '/lexicon/L10278' },
          { form: 'ut possent accusare eum', sound: 'oot POS-sent ahk-koo-SAH-reh EH-oom', gloss: 'that they might be able to accuse him', note: 'Purpose. eum is accusative. cc before u stays k.', href: '/lexicon/L11613' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the content of dicebant, and what is ut possent accusare eum?', answer: 'Hoc is what they were saying. ut possent accusare eum is the purpose: so that they might be able to accuse him.' },
      { prompt: 'How do you say dicebant and accusare?', answer: 'dee-CHEH-bahnt. c before e is ch. ahk-koo-SAH-reh. cc before u stays k.' },
    ],
  }),
  researchLesson({
    slug: 'res-who-is-he',
    title: 'Who is he, that I may believe',
    aim: 'Hear a purpose ut after the same verb est that filled a noun in John 6.',
    practices: ['est is again the verb before ut', 'credam is an aim'],
    chapter: 9,
    verse: 36,
    noteTitle: 'The same est, an aim',
    note: 'est is present indicative, the same verb that stood before the content ut in John 6:29. Here ut credam in eum is present subjunctive, the purpose of the question: so that I may believe in him. eum is accusative after in. Domine is vocative. Allen and Greenough treat that ut as purpose. The verb est has now stood before a content ut and before a purpose ut.',
    steps: [
      {
        title: 'The line',
        body: 'Say the question. Domine addresses the Lord.',
        lines: [
          {
            form: 'Quis est, Domine, ut credam in eum?',
            sound: 'kwees est, DOH-mee-neh, oot KREH-dahm in EH-oom',
            gloss: 'Who is he, Lord, that I may believe in him?',
            note: 'credam is present subjunctive, the purpose. Domine is vocative. eum is accusative.',
            href: '/lexicon/L10071',
          },
        ],
      },
      {
        title: 'The verb and the ut',
        body: 'In John 6:29 est opus Dei took a ut that said what the work is. This est takes a ut that says why he asks.',
        lines: [
          { form: 'est', sound: 'est', gloss: 'is', note: 'Present indicative. The same verb as John 6:29.', href: '/lexicon/L10071' },
          { form: 'ut credam in eum', sound: 'oot KREH-dahm in EH-oom', gloss: 'that I may believe in him', note: 'Purpose of the question. eum is accusative.', href: '/lexicon/L16033' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is ut credam different from ut credatis in John 6:29?', answer: 'ut credam is purpose: he asks who the man is so that he may believe. ut credatis in John 6:29 is content: it says what the work of God is. The verb before both is est.' },
      { prompt: 'What case is Domine, and what case is eum?', answer: 'Domine is vocative, the address. eum is accusative after in.' },
    ],
  }),
  researchLesson({
    slug: 'res-i-lay-down-my-life',
    title: 'I lay down my life',
    aim: 'Hear a purpose ut after pono.',
    practices: ['pono is present indicative', 'sumam is the aim'],
    chapter: 10,
    verse: 17,
    noteTitle: 'In order to take it again',
    note: 'pono is present indicative. animam meam is accusative. ut iterum sumam eam is present subjunctive, the purpose of laying the life down. eam is accusative and refers to animam. Allen and Greenough treat ut with the subjunctive as purpose. The verb before ut is pono, and the ut is purpose.',
    steps: [
      {
        title: 'The line',
        body: 'Say the clause from quia. The purpose is the taking up again.',
        lines: [
          {
            form: 'quia ego pono animam meam, ut iterum sumam eam.',
            sound: 'KWEE-ah EH-goh POH-noh AH-nee-mahm MEH-ahm, oot EE-teh-room SOO-mahm EH-ahm',
            gloss: 'because I lay down my life, so that I may take it again.',
            note: 'sumam is present subjunctive, the purpose of pono. animam and eam are accusative.',
            href: '/lexicon/L20512',
          },
        ],
      },
      {
        title: 'The verb and the ut',
        body: 'The laying down is indicative. The taking again is the aim, in the subjunctive.',
        lines: [
          { form: 'pono animam meam', sound: 'POH-noh AH-nee-mahm MEH-ahm', gloss: 'I lay down my life', note: 'animam is accusative.', href: '/lexicon/L0016' },
          { form: 'ut iterum sumam eam', sound: 'oot EE-teh-room SOO-mahm EH-ahm', gloss: 'that I may take it again', note: 'Purpose. eam is accusative.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut iterum sumam eam do after pono?', answer: 'It gives the purpose. He lays down his life in order that he may take it again. sumam is present subjunctive.' },
      { prompt: 'What case are animam and eam?', answer: 'Accusative. animam is the object of pono. eam is the object of sumam, and it agrees with animam.' },
    ],
  }),
  researchLesson({
    slug: 'res-that-this-man-not-die',
    title: 'That this man should not die',
    aim: 'Hear facere ut name what someone might bring about.',
    practices: ['facere is the verb before ut', 'moreretur names the outcome'],
    chapter: 11,
    verse: 37,
    noteTitle: 'What the doing would be',
    note: 'Keep autem. facere is the infinitive before ut. ut hic non moreretur is imperfect subjunctive. It names what he might bring about: that this man should not die. Both instances of hic are nominative. cæci nati is genitive. oculos is accusative. Allen and Greenough place facio ut with the clause that names what is brought about. In John 6:28 the verb faciemus stood before a purpose ut.',
    steps: [
      {
        title: 'The line',
        body: 'Say the question. Keep autem. c before æ in cæci is ch, and æ is eh. c before e in facere is ch.',
        lines: [
          {
            form: 'Quidam autem ex ipsis dixerunt: Non poterat hic, qui aperuit oculos cæci nati, facere ut hic non moreretur?',
            sound: 'KWEE-dahm OW-tem eks EEP-sees deek-SEH-roont: non POH-teh-raht heek, kwee ah-PEH-roo-eet OH-koo-lohs CHEH-chee NAH-tee, FAH-cheh-reh oot heek non moh-reh-REH-toor',
            gloss: 'But some of them said: Could not this man, who opened the eyes of the one born blind, bring it about that this man should not die?',
            note: 'Keep autem. moreretur is imperfect subjunctive. cæci nati is genitive. oculos is accusative.',
            href: '/lexicon/L11641',
          },
        ],
      },
      {
        title: 'The verb and the ut',
        body: 'faciemus in John 6:28 took an aim. This facere takes the thing that would be brought about.',
        lines: [
          { form: 'facere', sound: 'FAH-cheh-reh', gloss: 'to bring about', note: 'Infinitive. c before e is ch. The verb before ut.', href: '/lexicon/L11641' },
          { form: 'ut hic non moreretur', sound: 'oot heek non moh-reh-REH-toor', gloss: 'that this man should not die', note: 'What the doing would bring about. hic is nominative. The subjunctive e takes the stress.', href: '/lexicon/L16907' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut hic non moreretur tell after facere?', answer: 'What he might bring about: that this man should not die. In John 6:28, faciemus ut operemur was an aim of the doing.' },
      { prompt: 'What case is cæci nati, and how do you say it?', answer: 'Genitive: of the one born blind. CHEH-chee NAH-tee. c before æ is ch, and æ is eh. A second c before i is ch.' },
    ],
  }),
  researchLesson({
    slug: 'res-they-had-given-an-order',
    title: 'They had given an order',
    aim: 'Hear a content ut filling mandatum after dederant.',
    practices: ['dederant is the giving', 'indicet is what the order was'],
    chapter: 11,
    verse: 56,
    noteTitle: 'What the order was',
    note: 'Keep autem. dederant is pluperfect indicative. mandatum is accusative. ut si quis cognoverit ubi sit, indicet tells what the order was. indicet is present subjunctive. cognoverit is future perfect indicative inside si. sit is subjunctive inside ubi. Bennett treats this substantive ut as filling out the noun. The verse continues, ut apprehendant eum, and that further ut is the purpose of indicet.',
    steps: [
      {
        title: 'The line',
        body: 'Say the order through indicet. Keep autem. æ in pharisæi is eh. gn in cognoverit is ny. c before e in pontifices and indicet is ch.',
        lines: [
          {
            form: 'Dederant autem pontifices et pharisæi mandatum ut si quis cognoverit ubi sit, indicet',
            sound: 'deh-DEH-rahnt OW-tem pon-TEE-fee-chehs et fah-ree-SEH-ee mahn-DAH-toom oot see kwees koh-NYOH-veh-reet OO-bee seet, IN-dee-chet',
            gloss: 'And the chief priests and the Pharisees had given an order that if anyone knew where he was, he should report it',
            note: 'Keep autem. indicet is the content of mandatum. mandatum is accusative.',
            href: '/lexicon/L12340',
          },
        ],
      },
      {
        title: 'The verb and the ut',
        body: 'The ut after mandatum says what was ordered. The next ut in the verse is a different job, the purpose of the report.',
        lines: [
          { form: 'Dederant autem pontifices et pharisæi mandatum', sound: 'deh-DEH-rahnt OW-tem pon-TEE-fee-chehs et fah-ree-SEH-ee mahn-DAH-toom', gloss: 'And the chief priests and the Pharisees had given an order', note: 'Keep autem. mandatum is accusative. dederant is pluperfect indicative.', href: '/lexicon/L10873' },
          { form: 'ut si quis cognoverit ubi sit, indicet', sound: 'oot see kwees koh-NYOH-veh-reet OO-bee seet, IN-dee-chet', gloss: 'that if anyone knew where he was, he should report it', note: 'Content of the order. gn is ny. c before e is ch.', href: '/lexicon/L30689' },
          { form: 'ut apprehendant eum', sound: 'oot ahp-preh-HEN-dahnt EH-oom', gloss: 'so that they might seize him', note: 'The verse continues with this purpose of indicet. eum is accusative.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ut after mandatum tell?', answer: 'What the order was: that if anyone knew where he was, he should report it. indicet is present subjunctive. The later ut apprehendant eum is the purpose of that report.' },
      { prompt: 'How do you say pharisæi and cognoverit?', answer: 'fah-ree-SEH-ee. æ is eh. koh-NYOH-veh-reet. gn is ny, and the short e leaves the stress on nyoh.' },
    ],
  }),
  researchLesson({
    slug: 'res-i-have-given-an-example',
    title: 'I have given an example',
    aim: 'Hear a purpose ut after dedi, from the same verb as dederant.',
    practices: ['dedi is the giving', 'faciatis is the aim'],
    chapter: 13,
    verse: 15,
    noteTitle: 'The aim of the example',
    note: 'Keep enim. dedi is perfect indicative. exemplum is accusative. vobis is dative. ut quemadmodum ego feci vobis, ita et vos faciatis is present subjunctive, the purpose of the example. Allen and Greenough treat ut with the subjunctive as purpose. In John 11:56 the same verb, as dederant, stood before a ut that filled the order. Here the ut is an aim.',
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence. Keep enim. c before i in feci and faciatis is ch.',
        lines: [
          {
            form: 'Exemplum enim dedi vobis, ut quemadmodum ego feci vobis, ita et vos faciatis.',
            sound: 'EKS-em-ploom EH-neem DEH-dee VOH-bees, oot kweh-MAHD-moh-doom EH-goh FEH-chee VOH-bees, EE-tah et vohs fah-chee-AH-tees',
            gloss: 'For I have given you an example, that as I have done for you, you also may do.',
            note: 'Keep enim. faciatis is present subjunctive, the purpose of dedi. exemplum is accusative. vobis is dative.',
            href: '/lexicon/L12340',
          },
        ],
      },
      {
        title: 'The verb and the ut',
        body: 'dederant mandatum ut indicet told what the order was. dedi exemplum ut faciatis tells the aim of the example.',
        lines: [
          { form: 'dedi vobis', sound: 'DEH-dee VOH-bees', gloss: 'I have given you', note: 'Perfect indicative. vobis is dative.', href: '/lexicon/L12340' },
          { form: 'ut quemadmodum ego feci vobis, ita et vos faciatis', sound: 'oot kweh-MAHD-moh-doom EH-goh FEH-chee VOH-bees, EE-tah et vohs fah-chee-AH-tees', gloss: 'that as I have done for you, you also may do', note: 'Purpose. c before i is ch.', href: '/lexicon/L11677' },
        ],
      },
    ],
    checks: [
      { prompt: 'How is dedi ut faciatis different from dederant mandatum ut indicet?', answer: 'dedi ut faciatis is the purpose of the example: so that they also may do as he did. dederant mandatum ut indicet tells what the order was. The verb is do in both lines.' },
      { prompt: 'What case are exemplum and vobis?', answer: 'exemplum is accusative, the thing given. vobis is dative, the people to whom it is given.' },
    ],
  }),
  researchLesson({
    slug: 'res-so-that-the-world-may-know',
    title: 'So that the world may know',
    aim: 'Hear a purpose ut when the governing verb comes after ut.',
    practices: ['No verb stands before ut', 'facio carries the purpose'],
    chapter: 14,
    verse: 31,
    noteTitle: 'The purpose verb follows',
    note: 'No verb stands before ut. cognoscat is present subjunctive. The purpose belongs to facio, which comes after: so I do, that the world may know. quia diligo Patrem sits inside that purpose, and diligo is indicative. Patrem is accusative. mandatum is accusative. mihi is dative. Pater is nominative. Allen and Greenough treat the ut as purpose.',
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence through facio. gn in cognoscat is ny. c before i in facio is ch. The g in diligo stays hard, because o follows.',
        lines: [
          {
            form: 'Sed ut cognoscat mundus quia diligo Patrem, et sicut mandatum dedit mihi Pater, sic facio.',
            sound: 'sed oot koh-NYOH-skaht MOON-doos KWEE-ah DEE-lee-goh PAH-trem, et SEE-koot mahn-DAH-toom DEH-deet MEE-hee PAH-ter, seek FAH-chee-oh',
            gloss: 'But so that the world may know that I love the Father, and as the Father has given me a commandment, so I do.',
            note: 'cognoscat is present subjunctive. The purpose belongs to facio. gn is ny.',
            href: '/lexicon/L11641',
          },
        ],
      },
      {
        title: 'The verb and the ut',
        body: 'The line opens with ut. The verb of the purpose is the last verb, facio.',
        lines: [
          { form: 'ut cognoscat mundus', sound: 'oot koh-NYOH-skaht MOON-doos', gloss: 'so that the world may know', note: 'Purpose. mundus is nominative. gn is ny.', href: '/lexicon/L19606' },
          { form: 'facio', sound: 'FAH-chee-oh', gloss: 'I do', note: 'Present indicative. It stands after ut and carries the purpose. c before i is ch.', href: '/lexicon/L11641' },
        ],
      },
    ],
    checks: [
      { prompt: 'Where is the verb that carries this purpose ut?', answer: 'After ut. facio is the last verb: so I do, that the world may know. No verb stands before ut.' },
      { prompt: 'What case are Patrem, mandatum, mihi, and Pater?', answer: 'Patrem is accusative, the object of diligo. mandatum is accusative, the object of dedit. mihi is dative. Pater is nominative, the subject of dedit.' },
    ],
  }),
  researchLesson({
    slug: 'res-the-hour-is-coming',
    title: 'An hour is coming',
    aim: 'Hear venit before a ut that says what the hour is.',
    practices: ['venit is the verb before ut', 'the ut fills hora'],
    chapter: 16,
    verse: 2,
    noteTitle: 'What the hour is',
    note: 'venit is the verb before ut. hora is nominative. ut omnis qui interficit vos arbitretur tells what that hour is. arbitretur is present subjunctive. qui is nominative. vos is accusative. obsequium is accusative, the object of præstare. se is accusative, the subject of that infinitive. Deo is dative. Bennett treats this substantive ut as filling out the noun. In John 1:31 a purpose of coming belonged to veni, and veni stood after ut.',
    steps: [
      {
        title: 'The line',
        body: 'Say the clause from sed. c before i in interficit is ch. æ in præstare is eh.',
        lines: [
          {
            form: 'sed venit hora, ut omnis qui interficit vos arbitretur obsequium se præstare Deo.',
            sound: 'sed VEH-neet HOH-rah, oot OM-nees kwee een-TER-fee-cheet vohs ahr-bee-TREH-toor ob-SEH-kwee-oom seh preh-STAH-reh DEH-oh',
            gloss: 'but an hour is coming, that everyone who kills you will think he is offering service to God.',
            note: 'arbitretur is present subjunctive. The ut fills hora. æ is eh. c before i is ch.',
            href: '/lexicon/L12411',
          },
        ],
      },
      {
        title: 'The verb and the ut',
        body: 'venit says the hour is coming. The ut says what the hour is. In John 1:31 the purpose belonged to a veni that stood after ut.',
        lines: [
          { form: 'venit hora', sound: 'VEH-neet HOH-rah', gloss: 'an hour is coming', note: 'hora is nominative. venit is the verb before ut.', href: '/lexicon/L10540' },
          { form: 'ut omnis qui interficit vos arbitretur', sound: 'oot OM-nees kwee een-TER-fee-cheet vohs ahr-bee-TREH-toor', gloss: 'that everyone who kills you will think', note: 'Content of hora. qui is nominative. vos is accusative.', href: '/lexicon/L12411' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the ut clause tell after venit hora?', answer: 'What the hour is: that everyone who kills you will think he is offering service to God. In John 1:31 the purpose belonged to veni, and veni stood after ut.' },
      { prompt: 'What case are obsequium, se, and Deo?', answer: 'obsequium is accusative, the object of præstare. se is accusative, the subject of that infinitive. Deo is dative.' },
    ],
  }),
  researchLesson({
    slug: 'res-i-sanctify-myself',
    title: 'I sanctify myself',
    aim: 'Hear a purpose ut after sanctifico.',
    practices: ['sanctifico is present indicative', 'sint is the aim'],
    chapter: 17,
    verse: 19,
    noteTitle: 'So that they also may be sanctified',
    note: 'sanctifico is present indicative. meipsum is accusative. ut sint et ipsi sanctificati in veritate is present subjunctive, the purpose. ipsi and sanctificati are nominative. veritate is ablative after in. Allen and Greenough treat ut with the subjunctive as purpose. The verb before ut is sanctifico, and the ut is an aim. ti in sanctifico stands before a consonant, so the t stays t.',
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. The stress of meipsum sits on ip, as in semetipsum.',
        lines: [
          {
            form: 'et pro eis ego sanctifico meipsum: ut sint et ipsi sanctificati in veritate.',
            sound: 'et proh EH-ees EH-goh sahnk-TEE-fee-koh meh-EEP-soom: oot seent et EEP-see sahnk-tee-fee-KAH-tee in veh-ree-TAH-teh',
            gloss: 'and for them I sanctify myself, so that they also may be sanctified in the truth.',
            note: 'sint is present subjunctive, the purpose of sanctifico. meipsum is accusative. veritate is ablative.',
            href: '/lexicon/L16387',
          },
        ],
      },
      {
        title: 'The verb and the ut',
        body: 'The sanctifying is indicative. The ut clause is why he does it.',
        lines: [
          { form: 'sanctifico meipsum', sound: 'sahnk-TEE-fee-koh meh-EEP-soom', gloss: 'I sanctify myself', note: 'Present indicative. ti before a consonant keeps t. meipsum is accusative.', href: '/lexicon/L16387' },
          { form: 'ut sint et ipsi sanctificati', sound: 'oot seent et EEP-see sahnk-tee-fee-KAH-tee', gloss: 'that they also may be sanctified', note: 'Purpose. ipsi and sanctificati are nominative.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut sint et ipsi sanctificati do after sanctifico?', answer: 'It gives the purpose. He sanctifies himself so that they also may be sanctified in the truth. sint is present subjunctive.' },
      { prompt: 'How do you say sanctifico and meipsum, and what case is veritate?', answer: 'sahnk-TEE-fee-koh. The ti stands before a consonant, so the t stays t. meh-EEP-soom, accusative. veritate is ablative after in: veh-ree-TAH-teh.' },
    ],
  }),
  researchLesson({
    slug: 'res-he-handed-him-over',
    title: 'He handed him over',
    aim: 'Hear a purpose ut after tradidit.',
    practices: ['tradidit is perfect indicative', 'crucifigeretur is the aim'],
    chapter: 19,
    verse: 16,
    noteTitle: 'In order that he be crucified',
    note: 'tradidit is perfect indicative. eis is dative. illum is accusative. ut crucifigeretur is imperfect subjunctive, the purpose of the handing over. Allen and Greenough treat ut with the subjunctive as purpose. The verb before ut is tradidit, and the ut is an aim. g before e in crucifigeretur is j. c before i is ch.',
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence. The purpose is the crucifixion.',
        lines: [
          {
            form: 'Tunc ergo tradidit eis illum ut crucifigeretur.',
            sound: 'toonk ER-goh TRAH-dee-deet EH-ees EEL-loom oot kroo-chee-fee-jeh-REH-toor',
            gloss: 'Then, therefore, he handed him over to them, that he might be crucified.',
            note: 'crucifigeretur is imperfect subjunctive, the purpose of tradidit. eis is dative. illum is accusative.',
            href: '/lexicon/L26917',
          },
        ],
      },
      {
        title: 'The verb and the ut',
        body: 'The handing over is a fact. The ut clause is the aim of that act.',
        lines: [
          { form: 'tradidit eis illum', sound: 'TRAH-dee-deet EH-ees EEL-loom', gloss: 'he handed him over to them', note: 'Perfect indicative. eis is dative. illum is accusative.', href: '/lexicon/L26917' },
          { form: 'ut crucifigeretur', sound: 'oot kroo-chee-fee-jeh-REH-toor', gloss: 'that he might be crucified', note: 'Purpose. g before e is j. c before i is ch. The subjunctive e takes the stress.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut crucifigeretur do after tradidit?', answer: 'It gives the purpose. He handed him over so that he might be crucified. crucifigeretur is imperfect subjunctive.' },
      { prompt: 'How do you say crucifigeretur, and what case are eis and illum?', answer: 'kroo-chee-fee-jeh-REH-toor. c before i is ch, and g before e is j. eis is dative. illum is accusative.' },
    ],
  }),
  researchLesson({
    slug: 'res-he-asked-for-the-body',
    title: 'He asked for the body',
    aim: 'Answer, from these lines, whether the verb before ut tells purpose from content.',
    practices: ['rogavit takes what was asked', 'The earlier lines are the evidence'],
    chapter: 19,
    verse: 38,
    noteTitle: 'What these lines show',
    note: `Keep both autem. rogavit is perfect indicative. Post takes the accusative, hæc. Pilatum is accusative. Joseph is nominative, and occultus agrees with him. ab Arimathæa is ablative after ab. esset is subjunctive inside eo quod. discipulus is nominative. propter takes the accusative, metum. Judæorum is genitive. ut tolleret corpus Jesu is imperfect subjunctive, and it is what he asked. corpus is accusative. Jesu is genitive. Allen and Greenough place that ut with verbs of asking. ${answer}`,
    steps: [
      {
        title: 'The line',
        body: 'Say the request through corpus Jesu. Keep both autem. æ in hæc, Arimathæa, and Judæorum is eh. sc before i in discipulus is sh. cc before u in occultus stays k.',
        lines: [
          {
            form: 'Post hæc autem rogavit Pilatum Joseph ab Arimathæa (eo quod esset discipulus Jesu, occultus autem propter metum Judæorum), ut tolleret corpus Jesu.',
            sound: 'post hek OW-tem roh-GAH-veet pee-LAH-toom YOH-sef ahb ah-ree-mah-TEH-ah (EH-oh kwod EHS-set dee-SHEE-poo-loos YEH-soo, ok-KOOL-toos OW-tem PROP-ter MEH-toom yoo-deh-OH-room), oot tol-LEH-ret KOR-poos YEH-soo',
            gloss: 'And after this, Joseph of Arimathea asked Pilate, because he was a disciple of Jesus, but secretly for fear of the Jews, that he might take away the body of Jesus.',
            note: 'Keep both autem. tolleret is the content of rogavit. Pilatum and corpus are accusative. Jesu and Judæorum are genitive.',
            href: '/lexicon/L13272',
          },
        ],
      },
      {
        title: 'The verb and the ut',
        body: 'This ut is the thing asked. Set it beside the earlier lines, and the verb before ut does not decide the job.',
        lines: [
          { form: 'rogavit Pilatum', sound: 'roh-GAH-veet pee-LAH-toom', gloss: 'he asked Pilate', note: 'Perfect indicative. Pilatum is accusative. Joseph is nominative.', href: '/lexicon/L13272' },
          { form: 'ut tolleret corpus Jesu', sound: 'oot tol-LEH-ret KOR-poos YEH-soo', gloss: 'that he might take away the body of Jesus', note: 'What was asked. corpus is accusative. Jesu is genitive.', href: '/lexicon/L10539' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut tolleret corpus Jesu do after rogavit?', answer: 'It is what he asked: that he might take away the body of Jesus. tolleret is imperfect subjunctive. corpus is accusative, and Jesu is genitive.' },
      { prompt: 'In Clementine John, does the verb before ut tell you whether ut is purpose or content?', answer: answer },
    ],
  }),
]

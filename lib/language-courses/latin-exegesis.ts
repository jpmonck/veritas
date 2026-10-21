import type { CourseLesson } from './types'

function read(chapter: number): string {
  return `/word/read?book=John&chapter=${chapter}&translation=VUL`
}

function theLightItDidNotGrasp(): CourseLesson {
  return {
    slug: 'exe-the-light-it-did-not-grasp',
    title: 'The light it did not grasp',
    aim: 'Hear eam as the light, a feminine singular, where an English it has no gender.',
    practices: ['eam points back to lux', 'The darkness would have been eas'],
    passage: { reference: 'John 1:5', href: read(1) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Which word eam takes',
        body: 'lux, light, is feminine singular. eam is the feminine singular pronoun: it, the light. tenebræ is feminine too, but it is plural, so the pronoun for the darkness would be eas, not eam. The noun itself would be tenebras. An English it does not show that choice. The Clementine wording does. comprehenderunt, they did not grasp, is plural with tenebræ.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. c before e in lucet is ch. æ in tenebræ is eh.',
        lines: [
          { form: 'et lux in tenebris lucet, et tenebræ eam non comprehenderunt.', sound: 'et looks in TEH-neh-brees LOO-chet, et TEH-neh-breh EH-ahm non kom-preh-HEN-deh-roont', gloss: 'and the light shines in the darkness, and the darkness did not grasp it.', note: 'eam is feminine singular.', href: '/lexicon/L10964' },
        ],
      },
      {
        title: 'The ending',
        body: 'eam cannot be the darkness. The darkness is plural. The singular feminine object is the light named at the start of the verse.',
        lines: [
          { form: 'lux', sound: 'looks', gloss: 'the light', note: 'Feminine singular. The word eam takes.', href: '/lexicon/L10964' },
          { form: 'eam', sound: 'EH-ahm', gloss: 'it', note: 'Feminine singular object.' },
          { form: 'eas', sound: 'EH-ahs', gloss: 'them', note: 'The plural pronoun. Not the form in this line. The noun would be tenebras.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does eam point back to, and why not to tenebræ?', answer: 'To lux, the light. lux is feminine singular, and so is eam. tenebræ is plural, and the pronoun for it would be eas. The noun form would be tenebras.' },
      { prompt: 'How do you say lucet?', answer: 'LOO-chet. c before e is ch.' },
    ],
  }
}

function hisOwnPlaceAndHisOwnPeople(): CourseLesson {
  return {
    slug: 'exe-his-own-place-and-people',
    title: 'His own place and his own people',
    aim: 'Hear propria and sui as two different words where English can say his own twice.',
    practices: ['propria is neuter plural', 'sui is masculine plural'],
    passage: { reference: 'John 1:11', href: read(1) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Two endings',
        body: 'In propria is neuter plural: into his own things, his own place. in takes that accusative for motion toward. sui is masculine plural: his own people, the subject of receperunt. An English his own can cover both. The Clementine line changes gender and number, and with them the meaning.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. Keep both halves.',
        lines: [
          { form: 'In propria venit, et sui eum non receperunt.', sound: 'in PROH-pree-ah VEH-neet, et SOO-ee EH-oom non reh-CHEH-peh-roont', gloss: 'He came to his own, and his own did not receive him.', note: 'propria is neuter. sui is masculine.', href: '/lexicon/L51034' },
        ],
      },
      {
        title: 'The two forms',
        body: 'propriis would be the in-form, the ablative, in his own. This line has propria, the toward-form. sui is not a place. It is the people who did not receive him.',
        lines: [
          { form: 'propria', sound: 'PROH-pree-ah', gloss: 'his own things', note: 'Neuter plural. Accusative after in.', href: '/lexicon/L51034' },
          { form: 'sui', sound: 'SOO-ee', gloss: 'his own people', note: 'Masculine plural. The subject.', href: '/lexicon/L11102' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between propria and sui?', answer: 'propria is neuter plural, his own place or things. sui is masculine plural, his own people.' },
      { prompt: 'Why is the form propria, and not propriis?', answer: 'in here takes the accusative, motion toward his own. propriis would be the ablative, in his own.' },
    ],
  }
}

function notFromBloods(): CourseLesson {
  return {
    slug: 'exe-not-from-bloods',
    title: 'Not from bloods',
    aim: 'Hear sanguinibus as a plural where an English gloss says blood.',
    practices: ['The ablative is plural', 'ex takes that ablative'],
    passage: { reference: 'John 1:13', href: read(1) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Bloods',
        body: 'ex takes the ablative. sanguinibus is ablative plural: from bloods, not from one blood. voluntate is ablative singular beside it, so the line can mark number when it wants to. An English of blood is singular. The Clementine wording is plural. nati sunt is the verb of the birth. The plural that matters here is sanguinibus.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. g before u in sanguinibus stays hard. The sound is the same g as in sanguis.',
        lines: [
          { form: 'qui non ex sanguinibus, neque ex voluntate carnis, neque ex voluntate viri, sed ex Deo nati sunt.', sound: 'kwee non eks sahn-GWEE-nee-boos, NEH-kweh eks voh-loon-TAH-teh KAR-nees, NEH-kweh eks voh-loon-TAH-teh VEE-ree, sed eks DEH-oh NAH-tee soont', gloss: 'who were born not of bloods, nor of the will of the flesh, nor of the will of a man, but of God.', note: 'sanguinibus is plural.', href: '/lexicon/L10791' },
        ],
      },
      {
        title: 'Singular beside plural',
        body: 'sanguine would be one blood, ablative singular. The line uses the plural ending -ibus.',
        lines: [
          { form: 'sanguinibus', sound: 'sahn-GWEE-nee-boos', gloss: 'from bloods', note: 'Ablative plural.', href: '/lexicon/L10791' },
          { form: 'voluntate', sound: 'voh-loon-TAH-teh', gloss: 'from the will', note: 'Ablative singular, beside the plural.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What number is sanguinibus?', answer: 'Plural. From bloods. The singular ablative would be sanguine.' },
      { prompt: 'How do you say sanguinibus?', answer: 'sahn-GWEE-nee-boos. The g stays hard before u, as in sanguis, SAHN-gwees.' },
    ],
  }
}

function priorToMe(): CourseLesson {
  return {
    slug: 'exe-prior-to-me',
    title: 'Prior to me',
    aim: 'Hear prior me as an ablative of comparison, and post me as an accusative.',
    practices: ['prior takes the ablative', 'post takes the accusative'],
    passage: { reference: 'John 1:15', href: read(1) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Before and after are not the same case',
        body: 'post me is after me: post takes the accusative, so me is accusative. prior me is prior to me: prior takes the ablative of comparison, so that me is ablative. Allen and Greenough record the ablative of comparison. An English before me and after me use the same shape. The Clementine line does not. venturus est is a separate phrase, about to come. The case contrast is the point.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause John speaks. Keep quia.',
        lines: [
          { form: 'Qui post me venturus est, ante me factus est: quia prior me erat.', sound: 'kwee post meh ven-TOO-roos est, AHN-teh meh FAHK-toos est: KWEE-ah PREE-or meh EH-rat', gloss: 'He who is to come after me was made before me, because he was prior to me.', note: 'post me is accusative. prior me is ablative.', href: '/lexicon/L12066' },
        ],
      },
      {
        title: 'The same English word, two cases',
        body: 'me looks the same in both phrases. The preposition and the adjective decide the case.',
        lines: [
          { form: 'post me', sound: 'post meh', gloss: 'after me', note: 'Accusative. post takes it.' },
          { form: 'prior me', sound: 'PREE-or meh', gloss: 'prior to me', note: 'Ablative of comparison.', href: '/lexicon/L12066' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is me after prior, and what case is me after post?', answer: 'After prior, ablative, a comparison. After post, accusative.' },
      { prompt: 'Why can the two phrases look the same in English and not in this line?', answer: 'English uses me in both. Latin marks the comparison with the ablative after prior, and the after-phrase with the accusative after post.' },
    ],
  }
}

function heHasStoodAmongYou(): CourseLesson {
  return {
    slug: 'exe-he-has-stood-among-you',
    title: 'He has stood among you',
    aim: 'Hear stetit as a perfect, where an English stands is present.',
    practices: ['stetit is perfect', 'stat would be the present'],
    passage: { reference: 'John 1:26', href: read(1) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'A stand already taken',
        body: 'stetit is the perfect of sto: he has stood, he took his stand. The present would be stat, he stands. nescitis is present: you do not know him. The line pairs a completed stand with a present not-knowing. An English there stands flattens stetit into the present. Keep autem.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence from medius. sc before i in nescitis is sh.',
        lines: [
          { form: 'medius autem vestrum stetit, quem vos nescitis.', sound: 'MEH-dee-oos OW-tem VEHS-troom STEH-teet, kwem vohs neh-SHEE-tees', gloss: 'but one in the midst of you has stood, whom you do not know.', note: 'stetit is perfect. nescitis is present.', href: '/lexicon/L10703' },
        ],
      },
      {
        title: 'The other form',
        body: 'stat would say that he stands now, as a present picture. This line uses the perfect.',
        lines: [
          { form: 'stetit', sound: 'STEH-teet', gloss: 'he has stood', note: 'Perfect.', href: '/lexicon/L10703' },
          { form: 'stat', sound: 'staht', gloss: 'he stands', note: 'Present. Not the form here.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is stetit?', answer: 'Perfect. He has stood. The present would be stat.' },
      { prompt: 'How do you say nescitis?', answer: 'neh-SHEE-tees. sc before i is sh.' },
    ],
  }
}

function whatToMeAndToYou(): CourseLesson {
  return {
    slug: 'exe-what-to-me-and-to-you',
    title: 'What to me and to you',
    aim: 'Hear mihi and tibi as datives, where an English what have I to do with you hides the case.',
    practices: ['Both pronouns are dative', 'Neither one is an accusative object'],
    passage: { reference: 'John 2:4', href: read(2) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'To me and to you',
        body: 'Quid mihi et tibi est is what is it to me and to you. mihi and tibi are dative. Allen and Greenough call this the dative of reference. An English what have I to do with you turns the question into a verb of doing and hides the two datives. mulier is the address, vocative. The hour clause is a second sentence. The point is the dative pair.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the reply. The h in mihi and hora is only a light breath.',
        lines: [
          { form: 'Quid mihi et tibi est, mulier? nondum venit hora mea.', sound: 'kwid MEE-hee et TEE-bee est, MOO-lee-er? NON-doom VEH-neet HOH-rah MEH-ah', gloss: 'What is it to me and to you, woman? My hour has not yet come.', note: 'mihi and tibi are dative.' },
        ],
      },
      {
        title: 'Not objects of a verb of doing',
        body: 'me and te would be the object forms. This question does not use them. The persons stand in the to-form.',
        lines: [
          { form: 'mihi', sound: 'MEE-hee', gloss: 'to me', note: 'Dative.' },
          { form: 'tibi', sound: 'TEE-bee', gloss: 'to you', note: 'Dative.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are mihi and tibi?', answer: 'Dative. To me and to you. They are not accusative objects.' },
      { prompt: 'What English question hides that case?', answer: 'What have I to do with you. The Clementine line is a dative question, what is it to me and to you.' },
    ],
  }
}

function heWasNotEntrustingHimself(): CourseLesson {
  return {
    slug: 'exe-he-was-not-entrusting-himself',
    title: 'He was not entrusting himself',
    aim: 'Hear credebat with an accusative and a dative as entrust, not as believe them.',
    practices: ['semetipsum is the thing entrusted', 'eis is the dative of the persons'],
    passage: { reference: 'John 2:24', href: read(2) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Entrust, not believe',
        body: 'credebat is imperfect: he was not entrusting. semetipsum is accusative, himself, the thing given over. eis is dative, to them. Lewis and Short record credo with the accusative and the dative in this sense, to entrust. An English believe would take the persons as the people believed. This line does not say that. Keep autem.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause through eis.',
        lines: [
          { form: 'Ipse autem Jesus non credebat semetipsum eis', sound: 'EEP-seh OW-tem YEH-soos non kreh-DEH-baht seh-meh-TEEP-soom EH-ees', gloss: 'But Jesus himself was not entrusting himself to them', note: 'semetipsum is accusative. eis is dative.', href: '/lexicon/L24260' },
        ],
      },
      {
        title: 'The two cases',
        body: 'If the persons were simply believed, the dative alone could carry that. Here an accusative stands in the line as well, and it is himself.',
        lines: [
          { form: 'semetipsum', sound: 'seh-meh-TEEP-soom', gloss: 'himself', note: 'Accusative. What was not entrusted.' },
          { form: 'eis', sound: 'EH-ees', gloss: 'to them', note: 'Dative. The persons.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does credebat semetipsum eis mean here?', answer: 'He was not entrusting himself to them. The accusative is himself. The dative is the persons.' },
      { prompt: 'What tense is credebat?', answer: 'Imperfect. He was not entrusting himself. An ongoing refusal, not a single perfect.' },
    ],
  }
}

function oneWordForBreathAndSpirit(): CourseLesson {
  return {
    slug: 'exe-one-word-for-breath-and-spirit',
    title: 'One word for breath and spirit',
    aim: 'Hear Spiritus and spiritu as the same noun, where an English gloss often splits wind and Spirit.',
    practices: ['The line does not change the word', 'spiritus covers breath, wind, and spirit'],
    passage: { reference: 'John 3:8', href: read(3) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'The same noun',
        body: 'Spiritus is the one who blows where he wills. spiritu is the source of the birth at the end of the verse. Lewis and Short give spiritus as breath, wind, and spirit, and this lexicon records the same range. An English gloss often uses wind for the first and Spirit for the last. The Clementine line does not switch nouns. This is the Latin wording, a bridge, not a claim about a Greek sentence.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. sc before i in nescis is sh. The c in vocem is ch.',
        lines: [
          { form: 'Spiritus ubi vult spirat, et vocem ejus audis, sed nescis unde veniat, aut quo vadat: sic est omnis qui natus est ex spiritu.', sound: 'SPEE-ree-toos OO-bee voolt SPEE-raht, et VOH-chem EH-yoos OW-dees, sed NEH-shees OON-deh VEH-nee-aht, owt kwoh VAH-daht: seek est OM-nees kwee NAH-toos est eks SPEE-ree-too', gloss: 'The Spirit blows where he wills, and you hear his voice, but you do not know where he comes from or where he goes: so is everyone who has been born of the Spirit.', note: 'Spiritus and spiritu are one noun.', href: '/lexicon/L0015' },
        ],
      },
      {
        title: 'The two forms of one word',
        body: 'Spiritus is the subject form. spiritu is the from-form after ex. The noun did not change.',
        lines: [
          { form: 'Spiritus', sound: 'SPEE-ree-toos', gloss: 'Spirit, breath, wind', note: 'Nominative. The one who blows.', href: '/lexicon/L0015' },
          { form: 'ex spiritu', sound: 'eks SPEE-ree-too', gloss: 'of the Spirit', note: 'Ablative. The same noun.', href: '/lexicon/L0015' },
        ],
      },
    ],
    checks: [
      { prompt: 'Does the Clementine line use one noun or two for the one who blows and the source of the birth?', answer: 'One noun. Spiritus at the start, spiritu after ex. An English wind and Spirit splits what this line keeps together.' },
      { prompt: 'How do you say nescis?', answer: 'NEH-shees. sc before i is sh.' },
    ],
  }
}

function alreadyJudged(): CourseLesson {
  return {
    slug: 'exe-already-judged',
    title: 'Already judged',
    aim: 'Hear judicatur as present and judicatus est as perfect.',
    practices: ['The believer is not being judged', 'The one who does not believe has already been judged'],
    passage: { reference: 'John 3:18', href: read(3) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Present, then perfect',
        body: 'non judicatur is present passive: he is not being judged. jam judicatus est is perfect passive: he has already been judged. An English is condemned can make both a present state. The Clementine line keeps a present for the one who believes and a completed judgment, with jam, for the one who does not. Keep autem.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse through est. c before a in judicatur stays k.',
        lines: [
          { form: 'Qui credit in eum, non judicatur; qui autem non credit, jam judicatus est', sound: 'kwee KREH-deet in EH-oom, non yoo-dee-KAH-toor; kwee OW-tem non KREH-deet, yahm yoo-dee-KAH-toos est', gloss: 'Whoever believes in him is not judged; but whoever does not believe has already been judged', note: 'judicatur is present. judicatus est is perfect.', href: '/lexicon/L25358' },
        ],
      },
      {
        title: 'The two forms',
        body: 'The participle judicatus with est finishes the judgment. The present judicatur does not.',
        lines: [
          { form: 'judicatur', sound: 'yoo-dee-KAH-toor', gloss: 'is judged', note: 'Present passive.' },
          { form: 'judicatus est', sound: 'yoo-dee-KAH-toos est', gloss: 'has been judged', note: 'Perfect passive. With jam, already.', href: '/lexicon/L25358' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference in tense between non judicatur and judicatus est?', answer: 'judicatur is present: he is not being judged. judicatus est is perfect: he has already been judged.' },
      { prompt: 'What does jam add?', answer: 'Already. The perfect judgment stands already.' },
    ],
  }
}

function himToIncrease(): CourseLesson {
  return {
    slug: 'exe-him-to-increase',
    title: 'Him to increase, me to decrease',
    aim: 'Hear illum and me as accusatives with oportet, where English he and I look like subjects.',
    practices: ['oportet takes the accusative and infinitive', 'illum and me are not nominative'],
    passage: { reference: 'John 3:30', href: read(3) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'It is necessary for him',
        body: 'oportet means it is necessary. illum and me are the accusative subjects of the infinitives, not nominative subjects. illum crescere is for him to increase. me minui is for me to be lessened. An English he must increase, but I must decrease makes both of them subjects. The Clementine wording makes them accusatives. Keep autem. Bennett notes this accusative with the infinitive after oportet.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. sc before e in crescere is sh.',
        lines: [
          { form: 'Illum oportet crescere, me autem minui.', sound: 'EEL-loom oh-POR-tet KREH-sheh-reh, meh OW-tem MEE-noo-ee', gloss: 'He must increase, but I must decrease.', note: 'illum and me are accusative.', href: '/lexicon/L10741' },
        ],
      },
      {
        title: 'Not the subject form',
        body: 'ille would be he, the subject form. ego would be I. This line uses illum and me.',
        lines: [
          { form: 'illum', sound: 'EEL-loom', gloss: 'him', note: 'Accusative with oportet.' },
          { form: 'me', sound: 'meh', gloss: 'me', note: 'Accusative with oportet.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are illum and me?', answer: 'Accusative. They are the subjects of the infinitives crescere and minui. They are not nominative subjects.' },
      { prompt: 'How do you say crescere?', answer: 'KREH-sheh-reh. sc before e is sh.' },
    ],
  }
}

function drinksAndHasDrunk(): CourseLesson {
  return {
    slug: 'exe-drinks-and-has-drunk',
    title: 'The one who drinks, and the one who has drunk',
    aim: 'Hear bibit as present and biberit as future perfect, where English drinks can cover both.',
    practices: ['bibit is the ongoing drink', 'biberit is the drink once complete'],
    passage: { reference: 'John 4:13', href: read(4) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Two ways of drinking',
        body: 'qui bibit is the one who drinks, present: he will thirst again, sitiet. qui biberit is the one who shall have drunk, future perfect: he will not thirst. An English whoever drinks flattens the two verbs into one. sitiet is future in both promises, and the stressed i keeps t. Keep autem. æ in æternum is eh.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. The colon at the end is the Clementine punctuation, because the next verse continues the saying.',
        lines: [
          { form: 'Omnis qui bibit ex aqua hac, sitiet iterum; qui autem biberit ex aqua quam ego dabo ei, non sitiet in æternum:', sound: 'OM-nees kwee BEE-beet eks AH-kwah hahk, see-TEE-et EE-teh-room; kwee OW-tem BEE-be-reet eks AH-kwah kwahm EH-goh DAH-boh EH-ee, non see-TEE-et in eh-TER-noom', gloss: 'Everyone who drinks of this water will thirst again; but whoever shall have drunk of the water that I will give him will not thirst forever.', note: 'bibit is present. biberit is future perfect.', href: '/lexicon/L27940' },
        ],
      },
      {
        title: 'The two forms',
        body: 'The promises are both future. The drinking is not the same tense in the two qui clauses.',
        lines: [
          { form: 'bibit', sound: 'BEE-beet', gloss: 'drinks', note: 'Present.' },
          { form: 'biberit', sound: 'BEE-be-reet', gloss: 'shall have drunk', note: 'Future perfect. The penult is short, so the stress is on the first syllable.' },
          { form: 'sitiet', sound: 'see-TEE-et', gloss: 'will thirst', note: 'Future. The stressed i keeps t.', href: '/lexicon/L33639' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between bibit and biberit?', answer: 'bibit is present, the one who drinks. biberit is future perfect, the one who shall have drunk. English drinks can hide that.' },
      { prompt: 'How do you say sitiet, and why does the t stay t?', answer: 'see-TEE-et. The i is stressed, so ti does not become ts.' },
    ],
  }
}

function yourSonLives(): CourseLesson {
  return {
    slug: 'exe-your-son-lives',
    title: 'Your son lives',
    aim: 'Hear vivit as present, where a future English line would need vivet.',
    practices: ['vivit is present', 'vivet would be the future'],
    passage: { reference: 'John 4:50', href: read(4) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Lives, not will live',
        body: 'vivit is present: your son lives. The future would be vivet, he will live. The two forms are not the same. A gloss that says will live has moved the tense. The Clementine clause says the life as a present fact. Vade is the command, go.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause Jesus speaks.',
        lines: [
          { form: 'Vade, filius tuus vivit.', sound: 'VAH-deh, FEE-lee-oos TOO-oos VEE-veet', gloss: 'Go, your son lives.', note: 'vivit is present.', href: '/lexicon/L10625' },
        ],
      },
      {
        title: 'The other tense',
        body: 'vivet would look ahead. This word does not.',
        lines: [
          { form: 'vivit', sound: 'VEE-veet', gloss: 'lives', note: 'Present.', href: '/lexicon/L10625' },
          { form: 'vivet', sound: 'VEE-vet', gloss: 'will live', note: 'Future. Not the form in this clause.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is vivit in filius tuus vivit?', answer: 'Present. Your son lives. The future would be vivet.' },
      { prompt: 'What is the command before it?', answer: 'Vade. Go.' },
    ],
  }
}

function equalToGod(): CourseLesson {
  return {
    slug: 'exe-equal-to-god',
    title: 'Equal to God',
    aim: 'Hear æqualem agree with se, and Deo as the dative.',
    practices: ['æqualem is accusative with se', 'Deo is dative, equal to God'],
    passage: { reference: 'John 5:18', href: read(5) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Making himself equal',
        body: 'æqualem agrees with se, himself, in the accusative: making himself equal. Deo is dative: to God. æqualis takes that dative. An English equal with God can hide which word is the object of faciens and which word is the person he is equal to. æ is eh. The c in faciens is ch.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause from sed. The participle is the charge.',
        lines: [
          { form: 'sed et patrem suum dicebat Deum, æqualem se faciens Deo.', sound: 'sed et PAH-trem SOO-oom dee-CHEH-baht DEH-oom, EH-kwah-lem seh FAH-chee-ens DEH-oh', gloss: 'but he even called God his own Father, making himself equal to God.', note: 'æqualem agrees with se. Deo is dative.', href: '/lexicon/L23538' },
        ],
      },
      {
        title: 'The two endings',
        body: 'æqualis would be a subject form. æquali would be the to-form of the adjective itself. This line puts the adjective in the accusative with se, and puts God in the dative.',
        lines: [
          { form: 'æqualem se', sound: 'EH-kwah-lem seh', gloss: 'himself equal', note: 'Accusative. The adjective agrees with se.', href: '/lexicon/L23538' },
          { form: 'Deo', sound: 'DEH-oh', gloss: 'to God', note: 'Dative.', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does æqualem agree with, and what case is Deo?', answer: 'æqualem agrees with se, accusative. Deo is dative: equal to God.' },
      { prompt: 'How do you say æqualem and faciens?', answer: 'EH-kwah-lem. æ is eh. FAH-chee-ens. c before i is ch.' },
    ],
  }
}

function youSearchOrSearch(): CourseLesson {
  return {
    slug: 'exe-you-search-or-search',
    title: 'You search, or search',
    aim: 'Hear scrutamini as a form that is both you search and search.',
    practices: ['The ending does not force a command', 'An English gloss has to choose'],
    passage: { reference: 'John 5:39', href: read(5) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'One ending, two readings',
        body: 'scrutamini is the present form of the deponent scrutor for you, plural. That same ending is also the plural command, search. The line does not add a second word that would force one or the other. An English gloss has to choose you search the Scriptures or search the Scriptures. The Clementine form holds both. sc before u stays sk. It is not the sh of sc before e or i.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the opening. æ in æternam is eh.',
        lines: [
          { form: 'Scrutamini Scripturas, quia vos putatis in ipsis vitam æternam habere', sound: 'skroo-TAH-mee-nee skreep-TOO-rahs, KWEE-ah vohs poo-TAH-tees in EEP-sees VEE-tahm eh-TER-nahm hah-BEH-reh', gloss: 'You search the Scriptures, because you think that in them you have eternal life', note: 'The same form can be the command: Search the Scriptures.', href: '/lexicon/L52867' },
        ],
      },
      {
        title: 'What the ending does not settle',
        body: 'A different ending would decide. scrutamur would be we search. scrutare would be the singular command. scrutamini leaves the plural you and the plural command in one form.',
        lines: [
          { form: 'Scrutamini', sound: 'skroo-TAH-mee-nee', gloss: 'you search, or search', note: 'Present, second person plural. Indicative or imperative.', href: '/lexicon/L52867' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why can Scrutamini be read as a statement or as a command?', answer: 'The ending -mini is both the present you, plural, and the plural imperative of this deponent. The line does not add a word that forces one reading.' },
      { prompt: 'How do you say Scrutamini?', answer: 'skroo-TAH-mee-nee. sc before u is sk, not sh.' },
    ],
  }
}

function everythingAndHim(): CourseLesson {
  return {
    slug: 'exe-everything-and-him',
    title: 'Everything, and him',
    aim: 'Hear Omne as neuter and eum as masculine, where English everyone can flatten both.',
    practices: ['Omne is the thing given', 'eum is the person who comes'],
    passage: { reference: 'John 6:37', href: read(6) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'A thing, then a person',
        body: 'Omne is neuter singular: everything that the Father gives me. eum is masculine accusative: him, the one who comes. An English everyone the Father gives me turns the neuter into people. The Clementine line uses the neuter for the gift and the masculine for the person. veniet is future, and the stressed i keeps t. venit, of the one who comes, is present.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence. c before i in ejiciam is ch. The colon is in the Clementine line.',
        lines: [
          { form: 'Omne quod dat mihi Pater, ad me veniet: et eum qui venit ad me, non ejiciam foras:', sound: 'OM-neh kwod daht MEE-hee PAH-ter, ahd meh veh-NEE-et: et EH-oom kwee VEH-neet ahd meh, non eh-YEE-chee-ahm FOH-rahs', gloss: 'Everything that the Father gives me will come to me, and him who comes to me I will not cast out.', note: 'Omne is neuter. eum is masculine.', href: '/lexicon/L10082' },
        ],
      },
      {
        title: 'The two genders',
        body: 'omnis would be a masculine or feminine subject form. Omne is the neuter. eum is not a thing. It is him.',
        lines: [
          { form: 'Omne', sound: 'OM-neh', gloss: 'everything', note: 'Neuter singular.', href: '/lexicon/L10082' },
          { form: 'eum', sound: 'EH-oom', gloss: 'him', note: 'Masculine accusative.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What gender is Omne, and what gender is eum?', answer: 'Omne is neuter, everything that is given. eum is masculine, the person who comes.' },
      { prompt: 'How do you say veniet, and why does the t stay t?', answer: 'veh-NEE-et. The i is stressed, so it does not become ts.' },
    ],
  }
}

function trulyIsFood(): CourseLesson {
  return {
    slug: 'exe-truly-is-food',
    title: 'Truly is food',
    aim: 'Hear vere as an adverb, where English true food uses an adjective.',
    practices: ['vere modifies est', 'verus would agree with the noun'],
    passage: { reference: 'John 6:56 (English 6:55)', href: read(6) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Truly, not true',
        body: 'vere is the adverb: truly. It modifies est. verus cibus would be the adjective, true food, agreeing with cibus. The line does not say that. It says the flesh truly is food, and the blood truly is drink. Keep enim. c before i in cibus is ch. sanguis keeps a hard g.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say both halves. The adverb is in each.',
        lines: [
          { form: 'Caro enim mea vere est cibus: et sanguis meus, vere est potus;', sound: 'KAH-roh EH-neem MEH-ah VEH-reh est CHEE-boos: et SAHN-gwees MEH-oos, VEH-reh est POH-toos', gloss: 'For my flesh truly is food, and my blood truly is drink.', note: 'vere is an adverb.', href: '/lexicon/L10835' },
        ],
      },
      {
        title: 'The adjective that is not here',
        body: 'verus would take the gender of cibus and of potus. vere does not agree. It tells how est is meant.',
        lines: [
          { form: 'vere', sound: 'VEH-reh', gloss: 'truly', note: 'Adverb with est.', href: '/lexicon/L10835' },
          { form: 'verus', sound: 'VEH-roos', gloss: 'true', note: 'Adjective. Not the form in this line.', href: '/lexicon/L14605' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is vere an adjective agreeing with cibus?', answer: 'No. vere is an adverb, truly, with est. The adjective would be verus.' },
      { prompt: 'How do you say cibus and sanguis?', answer: 'CHEE-boos. c before i is ch. SAHN-gwees. The g stays hard before u.' },
    ],
  }
}

function mineAndHis(): CourseLesson {
  return {
    slug: 'exe-mine-and-his',
    title: 'Mine, and his who sent me',
    aim: 'Hear mea agree with doctrina, and ejus as a genitive that does not agree.',
    practices: ['mea is nominative feminine with doctrina', 'ejus is the of-form of the sender'],
    passage: { reference: 'John 7:16', href: read(7) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Not a matched pair',
        body: 'Mea doctrina is my teaching: mea agrees with doctrina, nominative feminine. The second mea does the same: it is not mine. ejus is genitive: of him who sent me. It does not agree with doctrina. An English mine and his look like the same kind of word. The Clementine line uses an agreeing form for mine and the of-form for the one who sent him.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence. c before t in doctrina stays k.',
        lines: [
          { form: 'Mea doctrina non est mea, sed ejus qui misit me.', sound: 'MEH-ah dok-TREE-nah non est MEH-ah, sed EH-yoos kwee MEE-seet meh', gloss: 'My teaching is not mine, but his who sent me.', note: 'mea agrees. ejus is genitive.', href: '/lexicon/L11188' },
        ],
      },
      {
        title: 'Agreement, then a genitive',
        body: 'sua would be an agreeing his, feminine with doctrina. This line uses ejus, and then the qui clause tells whose.',
        lines: [
          { form: 'mea', sound: 'MEH-ah', gloss: 'my, mine', note: 'Nominative feminine, with doctrina.', href: '/lexicon/L10114' },
          { form: 'ejus', sound: 'EH-yoos', gloss: 'of him', note: 'Genitive. It does not agree with doctrina.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does mea agree with, and what case is ejus?', answer: 'mea agrees with doctrina, nominative feminine. ejus is genitive, of the one who sent him. It does not agree.' },
      { prompt: 'How do you say doctrina?', answer: 'dok-TREE-nah. The i is long, so the stress is there. c before t stays k.' },
    ],
  }
}

function letHimThrow(): CourseLesson {
  return {
    slug: 'exe-let-him-throw',
    title: 'Let him throw the stone',
    aim: 'Hear mittat as a singular command, not a plural order to the crowd.',
    practices: ['mittat is third person singular', 'mittite would be the plural command'],
    passage: { reference: 'John 8:7', href: read(8) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'One person, not the group',
        body: 'mittat is present subjunctive, third person singular: let him throw. The subject is the one who is without sin, qui sine peccato est. primus is nominative with that one person: as the first. An English cast the first stone can sound like an order to everyone there. The Clementine verb is singular. mittite would be the plural command. mittit would be a statement, he throws.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence. illam is feminine, the woman.',
        lines: [
          { form: 'Qui sine peccato est vestrum, primus in illam lapidem mittat.', sound: 'kwee SEE-neh pehk-KAH-toh est VEHS-troom, PREE-moos in EEL-lahm LAH-pee-dem MEET-taht', gloss: 'Let him who is without sin among you throw the stone at her first.', note: 'mittat is singular.', href: '/lexicon/L0023' },
        ],
      },
      {
        title: 'The forms that would say something else',
        body: 'The crowd is plural. The verb that throws the stone is not.',
        lines: [
          { form: 'mittat', sound: 'MEET-taht', gloss: 'let him throw', note: 'Jussive subjunctive. Singular.' },
          { form: 'mittite', sound: 'MEET-tee-teh', gloss: 'throw', note: 'Plural command. Not the form here.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Who is told to throw the stone, one person or the crowd?', answer: 'One person. mittat is third person singular: let him throw. The subject is the one without sin.' },
      { prompt: 'What form would be a command to all of them?', answer: 'mittite. That plural imperative is not the word in this line.' },
    ],
  }
}

function iWillNotCondemn(): CourseLesson {
  return {
    slug: 'exe-i-will-not-condemn',
    title: 'I will not condemn you',
    aim: 'Hear condemnabo as future, where an English I do not condemn is present.',
    practices: ['condemnabo looks ahead', 'condemno would be the present'],
    passage: { reference: 'John 8:11', href: read(8) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Will not',
        body: 'condemnabo is future: I will not condemn you. The present would be condemno, I do not condemn. A present English line moves the tense. noli peccare is a separate command to her, singular: do not sin. Keep autem. The future is the point.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the reply from Dixit autem. c before o in condemnabo stays k.',
        lines: [
          { form: 'Dixit autem Jesus: Nec ego te condemnabo: vade, et jam amplius noli peccare.', sound: 'DEEK-seet OW-tem YEH-soos: nek EH-goh teh kohn-dem-NAH-boh: VAH-deh, et yahm AHM-plee-oos NOH-lee pehk-KAH-reh', gloss: 'And Jesus said: Neither will I condemn you. Go, and sin no more.', note: 'condemnabo is future.', href: '/lexicon/L38686' },
        ],
      },
      {
        title: 'Present would be another word',
        body: 'The future ending -bo is on the verb. A present statement would drop it.',
        lines: [
          { form: 'condemnabo', sound: 'kohn-dem-NAH-boh', gloss: 'I will condemn', note: 'Future.', href: '/lexicon/L38686' },
          { form: 'condemno', sound: 'kohn-DEM-noh', gloss: 'I condemn', note: 'Present. Not the form here.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is condemnabo?', answer: 'Future. I will not condemn you. The present would be condemno.' },
      { prompt: 'What does noli peccare tell her?', answer: 'Do not sin. noli with the infinitive is the singular prohibition.' },
    ],
  }
}

function thatTheyBecomeBlind(): CourseLesson {
  return {
    slug: 'exe-that-they-become-blind',
    title: 'That they become blind',
    aim: 'Hear cæci as a predicate nominative with fiant, not as a thing they receive.',
    practices: ['cæci agrees with the subject of fiant', 'The blind are the people, not an object'],
    passage: { reference: 'John 9:39', href: read(9) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'They become blind ones',
        body: 'fiant means they may become. cæci is nominative plural masculine, the predicate: blind. It agrees with the people who see, qui vident. It is not an accusative object, a blindness they are given. An English become blind can sound like a loose adjective. The Clementine form is the subject case, with the verb become. c before æ is ch, and æ is eh.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence. veni is the perfect, I came. The new point is cæci.',
        lines: [
          { form: 'In judicium ego in hunc mundum veni: ut qui non vident videant, et qui vident cæci fiant.', sound: 'in yoo-DEE-chee-oom EH-goh in hoonk MOON-doom VEH-nee: oot kwee non VEE-dent VEE-deh-ahnt, et kwee VEE-dent CHEH-chee FEE-ahnt', gloss: 'For judgment I came into this world, that those who do not see may see, and those who see may become blind.', note: 'cæci is nominative with fiant.', href: '/lexicon/L12327' },
        ],
      },
      {
        title: 'The case of the predicate',
        body: 'cæcos would be the object form, blind people as an object. cæci stands in the subject form because it tells what they become.',
        lines: [
          { form: 'cæci', sound: 'CHEH-chee', gloss: 'blind', note: 'Nominative plural. Predicate of fiant.', href: '/lexicon/L12327' },
          { form: 'fiant', sound: 'FEE-ahnt', gloss: 'they may become', note: 'The verb that takes the predicate.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is cæci, and what does it agree with?', answer: 'Nominative plural. It is the predicate of fiant, agreeing with those who see. They become blind ones.' },
      { prompt: 'How do you say cæci?', answer: 'CHEH-chee. c before æ is ch, and æ is eh.' },
    ],
  }
}

function heLeadsThemOut(): CourseLesson {
  return {
    slug: 'exe-he-leads-them-out',
    title: 'He leads the sheep out',
    aim: 'Hear eas as feminine, the sheep, where English them has no gender.',
    practices: ['oves is feminine', 'eas agrees with the sheep'],
    passage: { reference: 'John 10:3', href: read(10) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Them, the sheep',
        body: 'oves, sheep, is feminine. proprias ovas is feminine accusative: his own sheep. eas is the feminine plural object: them, those sheep. eos would be a masculine them. An English them does not show the gender. educit is present, he leads them out. c before i is ch.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause from proprias. The sheep have already been named as oves.',
        lines: [
          { form: 'et proprias ovas vocat nominatim, et educit eas.', sound: 'et PROH-pree-ahs OH-vahs VOH-kaht noh-mee-NAH-teem, et eh-DOO-cheet EH-ahs', gloss: 'and he calls his own sheep by name, and leads them out.', note: 'eas is feminine, with the sheep.', href: '/lexicon/L21699' },
        ],
      },
      {
        title: 'Feminine, not masculine',
        body: 'The calling and the leading take the same gender as oves.',
        lines: [
          { form: 'proprias ovas', sound: 'PROH-pree-ahs OH-vahs', gloss: 'his own sheep', note: 'Feminine accusative.', href: '/lexicon/L14193' },
          { form: 'eas', sound: 'EH-ahs', gloss: 'them', note: 'Feminine. Not eos.' },
          { form: 'educit', sound: 'eh-DOO-cheet', gloss: 'he leads out', note: 'Present. c before i is ch.', href: '/lexicon/L21699' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is the object eas, and not eos?', answer: 'The sheep are feminine. eas is the feminine them. eos would be masculine.' },
      { prompt: 'How do you say educit?', answer: 'eh-DOO-cheet. c before i is ch.' },
    ],
  }
}

function moreAbundantly(): CourseLesson {
  return {
    slug: 'exe-more-abundantly',
    title: 'More abundantly',
    aim: 'Hear abundantius as a comparative, where English abundantly drops the comparison.',
    practices: ['abundantius is more abundantly', 'abundanter would be the plain adverb'],
    passage: { reference: 'John 10:10', href: read(10) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'More',
        body: 'The second habeant repeats the first and raises it. abundantius is the comparative adverb: more abundantly. abundanter would be the plain adverb, abundantly, with no comparison. An English to the full, or abundantly, can drop the more. The i in -tius is unstressed and before a vowel, so it is ts. Lewis and Short list abundantius as the comparative.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the purpose. Both verbs are the same. The adverb is the new piece.',
        lines: [
          { form: 'Ego veni ut vitam habeant, et abundantius habeant.', sound: 'EH-goh VEH-nee oot VEE-tahm HAH-beh-ahnt, et ah-boon-DAHN-tsee-oos HAH-beh-ahnt', gloss: 'I came that they may have life, and have it more abundantly.', note: 'abundantius is comparative.', href: '/lexicon/L13736' },
        ],
      },
      {
        title: 'The plain adverb',
        body: 'The line does not stop at having life. The second clause compares that having with a greater fullness.',
        lines: [
          { form: 'abundantius', sound: 'ah-boon-DAHN-tsee-oos', gloss: 'more abundantly', note: 'Comparative. Unstressed ti before a vowel is ts.', href: '/lexicon/L13736' },
          { form: 'abundanter', sound: 'ah-boon-DAHN-ter', gloss: 'abundantly', note: 'The positive adverb. Not the form here.', href: '/lexicon/L19343' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does abundantius add that abundanter does not?', answer: 'The comparison. More abundantly, not merely abundantly.' },
      { prompt: 'Why is the sound ts in abundantius?', answer: 'ti comes before a vowel, and that i is unstressed, and it does not follow s, t, or x. ah-boon-DAHN-tsee-oos.' },
    ],
  }
}

function powerOfLayingItDown(): CourseLesson {
  return {
    slug: 'exe-power-of-laying-it-down',
    title: 'Power of laying it down',
    aim: 'Hear ponendi and sumendi as genitive gerunds, where English to lay it down uses an infinitive.',
    practices: ['The gerund is the of-form', 'potestatem is the noun they depend on'],
    passage: { reference: 'John 10:18', href: read(10) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Of laying down',
        body: 'potestatem habeo is I have power. ponendi and sumendi are genitive gerunds: of laying it down, and of taking it again. They are not finite verbs, and they are not the infinitives ponere and sumere. An English authority to lay it down turns the of-form into to. Allen and Greenough treat the genitive gerund as the form that depends on a noun. eam is feminine, the life, anima.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence through sumendi eam.',
        lines: [
          { form: 'et potestatem habeo ponendi eam, et potestatem habeo iterum sumendi eam.', sound: 'et poh-tehs-TAH-tem HAH-beh-oh poh-NEN-dee EH-ahm, et poh-tehs-TAH-tem HAH-beh-oh EE-teh-room soo-MEN-dee EH-ahm', gloss: 'and I have power to lay it down, and I have power to take it again.', note: 'ponendi and sumendi are genitive gerunds.', href: '/lexicon/L11742' },
        ],
      },
      {
        title: 'Of, not a finite verb',
        body: 'pono would be I lay down, a finite verb. ponendi names the act as the of-form after power.',
        lines: [
          { form: 'ponendi', sound: 'poh-NEN-dee', gloss: 'of laying down', note: 'Genitive gerund.', href: '/lexicon/L20512' },
          { form: 'sumendi', sound: 'soo-MEN-dee', gloss: 'of taking', note: 'Genitive gerund.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form are ponendi and sumendi?', answer: 'Genitive gerunds. Of laying down, and of taking. They depend on potestatem. They are not finite verbs.' },
      { prompt: 'What does an English to hide?', answer: 'The of-form. The Clementine line says power of laying it down, the genitive gerund.' },
    ],
  }
}

function youMakeYourselfGod(): CourseLesson {
  return {
    slug: 'exe-you-make-yourself-god',
    title: 'You make yourself God',
    aim: 'Hear Deum as accusative with teipsum, not as a nominative Deus.',
    practices: ['facis takes two accusatives', 'Deus would be a different sentence'],
    passage: { reference: 'John 10:33', href: read(10) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'God as the predicate accusative',
        body: 'facis teipsum Deum is you make yourself God. teipsum and Deum are both accusative. Deum tells what he makes himself. Deus, the nominative, would be a different clause, you are God. The Clementine charge uses the accusative. cum sis is in the same clause, although you are a man. The point is Deum.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the charge. c before i in facis is ch.',
        lines: [
          { form: 'quia tu homo cum sis, facis teipsum Deum.', sound: 'KWEE-ah too HOH-moh koom sees, FAH-chees teh-EEP-soom DEH-oom', gloss: 'because you, though you are a man, make yourself God.', note: 'Deum is accusative.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'The other case',
        body: 'The nominative would state what he is. This verb states what he makes himself.',
        lines: [
          { form: 'teipsum Deum', sound: 'teh-EEP-soom DEH-oom', gloss: 'yourself God', note: 'Both accusative.', href: '/lexicon/L0020' },
          { form: 'Deus', sound: 'DEH-oos', gloss: 'God', note: 'Nominative. Not the form in this charge.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is Deum, and what would Deus have been?', answer: 'Deum is accusative, the predicate of teipsum: you make yourself God. Deus would be nominative, a different sentence.' },
      { prompt: 'How do you say facis?', answer: 'FAH-chees. c before i is ch.' },
    ],
  }
}

function heWeptAndHeLoved(): CourseLesson {
  return {
    slug: 'exe-he-wept-and-he-loved',
    title: 'He wept, and he loved',
    aim: 'Hear lacrimatus est as a perfect and amabat as an imperfect, where English wept and loved look like the same past.',
    practices: ['The weeping is one completed act', 'The love the crowd names is ongoing'],
    passage: { reference: 'John 11:35–36', href: read(11) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'One act, and an ongoing love',
        body: 'lacrimatus est is perfect: Jesus wept, a completed act. amabat in the next verse is imperfect: he was loving him, he used to love him. An English wept and loved can look like one kind of past. The Clementine wording separates a single weeping from the love the crowd had been seeing. æ in Judæi is eh.',
      },
    ],
    steps: [
      {
        title: 'The two lines',
        body: 'Say verse 35, then the crowd in verse 36.',
        lines: [
          { form: 'Et lacrimatus est Jesus.', sound: 'et lah-kree-MAH-toos est YEH-soos', gloss: 'And Jesus wept.', note: 'Perfect.', href: '/lexicon/L46434' },
          { form: 'Dixerunt ergo Judæi: Ecce quomodo amabat eum.', sound: 'deek-SEH-roont ER-goh yoo-DEH-ee: EHT-cheh KWOH-moh-doh ah-MAH-baht EH-oom', gloss: 'So the Jews said: See how he loved him.', note: 'amabat is imperfect. æ is eh. cc before e is t-ch.' },
        ],
      },
      {
        title: 'Completed, then ongoing',
        body: 'The perfect puts a bound around the weeping. The imperfect does not put that bound around the love.',
        lines: [
          { form: 'lacrimatus est', sound: 'lah-kree-MAH-toos est', gloss: 'he wept', note: 'Perfect. One completed act.', href: '/lexicon/L46434' },
          { form: 'amabat', sound: 'ah-MAH-baht', gloss: 'he was loving', note: 'Imperfect. Ongoing.', href: '/lexicon/L21097' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is lacrimatus est, and what tense is amabat?', answer: 'lacrimatus est is perfect, a completed weeping. amabat is imperfect, an ongoing love.' },
      { prompt: 'How do you say Ecce?', answer: 'EHT-cheh. cc before e is t-ch.' },
    ],
  }
}

function boundAsToFeetAndHands(): CourseLesson {
  return {
    slug: 'exe-bound-as-to-feet-and-hands',
    title: 'Bound as to feet and hands',
    aim: 'Hear pedes and manus as accusatives of respect, not as the subject.',
    practices: ['The dead man is the subject', 'The limbs name the respect of the binding'],
    passage: { reference: 'John 11:44', href: read(11) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'He was bound, as to the limbs',
        body: 'qui fuerat mortuus is the subject, the one who had been dead. ligatus agrees with him: bound. pedes and manus are accusative: as to the feet and the hands. They are not a second subject. Allen and Greenough call this the accusative of specification. An English bound hand and foot does not show that the limbs are not the subject. institis is ablative, with strips. That is a different case.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause through institis. c before i in facies, if you continue, is ch. The point sits on pedes and manus.',
        lines: [
          { form: 'prodiit qui fuerat mortuus, ligatus pedes, et manus institis', sound: 'proh-DEE-eet kwee FOO-eh-raht MOR-too-oos, lee-GAH-toos PEH-dehs, et MAH-noos IN-stee-tees', gloss: 'the one who had been dead came out, bound as to the feet and the hands with strips', note: 'pedes and manus are accusative.', href: '/lexicon/L17683' },
        ],
      },
      {
        title: 'Subject, then respect',
        body: 'The feet and the hands do not take the verb. He does. The accusatives tell in what respect he was bound.',
        lines: [
          { form: 'ligatus', sound: 'lee-GAH-toos', gloss: 'bound', note: 'Nominative, with the man.', href: '/lexicon/L17683' },
          { form: 'pedes', sound: 'PEH-dehs', gloss: 'as to the feet', note: 'Accusative of respect.', href: '/lexicon/L12062' },
          { form: 'manus', sound: 'MAH-noos', gloss: 'as to the hands', note: 'Accusative of respect.', href: '/lexicon/L10113' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are pedes and manus, and are they the subject?', answer: 'Accusative of respect. They are not the subject. The subject is the one who had been dead, and ligatus agrees with him.' },
      { prompt: 'What case is institis?', answer: 'Ablative. With strips. It is the means, not the respect of the binding.' },
    ],
  }
}

function inPlaceOfThePeople(): CourseLesson {
  return {
    slug: 'exe-in-place-of-the-people',
    title: 'In place of the people',
    aim: 'Hear pro populo as pro with the ablative, where English for the people hides the case.',
    practices: ['pro takes the ablative', 'The people are not a dative'],
    passage: { reference: 'John 11:50', href: read(11) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'For, by way of pro',
        body: 'pro populo is on behalf of the people, in their place. pro takes the ablative, so populo is ablative. A dative populo without pro would be to the people, a different construction. An English for the people can be either. The Clementine line chooses pro. moriatur is present subjunctive in the ut clause. It is not the future morietur. g before e in gens is j.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause. The point is pro populo. Hear moriatur apart from the future morietur.',
        lines: [
          { form: 'quia expedit vobis ut unus moriatur homo pro populo, et non tota gens pereat.', sound: 'KWEE-ah EKS-peh-deet VOH-bees oot OO-noos moh-ree-AH-toor HOH-moh proh POH-poo-loh, et non TOH-tah jens PEH-reh-aht', gloss: 'that it is expedient for you that one man die for the people, and the whole nation not perish.', note: 'populo is ablative after pro.', href: '/lexicon/L10119' },
        ],
      },
      {
        title: 'The case after pro',
        body: 'The people are the ones in whose place the one man dies. The ablative with pro says that.',
        lines: [
          { form: 'pro populo', sound: 'proh POH-poo-loh', gloss: 'for the people', note: 'pro with the ablative.', href: '/lexicon/L10119' },
          { form: 'moriatur', sound: 'moh-ree-AH-toor', gloss: 'he die', note: 'Present subjunctive. Not morietur, moh-ree-EH-toor.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is populo, and why?', answer: 'Ablative. pro takes the ablative: in place of the people, on their behalf.' },
      { prompt: 'How do you say moriatur, and how is that different from morietur?', answer: 'moh-ree-AH-toor. The future morietur is moh-ree-EH-toor. This line has the subjunctive moriatur.' },
    ],
  }
}

function soldForThreeHundred(): CourseLesson {
  return {
    slug: 'exe-sold-for-three-hundred',
    title: 'Sold for three hundred denarii',
    aim: 'Hear trecentis denariis as an ablative of price, not as an accusative of the coins.',
    practices: ['The price stands in the ablative', 'veniit is the perfect was sold'],
    passage: { reference: 'John 12:5', href: read(12) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'The price is a case',
        body: 'veniit is the perfect of veneo: it was sold. The stressed i keeps t, so the sound is veh-NEE-eet, not a ts. trecentis denariis is ablative, the price: for three hundred denarii. The coins are not an accusative object. Allen and Greenough record the ablative of price. datum est egenis is a different case, dative, to the poor. c before e in trecentis is ch. g before e in egenis is j.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the question. Keep the price with the ablative.',
        lines: [
          { form: 'Quare hoc unguentum non veniit trecentis denariis, et datum est egenis?', sound: 'KWAH-reh hok oon-GWEN-toom non veh-NEE-eet treh-CHEN-tees deh-NAH-ree-ees, et DAH-toom est EH-jeh-nees', gloss: 'Why was this ointment not sold for three hundred denarii and given to the poor?', note: 'denariis is ablative of price.', href: '/lexicon/L55661' },
        ],
      },
      {
        title: 'Price, then recipients',
        body: 'The coins answer for how much. The poor answer to whom. The cases differ.',
        lines: [
          { form: 'trecentis denariis', sound: 'treh-CHEN-tees deh-NAH-ree-ees', gloss: 'for three hundred denarii', note: 'Ablative of price.', href: '/lexicon/L24377' },
          { form: 'egenis', sound: 'EH-jeh-nees', gloss: 'to the poor', note: 'Dative. g before e is j.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is trecentis denariis?', answer: 'Ablative of price. For three hundred denarii. The coins are not an accusative object.' },
      { prompt: 'How do you say veniit?', answer: 'veh-NEE-eet. The i is stressed, so the t stays t.' },
    ],
  }
}

function allThings(): CourseLesson {
  return {
    slug: 'exe-all-things',
    title: 'I will draw all things',
    aim: 'Hear omnia as neuter, all things, where English everyone would be the masculine omnes.',
    practices: ['omnia is neuter plural', 'omnes would be the people'],
    passage: { reference: 'John 12:32', href: read(12) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Things, not the masculine all',
        body: 'omnia is neuter plural: all things. omnes would be the masculine or the mixed group, all people. The Clementine line uses the neuter. An English everyone chooses the people this wording does not name. traham is future, I will draw. exaltatus fuero is future perfect, if I shall have been lifted up. The gender of omnia is the point.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence. x in exaltatus is ks.',
        lines: [
          { form: 'Et ego, si exaltatus fuero a terra, omnia traham ad meipsum.', sound: 'et EH-goh, see eks-ahl-TAH-toos FOO-eh-roh ah TER-rah, OM-nee-ah TRAH-ahm ahd meh-EEP-soom', gloss: 'And I, if I am lifted up from the earth, will draw all things to myself.', note: 'omnia is neuter plural.', href: '/lexicon/L10082' },
        ],
      },
      {
        title: 'The other word',
        body: 'The masculine would be visible in the ending. This ending is the neuter.',
        lines: [
          { form: 'omnia', sound: 'OM-nee-ah', gloss: 'all things', note: 'Neuter plural.', href: '/lexicon/L10082' },
          { form: 'omnes', sound: 'OM-nehs', gloss: 'all people', note: 'Masculine or common plural. Not the form here.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What gender and number is omnia?', answer: 'Neuter plural. All things. The masculine all people would be omnes.' },
      { prompt: 'What tense is traham?', answer: 'Future. I will draw.' },
    ],
  }
}

function unlessIHaveWashed(): CourseLesson {
  return {
    slug: 'exe-unless-i-have-washed',
    title: 'Unless I have washed you',
    aim: 'Hear lavero as future perfect, where English unless I wash you is present.',
    practices: ['lavero is shall have washed', 'lavabo would be the plain future'],
    passage: { reference: 'John 13:8', href: read(13) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'The washing complete',
        body: 'lavabis is future: you will not wash my feet. That is Peter. lavero is future perfect: unless I shall have washed you. The washing is complete before he has a part. lavabo would be the plain future, I will wash. An English unless I wash you uses a present. The Clementine condition uses the future perfect. æ in æternum is eh.',
      },
    ],
    steps: [
      {
        title: 'The two sentences',
        body: 'Say Peter, then Jesus. Both verbs of washing are in the verse. The lesson point is lavero.',
        lines: [
          { form: 'Non lavabis mihi pedes in æternum.', sound: 'non lah-VAH-bees MEE-hee PEH-dehs in eh-TER-noom', gloss: 'You will never wash my feet.', note: 'lavabis is future.' },
          { form: 'Si non lavero te, non habebis partem mecum.', sound: 'see non LAH-veh-roh teh, non hah-BEH-bees PAR-tem MEH-koom', gloss: 'If I shall not have washed you, you will not have a part with me.', note: 'lavero is future perfect.', href: '/lexicon/L46635' },
        ],
      },
      {
        title: 'Complete before the part',
        body: 'habebis is future, you will have. lavero puts the washing before that having, as a completed act.',
        lines: [
          { form: 'lavero', sound: 'LAH-veh-roh', gloss: 'I shall have washed', note: 'Future perfect.', href: '/lexicon/L46635' },
          { form: 'lavabo', sound: 'lah-VAH-boh', gloss: 'I will wash', note: 'Future. Not the form in the condition.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is lavero?', answer: 'Future perfect. Unless I shall have washed you. The plain future would be lavabo.' },
      { prompt: 'What tense is Peter’s lavabis?', answer: 'Future. You will not wash my feet.' },
    ],
  }
}

function youBelieveAndBelieve(): CourseLesson {
  return {
    slug: 'exe-you-believe-and-believe',
    title: 'You believe, and believe',
    aim: 'Hear Creditis as a statement and credite as a command.',
    practices: ['The first verb is indicative', 'The second verb is imperative'],
    passage: { reference: 'John 14:1', href: read(14) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'A fact, then a command',
        body: 'Creditis in Deum is indicative: you believe in God. credite is imperative: believe in me. An English believe in God, believe also in me can make both of them commands. The Clementine line states the first and commands the second. turbetur is a separate jussive, let not your heart be troubled. The point is the pair Creditis and credite.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say both sentences.',
        lines: [
          { form: 'Non turbetur cor vestrum. Creditis in Deum, et in me credite.', sound: 'non toor-BEH-toor kor VEHS-troom. KREH-dee-tees in DEH-oom, et in meh KREH-dee-teh', gloss: 'Let not your heart be troubled. You believe in God, believe also in me.', note: 'Creditis is indicative. credite is imperative.', href: '/lexicon/L16033' },
        ],
      },
      {
        title: 'The ending that changes the mood',
        body: 'The stem is the same. The ending decides whether the line states or commands.',
        lines: [
          { form: 'Creditis', sound: 'KREH-dee-tees', gloss: 'you believe', note: 'Present indicative.', href: '/lexicon/L16033' },
          { form: 'credite', sound: 'KREH-dee-teh', gloss: 'believe', note: 'Imperative.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb states a fact, and which verb gives a command?', answer: 'Creditis states it: you believe in God. credite commands it: believe in me.' },
      { prompt: 'What mood is turbetur?', answer: 'Jussive subjunctive. Let not your heart be troubled. It is not the pair the lesson is distinguishing.' },
    ],
  }
}

function greaterThanThis(): CourseLesson {
  return {
    slug: 'exe-greater-than-this',
    title: 'A greater love than this',
    aim: 'Hear hac as an ablative of comparison, where English than this hides the case.',
    practices: ['hac is ablative feminine', 'quam with an accusative is not the form here'],
    passage: { reference: 'John 15:13', href: read(15) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Than this, in the ablative',
        body: 'Majorem agrees with dilectionem, a greater love, accusative, the object of habet. hac is ablative feminine: than this. The comparison uses the ablative, not quam hanc. Allen and Greenough record the ablative of comparison. The qui stands after ponat, as this Clementine line has it. Do not move it. The point is hac. c before i in amicis is ch. The ti in dilectionem is ts, because the i is unstressed.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse as it stands, with qui after ponat.',
        lines: [
          { form: 'Majorem hac dilectionem nemo habet, ut animam suam ponat qui pro amicis suis.', sound: 'mah-YOH-rem hahk dee-lek-tsee-OH-nem NEH-moh HAH-bet, oot AH-nee-mahm SOO-ahm POH-naht kwee proh ah-MEE-chees SOO-ees', gloss: 'Greater love than this no one has, that one lay down his life for his friends.', note: 'hac is ablative of comparison.', href: '/lexicon/L0030' },
        ],
      },
      {
        title: 'The case of the comparison',
        body: 'hanc would be the accusative, the form quam would take. hac is the from-form, and there is no quam.',
        lines: [
          { form: 'Majorem', sound: 'mah-YOH-rem', gloss: 'greater', note: 'Accusative feminine, with dilectionem.' },
          { form: 'hac', sound: 'hahk', gloss: 'than this', note: 'Ablative of comparison. Feminine, with the love already named.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is hac, and what does it compare?', answer: 'Ablative. Than this. It is the ablative of comparison with Majorem. The line does not use quam.' },
      { prompt: 'Where does qui stand in this Clementine line?', answer: 'After ponat. ut animam suam ponat qui pro amicis suis.' },
    ],
  }
}

function iWillNotCallYouSlaves(): CourseLesson {
  return {
    slug: 'exe-i-will-not-call-you-slaves',
    title: 'I will not call you slaves',
    aim: 'Hear dicam as future and dixi as perfect, where English I no longer call you uses a present.',
    practices: ['dicam is what he will not say', 'dixi is a naming already done'],
    passage: { reference: 'John 15:15', href: read(15) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Will not, and have called',
        body: 'dicam is future: I will not call you slaves. dixi is perfect: I have called you friends. An English I no longer call you servants puts the first verb in the present. The Clementine future says what he will not do from now on, and the perfect says the naming of friends is already done. servos and amicos are accusative, the predicate of vos. Keep autem. The tenses are the point.',
      },
    ],
    steps: [
      {
        title: 'The two clauses',
        body: 'Say both. c before o in amicos stays k. c before a in dicam stays k.',
        lines: [
          { form: 'Jam non dicam vos servos', sound: 'yahm non DEE-kahm vohs SER-vohs', gloss: 'I will no longer call you slaves', note: 'dicam is future.', href: '/lexicon/L10278' },
          { form: 'Vos autem dixi amicos', sound: 'vohs OW-tem DEEK-see ah-MEE-kohs', gloss: 'But I have called you friends', note: 'dixi is perfect.', href: '/lexicon/L10278' },
        ],
      },
      {
        title: 'Future refusal, perfect naming',
        body: 'dico would be the present, I call. Neither clause uses it.',
        lines: [
          { form: 'dicam', sound: 'DEE-kahm', gloss: 'I will call', note: 'Future.', href: '/lexicon/L10278' },
          { form: 'dixi', sound: 'DEEK-see', gloss: 'I have called', note: 'Perfect.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is dicam, and what tense is dixi?', answer: 'dicam is future: I will not call you slaves. dixi is perfect: I have called you friends.' },
      { prompt: 'What case are servos and amicos?', answer: 'Accusative. They tell what he calls them, the predicate of vos.' },
    ],
  }
}

function alreadyJudgedPrince(): CourseLesson {
  return {
    slug: 'exe-the-prince-already-judged',
    title: 'The prince has already been judged',
    aim: 'Hear judicatus est as a perfect that already stands.',
    practices: ['jam marks the judgment as already done', 'A future would be judicabitur'],
    passage: { reference: 'John 16:11', href: read(16) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Already',
        body: 'judicatus est is perfect passive: he has been judged. jam makes it already. The prince of this world is not waiting for a future judicabitur, he will be judged. An English is judged can leave the time open. The Clementine perfect, with jam, closes it. Keep autem. c before e in princeps is ch. c before a in judicatus stays k.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause. h in hujus is only a light breath.',
        lines: [
          { form: 'De judicio autem, quia princeps hujus mundi jam judicatus est.', sound: 'deh yoo-DEE-chee-oh OW-tem, KWEE-ah PREEN-cheps HOO-yoos MOON-dee yahm yoo-dee-KAH-toos est', gloss: 'And concerning judgment, because the prince of this world has already been judged.', note: 'judicatus est is perfect.', href: '/lexicon/L25358' },
        ],
      },
      {
        title: 'Not a future verdict',
        body: 'The participle with est puts the judgment in the past, and jam keeps it there.',
        lines: [
          { form: 'judicatus est', sound: 'yoo-dee-KAH-toos est', gloss: 'he has been judged', note: 'Perfect passive.', href: '/lexicon/L25358' },
          { form: 'jam', sound: 'yahm', gloss: 'already', note: 'The judgment is not still ahead.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is judicatus est, and what does jam add?', answer: 'Perfect. He has been judged. jam means already. It is not a future verdict.' },
      { prompt: 'How do you say princeps?', answer: 'PREEN-cheps. c before e is ch.' },
    ],
  }
}

function withTheGloryIHad(): CourseLesson {
  return {
    slug: 'exe-with-the-glory-i-had',
    title: 'With the glory I had',
    aim: 'Hear claritate as ablative, the glory he asks with, not a second accusative object.',
    practices: ['me is the object of clarifica', 'claritate is ablative of means'],
    passage: { reference: 'John 17:5', href: read(17) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'With the glory',
        body: 'clarifica me is the request: glorify me. me is accusative, the object. claritate is ablative: with the glory. claritatem would be a second accusative, as if the glory were another object. habui is perfect, which I had, the glory before the world was. The case of claritate is the point. An English with can hide that the glory is not a second object.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. The h in habui is only a light breath.',
        lines: [
          { form: 'et nunc clarifica me tu, Pater, apud temetipsum, claritate quam habui, priusquam mundus esset, apud te.', sound: 'et noonk klah-REE-fee-kah meh too, PAH-ter, AH-pood teh-meh-TEEP-soom, klah-ree-TAH-teh kwahm HAH-boo-ee, pree-OOS-kwahm MOON-doos EHS-set, AH-pood teh', gloss: 'and now glorify me, Father, with yourself, with the glory which I had with you before the world was.', note: 'claritate is ablative.', href: '/lexicon/L17339' },
        ],
      },
      {
        title: 'Object, then means',
        body: 'One accusative receives the verb. The ablative names the glory with which he asks to be glorified.',
        lines: [
          { form: 'me', sound: 'meh', gloss: 'me', note: 'Accusative object of clarifica.' },
          { form: 'claritate', sound: 'klah-ree-TAH-teh', gloss: 'with the glory', note: 'Ablative.', href: '/lexicon/L17339' },
          { form: 'habui', sound: 'HAH-boo-ee', gloss: 'I had', note: 'Perfect. The glory already held.', href: '/lexicon/L11044' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is claritate, and what case is me?', answer: 'claritate is ablative, with the glory. me is the accusative object of clarifica. The glory is not a second object.' },
      { prompt: 'What tense is habui?', answer: 'Perfect. The glory which I had, before the world was.' },
    ],
  }
}

function iAm(): CourseLesson {
  return {
    slug: 'exe-i-am',
    title: 'I am',
    aim: 'Hear Ego sum with no predicate noun, where English I am he adds a word.',
    practices: ['The clause is two words', 'No second nominative is in the clause'],
    passage: { reference: 'John 18:5', href: read(18) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Two words',
        body: 'Ego sum is I am. The clause does not add a predicate noun, and it does not add a second pronoun. An English I am he supplies he. The Clementine answer does not. The next sentence has autem, and it says Judas was standing with them. That sentence is not the answer. The point is the two-word clause.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the answer, then the next sentence so autem stays in view.',
        lines: [
          { form: 'Dicit eis Jesus: Ego sum.', sound: 'DEE-cheet EH-ees YEH-soos: EH-goh soom', gloss: 'Jesus says to them: I am.', note: 'No predicate noun.', href: '/lexicon/L10071' },
          { form: 'Stabat autem et Judas, qui tradebat eum, cum ipsis.', sound: 'STAH-baht OW-tem et YOO-dahs, kwee trah-DEH-baht EH-oom, koom EEP-sees', gloss: 'And Judas, who was betraying him, was also standing with them.', note: 'autem belongs to this sentence, not to Ego sum.' },
        ],
      },
      {
        title: 'What is not in the clause',
        body: 'A predicate would be another nominative after sum. This answer stops at sum.',
        lines: [
          { form: 'Ego sum', sound: 'EH-goh soom', gloss: 'I am', note: 'The whole clause.', href: '/lexicon/L10071' },
        ],
      },
    ],
    checks: [
      { prompt: 'What predicate noun follows Ego sum in this answer?', answer: 'None. The clause is Ego sum. An English I am he adds he.' },
      { prompt: 'Which sentence has autem?', answer: 'The next one, about Judas standing with them. Not the two-word answer.' },
    ],
  }
}

function iThirst(): CourseLesson {
  return {
    slug: 'exe-i-thirst',
    title: 'I thirst',
    aim: 'Hear Sitio as a present, the thirst now, beside a perfect completion in the same verse.',
    practices: ['Sitio is present', 'consummata sunt is already perfect'],
    passage: { reference: 'John 19:28', href: read(19) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'A present word',
        body: 'Sitio is present: I thirst. The thirst is now. In the same verse, consummata sunt is perfect: all things have been completed. The saying he speaks is not that perfect. It is a present thirst. An English I thirst keeps the present if the gloss is faithful. The point is to hear Sitio as present beside the perfect that frames it. The i in Sitio is unstressed before a vowel, so ti is ts. sc before i in sciens is sh.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. The word he speaks is the last one.',
        lines: [
          { form: 'Postea sciens Jesus quia omnia consummata sunt, ut consummaretur Scriptura, dixit: Sitio.', sound: 'POHS-teh-ah SHEE-ens YEH-soos KWEE-ah OM-nee-ah kohn-soom-MAH-tah soont, oot kohn-soom-mah-REH-toor skreep-TOO-rah, DEEK-seet: SEE-tsee-oh', gloss: 'After this, Jesus, knowing that all things have been completed, so that the Scripture might be fulfilled, said: I thirst.', note: 'Sitio is present. consummata sunt is perfect.', href: '/lexicon/L33639' },
        ],
      },
      {
        title: 'The word he says',
        body: 'The completion is the narrator’s quia. The thirst is the present verb of the saying.',
        lines: [
          { form: 'consummata sunt', sound: 'kohn-soom-MAH-tah soont', gloss: 'they have been completed', note: 'Perfect. In the quia.' },
          { form: 'Sitio', sound: 'SEE-tsee-oh', gloss: 'I thirst', note: 'Present. Unstressed ti before a vowel is ts.', href: '/lexicon/L33639' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is Sitio?', answer: 'Present. I thirst. The completion in the same verse, consummata sunt, is perfect. The word he speaks is the present.' },
      { prompt: 'How do you say Sitio?', answer: 'SEE-tsee-oh. The i of ti is unstressed and before a vowel, so it is ts.' },
    ],
  }
}

function iHaveNotYetAscended(): CourseLesson {
  return {
    slug: 'exe-i-have-not-yet-ascended',
    title: 'I have not yet ascended',
    aim: 'Hear ascendi as perfect and Ascendo as present, two tenses of one verb.',
    practices: ['The reason to Mary is perfect', 'The message to the brothers is present'],
    passage: { reference: 'John 20:17', href: read(20) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Not yet, and I am ascending',
        body: 'ascendi is perfect: I have not yet ascended. Ascendo is present: I am ascending. The reason he gives Mary uses the perfect. The message she is to carry uses the present. An English ascend can cover both and hide the change of tense. Keep enim and autem. sc before e in both forms of the verb is sh. g before e in tangere is j.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the speech from Noli. Both small words, enim and autem, are in it.',
        lines: [
          { form: 'Noli me tangere, nondum enim ascendi ad Patrem meum: vade autem ad fratres meos, et dic eis: Ascendo ad Patrem meum, et Patrem vestrum, Deum meum, et Deum vestrum.', sound: 'NOH-lee meh TAHN-jeh-reh, NON-doom EH-neem ah-SHEN-dee ahd PAH-trem MEH-oom: VAH-deh OW-tem ahd FRAH-trehs MEH-ohs, et deek EH-ees: ah-SHEN-doh ahd PAH-trem MEH-oom, et PAH-trem VEHS-troom, DEH-oom MEH-oom, et DEH-oom VEHS-troom', gloss: 'Do not touch me, for I have not yet ascended to my Father; but go to my brothers and say to them: I am ascending to my Father and your Father, my God and your God.', note: 'ascendi is perfect. Ascendo is present.', href: '/lexicon/L27732' },
        ],
      },
      {
        title: 'The same verb, two tenses',
        body: 'nondum with the perfect says the ascent is not a completed fact. The message says the ascent as a present act.',
        lines: [
          { form: 'ascendi', sound: 'ah-SHEN-dee', gloss: 'I have ascended', note: 'Perfect. With nondum, not yet.', href: '/lexicon/L15005' },
          { form: 'Ascendo', sound: 'ah-SHEN-doh', gloss: 'I am ascending', note: 'Present. The message.', href: '/lexicon/L27732' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ascendi, and what tense is Ascendo?', answer: 'ascendi is perfect: I have not yet ascended. Ascendo is present: I am ascending. The message uses the present.' },
      { prompt: 'How do you say tangere and ascendi?', answer: 'TAHN-jeh-reh. g before e is j. ah-SHEN-dee. sc before e is sh.' },
    ],
  }
}

function theyAreForgivenAndTheyHaveBeenRetained(): CourseLesson {
  return {
    slug: 'exe-forgiven-and-retained',
    title: 'They are forgiven, and they have been retained',
    aim: 'Hear remittuntur as present and retenta sunt as perfect.',
    practices: ['The forgiving is stated as present', 'The retaining is stated as perfect'],
    passage: { reference: 'John 20:23', href: read(20) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Not the same tense',
        body: 'remiseritis and retinueritis are both future perfect: whose sins you shall have forgiven, and whose you shall have retained. The results are not the same tense. remittuntur is present passive: they are forgiven. retenta sunt is perfect passive: they have been retained. An English they are forgiven and they are retained makes both results present. The Clementine wording does not.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. The two results are the point.',
        lines: [
          { form: 'quorum remiseritis peccata, remittuntur eis: et quorum retinueritis, retenta sunt.', sound: 'KWOH-room reh-mee-SEH-ree-tees pehk-KAH-tah, reh-meet-TOON-toor EH-ees: et KWOH-room reh-tee-noo-EH-ree-tees, reh-TEN-tah soont', gloss: 'whose sins you shall have forgiven, they are forgiven them; and whose you shall have retained, they have been retained.', note: 'remittuntur is present. retenta sunt is perfect.', href: '/lexicon/L17921' },
        ],
      },
      {
        title: 'The two results',
        body: 'The conditions match each other. The main verbs do not.',
        lines: [
          { form: 'remittuntur', sound: 'reh-meet-TOON-toor', gloss: 'they are forgiven', note: 'Present passive.', href: '/lexicon/L17921' },
          { form: 'retenta sunt', sound: 'reh-TEN-tah soont', gloss: 'they have been retained', note: 'Perfect passive.', href: '/lexicon/L52193' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is remittuntur, and what tense is retenta sunt?', answer: 'remittuntur is present: they are forgiven. retenta sunt is perfect: they have been retained. The line does not make the two results the same tense.' },
      { prompt: 'What tense are remiseritis and retinueritis?', answer: 'Future perfect. Whose you shall have forgiven, and whose you shall have retained.' },
    ],
  }
}

function doYouLoveMe(): CourseLesson {
  return {
    slug: 'exe-do-you-love-me',
    title: 'Do you love me',
    aim: 'Hear diligis in the first questions and amas in the third, where English love uses one verb.',
    practices: ['The third question changes the verb', 'Peter answers amo each time'],
    passage: { reference: 'John 21:17', href: read(21) },
    status: 'ready',
    stageId: 'exegesis',
    notes: [
      {
        title: 'Two Latin verbs',
        body: 'The first question, and the second, use diligis: do you love me. The third uses amas. Peter answers amo each time, including here. An English do you love me uses one verb for diligis and amas and amo. The Clementine wording changes the verb on the third asking, and the answer stays amo. g before i in diligis is j. This is a difference in the Latin words, not a ranking of them.',
      },
    ],
    steps: [
      {
        title: 'The first question, then the third',
        body: 'The first line is John 21:15. The second is the third asking, John 21:17. tertio has ts, because ti before o is unstressed.',
        lines: [
          { form: 'Simon Joannis, diligis me plus his?', sound: 'SEE-mohn yoh-AHN-nees, DEE-lee-jees meh ploos hees', gloss: 'Simon, son of John, do you love me more than these?', note: 'John 21:15. diligis.', href: '/lexicon/L16059' },
          { form: 'Dicit ei tertio: Simon Joannis, amas me?', sound: 'DEE-cheet EH-ee TER-tsee-oh: SEE-mohn yoh-AHN-nees, AH-mahs meh', gloss: 'He says to him the third time: Simon, son of John, do you love me?', note: 'John 21:17. amas.', href: '/lexicon/L19422' },
        ],
      },
      {
        title: 'The answer stays',
        body: 'Peter does not switch to diligo. The verb of the answer is amo. c before e in Pasce is ch.',
        lines: [
          { form: 'Domine, tu omnia nosti, tu scis quia amo te.', sound: 'DOH-mee-neh, too OM-nee-ah NOHS-tee, too shees KWEE-ah AH-moh teh', gloss: 'Lord, you know all things, you know that I love you.', note: 'amo. sc before i in scis is sh.', href: '/lexicon/L19432' },
          { form: 'Pasce oves meas.', sound: 'PAHS-cheh OH-vehs MEH-ahs', gloss: 'Feed my sheep.', note: 'c before e is ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb do the first questions use, and which verb does the third question use?', answer: 'The first questions use diligis. The third uses amas. Peter answers amo.' },
      { prompt: 'How do you say diligis and scis?', answer: 'DEE-lee-jees. g before i is j. shees. sc before i is sh.' },
    ],
  }
}

export const latinExegesisLessons: CourseLesson[] = [
  theLightItDidNotGrasp(),
  hisOwnPlaceAndHisOwnPeople(),
  notFromBloods(),
  priorToMe(),
  heHasStoodAmongYou(),
  whatToMeAndToYou(),
  heWasNotEntrustingHimself(),
  oneWordForBreathAndSpirit(),
  alreadyJudged(),
  himToIncrease(),
  drinksAndHasDrunk(),
  yourSonLives(),
  equalToGod(),
  youSearchOrSearch(),
  everythingAndHim(),
  trulyIsFood(),
  mineAndHis(),
  letHimThrow(),
  iWillNotCondemn(),
  thatTheyBecomeBlind(),
  heLeadsThemOut(),
  moreAbundantly(),
  powerOfLayingItDown(),
  youMakeYourselfGod(),
  heWeptAndHeLoved(),
  boundAsToFeetAndHands(),
  inPlaceOfThePeople(),
  soldForThreeHundred(),
  allThings(),
  unlessIHaveWashed(),
  youBelieveAndBelieve(),
  greaterThanThis(),
  iWillNotCallYouSlaves(),
  alreadyJudgedPrince(),
  withTheGloryIHad(),
  iAm(),
  iThirst(),
  iHaveNotYetAscended(),
  theyAreForgivenAndTheyHaveBeenRetained(),
  doYouLoveMe(),
]
